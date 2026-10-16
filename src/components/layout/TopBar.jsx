import { Sparkles } from "lucide-react";

export function TopBar({ title = "Создание карты" }) {
    return (
        <header className="topbar">
            <a className="brand" href="#studio" aria-label="Anime Card Studio">
                <span className="brand-mark"><Sparkles size={17} /></span>
                <span>Anime Card <strong>Studio</strong></span>
            </a>
            <div className="topbar-title">{title}</div>
        </header>
    );
}

export default TopBar;
