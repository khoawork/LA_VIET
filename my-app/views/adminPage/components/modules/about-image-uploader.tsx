"use client";

import { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon, Trash2, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

function isVideoMedia(url: string): boolean {
  const lower = url.trim().toLowerCase();
  return (
    lower.startsWith("data:video/") ||
    lower.includes("/video/upload/") ||
    /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(lower)
  );
}

interface AboutImageUploaderProps {
  label?: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
  folder?: string;
  acceptVideo?: boolean;
}

export function AboutImageUploader({
  label = "Hình ảnh xưởng chế tác",
  description = "Tải ảnh từ máy tính hoặc nhập đường dẫn (URL) ảnh",
  value,
  onChange,
  folder = "La_Viet_About",
  acceptVideo = false,
}: AboutImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isVideo = isVideoMedia(value);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    const fileIsVideo = file.type.startsWith("video/") || /\.(mp4|webm|ogg|mov)$/i.test(file.name);

    try {
      setUploading(true);
      setUploadSuccess(false);
      setUploadError("");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const json = await res.json().catch(() => null);

      if (res.ok && json?.success && json?.data?.url) {
        onChange(json.data.url);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      } else {
        setUploadError(
          json?.message ||
            (fileIsVideo
              ? "Tải video lên Cloudinary thất bại. Vui lòng thử lại."
              : "Tải ảnh lên Cloudinary thất bại. Vui lòng thử lại.")
        );
      }
    } catch {
      setUploadError(
        fileIsVideo
          ? "Không thể kết nối máy chủ để tải video lên Cloudinary."
          : "Không thể kết nối máy chủ để tải ảnh lên Cloudinary."
      );
    } finally {
      setUploading(false);
    }
  };

  const acceptAttr = acceptVideo
    ? "image/png,image/jpeg,image/webp,image/svg+xml,image/jpg,video/mp4,video/webm,video/ogg,video/quicktime"
    : "image/png,image/jpeg,image/webp,image/svg+xml,image/jpg";

  return (
    <div className="space-y-3 p-4 rounded-xl border border-[#e2d3bf] bg-[#FAF8F5]/80">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-bold text-[#1E1917] uppercase tracking-wide">
            {label}
          </label>
          {description && (
            <p className="text-[11px] text-stone-500 mt-0.5">{description}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptAttr}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#9A1C1F] hover:bg-[#801417] active:scale-95 text-white text-xs font-semibold tracking-wider transition-all shadow-xs cursor-pointer disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Đang tải lên...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-3.5 h-3.5" />
                <span>{acceptVideo ? "Tải ảnh / video lên" : "Tải ảnh lên từ máy"}</span>
              </>
            )}
          </button>

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-stone-600 text-xs font-medium transition-colors cursor-pointer"
              title={isVideo ? "Gỡ video" : "Gỡ ảnh"}
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden sm:inline">{isVideo ? "Gỡ video" : "Gỡ ảnh"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Preview Thumbnail & Direct URL */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        {/* Preview Thumbnail */}
        <div className="sm:col-span-4 lg:col-span-3">
          <div className="w-full h-28 rounded-lg border border-[#e2d3bf] bg-white flex items-center justify-center p-1.5 relative overflow-hidden group shadow-2xs">
            {value ? (
              isVideo ? (
                <video
                  src={value}
                  controls
                  muted
                  playsInline
                  className="w-full h-full object-cover rounded bg-black"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={value}
                  alt="Workshop preview"
                  className="w-full h-full object-cover rounded transition-transform group-hover:scale-105"
                />
              )
            ) : (
              <div className="flex flex-col items-center justify-center text-stone-400 gap-1">
                <ImageIcon className="w-6 h-6 stroke-1" />
                <span className="text-[10px] font-medium">
                  {acceptVideo ? "Chưa có ảnh/video" : "Chưa có ảnh"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Input link trực tiếp */}
        <div className="sm:col-span-8 lg:col-span-9 space-y-1">
          <label className="text-[11px] font-semibold text-stone-600">
            {acceptVideo
              ? "Đường dẫn ảnh / video (URL hoặc tệp tải lên):"
              : "Đường dẫn ảnh (URL hoặc tệp tải lên):"}
          </label>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://... hoặc tải trực tiếp từ máy tính"
            className="w-full h-9 px-3 rounded-lg border border-[#e2d3bf] bg-white text-xs font-mono text-stone-700 focus:border-[#9A1C1F] focus:outline-none"
          />
          {uploadSuccess && (
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Đã tải tệp lên và cập nhật thành công!</span>
            </div>
          )}
          {uploadError && (
            <div className="flex items-center gap-1 text-[11px] text-rose-600 font-semibold mt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
