'use client';

import { Sidebar } from '@/components/sidebar';
import { BottomNav } from '@/components/bottom-nav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { FileText, Plus, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';

export default function Home() {
  const router = useRouter();
  const scripts = useLiveQuery(() => db.scripts.orderBy('updatedAt').reverse().limit(3).toArray());
  const totalScripts = useLiveQuery(() => db.scripts.count());

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 overflow-auto pb-20 md:pb-0">
        <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
          {/* Hero */}
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-7xl font-bold mb-4 tracking-tight">
              Write Your Story
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Professional screenplay writing, offline & distraction-free
            </p>
            <Button 
              size="lg" 
              onClick={() => router.push('/new')}
              className="rounded-full px-8"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Script
            </Button>
          </div>

          {/* Recent Scripts */}
          {scripts && scripts.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  Recent Work
                </h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => router.push('/scripts')}
                  className="text-muted-foreground"
                >
                  View All {totalScripts && `(${totalScripts})`}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
              
              <div className="space-y-3">
                {scripts.map((script) => (
                  <Card 
                    key={script.id}
                    className="p-4 cursor-pointer hover:shadow-md transition-all hover:border-primary/50"
                    onClick={() => router.push(`/edit/${script.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate">{script.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(script.updatedAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">No scripts yet</h3>
              <p className="text-muted-foreground mb-6">
                Start your first screenplay
              </p>
              <Button 
                variant="outline" 
                onClick={() => router.push('/new')}
              >
                Create Script
              </Button>
            </div>
          )}
        </div>

        <BottomNav />
      </div>
    </div>
  );
}
