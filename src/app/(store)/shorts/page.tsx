import { SectionHeading } from "@/components/molecules/SectionHeading";
import { ShortCard } from "@/components/molecules/ShortCard";
import { getCatalog } from "@/service/discovery/discoveryService";

export default function ShortsPage() {
  const { shorts } = getCatalog();

  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 py-10 md:px-16">
      <SectionHeading
        title="A little watch. A new favorite."
        subtitle="짧게 보고, 깊게 빠지는 취향"
        href="/"
        action="홈으로  →"
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {shorts.map((clip) => (
          <ShortCard key={clip.id} clip={clip} />
        ))}
      </div>
    </section>
  );
}
