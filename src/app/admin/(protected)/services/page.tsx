import { requireAdmin } from "@/lib/auth/session";
import { listResource } from "@/lib/data/admin";
import { RESOURCES } from "@/config/admin-resources";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: RESOURCES.services.title };

export default async function Page() {
  await requireAdmin();
  const items = await listResource("services");
  return (
    <>
      <AdminPageHeader title={RESOURCES.services.title} description={RESOURCES.services.description} />
      <ResourceManager resource="services" items={items} />
    </>
  );
}
