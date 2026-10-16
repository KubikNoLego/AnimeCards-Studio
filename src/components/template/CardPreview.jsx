import {
    FrameLayer,
    OverlayLayer,
    RarityLayer,
    SelectedImageLayer,
    ShineLayer,
    StampLayer,
    StaticImageLayer,
} from "./layers/CardLayers";

function CardLayer({ image, layer, previewSource, settings, assets }) {
    switch (layer.type) {
        case "image":
            return layer.source === "selected"
                ? <SelectedImageLayer layer={layer} image={image} previewSource={previewSource} settings={settings} />
                : <StaticImageLayer layer={layer} />;
        case "rarity":
            return <RarityLayer layer={layer} rarity={settings.rarity} assets={assets} />;
        case "shine":
            return <ShineLayer layer={layer} shiny={settings.shiny} assets={assets} />;
        case "frame":
            return <FrameLayer layer={layer} assets={assets} />;
        case "overlay":
            return <OverlayLayer layer={layer} />;
        case "rarityStamp":
            return <StampLayer layer={layer} rarity={settings.rarity} />;
        default:
            return null;
    }
}

export function CardPreview({ image, previewSource, settings, template }) {
    const layers = [...template.layers].sort((first, second) => first.zIndex - second.zIndex);
    return (
        <div
            className={`trading-card ${settings.shiny ? "is-shiny" : ""}`}
            style={{
                aspectRatio: `${template.dimensions.width} / ${template.dimensions.height}`,
                "--card-w": template.dimensions.width,
                "--card-h": template.dimensions.height,
            }}
        >
            {layers.map((layer) => (
                <CardLayer
                    key={layer.id}
                    image={image}
                    layer={layer}
                    previewSource={previewSource}
                    settings={settings}
                    assets={template.assets}
                />
            ))}
        </div>
    );
}

export default CardPreview;
