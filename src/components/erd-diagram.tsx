'use client';

import { useCallback, useRef, useMemo, useEffect, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Position,
  EdgeMouseHandler,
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
    type: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
    foreignKey?: string;
  }[];
}

const nodeWidth = 250;
const nodeHeight = 200;

function getLayoutedElements(nodes: Node[], edges: Edge[]) {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: 'LR', nodesep: 60, ranksep: 80 });

  nodes.forEach((node) => {
    // Dynamically calculate node height based on number of columns (min 200px)
    const columns = node.data?.columns || [];
    const dynamicHeight = Math.max(200, 40 + columns.length * 28); // header + per-row height
    dagreGraph.setNode(node.id, { width: nodeWidth, height: dynamicHeight });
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
        y: nodeWithPosition.y - (nodeWithPosition.height || nodeHeight) / 2,
      },
      // This is important for React Flow to not override the position
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
    };
  });
}

export default function ERDDiagram({ tables, relationships }: ERDDiagramProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);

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
        style:
          selectedEdge && selectedEdge.id === `${rel.from}-${rel.to}`
            ? { stroke: '#f59e42', strokeWidth: 3 }
            : {},
      })),
    [relationships, selectedEdge]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    const layoutedNodes = getLayoutedElements(baseNodes, baseEdges);
    setNodes(layoutedNodes);
    setEdges(baseEdges);
  }, [baseNodes, baseEdges, setNodes, setEdges]);

  // Log initial values
  useEffect(() => {
    console.log('Initial Nodes:', baseNodes);
    console.log('Initial Edges:', baseEdges);
  }, [baseNodes, baseEdges]);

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

  // Edge click handler
  const onEdgeClick: EdgeMouseHandler = useCallback((event, edge) => {
    event.stopPropagation();
    setSelectedEdge(edge);
  }, []);

  // Modal close handler
  const closeModal = () => setSelectedEdge(null);

  // Get details for selected edge
  let edgeDetails = null;
  if (selectedEdge) {
    const rel = relationships.find(
      (r) => `${r.from}-${r.to}` === selectedEdge.id
    );
    if (rel) {
      const fk = rel.foreignKey; // Use the foreignKey from relationship data
      let fromLabel = rel.from;
      let toLabel = rel.to;
      let description: React.ReactNode = '';

      // Update the relationship descriptions based on the actual schema
      if (rel.type === 'many-to-one') {
        fromLabel = `${rel.from} (Many)`;
        toLabel = `${rel.to} (One)`;
        description = (
          <span>
            Each record in <code>{rel.from}</code> references one record in{' '}
            <code>{rel.to}</code> through the foreign key <code>{fk}</code>.
          </span>
        );
      } else if (rel.type === 'one-to-one') {
        description = (
          <span>
            Each record in <code>{rel.from}</code> has a one-to-one relationship
            with <code>{rel.to}</code> through the foreign key <code>{fk}</code>
            .
          </span>
        );
      } else if (rel.type === 'one-to-many') {
        fromLabel = `${rel.from} (One)`;
        toLabel = `${rel.to} (Many)`;
        description = (
          <span>
            Each record in <code>{rel.from}</code> can be referenced by many
            records in <code>{rel.to}</code> through the foreign key{' '}
            <code>{fk}</code>.
          </span>
        );
      }
      edgeDetails = {
        from: fromLabel,
        to: toLabel,
        type: rel.type,
        foreignKey: fk,
        description: description,
      };
    }
  }

  return (
    <div
      className="h-full w-full border rounded-lg relative"
      ref={reactFlowWrapper}
    >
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
        onEdgeClick={onEdgeClick}
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
      {selectedEdge && edgeDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={closeModal}
        >
          <div
            className="bg-background rounded-lg shadow-lg p-6 min-w-[320px] max-w-[40vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold mb-4">Relationship Details</h2>
            <div className="mb-4 text-sm text-muted-foreground">
              {edgeDetails.description}
            </div>{' '}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Type</div>
                <div className="font-medium">{edgeDetails.type}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">
                  Foreign Key
                </div>
                <div className="font-medium">
                  {edgeDetails.foreignKey ? (
                    edgeDetails.foreignKey
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">From</div>
                <div className="font-mono">
                  <b>{edgeDetails.from}</b>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">To</div>
                <div className="font-mono">
                  <b>{edgeDetails.to}</b>
                </div>
              </div>
            </div>
            <Button onClick={closeModal} className="w-full">
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
