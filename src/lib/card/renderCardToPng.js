import { CHARACTER_POSITIONS } from "./geometry";
import { layerRect } from "./geometry";
import { drawFallbackFrame, drawFittedImage, drawRarityStamp, drawVignette, loadImageElement } from "./painters";
import { EXPORT_MIME_TYPES } from "../format";

function normalizeExportOptions({ exportFormat = "png", quality = 92 } = {}) {
    const format = EXPORT_MIME_TYPES[exportFormat] ? exportFormat : "png";
    const safeQuality = Math.min(100, Math.max(1, Math.round(Number(quality) || 92)));
    return { format, quality: safeQuality };
}

async function encodeCanvas(canvas, { format, quality }) {
    // JPEG не умеет прозрачность — заливаем фон перед кодированием.
    const source = format === "jpg" ? flattenCanvas(canvas) : canvas;
    const mimeType = EXPORT_MIME_TYPES[format];
    const blob = await new Promise((resolve, reject) => {
        source.toBlob(
            (result) => (result ? resolve(result) : reject(new Error("Не удалось подготовить файл карты"))),
            mimeType,
            format === "png" ? undefined : quality / 100,
        );
    });
    return new Uint8Array(await blob.arrayBuffer());
}

/** Убирает альфа-канал: JPEG иначе даст чёрный фон на прозрачных местах. */
function flattenCanvas(canvas) {
    const flat = document.createElement("canvas");
    flat.width = canvas.width;
    flat.height = canvas.height;
    const context = flat.getContext("2d");
    context.fillStyle = "#171a28";
    context.fillRect(0, 0, flat.width, flat.height);
    context.drawImage(canvas, 0, 0);
    return flat;
}

/**
 * Композитит карту из слоёв шаблона на canvas и возвращает байты файла.
 * Учитывает редкость, shiny, масштаб/поворот/позицию персонажа и параметры слоёв шаблона.
 */
export async function renderCardToPng({ previewSource, settings, template, exportFormat, quality }) {
    if (!template?.dimensions) throw new Error("Шаблон карты не загружен");
    if (!previewSource) throw new Error("Выберите изображение для карты");

    const { width: cardWidth, height: cardHeight } = template.dimensions;
    const canvas = document.createElement("canvas");
    canvas.width = cardWidth;
    canvas.height = cardHeight;
    const context = canvas.getContext("2d");

    context.fillStyle = "#171a28";
    context.fillRect(0, 0, cardWidth, cardHeight);

    const imageCache = new Map();
    function imageFor(source) {
        if (!imageCache.has(source)) imageCache.set(source, loadImageElement(source));
        return imageCache.get(source);
    }

    const layers = [...template.layers].sort((first, second) => first.zIndex - second.zIndex);
    const assets = template.assets ?? {};
    const characterPosition = CHARACTER_POSITIONS[settings.position] ?? CHARACTER_POSITIONS.center;

    for (const layer of layers) {
        const rect = layerRect(layer, cardWidth, cardHeight);

        if (layer.type === "image") {
            const source = layer.source === "selected" ? previewSource : layer.asset;
            if (!source) continue;
            const element = await imageFor(source);
            const objectPosition =
                layer.source === "selected"
                    ? characterPosition
                    : `${layer.objectPosition?.x ?? 50}% ${layer.objectPosition?.y ?? 50}%`;
            drawFittedImage(context, element, rect, {
                objectFit: layer.objectFit ?? "cover",
                objectPosition,
                transform:
                    layer.source === "selected"
                        ? { scale: settings.scale / 100, rotation: settings.rotation }
                        : undefined,
            });
            continue;
        }

        if (layer.type === "rarity") {
            const source = assets.rarities?.[settings.rarity];
            if (!source) continue;
            drawFittedImage(context, await imageFor(source), rect, {
                objectFit: layer.objectFit ?? "fill",
                objectPosition: "50% 50%",
            });
            continue;
        }

        if (layer.type === "shine") {
            if (!settings.shiny || !assets.shiny) continue;
            drawFittedImage(context, await imageFor(assets.shiny), rect, {
                objectFit: layer.objectFit ?? "fill",
                objectPosition: "50% 50%",
            });
            continue;
        }

        if (layer.type === "frame") {
            if (assets.border) {
                drawFittedImage(context, await imageFor(assets.border), rect, {
                    objectFit: layer.objectFit ?? "fill",
                    objectPosition: "50% 50%",
                });
            } else {
                drawFallbackFrame(context, rect);
            }
            continue;
        }

        if (layer.type === "overlay") {
            drawVignette(context, rect);
            continue;
        }

        if (layer.type === "rarityStamp") {
            drawRarityStamp(context, rect, settings.rarity);
        }
    }

    const bytes = await encodeCanvas(canvas, normalizeExportOptions({ exportFormat, quality }));

    return { bytes, ...normalizeExportOptions({ exportFormat, quality }) };
}
