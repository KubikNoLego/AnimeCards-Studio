use std::path::PathBuf;

use crate::upscale;

/// Убирает из имени файла опасные символы (сепараторы пути, управляющие символы).
fn sanitize_file_name(file_name: &str) -> Result<String, String> {
    let cleaned: String = file_name
        .trim()
        .chars()
        .filter(|character| !matches!(character, '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|') && !character.is_control())
        .collect();
    let cleaned = cleaned.trim().trim_matches('.').to_string();

    if cleaned.is_empty() {
        return Err("Имя файла карты пустое после очистки".into());
    }
    Ok(cleaned)
}

fn home_dir() -> PathBuf {
    std::env::var("HOME")
        .or_else(|_| std::env::var("USERPROFILE"))
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("."))
}

/// Раскрывает `~` в домашнюю директорию; остальные пути берёт как есть.
fn expand_destination(destination: &str) -> PathBuf {
    let destination = destination.trim();
    if destination == "~" {
        return home_dir();
    }
    if let Some(rest) = destination.strip_prefix("~/").or_else(|| destination.strip_prefix("~\\")) {
        return home_dir().join(rest);
    }
    PathBuf::from(destination)
}

/// Возвращает кроссплатформенную папку сохранения по умолчанию:
/// системная папка изображений + AnimeCards (Windows/Linux/Android).
/// Фолбэк — домашняя директория + AnimeCards.
#[tauri::command]
pub fn get_default_save_dir(app: tauri::AppHandle) -> Result<String, String> {
    use tauri::Manager;

    let base = app
        .path()
        .picture_dir()
        .or_else(|_| app.path().download_dir())
        .or_else(|_| app.path().document_dir())
        .or_else(|_| app.path().home_dir())
        .map_err(|error| format!("Не удалось определить папку сохранения: {error}"))?;

    Ok(base.join("AnimeCards").display().to_string())
}

/// Скачивает изображение-источник (http или data URL) и отдаёт байты фронтенду.
/// Нужен, чтобы рендерер canvas не упирался в CORS/tainting при удалённых картинках.
#[tauri::command]
pub async fn fetch_card_image(source: String) -> Result<tauri::ipc::Response, String> {
    if source.starts_with("blob:") {
        return Err("Blob URL недоступен из бэкенда — передайте data URL или http(s) URL".into());
    }

    let (bytes, _) = upscale::load_source(&source).await?;
    Ok(tauri::ipc::Response::new(bytes))
}

/// Сохраняет отрендеренную карту в выбранную папку.
/// Принимает байты уже закодированного файла (PNG/JPG/WebP) и расширение.
/// Возвращает абсолютный путь сохранённого файла.
#[tauri::command]
pub fn save_card(
    destination: String,
    file_name: String,
    data: Vec<u8>,
    extension: String,
) -> Result<String, String> {
    if data.is_empty() {
        return Err("Получены пустые данные карты".into());
    }

    let extension = extension.trim().trim_start_matches('.').to_lowercase();
    if !matches!(extension.as_str(), "png" | "jpg" | "jpeg" | "webp") {
        return Err(format!("Неподдерживаемый формат файла: {extension}"));
    }
    // Нормализуем jpeg -> jpg, чтобы не плодить два расширения.
    let extension = if extension == "jpeg" { "jpg".to_string() } else { extension };

    let file_name = sanitize_file_name(&file_name)?;
    let directory = expand_destination(&destination);

    std::fs::create_dir_all(&directory).map_err(|error| {
        format!(
            "Не удалось создать папку {}: {error}",
            directory.display()
        )
    })?;

    let path = directory.join(format!("{file_name}.{extension}"));
    std::fs::write(&path, &data)
        .map_err(|error| format!("Не удалось сохранить карту {}: {error}", path.display()))?;

    Ok(path.display().to_string())
}
