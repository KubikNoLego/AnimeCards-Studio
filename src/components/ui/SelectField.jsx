import { ChevronDown } from "lucide-react";

export function SelectField({ id, className = "", label, value, onChange, disabled, options, emptyText, ariaLabel }) {
    return (
        <>
            {label ? <label className="field-label" htmlFor={id}>{label}</label> : null}
            <label className={`select-wrap ${className}`.trim()}>
                <select
                    id={id}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    disabled={disabled}
                    aria-label={ariaLabel ?? label}
                >
                    {options.length === 0
                        ? <option value="">{emptyText}</option>
                        : options.map((option) => (
                            <option key={option.id} value={option.id}>{option.label}</option>
                        ))}
                </select>
                <ChevronDown size={15} />
            </label>
        </>
    );
}

export default SelectField;
