import Link from "next/link";
import type { NewsHeaderSectionType } from "../types/pagenew.type";

interface NewsBreadcrumbProps {
  data: NewsHeaderSectionType["breadcrumb"];
}

export function NewsBreadcrumb({ data }: NewsBreadcrumbProps) {
  if (!data.homeText && !data.currentPageText) return null;
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#695D56]">
        {data.homeText && data.homeLink && (
          <li>
            <Link
              href={data.homeLink}
              className="hover:text-[#9A1C1F] transition-colors"
            >
              {data.homeText.toUpperCase()}
            </Link>
          </li>
        )}
        {data.homeText && data.homeLink && data.currentPageText && (
          <li className="text-[#A89F95]">/</li>
        )}
        {data.currentPageText && (
          <li className="text-[#9A1C1F] font-bold">
            {data.currentPageText.toUpperCase()}
          </li>
        )}
      </ol>
    </nav>
  );
}
