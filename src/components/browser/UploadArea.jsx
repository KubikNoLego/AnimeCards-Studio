import { ImagePlus } from "lucide-react";

export function UploadArea({ onUpload }) {
    return (
        <label className="upload-area">
            <ImagePlus size={22} />
            <span>Выберите изображение</span>
            <small>PNG, JPG или WEBP</small>
            <input type="file" accept="image/*" onChange={onUpload} />
        </label>
    );
}

export default UploadArea;
