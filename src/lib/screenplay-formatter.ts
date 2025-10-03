export class ScreenplayFormatter {
  static parseContent(content: string): string {
    const lines = content.split('\n');
    let formattedHtml = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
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
    return /^(INT\.|EXT\.|INT\.\/EXT\.|I\/E\.)/.test(line) || line.startsWith('.');
  }

  private static isCharacter(line: string, nextLine?: string): boolean {
    return line === line.toUpperCase() && 
           line.length > 0 && 
           nextLine && 
           !this.isSceneHeading(nextLine);
  }

  private static isDialogue(lines: string[], index: number): boolean {
    if (index === 0) return false;
    const prevLine = lines[index - 1].trim();
    return this.isCharacter(prevLine, lines[index]);
  }

  private static isParenthetical(line: string): boolean {
    return line.startsWith('(') && line.endsWith(')');
  }

  private static isTransition(line: string): boolean {
    return line.endsWith('TO:') || line.startsWith('>');
  }
}
