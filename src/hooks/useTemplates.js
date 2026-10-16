import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

export function useTemplates() {
    const [templates, setTemplates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isCurrentRequest = true;
        invoke("get_templates")
            .then((result) => {
                if (!isCurrentRequest) return;
                setTemplates(result);
                setError("");
            })
            .catch((error) => {
                if (!isCurrentRequest) return;
                setError(String(error));
            })
            .finally(() => {
                if (isCurrentRequest) setIsLoading(false);
            });
        return () => {
            isCurrentRequest = false;
        };
    }, []);

    return { templates, isLoading, error };
}

export default useTemplates;
