use base64::{Engine as _, engine::general_purpose::STANDARD};
use std::collections::BTreeMap;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};
use tauri_plugin_opener::OpenerExt;

#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Dimensions {
    pub width: u32,
    pub height: u32,
}

#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Bounds {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Position {
    pub x: f64,
    pub y: f64,
}

#[derive(Debug, Clone, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Layer {
    pub id: String,
    #[serde(default)]
    pub name: String,
    #[serde(rename = "type")]
    pub layer_type: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub source: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub asset: Option<String>,
    #[serde(default)]
    pub z_index: i32,
    #[serde(default)]
    pub optional: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub bounds: Option<Bounds>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub object_fit: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub object_position: Option<Position>,
}

#[derive(Debug, Clone, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct Manifest {
    id: String,
    name: String,
    #[serde(default)]
    author: String,
    #[serde(default)]
    version: u32,
    canvas: Dimensions,
    assets: ManifestAssets,
    layers: Vec<Layer>,
}

#[derive(Debug, Clone, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct ManifestAssets {
    rarities: BTreeMap<String, String>,
    shiny: String,
    border: String,
}

/// Ассеты шаблона с уже резолвнутыми абсолютными путями распакованных файлов.
#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Assets {
    pub rarities: BTreeMap<String, String>,
    pub shiny: String,
    pub border: String,
}

/// Шаблон, отдаваемый на фронтенд.
#[derive(Debug, Clone, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Template {
    pub id: String,
    pub name: String,
    #[serde(skip_serializing_if = "String::is_empty")]
    pub author: String,
    pub version: u32,
    pub dimensions: Dimensions,
    pub assets: Assets,
    pub layers: Vec<Layer>,
}

fn resolve_templates_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let mut candidates: Vec<PathBuf> = Vec::new();

    // В prod (собрано) ресурсы лежат в resource_dir; в dev это target/debug.
    if let Ok(resource_dir) = app.path().resource_dir() {
        candidates.push(resource_dir.join("templates"));
    }

    // Дополнительно ищем рядом с исходниками (актуально при `tauri dev`).
    let source_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("src/templates");
    if !candidates.contains(&source_dir) {
        candidates.push(source_dir);
    }

    for dir in candidates {
        if dir.is_dir() {
            return Ok(dir);
        }
    }

    Err("Папка templates не найдена (ни в resource_dir, ни рядом с исходниками)".into())
}

fn extract_root(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?
        .join("templates"))
}

/// Читает PNG с диска и возвращает data URL (base64). Надёжнее asset-протокола:
/// работает на всех платформах, без зависимости от scope/CSP.
fn read_asset_as_data_url(path: &PathBuf) -> Result<String, String> {
    let bytes = std::fs::read(path)
        .map_err(|error| format!("Не удалось прочитать ассет {}: {error}", path.display()))?;
    let mime = match path.extension().and_then(|ext| ext.to_str()).map(|ext| ext.to_ascii_lowercase()) {
        Some(ext) if ext == "jpg" || ext == "jpeg" => "image/jpeg",
        Some(ext) if ext == "webp" => "image/webp",
        _ => "image/png",
    };
    Ok(format!("data:{mime};base64,{}", STANDARD.encode(&bytes)))
}

