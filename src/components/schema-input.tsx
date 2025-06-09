'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, FileText, File } from 'lucide-react';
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
  schemaData?: SchemaData | null;
}

export default function SchemaInput({
  onSchemaChange,
  schema,
  onSchemaTextChange,
  activeTab,
  onTabChange,
  schemaData,
}: SchemaInputProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (file: File) => {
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

  const handleFileInputChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      await handleFileUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);

    const files = event.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.name.endsWith('.rs')) {
        await handleFileUpload(file);
      } else {
        alert('Please upload a .rs file');
      }
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    onSchemaTextChange(event.target.value);
  };

  const processSchema = async () => {
    if (!schema) return;

    setIsProcessing(true);
    try {
      const parsedData = parseSchema(schema);
      onSchemaChange?.(parsedData);
    } catch (error) {
      console.error('Error processing schema:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const clearSchema = () => {
    onSchemaTextChange('');
    onSchemaChange?.(null);
    onTabChange('upload'); // Reset to upload tab
  };

  return (
    <div className="space-y-4 flex flex-col min-h-0 flex-1 max-h-[630px]">
      <Tabs
        value={activeTab}
        onValueChange={onTabChange}
        className="w-full flex flex-col flex-1 min-h-0"
      >
        <TabsList className="grid w-full grid-cols-2 flex-shrink-0">
          <TabsTrigger value="upload">
            <Upload className="w-4 h-4 mr-2" />
            Upload File
          </TabsTrigger>
          <TabsTrigger value="paste">
            <FileText className="w-4 h-4 mr-2" />
            Paste Schema
          </TabsTrigger>
        </TabsList>
        <TabsContent value="upload" className="flex-1 min-h-[300px]">
          <div
            className={`
              relative h-full min-h-[300px] border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer
              ${
                isDragging
                  ? 'border-primary bg-primary/5 scale-[1.02]'
                  : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
              }
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleUploadClick}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".rs"
              onChange={handleFileInputChange}
              className="hidden"
            />

            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
              <div
                className={`
                w-16 h-16 rounded-full mb-4 flex items-center justify-center transition-colors
                ${
                  isDragging
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }
              `}
              >
                <File className="w-8 h-8" />
              </div>

              <h3 className="font-semibold text-lg mb-2">
                {isDragging ? 'Drop your file here' : 'Upload schema.rs file'}
              </h3>

              <p className="text-muted-foreground mb-4 max-w-sm">
                {isDragging
                  ? 'Release to upload your schema file'
                  : 'Drag and drop your .rs file here, or click to browse'}
              </p>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Supported format:</span>
                <span className="px-2 py-1 bg-muted rounded font-mono">
                  .rs
                </span>
              </div>

              {/* Decorative dots */}
              <div className="absolute top-8 left-8 w-2 h-2 bg-muted-foreground/20 rounded-full"></div>
              <div className="absolute top-12 left-12 w-1 h-1 bg-muted-foreground/20 rounded-full"></div>
              <div className="absolute bottom-8 right-8 w-2 h-2 bg-muted-foreground/20 rounded-full"></div>
              <div className="absolute bottom-12 right-12 w-1 h-1 bg-muted-foreground/20 rounded-full"></div>
              <div className="absolute top-8 right-16 w-1 h-1 bg-muted-foreground/20 rounded-full"></div>
              <div className="absolute bottom-16 left-8 w-1 h-1 bg-muted-foreground/20 rounded-full"></div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="paste" className="flex-1 min-h-[300px]">
          <Textarea
            ref={textareaRef}
            placeholder="Paste your schema.rs content here..."
            value={schema}
            onChange={handleTextChange}
            className="h-full min-h-[300px] resize-none"
          />
        </TabsContent>
      </Tabs>

      <div className="flex gap-2 flex-shrink-0">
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
