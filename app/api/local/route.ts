import { NextRequest, NextResponse } from "next/server";

const WAAFI_URL = "https://api.waafipay.net/asm";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const phone = body.phone?.trim().replace(/\D/g, "") || "";
    const amount = Number(body.amount);

    if (!phone || phone.length < 9) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }
    if (!amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const accountNo = phone.startsWith("252") ? phone : "252" + phone.replace(/^252/, "");

    const paymentBody = {
      schemaVersion: "1.0",
      requestId: String(Date.now()),
      timestamp: Date.now(),
      channelName: "WEB",
      serviceName: "API_PURCHASE",
      serviceParams: {
        merchantUid: process.env.MERCHANT_U_ID,
        apiUserId: process.env.MERCHANT_API_USER_ID,
        apiKey: process.env.MERCHANT_API_KEY,
        paymentMethod: "mwallet_account",
        payerInfo: { accountNo },
        transactionInfo: {
          referenceId: "ref_" + Date.now(),
          invoiceId: "inv_" + Date.now(),
          amount,
          currency: "USD",
          description: "Donation – RIDWAN FOUNDATION",
        },
      },
    };

    const res = await fetch(WAAFI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(paymentBody),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        { error: data?.params?.description || data?.message || "Payment failed" },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Local payment error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment failed" },
      { status: 500 }
    );
  }
}