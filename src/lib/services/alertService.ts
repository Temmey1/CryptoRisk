import nodemailer from "nodemailer";
import { AlertSubscription } from "@/types";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendAlertEmail(
  to: string,
  subject: string,
  body: string
): Promise<boolean> {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn("[AlertService] Email not configured. Skipping send.");
    return false;
  }
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || "CryptoRisk Alerts <noreply@cryptorisk.app>",
      to,
      subject,
      html: body,
    });
    return true;
  } catch (err) {
    console.error("[AlertService] Email send failed:", err);
    return false;
  }
}

export function buildAlertEmailHtml(
  alertType: string,
  coinName: string,
  message: string,
  data: Record<string, string | number>
): string {
  const rows = Object.entries(data)
    .map(([k, v]) => `<tr><td style="padding:8px;color:#94a3b8">${k}</td><td style="padding:8px;color:#e2e8f0;font-weight:600">${v}</td></tr>`)
    .join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="background:#080C14;color:#e2e8f0;font-family:sans-serif;padding:32px;max-width:600px;margin:0 auto">
  <div style="border:1px solid #1A2438;border-radius:12px;padding:24px">
    <h1 style="color:#00E5FF;margin-top:0;font-size:18px">⚠️ CryptoRisk Alert</h1>
    <p style="color:#94a3b8;font-size:13px">Alert Type: <span style="color:#FFB547">${alertType.replace("_", " ").toUpperCase()}</span></p>
    <h2 style="color:#e2e8f0">${coinName}</h2>
    <p style="color:#cbd5e1">${message}</p>
    <table style="width:100%;border-collapse:collapse;background:#111927;border-radius:8px;margin:16px 0">
      ${rows}
    </table>
    <hr style="border-color:#1A2438;margin:24px 0">
    <p style="color:#475569;font-size:12px">
      ⚠️ <strong>Disclaimer:</strong> This is not financial advice. CryptoRisk provides data-driven analysis for informational purposes only. Always do your own research before investing.
    </p>
    <p style="color:#334155;font-size:11px">You received this because you subscribed to alerts on CryptoRisk. <a href="#" style="color:#00E5FF">Unsubscribe</a></p>
  </div>
</body>
</html>`;
}

export function validateAlertSubscription(data: Partial<AlertSubscription>): string | null {
  if (!data.email?.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) return "Invalid email address.";
  if (!data.alertType) return "Alert type is required.";
  const validTypes = ["volume_spike", "new_listing", "risk_change", "price_change"];
  if (!validTypes.includes(data.alertType)) return "Invalid alert type.";
  if (data.alertType === "price_change" && !data.coinId) return "Coin is required for price change alerts.";
  return null;
}
