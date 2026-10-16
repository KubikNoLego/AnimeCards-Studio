export function UpscaleOptions({ value, disabled, onChange }) {
    return (
        <div className="upscale-options" role="group" aria-label="Увеличение изображения">
            {["x2", "x4"].map((option) => (
                <button
                    key={option}
                    type="button"
                    className={value === option ? "active" : ""}
                    disabled={disabled}
                    aria-pressed={value === option}
                    onClick={() => onChange(option)}
                >
                    {option}
                </button>
            ))}
        </div>
    );
}

export default UpscaleOptions;
