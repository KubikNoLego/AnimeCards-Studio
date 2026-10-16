export function RangeField({ id, label, value, min, max, unit = "", onChange }) {
    return (
        <>
            <label className="field-label range-label" htmlFor={id}>
                {label} <span>{value}{unit}</span>
            </label>
            <input
                id={id}
                className="range-input"
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(event) => onChange(Number(event.target.value))}
            />
        </>
    );
}

export default RangeField;
