import { useEffect, useState } from "react";

export function useImageDimensions(source) {
    const [dimensions, setDimensions] = useState(null);

    useEffect(() => {
        if (!source) {
            setDimensions(null);
            return undefined;
        }
        let isCurrentImage = true;
        const image = new Image();
        setDimensions(null);
        image.onload = () => {
            if (!isCurrentImage) return;
            setDimensions({ width: image.naturalWidth, height: image.naturalHeight });
        };
        image.onerror = () => {
            if (isCurrentImage) setDimensions(null);
        };
        image.src = source;
        return () => {
            isCurrentImage = false;
            image.onload = null;
            image.onerror = null;
        };
    }, [source]);

    return dimensions;
}

export default useImageDimensions;
