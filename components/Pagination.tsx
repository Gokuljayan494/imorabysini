export default function Pagination({ page, pages, change, label }: {
  page: number; pages: number; change: (page: number) => void; label: string;
}) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label={label}>
      <button type="button" className="btn" disabled={page <= 1} onClick={() => change(page - 1)}>Previous</button>
      <span aria-live="polite">Page {page} of {pages}</span>
      <button type="button" className="btn" disabled={page >= pages} onClick={() => change(page + 1)}>Next</button>
    </nav>
  );
}
