import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export function useUpscaler() {
    const [upscaledImageUrl, setUpscaledImageUrl] = useState("");
    const [upscaledImageData, setUpscaledImageData] = useState("");
    const [isUpscaling, setIsUpscaling] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!upscaledImageUrl.startsWith("blob:")) return undefined;
        return () => URL.revokeObjectURL(upscaledImageUrl);
    }, [upscaledImageUrl]);

    function resetUpscale() {
        if (upscaledImageUrl.startsWith("blob:")) URL.revokeObjectURL(upscaledImageUrl);
        setUpscaledImageUrl("");
        setUpscaledImageData("");
        setError("");
        return "Показан исходный файл";
    }

    async function runUpscale(upscaleSource, upscaleFactor) {
        if (!upscaleSource || isUpscaling) return "Выберите изображение";
        setIsUpscaling(true);
        setError("");
        try {
            const outputBytes = await invoke("upscale_image", {
                source: upscaleSource,
                scale: Number(String(upscaleFactor).slice(1)),
            });
            const outputBlob = new Blob([outputBytes], { type: "image/png" });
            const outputUrl = URL.createObjectURL(outputBlob);
            try {
                const outputData = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result ?? ""));
                    reader.onerror = () => reject(reader.error ?? new Error("Не удалось прочитать результат апскейла"));
                    reader.readAsDataURL(outputBlob);
                });
                setUpscaledImageData(outputData);
                setUpscaledImageUrl(outputUrl);
            } catch (error) {
                URL.revokeObjectURL(outputUrl);
                throw error;
            }
            return "Апскейл завершён";
        } catch (error) {
            setError(String(error));
            return "Не удалось увеличить изображение";
        } finally {
            setIsUpscaling(false);
        }
    }

    function clearUpscaleOnSourceChange() {
        setUpscaledImageUrl("");
        setUpscaledImageData("");
        setError("");
    }

    return { upscaledImageUrl, upscaledImageData, isUpscaling, error, resetUpscale, runUpscale, clearUpscaleOnSourceChange };
}

export default useUpscaler;
