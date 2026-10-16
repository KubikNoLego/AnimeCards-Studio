export function ToggleSwitch({ checked, onChange, label, description }) {
    return (
        <div className="switch-row">
            {(label || description) && (
                <div>
                    {label ? <strong>{label}</strong> : null}
                    {description ? <small>{description}</small> : null}
                </div>
            )}
            <button
                type="button"
                className={`toggle ${checked ? "on" : ""}`}
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={() => onChange(!checked)}
            >
                <span />
            </button>
        </div>
    );
}

export default ToggleSwitch;
