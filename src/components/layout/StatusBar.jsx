export function StatusBar({ destination, isLoading, status, template }) {
    return (
        <footer className="statusbar">
            <span className="status-message"><span className="status-dot" />{status}</span>
            <div className="status-meta">
                <span>Шаблон: <strong>{template ? template.name : "—"}</strong></span>
                <i />
                <span>Размер: <strong>{template && !isLoading ? `${template.dimensions.width} × ${template.dimensions.height}` : "—"}</strong></span>
                <i />
                <span>Выход: <strong>{destination || "—"}</strong></span>
            </div>
        </footer>
    );
}

export default StatusBar;
