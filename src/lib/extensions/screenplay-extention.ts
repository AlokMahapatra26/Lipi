import { Extension } from '@tiptap/core';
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
});
