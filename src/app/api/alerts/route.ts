import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { AlertSubscriptionModel } from "@/lib/db/models";
import { validateAlertSubscription } from "@/lib/services/alertService";
import { AlertSubscription } from "@/types";
import { z } from "zod";

const SubscribeSchema = z.object({
  email: z.string().email(),
  coinId: z.string().optional(),
  coinName: z.string().optional(),
  alertType: z.enum(["volume_spike", "new_listing", "risk_change", "price_change"]),
  threshold: z.number().min(0).max(10000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = SubscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    const validationError = validateAlertSubscription(parsed.data as Partial<AlertSubscription>);
    if (validationError) {
      return NextResponse.json({ success: false, error: validationError }, { status: 400 });
    }

    await connectDB();

    const existing = await AlertSubscriptionModel.findOne({
      email: parsed.data.email,
      coinId: parsed.data.coinId,
      alertType: parsed.data.alertType,
    });

    if (existing) {
      return NextResponse.json({ success: false, error: "You already have this alert configured." }, { status: 409 });
    }

    const subscription = await AlertSubscriptionModel.create({
      ...parsed.data,
      active: true,
      createdAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      data: { id: subscription._id, message: "Alert subscription created successfully." },
    }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create alert";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get("email");
    if (!email) return NextResponse.json({ success: false, error: "Email required" }, { status: 400 });

    await connectDB();
    const subs = await AlertSubscriptionModel.find({ email, active: true }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: subs });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to fetch alerts" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ success: false, error: "ID required" }, { status: 400 });

    await connectDB();
    await AlertSubscriptionModel.findByIdAndUpdate(id, { active: false });
    return NextResponse.json({ success: true, data: { message: "Alert removed." } });
  } catch (err) {
    return NextResponse.json({ success: false, error: "Failed to remove alert" }, { status: 500 });
  }
}
