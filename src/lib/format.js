export function formatDimensions(dimensions, multiplier = 1) {
    if (!dimensions) return "Определяем…";
    return `${dimensions.width * multiplier} × ${dimensions.height * multiplier} px`;
}

export const EXPORT_FORMATS = [
    { id: "png", label: "PNG", hint: "Без потерь" },
    { id: "jpg", label: "JPG", hint: "Меньше вес" },
    { id: "webp", label: "WebP", hint: "Макс. сжатие" },
];

export const EXPORT_MIME_TYPES = {
    png: "image/png",
    jpg: "image/jpeg",
    webp: "image/webp",
};

export function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "—";
    if (bytes < 1024) return `${bytes} Б`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
}

export function buildCardFileName({ cardName, imageName, templateId, rarity, shiny }) {
    const baseName = (cardName ?? imageName ?? "card").trim() || "card";
    const shinyPart = shiny ? "(shiny)" : "";
    return [`card_`, baseName, rarity, shinyPart]
        .filter(Boolean)
        .join("_")
        .replace(/[\\/:*?"<>|]+/g, "-");
}
