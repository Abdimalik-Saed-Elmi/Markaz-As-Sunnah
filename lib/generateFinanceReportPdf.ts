import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { FinanceSummaryData } from "./getFinanceSummaryData";
import { format } from "date-fns";

declare module "jspdf" {
  interface jsPDF {
    lastAutoTable?: { finalY: number };
  }
}

/**
 * Generate finance report PDF buffer (server-side). Same data as Finance Report UI.
 */
export function generateFinanceReportPdf(data: FinanceSummaryData): Buffer {
  const doc = new jsPDF({ format: "a4", unit: "mm" });
  let y = 20;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Finance Report", 14, y);
  y += 10;

  const fromStr = data.dateRange.from ? format(new Date(data.dateRange.from), "yyyy-MM-dd") : "—";
  const toStr = data.dateRange.to ? format(new Date(data.dateRange.to), "yyyy-MM-dd") : "—";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Period: ${fromStr} to ${toStr}`, 14, y);
  y += 12;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text("Summary", 14, y);
  y += 8;

  const summaryRows = [
    ["Donations (money in)", `$${Number(data.totalDonations).toLocaleString()}`, `${data.donationCount} transaction(s)`],
    ["Expenses (money out)", `$${Number(data.totalExpenses).toLocaleString()}`, `${data.expenseCount} transaction(s)`],
    ["Balance", (data.balance >= 0 ? "" : "−") + `$${Math.abs(Number(data.balance)).toLocaleString()}`, data.balance >= 0 ? "Donations − Expenses" : "Debt"],
  ];
  autoTable(doc, {
    startY: y,
    head: [["Metric", "Amount", "Notes"]],
    body: summaryRows,
    theme: "grid",
    headStyles: { fillColor: [59, 130, 246] },
    margin: { left: 14 },
  });
  y = (doc as jsPDF).lastAutoTable?.finalY ?? y + 30;
  y += 10;

  if (Object.keys(data.breakdownExpensesByCategory).length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Expenses by category", 14, y);
    y += 8;
    const catRows = Object.entries(data.breakdownExpensesByCategory)
      .sort(([, a], [, b]) => b - a)
      .map(([cat, amount]) => [cat.replace(/_/g, " "), `$${Number(amount).toLocaleString()}`]);
    autoTable(doc, {
      startY: y,
      head: [["Category", "Amount"]],
      body: catRows,
      theme: "grid",
      headStyles: { fillColor: [239, 68, 68] },
      margin: { left: 14 },
    });
    y = (doc as jsPDF).lastAutoTable?.finalY ?? y + 20;
    y += 10;
  }

  if (data.breakdownByMonth.length > 0) {
    if (y > 240) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("By month (donations vs expenses)", 14, y);
    y += 8;
    const monthRows = data.breakdownByMonth.map((row) => [
      row.month,
      `$${Number(row.donations).toLocaleString()}`,
      `$${Number(row.expenses).toLocaleString()}`,
    ]);
    autoTable(doc, {
      startY: y,
      head: [["Month", "Donations", "Expenses"]],
      body: monthRows,
      theme: "grid",
      headStyles: { fillColor: [80, 80, 80] },
      margin: { left: 14 },
    });
    y = (doc as jsPDF).lastAutoTable?.finalY ?? y + 20;
    y += 10;
  }

  if (data.recentTransactions.length > 0) {
    if (y > 220) {
      doc.addPage();
      y = 20;
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Recent transactions (donations & expenses)", 14, y);
    y += 8;
    const txRows = data.recentTransactions.slice(0, 20).map((t) => [
      t.type === "donation" ? "Donation" : (t.title ?? "Expense"),
      format(new Date(t.date), "MMM d, yyyy"),
      (t.type === "donation" ? "+" : "−") + `$${Number(t.amount).toLocaleString()}`,
    ]);
    autoTable(doc, {
      startY: y,
      head: [["Description", "Date", "Amount"]],
      body: txRows,
      theme: "grid",
      headStyles: { fillColor: [80, 80, 80] },
      margin: { left: 14 },
    });
  }

  return Buffer.from(doc.output("arraybuffer"));
}
