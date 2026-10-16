import { useCallback, useEffect, useRef, useState } from "react";

export function useInfiniteScroll({ canLoadMore, onLoadMore, resetKeys = [] }) {
    const [ref, setRef] = useState(null);
    const locked = useRef(false);

    useEffect(() => {
        if (ref) ref.scrollTop = 0;
        locked.current = false;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, resetKeys);

    const handleScroll = useCallback(
        (event) => {
            const grid = event.currentTarget;
            const distanceToBottom = grid.scrollHeight - grid.scrollTop - grid.clientHeight;
            if (distanceToBottom >= 120) {
                locked.current = false;
                return;
            }
            if (!locked.current && canLoadMore) {
                locked.current = true;
                onLoadMore();
            }
        },
        [canLoadMore, onLoadMore],
    );

    return { gridRef: setRef, handleScroll };
}

export default useInfiniteScroll;
