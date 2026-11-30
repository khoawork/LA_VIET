import Image from "next/image";
import { Beaker, Hotel, Landmark, Building, Building2, Factory, Quote } from "lucide-react";
import type { AboutPartnersSectionType } from "@/shared/schema/pages/about-product.schema";

interface AboutPartnersProps {
  data: AboutPartnersSectionType;
}

export function AboutPartners({ data }: AboutPartnersProps) {
  const { badge, heading, testimonial } = data;
  const partners = data.items ?? [];
  const rawTestimonials =
    data.testimonials && data.testimonials.length > 0
      ? data.testimonials.filter((t) => t.quote?.trim())
      : testimonial?.quote?.trim()
        ? [testimonial]
        : [];

  if (partners.length === 0 && rawTestimonials.length === 0) return null;

  // Duplicate items enough times so the 50%-translate marquee loops seamlessly
  const partnerTrack =
    partners.length > 0 ? [...partners, ...partners] : [];
  const baseTestimonials =
    rawTestimonials.length === 1
      ? [rawTestimonials[0], rawTestimonials[0], rawTestimonials[0]]
      : rawTestimonials.length === 2
        ? [rawTestimonials[0], rawTestimonials[1], rawTestimonials[0], rawTestimonials[1]]
        : rawTestimonials;
  const testimonialTrack =
    baseTestimonials.length > 0
      ? [...baseTestimonials, ...baseTestimonials]
      : [];

  const getPartnerIcon = (category: string) => {
    switch (category) {
      case "technology":
        return <Beaker className="w-4 h-4 text-[#9A1C1F]" />;
      case "hospitality":
        return <Hotel className="w-4 h-4 text-[#96671E]" />;
      case "heritage":
        return <Landmark className="w-4 h-4 text-[#4A423D]" />;
      case "real-estate":
        return <Building2 className="w-4 h-4 text-[#96671E]" />;
      case "interior":
        return <Factory className="w-4 h-4 text-[#4A423D]" />;
      default:
        return <Building className="w-4 h-4 text-[#9A1C1F]" />;
    }
  };

  return (
    <section className="mb-10 sm:mb-12">
      <div className="flex flex-col gap-8">
        {/* Section Header */}
        <div className="flex flex-col gap-1">
          <span className="text-[#9A1C1F] text-xs font-bold uppercase tracking-[0.2em]">
            {badge}
          </span>
          <h2 className="text-lg sm:text-xl lg:text-3xl xl:text-4xl font-bold tracking-tight uppercase text-[#231F20] leading-[1.24]">
            {heading}
          </h2>
        </div>

        {/* Partners Auto-running Horizontal Marquee */}
        {partnerTrack.length > 0 && (
          <div className="marquee-wrapper w-full overflow-hidden py-1">
            <div className="animate-marquee gap-4">
              {partnerTrack.map((partner, idx) => (
                <div
                  key={idx}
                  className="w-[180px] sm:w-[210px] shrink-0 h-32 p-4 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-[#EAE2D5] flex flex-col justify-center items-center text-center gap-1.5 transition-transform hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="w-10 h-10 rounded-full bg-[#FAF7F2] flex items-center justify-center mb-1 border border-[#EAE2D5]/60 overflow-hidden relative">
                    {partner.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={partner.logo}
                        alt={partner.name}
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      getPartnerIcon(partner.category)
                    )}
                  </div>
                  <div className="text-[#1E1917] text-xs font-bold uppercase tracking-tight">
                    {partner.name}
                  </div>
                  <div className="text-[#695D56] text-[10px] font-medium uppercase leading-tight">
                    {partner.role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quote Testimonials - 3 Columns Auto-running */}
        {testimonialTrack.length > 0 && (
          <div className="marquee-wrapper w-full overflow-hidden py-1">
            <div className="animate-marquee-slow gap-5">
              {testimonialTrack.map((item, idx) => (
                <div
                  key={idx}
                  className="w-[300px] sm:w-[360px] lg:w-[430px] shrink-0 p-6 bg-white rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] border border-[#EAE2D5] flex flex-col justify-between gap-4 relative"
                >
                  <Quote className="w-9 h-9 text-[#9A1C1F]/10 absolute right-5 top-5 pointer-events-none" />

                  <blockquote className="text-[#1E1917] text-sm sm:text-base font-medium leading-relaxed italic pr-6">
                    {"\"" + item.quote + "\""}
                  </blockquote>

                  <div className="flex items-center gap-3 pt-2 border-t border-[#F3E9DA]">
                    {item.avatar ? (
                      <div className="w-11 h-11 rounded-xl overflow-hidden relative shrink-0 border border-[#EAE2D5] shadow-xs">
                        <Image
                          src={item.avatar}
                          alt={item.organization}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                    <div className="min-w-0 flex flex-col">
                      <span className="text-[#9A1C1F] text-xs font-bold uppercase tracking-wider truncate">
                        {item.organization}
                      </span>
                      {item.note && (
                        <span className="text-[#695D56] text-[11px] font-normal truncate">
                          {item.note}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
