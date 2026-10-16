export function SegmentedControl({ className = "", label, options, value, onChange, disabled = false }) {
    return (
        <div className={`segmented ${className}`.trim()} role="group" aria-label={label}>
            {options.map((option) => {
                const id = typeof option === "string" ? option : option.id;
                const text = typeof option === "string" ? option : option.label;
                const Icon = typeof option === "object" ? option.icon : null;
                return (
                    <button
                        key={id}
                        type="button"
                        className={value === id ? "active" : ""}
                        disabled={disabled}
                        aria-pressed={value === id}
                        onClick={() => onChange(id)}
                    >
                        {Icon ? <Icon size={14} /> : null} {text}
                    </button>
                );
            })}
        </div>
    );
}

export default SegmentedControl;
