'use client';

import { Sidebar } from '@/components/sidebar';
import { BottomNav } from '@/components/bottom-nav';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { FileText, Plus, ArrowRight, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';

export default function Home() {
  const router = useRouter();
  const scripts = useLiveQuery(() => db.scripts.orderBy('updatedAt').reverse().limit(3).toArray());
  const totalScripts = useLiveQuery(() => db.scripts.count());

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 overflow-auto pb-20 md:pb-0 relative">
        <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl relative z-10">
          {/* Hero */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 mb-4">
              
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                <span className='text-red-500'>Lipi</span>
                <span className='underline decoration-red-500/30'>script</span>
              </h1>
              
            </div>
            <p className="text-lg text-muted-foreground mb-8">
              Professional screenplay writing, offline & distraction-free
            </p>
            <Button 
              size="lg" 
              onClick={() => router.push('/new')}
              className="rounded-full px-8  shadow-lg cursor-pointer"
            >
              <Plus className="w-5 h-5 mr-2" />
              New Script
            </Button>
          </div>

          {/* Recent Scripts */}
          {scripts && scripts.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  Recent Work
                </h2>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => router.push('/scripts')}
                  className="text-muted-foreground hover:text-red-500"
                >
                  View All {totalScripts && `(${totalScripts})`}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
              
              <div className="space-y-3">
                {scripts.map((script) => (
                  <Card 
                    key={script.id}
                    className="p-4 cursor-pointer hover:shadow-lg transition-all hover:border-red-500/50 hover:shadow-red-500/10 group"
                    onClick={() => router.push(`/edit/${script.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileText className="w-5 h-5 text-red-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium truncate group-hover:text-red-500 transition-colors">{script.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(script.updatedAt), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-red-500 transition-colors flex-shrink-0" />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-red-500/10 to-red-600/10 mb-4 border border-red-500/20">
                <FileText className="w-8 h-8 " />
              </div>
              <h3 className="text-lg font-medium mb-2">No scripts yet</h3>
              <p className="text-muted-foreground mb-6">
                Start your first screenplay
              </p>
              <Button 
                variant="outline" 
                onClick={() => router.push('/new')}
                className="border-red-500/20 hover:bg-red-500/10 hover:border-red-500"
              >
                Create Script
              </Button>
            </div>
          )}
        </div>

        {/* Decorative Red Blob Background */}
        <div className="fixed bottom-0 left-0 right-0 h-96 pointer-events-none overflow-hidden md:left-72">
          {/* Large blob bottom left */}
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-gradient-to-tr from-red-500/20 via-red-600/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
          
          {/* Medium blob bottom right */}
          <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-gradient-to-tl from-red-600/15 via-red-500/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          
          {/* Small blob center */}
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-gradient-to-t from-red-500/10 to-transparent rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          
          {/* Floating particles */}
          <div className="absolute bottom-32 left-1/4 w-2 h-2 bg-red-500/40 rounded-full animate-float"></div>
          <div className="absolute bottom-48 right-1/4 w-3 h-3 bg-red-500/30 rounded-full animate-float" style={{ animationDelay: '1.5s' }}></div>
          <div className="absolute bottom-40 left-1/3 w-2 h-2 bg-red-600/40 rounded-full animate-float" style={{ animationDelay: '0.5s' }}></div>
        </div>

        <BottomNav />
      </div>
    </div>
  );
}
