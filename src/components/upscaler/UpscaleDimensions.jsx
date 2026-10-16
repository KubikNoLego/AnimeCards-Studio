import { formatDimensions } from "../../lib/format";

export function UpscaleDimensions({ dimensions, upscale }) {
    const multiplier = Number(String(upscale).slice(1)) || 1;
    return (
        <dl className="upscale-dimensions" aria-live="polite">
            <div><dt>Исходный размер</dt><dd>{formatDimensions(dimensions)}</dd></div>
            <div><dt>Размер после {upscale}</dt><dd>{formatDimensions(dimensions, multiplier)}</dd></div>
        </dl>
    );
}

export default UpscaleDimensions;
