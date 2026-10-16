import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { IMAGE_CATALOG } from "../data/images";
import { mapAnilistCharacter, mapDanbooruPost, mergeUniqueImages } from "../lib/mappers";

export function useImageSearch({ source }) {
    const [query, setQuery] = useState("");
    const [searchEngine, setSearchEngine] = useState("anilist");
    const [onlineImages, setOnlineImages] = useState(null);
    const [isSearching, setIsSearching] = useState(true);
    const [searchError, setSearchError] = useState("");
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [selectedImageId, setSelectedImageId] = useState(IMAGE_CATALOG[0].id);
    const [selectedImageData, setSelectedImageData] = useState(IMAGE_CATALOG[0]);
    const [localArtwork, setLocalArtwork] = useState("");
    const [localArtworkData, setLocalArtworkData] = useState("");
    const [localFileName, setLocalFileName] = useState("");
    const hasManuallySelectedImage = useRef(false);

    useEffect(() => {
        if (!localArtwork.startsWith("blob:")) return undefined;
        return () => URL.revokeObjectURL(localArtwork);
    }, [localArtwork]);

    useEffect(() => {
        const searchTerm = query.trim();
        if (source !== "online") {
            setIsSearching(false);
            setSearchError("");
            return undefined;
        }
        let isCurrentRequest = true;
        const timeoutId = window.setTimeout(async () => {
            setIsSearching(true);
            setSearchError("");
            try {
                const isDanbooru = searchEngine === "danbooru";
                const result = isDanbooru
                    ? searchTerm
                        ? await invoke("search_danbooru_posts", { tags: searchTerm, page })
                        : await invoke("random_danbooru_anime_posts", { page })
                    : searchTerm
                        ? await invoke("search_characters", { name: searchTerm, page })
                        : await invoke("get_random_characters", { count: 24 });
                if (!isCurrentRequest) return;
                const results = isDanbooru
                    ? result.map(mapDanbooruPost)
                    : result.characters.map((c) => mapAnilistCharacter(c, searchEngine));
                setOnlineImages((cur) => (page === 1 ? results : mergeUniqueImages(cur, results)));
                setLastPage(Math.max(1, isDanbooru ? (results.length === 24 ? page + 1 : page) : result.lastPage));
                if (page === 1 && results.length > 0) {
                    setLocalArtwork("");
                    setLocalArtworkData("");
                    setLocalFileName("");
                    if (results[0] && !hasManuallySelectedImage.current) {
                        setSelectedImageId(results[0].id);
                        setSelectedImageData(results[0]);
                    }
                }
            } catch (error) {
                if (!isCurrentRequest) return;
                if (page === 1) setOnlineImages([]);
                setSearchError(String(error));
            } finally {
                if (isCurrentRequest) setIsSearching(false);
            }
        }, searchTerm ? 350 : 0);
        return () => {
            isCurrentRequest = false;
            window.clearTimeout(timeoutId);
        };
    }, [page, query, searchEngine, source]);

    function handleUpload(event) {
        const file = event.currentTarget.files?.[0];
        if (!file) return "";
        setLocalArtwork(URL.createObjectURL(file));
        setLocalArtworkData("");
        setLocalFileName(file.name);
        const reader = new FileReader();
        reader.onload = () => setLocalArtworkData(String(reader.result ?? ""));
        reader.readAsDataURL(file);
        return `Загружен файл: ${file.name}`;
    }

    function handleImageSelect(imageId, images) {
        const image = images.find((item) => item.id === imageId);
        if (!image) return;
        setLocalArtwork("");
        setLocalArtworkData("");
        setLocalFileName("");
        hasManuallySelectedImage.current = true;
        setSelectedImageId(imageId);
        setSelectedImageData(image);
    }

    function changeQuery(value) {
        setQuery(value);
        setPage(1);
        setOnlineImages(null);
        setSearchError("");
        setIsSearching(true);
    }

    function changeSearchEngine(engine) {
        setSearchEngine(engine);
        setPage(1);
        setOnlineImages(null);
        setSearchError("");
        setIsSearching(true);
    }

    function loadMore() {
        if (isSearching || page >= lastPage) return;
        setIsSearching(true);
        setPage((cur) => cur + 1);
    }

    return {
        query, searchEngine, onlineImages, isSearching, searchError, page, lastPage,
        selectedImageId, selectedImageData, localArtwork, localArtworkData, localFileName,
        changeQuery, changeSearchEngine, loadMore, handleUpload, handleImageSelect,
    };
}

export default useImageSearch;
