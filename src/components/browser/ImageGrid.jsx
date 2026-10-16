import ImageTile from "./ImageTile";
import EmptyState from "../ui/EmptyState";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";

export function ImageGrid({ images, selectedImageId, isSearching, searchError, searchEngine, query, page, lastPage, onSelect, onLoadMore, resetKeys }) {
    const { gridRef, handleScroll } = useInfiniteScroll({
        canLoadMore: !isSearching && page < lastPage,
        onLoadMore,
        resetKeys,
    });

    return (
        <div className="image-grid" ref={gridRef} onScroll={handleScroll}>
            {images.map((image) => (
                <ImageTile key={image.id} image={image} selected={selectedImageId === image.id} onSelect={onSelect} />
            ))}
            {isSearching && (
                <EmptyState
                    loading
                    loadingText={searchEngine === "danbooru" ? "Ищем изображения в Danbooru…" : "Ищем персонажей в AniList…"}
                />
            )}
            {!isSearching && images.length === 0 && (
                <EmptyState emptyText={query.trim() ? "Ничего не найдено" : "Нет изображений"} error={searchError} />
            )}
            {!isSearching && images.length > 0 && searchError && <EmptyState error={searchError} emptyText="" />}
        </div>
    );
}

export default ImageGrid;
