import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { FolderOpen } from "lucide-react";
import SelectField from "../ui/SelectField";

export function TemplateSelector({ template, templates, isLoading, error, onChange }) {
    const [isOpening, setIsOpening] = useState(false);
    const [openError, setOpenError] = useState("");
    const options = templates.map((item) => ({ id: item.id, label: item.name }));
    const emptyText = isLoading ? "Загрузка шаблонов…" : error || "Шаблоны не найдены";

    async function handleOpenTemplatesDir() {
        if (isOpening) return;
        setIsOpening(true);
        try {
            await invoke("open_templates_dir");
            setOpenError("");
        } catch (err) {
            setOpenError(String(err));
        } finally {
            setIsOpening(false);
        }
    }

    return (
        <div className="template-select-block">
            <div className="template-select-row">
                <SelectField
                    className="template-select"
                    ariaLabel="Шаблон карты"
                    value={template?.id ?? ""}
                    onChange={onChange}
                    disabled={isLoading || templates.length === 0}
                    options={options}
                    emptyText={emptyText}
                />
                <button
                    type="button"
                    className="template-folder-button"
                    title="Открыть папку с шаблонами"
                    aria-label="Открыть папку с шаблонами"
                    onClick={handleOpenTemplatesDir}
                    disabled={isOpening}
                >
                    <FolderOpen size={15} />
                </button>
            </div>
            {openError ? <p className="template-folder-error" role="alert">{openError}</p> : null}
        </div>
    );
}

export default TemplateSelector;
