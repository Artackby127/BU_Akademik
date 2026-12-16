import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ count, page, pageSize = 20, onPageChange }) {
  const totalPages = Math.ceil((count || 0) / pageSize);
  if (totalPages <= 1) return null;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
        marginTop: 24,
      }}
    >
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={15} />
        Önceki
      </button>
      <span style={{ fontSize: "0.86rem", color: "var(--text-muted)", fontWeight: 600 }}>
        Sayfa {page} / {totalPages} ({count} kayıt)
      </span>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sonraki
        <ChevronRight size={15} />
      </button>
    </div>
  );
}
