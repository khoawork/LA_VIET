import Link from "next/link";
import type { PageContactProps } from "../types/contact.type";

export function ContactBreadcrumb({ data }: { data: PageContactProps["header"]["breadcrumb"] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#695D56]">
        <li>
          <Link href="/" className="transition-colors hover:text-[#9A1C1F]">
            {data.homeLabel?.toUpperCase() || "TRANG CHỦ"}
          </Link>
        </li>
        <li className="text-[#A89F95]">/</li>
        <li className="font-bold text-[#9A1C1F]">
          {data.currentLabel?.toUpperCase()}
        </li>
      </ol>
    </nav>
  );
}
