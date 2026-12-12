import { requireAdmin } from "@/lib/auth/session";
import { listResource } from "@/lib/data/admin";
import { RESOURCES } from "@/config/admin-resources";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: RESOURCES.gallery.title };

export default async function Page() {
  await requireAdmin();
  const items = await listResource("gallery");
  return (
    <>
      <AdminPageHeader title={RESOURCES.gallery.title} description={RESOURCES.gallery.description} />
      <ResourceManager resource="gallery" items={items} />
    </>
  );
}
