import { CARD_RARITIES } from "../../data/images";

export function RaritySelector({ value, availableRarities, onChange }) {
    const options = availableRarities?.length ? availableRarities : CARD_RARITIES;
    return (
        <section className="property-section rarity-section">
            <h3>Редкость</h3>
            <div className="rarity-options" role="group" aria-label="Редкость карты">
                {options.map((rarity) => (
                    <button
                        key={rarity}
                        type="button"
                        className={`${value === rarity ? "active" : ""} rarity-${rarity.toLowerCase()}`}
                        aria-pressed={value === rarity}
                        onClick={() => onChange("rarity", rarity)}
                    >
                        {rarity}
                    </button>
                ))}
            </div>
        </section>
    );
}

export default RaritySelector;
