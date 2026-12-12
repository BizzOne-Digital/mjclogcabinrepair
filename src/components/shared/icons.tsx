import {
  Brush,
  ClipboardCheck,
  Droplets,
  Hammer,
  Home,
  Snowflake,
  Trees,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ServiceIconKey } from "@/config/site";

export const SERVICE_ICONS: Record<ServiceIconKey, LucideIcon> = {
  home: Home,
  hammer: Hammer,
  clipboard: ClipboardCheck,
  droplets: Droplets,
  brush: Brush,
  snowflake: Snowflake,
  wrench: Wrench,
  trees: Trees,
};

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SERVICE_ICONS[name as ServiceIconKey] ?? Home;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.75} />;
}
