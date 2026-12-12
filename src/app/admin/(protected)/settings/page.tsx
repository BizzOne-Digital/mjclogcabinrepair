import { requireAdmin } from "@/lib/auth/session";
import { getSettingsRaw } from "@/lib/data/admin";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSettingsRaw();
  return (
    <>
      <AdminPageHeader title="Site Settings" description="Business details, logo, contact information, and social links." />
      <SettingsForm initial={settings} />
    </>
  );
}
