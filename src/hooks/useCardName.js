import { useEffect, useState } from "react";

function stripExtension(fileName) {
    return String(fileName ?? "").replace(/\.[a-z0-9]+$/i, "");
}

/** Название карты: по умолчанию — имя файла/изображения, правится вручную. */
export function useCardName({ localArtwork, localFileName, selectedImage }) {
    const [cardName, setCardNameState] = useState("");
    const [isTouched, setIsTouched] = useState(false);

    useEffect(() => {
        if (isTouched) return;
        if (localArtwork && localFileName) {
            setCardNameState(stripExtension(localFileName));
        } else if (selectedImage?.name) {
            setCardNameState(selectedImage.name);
        } else {
            setCardNameState("");
        }
    }, [localArtwork, localFileName, selectedImage, isTouched]);

    function setCardName(value) {
        setIsTouched(true);
        setCardNameState(value);
    }

    return { cardName, setCardName };
}

export default useCardName;
