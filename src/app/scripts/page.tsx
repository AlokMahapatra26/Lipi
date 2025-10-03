'use client';

import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, Script } from '@/lib/db';
import { Sidebar } from '@/components/sidebar';
import { BottomNav } from '@/components/bottom-nav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FileText, MoreVertical, Trash2, Download, Search, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PDFExporter } from '@/lib/pdf-export';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

export default function ScriptsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const scripts = useLiveQuery(() => db.scripts.orderBy('updatedAt').reverse().toArray());
  const router = useRouter();

  const filteredScripts = scripts?.filter(script =>
    script.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this script?')) {
      try {
        await db.scripts.delete(id);
        toast.success("script deleted successfully")
      } catch (error) {
        toast.error("failed to delete script")
      }
    }
  };

  const handleExport = async (script: Script) => {
    try {
      await PDFExporter.exportToPDF(script.title, script.content);
      toast.success("pdf exported successfully")
    } catch (error) {
      toast.error("failed to export pdf")
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 overflow-auto pb-20 md:pb-0">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b">
          <div className="flex items-center justify-between h-16 px-4 max-w-7xl mx-auto w-full">
            <h1 className="text-2xl font-bold">My Scripts</h1>
            <Button onClick={() => router.push('/new')}>
              <Plus className="w-4 h-4 mr-2" />
              New Script
            </Button>
          </div>
        </header>

        <main className="w-full max-w-7xl mx-auto p-4">
          <div className="mb-6 md:hidden">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search scripts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredScripts?.map((script) => (
              <Card 
                key={script.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <FileText className="w-5 h-5 mt-1 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate mb-1">{script.title}</CardTitle>
                        <CardDescription className="truncate">
                          Updated {formatDistanceToNow(new Date(script.updatedAt), { addSuffix: true })}
                        </CardDescription>
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => router.push(`/edit/${script.id}`)}>
                          Open
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={(e) => {
                          e.stopPropagation();
                          handleExport(script);
                        }}>
                          <Download className="w-4 h-4 mr-2" />
                          Export PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={(e) => {
                            e.stopPropagation();
                            script.id && handleDelete(script.id);
                          }}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent onClick={() => router.push(`/edit/${script.id}`)}>
                  <div className="text-sm text-muted-foreground line-clamp-3 break-words">
                    {script.content.replace(/<[^>]*>/g, '').substring(0, 150) || 'No content yet'}...
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredScripts?.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No scripts found</h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery ? 'Try a different search term' : 'Create your first script to get started'}
              </p>
              <Button onClick={() => router.push('/new')}>
                <Plus className="w-4 h-4 mr-2" />
                New Script
              </Button>
            </div>
          )}
        </main>

        <BottomNav />
      </div>
    </div>
  );
}
