"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { SERVICE_OPTIONS } from "@/config/site";
import { inquirySchema, serviceFromParam, type InquiryInput, type InquiryValues } from "@/lib/validations/inquiry";
import { submitInquiry } from "@/actions/inquiry";
import { cn } from "@/lib/utils";

function Field({ id, label, error, children, className }: { id: string; label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">
        {label} <span className="text-hemi-text" aria-hidden="true">*</span>
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-[#b3261e]">
          {error}
        </p>
      )}
    </div>
  );
}

export function QuoteForm() {
  const params = useSearchParams();
  const preselected = serviceFromParam(params.get("service"));
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<InquiryInput, unknown, InquiryValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: { contactMethod: "either", service: preselected, website: "" },
  });

  useEffect(() => {
    if (preselected) setValue("service", preselected);
  }, [preselected, setValue]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const onSubmit = async (values: InquiryValues) => {
    setServerError("");
    const res = await submitInquiry(values);
    if (res.ok) {
      setStatus("success");
      reset({ contactMethod: "either", website: "" });
      return;
    }
    setStatus("error");
    setServerError(res.error);
    if (res.fieldErrors) {
      for (const [k, msg] of Object.entries(res.fieldErrors)) setError(k as keyof InquiryInput, { message: msg });
    }
  };

  const a = (name: keyof InquiryInput) => ({
    id: `f-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `f-${name}-error` : undefined,
  });

  if (status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-[10px] border border-green-700/20 bg-green-50 p-10 text-center outline-none">
        <CheckCircle2 className="mx-auto h-14 w-14 text-green-700" strokeWidth={1.5} aria-hidden="true" />
        <h3 className="mt-5 text-2xl font-bold">Thank you. Your request has been received.</h3>
        <p className="mt-3 text-ink/75">I&apos;ll review your project details and get back to you soon using your preferred contact method.</p>
        <button type="button" onClick={() => setStatus("idle")} className="btn btn-outline-dark mt-8">
          Send Another Request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-describedby="form-note" className="grid gap-5 sm:grid-cols-2">
      <Field id="f-name" label="Full Name" error={errors.name?.message}>
        <input {...register("name")} {...a("name")} autoComplete="name" className="field" />
      </Field>
      <Field id="f-email" label="Email Address" error={errors.email?.message}>
        <input {...register("email")} {...a("email")} type="email" autoComplete="email" inputMode="email" className="field" />
      </Field>
      <Field id="f-phone" label="Phone Number" error={errors.phone?.message}>
        <input {...register("phone")} {...a("phone")} type="tel" autoComplete="tel" inputMode="tel" className="field" />
      </Field>
      <Field id="f-location" label="Property Location / Town" error={errors.location?.message}>
        <input {...register("location")} {...a("location")} autoComplete="address-level2" className="field" />
      </Field>
      <Field id="f-service" label="Service Required" error={errors.service?.message}>
        <select {...register("service")} {...a("service")} className="field" defaultValue={preselected ?? ""}>
          <option value="" disabled>
            Select a service
          </option>
          {SERVICE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </Field>
      <fieldset>
        <legend className="mb-2 block text-sm font-bold">
          Preferred Contact Method <span className="text-hemi-text" aria-hidden="true">*</span>
        </legend>
        <div className="flex min-h-[50px] flex-wrap items-center gap-x-5 gap-y-2">
          {(["phone", "email", "either"] as const).map((m) => (
            <label key={m} className="flex cursor-pointer items-center gap-2 font-medium capitalize">
              <input type="radio" value={m} {...register("contactMethod")} className="h-4 w-4 accent-[#F86A00]" />
              {m === "either" ? "Either" : m}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id="f-message" label="Project Description" error={errors.message?.message} className="sm:col-span-2">
        <textarea {...register("message")} {...a("message")} rows={6} className="field resize-y" placeholder="Tell us about your property, what needs to be done, and any timing considerations." />
      </Field>

      {/* Honeypot: hidden from people and assistive tech */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-[0.95rem] leading-relaxed">
          <input
            type="checkbox"
            {...register("consent")}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "f-consent-error" : undefined}
            className="mt-1 h-4 w-4 shrink-0 accent-[#F86A00]"
          />
          <span>
            I agree to be contacted about my request. My information will only be used to respond to this inquiry.
          </span>
        </label>
        {errors.consent && (
          <p id="f-consent-error" role="alert" className="mt-1.5 text-sm font-medium text-[#b3261e]">
            {errors.consent.message}
          </p>
        )}
      </div>

      {status === "error" && serverError && (
        <p role="alert" className="rounded-lg border border-[#b3261e]/30 bg-red-50 px-4 py-3 text-sm font-medium text-[#b3261e] sm:col-span-2">
          {serverError}
        </p>
      )}

      <div className="flex flex-col items-start gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p id="form-note" className="text-sm text-warm-gray">
          Fields marked <span className="text-hemi-text">*</span> are required.
        </p>
        <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className={cn("btn btn-primary w-full sm:w-auto", isSubmitting && "cursor-wait opacity-80")}>
          {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {isSubmitting ? "Sending..." : "Submit Quote Request"}
        </button>
      </div>
    </form>
  );
}
