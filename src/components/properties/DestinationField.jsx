import { useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { Folder } from "lucide-react";

export function DestinationField({ value, onChange }) {
    const [error, setError] = useState("");

    async function chooseDestination() {
        try {
            const selectedPath = await open({ directory: true, multiple: false, title: "Выберите папку для сохранения" });
            if (selectedPath) {
                onChange(selectedPath);
                setError("");
            }
        } catch (err) {
            setError(String(err));
        }
    }

    return (
        <section className="property-section destination-section">
            <h3>Назначение</h3>
            <label className="field-label" htmlFor="destination">Сохранить в</label>
            <div className="destination-field">
                <input id="destination" value={value} onChange={(event) => onChange(event.target.value)} />
                <button type="button" aria-label="Выбрать папку" onClick={chooseDestination}><Folder size={15} /></button>
            </div>
            {error && <p className="destination-error" role="alert">{error}</p>}
        </section>
    );
}

export default DestinationField;
