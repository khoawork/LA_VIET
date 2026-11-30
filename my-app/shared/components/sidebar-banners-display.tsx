import Link from "next/link";
import type { SidebarBannerType } from "@/shared/schema/pages/sidebar-banner.schema";

export function SidebarBannersDisplay({
  banners,
}: {
  banners: SidebarBannerType[];
}) {
  const validBanners = banners.filter((b) => b.imageUrl?.trim());
  if (validBanners.length === 0) return null;

  return (
    <div className="space-y-4">
      {validBanners.map((banner, idx) => {
        const href = banner.link?.trim();
        const img = (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={banner.imageUrl}
            alt={banner.title || `Banner ${idx + 1}`}
            className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        );

        if (!href) {
          return (
            <div
              key={idx}
              className="rounded-2xl overflow-hidden border border-[#EAE2D5] bg-white shadow-xs"
            >
              {img}
            </div>
          );
        }

        if (href.startsWith("http")) {
          return (
            <a
              key={idx}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              title={banner.title || undefined}
              className="group block rounded-2xl overflow-hidden border border-[#EAE2D5] bg-white shadow-xs hover:shadow-md transition-all"
            >
              {img}
            </a>
          );
        }

        return (
          <Link
            key={idx}
            href={href}
            title={banner.title || undefined}
            className="group block rounded-2xl overflow-hidden border border-[#EAE2D5] bg-white shadow-xs hover:shadow-md transition-all"
          >
            {img}
          </Link>
        );
      })}
    </div>
  );
}
