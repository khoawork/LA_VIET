import { NextRequest } from "next/server";
import mammoth from "mammoth";
import { CloudinaryService } from "@/shared/services/cloudinary.service";
import { sendError, sendSuccess } from "@/shared/common/api-response";
import { HttpStatus } from "@/shared/common/http-status";
import { withErrorHandler } from "@/shared/utils";

const MAX_DOCX_SIZE = 25 * 1024 * 1024; // 25MB

/**
 * POST /api/upload/word-import
 * Đọc file Word (.docx), trích xuất toàn bộ ảnh nhúng bên trong để tải lên Cloudinary,
 * và trả về nội dung HTML sạch chứa URL ảnh Cloudinary.
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const formData = await request.formData();
  const file = formData.get("file");
  const folder = process.env.CLOUDINARY_FOLDER?.trim();

  if (!folder || folder.includes("/") || folder.includes("\\")) {
    return sendError(
      "CLOUDINARY_FOLDER phải là tên một thư mục Cloudinary và không được để trống",
      HttpStatus.INTERNAL_SERVER_ERROR,
    );
  }

  if (!(file instanceof File)) {
    return sendError("Vui lòng chọn file Word (.docx)", HttpStatus.BAD_REQUEST);
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (extension !== "docx") {
    return sendError(
      "Chỉ hỗ trợ import file Word định dạng .docx",
      HttpStatus.BAD_REQUEST,
    );
  }

  if (file.size > MAX_DOCX_SIZE) {
    return sendError(
      "Dung lượng file Word vượt quá giới hạn cho phép (tối đa 25MB)",
      HttpStatus.BAD_REQUEST,
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let uploadedImageCount = 0;

  const result = await mammoth.convertToHtml(
    { buffer },
    {
      convertImage: mammoth.images.imgElement(async (image) => {
        const imageBuffer = await image.readAsBuffer();
        const uploaded = await CloudinaryService.uploadBuffer(
          imageBuffer,
          folder,
          {
            resourceType: "image",
            optimizeImage: true,
          },
        );
        uploadedImageCount += 1;
        return { src: uploaded.url };
      }),
    },
  );

  return sendSuccess(
    {
      html: result.value,
      uploadedImageCount,
      messages: result.messages,
    },
    `Đã import file Word và tải ${uploadedImageCount} ảnh lên Cloudinary`,
    HttpStatus.OK,
  );
});
