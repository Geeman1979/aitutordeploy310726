import { NextRequest } from "next/server";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";

export async function GET(req: NextRequest) {
  try {
    const reference = req.nextUrl.searchParams.get("reference");
    if (!reference) return Response.json({ error: "Missing reference" }, { status: 400 });

    const res = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
    });

    const data = await res.json();

    if (!data.status || data.data.status !== "success") {
      return Response.json({ verified: false, message: data.message || "Payment not confirmed" }, { status: 402 });
    }

    return Response.json({
      verified: true,
      amount: data.data.amount / 100,
      currency: data.data.currency,
      paidAt: data.data.paid_at,
      childEmail: data.data.metadata?.childEmail,
      childName: data.data.metadata?.childName,
    });
  } catch {
    return Response.json({ error: "Verification failed" }, { status: 500 });
  }
}
