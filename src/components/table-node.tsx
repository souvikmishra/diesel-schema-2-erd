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
            className="text-sm py-1 border-b last:border-b-0 flex items-center gap-2"
          >
            <span className="font-medium">{column.name}</span>
            <span className="text-muted-foreground">
              {column.type}
              {column.isPrimary && ' 🔑'}
            </span>
            {column.isNullable && (
              <span className="ml-2 px-2 py-0.5 rounded bg-yellow-100 text-yellow-800 text-xs font-semibold border border-yellow-300">
                NULLABLE
              </span>
            )}
          </div>
        ))}
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
