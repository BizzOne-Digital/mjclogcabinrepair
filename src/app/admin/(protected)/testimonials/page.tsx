import { requireAdmin } from "@/lib/auth/session";
import { listResource } from "@/lib/data/admin";
import { RESOURCES } from "@/config/admin-resources";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: RESOURCES.testimonials.title };

export default async function Page() {
  await requireAdmin();
  const items = await listResource("testimonials");
  return (
    <>
      <AdminPageHeader title={RESOURCES.testimonials.title} description={RESOURCES.testimonials.description} />
      <ResourceManager resource="testimonials" items={items} />
    </>
  );
}
