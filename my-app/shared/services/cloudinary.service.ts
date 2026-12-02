import { v2 as cloudinary, UploadApiResponse } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  resourceType: "image" | "video" | "raw";
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

export class CloudinaryService {
  /**
   * Upload file từ Buffer lên Cloudinary
   * @param buffer Buffer của file
   * @param folder Thư mục lưu trữ trên Cloudinary
   */
  static async uploadBuffer(
    buffer: Buffer,
    folder: string,
    options: {
      resourceType?: "image" | "video" | "raw";
      publicId?: string;
      optimizeImage?: boolean;
    } = {},
  ): Promise<CloudinaryUploadResult> {
    const resourceType = options.resourceType ?? "image";
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
          ...(options.publicId ? { public_id: options.publicId } : {}),
          ...(options.optimizeImage ? { transformation: [{ quality: "auto", fetch_format: "auto" }] } : {}),
        },
        (error, result?: UploadApiResponse) => {
          if (error || !result) {
            reject(error || new Error("Upload lên Cloudinary thất bại"));
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
              resourceType,
              width: result.width,
              height: result.height,
              format: result.format,
              bytes: result.bytes,
            });
          }
        },
      );

      uploadStream.end(buffer);
    });
  }

  /**
   * Upload chuỗi ảnh (Base64 data URI hoặc URL) lên Cloudinary
   * @param source Base64 string hoặc URL hình ảnh
   */
  static async uploadString(source: string): Promise<CloudinaryUploadResult> {
    const folder = process.env.CLOUDINARY_FOLDER?.trim();
    if (!folder || folder.includes("/") || folder.includes("\\")) {
      throw new Error("CLOUDINARY_FOLDER phải là tên một thư mục Cloudinary và không được để trống");
    }
    const result = await cloudinary.uploader.upload(source, {
      folder,
      resource_type: "image",
      transformation: [{ quality: "auto", fetch_format: "auto" }],
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: "image",
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  }

  /**
   * Xóa ảnh trên Cloudinary qua publicId
   */
  static async deleteImage(publicId: string, resourceType: "image" | "video" | "raw" = "image"): Promise<unknown> {
    return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  }

  /**
   * Trích xuất publicId & resourceType từ URL Cloudinary thuộc thư mục cấu hình và xóa trên cloud
   */
  static async deleteByUrl(urlString: string): Promise<void> {
    const folder = process.env.CLOUDINARY_FOLDER?.trim();
    if (!folder || !urlString) return;

    try {
      const url = new URL(urlString);
      if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com") return;
      const parts = url.pathname.split("/").filter(Boolean);
      const resourceType = parts[1];
      if (
        parts[0] !== process.env.CLOUDINARY_CLOUD_NAME ||
        (resourceType !== "image" &&
          resourceType !== "video" &&
          resourceType !== "raw") ||
        parts[2] !== "upload"
      ) {
        return;
      }
      const versionIndex = parts.findIndex(
        (part, index) => index >= 3 && /^v\d+$/.test(part),
      );
      if (versionIndex < 0) return;
      const assetPath = decodeURIComponent(
        parts.slice(versionIndex + 1).join("/"),
      );
      const publicId =
        resourceType === "raw"
          ? assetPath
          : assetPath.replace(
              /\.(?:jpe?g|png|webp|gif|svg|avif|pdf|mp4|webm|ogg|mov)$/i,
              "",
            );
      if (!publicId.startsWith(`${folder}/`)) return;
      await this.deleteImage(publicId, resourceType);
    } catch {
      // Bỏ qua URL không hợp lệ hoặc ngoài Cloudinary
    }
  }

  /**
   * Xóa toàn bộ ảnh trên Cloudinary từ ảnh bìa và ảnh nhúng trong nội dung mô tả
   */
  static async deleteRecordMedia(record: {
    image?: string | null;
    description?: string | null;
  }): Promise<void> {
    const urls = new Set<string>();
    if (record.image?.trim()) {
      urls.add(record.image.trim());
    }
    if (record.description) {
      const matches = record.description.match(
        /https:\/\/res\.cloudinary\.com\/[^\s"'<>)]+/g,
      );
      if (matches) {
        for (const match of matches) {
          urls.add(match);
        }
      }
    }
    if (urls.size === 0) return;
    await Promise.allSettled(
      Array.from(urls).map((url) => this.deleteByUrl(url)),
    );
  }
}
