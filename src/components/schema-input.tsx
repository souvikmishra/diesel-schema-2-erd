'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText } from 'lucide-react';
import { parseSchema } from '@/lib/schema-parser';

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

interface SchemaInputProps {
  onSchemaChange?: (data: SchemaData | null) => void;
  schema: string;
  onSchemaTextChange: (text: string) => void;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function SchemaInput({
  onSchemaChange,
  schema,
  onSchemaTextChange,
  activeTab,
  onTabChange,
}: SchemaInputProps) {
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
      onSchemaTextChange(text);
      onTabChange('paste'); // Switch to paste tab to show the content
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
    onSchemaTextChange(event.target.value);
  };

  const processSchema = async () => {
    if (!schema) return;

    setIsProcessing(true);
    try {
      const parsedData = parseSchema(schema);
      setSchemaData(parsedData);
      onSchemaChange?.(parsedData);
    } catch (error) {
      console.error('Error processing schema:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const clearSchema = () => {
    onSchemaTextChange('');
    setSchemaData(null);
    onSchemaChange?.(null);
    onTabChange('upload'); // Reset to upload tab
  };

  return (
    <div className="space-y-4 flex flex-col h-full">
      <Tabs
        value={activeTab}
        onValueChange={onTabChange}
        className="w-full flex flex-col flex-1"
      >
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
        <TabsContent value="upload" className="flex-1">
          <div className="grid w-full max-w-sm items-center gap-1.5 h-full">
            <input
              type="file"
              accept=".rs"
              onChange={handleFileUpload}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </TabsContent>
        <TabsContent value="paste" className="flex-1">
          <Textarea
            ref={textareaRef}
            placeholder="Paste your schema.rs content here..."
            value={schema}
            onChange={handleTextChange}
            className="min-h-[200px] max-h-[600px] overflow-y-auto"
          />
        </TabsContent>
      </Tabs>

      <div className="flex gap-2">
        <Button
          onClick={processSchema}
          disabled={!schema || isProcessing}
          className="flex-1"
        >
          {isProcessing ? 'Processing...' : 'Generate ERD'}
        </Button>
        {schemaData && (
          <Button onClick={clearSchema} variant="outline">
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
