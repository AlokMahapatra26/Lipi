'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ScriptEditor } from '@/components/script-editor';
import { BottomNav } from '@/components/bottom-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { db, Script } from '@/lib/db';
import { PDFExporter } from '@/lib/pdf-export';
import { Download, Save, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function NewScriptPage() {
  const router = useRouter();
 
  const [currentScript, setCurrentScript] = useState<Script>({
    title: 'Untitled Script',
    content: '',
    format: 'screenplay',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const handleSave = async () => {
    try {
      if (currentScript.id) {
        await db.scripts.update(currentScript.id, {
          ...currentScript,
          updatedAt: new Date(),
        });
      } else {
        const id = await db.scripts.add({
          ...currentScript,
          updatedAt: new Date(),
        });
        setCurrentScript({ ...currentScript, id: id as number });
      }
      
      toast.success("script saved successfully")
    } catch (error) {
      toast.error("failed to save script")
    }
  };

  const handleExport = async () => {
    try {
      await PDFExporter.exportToPDF(currentScript.title, currentScript.content);
     toast.success("pdf exported successfully")
    } catch (error) {
      toast.error("failed to export pdf")
    }
  };

  useEffect(() => {
    const autoSave = setInterval(() => {
      const autoSaveEnabled = localStorage.getItem('autoSave');
      if ((autoSaveEnabled === 'true' || autoSaveEnabled === null) && currentScript.content) {
        handleSave();
      }
    }, 30000);

    return () => clearInterval(autoSave);
  }, [currentScript]);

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
              placeholder="Script title..."
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={handleSave}>
              <Save className="w-5 h-5" />
            </Button>
            
            <Button variant="ghost" size="icon" onClick={handleExport}>
              <Download className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto">
        <ScriptEditor
          content={currentScript.content}
          onChange={(content) => setCurrentScript({ ...currentScript, content })}
          placeholder="Start writing your new script... (Use Ctrl+Shift+S for Scene Heading)"
        />
      </main>

      <BottomNav />
    </div>
  );
}
