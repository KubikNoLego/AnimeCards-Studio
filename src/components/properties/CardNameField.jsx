export function CardNameField({ value, onChange, fileNamePreview }) {
    // fileNamePreview уже содержит расширение (имя.png) — показываем как есть.
    return (
        <section className="property-section card-name-section">
            <h3>Название карты</h3>
            <label className="field-label" htmlFor="card-name">Имя файла при сохранении</label>
            <input
                id="card-name"
                className="card-name-input"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Например, Haru Urara"
                maxLength={80}
                autoComplete="off"
            />
            {fileNamePreview ? <small className="card-name-preview">{fileNamePreview}</small> : null}
        </section>
    );
}

export default CardNameField;
