import { Check, LoaderCircle, Sparkles } from "lucide-react";

export function UpscaleStage({ isUpscaling, hasUpscaledImage, imageName }) {
    return (
        <div className={`upscale-stage ${isUpscaling ? "is-processing" : ""}`} aria-live="polite">
            {isUpscaling ? (
                <div className="upscale-stage-message">
                    <LoaderCircle className="upscale-spinner" size={24} />
                    <span>Изображение обрабатывается</span>
                </div>
            ) : hasUpscaledImage ? (
                <div className="upscale-stage-message complete">
                    <Check size={21} />
                    <span>Апскейл завершён</span>
                </div>
            ) : (
                <div className="upscale-stage-message idle">
                    <Sparkles size={20} />
                    <span>{imageName ? imageName.split(".")[0] : ""}</span>
                </div>
            )}
        </div>
    );
}

export default UpscaleStage;
