import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import Paragraph from '@tiptap/extension-paragraph';

// Extend Paragraph to support custom classes
export const CustomParagraph = Paragraph.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      class: {
        default: 'action',
        parseHTML: element => element.getAttribute('class') || 'action',
        renderHTML: attributes => {
          if (!attributes.class) {
            return {};
          }
          return {
            class: attributes.class,
          };
        },
      },
    };
  },
});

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
      // Scene Heading: Ctrl+Shift+S
      'Mod-Shift-s': () => {
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'scene-heading' 
        });
        return true;
      },
      
      // Action: Ctrl+Shift+A
      'Mod-Shift-a': () => {
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'action' 
        });
        return true;
      },
      
      // Character: Ctrl+Shift+C
      'Mod-Shift-c': () => {
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'character' 
        });
        return true;
      },
      
      // Dialogue: Ctrl+Shift+D
      'Mod-Shift-d': () => {
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'dialogue' 
        });
        return true;
      },
      
      // Parenthetical: Ctrl+Shift+P
      'Mod-Shift-p': () => {
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'parenthetical' 
        });
        return true;
      },
      
      // Transition: Ctrl+Shift+T
      'Mod-Shift-t': () => {
        this.editor.commands.updateAttributes('paragraph', { 
          class: 'transition' 
        });
        return true;
      },
      
      // Enter key - maintain format or switch to dialogue
      'Enter': () => {
        const { state } = this.editor;
        const { $from } = state.selection;
        const node = $from.node();
        
        if (node.type.name === 'paragraph') {
          const currentClass = node.attrs.class || 'action';
          
          // After character name, switch to dialogue
          if (currentClass === 'character') {
            setTimeout(() => {
              this.editor.commands.updateAttributes('paragraph', { 
                class: 'dialogue' 
              });
            }, 0);
          }
          // After dialogue, stay in dialogue
          else if (currentClass === 'dialogue') {
            setTimeout(() => {
              this.editor.commands.updateAttributes('paragraph', { 
                class: 'dialogue' 
              });
            }, 0);
          }
          // Default to action for other cases
          else {
            setTimeout(() => {
              this.editor.commands.updateAttributes('paragraph', { 
                class: 'action' 
              });
            }, 0);
          }
        }
        return false; // Allow default Enter behavior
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
            if (node.type.name === 'paragraph' && node.textContent) {
              const text = node.textContent.trim();
              const currentClass = node.attrs.class;
              
              // Auto-detect scene headings
              if (/^(INT\.|EXT\.|INT\.\/EXT\.|I\/E\.|INT\s|EXT\s)/i.test(text)) {
                if (currentClass !== 'scene-heading') {
                  tr.setNodeMarkup(pos, undefined, { 
                    ...node.attrs, 
                    class: 'scene-heading' 
                  });
                  modified = true;
                }
              }
              
              // Auto-detect transitions
              else if (text.endsWith('TO:') || text.startsWith('>')) {
                if (currentClass !== 'transition') {
                  tr.setNodeMarkup(pos, undefined, { 
                    ...node.attrs, 
                    class: 'transition' 
                  });
                  modified = true;
                }
              }
              
              // Auto-detect all caps character names (only if short enough)
              else if (text === text.toUpperCase() && 
                       text.length > 0 && 
                       text.length < 40 &&
                       /[A-Z]/.test(text) &&
                       currentClass === 'action') {
                tr.setNodeMarkup(pos, undefined, { 
                  ...node.attrs, 
                  class: 'character' 
                });
                modified = true;
              }
            }
          });

          return modified ? tr : null;
        },
      }),
    ];
  },
});
