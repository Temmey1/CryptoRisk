import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { WatchlistItemModel } from "@/lib/db/models";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

async function getAuthedUser(): Promise<{ userId: string; userEmail?: string | null } | null> {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) return null;
  return { userId, userEmail: session?.user?.email };
}

const AddSchema = z.object({
  coinId: z.string().min(1),
  coinName: z.string().min(1),
  symbol: z.string().min(1),
  image: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export async function GET(req: NextRequest) {
  const owner = await getAuthedUser();
  if (!owner) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    await connectDB();

    const query = { userId: owner.userId };
    const items = await WatchlistItemModel.find(query).sort({ addedAt: -1 });
    const res = NextResponse.json({ success: true, data: items });
    return res;
  } catch (err) {
    console.error("[API /watchlist GET]", err);
    const msg = err instanceof Error ? err.message : "Failed to fetch watchlist";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const owner = await getAuthedUser();
  if (!owner) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const parsed = AddSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    await connectDB();

    try {
      const baseDoc = {
        ...parsed.data,
        addedAt: new Date(),
        userId: owner.userId,
        userEmail: owner.userEmail ?? undefined,
      };

      const item = await WatchlistItemModel.create(baseDoc);
      const res = NextResponse.json({ success: true, data: item }, { status: 201 });
      return res;
    } catch (innerErr) {
      const mongoCode = (innerErr as { code?: number } | null)?.code;
      if (mongoCode === 11000) {
        const existing = await WatchlistItemModel.findOne({ userId: owner.userId, coinId: parsed.data.coinId });
        return NextResponse.json({ success: true, data: existing }, { status: 200 });
      }
      throw innerErr;
    }
  } catch (err) {
    console.error("[API /watchlist POST]", err);
    const msg = err instanceof Error ? err.message : "Failed to add to watchlist";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const owner = await getAuthedUser();
  if (!owner) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const coinId = req.nextUrl.searchParams.get("coinId");
  if (!coinId) {
    return NextResponse.json({ success: false, error: "coinId required" }, { status: 400 });
  }

  try {
    await connectDB();
    await WatchlistItemModel.deleteOne({ userId: owner.userId, coinId });
    const res = NextResponse.json({ success: true, data: { message: "Removed from watchlist" } });
    return res;
  } catch (err) {
    console.error("[API /watchlist DELETE]", err);
    const msg = err instanceof Error ? err.message : "Failed to remove";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
