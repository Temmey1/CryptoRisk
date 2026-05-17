import mongoose, { Schema, Document } from "mongoose";

if (process.env.NODE_ENV !== "production") {
  delete mongoose.models.AlertSubscription;
  delete mongoose.models.WatchlistItem;
  delete mongoose.models.User;
  delete mongoose.models.RiskCache;
}

// ─── Alert Subscription ────────────────────────────────────────────────────────
export interface IAlertSubscription extends Document {
  email: string;
  coinId?: string;
  coinName?: string;
  alertType: "volume_spike" | "new_listing" | "risk_change" | "price_change";
  threshold?: number;
  active: boolean;
  lastTriggered?: Date;
  createdAt: Date;
}

const AlertSubscriptionSchema = new Schema<IAlertSubscription>({
  email: { type: String, required: true, trim: true, lowercase: true },
  coinId: { type: String, trim: true },
  coinName: { type: String, trim: true },
  alertType: {
    type: String,
    required: true,
    enum: ["volume_spike", "new_listing", "risk_change", "price_change"],
  },
  threshold: { type: Number },
  active: { type: Boolean, default: true },
  lastTriggered: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

AlertSubscriptionSchema.index({ email: 1, coinId: 1, alertType: 1 }, { unique: true, sparse: true });

// ─── Watchlist ─────────────────────────────────────────────────────────────────
export interface IWatchlistItem extends Document {
  sessionId?: string;
  userId?: string;
  userEmail?: string;
  coinId: string;
  coinName: string;
  symbol: string;
  image: string;
  notes?: string;
  addedAt: Date;
}

const WatchlistItemSchema = new Schema<IWatchlistItem>({
  sessionId: { type: String },
  userId: { type: String },
  userEmail: { type: String, trim: true, lowercase: true },
  coinId: { type: String, required: true },
  coinName: { type: String, required: true },
  symbol: { type: String, required: true },
  image: { type: String },
  notes: { type: String },
  addedAt: { type: Date, default: Date.now },
});

WatchlistItemSchema.index({ userId: 1, coinId: 1 }, { unique: true, sparse: true });
WatchlistItemSchema.index({ sessionId: 1, coinId: 1 }, { unique: true, sparse: true });

// ─── User ──────────────────────────────────────────────────────────────────────
export interface IUser extends Document {
  email: string;
  name?: string;
  passwordHash: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  name: { type: String, trim: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

// ─── Risk Score Cache ──────────────────────────────────────────────────────────
export interface IRiskCache extends Document {
  coinId: string;
  totalScore: number;
  riskLevel: string;
  factors: object[];
  tags: string[];
  summary: string;
  calculatedAt: Date;
}

const RiskCacheSchema = new Schema<IRiskCache>({
  coinId: { type: String, required: true, unique: true },
  totalScore: { type: Number, required: true },
  riskLevel: { type: String, required: true },
  factors: [{ type: Schema.Types.Mixed }],
  tags: [{ type: String }],
  summary: { type: String },
  calculatedAt: { type: Date, default: Date.now },
});

RiskCacheSchema.index({ calculatedAt: 1 }, { expireAfterSeconds: 3600 });

export const AlertSubscriptionModel =
  mongoose.models.AlertSubscription ||
  mongoose.model<IAlertSubscription>("AlertSubscription", AlertSubscriptionSchema);

export const WatchlistItemModel =
  mongoose.models.WatchlistItem ||
  mongoose.model<IWatchlistItem>("WatchlistItem", WatchlistItemSchema);

export const UserModel =
  mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema);

export const RiskCacheModel =
  mongoose.models.RiskCache ||
  mongoose.model<IRiskCache>("RiskCache", RiskCacheSchema);
