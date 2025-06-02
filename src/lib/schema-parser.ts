interface Column {
  name: string;
  type: string;
  isPrimary: boolean;
  isNullable: boolean;
}

interface Table {
  name: string;
  columns: Column[];
}

interface Relationship {
  from: string;
  to: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
}

interface SchemaData {
  tables: Table[];
  relationships: Relationship[];
}

export function parseSchema(schema: string): SchemaData {
  const tables: Table[] = [];
  const relationships: Relationship[] = [];

  // Extract table definitions
  const tableRegex = /diesel::table!\s*{\s*([^}]+)\s*}/g;
  let tableMatch;

  while ((tableMatch = tableRegex.exec(schema)) !== null) {
    const tableContent = tableMatch[1];
    const tableName = tableContent.match(/(\w+)\s*\(/)?.[1];

    if (!tableName) continue;

    const columns: Column[] = [];
    const columnRegex = /(\w+)\s*->\s*([^,]+)/g;
    let columnMatch;

    while ((columnMatch = columnRegex.exec(tableContent)) !== null) {
      const columnName = columnMatch[1];
      const columnType = columnMatch[2].trim();
      const isPrimary = tableContent.includes(`(${columnName})`);

      columns.push({
        name: columnName,
        type: columnType,
        isPrimary,
        isNullable: columnType.includes('Nullable'),
      });
    }

    tables.push({ name: tableName, columns });
  }

  // Extract relationships
  const joinableRegex = /diesel::joinable!\(([^)]+)\)/g;
  let joinableMatch;

  while ((joinableMatch = joinableRegex.exec(schema)) !== null) {
    const joinableContent = joinableMatch[1];
    const [from, to] = joinableContent.split('->').map((s) => s.trim());

    if (from && to) {
      relationships.push({
        from,
        to,
        type: 'one-to-many', // Default to one-to-many, can be refined based on column types
      });
    }
  }

  return { tables, relationships };
}
