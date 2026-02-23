"use client";

import { useRef, useCallback } from "react";

/**
 * Hook to export a report section (via ref) to PDF using html2canvas + jsPDF.
 * Use the returned ref on the container div and call exportToPdf(filename) on button click.
 */
export function useExportReportToPdf() {
  const contentRef = useRef<HTMLDivElement>(null);

  const exportToPdf = useCallback(async (filename: string) => {
    const el = contentRef.current;
    if (!el) return;

    const [html2canvas, jsPDF] = await Promise.all([
      import("html2canvas").then((m) => m.default),
      import("jspdf").then((m) => m.default),
    ]);

    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4", true);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = pdfWidth / imgWidth;
    const scaledImgHeight = imgHeight * ratio;

    let heightLeft = scaledImgHeight;
    let position = 0;

    pdf.addImage(imgData, "PNG", 0, position, pdfWidth, scaledImgHeight);
    heightLeft -= pdfHeight;

    while (heightLeft > 0) {
      position = heightLeft - scaledImgHeight;
      pdf.addPage();
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, scaledImgHeight);
      heightLeft -= pdfHeight;
    }

    const safeName = filename.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_.-]/g, "");
    pdf.save(safeName.endsWith(".pdf") ? safeName : `${safeName}.pdf`);
  }, []);

  return { contentRef, exportToPdf };
}
