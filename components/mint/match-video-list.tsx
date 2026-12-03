import type { MatchVideoRow } from "@/lib/match-video";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";

const ACCENT_BORDER: Record<NonNullable<MatchVideoRow["accent"]>, string> = {
  win: "border-l-mint-lime",
  draw: "border-l-mint-net",
  loss: "border-l-clay-orange",
};
const ACCENT_SCORE: Record<NonNullable<MatchVideoRow["accent"]>, string> = {
  win: "text-mint-lime-ink",
  draw: "text-mint-ink",
  loss: "text-mint-ink",
};
const ACCENT_BADGE: Record<NonNullable<MatchVideoRow["accent"]>, { label: string; className: string }> = {
  win: { label: "W", className: "bg-mint-lime text-mint-lime-ink" },
  draw: { label: "GL", className: "bg-mint-net text-white" },
  loss: { label: "V", className: "bg-clay-orange text-white" },
};

/** Video list for the team detail page and the results view: white Card rows on the Agenda shadow scale. */
export function MatchVideoSection({
  title,
  rows,
  size = "sub",
}: {
  title: string;
  rows: MatchVideoRow[];
  size?: "section" | "sub";
}) {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <Heading size={size}>{title}</Heading>
        {rows.length > 0 ? <span className="font-mint text-xs font-bold text-mint-ink-muted">{rows.length} gespeeld</span> : null}
      </div>
      {rows.length === 0 ? (
        <Card className="p-4 text-sm font-medium text-mint-ink-muted">Nog geen video&apos;s gekoppeld.</Card>
      ) : (
        <div className="flex flex-col gap-2.5">
          {rows.map((row) => (
            <MatchVideoCard key={row.id} row={row} />
          ))}
        </div>
      )}
    </section>
  );
}

function MatchVideoCard({ row }: { row: MatchVideoRow }) {
  const hasVideo = row.videoUrl !== null;
  const className = `flex items-center gap-3 rounded-[20px] border-l-4 bg-white py-2.5 pl-3 pr-4 shadow-card ${
    hasVideo ? "transition-colors hover:brightness-95" : ""
  } ${row.accent ? ACCENT_BORDER[row.accent] : "border-l-transparent"}`;

  const content = (
    <>
      {/* Miniature of CourtCard's court illustration (components/mint/court-card.tsx) — inset
          white outline, net, and the same subtle quarter/center lines, not just a flat blue
          block with a stray line, so this thumbnail actually reads as "a padel court" the
          same way the live event page does. Without a video: muted court, no play button
          (same as the weekly sessions' components/sessions/court-videos.tsx). */}
      <div className={`relative h-14 w-20 flex-none overflow-hidden rounded-xl ${hasVideo ? "bg-glass-blue" : "bg-glass-blue/15"}`}>
        <div className={`absolute inset-1.5 rounded-md border ${hasVideo ? "border-white/90" : "border-glass-blue/25"}`} />
        <div className={`absolute inset-y-1.5 left-1/2 w-px -translate-x-1/2 ${hasVideo ? "bg-white" : "bg-glass-blue/20"}`} />
        <div className={`absolute inset-y-1.5 left-1/4 w-px -translate-x-1/2 ${hasVideo ? "bg-white/45" : "bg-glass-blue/10"}`} />
        <div className={`absolute inset-y-1.5 left-3/4 w-px -translate-x-1/2 ${hasVideo ? "bg-white/45" : "bg-glass-blue/10"}`} />
        <div className={`absolute left-1/4 right-1/4 top-1/2 h-px -translate-y-1/2 ${hasVideo ? "bg-white/45" : "bg-glass-blue/10"}`} />
        {hasVideo ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/25">
              <svg width="11" height="13" viewBox="0 0 11 13" fill="none" aria-hidden="true">
                <path d="M0 0 L11 6.5 L0 13 Z" fill="#FFFFFF" />
              </svg>
            </span>
          </div>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-mint text-xs font-bold text-mint-lime-ink">{row.eyebrow}</span>
        <span className="truncate text-[15px] font-semibold text-mint-ink">{row.title}</span>
        <span className="text-xs text-mint-ink-muted">{hasVideo ? row.subtitle : `${row.subtitle} · Geen video beschikbaar`}</span>
      </div>
      <div className="flex flex-none flex-col items-end gap-1">
        <span className={`font-mint text-2xl font-bold tabular-nums ${row.accent ? ACCENT_SCORE[row.accent] : "text-mint-ink"}`}>
          {row.score}
        </span>
        {row.accent ? (
          <span className={`rounded-full px-1.5 py-0.5 font-mint text-[10px] font-bold ${ACCENT_BADGE[row.accent].className}`}>
            {ACCENT_BADGE[row.accent].label}
          </span>
        ) : null}
      </div>
    </>
  );

  if (!hasVideo) return <div className={className}>{content}</div>;

  return (
    <a href={row.videoUrl!} target="_blank" rel="noreferrer" title={row.title} aria-label={row.title} className={className}>
      {content}
    </a>
  );
}
