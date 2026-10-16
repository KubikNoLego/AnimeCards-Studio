use reqwest::Client;
use serde::{Deserialize, Serialize};

const DANBOORU_URL: &str = "https://danbooru.donmai.us";

#[derive(Debug, Deserialize)]
struct DanbooruPost {
    id: u64,
    file_url: Option<String>,
    large_file_url: Option<String>,
    preview_file_url: Option<String>,
    tag_string_character: Option<String>,
    tag_string_copyright: Option<String>,
    score: Option<i32>,
}

#[derive(Debug, Serialize)]
pub struct DanbooruImage {
    pub id: u64,
    pub preview_url: String,
    pub image_url: String,
    pub source_url: String,
    pub character_tags: Vec<String>,
    pub anime_tags: Vec<String>,
    pub score: Option<i32>,
}

async fn fetch_posts(tags: &str, page: u32, limit: u32) -> Result<Vec<DanbooruImage>, String> {
    let client = Client::new();

    let response = client
        .get(format!("{DANBOORU_URL}/posts.json"))
        .header("User-Agent", "AnimeCardsStudio/1.0 (desktop image browser)")
        .query(&[
            ("tags", tags.to_string()),
            ("page", page.max(1).to_string()),
            ("limit", limit.clamp(1, 100).to_string()),
        ])
        .send()
        .await
        .map_err(|e| format!("Ошибка запроса Danbooru: {e}"))?;

    let status = response.status();
    if !status.is_success() {
        let body = response.text().await.map_err(|e| {
            format!("Ошибка HTTP Danbooru ({status}); не удалось прочитать ответ: {e}")
        })?;
        return Err(format!("Ошибка HTTP Danbooru ({status}): {body}"));
    }

    let posts: Vec<DanbooruPost> = response
        .json()
        .await
        .map_err(|e| format!("Ошибка обработки Danbooru: {e}"))?;

    Ok(posts
        .into_iter()
        .filter_map(|post| {
            // Не показываем записи без доступного файла.
            let image_url = post.large_file_url.or(post.file_url)?;

            let preview_url = post
                .preview_file_url
                .clone()
                .unwrap_or_else(|| image_url.clone());

            Some(DanbooruImage {
                id: post.id,
                preview_url,
                image_url,
                source_url: format!("{DANBOORU_URL}/posts/{}", post.id),
                character_tags: split_tags(post.tag_string_character),
                anime_tags: split_tags(post.tag_string_copyright),
                score: post.score,
            })
        })
        .collect())
}

fn split_tags(tags: Option<String>) -> Vec<String> {
    tags.unwrap_or_default()
        .split_whitespace()
        .map(str::to_owned)
        .collect()
}

#[tauri::command]
pub async fn search_danbooru_posts(tags: String, page: u32) -> Result<Vec<DanbooruImage>, String> {
    let tags = tags.trim();

    if tags.is_empty() {
        return Err("Введи хотя бы один тег".to_string());
    }

    let user_tags = tags
        .split_whitespace()
        .filter(|tag| !tag.starts_with("rating:"))
        .collect::<Vec<_>>()
        .join(" ");

    let query = format!("{user_tags} rating:g");

    fetch_posts(&query, page, 24).await
}

#[tauri::command]
pub async fn random_danbooru_anime_posts(page: u32) -> Result<Vec<DanbooruImage>, String> {
    let tags = "rating:g umamusume";

    fetch_posts(tags, page, 24).await
}
