export function ImageTile({ image, selected, onSelect }) {
    return (
        <button
            type="button"
            className={`image-tile ${selected ? "chosen" : ""}`}
            onClick={() => onSelect(image.id)}
            aria-pressed={selected}
        >
            <span className={`tile-art tone-${image.tone}`} style={{ backgroundImage: `url(${image.preview || image.src})` }} />
            <span className="tile-name">{image.name}</span>
            <span className="tile-detail">{image.description}</span>
        </button>
    );
}

export default ImageTile;
