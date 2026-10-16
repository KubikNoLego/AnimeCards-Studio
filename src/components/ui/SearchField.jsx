import { Search, X } from "lucide-react";

export function SearchField({ value, onChange, placeholder, label = "Поиск" }) {
    return (
        <label className="search-field" aria-label={label}>
            <Search size={15} />
            <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
            {value && (
                <button type="button" onClick={() => onChange("")} aria-label="Очистить поиск">
                    <X size={14} />
                </button>
            )}
        </label>
    );
}

export default SearchField;
