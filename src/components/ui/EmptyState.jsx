import { LoaderCircle } from "lucide-react";

export function EmptyState({ loading = false, error = "", loadingText = "Загрузка…", emptyText = "Нет данных", icon }) {
    if (loading) {
        return (
            <p className="empty-state search-status" role="status">
                <LoaderCircle size={16} /> {loadingText}
            </p>
        );
    }
    if (!error && !emptyText && !icon) return null;
    return (
        <p className={`empty-state ${error ? "search-error" : ""}`} role={error ? "alert" : undefined}>
            {icon}
            {error || emptyText}
        </p>
    );
}

export function LoadingBlock({ text = "Загрузка…" }) {
    return (
        <div className="card-loading" role="status">
            <LoaderCircle className="upscale-spinner" size={22} />
            <span>{text}</span>
        </div>
    );
}

export default EmptyState;
