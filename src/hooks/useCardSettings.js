import { useState } from "react";

export const INITIAL_CARD_SETTINGS = {
    templateId: "default",
    rarity: "SSR",
    shiny: false,
    scale: 100,
    rotation: 0,
    position: "center",
    upscale: "x2",
};

export function useCardSettings() {
    const [cardSettings, setCardSettings] = useState(INITIAL_CARD_SETTINGS);

    function updateCardSetting(name, value) {
        setCardSettings((current) => ({ ...current, [name]: value }));
    }

    function resetCardSettings() {
        setCardSettings((current) => ({
            ...INITIAL_CARD_SETTINGS,
            templateId: current.templateId,
            upscale: current.upscale,
        }));
        return "Настройки карты сброшены";
    }

    return { cardSettings, updateCardSetting, resetCardSettings };
}

export default useCardSettings;
