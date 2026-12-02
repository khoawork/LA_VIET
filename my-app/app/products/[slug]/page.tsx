import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Layers,
  Loader2,
  Maximize2,
  Package,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/prisma/prisma.service";
import { AppBreadcrumb } from "@/shared/components";
import { RichDescription } from "@/shared/components/rich-description";
import { SidebarBannersDisplay } from "@/shared/components/sidebar-banners-display";
import type { SidebarBannerType } from "@/shared/schema/pages/sidebar-banner.schema";

interface ProductPropsJson {
  badge?: string;
  badgeColor?: string;
  dimension?: string;
  material?: string;
  yearOrSpec?: string;
  buttonLabel?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    select: { name: true, description: true, image: true },
  });

  if (!product) {
    return { title: "Không tìm thấy tác phẩm | LÀ VIỆT" };
  }

  return {
    title: `${product.name} | LÀ VIỆT`,
    description: product.description,
    openGraph: product.image ? { images: [product.image] } : undefined,
  };
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 py-24 text-sm text-[#695D56] bg-[#FAF7F2] min-h-screen">
          <Loader2 className="h-5 w-5 animate-spin" /> Đang tải chi tiết tác phẩm...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;

  const [product, otherProducts, productsPage] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: { category: true },
    }),
    prisma.product.findMany({
      where: { NOT: { slug } },
      include: { category: true },
      take: 3,
      orderBy: { createdAt: "desc" },
    }),
    prisma.page.findUnique({
      where: { slug: "products" },
      select: { props: true },
    }),
  ]);

  if (!product) {
    notFound();
  }

  const props = (product.props ?? {}) as ProductPropsJson;
  const pageProps = (productsPage?.props ?? {}) as {
    sidebarBanners?: SidebarBannerType[];
  };
  const sidebarBanners = pageProps.sidebarBanners ?? [];

  return (
    <main className="w-full bg-[#FAF7F2] min-h-screen pb-16">
      <div className="w-full bg-[#F3E9DA] border-b border-[#E5DCD0] py-4">
        <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-wrap items-center justify-between gap-4">
          <AppBreadcrumb
            items={[
              { label: "TUYỂN TẬP TÁC PHẨM", href: "/products" },
              { label: product.name },
            ]}
          />
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#695D56] hover:text-[#9A1C1F] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại danh sách tác phẩm</span>
          </Link>
        </div>
      </div>

      <section className="w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cột trái: Chi tiết tác phẩm chính */}
          <article className="lg:col-span-8 bg-white rounded-2xl border border-[#EAE2D5] p-6 sm:p-8 lg:p-10 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {product.category?.name && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#9A1C1F] text-white font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  {product.category.name}
                </span>
              )}
              {props.badge && (
                <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-[#FAF7F2] border border-[#E5DCD0] text-[#96671E] font-semibold">
                  {props.badge}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-4xl xl:text-5xl font-bold tracking-tight text-[#231F20] leading-[1.24]">
              {product.name}
            </h1>

            {product.title && (
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#96671E]">
                {product.title}
              </p>
            )}

            {/* Khung mô tả nổi bật */}
            {product.description && (
              <div className="border-l-4 border-[#9A1C1F] bg-[#FAF7F2] rounded-r-xl p-5 sm:p-6">
                <RichDescription
                  content={product.description}
                  className="text-sm sm:text-base text-[#231F20] leading-relaxed"
                />
              </div>
            )}

            {/* Hình ảnh tác phẩm */}
            {product.image && (
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#FAF6EE] border border-[#E5DCD0]">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  priority
                  className="object-cover"
                />
                {props.dimension && (
                  <div className="absolute bottom-3 right-3 px-3 py-1 bg-white/95 border border-[#E5DCD0] text-[#2B1F1A] text-xs font-semibold uppercase tracking-wider">
                    {props.dimension}
                  </div>
                )}
              </div>
            )}

            {/* Thông số kỹ thuật */}
            {(props.dimension || props.material || props.yearOrSpec) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {props.dimension && (
                  <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE2D5]">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#695D56]">
                      <Maximize2 className="w-3.5 h-3.5 text-[#9A1C1F]" />
                      Kích thước
                    </span>
                    <span className="mt-1 block text-sm font-bold text-[#1E1917]">
                      {props.dimension}
                    </span>
                  </div>
                )}

                {props.material && (
                  <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE2D5]">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#695D56]">
                      <Layers className="w-3.5 h-3.5 text-[#9A1C1F]" />
                      Chất liệu
                    </span>
                    <span className="mt-1 block text-sm font-bold text-[#1E1917]">
                      {props.material}
                    </span>
                  </div>
                )}

                {props.yearOrSpec && (
                  <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE2D5]">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#695D56]">
                      <Calendar className="w-3.5 h-3.5 text-[#9A1C1F]" />
                      Niên khóa / Quy cách
                    </span>
                    <span className="mt-1 block text-sm font-bold text-[#1E1917]">
                      {props.yearOrSpec}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="pt-6 border-t border-[#EAE2D5] flex flex-wrap items-center justify-between gap-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A1C1F] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Xem tác phẩm khác</span>
              </Link>
              <Link
                href="/contact"
                className="px-6 py-3 rounded-xs bg-[#9A1C1F] hover:bg-[#801417] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors inline-flex items-center gap-2"
              >
                <span>Liên hệ tư vấn tác phẩm</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </article>

          {/* Cột phải: 3 tác phẩm khác + Banner ảnh có link liên kết */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white rounded-2xl border border-[#EAE2D5] p-5 shadow-xs space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#EAE2D5]">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF1EC] text-[#9A1C1F] flex items-center justify-center shrink-0 mt-0.5">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#1E1917]">
                      Tác Phẩm Nổi Bật Khác
                    </h2>
                    <p className="text-[11px] text-[#695D56] mt-0.5">
                      Bấm vào tác phẩm để xem chi tiết
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#9A1C1F] text-white text-[11px] font-bold shrink-0">
                  {otherProducts.length} tác phẩm
                </span>
              </div>

              {otherProducts.length === 0 ? (
                <p className="text-xs text-[#695D56] py-4 text-center">
                  Chưa có tác phẩm khác.
                </p>
              ) : (
                <div className="space-y-3">
                  {otherProducts.map((item) => {
                    const itemProps = (item.props ?? {}) as ProductPropsJson;
                    return (
                      <Link
                        key={item.id}
                        href={`/products/${item.slug}`}
                        className="group flex items-start gap-3 p-2.5 rounded-xl border border-[#EAE2D5]/80 hover:border-[#9A1C1F]/40 hover:bg-[#FAF7F2]/60 transition-all"
                      >
                        <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#FAF6EE] border border-[#E5DCD0] shrink-0 relative">
                          {item.image && (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1 space-y-1">
                          <span className="text-[10px] font-bold text-[#9A1C1F] truncate block">
                            {item.category?.name || "Tác phẩm"}
                          </span>
                          <h3 className="text-xs font-bold text-[#1E1917] leading-snug line-clamp-2 group-hover:text-[#9A1C1F] transition-colors">
                            {item.name}
                          </h3>
                          {itemProps.dimension && (
                            <span className="text-[10px] text-[#695D56] block">
                              {itemProps.dimension}
                            </span>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className="pt-2 border-t border-[#EAE2D5]">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center gap-1.5 w-full py-2 text-xs font-bold text-[#9A1C1F] hover:underline"
                >
                  <span>Xem toàn bộ tuyển tập tác phẩm</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <SidebarBannersDisplay banners={sidebarBanners} />
          </aside>
        </div>
      </section>
    </main>
  );
}
