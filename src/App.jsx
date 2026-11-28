import { useEffect, useMemo, useState } from "react";
import ImageBrowser from "./components/browser/ImageBrowser";
import PropertiesPanel from "./components/properties/PropertiesPanel";
import TopBar from "./components/layout/TopBar";
import StatusBar from "./components/layout/StatusBar";
import TemplatePanel from "./components/template/TemplatePanel";
import UpscalerPanel from "./components/upscaler/UpscalerPanel";
import { IMAGE_CATALOG } from "./data/images";
import { useTemplates } from "./hooks/useTemplates";
import { useImageSearch } from "./hooks/useImageSearch";
import { useCardSettings } from "./hooks/useCardSettings";
import { useUpscaler } from "./hooks/useUpscaler";
import { useCardName } from "./hooks/useCardName";
import { useCreateCard, useExportSettings } from "./hooks/useCreateCard";
import { formatBytes } from "./lib/format";
import "./App.scss";

function App() {
  const [source, setSource] = useState("online");
  const [status, setStatus] = useState("Готово");
  const search = useImageSearch({ source });
  const { templates, isLoading, error } = useTemplates();
  const {
    cardSettings: raw,
    updateCardSetting,
    resetCardSettings,
  } = useCardSettings();
  const upscaler = useUpscaler();
  const creator = useCreateCard();
  const { exportFormat, changeExportFormat, quality, changeQuality } =
    useExportSettings();
  const images = useMemo(
    () => (source !== "online" ? IMAGE_CATALOG : (search.onlineImages ?? [])),
    [source, search.onlineImages],
  );
  const selectedImage =
    images.find((i) => i.id === search.selectedImageId) ??
    (source === "online" ? search.selectedImageData : IMAGE_CATALOG[0]);
  const template = useMemo(
    () =>
      templates.find((t) => t.id === raw.templateId) ?? templates[0] ?? null,
    [templates, raw.templateId],
  );
  const rarityOrder = { C: 0, B: 1, S: 2, SR: 3, SSR: 4, R: 5 };

  const rarities = useMemo(() => {
    const rawRarities = template?.assets?.rarities
      ? Object.keys(template.assets.rarities)
      : [];
    return rawRarities.sort(
      (a, b) => (rarityOrder[a] ?? Infinity) - (rarityOrder[b] ?? Infinity),
    );
  }, [template]);
  const settings = useMemo(
    () =>
      rarities?.length && !rarities.includes(raw.rarity)
        ? { ...raw, rarity: rarities[rarities.length - 1] }
        : raw,
    [raw, rarities],
  );
  const originalSrc = search.localArtwork || selectedImage.src;
  const upSrc =
    upscaler.upscaledImageData ||
    (search.localArtwork ? search.localArtworkData : selectedImage.src);
  const { cardName, setCardName } = useCardName({
    localArtwork: search.localArtwork,
    localFileName: search.localFileName,
    selectedImage,
  });
  const previewSrc = upscaler.upscaledImageUrl || originalSrc;
  const fileNamePreview = `card_${(cardName.trim() || selectedImage?.name || "card").replace(/[\\/:*?"<>|]+/g, "-")}_${settings.rarity}.${exportFormat}`;
  useEffect(() => {
    upscaler.clearUpscaleOnSourceChange();
  }, [search.selectedImageId, search.localArtwork]);
  async function onUpload(e) {
    upscaler.clearUpscaleOnSourceChange();
    setStatus(search.handleUpload(e) || status);
  }
  function onSelect(id) {
    upscaler.clearUpscaleOnSourceChange();
    search.handleImageSelect(id, images);
  }
  async function onUpscale() {
    setStatus(await upscaler.runUpscale(upSrc, settings.upscale));
  }
  async function onCreate() {
    setStatus(
      await creator.createCard({
        previewSource: previewSrc,
        settings,
        template,
        imageName: selectedImage?.name,
        cardName,
        exportFormat,
        quality,
      }),
    );
  }
  return (
    <main className="studio-shell">
      <TopBar />
      <section className="workspace" id="studio" aria-label="Редактор карточек">
        <ImageBrowser
          images={images}
          isSearching={search.isSearching}
          lastPage={search.lastPage}
          onImageSelect={onSelect}
          onLoadMore={search.loadMore}
          onQueryChange={search.changeQuery}
          onSearchEngineChange={search.changeSearchEngine}
          onSourceChange={setSource}
          onUpload={onUpload}
          page={search.page}
          query={search.query}
          searchEngine={search.searchEngine}
          searchError={search.searchError}
          selectedImageId={search.selectedImageId}
          source={source}
        />
        <UpscalerPanel
          canUpscale={Boolean(upSrc) && !upscaler.isUpscaling}
          error={upscaler.error}
          hasUpscaledImage={Boolean(upscaler.upscaledImageUrl)}
          imageName={selectedImage.name}
          isUpscaling={upscaler.isUpscaling}
          onReset={() => setStatus(upscaler.resetUpscale())}
          onUpscale={onUpscale}
          onUpscaleChange={(v) => updateCardSetting("upscale", v)}
          previewSource={previewSrc}
          upscale={settings.upscale}
        />
        <TemplatePanel
          cardSettings={settings}
          error={error}
          image={selectedImage}
          isLoading={isLoading}
          onTemplateChange={(id) => updateCardSetting("templateId", id)}
          previewSource={previewSrc}
          template={template}
          templates={templates}
        />
        <PropertiesPanel
          availableRarities={rarities}
          cardSettings={settings}
          cardName={cardName}
          onCardNameChange={setCardName}
          fileNamePreview={fileNamePreview}
          exportFormat={exportFormat}
          quality={quality}
          onExportFormatChange={changeExportFormat}
          onQualityChange={changeQuality}
          lastExportSize={
            creator.lastExportSize != null
              ? formatBytes(creator.lastExportSize)
              : ""
          }
          destination={creator.destination}
          isCreating={creator.isCreating}
          onCreate={onCreate}
          onDestinationChange={creator.setDestination}
          onReset={() => setStatus(resetCardSettings())}
          onSettingChange={updateCardSetting}
        />
      </section>
      <StatusBar
        destination={creator.destination}
        isLoading={isLoading}
        status={status}
        template={template}
      />
    </main>
  );
}

export default App;
