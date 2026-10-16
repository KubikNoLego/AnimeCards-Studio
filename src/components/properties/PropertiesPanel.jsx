import { Settings2 } from "lucide-react";
import Panel from "../ui/Panel";
import PanelHeading from "../ui/PanelHeading";
import RaritySelector from "./RaritySelector";
import ShinyToggle from "./ShinyToggle";
import CardGeometryControls from "./CardGeometryControls";
import ExportFormatSelector from "./ExportFormatSelector";
import CardNameField from "./CardNameField";
import DestinationField from "./DestinationField";
import CreateActions from "./CreateActions";

export function PropertiesPanel({ availableRarities = null, cardSettings, cardName, onCardNameChange, fileNamePreview, exportFormat, quality, onExportFormatChange, onQualityChange, lastExportSize, destination, isCreating, onCreate, onDestinationChange, onReset, onSettingChange }) {
    return (
        <Panel as="aside" className="properties-panel">
            <PanelHeading
                className="properties-heading"
                title="Свойства шаблона"
                subtitle="Тонкая настройка карты"
                icon={<Settings2 size={17} />}
                iconClassName="property-icon"
            />
            <RaritySelector value={cardSettings.rarity} availableRarities={availableRarities} onChange={onSettingChange} />
            <ShinyToggle checked={cardSettings.shiny} onChange={onSettingChange} />
            <CardGeometryControls settings={cardSettings} onChange={onSettingChange} />
            <CardNameField value={cardName} onChange={onCardNameChange} fileNamePreview={fileNamePreview} />
            <ExportFormatSelector exportFormat={exportFormat} quality={quality} onFormatChange={onExportFormatChange} onQualityChange={onQualityChange} lastExportSize={lastExportSize} />
            <DestinationField value={destination} onChange={onDestinationChange} />
            <CreateActions isCreating={isCreating} onCreate={onCreate} onReset={onReset} />
        </Panel>
    );
}

export default PropertiesPanel;
