import { Folder, Globe2, Sparkles } from "lucide-react";
import Panel from "../ui/Panel";
import SegmentedControl from "../ui/SegmentedControl";
import SearchField from "../ui/SearchField";
import ImageGrid from "./ImageGrid";
import UploadArea from "./UploadArea";

export function ImageBrowser({
    images,
    isSearching,
    lastPage,
    onLoadMore,
    onImageSelect,
    onQueryChange,
    onSearchEngineChange,
    onSourceChange,
    onUpload,
    page,
    query,
    searchEngine,
    searchError,
    selectedImageId,
    source,
}) {
    return (
        <Panel className="browser-panel">
            <div className="panel-heading">
                <div>
                    <span className="eyebrow">Коллекция</span>
                    <h1>Браузер изображений</h1>
                </div>
            </div>
            <SegmentedControl
                className="source-switch"
                label="Источник изображений"
                value={source}
                onChange={onSourceChange}
                options={[
                    { id: "local", label: "Локальные", icon: Folder },
                    { id: "online", label: "Онлайн", icon: Globe2 },
                ]}
            />
            {source === "local" ? (
                <UploadArea onUpload={onUpload} />
            ) : (
                <>
                    <SegmentedControl
                        className="engine-switch"
                        label="Источник поиска"
                        value={searchEngine}
                        onChange={onSearchEngineChange}
                        options={[
                            { id: "anilist", label: "AniList", icon: Sparkles },
                            { id: "danbooru", label: "Danbooru", icon: Globe2 },
                        ]}
                    />
                    <SearchField
                        value={query}
                        onChange={onQueryChange}
                        placeholder={searchEngine === "danbooru" ? "Поиск по тегам" : "Поиск персонажа"}
                    />
                    <ImageGrid
                        images={images}
                        selectedImageId={selectedImageId}
                        isSearching={isSearching}
                        searchError={searchError}
                        searchEngine={searchEngine}
                        query={query}
                        page={page}
                        lastPage={lastPage}
                        onSelect={onImageSelect}
                        onLoadMore={onLoadMore}
                        resetKeys={[query, searchEngine, source]}
                    />
                </>
            )}
        </Panel>
    );
}

export default ImageBrowser;
