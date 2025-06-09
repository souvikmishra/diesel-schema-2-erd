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
  type: 'one-to-one' | 'one-to-many' | 'many-to-one' | 'many-to-many';
  foreignKey?: string;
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
  const joinableRegex = /diesel::joinable!\((\w+)\s*->\s*(\w+)\s*\((\w+)\)\);/g;
  let joinableMatch;

  while ((joinableMatch = joinableRegex.exec(schema)) !== null) {
    const fromTable = joinableMatch[1];
    const toTable = joinableMatch[2];
    const foreignKey = joinableMatch[3];

    if (fromTable && toTable && foreignKey) {
      relationships.push({
        from: fromTable,
        to: toTable,
        type: 'many-to-one', // In Diesel, joinable! typically represents many-to-one relationships
        foreignKey: foreignKey,
      });
    }
  }

  return { tables, relationships };
}
