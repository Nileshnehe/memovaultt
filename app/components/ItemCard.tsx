"use client";
import { Item, typeIcon, typeColor } from "@/types";

interface Props {
  item: Item;
  index: number;
  selectedTag: string | null;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onTagClick: (tag: string) => void;
  onDelete: (id: string) => void;
}

export default function ItemCard({ item, index, selectedTag, isSelected, onSelect, onTagClick, onDelete }: Props) {
  return (
    <div
      className="item-card fade-up"
      onClick={() => onSelect(item.id)}
      style={{
        animationDelay: `${index * 0.05}s`,
        background: "#080f08",
        border: `1px solid ${isSelected ? item.color + "66" : "#0d2a0d"}`,
        borderRadius: 12,
        padding: 18,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Left color strip */}
      <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: item.color, opacity: isSelected ? 1 : 0.3 }} />

      {/* Top row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ color: typeColor[item.type], fontSize: 16 }}>{typeIcon[item.type]}</span>
          <span style={{ fontSize: 9, color: "#4a6a4a", letterSpacing: 1, textTransform: "uppercase" }}>{item.type}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 9, color: "#4a6a4a" }}>{item.saved_days === 0 ? "just now" : `${item.saved_days}d ago`}</span>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
            style={{ background: "none", border: "none", color: "#3a2a2a", fontSize: 12, cursor: "pointer", padding: 0 }}
          >✕</button>
        </div>
      </div>

      {/* Title */}
      <div style={{ fontSize: 13, color: "#d8eed8", marginBottom: 8, lineHeight: 1.4, fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>
        {item.title}
      </div>

      {/* Summary */}
      {item.summary && (
        <div style={{ fontSize: 10, color: "#6a8a6a", marginBottom: 12, lineHeight: 1.6 }}>
          {item.summary.slice(0, 80)}{item.summary.length > 80 ? "…" : ""}
        </div>
      )}

      {/* Tags */}
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 8 }}>
        {item.tags.map((t) => (
          <span
            key={t}
            onClick={(e) => { e.stopPropagation(); onTagClick(t); }}
            className="tag-pill"
            style={{
              background: selectedTag === t ? item.color + "22" : "#0d1a0d",
              color: selectedTag === t ? item.color : "#4a7a4a",
              padding: "3px 8px",
              borderRadius: 20,
              fontSize: 9,
              border: `1px solid ${selectedTag === t ? item.color + "44" : "#1a2a1a"}`,
            }}
          >
            {t}
          </span>
        ))}
      </div>

      {/* URL */}
      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          style={{ display: "block", paddingTop: 8, borderTop: "1px solid #0d1a0d", fontSize: 9, color: "#4a6a4a", textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
        >
          ↗ {item.url}
        </a>
      )}
    </div>
  );
}
