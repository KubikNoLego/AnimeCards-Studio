import ToggleSwitch from "../ui/ToggleSwitch";

export function ShinyToggle({ checked, onChange }) {
    return (
        <section className="property-section finish-section">
            <ToggleSwitch
                label="Shiny"
                description="Голографический блеск"
                checked={checked}
                onChange={(value) => onChange("shiny", value)}
            />
        </section>
    );
}

export default ShinyToggle;
