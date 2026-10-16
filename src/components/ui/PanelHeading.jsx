export function PanelHeading({ title, subtitle, eyebrow, icon, iconClassName = "", className = "", actions }) {
    return (
        <div className={`panel-heading ${className}`.trim()}>
            <div className={icon ? "heading-with-icon" : undefined}>
                {icon ? <span className={`heading-icon ${iconClassName}`.trim()}>{icon}</span> : null}
                <div>
                    {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
                    <h2>{title}</h2>
                    {subtitle ? <p>{subtitle}</p> : null}
                </div>
            </div>
            {actions}
        </div>
    );
}

export default PanelHeading;
