'use client';

import { useCallback, useRef, useMemo, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from './ui/button';
import { Download } from 'lucide-react';
import TableNode from './table-node';
import { toPng } from 'html-to-image';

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

export default function ERDDiagram({ tables, relationships }: ERDDiagramProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const nodeTypes = useMemo(
    () => ({
      table: TableNode,
    }),
    []
  );

  const initialNodes = useMemo(
    () =>
      tables.map((table) => ({
        id: table.name,
        type: 'table',
        position: { x: Math.random() * 800, y: Math.random() * 400 },
        data: { label: table.name, columns: table.columns },
      })),
    [tables]
  );

  const initialEdges = useMemo(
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

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  // Log initial values
  useEffect(() => {
    console.log('Initial Nodes:', initialNodes);
    console.log('Initial Edges:', initialEdges);
  }, [initialNodes, initialEdges]);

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
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
