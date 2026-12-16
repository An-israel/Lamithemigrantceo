import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Section } from "@/components/Section";
import { EventWaitlist } from "@/components/EventWaitlist";
import { formatGBP } from "@/lib/format";
import { getEvents, isEventOver } from "@/lib/events";
import { getSettings, getSiteContent } from "@/lib/data";
import { content } from "@/lib/contentRegistry";

export const metadata: Metadata = {
  alternates: { canonical: "/events" },
  title: "Events",
  description:
    "Build Her Empire Live and other in-person experiences for ambitious African women business owners.",
};

function formatWhen(iso: string | null) {
  if (!iso) return "Date to be announced";
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function EventsPage() {
  const [events, settings, siteContent] = await Promise.all([getEvents(), getSettings(), getSiteContent()]);
  const c = (key: string) => content(siteContent, key);

  return (
    <Section background="shell">
      <p className="label text-clay">Events</p>
      <h1 className="mt-3">
        Build <span className="text-clay">in the room</span>.
      </h1>
      <p className="mt-4 max-w-prose text-muted">{c("events.subtext")}</p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {events.map((e) => {
          const isPast = e.status === "past" || isEventOver(e);
          const soldOut =
            !isPast &&
            (e.status === "sold_out" ||
              (e.capacity != null && e.tickets_sold >= e.capacity));
          return (
            <div key={e.id} className="card overflow-hidden">
              <Link
                href={`/events/${e.slug}`}
                className="block no-underline transition-colors hover:opacity-90"
              >
                <div className="relative flex aspect-[16/9] items-center justify-center bg-peach-deep">
                  {e.cover_image ? (
                    <Image
                      src={e.cover_image}
                      alt={e.name}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="font-display text-2xl text-ink/40">{e.name}</span>
                  )}
                </div>
                <div className="p-6 pb-0">
                  <h3 className="text-ink">{e.name}</h3>
                  <p className="mt-1 text-sm text-muted">{formatWhen(e.starts_at)}{e.location ? ` · ${e.location}` : ""}</p>
                  <p className="mt-3 text-muted">{e.tagline}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="price">{formatGBP(e.price_gbp)}</span>
                    {isPast ? (
                      <span className="pill bg-line text-muted">Past event</span>
                    ) : soldOut ? (
                      <span className="pill bg-jade text-shell">Sold out</span>
                    ) : (
                      <span className="font-bold text-clay">Get tickets →</span>
                    )}
                  </div>
                </div>
              </Link>
              {(isPast || soldOut) && (
                <div className="p-6 pt-4">
                  <EventWaitlist
                    eventId={e.id}
                    eventName={e.name}
                    locations={settings.waitlist_locations}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Section>
  );
}
