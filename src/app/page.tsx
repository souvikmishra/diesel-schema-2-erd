import SchemaInput from '@/components/schema-input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function Home() {
  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Schema Input</CardTitle>
        <CardDescription>
          Upload your schema.rs file or paste its contents below
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SchemaInput />
      </CardContent>
    </Card>
  );
}
