import { IMAGE_CATALOG } from "../data/images";

function formatTag(tag) {
    return tag?.replaceAll("_", " ");
}

export function mapDanbooruPost(post) {
    const characterTag = post.character_tags[0];
    const animeTag = post.anime_tags[0];
    return {
        id: `danbooru-${post.id}`,
        name: formatTag(characterTag) || formatTag(animeTag) || `Пост #${post.id}`,
        description: formatTag(animeTag) || `Danbooru · #${post.id}`,
        tone: "warm",
        preview: post.preview_url,
        src: post.image_url,
    };
}

export function mapAnilistCharacter(character, engine) {
    return {
        id: `${engine}-${character.id}`,
        name: character.name?.full || character.name?.native || "Неизвестный персонаж",
        description: character.name?.native || "AniList",
        tone: "warm",
        src: character.image?.large || IMAGE_CATALOG[0].src,
    };
}

export function mergeUniqueImages(current, next) {
    const existingIds = new Set((current ?? []).map((image) => image.id));
    return [...(current ?? []), ...next.filter((image) => !existingIds.has(image.id))];
}
