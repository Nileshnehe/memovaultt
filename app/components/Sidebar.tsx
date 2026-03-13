"use client";
import { Item } from "@/types";

interface Props {
  items: Item[];
  selectedTag: string | null;
  onTagSelect: (tag: string | null) => void;
}

export default function Sidebar({ items, selectedTag, onTagSelect }: Props) {
  const allTags = [...new Set(items.flatMap((i) => i.tags))];
  const resurface = items.find((i) => i.saved_days >= 30) ?? null;

  return (
    <aside style={{ width: 220, borderRight: "1px solid #0d2a0d", padding: "24px 16px", overflowY: "auto", flexShrink: 0 }}>

      {/* Resurface */}
      {resurface && (
        <div className="resurface-pulse" style={{ background: "#0a1f0a", border: "1px solid #1a3a1a", borderRadius: 10, padding: 12, marginBottom: 24 }}>
          <div style={{ fontSize: 9, color: "#4a8a4a", letterSpacing: 2, marginBottom: 6 }}>RESURFACE ✦</div>
          <div style={{ fontSize: 11, color: "#a8c8a8", lineHeight: 1.5, marginBottom: 6 }}>{resurface.title.slice(0, 40)}…</div>
          <div style={{ fontSize: 9, color: "#4a6a4a" }}>{resurface.saved_days} days ago</div>
        </div>
      )}

      {/* Stats */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 9, color: "#4a6a4a", letterSpacing: 2, marginBottom: 12 }}>VAULT STATS</div>
        {([
          ["SAVED", items.length],
          ["TOPICS", allTags.length],
          ["CONNECTED", items.filter((i) => i.related.length > 0).length],
        ] as [string, number][]).map(([label, val]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #0a1a0a" }}>
            <span style={{ fontSize: 10, color: "#4a6a4a" }}>{label}</span>
            <span style={{ fontSize: 10, color: "#00ff88" }}>{val}</span>
          </div>
        ))}
      </div>

      {/* Topics */}
      <div>
        <div style={{ fontSize: 9, color: "#4a6a4a", letterSpacing: 2, marginBottom: 12 }}>TOPICS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <button
            onClick={() => onTagSelect(null)}
            style={{ background: !selectedTag ? "#0d2a0d" : "none", border: `1px solid ${!selectedTag ? "#1a4a1a" : "transparent"}`, borderRadius: 6, padding: "6px 10px", color: !selectedTag ? "#00ff88" : "#4a6a4a", fontSize: 10, cursor: "pointer", textAlign: "left" }}
          >
            ALL ({items.length})
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => onTagSelect(tag === selectedTag ? null : tag)}
              style={{ background: selectedTag === tag ? "#0d2a0d" : "none", border: `1px solid ${selectedTag === tag ? "#1a4a1a" : "transparent"}`, borderRadius: 6, padding: "6px 10px", color: selectedTag === tag ? "#00ff88" : "#4a6a4a", fontSize: 10, cursor: "pointer", textAlign: "left", display: "flex", justifyContent: "space-between" }}
            >
              <span>{tag}</span>
              <span style={{ opacity: 0.5 }}>{items.filter((i) => i.tags.includes(tag)).length}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
