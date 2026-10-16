import { CHARACTER_POSITIONS } from "../../../lib/card/geometry";
import { getLayerStyle } from "../../../lib/card/geometry";

export function SelectedImageLayer({ layer, image, previewSource, settings }) {
    const objectPosition = CHARACTER_POSITIONS[settings.position];
    return (
        <div className="card-image-layer" style={getLayerStyle(layer)}>
            <img
                src={previewSource}
                alt={image.name}
                style={{
                    objectFit: layer.objectFit ?? "cover",
                    objectPosition,
                    transform: `scale(${settings.scale / 100}) rotate(${settings.rotation}deg)`,
                }}
            />
        </div>
    );
}

export function StaticImageLayer({ layer }) {
    if (!layer.asset) return null;
    const objectPosition = `${layer.objectPosition?.x ?? 50}% ${layer.objectPosition?.y ?? 50}%`;
    return (
        <div className="card-image-layer" style={getLayerStyle(layer)}>
            <img
                src={layer.asset}
                alt={layer.name}
                style={{ objectFit: layer.objectFit ?? "cover", objectPosition }}
            />
        </div>
    );
}

export function RarityLayer({ layer, rarity, assets }) {
    const source = assets?.rarities?.[rarity];
    if (!source) return null;
    return (
        <div className="card-image-layer" style={getLayerStyle(layer)}>
            <img src={source} alt="" style={{ objectFit: layer.objectFit ?? "fill" }} />
        </div>
    );
}

export function ShineLayer({ layer, shiny, assets }) {
    if (!shiny) return null;
    const source = assets?.shiny;
    if (!source) return null;
    return (
        <div className="card-image-layer" style={getLayerStyle(layer)}>
            <img src={source} alt="" style={{ objectFit: layer.objectFit ?? "fill" }} />
        </div>
    );
}

export function FrameLayer({ layer, assets }) {
    const style = getLayerStyle(layer);
    return assets?.border
        ? <img className="card-frame-image" src={assets.border} alt="" style={style} />
        : <div className="card-ornament" style={style} />;
}

export function OverlayLayer({ layer }) {
    return <div className="card-vignette" style={getLayerStyle(layer)} />;
}

export function StampLayer({ layer, rarity }) {
    return (
        <span className={`rarity-stamp stamp-${rarity.toLowerCase()}`} style={getLayerStyle(layer)}>
            {rarity}
        </span>
    );
}
