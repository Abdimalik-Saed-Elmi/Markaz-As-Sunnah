import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Receipts {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  voyageId: string;
  amount: number;
  paidAmount: number;
  porterFee: number;
  remainingAmount: number;
  paymentMethod: string;
  status: string;
  invoice: {
    id: string;
    invoiceNumber: string;
    totalAmount: number;
  };
  voyage: {
    id: string;
    tripClass: string;
  };
  createdBy: string;
}

export const generatePaymentReceiptPDF = (receipt: Receipts): void => {
  // Create PDF document with slightly larger margins
  const doc = new jsPDF({ format: "a4", unit: "mm" }) as jsPDF & {
    lastAutoTable?: { finalY: number };
  };
  
  // Set document properties
  doc.setProperties({
    title: `Payment Receipt #${receipt.receiptNumber}`,
    subject: `Payment Receipt for Invoice #${receipt.invoice.invoiceNumber}`,
    creator: 'Hobyo Shipping & Logistics',
  });

  // Add subtle background pattern
  addBackgroundPattern(doc);
  
  // Load company logo
  const img = new Image();
  img.src = "/logo.jpeg";

  img.onload = function () {
    // Header section
    doc.addImage(img, "JPEG", 14, 15, 40, 20);
    
    // Add professional divider line
    doc.setDrawColor(0, 123, 255);
    doc.setLineWidth(0.5);
    doc.line(14, 40, 196, 40);

    // Receipt title with better styling
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(0, 62, 120);
    doc.text("PAYMENT RECEIPT", 196, 25, { align: "right" });
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(70, 70, 70);
    doc.text(`#${receipt.receiptNumber}`, 196, 32, { align: "right" });
    
    // Company details with better organization
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50);
    doc.text("Hobyo Shipping & Logistics", 14, 52);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("123 Mogadishu Talex", 14, 58);
    doc.text("Mogadishu, Somalia, 12345", 14, 64);
    doc.text("Phone: +123 456 7890", 14, 70);
    doc.text("Email: info@hobyologistics.com", 14, 76);
    
    // Date and receipt details section with better alignment
    const rightColX = 120;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(50, 50, 50);
    doc.text("RECEIPT DATE:", rightColX, 58);
    doc.text("INVOICE NUMBER:", rightColX, 64);
    doc.text("STATUS:", rightColX, 70);
    
    doc.setFont("helvetica", "normal");
    doc.text(formatDate(new Date()), rightColX + 35, 58);
    doc.text(receipt.invoice.invoiceNumber, rightColX + 35, 64);
    
    // Status with colored badge
    doc.setFillColor(...getStatusColor(receipt.status));
    doc.roundedRect(rightColX + 35, 67, 30, 6, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text(receipt.status.toUpperCase(), rightColX + 50, 71, { align: "center" });
    
    // Payment details section
    doc.setFontSize(12);
    doc.setTextColor(0, 62, 120);
    doc.setFont("helvetica", "bold");
    doc.text("PAYMENT DETAILS", 14, 95);
    
    // Add subtle line below the title
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(14, 97, 196, 97);
    
    autoTable(doc, {
      startY: 105,
      body: [
        ["Voyage", receipt.voyage.tripClass],
        ["Payment Method", receipt.paymentMethod],
        ["Invoiced By", receipt.createdBy]
      ],
      theme: "plain",
      styles: { fontSize: 10, cellPadding: 3 },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 60 },
        1: { cellWidth: 100 }
      },
    });

    // Payment breakdown section
    doc.setFontSize(12);
    doc.setTextColor(0, 62, 120);
    doc.setFont("helvetica", "bold");
    doc.text("PAYMENT BREAKDOWN", 14, 140);
    
    // Add subtle line below the title
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(14, 142, 196, 142);
    
    autoTable(doc, {
      startY: 150,
      head: [["Description", "Amount"]],
      body: [
        ["Required Invoice Amount", `$${receipt.invoice.totalAmount.toFixed(2)}`], 
        ["Porter Fee", `$${receipt.porterFee.toFixed(2)}`],
        ["Amount Paid", `$${receipt.paidAmount.toFixed(2)}`],
        ["Remaining Balance", `$${receipt.remainingAmount.toFixed(2)}`],
      ],
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: [50, 50, 50],
        fontStyle: 'bold',
        lineWidth: 0.1,
        lineColor: [200, 200, 200],
      },
      bodyStyles: {
        lineColor: [220, 220, 220],
      },
      columnStyles: {
        0: { cellWidth: 100 },
        1: { halign: 'right', fontStyle: 'bold' },
      },
      styles: {
        fontSize: 10,
        cellPadding: 4,
      },
      alternateRowStyles: {
        fillColor: [248, 248, 248],
      },
    });
    
    // Thank you note
    const noteY = (doc.lastAutoTable?.finalY || 200) + 15;
    doc.setFontSize(11);
    doc.setTextColor(0, 62, 120);
    doc.setFont("helvetica", "bold");
    doc.text("THANK YOU FOR YOUR BUSINESS", 14, noteY);
    
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.3);
    doc.line(14, noteY + 2, 196, noteY + 2);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    doc.text("Thank you for your payment. If you have any questions concerning this receipt,", 14, noteY + 10);
    doc.text("please contact our customer service at +123 456 7890 or info@hobyologistics.com", 14, noteY + 16);
    
    // Official stamps section
    const stampY = noteY + 30;
    
    // Authorized signature
    doc.setLineWidth(0.2);
    doc.line(30, stampY + 15, 80, stampY + 15);
    doc.setFontSize(10);
    doc.text("Authorized Signature", 40, stampY + 20);
    
    // Company stamp placeholder
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.roundedRect(130, stampY - 5, 50, 30, 3, 3, "S");
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text("COMPANY STAMP", 155, stampY + 10, { align: "center" });
    
    // Footer with subtle design
    const pageHeight = doc.internal.pageSize.height;
    doc.setDrawColor(0, 123, 255);
    doc.setLineWidth(0.5);
    doc.line(14, pageHeight - 25, 196, pageHeight - 25);
    
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(
      "This is an official payment receipt from Hobyo Shipping & Logistics. Please keep this document for your records.",
      105, pageHeight - 18, { align: "center" }
    );
    doc.text(
      `Receipt generated on ${new Date().toLocaleString()}.`,
      105, pageHeight - 13, { align: "center" }
    );
    doc.text(`Page 1 of 1`, 196, pageHeight - 8, { align: "right" });
    
    // Save the PDF
    doc.save(`Payment_Receipt_${receipt.receiptNumber}.pdf`);
  };
};

// Helper functions
function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  });
}

function getStatusColor(status: string): [number, number, number] {
  const statusMap: {[key: string]: [number, number, number]} = {
    'paid': [46, 175, 109],
    'unpaid': [235, 87, 87],
    'partial': [255, 159, 67],
    'pending': [58, 130, 246],
    'draft': [156, 163, 175]
  };
  
  const normalizedStatus = status.toLowerCase().replace(/[_\s]/g, '');
  return statusMap[normalizedStatus] || [100, 100, 100];
}

function addBackgroundPattern(doc: jsPDF): void {
  // Add subtle background watermark/pattern
  doc.setFillColor(250, 250, 252);
  doc.rect(0, 0, 210, 297, "F");
  
  doc.setFillColor(248, 249, 250);
  
  // Create subtle diagonal pattern
  for (let i = 0; i < 15; i++) {
    for (let j = 0; j < 20; j++) {
      doc.circle(i * 20 - 10, j * 20 - 10, 0.5, "F");
    }
  }
  
  // Add very faded watermark text
  doc.setTextColor(248, 248, 248);
  doc.setFontSize(70);
  doc.setFont("helvetica", "bold");
  doc.text("OFFICIAL RECEIPT", 105, 160, { align: "center", angle: 45 });
}
