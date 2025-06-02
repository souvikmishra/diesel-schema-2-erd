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

  // Extract relationships from joinable! macros
  const joinableRegex = /diesel::joinable!\(([^)]+)\)/g;
  let joinableMatch;

  while ((joinableMatch = joinableRegex.exec(schema)) !== null) {
    const joinableContent = joinableMatch[1];
    const [from, to] = joinableContent.split('->').map((s) => s.trim());

    if (from && to) {
      // Find the tables involved in the relationship
      const fromTable = tables.find((t) => t.name === from);
      const toTable = tables.find((t) => t.name === to);

      if (fromTable && toTable) {
        // Check if there's a foreign key in the "from" table that references the "to" table
        const foreignKeyColumn = fromTable.columns.find((col) => {
          // Look for columns that might be foreign keys to the "to" table
          return (
            col.name.toLowerCase().includes(toTable.name.toLowerCase()) ||
            col.name.toLowerCase().includes('id') ||
            col.name.toLowerCase().includes('key')
          );
        });

        if (foreignKeyColumn) {
          // If we found a foreign key, it's a one-to-many relationship
          relationships.push({
            from: fromTable.name,
            to: toTable.name,
            type: 'one-to-many',
          });
        } else {
          // If no foreign key is found, it's a many-to-many relationship
          relationships.push({
            from: fromTable.name,
            to: toTable.name,
            type: 'many-to-many',
          });
        }
      }
    }
  }

  // Also look for foreign key relationships in column names
  tables.forEach((table) => {
    table.columns.forEach((column) => {
      // Check if the column name suggests a foreign key relationship
      const foreignTableName = tables.find(
        (t) =>
          column.name.toLowerCase().includes(t.name.toLowerCase()) &&
          t.name !== table.name
      )?.name;

      if (foreignTableName) {
        // Check if this relationship already exists
        const relationshipExists = relationships.some(
          (r) =>
            (r.from === table.name && r.to === foreignTableName) ||
            (r.from === foreignTableName && r.to === table.name)
        );

        if (!relationshipExists) {
          relationships.push({
            from: table.name,
            to: foreignTableName,
            type: 'one-to-many',
          });
        }
      }
    });
  });

  return { tables, relationships };
}
