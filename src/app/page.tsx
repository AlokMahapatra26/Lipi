'use client';

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/sidebar';
import { BottomNav } from '@/components/bottom-nav';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Moon, Sun, Download, Upload, Trash2, ArrowLeft } from 'lucide-react';
import { db } from '@/lib/db';
import { toast } from 'sonner';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [autoSave, setAutoSave] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('autoSave');
    if (saved !== null) {
      setAutoSave(JSON.parse(saved));
    }
  }, []);

  const handleAutoSaveToggle = (checked: boolean) => {
    setAutoSave(checked);
    localStorage.setItem('autoSave', JSON.stringify(checked));
    toast.success(checked ? "Auto save enable" : "Auto save disable")
  };

  const exportAllScripts = async () => {
    try {
      const scripts = await db.scripts.toArray();
      const dataStr = JSON.stringify(scripts, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `scripts-backup-${Date.now()}.json`;
      link.click();
      
     toast.success("script exported successfully")
    } catch (error) {
      toast.error("failed to export script")
    }
  };

  const importScripts = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const scripts = JSON.parse(text);
      await db.scripts.bulkAdd(scripts);
      
      toast.success("script imported successfully")
    } catch (error) {
     toast.error("failed to import script")
    }
  };

  const clearAllData = async () => {
    if (confirm('Are you sure you want to delete all scripts? This cannot be undone.')) {
      try {
        await db.scripts.clear();
        toast.success("all script deleted")
      } catch (error) {
        toast.error("failed to clear data ")
      }
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 overflow-auto pb-20 md:pb-0">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b">
          <div className="container flex items-center h-16 px-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => router.push('/scripts')}
              className="md:hidden mr-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold">Settings</h1>
          </div>
        </header>

        <main className="container mx-auto p-4 max-w-2xl">
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4">Appearance</h2>
              <div className="flex items-center justify-between">
                <Label htmlFor="theme-toggle" className="flex flex-col gap-1">
                  <span>Dark Mode</span>
                  <span className="font-normal text-sm text-muted-foreground">
                    Toggle dark mode theme
                  </span>
                </Label>
                <Button
                  id="theme-toggle"
                  variant="outline"
                  size="icon"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                >
                  {theme === 'dark' ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="text-lg font-semibold mb-4">Editor</h2>
              <div className="flex items-center justify-between">
                <Label htmlFor="auto-save" className="flex flex-col gap-1">
                  <span>Auto-save</span>
                  <span className="font-normal text-sm text-muted-foreground">
                    Automatically save changes every 30 seconds
                  </span>
                </Label>
                <Switch
                  id="auto-save"
                  checked={autoSave}
                  onCheckedChange={handleAutoSaveToggle}
                />
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="text-lg font-semibold mb-4">Data Management</h2>
              <div className="space-y-3">
                <Button variant="outline" className="w-full justify-start" onClick={exportAllScripts}>
                  <Download className="w-4 h-4 mr-2" />
                  Export All Scripts
                </Button>
                
                <Button variant="outline" className="w-full justify-start" asChild>
                  <label htmlFor="import-scripts">
                    <Upload className="w-4 h-4 mr-2" />
                    Import Scripts
                    <input
                      id="import-scripts"
                      type="file"
                      accept=".json"
                      onChange={importScripts}
                      className="hidden"
                    />
                  </label>
                </Button>
                
                <Button 
                  variant="destructive" 
                  className="w-full justify-start"
                  onClick={clearAllData}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All Data
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h2 className="text-lg font-semibold mb-2">About</h2>
              <p className="text-sm text-muted-foreground">
                ScriptWriter Pro v1.0.0
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Professional offline script writing tool
              </p>
            </div>
          </section>
        </main>

        <BottomNav />
      </div>
    </div>
  );
}
