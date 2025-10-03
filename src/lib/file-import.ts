export class FileImporter {
  static async importFile(file: File): Promise<{ title: string; content: string }> {
    const fileType = file.name.split('.').pop()?.toLowerCase();

    switch (fileType) {
      case 'txt':
      case 'fountain':
        return this.importPlainText(file);
      case 'html':
        return this.importHTML(file);
      default:
        throw new Error('Unsupported file format');
    }
  }

  private static async importPlainText(file: File): Promise<{ title: string; content: string }> {
    const text = await file.text();
    return {
      title: file.name.replace(/\.[^/.]+$/, ''),
      content: text,
    };
  }

  private static async importHTML(file: File): Promise<{ title: string; content: string }> {
    const html = await file.text();
    return {
      title: file.name.replace(/\.[^/.]+$/, ''),
      content: html,
    };
  }
}
