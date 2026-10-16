import { invoke } from "@tauri-apps/api/core";
import { parsePercentPoint } from "./geometry";
import { RARITY_STAMP_COLORS, RARITY_STAMP_SHADOWS } from "./constants";

/** Загружает изображение; http(s) URL пропускает через бэкенд, чтобы не taintить canvas. */
export async function loadImageElement(source) {
    let url = source;
    let revokeObjectUrl = false;

    if (/^https?:\/\//i.test(source)) {
        const bytes = await invoke("fetch_card_image", { source });
        url = URL.createObjectURL(new Blob([bytes]));
        revokeObjectUrl = true;
    }

    try {
        return await new Promise((resolve, reject) => {
            const element = new Image();
            element.onload = () => resolve(element);
            element.onerror = () => reject(new Error(`Не удалось загрузить изображение слоя: ${source.slice(0, 80)}`));
            element.src = url;
        });
    } finally {
        if (revokeObjectUrl) URL.revokeObjectURL(url);
    }
}

/** Рисует изображение по правилам CSS object-fit/object-position внутри rect слоя. */
export function drawFittedImage(context, element, rect, { objectFit, objectPosition, transform }) {
    const sourceWidth = element.naturalWidth;
    const sourceHeight = element.naturalHeight;
    let drawWidth;
    let drawHeight;

    if (objectFit === "fill") {
        drawWidth = rect.width;
        drawHeight = rect.height;
    } else {
        const ratio =
            objectFit === "contain"
                ? Math.min(rect.width / sourceWidth, rect.height / sourceHeight)
                : Math.max(rect.width / sourceWidth, rect.height / sourceHeight);
        drawWidth = sourceWidth * ratio;
        drawHeight = sourceHeight * ratio;
    }

    const offsetX = parsePercentPoint(objectPosition).x;
    const offsetY = parsePercentPoint(objectPosition).y;
    const drawX = rect.x + (rect.width - drawWidth) * offsetX;
    const drawY = rect.y + (rect.height - drawHeight) * offsetY;
    const centerX = rect.x + rect.width / 2;
    const centerY = rect.y + rect.height / 2;

    context.save();
    context.beginPath();
    context.rect(rect.x, rect.y, rect.width, rect.height);
    context.clip();

    if (transform) {
        context.translate(centerX, centerY);
        context.rotate((transform.rotation * Math.PI) / 180);
        context.scale(transform.scale, transform.scale);
        context.translate(-centerX, -centerY);
    }

    context.drawImage(element, drawX, drawY, drawWidth, drawHeight);
    context.restore();
}

function roundedRectPath(context, x, y, width, height, radius) {
    context.beginPath();
    if (typeof context.roundRect === "function") {
        context.roundRect(x, y, width, height, radius);
        return;
    }
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
    context.closePath();
}

/** CSS-фолбэк рамки, когда у шаблона нет PNG-границы. */
export function drawFallbackFrame(context, rect) {
    const inset = Math.max(2, rect.width * 0.00625);
    context.save();
    roundedRectPath(context, rect.x + inset, rect.y + inset, rect.width - inset * 2, rect.height - inset * 2, 2);
    context.lineWidth = Math.max(2, rect.width * 0.0025);
    context.strokeStyle = "#f3c771";
    context.stroke();
    context.restore();
}

export function drawVignette(context, rect) {
    const gradient = context.createLinearGradient(0, rect.y, 0, rect.y + rect.height);
    gradient.addColorStop(0, "rgba(11, 16, 27, 0.07)");
    gradient.addColorStop(0.55, "rgba(11, 16, 27, 0.07)");
    gradient.addColorStop(1, "rgba(8, 12, 28, 0.80)");
    context.save();
    context.fillStyle = gradient;
    context.fillRect(rect.x, rect.y, rect.width, rect.height);
    context.restore();
}

export function drawRarityStamp(context, rect, rarity) {
    const fontSize = Math.max(12, rect.width * 0.02875);
    context.save();
    context.font = `italic 800 ${fontSize}px "Manrope", sans-serif`;
    context.textAlign = "right";
    context.textBaseline = "top";
    const shadowColor = RARITY_STAMP_SHADOWS[rarity];
    if (shadowColor && shadowColor !== "transparent") {
        context.shadowColor = shadowColor;
        context.shadowBlur = fontSize * 0.5;
    }
    context.fillStyle = RARITY_STAMP_COLORS[rarity] ?? "#ffffff";
    context.fillText(rarity, rect.x + rect.width - fontSize * 0.43, rect.y + fontSize * 0.48);
    context.restore();
}
