'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText } from 'lucide-react';
import { parseSchema } from '@/lib/schema-parser';
import ERDDiagram from './erd-diagram';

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

export default function SchemaInput() {
  const [schema, setSchema] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [schemaData, setSchemaData] = useState<SchemaData | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      setSchema(text);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
        }
      }, 0);
    } catch (error) {
      console.error('Error reading file:', error);
    }
  };

  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSchema(event.target.value);
  };

  const processSchema = async () => {
    if (!schema) return;

    setIsProcessing(true);
    try {
      const parsedData = parseSchema(schema);
      setSchemaData(parsedData);
    } catch (error) {
      console.error('Error processing schema:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upload">
            <Upload className="w-4 h-4 mr-2" />
            Upload File
          </TabsTrigger>
          <TabsTrigger value="paste">
            <FileText className="w-4 h-4 mr-2" />
            Paste Schema
          </TabsTrigger>
        </TabsList>
        <TabsContent value="upload">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <input
              type="file"
              accept=".rs"
              onChange={handleFileUpload}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </TabsContent>
        <TabsContent value="paste">
          <Textarea
            ref={textareaRef}
            placeholder="Paste your schema.rs content here..."
            value={schema}
            onChange={handleTextChange}
            className="min-h-[200px] max-h-[400px] overflow-y-auto"
          />
        </TabsContent>
      </Tabs>

      <Button
        onClick={processSchema}
        disabled={!schema || isProcessing}
        className="w-full"
      >
        {isProcessing ? 'Processing...' : 'Generate ERD'}
      </Button>

      {schemaData && (
        <div className="mt-8">
          <ERDDiagram
            tables={schemaData.tables}
            relationships={schemaData.relationships}
          />
        </div>
      )}
    </div>
  );
}
