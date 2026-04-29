import ForceGraph from "./ForceGraph";
import { nodes, links } from "./data";

export default function App() {
  return (
    <div style={{ display: "flex", justifyContent: "center", paddingTop: 40 }}>
      <ForceGraph nodes={nodes} links={links} width={1200} height={750} />
    </div>
  );
}
