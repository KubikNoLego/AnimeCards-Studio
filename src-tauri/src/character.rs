use rand::{self, RngExt};
use reqwest::Client;
use serde::{Deserialize, Serialize};

const ANILIST_URL: &str = "https://graphql.anilist.co";

#[derive(Debug, Serialize, Deserialize)]
pub struct Character {
    pub id: u64,
    pub name: CharacterName,
    pub image: Option<CharacterImage>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CharacterPage {
    pub characters: Vec<Character>,
    pub last_page: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CharacterName {
    pub full: Option<String>,
    pub native: Option<String>,
    pub alternative: Option<Vec<String>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct CharacterImage {
    pub large: Option<String>,
}

#[derive(Deserialize)]
struct ApiResponse {
    data: ApiData,
}

#[derive(Deserialize)]
struct ApiData {
    #[serde(rename = "Page")]
    page: ApiPage,
}

#[derive(Deserialize)]
struct ApiPage {
    characters: Vec<Character>,
    #[serde(rename = "pageInfo")]
    page_info: Option<ApiPageInfo>,
}

#[derive(Deserialize)]
struct ApiPageInfo {
    #[serde(rename = "lastPage")]
    last_page: u32,
}

#[tauri::command]
pub async fn search_characters(name: String, page: u32) -> Result<CharacterPage, String> {
    let query = r#"
        query ($search: String, $page: Int, $perPage: Int) {
            Page(page: $page, perPage: $perPage) {
                pageInfo {
                    lastPage
                }
                characters(search: $search) {
                    id
                    name {
                        full
                        native
                        alternative
                    }
                    image {
                        large
                    }
                }
            }
        }
    "#;

    let client = Client::new();

    let response = client
        .post(ANILIST_URL)
        .json(&serde_json::json!({
            "query": query,
            "variables": {
                "search": name,
                "page": page.max(1),
                "perPage": 24
            }
        }))
        .send()
        .await
        .map_err(|e| format!("Ошибка запроса AniList: {e}"))?
        .error_for_status()
        .map_err(|e| format!("Ошибка HTTP AniList: {e}"))?;

    let result: ApiResponse = response
        .json()
        .await
        .map_err(|e| format!("Ошибка обработки ответа: {e}"))?;

    let page = result.data.page;
    let last_page = page
        .page_info
        .map(|info| info.last_page)
        .unwrap_or(1)
        .max(1);

    Ok(CharacterPage {
        characters: page.characters,
        last_page,
    })
}

#[tauri::command]
pub async fn get_random_characters(count: usize) -> Result<CharacterPage, String> {
    let query = r#"
        query ($page: Int, $perPage: Int) {
            Page(page: $page, perPage: $perPage) {
                pageInfo {
                    lastPage
                }
                characters {
                    id
                    name {
                        full
                        native
                        alternative
                    }
                    image {
                        large
                    }
                }
            }
        }
    "#;

    if count == 0 {
        return Ok(CharacterPage {
            characters: Vec::new(),
            last_page: 1,
        });
    }

    let client = Client::new();
    let first_page: ApiResponse = client
        .post(ANILIST_URL)
        .json(&serde_json::json!({
            "query": query,
            "variables": {
                "page": 1,                "perPage": 50
            }
        }))
        .send()
        .await
        .map_err(|e| format!("Ошибка запроса AniList: {e}"))?
        .error_for_status()
        .map_err(|e| format!("Ошибка HTTP AniList: {e}"))?
        .json()
        .await
        .map_err(|e| format!("Ошибка обработки ответа: {e}"))?;

    let last_page = first_page
        .data
        .page
        .page_info
        .map(|page_info| page_info.last_page)
        .unwrap_or(1)
        .max(1);
    let target_count = count.min(last_page as usize * 50);
    let mut pages: Vec<u32> = (1..=last_page).collect();
    let mut characters = Vec::with_capacity(target_count);

    while characters.len() < target_count && !pages.is_empty() {
        let page_index = {
            let mut rng = rand::rng();
            rng.random_range(0..pages.len())
        };
        let page = pages.swap_remove(page_index);
        let response = client
            .post(ANILIST_URL)
            .json(&serde_json::json!({
                "query": query,
                "variables": {
                    "page":page,
                    "perPage": 50
                }
            }))
            .send()
            .await
            .map_err(|e| format!("Ошибка запроса AniList: {e}"))?
            .error_for_status()
            .map_err(|e| format!("Ошибка HTTP AniList: {e}"))?;

        let result: ApiResponse = response
            .json()
            .await
            .map_err(|e| format!("Ошибка обработки ответа: {e}"))?;

        for character in result.data.page.characters {
            if !characters.iter().any(|c: &Character| c.id == character.id) {
                characters.push(character);
            }

            if characters.len() >= target_count {
                break;
            }
        }
    }

    characters.truncate(target_count);
    Ok(CharacterPage {
        characters,
        last_page,
    })
}
