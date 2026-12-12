import { AdminSidebar } from "@/components/admin/sidebar";

/** Shell only. Every page and action under it validates the session server-side. */
export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:flex">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
