import { RotateCcw, Sparkles, Zap } from "lucide-react";
import Panel from "../ui/Panel";
import PanelHeading from "../ui/PanelHeading";
import ActionButton from "../ui/ActionButton";
import UpscaleOptions from "./UpscaleOptions";
import UpscaleDimensions from "./UpscaleDimensions";
import UpscaleStage from "./UpscaleStage";
import { useImageDimensions } from "../../hooks/useImageDimensions";

export function UpscalerPanel({
    canUpscale,
    error,
    hasUpscaledImage,
    imageName,
    isUpscaling,
    onReset,
    onUpscale,
    onUpscaleChange,
    previewSource,
    upscale,
}) {
    const dimensions = useImageDimensions(previewSource);
    return (
        <Panel className="upscale-panel">
            <PanelHeading
                title="Апскейлер"
                subtitle="Улучшение качества изображения через AI"
                icon={<Zap size={18} />}
                iconClassName="electric"
            />
            <UpscaleOptions value={upscale} disabled={isUpscaling} onChange={onUpscaleChange} />
            <UpscaleDimensions dimensions={dimensions} upscale={upscale} />
            <UpscaleStage isUpscaling={isUpscaling} hasUpscaledImage={hasUpscaledImage} imageName={imageName} />
            <div className="upscale-action-slot">
                <ActionButton
                    className="upscale-action"
                    loading={isUpscaling}
                    icon={Sparkles}
                    disabled={!canUpscale || !dimensions || isUpscaling}
                    onClick={onUpscale}
                >
                    {isUpscaling ? "Апскейлим…" : `Увеличить ${upscale}`}
                </ActionButton>
                <div className="upscale-feedback" role={error ? "alert" : "status"}>{error || " "}</div>
            </div>
            <button type="button" className="secondary-button upscale-reset" disabled={isUpscaling} onClick={onReset}>
                <RotateCcw size={14} /> Вернуть оригинал
            </button>
        </Panel>
    );
}

export default UpscalerPanel;
