'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ScriptEditor } from '@/components/script-editor';
import { BottomNav } from '@/components/bottom-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { db, Script } from '@/lib/db';
import { PDFExporter } from '@/lib/pdf-export';
import { FileImporter } from '@/lib/file-import';
import { Download, Upload, Save, ArrowLeft, MoreVertical } from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function EditScriptPage() {
  const params = useParams();
  const router = useRouter();
  
  const [currentScript, setCurrentScript] = useState<Script | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScript = async () => {
      try {
        const id = Number(params.id);
        const script = await db.scripts.get(id);
        
        if (script) {
          setCurrentScript(script);
        } else {
          toast.error("script not found")
          router.push('/scripts');
        }
      } catch (error) {
        toast.error("failed to load script")
      } finally {
        setLoading(false);
      }
    };

    loadScript();
  }, [params.id, router, toast]);

  const handleSave = async () => {
    if (!currentScript) return;

    try {
      await db.scripts.update(currentScript.id!, {
        ...currentScript,
        updatedAt: new Date(),
      });
      
      toast.success("script saved successfully")
    } catch (error) {
      toast.error("failed to save script")
    }
  };

  const handleExport = async () => {
    if (!currentScript) return;

    try {
      await PDFExporter.exportToPDF(currentScript.title, currentScript.content);
     toast.success("Pdf exported successfully")
    } catch (error) {
     toast.error("failed to export pdf")
    }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !currentScript) return;

    try {
      const imported = await FileImporter.importFile(file);
      setCurrentScript({
        ...currentScript,
        content: imported.content,
        updatedAt: new Date(),
      });
      
      toast.success("file imported successfully")
    } catch (error) {
      toast.error("failed to import file")
    }
  };

  const handleDuplicate = async () => {
    if (!currentScript) return;

    try {
      const newId = await db.scripts.add({
        ...currentScript,
        id: undefined,
        title: `${currentScript.title} (Copy)`,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      
      toast.success("Script duplicated successfully")
      router.push(`/edit/${newId}`);
    } catch (error) {
      toast.error("failed to duplicate script")
    }
  };

  useEffect(() => {
    if (!currentScript) return;

    const autoSave = setInterval(() => {
      const autoSaveEnabled = localStorage.getItem('autoSave');
      if (autoSaveEnabled === 'true' || autoSaveEnabled === null) {
        handleSave();
      }
    }, 30000);

    return () => clearInterval(autoSave);
  }, [currentScript]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading script...</p>
        </div>
      </div>
    );
  }

  if (!currentScript) return null;

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b">
        <div className="container flex items-center justify-between h-16 px-4">
          <div className="flex items-center gap-2 flex-1">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => router.push('/scripts')}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            
            <Input
              value={currentScript.title}
              onChange={(e) => setCurrentScript({ ...currentScript, title: e.target.value })}
              className="max-w-xs border-none focus-visible:ring-0"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleSave}>
              <Save className="w-5 h-5" />
            </Button>
            
            <Button variant="ghost" size="icon" onClick={handleExport}>
              <Download className="w-5 h-5" />
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-4 h-4 mr-2" />
                    Import File
                    <input
                      id="file-upload"
                      type="file"
                      accept=".txt,.fountain,.html"
                      onChange={handleImport}
                      className="hidden"
                    />
                  </label>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDuplicate}>
                  Duplicate Script
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container mx-auto">
        <ScriptEditor
          content={currentScript.content}
          onChange={(content) => setCurrentScript({ ...currentScript, content })}
        />
      </main>

      <BottomNav />
    </div>
  );
}
