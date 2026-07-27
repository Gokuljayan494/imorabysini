// Server component: a continuously-scrolling campaign/announcement bar.
// Text only (no images). Content is duplicated once so the CSS marquee loops
// seamlessly. Messages are managed from the admin panel.
export default function AnnouncementBar({ items }: { items: string[] }) {
  if (!items || items.length === 0) return null;
  const loop = [...items, ...items];
  return (
    <div className="announce" role="region" aria-label="Announcements">
      <div className="announce__track">
        {loop.map((text, i) => (
          <span className="announce__item" key={i} aria-hidden={i >= items.length}>
            <span className="announce__dot">◆</span>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
