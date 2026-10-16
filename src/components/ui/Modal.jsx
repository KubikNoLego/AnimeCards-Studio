import { useEffect } from "react";
import { X } from "lucide-react";

export function Modal({ title, subtitle, onClose, children, labelledBy = "modal-title" }) {
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === "Escape") onClose();
        }
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div
            className="preview-modal-backdrop card-preview-backdrop"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section className="preview-modal card-preview-modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
                <div className="preview-modal-header">
                    <div>
                        <h2 id={labelledBy}>{title}</h2>
                        {subtitle ? <span>{subtitle}</span> : null}
                    </div>
                    <button className="icon-button preview-modal-close" onClick={onClose} aria-label="Закрыть">
                        <X size={17} />
                    </button>
                </div>
                {children}
            </section>
        </div>
    );
}

export default Modal;
