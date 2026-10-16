import { EXPORT_FORMATS } from "../../lib/format";
import RangeField from "../ui/RangeField";

export function ExportFormatSelector({ exportFormat, quality, onFormatChange, onQualityChange, lastExportSize }) {
    const isLossless = exportFormat === "png";
    return (
        <section className="property-section export-section">
            <h3>Формат файла</h3>
            <div className="export-options" role="group" aria-label="Формат файла карты">
                {EXPORT_FORMATS.map((format) => (
                    <button
                        key={format.id}
                        type="button"
                        className={exportFormat === format.id ? "active" : ""}
                        aria-pressed={exportFormat === format.id}
                        onClick={() => onFormatChange(format.id)}
                        title={format.hint}
                    >
                        {format.label}
                    </button>
                ))}
            </div>
            {isLossless ? (
                <small className="export-hint">PNG — без потерь, качество не применяется</small>
            ) : (
                <>
                    <RangeField
                        id="export-quality"
                        label="Качество сжатия"
                        value={quality}
                        min={10}
                        max={100}
                        unit="%"
                        onChange={onQualityChange}
                    />
                    <small className="export-hint">
                        {exportFormat.toUpperCase()} · {quality}%{lastExportSize ? ` · последний файл: ${lastExportSize}` : ""}
                    </small>
                </>
            )}
        </section>
    );
}

export default ExportFormatSelector;
