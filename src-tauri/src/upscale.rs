use base64::{Engine as _, engine::general_purpose::STANDARD};
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager};

struct UpscaylPaths {
    binary: PathBuf,
    models: PathBuf,
}

pub fn cleanup_upscaled_images(app: &AppHandle) -> Result<(), String> {
    let output_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?
        .join("temp");

    if output_dir.exists() {
        std::fs::remove_dir_all(output_dir).map_err(|error| error.to_string())?;
    }

    Ok(())
}

fn find_paths(app: &AppHandle) -> Result<UpscaylPaths, String> {
    #[cfg(target_os = "windows")]
    let binary_name = "upscayl-bin.exe";

    #[cfg(target_os = "linux")]
    let binary_name = "upscayl-bin";

    #[cfg(target_os = "macos")]
    return Err("Для macOS не добавлен Upscayl binary".into());

    #[cfg(target_os = "android")]
    return Err("Desktop-бинарник Upscayl не поддерживается на Android".into());

    #[cfg(any(target_os = "windows", target_os = "linux"))]
    {
        let executable_dir = std::env::current_exe()
            .ok()
            .and_then(|path| path.parent().map(PathBuf::from));
        let resource_dir = app.path().resource_dir().ok();
        let mut search_dirs = Vec::new();

        if let Some(directory) = executable_dir {
            search_dirs.push(directory.join("binaries"));
        }
        if let Some(directory) = resource_dir {
            let bundled_binaries = directory.join("binaries");
            if !search_dirs.contains(&bundled_binaries) {
                search_dirs.push(bundled_binaries);
            }
        }
        #[cfg(debug_assertions)]
        {
            let source_binaries = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/binaries");
            if !search_dirs.contains(&source_binaries) {
                search_dirs.push(source_binaries);
            }
        }

        let checked_paths: Vec<PathBuf> = search_dirs
            .iter()
            .map(|directory| directory.join(binary_name))
            .collect();

        for binaries_dir in search_dirs {
            let binary = binaries_dir.join(binary_name);
            if !binary.is_file() {
                continue;
            }

            let models = binaries_dir.join("models");
            if !models.is_dir() {
                return Err(format!(
                    "Upscayl найден ({}), но папка моделей не найдена: {}",
                    binary.display(),
                    models.display()
                ));
            }

            return Ok(UpscaylPaths { binary, models });
        }

        let checked_paths = checked_paths
            .iter()
            .map(|path| path.display().to_string())
            .collect::<Vec<_>>()
            .join("\n");
        Err(format!(
            "Бинарник Upscayl не найден. Проверены пути:\n{checked_paths}"
        ))
    }
}

#[tauri::command]
pub async fn upscale_image(
    app: AppHandle,
    source: String,
    scale: usize,
) -> Result<tauri::ipc::Response, String> {
    if !matches!(scale, 2 | 4) {
        return Err("Поддерживаются коэффициенты апскейла x2 и x4".into());
    }

    let paths = find_paths(&app)?;
    let work_dir = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?
        .join("temp");
    std::fs::create_dir_all(&work_dir).map_err(|error| error.to_string())?;

    let request_id = format!(
        "{}-{}",
        std::process::id(),
        SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .map_err(|error| error.to_string())?
            .as_nanos()
    );
    let (input_bytes, input_extension) = load_source(&source).await?;
    let input_path = work_dir.join(format!("input-{request_id}.{input_extension}"));
    let output_path = work_dir.join(format!("upscaled-{request_id}.png"));
    std::fs::write(&input_path, input_bytes).map_err(|error| error.to_string())?;
    let scale_argument = scale.to_string();
    let model_path = paths
        .models
        .to_str()
        .ok_or("Invalid models path")?
        .to_owned();

    let mut command = tokio::process::Command::new(&paths.binary);
    command.args([
        "-i",
        input_path.to_str().ok_or("Invalid input path")?,
        "-o",
        output_path.to_str().ok_or("Invalid output path")?,
        "-s",
        &scale_argument,
        "-m",
        &model_path,
        "-n",
        "digital-art-4x",
        "-c",
        "15",
        "-f",
        "png",
    ]);

    #[cfg(target_os = "windows")]
    command.creation_flags(0x08000000);

    let result = command
        .output()
        .await
        .map_err(|error| format!("Ошибка запуска: {error}"));

    let _ = std::fs::remove_file(&input_path);
    let result = result?;

    if !result.status.success() {
        let _ = std::fs::remove_file(&output_path);
        return Err(String::from_utf8_lossy(&result.stderr).to_string());
    }

    if !output_path.is_file() {
        return Err("Upscayl завершился без выходного изображения".into());
    }

    let output_bytes = std::fs::read(&output_path).map_err(|error| error.to_string())?;
    std::fs::remove_file(&output_path).map_err(|error| error.to_string())?;

    Ok(tauri::ipc::Response::new(output_bytes))
}

pub(crate) async fn load_source(source: &str) -> Result<(Vec<u8>, &'static str), String> {
    if let Some(data_url) = source.strip_prefix("data:") {
        let (metadata, encoded) = data_url
            .split_once(',')
            .ok_or("Некорректный data URL изображения")?;
        if !metadata.ends_with(";base64") {
            return Err("Изображение должно быть передано в формате base64".into());
        }

        let mime_type = metadata.split(';').next().unwrap_or_default();
        let extension = image_extension(mime_type);
        let bytes = STANDARD
            .decode(encoded)
            .map_err(|error| format!("Не удалось декодировать изображение: {error}"))?;
        return Ok((bytes, extension));
    }

    if source.starts_with("https://") || source.starts_with("http://") {
        let response = reqwest::Client::new()
            .get(source)
            .header(
                reqwest::header::USER_AGENT,
                "AnimeCardsStudio/1.0 (desktop image browser)",
            )
            .header(reqwest::header::REFERER, "https://danbooru.donmai.us/")
            .send()
            .await
            .map_err(|error| format!("Не удалось скачать изображение: {error}"))?;
        let status = response.status();
        if !status.is_success() {
            return Err(format!("Не удалось скачать изображение: HTTP {status}"));
        }

        let mime_type = response
            .headers()
            .get(reqwest::header::CONTENT_TYPE)
            .and_then(|value| value.to_str().ok())
            .unwrap_or("image/png")
            .split(';')
            .next()
            .unwrap_or("image/png");
        let extension = image_extension(mime_type);
        let bytes = response
            .bytes()
            .await
            .map_err(|error| format!("Не удалось прочитать изображение: {error}"))?
            .to_vec();
        return Ok((bytes, extension));
    }

    Err("Источник изображения должен быть HTTP URL или data URL".into())
}

fn image_extension(mime_type: &str) -> &'static str {
    match mime_type {
        "image/jpeg" | "image/jpg" => "jpg",
        "image/webp" => "webp",
        _ => "png",
    }
}
