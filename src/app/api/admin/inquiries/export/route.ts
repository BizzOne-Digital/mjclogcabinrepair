import { connectDB } from "@/lib/db/connect";
import { Inquiry } from "@/models";
import { inquiryQuery } from "@/lib/data/admin";
import { guardAdmin } from "@/lib/security/api";

/** Escapes CSV and neutralizes spreadsheet formula injection. */
function cell(v: unknown) {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const admin = await guardAdmin(req);
  if (admin instanceof Response) return admin;
  const sp = new URL(req.url).searchParams;
  await connectDB();
  const docs = await Inquiry.find(inquiryQuery({ q: sp.get("q") ?? undefined, status: sp.get("status") ?? undefined, service: sp.get("service") ?? undefined }))
    .sort({ createdAt: -1 })
    .limit(10000)
    .select("name email phone location service contactMethod message status notes createdAt")
    .lean();
  const header = ["Date", "Name", "Email", "Phone", "Location", "Service", "Preferred Contact", "Status", "Message", "Notes"];
  const rows = docs.map((d) => [d.createdAt, d.name, d.email, d.phone, d.location, d.service, d.contactMethod, d.status, d.message, d.notes].map(cell).join(","));
  const csv = "\uFEFF" + [header.map(cell).join(","), ...rows].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="quote-requests-${stamp}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
