import Modal from "../ui/Modal";
import CardPreview from "./CardPreview";

export function CardPreviewModal({ template, image, previewSource, settings, onClose }) {
    return (
        <Modal
            title="Предпросмотр карты"
            subtitle={`${template.name} · ${image.name}`}
            onClose={onClose}
            labelledBy="card-preview-title"
        >
            <div className="card-preview-modal-stage">
                <CardPreview image={image} previewSource={previewSource} settings={settings} template={template} />
            </div>
        </Modal>
    );
}

export default CardPreviewModal;
