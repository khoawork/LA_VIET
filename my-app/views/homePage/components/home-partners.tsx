import { Building2 } from "lucide-react";
import type { HomePartnersSectionType } from "../types/pagehome.type";

interface HomePartnersProps {
  data: HomePartnersSectionType;
}

export function HomePartners({ data }: HomePartnersProps) {
  const partnersList = data.partners;
  const partnerTrack =
    partnersList.length > 0 ? [...partnersList, ...partnersList] : [];

  return (
    <section className="w-full bg-[#f3e9da] pt-8 pb-6 lg:pt-10 lg:pb-8 px-6 sm:px-10 lg:px-16 xl:px-24">
      <div className="text-center max-w-3xl mx-auto mb-6 space-y-3">
        <span className="block text-xs font-bold tracking-[0.22em] text-[#9A221A] uppercase">
          {data.tagline}
        </span>
        <h2 className="text-lg sm:text-xl lg:text-3xl xl:text-4xl font-bold tracking-tight text-[#231F20] leading-[1.24]">
          {data.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#68625B] leading-relaxed">
          {data.description}
        </p>
      </div>

      {partnerTrack.length > 0 && (
        <div className="marquee-wrapper w-full overflow-hidden py-1">
          <div className="animate-marquee gap-3">
            {partnerTrack.map((partner, i) => (
              <div
                key={i}
                className="w-[220px] sm:w-[260px] lg:w-[290px] shrink-0 p-5 bg-white border border-[#E8E2D5] flex flex-col items-center justify-center text-center hover:border-[#9A221A]/30 transition-all shadow-sm min-h-[140px]"
              >
                {partner.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="h-12 w-auto max-w-[140px] object-contain mb-3"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#FAF7F2] border border-[#E8E2D5] flex items-center justify-center mb-3 text-[#9A221A]">
                    <Building2 className="w-5 h-5" />
                  </div>
                )}
                <span className="text-xs font-bold text-[#231F20] uppercase">
                  {partner.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {(data.testimonial.quote || data.testimonial.author) && (
        <div className="w-full max-w-5xl mx-auto mt-7 p-6 sm:p-7 bg-white border border-[#E8E2D5] flex flex-col md:flex-row items-center gap-5 shadow-sm">
          <div className="w-14 h-14 bg-[#9A221A] text-white flex items-center justify-center text-3xl shrink-0 shadow-sm">
            “
          </div>
          <div className="space-y-1.5 text-center md:text-left flex-1">
            {data.testimonial.quote && (
              <p className="text-sm sm:text-base italic text-[#44403C] leading-relaxed">
                &quot;{data.testimonial.quote}&quot;
              </p>
            )}
            <span className="text-xs font-bold text-[#9A221A] tracking-wider uppercase block pt-1">
              {data.testimonial.author}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
