"use client";

import { Plus, Trash2, Image as ImageIcon, Link as LinkIcon } from "lucide-react";
import type { SidebarBannerType } from "@/shared/schema/pages/sidebar-banner.schema";
import { ImageUrlUploadField } from "./image-url-upload-field";

interface SidebarBannersEditorProps {
  title?: string;
  subtitle?: string;
  data: SidebarBannerType[];
  onChange: (data: SidebarBannerType[]) => void;
}

/**
 * Reusable Admin editor for sidebar image banners with links on detail pages.
 */
export function SidebarBannersEditor({
  title = "Banner Quảng Cáo / Liên Kết Trang Chi Tiết",
  subtitle = "Hiển thị dưới danh sách 3 mục ở cột bên phải trong trang chi tiết",
  data,
  onChange,
}: SidebarBannersEditorProps) {
  const banners = data ?? [];

  const updateBanner = (index: number, changes: Partial<SidebarBannerType>) => {
    onChange(
      banners.map((item, idx) => (idx === index ? { ...item, ...changes } : item)),
    );
  };

  const addBanner = () => {
    onChange([...banners, { imageUrl: "", link: "", title: "" }]);
  };

  const removeBanner = (index: number) => {
    onChange(banners.filter((_, idx) => idx !== index));
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#d9c7ae] shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d9c7ae] pb-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#9A1C1F] flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            {title}
          </h2>
          <p className="text-xs text-[#695D56] mt-1">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={addBanner}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#9A1C1F] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#801417] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Thêm banner
        </button>
      </div>

      {banners.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d9c7ae] bg-[#FAF8F5] p-8 text-center text-xs text-[#695D56]">
          Chưa có banner nào. Nhấn <strong>&quot;+ Thêm banner&quot;</strong> để tải ảnh banner và gắn link liên kết.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {banners.map((banner, index) => (
            <div
              key={index}
              className="p-4 rounded-2xl border border-[#e2d3bf] bg-[#FAF8F5]/60 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#9A1C1F]">
                  Banner #{index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeBanner(index)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Xóa
                </button>
              </div>

              <ImageUrlUploadField
                label="Hình ảnh banner"
                value={banner.imageUrl}
                onChange={(imageUrl) => updateBanner(index, { imageUrl })}
              />

              <label className="block space-y-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 uppercase">
                  <LinkIcon className="w-3 h-3" /> Link liên kết khi bấm vào banner
                </span>
                <input
                  type="text"
                  value={banner.link}
                  onChange={(e) => updateBanner(index, { link: e.target.value })}
                  placeholder="https://... hoặc /products"
                  className="w-full px-3 py-2 rounded-lg border border-[#e2d3bf] bg-white text-xs font-mono text-stone-700"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-bold text-stone-600 uppercase">
                  Mô tả / Alt ảnh (tùy chọn)
                </span>
                <input
                  type="text"
                  value={banner.title ?? ""}
                  onChange={(e) => updateBanner(index, { title: e.target.value })}
                  placeholder="VD: Khám phá bộ sưu tập sơn mài Là Việt"
                  className="w-full px-3 py-2 rounded-lg border border-[#e2d3bf] bg-white text-xs text-stone-700"
                />
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
