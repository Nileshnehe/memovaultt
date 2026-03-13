"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type ItemType = "article" | "video" | "tweet" | "pdf" | "image";

interface Item {
  id: string;
  url: string;
  title: string;
  type: ItemType;
  tags: string[];
  saved_days: number;
  summary: string;
  color: string;
  related: number[];
  created_at: string;
}

interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  type: ItemType;
}

interface GraphLink {
  source: string;
  target: string;
}

interface Velocity {
  vx: number;
  vy: number;
}

const typeIcon: Record<ItemType, string> = { article: "◈", video: "▶", tweet: "✦", pdf: "▣", image: "◉" };
const typeColor: Record<ItemType, string> = { article: "#00ff88", video: "#ff6b35", tweet: "#38bdf8", pdf: "#ffd700", image: "#a855f7" };
const colorOptions = ["#00ff88", "#ff6b35", "#ffd700", "#a855f7", "#38bdf8", "#4ade80"];

function KnowledgeGraph({ items, onSelect, selectedId }: { items: Item[]; onSelect: (id: string) => void; selectedId: string | null }) {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [links, setLinks] = useState<GraphLink[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const animRef = useRef<number>(0);
  const velocities = useRef<Record<string, Velocity>>({});

  useEffect(() => {
    const W = 520, H = 340, cx = W / 2, cy = H / 2;
    const initialNodes: GraphNode[] = items.map((item, i) => {
      const angle = (i / items.length) * Math.PI * 2;
      const r = 120 + Math.random() * 40;
      return { id: item.id, label: item.title.slice(0, 18) + "…", x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, color: item.color, type: item.type };
    });
    const initialLinks: GraphLink[] = [];
    items.forEach(item => {
      item.related.forEach(relId => {
        initialLinks.push({ source: item.id, target: String(relId) });
      });
    });
    setNodes(initialNodes);
    setLinks(initialLinks);
    velocities.current = {};
    initialNodes.forEach(n => { velocities.current[n.id] = { vx: 0, vy: 0 }; });
  }, [items]);

  useEffect(() => {
    if (nodes.length === 0) return;
    const W = 520, H = 340, cx = W / 2, cy = H / 2;
    const simulate = () => {
      setNodes(prev => {
        const next = prev.map(n => ({ ...n }));
        for (let i = 0; i < next.length; i++) {
          for (let j = i + 1; j < next.length; j++) {
            const dx = next[i].x - next[j].x, dy = next[i].y - next[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = 1800 / (dist * dist);
            const fx = (dx / dist) * force, fy = (dy / dist) * force;
            velocities.current[next[i].id].vx += fx * 0.015;
            velocities.current[next[i].id].vy += fy * 0.015;
            velocities.current[next[j].id].vx -= fx * 0.015;
            velocities.current[next[j].id].vy -= fy * 0.015;
          }
        }
        links.forEach(link => {
          const s = next.find(n => n.id === link.source);
          const t = next.find(n => n.id === link.target);
          if (!s || !t) return;
          const dx = t.x - s.x, dy = t.y - s.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = (dist - 140) * 0.003;
          velocities.current[s.id].vx += (dx / dist) * force;
          velocities.current[s.id].vy += (dy / dist) * force;
          velocities.current[t.id].vx -= (dx / dist) * force;
          velocities.current[t.id].vy -= (dy / dist) * force;
        });
        next.forEach(n => {
          velocities.current[n.id].vx += (cx - n.x) * 0.0008;
          velocities.current[n.id].vy += (cy - n.y) * 0.0008;
          const v = velocities.current[n.id];
          v.vx *= 0.85; v.vy *= 0.85;
          n.x = Math.max(40, Math.min(W - 40, n.x + v.vx));
          n.y = Math.max(30, Math.min(H - 30, n.y + v.vy));
        });
        return next;
      });
      animRef.current = requestAnimationFrame(simulate);
    };
    animRef.current = requestAnimationFrame(simulate);
    return () => cancelAnimationFrame(animRef.current);
  }, [nodes.length, links]);

  const getNode = (id: string) => nodes.find(n => n.id === id);

  return (
    <svg width="100%" viewBox="0 0 520 340" style={{ background: "transparent" }}>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {links.map((link, i) => {
        const s = getNode(link.source), t = getNode(link.target);
        if (!s || !t) return null;
        const isActive = hoveredId === link.source || hoveredId === link.target || selectedId === link.source || selectedId === link.target;
        return <line key={i} x1={s.x} y1={s.y} x2={t.x} y2={t.y} stroke={isActive ? "#00ff88" : "#1a2a1a"} strokeWidth={isActive ? 1.5 : 0.8} strokeOpacity={isActive ? 0.8 : 0.3} style={{ transition: "stroke 0.3s" }} />;
      })}
      {nodes.map(node => {
        const isActive = selectedId === node.id || hoveredId === node.id;
        return (
          <g key={node.id} onClick={() => onSelect(node.id)} onMouseEnter={() => setHoveredId(node.id)} onMouseLeave={() => setHoveredId(null)} style={{ cursor: "pointer" }}>
            {isActive && <circle cx={node.x} cy={node.y} r={18} fill={node.color} opacity={0.15} filter="url(#glow)" />}
            <circle cx={node.x} cy={node.y} r={isActive ? 10 : 7} fill={isActive ? node.color : "#0d1a0d"} stroke={node.color} strokeWidth={isActive ? 2 : 1} style={{ transition: "all 0.2s" }} filter={isActive ? "url(#glow)" : undefined} />
            <text x={node.x} y={node.y + 22} textAnchor="middle" fill={isActive ? node.color : "#4a6a4a"} fontSize="7" fontFamily="'DM Mono', monospace" style={{ pointerEvents: "none" }}>{node.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function SaveModal({ onSave, onClose }: { onSave: (url: string, title: string, type: ItemType, tags: string[], summary: string) => Promise<void>; onClose: () => void }) {
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<ItemType>("article");
  const [tagsInput, setTagsInput] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    if (!url.trim()) { setError("URL zaroori hai!"); return; }
    if (!title.trim()) { setError("Title zaroori hai!"); return; }
    setLoading(true);
    setError("");
    const tags = tagsInput.split(",").map(t => t.trim()).filter(Boolean);
    await onSave(url, title, type, tags, summary);
    setLoading(false);
    onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,5,0,0.85)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#080f08", border: "1px solid #1a3a1a", borderRadius: 16, padding: 32, width: 480, boxShadow: "0 0 60px rgba(0,255,136,0.1)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <span style={{ color: "#00ff88", fontFamily: "'DM Mono', monospace", fontSize: 13, letterSpacing: 2 }}>SAVE TO VAULT</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#4a6a4a", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>
        {error && <div style={{ background: "#2a0d0d", border: "1px solid #ff4444", borderRadius: 8, padding: "8px 12px", color: "#ff8888", fontSize: 11, marginBottom: 12 }}>{error}</div>}
        {[
          { placeholder: "URL — article, video, tweet, pdf...", value: url, onChange: setUrl },
          { placeholder: "Title", value: title, onChange: setTitle },
          { placeholder: "Summary (optional)", value: summary, onChange: setSummary },
          { placeholder: "Tags — comma separated (AI, Tech, Design)", value: tagsInput, onChange: setTagsInput },
        ].map((field, i) => (
          <input key={i} value={field.value} onChange={e => field.onChange(e.target.value)} placeholder={field.placeholder}
            style={{ width: "100%", background: "#0d1a0d", border: "1px solid #1a3a1a", borderRadius: 8, padding: "10px 14px", color: "#c8e6c8", fontFamily: "'DM Mono', monospace", fontSize: 12, outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
        ))}
        <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
          {(["article", "video", "tweet", "pdf", "image"] as ItemType[]).map(t => (
            <button key={t} onClick={() => setType(t)}
              style={{ background: type === t ? "#0d2a0d" : "none", border: `1px solid ${type === t ? "#00ff88" : "#1a3a1a"}`, borderRadius: 6, padding: "5px 12px", color: type === t ? "#00ff88" : "#4a6a4a", fontSize: 10, cursor: "pointer", fontFamily: "'DM Mono', monospace" }}>
              {typeIcon[t]} {t}
            </button>
          ))}
        </div>
        <button onClick={handleSave} disabled={loading}
          style={{ width: "100%", background: loading ? "#0d2a1a" : "#00ff88", color: "#000", border: "none", borderRadius: 8, padding: 12, fontFamily: "'DM Mono', monospace", fontSize: 13, letterSpacing: 1, cursor: loading ? "wait" : "pointer" }}>
          {loading ? "⟳  SAVING..." : "SAVE TO VAULT →"}
        </button>
      </div>
    </div>
  );
}

export default function MemoVault() {
  const [view, setView] = useState<"grid" | "graph">("grid");
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [showSave, setShowSave] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("items").select("*").order("created_at", { ascending: false });
    if (error) { console.error("Fetch error:", error); setLoading(false); return; }
    setItems(data as Item[]);
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const handleSave = async (url: string, title: string, type: ItemType, tags: string[], summary: string) => {
    const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
    const { error } = await supabase.from("items").insert([{ url, title, type, tags, summary, color, saved_days: 0, related: [] }]);
    if (error) { console.error("Save error:", error); return; }
    await fetchItems();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("items").delete().eq("id", id);
    if (error) { console.error("Delete error:", error); return; }
    setDeleteId(null);
    setSelectedItem(null);
    await fetchItems();
  };

  const resurface = items.find(i => i.saved_days >= 30) ?? null;
  const allTags = [...new Set(items.flatMap(i => i.tags))];
  const filtered = items.filter(item => {
    const matchSearch = !search || item.title.toLowerCase().includes(search.toLowerCase()) || item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchTag = !selectedTag || item.tags.includes(selectedTag);
    return matchSearch && matchTag;
  });
  const selected = items.find(i => i.id === selectedItem) ?? null;

  return (
    <div style={{ minHeight: "100vh", background: "#030803", color: "#c8e6c8", fontFamily: "'DM Mono', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #030803; } ::-webkit-scrollbar-thumb { background: #1a3a1a; border-radius: 2px; }
        .item-card { transition: all 0.25s; cursor: pointer; }
        .item-card:hover { transform: translateY(-3px); border-color: #00ff88 !important; box-shadow: 0 8px 32px rgba(0,255,136,0.08); }
        .tag-pill { transition: all 0.2s; }
        .tag-pill:hover { background: #00ff88 !important; color: #000 !important; cursor: pointer; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease forwards; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
        .resurface-pulse { animation: pulse 3s ease infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; display: inline-block; }
      `}</style>

      <header style={{ borderBottom: "1px solid #0d2a0d", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, position: "sticky", top: 0, background: "#030803", zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 28, height: 28, border: "1.5px solid #00ff88", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#00ff88" }}>◈</div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 800, color: "#00ff88" }}>MemoVault</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {(["grid", "graph"] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              style={{ background: view === v ? "#0d2a0d" : "none", border: `1px solid ${view === v ? "#1a4a1a" : "transparent"}`, borderRadius: 6, padding: "6px 14px", color: view === v ? "#00ff88" : "#4a6a4a", fontSize: 11, letterSpacing: 1, cursor: "pointer" }}>
              {v === "grid" ? "◫ LIBRARY" : "◎ GRAPH"}
            </button>
          ))}
        </div>
        <button onClick={() => setShowSave(true)} style={{ background: "#00ff88", color: "#000", border: "none", borderRadius: 8, padding: "8px 20px", fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: 1, cursor: "pointer" }}>+ SAVE</button>
      </header>

      <div style={{ display: "flex", height: "calc(100vh - 60px)" }}>
        <aside style={{ width: 220, borderRight: "1px solid #0d2a0d", padding: "24px 16px", overflowY: "auto", flexShrink: 0 }}>
          {resurface && (
            <div className="resurface-pulse" style={{ background: "#0a1f0a", border: "1px solid #1a3a1a", borderRadius: 10, padding: 12, marginBottom: 24 }}>
              <div style={{ fontSize: 9, color: "#4a8a4a", letterSpacing: 2, marginBottom: 6 }}>RESURFACE ✦</div>
              <div style={{ fontSize: 11, color: "#a8c8a8", lineHeight: 1.5, marginBottom: 6 }}>{resurface.title.slice(0, 40)}…</div>
              <div style={{ fontSize: 9, color: "#4a6a4a" }}>{resurface.saved_days} days ago</div>
            </div>
          )}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 9, color: "#4a6a4a", letterSpacing: 2, marginBottom: 12 }}>VAULT STATS</div>
            {([["SAVED", items.length], ["TOPICS", allTags.length], ["CONNECTED", items.filter(i => i.related.length > 0).length]] as [string, number][]).map(([label, val]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #0a1a0a" }}>
                <span style={{ fontSize: 10, color: "#4a6a4a" }}>{label}</span>
                <span style={{ fontSize: 10, color: "#00ff88" }}>{val}</span>
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 9, color: "#4a6a4a", letterSpacing: 2, marginBottom: 12 }}>TOPICS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <button onClick={() => setSelectedTag(null)} style={{ background: !selectedTag ? "#0d2a0d" : "none", border: `1px solid ${!selectedTag ? "#1a4a1a" : "transparent"}`, borderRadius: 6, padding: "6px 10px", color: !selectedTag ? "#00ff88" : "#4a6a4a", fontSize: 10, cursor: "pointer", textAlign: "left" }}>ALL ({items.length})</button>
              {allTags.map(tag => (
                <button key={tag} onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                  style={{ background: selectedTag === tag ? "#0d2a0d" : "none", border: `1px solid ${selectedTag === tag ? "#1a4a1a" : "transparent"}`, borderRadius: 6, padding: "6px 10px", color: selectedTag === tag ? "#00ff88" : "#4a6a4a", fontSize: 10, cursor: "pointer", textAlign: "left", display: "flex", justifyContent: "space-between" }}>
                  <span>{tag}</span><span style={{ opacity: 0.5 }}>{items.filter(i => i.tags.includes(tag)).length}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main style={{ flex: 1, overflowY: "auto", padding: 28 }}>
          <div style={{ position: "relative", marginBottom: 24 }}>
            <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#4a6a4a", fontSize: 13 }}>⌕</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title or tag..."
              style={{ width: "100%", background: "#080f08", border: "1px solid #1a2a1a", borderRadius: 10, padding: "12px 16px 12px 38px", color: "#c8e6c8", fontFamily: "'DM Mono', monospace", fontSize: 12, outline: "none" }} />
          </div>

          {loading && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 300, flexDirection: "column", gap: 16 }}>
              <span className="spinner" style={{ fontSize: 24, color: "#00ff88" }}>◈</span>
              <span style={{ fontSize: 11, color: "#4a6a4a", letterSpacing: 2 }}>LOADING VAULT...</span>
            </div>
          )}

          {!loading && items.length === 0 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 300, gap: 16 }}>
              <div style={{ fontSize: 40, color: "#1a3a1a" }}>◈</div>
              <div style={{ fontSize: 13, color: "#4a6a4a", textAlign: "center" }}>Vault khali hai!<br />Pehli cheez save karo</div>
              <button onClick={() => setShowSave(true)} style={{ background: "#00ff88", color: "#000", border: "none", borderRadius: 8, padding: "10px 24px", fontFamily: "'DM Mono', monospace", fontSize: 12, cursor: "pointer" }}>+ PEHLI CHEEZ SAVE KARO</button>
            </div>
          )}

          {!loading && view === "graph" && items.length > 0 && (
            <div>
              <div style={{ background: "#080f08", border: "1px solid #0d2a0d", borderRadius: 16, overflow: "hidden", marginBottom: 20 }}>
                <div style={{ padding: "12px 20px", borderBottom: "1px solid #0d2a0d", fontSize: 9, color: "#4a6a4a", letterSpacing: 2 }}>KNOWLEDGE GRAPH — {items.length} NODES</div>
                <KnowledgeGraph items={items} onSelect={(id) => setSelectedItem(selectedItem === id ? null : id)} selectedId={selectedItem} />
              </div>
              {selected && (
                <div className="fade-up" style={{ background: "#080f08", border: `1px solid ${selected.color}33`, borderRadius: 16, padding: 20 }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                    <span style={{ color: selected.color, fontSize: 24 }}>{typeIcon[selected.type]}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, color: "#e8f5e8", marginBottom: 6, fontFamily: "'Syne', sans-serif" }}>{selected.title}</div>
                      <div style={{ fontSize: 11, color: "#6a8a6a", marginBottom: 12, lineHeight: 1.6 }}>{selected.summary}</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {selected.tags.map(t => <span key={t} className="tag-pill" style={{ background: "#0d2a0d", color: "#4a8a4a", padding: "3px 10px", borderRadius: 20, fontSize: 10, border: "1px solid #1a3a1a" }}>{t}</span>)}
                      </div>
                    </div>
                    <button onClick={() => setDeleteId(selected.id)} style={{ background: "none", border: "1px solid #2a1a1a", borderRadius: 6, color: "#6a3a3a", fontSize: 10, padding: "4px 10px", cursor: "pointer" }}>DELETE</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!loading && view === "grid" && items.length > 0 && (
            <div>
              <div style={{ fontSize: 9, color: "#4a6a4a", letterSpacing: 2, marginBottom: 16 }}>{filtered.length} ITEMS{selectedTag ? ` IN "${selectedTag}"` : ""}{search ? ` MATCHING "${search}"` : ""}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
                {filtered.map((item, i) => (
                  <div key={item.id} className="item-card fade-up" onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}
                    style={{ animationDelay: `${i * 0.05}s`, background: "#080f08", border: `1px solid ${selectedItem === item.id ? item.color + "66" : "#0d2a0d"}`, borderRadius: 12, padding: 18, position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: item.color, opacity: selectedItem === item.id ? 1 : 0.3 }} />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ color: typeColor[item.type], fontSize: 16 }}>{typeIcon[item.type]}</span>
                        <span style={{ fontSize: 9, color: "#4a6a4a", letterSpacing: 1, textTransform: "uppercase" }}>{item.type}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 9, color: "#4a6a4a" }}>{item.saved_days === 0 ? "just now" : `${item.saved_days}d ago`}</span>
                        <button onClick={e => { e.stopPropagation(); setDeleteId(item.id); }}
                          style={{ background: "none", border: "none", color: "#3a2a2a", fontSize: 12, cursor: "pointer", padding: 0 }}>✕</button>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: "#d8eed8", marginBottom: 8, lineHeight: 1.4, fontFamily: "'Syne', sans-serif", fontWeight: 700 }}>{item.title}</div>
                    {item.summary && <div style={{ fontSize: 10, color: "#6a8a6a", marginBottom: 12, lineHeight: 1.6 }}>{item.summary.slice(0, 80)}{item.summary.length > 80 ? "…" : ""}</div>}
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 8 }}>
                      {item.tags.map(t => (
                        <span key={t} onClick={e => { e.stopPropagation(); setSelectedTag(t === selectedTag ? null : t); }}
                          className="tag-pill" style={{ background: selectedTag === t ? item.color + "22" : "#0d1a0d", color: selectedTag === t ? item.color : "#4a7a4a", padding: "3px 8px", borderRadius: 20, fontSize: 9, border: `1px solid ${selectedTag === t ? item.color + "44" : "#1a2a1a"}` }}>
                          {t}
                        </span>
                      ))}
                    </div>
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}
                        style={{ display: "block", paddingTop: 8, borderTop: "1px solid #0d1a0d", fontSize: 9, color: "#4a6a4a", textDecoration: "none", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        ↗ {item.url}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {deleteId && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#080f08", border: "1px solid #2a1a1a", borderRadius: 12, padding: 24, textAlign: "center" }}>
            <div style={{ fontSize: 13, color: "#c8e6c8", marginBottom: 20 }}>Yeh item delete karna chahte ho?</div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button onClick={() => setDeleteId(null)} style={{ background: "none", border: "1px solid #1a3a1a", borderRadius: 8, padding: "8px 20px", color: "#4a6a4a", fontFamily: "'DM Mono', monospace", fontSize: 11, cursor: "pointer" }}>CANCEL</button>
              <button onClick={() => handleDelete(deleteId)} style={{ background: "#2a0d0d", border: "1px solid #4a1a1a", borderRadius: 8, padding: "8px 20px", color: "#ff6b6b", fontFamily: "'DM Mono', monospace", fontSize: 11, cursor: "pointer" }}>DELETE</button>
            </div>
          </div>
        </div>
      )}

      {showSave && <SaveModal onSave={handleSave} onClose={() => setShowSave(false)} />}
    </div>
  );
}
