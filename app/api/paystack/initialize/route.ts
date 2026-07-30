import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";
const AMOUNT_ZAR = 18999; // R189.99 in kobo

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || (session.user as any)?.role !== "PARENT") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const parentEmail = (session.user as any).email;
    const { childEmail, childName } = await req.json();

    if (!childEmail || !childName) {
      return Response.json({ error: "Child email and name required" }, { status: 400 });
    }

    const ref = `aitutor_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: parentEmail,
        amount: AMOUNT_ZAR,
        reference: ref,
        currency: "ZAR",
        metadata: {
          parentEmail,
          childEmail,
          childName,
          product: "aiTutor monthly subscription",
        },
        callback_url: process.env.NEXTAUTH_URL
          ? `${process.env.NEXTAUTH_URL}/parent/dashboard`
          : "http://localhost:3000/parent/dashboard",
      }),
    });

    const psData = await paystackRes.json();

    if (!psData.status) {
      return Response.json({ error: psData.message || "PayStack init failed" }, { status: 500 });
    }

    return Response.json({
      success: true,
      reference: ref,
      authorization_url: psData.data.authorization_url,
      access_code: psData.data.access_code,
    });
  } catch (error) {
    console.error("PayStack init error:", error);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}
