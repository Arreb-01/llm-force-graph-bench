# Force-Directed Graph with React 18, TypeScript and D3 v7

A React component that renders an interactive force-directed graph using D3.js.

## Features

- **Draggable nodes**: Drag nodes and release to return to force equilibrium
- **Zoom & pan**: Mouse wheel to zoom, drag empty space to pan
- **Highlight on hover**: Hover over a node to highlight its neighbors and connected links
- **Node radius by degree**: Node size proportional to its connection count
- **Group colors**: Different colors for different node groups

## Installation

```bash
npm install
```

## Running

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view the graph.

## Component Props

```typescript
interface ForceGraphProps {
  nodes: Array<{
    id: string;
    name: string;
    group: number;
  }>;
  links: Array<{
    source: string;
    target: string;
  }>;
  width?: number;   // default: 800
  height?: number;  // default: 600
}
```

## Usage Example

```tsx
import ForceGraph from './components/ForceGraph';

const nodes = [
  { id: '1', name: 'Node 1', group: 1 },
  { id: '2', name: 'Node 2', group: 2 },
];

const links = [
  { source: '1', target: '2' },
];

function App() {
  return (
    <ForceGraph
      nodes={nodes}
      links={links}
      width={800}
      height={600}
    />
  );
}
```

## Implementation Details

- Uses D3's force simulation for physics-based layout
- Zoom behavior implemented with `d3.zoom`
- Node dragging with `d3.drag`
- Responsive highlighting using D3 data joins
- Type-safe with TypeScript interfaces

## License

MIT