import SelectField from "../ui/SelectField";

export function TemplateSelector({ template, templates, isLoading, error, onChange }) {
    const options = templates.map((item) => ({ id: item.id, label: item.name }));
    const emptyText = isLoading ? "Загрузка шаблонов…" : error || "Шаблоны не найдены";
    return (
        <SelectField
            className="template-select"
            ariaLabel="Шаблон карты"
            value={template?.id ?? ""}
            onChange={onChange}
            disabled={isLoading || templates.length === 0}
            options={options}
            emptyText={emptyText}
        />
    );
}

export default TemplateSelector;
