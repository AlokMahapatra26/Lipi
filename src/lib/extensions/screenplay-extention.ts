import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';

export interface ScreenplayOptions {
  types: string[];
}

export const ScreenplayExtension = Extension.create<ScreenplayOptions>({
  name: 'screenplay',

  addOptions() {
    return {
      types: ['paragraph'],
    };
  },

  addKeyboardShortcuts() {
    return {
      // Scene Heading: Alt/Option + S
      'Mod-Shift-s': () => {
        this.editor.commands.setParagraph();
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'scene-heading' 
        });
        return true;
      },
      
      // Action: Alt/Option + A
      'Mod-Shift-a': () => {
        this.editor.commands.setParagraph();
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'action' 
        });
        return true;
      },
      
      // Character: Alt/Option + C
      'Mod-Shift-c': () => {
        this.editor.commands.setParagraph();
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'character' 
        });
        return true;
      },
      
      // Dialogue: Alt/Option + D
      'Mod-Shift-d': () => {
        this.editor.commands.setParagraph();
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'dialogue' 
        });
        return true;
      },
      
      // Parenthetical: Alt/Option + P
      'Mod-Shift-p': () => {
        this.editor.commands.setParagraph();
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'parenthetical' 
        });
        return true;
      },
      
      // Transition: Alt/Option + T
      'Mod-Shift-t': () => {
        this.editor.commands.setParagraph();
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'transition' 
        });
        return true;
      },
      
      // Tab to cycle through formats
      'Tab': () => {
        const { state } = this.editor;
        const { $from } = state.selection;
        const node = $from.node();
        
        if (node.type.name === 'paragraph') {
          const currentClass = node.attrs.class || 'action';
          const formats = ['action', 'scene-heading', 'character', 'dialogue', 'parenthetical', 'transition'];
          const currentIndex = formats.indexOf(currentClass);
          const nextClass = formats[(currentIndex + 1) % formats.length];
          
          this.editor.commands.updateAttributes('paragraph', { 
            class: nextClass 
          });
          return true;
        }
        return false;
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('screenplayAutoFormat'),
        appendTransaction: (transactions, oldState, newState) => {
          const tr = newState.tr;
          let modified = false;

          newState.doc.descendants((node, pos) => {
            if (node.type.name === 'paragraph') {
              const text = node.textContent.trim();
              
              // Auto-detect scene headings
              if (/^(INT\.|EXT\.|INT\.\/EXT\.|I\/E\.)/.test(text)) {
                if (node.attrs.class !== 'scene-heading') {
                  tr.setNodeMarkup(pos, undefined, { 
                    ...node.attrs, 
                    class: 'scene-heading' 
                  });
                  modified = true;
                }
              }
              
              // Auto-detect transitions
              if (text.endsWith('TO:') || text.startsWith('>')) {
                if (node.attrs.class !== 'transition') {
                  tr.setNodeMarkup(pos, undefined, { 
                    ...node.attrs, 
                    class: 'transition' 
                  });
                  modified = true;
                }
              }
            }
          });

          return modified ? tr : null;
        },
      }),
    ];
  },
});
