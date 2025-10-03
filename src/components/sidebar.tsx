'use client';

import { FileText, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { db, Script } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';

export function Sidebar({ onSelectScript }: { onSelectScript: (script: Script) => void }) {
  const scripts = useLiveQuery(() => db.scripts.orderBy('updatedAt').reverse().toArray());

  const handleDelete = async (id: number) => {
    await db.scripts.delete(id);
  };

  return (
    <aside className="hidden md:flex md:w-64 border-r flex-col h-screen">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-lg">Scripts</h2>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {scripts?.map((script) => (
            <div
              key={script.id}
              className="flex items-center justify-between p-2 rounded-lg hover:bg-accent group cursor-pointer"
              onClick={() => onSelectScript(script)}
            >
              <div className="flex items-center gap-2 flex-1">
                <FileText className="w-4 h-4" />
                <span className="text-sm truncate">{script.title}</span>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  script.id && handleDelete(script.id);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </aside>
  );
}
