import { z } from "zod";
import { SERVICE_OPTIONS } from "@/config/site";

const phoneRe = /^[0-9+().\-\s]{7,25}$/;

/** Shared by the client form and the server action. */
export const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120, "Name is too long."),
  email: z.string().trim().max(254).email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(phoneRe, "Please enter a valid phone number.")
    .refine((v) => v.replace(/\D/g, "").length >= 7, "Please enter a valid phone number."),
  location: z.string().trim().min(2, "Please enter your property location or town.").max(160),
  service: z.enum(SERVICE_OPTIONS, { message: "Please choose a service." }),
  contactMethod: z.enum(["phone", "email", "either"], { message: "Please choose a contact method." }),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more about your project (at least 10 characters).")
    .max(4000, "Please keep your description under 4,000 characters."),
  consent: z.literal(true, { message: "Please agree to be contacted about your request." }),
  /** Honeypot: real users never see or fill this field. */
  website: z.string().max(0).optional().or(z.literal("")),
});

export type InquiryInput = z.input<typeof inquirySchema>;
export type InquiryValues = z.output<typeof inquirySchema>;

/** Map a service slug (from ?service=) to a dropdown option. Unknown values are ignored. */
export const SERVICE_SLUG_TO_OPTION: Record<string, (typeof SERVICE_OPTIONS)[number]> = {
  "log-home-construction": "Log Home Construction",
  "log-rot-repair": "Log Rot Repair",
  "log-home-maintenance": "Log Home Maintenance",
  "caulking-sealing": "Caulking & Sealing",
  "staining-finishing": "Staining & Finishing",
  "winter-snow-plowing": "Winter Snow Plowing",
};

export function serviceFromParam(param: string | null | undefined) {
  if (!param || param.length > 80 || !/^[a-z0-9-]+$/.test(param)) return undefined;
  return SERVICE_SLUG_TO_OPTION[param];
}
