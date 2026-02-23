import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { processPaymentSchema } from "@/app/validationSchema/financialSchema";
import { generateReceiptNumber } from "@/lib/utils";
import { alwaysFeesDisabledResponse } from "@/lib/systemSettings";

export async function POST(request: NextRequest) {
  const res = alwaysFeesDisabledResponse();
  return NextResponse.json(res.json, { status: res.status });
  try {
    const body = await request.json();
    
    const validation = processPaymentSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid data", issues: validation.error?.issues ?? [] },
        { status: 400 }
      );
    }

    type PaymentBody = { feeId: string; amount: number; paymentMethod: "CASH" | "MOBILE_PAYMENT" | "BANK_TRANSFER" | "CHEQUE"; receiptNumber?: string; referenceId?: string; paidDate?: string | Date; createdById?: string };
    const data = validation.success ? (validation.data as PaymentBody) : undefined;
    if (!data) return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    const { feeId, amount, paymentMethod, receiptNumber, referenceId, paidDate, createdById } = data;
    
    // Find the fee record
    const fee = await prisma.fee.findUnique({
      where: { id: feeId },
      include: {
        student: true,
        Invoice: true,
      },
    });
    
    if (!fee) {
      return NextResponse.json(
        { error: "Fee record not found" },
        { status: 404 }
      );
    }

    if (fee.status === "PAID") {
      return NextResponse.json(
        { error: "Fee is already fully paid" },
        { status: 400 }
      );
    }

    // Calculate new status based on amount
    let newStatus: "PAID" | "PARTIAL" | "UNPAID";
    if (amount >= fee.amount) {
      newStatus = "PAID";
    } else if (amount > 0) {
      newStatus = "PARTIAL";
    } else {
      newStatus = "UNPAID";
    }
    
    // Generate a receipt number if not provided
    const finalReceiptNumber = receiptNumber || await generateReceiptNumber();
    
    // Update fee record with payment details
    const updatedFee = await prisma.fee.update({
      where: { id: feeId },
      data: {
        status: newStatus,
        paidDate: new Date(paidDate || new Date()),
        paymentMethod,
        receiptNumber: finalReceiptNumber,
        referenceId,
        updatedById: createdById,
      },
    });
    
    const invoiceId = fee.invoiceId;
    if (invoiceId != null && invoiceId !== '') {
      await updateInvoiceStatus(invoiceId);
    }
    
    // Create audit trail
    await prisma.auditTrail.create({
      data: {
        modelName: "Fee",
        recordId: feeId,
        action: "PAYMENT",
        changedBy: createdById || "system",
        changes: {
          amount,
          method: paymentMethod,
          receiptNumber: finalReceiptNumber,
          referenceId,
          status: newStatus,
        },
      },
    });
    
    return NextResponse.json({
      message: "Payment processed successfully",
      fee: updatedFee,
      receiptNumber: finalReceiptNumber,
    });
  } catch (error) {
    console.error("Error processing payment:", error);
    return NextResponse.json(
      { error: "Failed to process payment" },
      { status: 500 }
    );
  }
}

// Helper function to update invoice status based on its fees
async function updateInvoiceStatus(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      fees: true,
    },
  });
  
  if (!invoice) return;
  
  // Calculate total paid amount
  const totalPaid = invoice.fees
    .filter(fee => fee.status === "PAID")
    .reduce((sum, fee) => sum + fee.amount, 0);
    
  const partiallyPaid = invoice.fees
    .filter(fee => fee.status === "PARTIAL").length > 0;
  
  // Determine invoice status
  let invoiceStatus: "PAID" | "UNPAID" | "PARTIAL" | "OVERDUE" = "UNPAID";
  
  if (totalPaid >= invoice.totalAmount) {
    invoiceStatus = "PAID";
  } else if (totalPaid > 0 || partiallyPaid) {
    invoiceStatus = "PARTIAL";
  } else if (invoice.dueDate < new Date()) {
    invoiceStatus = "OVERDUE";
  }
  
  // Update invoice
  await prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      status: invoiceStatus,
      paidAmount: totalPaid,
    },
  });
}