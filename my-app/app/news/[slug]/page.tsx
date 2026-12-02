import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Layers,
  Loader2,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/prisma/prisma.service";
import { AppBreadcrumb } from "@/shared/components";
import { RichDescription } from "@/shared/components/rich-description";
import { SidebarBannersDisplay } from "@/shared/components/sidebar-banners-display";
import type { NewsSidebarBannerType } from "@/views/newPages/types/pagenew.type";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LV";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const article = await prisma.news.findUnique({
    where: { slug },
    select: { name: true, description: true, image: true },
  });

  if (!article) {
    return { title: "Không tìm thấy bài viết | LÀ VIỆT" };
  }

  return {
    title: `${article.name} | LÀ VIỆT`,
    description: article.description,
    openGraph: article.image ? { images: [article.image] } : undefined,
  };
}

export default function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 py-24 text-sm text-[#695D56] bg-[#FAF7F2] min-h-screen">
          <Loader2 className="h-5 w-5 animate-spin" /> Đang tải chi tiết bài viết...
        </div>
      }
    >
      <NewsDetailContent params={params} />
    </Suspense>
  );
}

async function NewsDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;

  const [article, otherArticles, newsPage] = await Promise.all([
    prisma.news.findUnique({
      where: { slug },
      include: { category: true },
    }),
    prisma.news.findMany({
      where: { NOT: { slug } },
      include: { category: true },
      take: 3,
      orderBy: { date: "desc" },
    }),
    prisma.page.findUnique({
      where: { slug: "news" },
      select: { props: true },
    }),
  ]);

  if (!article) {
    notFound();
  }

  const pageProps = (newsPage?.props ?? {}) as {
    sidebarBanners?: NewsSidebarBannerType[];
  };
  const sidebarBanners = (pageProps.sidebarBanners ?? []).filter((b) =>
    b.imageUrl?.trim(),
  );

  const formattedDate = new Date(article.date).toLocaleDateString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
  });

  return (
    <main className="w-full bg-[#FAF7F2] min-h-screen pb-16">
      <div className="w-full bg-[#F3E9DA] border-b border-[#E5DCD0] py-4">
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-wrap items-center justify-between gap-4">
          <AppBreadcrumb
            items={[
              { label: "TIN TỨC & NGHIÊN CỨU", href: "/news" },
              { label: article.name },
            ]}
          />
          <Link
            href="/news"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#695D56] hover:text-[#9A1C1F] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại thư viện tin tức</span>
          </Link>
        </div>
      </div>

      <section className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cột trái: Nội dung bài viết chính */}
          <article className="lg:col-span-8 bg-white rounded-2xl border border-[#EAE2D5] p-6 sm:p-8 lg:p-10 shadow-xs space-y-6">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {article.category?.name && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#9A1C1F] text-white font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {article.category.name}
                </span>
              )}
              <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E5DCD0] text-[#96671E] font-semibold">
                Tin tức &amp; Nghiên cứu
              </span>
            </div>

            {/* Tiêu đề chính */}
            <h1 className="text-xl sm:text-2xl lg:text-4xl xl:text-5xl font-bold tracking-tight text-[#231F20] leading-[1.24]">
              {article.name}
            </h1>

            {/* Thông tin tác giả & thời gian */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EAE2D5]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FAF1EC] border border-[#E5DCD0] flex items-center justify-center text-xs font-bold text-[#9A1C1F] shrink-0">
                  {getInitials(article.preside || "LÀ VIỆT")}
                </div>
                <div>
                  <div className="text-sm font-bold text-[#1E1917]">
                    {article.preside || "Ban Biên Tập Là Việt"}
                  </div>
                  <div className="text-xs text-[#695D56]">
                    LÀ VIỆT · Sơn Mài Hội Hoạ Liên Ngành
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-[#695D56] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {formattedDate}
                </span>
                {article.reading && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {article.reading}
                  </span>
                )}
              </div>
            </div>

            {/* Khung tóm tắt / nội dung chi tiết */}
            {article.description && (
              <div className="border-l-4 border-[#9A1C1F] bg-[#FAF7F2] rounded-r-xl p-5 sm:p-6">
                <RichDescription
                  content={article.description}
                  className="text-sm sm:text-base text-[#231F20] leading-relaxed"
                />
              </div>
            )}

            {/* Hình ảnh bài viết */}
            {article.image && (
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#FAF6EE] border border-[#E5DCD0]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.image}
                  alt={article.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Chân bài viết */}
            <div className="pt-6 border-t border-[#EAE2D5] flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/news"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A1C1F] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Xem các bài viết khác</span>
              </Link>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-xs bg-[#9A1C1F] hover:bg-[#801417] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors"
              >
                Liên hệ tư vấn
              </Link>
            </div>
          </article>

          {/* Cột phải: 3 tin tức khác + Banner ảnh có link liên kết */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            {/* Hộp 3 Tin Tức & Nghiên Cứu Khác */}
            <div className="bg-white rounded-2xl border border-[#EAE2D5] p-5 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EAE2D5]">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF1EC] text-[#9A1C1F] flex items-center justify-center shrink-0 mt-0.5">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#1E1917]">
                      Tin Tức &amp; Nghiên Cứu Khác
                    </h2>
                    <p className="text-[11px] text-[#695D56] mt-0.5">
                      Bấm vào bài viết để chuyển đọc ngay
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#9A1C1F] text-white text-[11px] font-bold shrink-0">
                  {otherArticles.length} bài
                </span>
              </div>

              {otherArticles.length === 0 ? (
                <p className="text-xs text-[#695D56] py-4 text-center">
                  Chưa có bài viết khác.
                </p>
              ) : (
                <div className="space-y-3">
                  {otherArticles.map((item) => (
                    <Link
                      key={item.id}
                      href={`/news/${item.slug}`}
                      className="group flex items-start gap-3 p-2.5 rounded-xl border border-[#EAE2D5]/80 hover:border-[#9A1C1F]/40 hover:bg-[#FAF7F2]/60 transition-all"
                    >
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#FAF6EE] border border-[#E5DCD0] shrink-0">
                        {item.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[10px]">
                          <span className="font-bold text-[#9A1C1F] truncate">
                            {item.category?.name || "Tin tức"}
                          </span>
                          {item.reading && (
                            <span className="text-[#695D56] shrink-0">
                              {item.reading}
                            </span>
                          )}
                        </div>
                        <h3 className="text-xs font-bold text-[#1E1917] leading-snug line-clamp-2 group-hover:text-[#9A1C1F] transition-colors">
                          {item.name}
                        </h3>
                        <span className="flex items-center gap-1 text-[10px] text-[#695D56]">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.date).toLocaleDateString("vi-VN", {
                            timeZone: "Asia/Ho_Chi_Minh",
                          })}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              <div className="pt-2 border-t border-[#EAE2D5]">
                <Link
                  href="/news"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 text-xs font-bold text-[#9A1C1F] hover:underline"
                >
                  <span>Xem toàn bộ thư viện tin tức</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Banner ảnh có link liên kết (cấu hình từ Admin) */}
            <SidebarBannersDisplay banners={sidebarBanners} />
          </aside>
        </div>
      </section>
    </main>
  );
}
