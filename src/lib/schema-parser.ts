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
    const tableNameMatch = tableContent.match(/(\w+)\s*\(([^)]+)\)/);
    const tableName = tableNameMatch?.[1];
    const primaryKeyStr = tableNameMatch?.[2];

    if (!tableName) continue;

    // Parse primary key columns
    const primaryKeys = primaryKeyStr
      ? primaryKeyStr.split(',').map((key) => key.trim())
      : [];

    const columns: Column[] = [];
    const columnRegex = /(\w+)\s*->\s*([^,]+)/g;
    let columnMatch;

    while ((columnMatch = columnRegex.exec(tableContent)) !== null) {
      const columnName = columnMatch[1];
      const columnType = columnMatch[2].trim();
      const isPrimary = primaryKeys.includes(columnName);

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
      // Extract the table names
      const fromTable = from.split(' ')[0];
      const toTable = to.split(' ')[0];

      if (fromTable && toTable) {
        relationships.push({
          from: fromTable,
          to: toTable,
          type: 'one-to-many', // In Diesel, joinable! typically represents one-to-many relationships
        });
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
