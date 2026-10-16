import RangeField from "../ui/RangeField";
import SelectField from "../ui/SelectField";

const POSITIONS = [
    { id: "center", label: "Центр" },
    { id: "left", label: "Слева" },
    { id: "right", label: "Справа" },
    { id: "top", label: "Сверху" },
];

export function CardGeometryControls({ settings, onChange }) {
    return (
        <section className="property-section card-parameters">
            <h3>Параметры карты</h3>
            <SelectField
                id="position"
                className="position-select"
                label="Позиция персонажа"
                value={settings.position}
                onChange={(value) => onChange("position", value)}
                options={POSITIONS}
                emptyText=""
            />
            <RangeField id="scale" label="Масштаб персонажа" value={settings.scale} min={70} max={130} unit="%" onChange={(value) => onChange("scale", value)} />
            <RangeField id="rotation" label="Поворот" value={settings.rotation} min={-15} max={15} unit="°" onChange={(value) => onChange("rotation", value)} />
        </section>
    );
}

export default CardGeometryControls;
