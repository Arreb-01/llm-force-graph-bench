import ForceGraph from "./components/ForceGraph";
import { nodes, links } from "./data";

const GROUP_LEGEND = [
  { label: "工程", color: "#4e79a7" },
  { label: "设计", color: "#f28e2b" },
  { label: "产品", color: "#e15759" },
  { label: "市场", color: "#76b7b2" },
  { label: "运营", color: "#59a14f" },
];

export default function App() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: 24,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h2 style={{ marginBottom: 4 }}>公司协作关系网络</h2>
      <p style={{ color: "#888", marginBottom: 12, fontSize: 13 }}>
        拖拽节点 · 滚轮缩放 · 拖动空白平移 · 悬停高亮
      </p>
      <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
        {GROUP_LEGEND.map(({ label, color }) => (
          <span key={label} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13 }}>
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                background: color,
                display: "inline-block",
              }}
            />
            {label}
          </span>
        ))}
      </div>
      <ForceGraph nodes={nodes} links={links} width={1100} height={700} />
    </div>
  );
}
