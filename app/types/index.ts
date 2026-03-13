export type ItemType = "article" | "video" | "tweet" | "pdf" | "image";

export interface Item {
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

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  type: ItemType;
}

export interface GraphLink {
  source: string;
  target: string;
}

export interface Velocity {
  vx: number;
  vy: number;
}

export const typeIcon: Record<ItemType, string> = {
  article: "◈",
  video: "▶",
  tweet: "✦",
  pdf: "▣",
  image: "◉",
};

export const typeColor: Record<ItemType, string> = {
  article: "#00ff88",
  video: "#ff6b35",
  tweet: "#38bdf8",
  pdf: "#ffd700",
  image: "#a855f7",
};

export const colorOptions = [
  "#00ff88",
  "#ff6b35",
  "#ffd700",
  "#a855f7",
  "#38bdf8",
  "#4ade80",
];
