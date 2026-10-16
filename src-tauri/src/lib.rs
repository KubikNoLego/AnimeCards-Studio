mod character;
mod upscale;
use tauri::RunEvent;
mod danbooru;
mod templates;
mod image;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            character::search_characters,
            character::get_random_characters,
            upscale::upscale_image,
            templates::get_templates,
            templates::open_templates_dir,
            danbooru::random_danbooru_anime_posts,
            danbooru::search_danbooru_posts,
            image::fetch_card_image,
            image::get_default_save_dir,
            image::save_card
        ])
        .build(tauri::generate_context!())
        .expect("error while running tauri application");

    app.run(|app_handle, event| {
        if let RunEvent::Exit = event {
            if let Err(error) = upscale::cleanup_upscaled_images(app_handle) {
                eprintln!("Не удалось очистить результаты апскейла: {error}");
            }
            if let Err(error) = templates::cleanup_templates(app_handle) {
                eprintln!("Не удалось очистить распакованные шаблоны: {error}");
            }
        }
    });
}
