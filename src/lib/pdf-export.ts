import jsPDF from 'jspdf';

export class PDFExporter {
  static async exportToPDF(title: string, content: string): Promise<void> {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'in',
      format: 'letter',
    });

    const pageWidth = 8.5;
    const pageHeight = 11;
    const margin = 1;
    const lineHeight = 0.167;
    let currentY = margin;

    doc.setFont('courier');
    doc.setFontSize(12);

    const parser = new DOMParser();
    const htmlDoc = parser.parseFromString(content, 'text/html');
    const paragraphs = htmlDoc.querySelectorAll('p');

    paragraphs.forEach((p) => {
      const className = p.className;
      const text = p.textContent || '';

      if (currentY > pageHeight - margin) {
        doc.addPage();
        currentY = margin;
      }

      switch (className) {
        case 'scene-heading':
          doc.setFontSize(12);
          doc.text(text, margin, currentY);
          currentY += lineHeight * 2;
          break;
        case 'character':
          doc.text(text, 3.5, currentY);
          currentY += lineHeight;
          break;
        case 'dialogue':
          const dialogueLines = doc.splitTextToSize(text, 3.5);
          doc.text(dialogueLines, 2.5, currentY);
          currentY += dialogueLines.length * lineHeight;
          break;
        case 'parenthetical':
          doc.text(text, 3, currentY);
          currentY += lineHeight;
          break;
        case 'transition':
          doc.text(text, pageWidth - margin - 2, currentY);
          currentY += lineHeight * 2;
          break;
        default:
          const actionLines = doc.splitTextToSize(text, pageWidth - 2 * margin);
          doc.text(actionLines, margin, currentY);
          currentY += actionLines.length * lineHeight;
      }
    });

    doc.save(`${title}.pdf`);
  }
}
