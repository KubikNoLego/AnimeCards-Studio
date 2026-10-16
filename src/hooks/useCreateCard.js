import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { renderCardToPng } from "../lib/card/renderCardToPng";
import { buildCardFileName, EXPORT_MIME_TYPES, formatBytes } from "../lib/format";

const FALLBACK_SAVE_DIR = "AnimeCards";

export const DEFAULT_EXPORT_FORMAT = "png";
export const DEFAULT_EXPORT_QUALITY = 92;

/** Параметры экспорта: формат файла и качество сжатия (для JPG/WebP). */
export function useExportSettings() {
    const [exportFormat, setExportFormat] = useState(DEFAULT_EXPORT_FORMAT);
    const [quality, setQuality] = useState(DEFAULT_EXPORT_QUALITY);

    function changeExportFormat(format) {
        if (EXPORT_MIME_TYPES[format]) setExportFormat(format);
    }

    function changeQuality(value) {
        setQuality(Math.min(100, Math.max(1, Math.round(Number(value) || DEFAULT_EXPORT_QUALITY))));
    }

    return { exportFormat, changeExportFormat, quality, changeQuality };
}

export function useCreateCard() {
    const [isCreating, setIsCreating] = useState(false);
    const [destination, setDestination] = useState("");
    const [isDestinationLoading, setIsDestinationLoading] = useState(true);
    const [lastExportSize, setLastExportSize] = useState(null);

    // Кроссплатформенный путь по умолчанию: системная папка изображений + AnimeCards.
    useEffect(() => {
        let isCurrent = true;
        invoke("get_default_save_dir")
            .then((dir) => {
                if (isCurrent && dir) setDestination(String(dir));
            })
            .catch(() => {
                if (isCurrent) setDestination(FALLBACK_SAVE_DIR);
            })
            .finally(() => {
                if (isCurrent) setIsDestinationLoading(false);
            });
        return () => {
            isCurrent = false;
        };
    }, []);

    async function createCard({ previewSource, settings, template, imageName, cardName, exportFormat, quality }) {
        if (isCreating) return "Уже создаём карту…";
        if (!template) return "Шаблон карты не загружен";
        if (!previewSource) return "Выберите изображение для карты";
        if (isDestinationLoading) return "Определяем папку для сохранения…";
        if (!destination.trim()) return "Укажите папку для сохранения";

        setIsCreating(true);
        try {
            const { bytes, format } = await renderCardToPng({ previewSource, settings, template, exportFormat, quality });
            setLastExportSize(bytes.length);
            const fileName = buildCardFileName({
                cardName: cardName.trim() || imageName,
                templateId: template.id,
                rarity: settings.rarity,
                shiny: settings.shiny,
            });
            const savedPath = await invoke("save_card", { destination, fileName, data: Array.from(bytes), extension: format });
            return `Карта сохранена (${format.toUpperCase()}, ${formatBytes(bytes.length)}): ${savedPath}`;
        } catch (error) {
            return `Не удалось создать карту: ${String(error)}`;
        } finally {
            setIsCreating(false);
        }
    }

    return { isCreating, destination, setDestination, isDestinationLoading, lastExportSize, createCard };
}

export default useCreateCard;
