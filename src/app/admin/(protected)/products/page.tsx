import { requireAdmin } from "@/lib/auth/session";
import { listResource } from "@/lib/data/admin";
import { RESOURCES } from "@/config/admin-resources";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: RESOURCES.products.title };

export default async function Page() {
  await requireAdmin();
  const items = await listResource("products");
  return (
    <>
      <AdminPageHeader title={RESOURCES.products.title} description={RESOURCES.products.description} />
      <ResourceManager resource="products" items={items} />
    </>
  );
}
