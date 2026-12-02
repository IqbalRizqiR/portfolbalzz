import type { JourneyMilestoneDTO, SiteSettingsDTO } from "@/lib/default-data";
import { SectionHeading } from "@/components/ui/section-heading";
import { AccentPill, TONE_STYLES } from "@/components/ui/accent-pill";
import { cn } from "@/components/ui/cn";

export function AboutJourney({
  settings,
  milestones,
}: {
  settings: SiteSettingsDTO;
  milestones: JourneyMilestoneDTO[];
}) {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          title={settings.aboutSectionTitle}
          subtitle={settings.aboutSectionSubtitle}
          tone="CORAL"
        />

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Humble Story & Quick Stats */}
          <div className="lg:col-span-5">
            <h3 className="text-[22px] sm:text-[24px] font-bold leading-[1.3] text-[#F8FAFC]">
              {settings.aboutHeading}
            </h3>

            <div className="mt-5 space-y-4 text-[14.5px] leading-[1.7] text-[#94A3B8]">
              {settings.aboutBioParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {settings.aboutStats.map((stat, idx) => {
                const style = TONE_STYLES[stat.tone] ?? TONE_STYLES.SKY;
                return (
                  <div
                    key={idx}
                    className="rounded-[14px] border border-white/[0.08] bg-[#131722] p-3.5 sm:p-4"
                  >
                    <div className={cn("text-lg sm:text-xl font-bold", style.text)}>
                      {stat.value}
                    </div>
                    <div className="mt-1 text-[11px] leading-snug text-[#94A3B8]">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Vertical Journey Timeline */}
          <div className="lg:col-span-7">
            <div className="relative space-y-4 pl-6 before:absolute before:left-[7px] before:top-3 before:bottom-3 before:w-[1px] before:bg-white/[0.1]">
              {milestones.map((m) => {
                const dotColor =
                  TONE_STYLES[m.accentTone]?.dot ?? TONE_STYLES.SKY.dot;
                return (
                  <div key={m.id} className="relative">
                    <span
                      className={cn(
                        "absolute -left-[22px] top-6 h-2.5 w-2.5 rounded-full ring-4 ring-[#0B0E14]",
                        dotColor
                      )}
                    />
                    <div
                      className={cn(
                        "rounded-[16px] border p-5 transition-colors",
                        m.isHighlighted
                          ? "border-[#FB7185]/35 bg-[#1B2130]/75"
                          : "border-white/[0.08] bg-[#131722]"
                      )}
                    >
                      <AccentPill tone={m.accentTone}>{m.yearLabel}</AccentPill>
                      <h4
                        className={cn(
                          "mt-3 text-[15px] font-bold",
                          m.isHighlighted ? "text-[#FB7185]" : "text-[#F8FAFC]"
                        )}
                      >
                        {m.title}
                      </h4>
                      <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[#94A3B8]">
                        {m.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
