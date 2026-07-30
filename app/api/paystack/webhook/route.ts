import { NextRequest } from "next/server";
import crypto from "crypto";

// Webhook secret — set this in your PayStack dashboard under Settings > API Keys & Webhooks
const WEBHOOK_SECRET = process.env.PAYSTACK_WEBHOOK_SECRET || "";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";

    // Verify signature
    if (WEBHOOK_SECRET) {
      const hash = crypto.createHmac("sha512", WEBHOOK_SECRET).update(body).digest("hex");
      if (hash !== signature) {
        return Response.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const event = JSON.parse(body);

    // Only handle successful charge events
    if (event.event === "charge.success") {
      const { reference, amount, metadata, customer } = event.data;

      console.log(`✅ Payment confirmed: ${reference}`);
      console.log(`   Amount: R${(amount / 100).toFixed(2)}`);
      console.log(`   Customer: ${customer?.email}`);
      console.log(`   Child: ${metadata?.childEmail} (${metadata?.childName})`);

      // In production: activate child account in DB here
      // await activateChildAccount(metadata.childEmail);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
