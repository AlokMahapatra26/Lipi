'use client';

import { useState } from 'react';
import { FileText, Plus, Trash2, Search, X, Settings, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { db, Script } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface SidebarProps {
  currentScriptId?: number;
}

export function Sidebar({ currentScriptId }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const scripts = useLiveQuery(() => db.scripts.orderBy('updatedAt').reverse().toArray());
  const router = useRouter();

  const filteredScripts = scripts?.filter(script =>
    script.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    
    if (confirm('Are you sure you want to delete this script?')) {
      await db.scripts.delete(id);
      
      if (currentScriptId === id) {
        router.push('/scripts');
      }
    }
  };

  return (
    <aside className="hidden md:flex md:w-72 border-r flex-col h-screen sticky top-0 bg-background">
      {/* Header */}
      <div className="p-4 border-b space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">Lipi</h2>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => router.push('/')}
          >
            <Home className="w-5 h-5" />
          </Button>
        </div>
        
        <Button 
          className="w-full" 
          onClick={() => router.push('/new')}
        >
          <Plus className="w-4 h-4 mr-2" />
          New Script
        </Button>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-9 h-9"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7"
              onClick={() => setSearchQuery('')}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
      
      {/* Scripts List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {filteredScripts?.map((script) => (
            <div
              key={script.id}
              className={cn(
                "flex items-center justify-between p-3 rounded-lg hover:bg-accent group cursor-pointer transition-colors",
                currentScriptId === script.id && "bg-accent"
              )}
              onClick={() => router.push(`/edit/${script.id}`)}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <FileText className="w-4 h-4 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{script.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(script.updatedAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 h-8 w-8 flex-shrink-0"
                onClick={(e) => script.id && handleDelete(e, script.id)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
        
        {filteredScripts?.length === 0 && (
          <div className="text-center py-8 px-4">
            <FileText className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {searchQuery ? 'No scripts found' : 'No scripts yet'}
            </p>
          </div>
        )}
      </ScrollArea>

      {/* Footer with Settings */}
      <div className="p-4 border-t">
        <Button 
          variant="outline" 
          className="w-full justify-start"
          onClick={() => router.push('/settings')}
        >
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </Button>
      </div>
    </aside>
  );
}
