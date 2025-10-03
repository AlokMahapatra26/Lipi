'use client';

import { Editor } from '@tiptap/react';
import { Button } from '@/components/ui/button';
import { 
  Film, 
  MessageSquare, 
  User, 
  FileText, 
  Parentheses, 
  ArrowRight,
  Bold,
  Italic,
  Underline
} from 'lucide-react';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface FormattingToolbarProps {
  editor: Editor | null;
}

export function FormattingToolbar({ editor }: FormattingToolbarProps) {
  if (!editor) return null;

  const formats = [
    { name: 'Scene', icon: Film, class: 'scene-heading', shortcut: 'Ctrl+Shift+S' },
    { name: 'Action', icon: FileText, class: 'action', shortcut: 'Ctrl+Shift+A' },
    { name: 'Character', icon: User, class: 'character', shortcut: 'Ctrl+Shift+C' },
    { name: 'Dialogue', icon: MessageSquare, class: 'dialogue', shortcut: 'Ctrl+Shift+D' },
    { name: 'Parenthetical', icon: Parentheses, class: 'parenthetical', shortcut: 'Ctrl+Shift+P' },
    { name: 'Transition', icon: ArrowRight, class: 'transition', shortcut: 'Ctrl+Shift+T' },
  ];

  const applyFormat = (className: string) => {
    editor.commands.updateAttributes('paragraph', { class: className });
    editor.commands.focus();
  };

  const getCurrentFormat = () => {
    const { $from } = editor.state.selection;
    const node = $from.node();
    return node.attrs?.class || 'action';
  };

  const currentFormat = getCurrentFormat();

  return (
    <TooltipProvider>
      <div className="sticky top-16 z-30 bg-background/95 backdrop-blur-sm border-b">
        <div className="container flex items-center gap-1 h-12 px-4 overflow-x-auto">
          <div className="flex items-center gap-1 border-r pr-2 mr-2">
            {formats.map((format) => {
              const Icon = format.icon;
              const isActive = currentFormat === format.class;
              
              return (
                <Tooltip key={format.name}>
                  <TooltipTrigger asChild>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      size="sm"
                      onClick={() => applyFormat(format.class)}
                      className={cn(
                        "h-8 px-2",
                        isActive && "bg-primary text-primary-foreground"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{format.name} ({format.shortcut})</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={cn("h-8 px-2", editor.isActive('bold') && 'bg-accent')}
            >
              <Bold className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={cn("h-8 px-2", editor.isActive('italic') && 'bg-accent')}
            >
              <Italic className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className={cn("h-8 px-2", editor.isActive('underline') && 'bg-accent')}
            >
              <Underline className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
