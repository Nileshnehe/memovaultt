"use client";
import { useState, useEffect, useRef } from "react";
import { Item, GraphNode, GraphLink, Velocity } from "@/types";

interface Props {
  items: Item[];
  onSelect: (id: string) => void;
  selectedId: string | null;
}

export default function KnowledgeGraph({ items, onSelect, selectedId }: Props) {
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
      return {
        id: item.id,
        label: item.title.slice(0, 18) + "…",
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        color: item.color,
        type: item.type,
      };
    });
    const initialLinks: GraphLink[] = [];
    items.forEach((item) => {
      item.related.forEach((relId) => {
        initialLinks.push({ source: item.id, target: String(relId) });
      });
    });
    setNodes(initialNodes);
    setLinks(initialLinks);
    velocities.current = {};
    initialNodes.forEach((n) => {
      velocities.current[n.id] = { vx: 0, vy: 0 };
    });
  }, [items]);

  useEffect(() => {
    if (nodes.length === 0) return;
    const W = 520, H = 340, cx = W / 2, cy = H / 2;

    const simulate = () => {
      setNodes((prev) => {
        const next = prev.map((n) => ({ ...n }));

        // Repulsion
        for (let i = 0; i < next.length; i++) {
          for (let j = i + 1; j < next.length; j++) {
            const dx = next[i].x - next[j].x;
            const dy = next[i].y - next[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const force = 1800 / (dist * dist);
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            velocities.current[next[i].id].vx += fx * 0.015;
            velocities.current[next[i].id].vy += fy * 0.015;
            velocities.current[next[j].id].vx -= fx * 0.015;
            velocities.current[next[j].id].vy -= fy * 0.015;
          }
        }

        // Link attraction
        links.forEach((link) => {
          const s = next.find((n) => n.id === link.source);
          const t = next.find((n) => n.id === link.target);
          if (!s || !t) return;
          const dx = t.x - s.x, dy = t.y - s.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = (dist - 140) * 0.003;
          velocities.current[s.id].vx += (dx / dist) * force;
          velocities.current[s.id].vy += (dy / dist) * force;
          velocities.current[t.id].vx -= (dx / dist) * force;
          velocities.current[t.id].vy -= (dy / dist) * force;
        });

        // Center gravity + apply velocity
        next.forEach((n) => {
          velocities.current[n.id].vx += (cx - n.x) * 0.0008;
          velocities.current[n.id].vy += (cy - n.y) * 0.0008;
          const v = velocities.current[n.id];
          v.vx *= 0.85;
          v.vy *= 0.85;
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

  const getNode = (id: string) => nodes.find((n) => n.id === id);

  return (
    <svg width="100%" viewBox="0 0 520 340" style={{ background: "transparent" }}>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {links.map((link, i) => {
        const s = getNode(link.source);
        const t = getNode(link.target);
        if (!s || !t) return null;
        const isActive =
          hoveredId === link.source ||
          hoveredId === link.target ||
          selectedId === link.source ||
          selectedId === link.target;
        return (
          <line
            key={i}
            x1={s.x} y1={s.y} x2={t.x} y2={t.y}
            stroke={isActive ? "#00ff88" : "#1a2a1a"}
            strokeWidth={isActive ? 1.5 : 0.8}
            strokeOpacity={isActive ? 0.8 : 0.3}
            style={{ transition: "stroke 0.3s" }}
          />
        );
      })}

      {nodes.map((node) => {
        const isActive = selectedId === node.id || hoveredId === node.id;
        return (
          <g
            key={node.id}
            onClick={() => onSelect(node.id)}
            onMouseEnter={() => setHoveredId(node.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{ cursor: "pointer" }}
          >
            {isActive && (
              <circle cx={node.x} cy={node.y} r={18} fill={node.color} opacity={0.15} filter="url(#glow)" />
            )}
            <circle
              cx={node.x} cy={node.y}
              r={isActive ? 10 : 7}
              fill={isActive ? node.color : "#0d1a0d"}
              stroke={node.color}
              strokeWidth={isActive ? 2 : 1}
              style={{ transition: "all 0.2s" }}
              filter={isActive ? "url(#glow)" : undefined}
            />
            <text
              x={node.x} y={node.y + 22}
              textAnchor="middle"
              fill={isActive ? node.color : "#4a6a4a"}
              fontSize="7"
              fontFamily="'DM Mono', monospace"
              style={{ pointerEvents: "none" }}
            >
              {node.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
