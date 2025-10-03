import jsPDF from 'jspdf';

export class PDFExporter {
  static async exportToPDF(title: string, content: string): Promise<void> {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'in',
      format: 'letter',
    });

    const pageHeight = 11;
    const margin = 1.5;
    const lineHeight = 12 / 72; // 12pt converted to inches
    let currentY = 1;

    // Parse HTML
    const parser = new DOMParser();
    const htmlDoc = parser.parseFromString(content, 'text/html');
    const paragraphs = htmlDoc.querySelectorAll('p');

    // Title page
    doc.setFont("courier", "bold");
    doc.setFontSize(14);
    doc.text(title.toUpperCase(), 4.25, 5.5, { align: 'center' });
    
    if (paragraphs.length > 0) {
      doc.addPage();
      currentY = 1;
    }

    paragraphs.forEach((p) => {
      const className = p.className || 'action';
      const text = p.textContent?.trim() || '';
      
      if (!text) {
        currentY += lineHeight;
        return;
      }

      // Check for new page
      if (currentY > pageHeight - 1) {
        doc.addPage();
        currentY = 1;
      }

      let xPos = margin;
      let maxWidth = 6; // Default for action
      
      // Set font and position based on element type
      switch (className) {
        case 'scene-heading':
          doc.setFont("courier", "bold");
          doc.setFontSize(12);
          xPos = margin;
          maxWidth = 6;
          break;
          
        case 'character':
          doc.setFont("courier", "normal");
          doc.setFontSize(12);
          xPos = 3.7;
          maxWidth = 2;
          break;
          
        case 'dialogue':
          doc.setFont("courier", "normal");
          doc.setFontSize(12);
          xPos = 2.5;
          maxWidth = 3.5;
          break;
          
        case 'parenthetical':
          doc.setFont("courier", "italic");
          doc.setFontSize(12);
          xPos = 3.1;
          maxWidth = 2.4;
          break;
          
        case 'transition':
          doc.setFont("courier", "normal");
          doc.setFontSize(12);
          doc.text(text.toUpperCase(), 7.5, currentY, { align: 'right' });
          currentY += lineHeight * 2;
          return;
          
        default: // action
          doc.setFont("courier", "normal");
          doc.setFontSize(12);
          xPos = margin;
          maxWidth = 6;
      }

      // Split and render text
      const lines = doc.splitTextToSize(text, maxWidth);
      
      lines.forEach((line: string, index: number) => {
        if (currentY > pageHeight - 1) {
          doc.addPage();
          currentY = 1;
        }
        doc.text(line, xPos, currentY);
        currentY += lineHeight;
      });

      // Add extra spacing after scene headings and transitions
      if (className === 'scene-heading') {
        currentY += lineHeight;
      }
    });

    doc.save(`${title}.pdf`);
  }
}