#[tauri::command]
pub fn get_templates(app: AppHandle) -> Result<Vec<Template>, String> {
    let templates_dir = resolve_templates_dir(&app)?;
    let extract_root = extract_root(&app)?;

    // Распаковываем архив заново каждый запуск, чтобы шаблоны всегда были свежими.
    if extract_root.exists() {
        std::fs::remove_dir_all(&extract_root).map_err(|error| error.to_string())?;
    }
    std::fs::create_dir_all(&extract_root).map_err(|error| error.to_string())?;

    let mut archives: Vec<PathBuf> = std::fs::read_dir(&templates_dir)
        .map_err(|error| error.to_string())?
        .filter_map(|entry| entry.ok().map(|entry| entry.path()))
        .filter(|path| path.extension().and_then(|ext| ext.to_str()) == Some("card"))
        .collect();
    archives.sort();

    let mut templates = Vec::with_capacity(archives.len());

    for archive_path in archives {
        let stem = archive_path
            .file_stem()
            .and_then(|stem| stem.to_str())
            .ok_or("Некорректное имя архива шаблона")?
            .to_string();

        let destination = extract_root.join(&stem);
        std::fs::create_dir_all(&destination).map_err(|error| error.to_string())?;

        let archive_file = std::fs::File::open(&archive_path).map_err(|error| error.to_string())?;
        let mut archive = zip::ZipArchive::new(archive_file).map_err(|error| error.to_string())?;
        // extract() санитизирует пути и защищает от выхода за пределы каталога (zip-slip).
        archive.extract(&destination).map_err(|error| error.to_string())?;

        let manifest_path = destination.join("manifest.json");
        let manifest_raw = std::fs::read_to_string(&manifest_path).map_err(|error| {
            format!("Не удалось прочитать manifest.json шаблона \"{stem}\": {error}")
        })?;
        let manifest: Manifest = serde_json::from_str(&manifest_raw).map_err(|error| {
            format!("Некорректный manifest.json шаблона \"{stem}\": {error}")
        })?;

        // Резолвим имена файлов ассетов в data URL (base64) — картинки едут вместе с шаблоном.
        let mut rarities = BTreeMap::new();
        for (rarity, file) in &manifest.assets.rarities {
            let data_url = read_asset_as_data_url(&destination.join(file))?;
            rarities.insert(rarity.clone(), data_url);
        }

        let assets = Assets {
            rarities,
            shiny: read_asset_as_data_url(&destination.join(&manifest.assets.shiny))?,
            border: read_asset_as_data_url(&destination.join(&manifest.assets.border))?,
        };

        // Резолвим asset у слоёв (если он указан именем файла) в data URL.
        let layers = manifest
            .layers
            .into_iter()
            .map(|mut layer| {
                if let Some(asset) = &layer.asset {
                    layer.asset = Some(read_asset_as_data_url(&destination.join(asset))?);
                }
                Ok(layer)
            })
            .collect::<Result<Vec<_>, String>>()?;

        templates.push(Template {
            id: manifest.id,
            name: manifest.name,
            author: manifest.author,
            version: manifest.version,
            dimensions: manifest.canvas,
            assets,
            layers,
        });
    }

    Ok(templates)
}

#[tauri::command]
pub fn open_templates_dir(app: AppHandle) -> Result<String, String> {
    let templates_dir = resolve_templates_dir(&app)?;
    let templates_dir_str = templates_dir.to_string_lossy().to_string();
    app.opener()
        .open_path(templates_dir_str.clone(), None::<&str>)
        .map_err(|error| format!("Не удалось открыть папку шаблонов {templates_dir_str}: {error}"))?;
    Ok(templates_dir_str)
}

