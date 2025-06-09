'use client';

import { useState } from 'react';
import SchemaInput from '@/components/schema-input';
import ERDDiagram from '@/components/erd-diagram';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface Table {
  name: string;
  columns: {
    name: string;
    type: string;
    isPrimary: boolean;
    isNullable: boolean;
  }[];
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

export default function Home() {
  const [schemaData, setSchemaData] = useState<SchemaData | null>(null);
  const [schemaText, setSchemaText] = useState('');
  const [activeTab, setActiveTab] = useState('upload');

  const handleSchemaChange = (data: SchemaData | null) => {
    setSchemaData(data);
  };

  const handleSchemaTextChange = (text: string) => {
    setSchemaText(text);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  // Single column layout when no schema data
  if (!schemaData) {
    return (
      <div className="h-[calc(100vh-12rem)]">
        <Card className="max-w-2xl mx-auto h-full flex flex-col">
          <CardHeader className="flex-shrink-0">
            <CardTitle>Schema Input</CardTitle>
            <CardDescription>
              Upload your schema.rs file or paste its contents below
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col min-h-0">
            <SchemaInput
              onSchemaChange={handleSchemaChange}
              schema={schemaText}
              onSchemaTextChange={handleSchemaTextChange}
              activeTab={activeTab}
              onTabChange={handleTabChange}
              schemaData={schemaData}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Two column layout when schema data is available
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mx-auto h-[calc(100vh-12rem)]">
      <div className="space-y-6 flex flex-col h-full">
        <Card className="flex-1 flex flex-col">
          <CardHeader>
            <CardTitle>Schema Input</CardTitle>
            <CardDescription>
              Upload your schema.rs file or paste its contents below
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <SchemaInput
              onSchemaChange={handleSchemaChange}
              schema={schemaText}
              onSchemaTextChange={handleSchemaTextChange}
              activeTab={activeTab}
              onTabChange={handleTabChange}
              schemaData={schemaData}
            />
          </CardContent>
        </Card>
      </div>
      <div className="space-y-6 flex flex-col h-full">
        <Card className="flex-1 flex flex-col">
          <CardHeader>
            <CardTitle>Entity Relationship Diagram</CardTitle>
            <CardDescription>
              Interactive ERD generated from your schema
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1">
            <ERDDiagram
              tables={schemaData.tables}
              relationships={schemaData.relationships}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
