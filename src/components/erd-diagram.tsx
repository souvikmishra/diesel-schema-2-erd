'use client';

import { useCallback, useRef, useMemo, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from './ui/button';
import { Download } from 'lucide-react';
import TableNode from './table-node';
import { toPng } from 'html-to-image';
import dagre from 'dagre';

interface ERDDiagramProps {
  tables: {
    name: string;
    columns: {
      name: string;
      type: string;
      isPrimary: boolean;
      isNullable: boolean;
    }[];
  }[];
  relationships: {
    from: string;
    to: string;
    type: 'one-to-one' | 'one-to-many' | 'many-to-many';
  }[];
}

const nodeWidth = 250;
const nodeHeight = 200;

function getLayoutedElements(nodes: Node[], edges: Edge[]) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: 'LR', nodesep: 60, ranksep: 80 });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  return nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
      // This is important for React Flow to not override the position
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    };
  });
}

export default function ERDDiagram({ tables, relationships }: ERDDiagramProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const nodeTypes = useMemo(
    () => ({
      table: TableNode,
    }),
    []
  );

  const baseNodes = useMemo(
    () =>
      tables.map((table) => ({
        id: table.name,
        type: 'table',
        data: { label: table.name, columns: table.columns },
        position: { x: 0, y: 0 }, // Will be set by Dagre
      })),
    [tables]
  );

  const baseEdges = useMemo(
    () =>
      relationships.map((rel) => ({
        id: `${rel.from}-${rel.to}`,
        source: rel.from,
        target: rel.to,
        type: 'smoothstep',
        animated: true,
        label: rel.type,
      })),
    [relationships]
  );

  const layoutedNodes = useMemo(
    () => getLayoutedElements(baseNodes, baseEdges),
    [baseNodes, baseEdges]
  );

  const [nodes, , onNodesChange] = useNodesState(layoutedNodes);
  const [edges, , onEdgesChange] = useEdgesState(baseEdges);

  // Log initial values
  useEffect(() => {
    console.log('Initial Nodes:', layoutedNodes);
    console.log('Initial Edges:', baseEdges);
  }, [layoutedNodes, baseEdges]);

  // Log state changes
  useEffect(() => {
    console.log('Current Nodes:', nodes);
    console.log('Current Edges:', edges);
  }, [nodes, edges]);

  const downloadDiagram = useCallback(async () => {
    if (!reactFlowWrapper.current) return;

    try {
      const dataUrl = await toPng(reactFlowWrapper.current, {
        backgroundColor: 'white',
        quality: 1.0,
        pixelRatio: 2,
      });

      const link = document.createElement('a');
      link.download = 'erd-diagram.png';
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Error downloading diagram:', error);
    }
  }, []);

  return (
    <div className="h-[600px] w-full border rounded-lg" ref={reactFlowWrapper}>
      <div className="absolute top-4 right-4 z-10">
        <Button onClick={downloadDiagram} size="sm">
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
