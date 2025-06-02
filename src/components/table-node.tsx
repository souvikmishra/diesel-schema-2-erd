'use client';

import { Handle, Position } from 'reactflow';

interface TableNodeProps {
  data: {
    label: string;
    columns: {
      name: string;
      type: string;
      isPrimary: boolean;
      isNullable: boolean;
    }[];
  };
}

export default function TableNode({ data }: TableNodeProps) {
  return (
    <div className="bg-background border rounded-lg shadow-lg">
      <div className="bg-primary text-primary-foreground px-4 py-2 rounded-t-lg font-semibold">
        {data.label}
      </div>
      <div className="p-2">
        {data.columns.map((column, index) => (
          <div
            key={column.name}
            className="text-sm py-1 border-b last:border-b-0"
          >
            <span className="font-medium">{column.name}</span>
            <span className="text-muted-foreground ml-2">
              {column.type}
              {column.isPrimary && ' 🔑'}
              {column.isNullable && ' ?'}
            </span>
          </div>
        ))}
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
