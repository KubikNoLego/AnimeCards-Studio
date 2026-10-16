import { RotateCcw, Sparkles } from "lucide-react";
import ActionButton from "../ui/ActionButton";

export function CreateActions({ isCreating, onCreate, onReset }) {
    return (
        <div className="create-wrap">
            <button type="button" className="secondary-button reset-settings-button" onClick={onReset} disabled={isCreating}>
                <RotateCcw size={14} /> Сбросить настройки
            </button>
            <ActionButton className="create-button" loading={isCreating} icon={Sparkles} onClick={onCreate}>
                {isCreating ? "Создаём карту…" : "Создать карту"}
            </ActionButton>
        </div>
    );
}

export default CreateActions;
