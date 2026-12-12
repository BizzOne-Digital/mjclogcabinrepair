import { requireAdmin } from "@/lib/auth/session";
import { listResource } from "@/lib/data/admin";
import { RESOURCES } from "@/config/admin-resources";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: RESOURCES.faqs.title };

export default async function Page() {
  await requireAdmin();
  const items = await listResource("faqs");
  return (
    <>
      <AdminPageHeader title={RESOURCES.faqs.title} description={RESOURCES.faqs.description} />
      <ResourceManager resource="faqs" items={items} />
    </>
  );
}
