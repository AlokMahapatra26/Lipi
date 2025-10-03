export class ScreenplayFormatter {
  static parseContent(content: string): string {
    const lines = content.split('\n');
    let formattedHtml = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      if (!line) {
        formattedHtml += '<p class="action"><br></p>';
        continue;
      }
      
      if (this.isSceneHeading(line)) {
        formattedHtml += `<p class="scene-heading">${line}</p>`;
      } else if (this.isCharacter(line, lines[i + 1])) {
        formattedHtml += `<p class="character">${line}</p>`;
      } else if (this.isDialogue(lines, i)) {
        formattedHtml += `<p class="dialogue">${line}</p>`;
      } else if (this.isParenthetical(line)) {
        formattedHtml += `<p class="parenthetical">${line}</p>`;
      } else if (this.isTransition(line)) {
        formattedHtml += `<p class="transition">${line}</p>`;
      } else {
        formattedHtml += `<p class="action">${line}</p>`;
      }
    }

    return formattedHtml;
  }

  private static isSceneHeading(line: string): boolean {
    if (!line) return false;
    return /^(INT\.|EXT\.|INT\.\/EXT\.|I\/E\.|INT\s|EXT\s)/i.test(line);
  }

  private static isCharacter(line: string, nextLine?: string): boolean {
    if (!line || line.length === 0) return false;
    
    // Check if line is all uppercase and has letters
    const hasLetters = /[A-Z]/.test(line);
    const isAllCaps = line === line.toUpperCase();
    
    // Must have next line and it shouldn't be a scene heading
    const hasValidNextLine = nextLine !== undefined && 
                             nextLine.trim().length > 0 && 
                             !this.isSceneHeading(nextLine);
    
    return hasLetters && isAllCaps && hasValidNextLine;
  }

  private static isDialogue(lines: string[], index: number): boolean {
    if (index === 0 || index >= lines.length) return false;
    
    const prevLine = lines[index - 1]?.trim();
    if (!prevLine) return false;
    
    const currentLine = lines[index]?.trim();
    if (!currentLine) return false;
    
    // Check if previous line was a character name
    return this.isCharacter(prevLine, currentLine);
  }

  private static isParenthetical(line: string): boolean {
    if (!line) return false;
    return line.startsWith('(') && line.endsWith(')');
  }

  private static isTransition(line: string): boolean {
    if (!line) return false;
    return line.endsWith('TO:') || line.startsWith('>');
  }
}
