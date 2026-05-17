import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db/mongoose";
import { UserModel } from "@/lib/db/models";

const CreateUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).optional(),
  password: z.string().min(6),
  confirmPassword: z.string().min(6).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    if (typeof parsed.data.confirmPassword === "string" && parsed.data.confirmPassword !== parsed.data.password) {
      return NextResponse.json({ success: false, error: "Passwords do not match" }, { status: 400 });
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase().trim();

    const existing = await UserModel.findOne({ email });
    if (existing) {
      return NextResponse.json({ success: false, error: "User already exists" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await UserModel.create({
      email,
      name: parsed.data.name,
      passwordHash,
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, data: { id: String(user._id), email: user.email } }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to create user";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
