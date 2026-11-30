import type { NewsHeaderSectionType } from "../types/pagenew.type";

interface NewsHeaderProps {
  data: NewsHeaderSectionType;
}

export function NewsHeader({ data }: NewsHeaderProps) {
  return (
    <header className="mb-8">
    

      <h1 className="font-bold text-xl sm:text-2xl lg:text-4xl xl:text-5xl text-[#231F20] tracking-tight uppercase leading-[1.24] max-w-4xl">
        {data.title}
      </h1>           

      <p className="text-xs sm:text-sm text-[#5C544E] leading-relaxed max-w-3xl mt-4">
        {data.description}
      </p>
    </header>
  );
}

