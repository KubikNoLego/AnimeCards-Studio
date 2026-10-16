import { LoaderCircle } from "lucide-react";

export function ActionButton({ className = "", loading = false, icon, children, ...rest }) {
    const Icon = loading ? LoaderCircle : icon;
    return (
        <button type="button" className={className} disabled={loading || rest.disabled} {...rest}>
            {Icon ? <Icon size={16} className={loading ? "upscale-spinner" : undefined} /> : null}
            {children}
        </button>
    );
}

export default ActionButton;