pub fn cleanup_templates(app: &AppHandle) -> Result<(), String> {
    let extract_root = extract_root(app)?;
    if extract_root.exists() {
        std::fs::remove_dir_all(&extract_root).map_err(|error| error.to_string())?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const MANIFEST: &str = r#"{
        "id": "default",
        "name": "Стандартный шаблон",
        "author": "Kubik",
        "version": 1,
        "canvas": { "width": 800, "height": 1200 },
        "assets": {
            "rarities": { "C": "card__rarity__c.png", "B": "card__rarity__b.png", "S": "card__rarity__s.png", "SR": "card__rarity_sr.png", "SSR": "card__rarity__ssr.png" },
            "shiny": "card__shiny.png",
            "border": "card__border.png"
        },
        "layers": [
            { "id": "character", "type": "image", "source": "selected", "zIndex": 0, "bounds": { "x": 0, "y": 0, "width": 100, "height": 100 }, "objectFit": "cover" },
            { "id": "rarity", "type": "rarity", "zIndex": 10 },
            { "id": "shiny", "type": "shine", "zIndex": 20, "optional": true },
            { "id": "border", "type": "frame", "zIndex": 30 }
        ]
    }"#;

    #[test]
    fn parses_manifest_camel_case() {
        let manifest: Manifest = serde_json::from_str(MANIFEST).expect("manifest должен парситься");

        assert_eq!(manifest.id, "default");
        assert_eq!(manifest.canvas.width, 800);
        assert_eq!(manifest.canvas.height, 1200);
        assert_eq!(manifest.assets.rarities.get("SSR").unwrap(), "card__rarity__ssr.png");
        assert_eq!(manifest.assets.shiny, "card__shiny.png");
        assert_eq!(manifest.assets.border, "card__border.png");
        assert_eq!(manifest.layers.len(), 4);

        // Проверяем rename type -> layer_type и camelCase zIndex.
        assert_eq!(manifest.layers[0].layer_type, "image");
        assert_eq!(manifest.layers[0].source.as_deref(), Some("selected"));
        assert_eq!(manifest.layers[0].z_index, 0);
        assert!(manifest.layers[0].bounds.is_some());
        assert_eq!(manifest.layers[0].object_fit.as_deref(), Some("cover"));

        assert_eq!(manifest.layers[1].layer_type, "rarity");
        assert_eq!(manifest.layers[2].layer_type, "shine");
        assert!(manifest.layers[2].optional);
        assert_eq!(manifest.layers[3].layer_type, "frame");
        assert_eq!(manifest.layers[3].z_index, 30);
    }

    #[test]
    fn serializes_template_for_frontend() {
        let manifest: Manifest = serde_json::from_str(MANIFEST).expect("manifest должен парситься");

        let template = Template {
            id: manifest.id.clone(),
            name: manifest.name.clone(),
            author: manifest.author.clone(),
            version: manifest.version,
            dimensions: manifest.canvas.clone(),
            assets: Assets {
                rarities: manifest.assets.rarities.clone(),
                shiny: "data:image/png;base64,AAAA".into(),
                border: "data:image/png;base64,BBBB".into(),
            },
            layers: manifest.layers.clone(),
        };

        let json = serde_json::to_value(&template).expect("сериализация должна проходить");

        // Поля должны быть в camelCase, как их ждёт фронтенд.
        assert_eq!(json["id"], "default");
        assert_eq!(json["dimensions"]["width"], 800);
        assert_eq!(json["assets"]["shiny"], "data:image/png;base64,AAAA");
        assert_eq!(json["assets"]["rarities"]["SSR"], "card__rarity__ssr.png");

        let first_layer = &json["layers"][0];
        assert_eq!(first_layer["type"], "image");
        assert_eq!(first_layer["zIndex"], 0);
        assert_eq!(first_layer["objectFit"], "cover");
        assert!(first_layer.get("bounds").is_some());

        // source/asset должны отсутствовать, если None (skip_serializing_if).
        assert!(json["layers"][1].get("source").is_none());
        assert!(json["layers"][1].get("asset").is_none());
        assert_eq!(json["layers"][1]["zIndex"], 10);
        assert_eq!(json["layers"][2]["optional"], true);
    }

    #[test]
    fn reads_asset_as_base64_data_url() {
        let dir = std::env::temp_dir().join(format!("acs-test-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();

        let png_path = dir.join("card__border.png");
        let raw = [0x89u8, 0x50, 0x4E, 0x47]; // начало PNG-сигнатуры
        std::fs::write(&png_path, &raw).unwrap();

        let data_url = read_asset_as_data_url(&png_path).expect("должен читаться как data URL");
        assert!(data_url.starts_with("data:image/png;base64,"));
        assert_eq!(data_url, format!("data:image/png;base64,{}", STANDARD.encode(raw)));

        // JPEG определяется по расширению.
        let jpg_path = dir.join("thumb.jpg");
        std::fs::write(&jpg_path, &[1u8, 2, 3]).unwrap();
        let jpg_url = read_asset_as_data_url(&jpg_path).unwrap();
        assert!(jpg_url.starts_with("data:image/jpeg;base64,"));

        // Несуществующий файл → ошибка.
        assert!(read_asset_as_data_url(&dir.join("missing.png")).is_err());

        let _ = std::fs::remove_dir_all(&dir);
    }
}



