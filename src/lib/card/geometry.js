export const CHARACTER_POSITIONS = {
    center: "50% 39%",
    left: "30% 39%",
    right: "70% 39%",
    top: "50% 25%",
};

export const DEFAULT_BOUNDS = { x: 0, y: 0, width: 100, height: 100 };

export function parsePercentPoint(point) {
    const [x, y] = String(point ?? "50% 50%").split(" ");
    return { x: Number.parseFloat(x) / 100, y: Number.parseFloat(y) / 100 };
}

export function layerRect(layer, cardWidth, cardHeight) {
    const { x, y, width, height } = layer.bounds ?? DEFAULT_BOUNDS;
    return {
        x: (cardWidth * x) / 100,
        y: (cardHeight * y) / 100,
        width: (cardWidth * width) / 100,
        height: (cardHeight * height) / 100,
    };
}

export function getLayerStyle(layer) {
    const { x, y, width, height } = layer.bounds ?? DEFAULT_BOUNDS;
    return {
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: `${width}%`,
        height: `${height}%`,
        zIndex: layer.zIndex,
    };
}
