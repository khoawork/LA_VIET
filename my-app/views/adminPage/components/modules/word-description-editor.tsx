"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bold,
  CheckCircle2,
  FileText,
  FileUp,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Loader2,
  RemoveFormatting,
  Underline,
} from "lucide-react";

interface WordDescriptionEditorProps {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

function normalizeInitialHtml(raw: string): string {
  if (!raw) return "";
  if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
  return raw
    .split(/\n+/)
    .map((line) => `<p>${line.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`)
    .join("");
}

export function WordDescriptionEditor({
  label = "Mô tả chi tiết",
  required = false,
  value,
  onChange,
  placeholder = "Nhập nội dung trực tiếp tại đây hoặc bấm Import file Word (.docx)...",
}: WordDescriptionEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>(value);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [importError, setImportError] = useState("");
  const [isEmpty, setIsEmpty] = useState(!value.trim());

  // Đồng bộ nội dung vào contentEditable khi mở modal hoặc khi import Word xong
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastEmittedRef.current || el.innerHTML === "") {
      const nextHtml = normalizeInitialHtml(value);
      if (el.innerHTML !== nextHtml) {
        el.innerHTML = nextHtml;
      }
      lastEmittedRef.current = value;
      setIsEmpty(!el.textContent?.trim() && !el.querySelector("img"));
    }
  }, [value]);

  const handleEditorInput = () => {
    const el = editorRef.current;
    if (!el) return;
    const html = el.innerHTML;
    const hasContent = Boolean(el.textContent?.trim() || el.querySelector("img"));
    setIsEmpty(!hasContent);
    const nextValue = hasContent ? html : "";
    lastEmittedRef.current = nextValue;
    onChange(nextValue);
  };

  const execFormat = (command: string, cmdValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, cmdValue);
    handleEditorInput();
  };

  const handleImportWord = async (file: File) => {
    if (!file) return;

    setImporting(true);
    setImportMessage("");
    setImportError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload/word-import", {
        method: "POST",
        body: formData,
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Không thể đọc file Word.");
      }

      const html = json.data?.html ?? "";
      const imageCount = json.data?.uploadedImageCount ?? 0;

      if (editorRef.current) {
        editorRef.current.innerHTML = html;
      }
      lastEmittedRef.current = html;
      setIsEmpty(!html.trim());
      onChange(html);

      setImportMessage(
        imageCount > 0
          ? `Đã import file Word và tải ${imageCount} ảnh lên Cloudinary! Bạn có thể chỉnh sửa trực tiếp bên dưới.`
          : "Đã import nội dung file Word! Bạn có thể chỉnh sửa trực tiếp bên dưới.",
      );
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Lỗi khi import file Word.",
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-[#1E1917] flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-[#9A1C1F]" />
          <span>
            {label} {required && <span className="text-red-600">*</span>}
          </span>
        </label>

        <input
          ref={fileInputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImportWord(file);
            e.target.value = "";
          }}
        />

        <button
          type="button"
          disabled={importing}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#9A1C1F] hover:bg-[#801417] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
        >
          {importing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Đang đọc Word &amp; tải ảnh...</span>
            </>
          ) : (
            <>
              <FileUp className="w-3.5 h-3.5" />
              <span>Import file Word (.docx)</span>
            </>
          )}
        </button>
      </div>

      {/* Thanh công cụ chỉnh sửa trực quan */}
      <div className="rounded-xl border border-[#d9c7ae] bg-white overflow-hidden focus-within:border-[#9A1C1F]">
        <div className="flex flex-wrap items-center gap-1 border-b border-[#e2d3bf] bg-[#FAF8F5] px-2.5 py-1.5 text-stone-700">
          <button
            type="button"
            title="In đậm"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("bold");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="In nghiêng"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("italic");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Gạch chân"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("underline");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <Underline className="w-3.5 h-3.5" />
          </button>

          <span className="h-4 w-px bg-[#d9c7ae] mx-1" />

          <button
            type="button"
            title="Tiêu đề lớn (H2)"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("formatBlock", "H2");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Tiêu đề nhỏ (H3)"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("formatBlock", "H3");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <Heading3 className="w-3.5 h-3.5" />
          </button>

          <span className="h-4 w-px bg-[#d9c7ae] mx-1" />

          <button
            type="button"
            title="Danh sách gạch đầu dòng"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("insertUnorderedList");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Danh sách đánh số"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("insertOrderedList");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>

          <span className="h-4 w-px bg-[#d9c7ae] mx-1" />

          <button
            type="button"
            title="Xóa định dạng"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat("removeFormat");
            }}
            className="p-1.5 rounded hover:bg-white hover:text-[#9A1C1F] transition-colors cursor-pointer"
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Vùng soạn thảo trực quan */}
        <div className="relative">
          {isEmpty && (
            <div className="pointer-events-none absolute left-3.5 top-3 text-xs text-stone-400">
              {placeholder}
            </div>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleEditorInput}
            className="min-h-[160px] max-h-[340px] overflow-y-auto px-3.5 py-3 text-xs text-[#1E1917] leading-relaxed focus:outline-none [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-lg [&_img]:my-2 [&_h1]:text-base [&_h1]:font-bold [&_h1]:my-2 [&_h2]:text-sm [&_h2]:font-bold [&_h2]:my-2 [&_h3]:text-xs [&_h3]:font-bold [&_h3]:my-1.5 [&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-2 [&_strong]:font-bold [&_b]:font-bold"
          />
        </div>
      </div>

      {importMessage && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{importMessage}</span>
        </div>
      )}

      {importError && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{importError}</span>
        </div>
      )}
    </div>
  );
}
