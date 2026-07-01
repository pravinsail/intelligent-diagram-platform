'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function HomePage() {
  const [prompt, setPrompt] = useState('');
  const [targetTool, setTargetTool] = useState<'BPMN' | 'DRAWIO'>('BPMN');
  const [mode, setMode] = useState<'strict' | 'creative'>('strict');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!prompt.trim()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/v1/runs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: 'default-project',
          targetTool,
          mode,
          promptXml: `<diagramPrompt version="1.0">
            <meta>
              <title>Generated Diagram</title>
            </meta>
            <creativity>
              <mode>${mode}</mode>
            </creativity>
            <standards>
              <targetTool>${targetTool}</targetTool>
            </standards>
            <userText format="plain">${prompt}</userText>
          </diagramPrompt>`,
        }),
      });

      const data = await response.json();
      setResult(data.runId);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Diagram Compiler Platform</h1>
        <p className="text-xl text-muted-foreground">
          Transform your text descriptions into professional diagrams
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create a Diagram</CardTitle>
          <CardDescription>
            Describe your process or workflow and we'll generate a professional diagram
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="prompt">Describe your diagram</Label>
            <Textarea
              id="prompt"
              placeholder="e.g., Start with user login, then validate credentials, if valid show dashboard, if invalid show error message, end process"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="target-tool">Target Format</Label>
              <Select value={targetTool} onValueChange={(value: 'BPMN' | 'DRAWIO') => setTargetTool(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BPMN">BPMN 2.0</SelectItem>
                  <SelectItem value="DRAWIO">Draw.io</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mode">Mode</Label>
              <Select value={mode} onValueChange={(value: 'strict' | 'creative') => setMode(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="strict">Strict (Standard)</SelectItem>
                  <SelectItem value="creative">Creative (Enhanced)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={handleSubmit} 
            disabled={!prompt.trim() || isSubmitting}
            className="w-full"
          >
            {isSubmitting ? 'Generating...' : 'Generate Diagram'}
          </Button>

          {result && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800">
                Diagram generated successfully! Run ID: {result}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>BPMN 2.0</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Generate standard BPMN 2.0 process diagrams with full compliance and validation.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Draw.io</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Create draw.io compatible diagrams with enhanced styling and layout options.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI-Powered</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Leverage advanced AI to understand context and generate accurate diagrams.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
