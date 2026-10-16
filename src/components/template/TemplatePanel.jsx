import { useState } from "react";
import { Eye, ImagePlus } from "lucide-react";
import Panel from "../ui/Panel";
import PanelHeading from "../ui/PanelHeading";
import { LoadingBlock } from "../ui/EmptyState";
import TemplateSelector from "./TemplateSelector";
import CardPreview from "./CardPreview";
import CardPreviewModal from "./CardPreviewModal";

export function TemplatePanel({ cardSettings, error, image, isLoading, onTemplateChange, previewSource, template, templates }) {
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    return (
        <Panel className="card-panel">
            <PanelHeading
                title="Шаблон карты"
                subtitle="Настройте оформление"
                icon={<ImagePlus size={17} />}
                iconClassName="card-icon"
            />
            <TemplateSelector
                template={template}
                templates={templates}
                isLoading={isLoading}
                error={error}
                onChange={onTemplateChange}
            />
            {isLoading ? (
                <LoadingBlock text="Загрузка шаблона…" />
            ) : template ? (
                <>
                    <div className="card-preview-stage">
                        <CardPreview image={image} previewSource={previewSource} settings={cardSettings} template={template} />
                    </div>
                    <button type="button" className="secondary-button template-preview-button" onClick={() => setIsPreviewOpen(true)}>
                        <Eye size={14} /> Предпросмотр карты
                    </button>
                </>
            ) : (
                <div className="card-loading" role="alert"><span>{error || "Шаблон недоступен"}</span></div>
            )}
            {isPreviewOpen && template && (
                <CardPreviewModal
                    template={template}
                    image={image}
                    previewSource={previewSource}
                    settings={cardSettings}
                    onClose={() => setIsPreviewOpen(false)}
                />
            )}
        </Panel>
    );
}

export default TemplatePanel;
