"use client";
import { useState } from "react";
import { ItemType, typeIcon } from "@/types";

interface Props {
  onSave: (
    url: string,
    title: string,
    type: ItemType,
    tags: string[],
    summary: string
  ) => Promise<void>;
  onClose: () => void;
}

export default function SaveModal({ onSave, onClose }: Props) {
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
    const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
    await onSave(url, title, type, tags, summary);
    setLoading(false);
    onClose();
  };

  const fields = [
    { placeholder: "URL — article, video, tweet, pdf...", value: url, onChange: setUrl },
    { placeholder: "Title", value: title, onChange: setTitle },
    { placeholder: "Summary (optional)", value: summary, onChange: setSummary },
    { placeholder: "Tags — comma separated (AI, Tech, Design)", value: tagsInput, onChange: setTagsInput },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,5,0,0.85)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#080f08", border: "1px solid #1a3a1a", borderRadius: 16, padding: 32, width: 480, boxShadow: "0 0 60px rgba(0,255,136,0.1)" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <span style={{ color: "#00ff88", fontFamily: "'DM Mono', monospace", fontSize: 13, letterSpacing: 2 }}>SAVE TO VAULT</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#4a6a4a", cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "#2a0d0d", border: "1px solid #ff4444", borderRadius: 8, padding: "8px 12px", color: "#ff8888", fontSize: 11, marginBottom: 12 }}>
            {error}
          </div>
        )}

        {/* Inputs */}
        {fields.map((field, i) => (
          <input
            key={i}
            value={field.value}
            onChange={(e) => field.onChange(e.target.value)}
            placeholder={field.placeholder}
            style={{ width: "100%", background: "#0d1a0d", border: "1px solid #1a3a1a", borderRadius: 8, padding: "10px 14px", color: "#c8e6c8", fontFamily: "'DM Mono', monospace", fontSize: 12, outline: "none", boxSizing: "border-box", marginBottom: 10 }}
          />
        ))}

        {/* Type selector */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
          {(["article", "video", "tweet", "pdf", "image"] as ItemType[]).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              style={{ background: type === t ? "#0d2a0d" : "none", border: `1px solid ${type === t ? "#00ff88" : "#1a3a1a"}`, borderRadius: 6, padding: "5px 12px", color: type === t ? "#00ff88" : "#4a6a4a", fontSize: 10, cursor: "pointer", fontFamily: "'DM Mono', monospace" }}
            >
              {typeIcon[t]} {t}
            </button>
          ))}
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={loading}
          style={{ width: "100%", background: loading ? "#0d2a1a" : "#00ff88", color: "#000", border: "none", borderRadius: 8, padding: 12, fontFamily: "'DM Mono', monospace", fontSize: 13, letterSpacing: 1, cursor: loading ? "wait" : "pointer" }}
        >
          {loading ? "⟳  SAVING..." : "SAVE TO VAULT →"}
        </button>
      </div>
    </div>
  );
}
