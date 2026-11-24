"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import Link from "next/link";
import { ArrowRight, Loader2, Store, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { vendorFilesSchema, vendorRegisterFieldsSchema } from "@/lib/validations/vendor";

type TextFieldName =
  | "name"
  | "email"
  | "password"
  | "businessName"
  | "ownerName"
  | "phone"
  | "address"
  | "city"
  | "district"
  | "panVatNumber"
  | "businessRegistrationNo"
  | "storeName"
  | "storeAddress"
  | "openingTime"
  | "closingTime";

type FileFieldName = "logo" | "panDocument" | "registrationDocument" | "citizenshipDocument";

const TEXT_FIELDS: Array<{
  name: TextFieldName;
  label: string;
  placeholder?: string;
  type?: string;
  required?: boolean;
}> = [
  { name: "name", label: "Your Full Name", required: true },
  { name: "email", label: "Email Address", type: "email", required: true },
  { name: "password", label: "Password", type: "password", required: true },
  { name: "businessName", label: "Business Name", required: true },
  { name: "ownerName", label: "Owner Name", required: true },
  { name: "phone", label: "Phone Number", placeholder: "98XXXXXXXX", required: true },
  { name: "address", label: "Business Address", required: true },
  { name: "city", label: "City", placeholder: "Kathmandu", required: true },
  { name: "district", label: "District", placeholder: "Kathmandu", required: true },
  { name: "panVatNumber", label: "PAN / VAT Number" },
  { name: "businessRegistrationNo", label: "Business Registration No." },
  { name: "storeName", label: "Store Name", required: true },
  { name: "storeAddress", label: "Store Address", required: true },
  { name: "openingTime", label: "Opening Time", placeholder: "09:00" },
  { name: "closingTime", label: "Closing Time", placeholder: "20:00" },
];

const FILE_FIELDS: Array<{ name: FileFieldName; label: string; hint: string }> = [
  { name: "logo", label: "Store Logo", hint: "PNG, JPEG or WEBP, max 2MB" },
  { name: "panDocument", label: "PAN / VAT Document", hint: "Image or PDF, max 5MB" },
  {
    name: "registrationDocument",
    label: "Business Registration Document",
    hint: "Image or PDF, max 5MB",
  },
  { name: "citizenshipDocument", label: "Citizenship / ID Document", hint: "Image or PDF, max 5MB" },
];

export default function VendorRegisterPage() {
  const router = useRouter();
  const [fields, setFields] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File | undefined>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFieldErrors({});

    const input = Object.fromEntries(TEXT_FIELDS.map(({ name }) => [name, fields[name] ?? ""]));
    const fieldsResult = vendorRegisterFieldsSchema.safeParse(input);
    const filesResult = vendorFilesSchema.safeParse(files);
    if (!fieldsResult.success || !filesResult.success) {
      setFieldErrors({
        ...(fieldsResult.success ? {} : fieldsResult.error.flatten().fieldErrors),
        ...(filesResult.success ? {} : filesResult.error.flatten().fieldErrors),
      });
      toast.add({
        title: "Check the registration form",
        description: (!fieldsResult.success ? fieldsResult.error : !filesResult.success ? filesResult.error : undefined)?.issues[0]?.message,
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      for (const [key, value] of Object.entries(fieldsResult.data)) {
        if (value) formData.append(key, value);
      }
      for (const [key, file] of Object.entries(filesResult.data)) {
        if (file) formData.append(key, file);
      }

      const res = await fetch("/api/vendors/register", {
        method: "POST",
        body: formData,
      });

      const data: {
        message?: string;
        errors?: Record<string, string[]>;
        retryAfter?: number;
      } | null = await res.json().catch(() => null);

      if (!res.ok || !data) {
        if (res.status === 429 && data?.retryAfter) {
          const retryAt = new Date(Date.now() + data.retryAfter * 1000);
          toast.add({
            title: "Registration temporarily blocked",
            description: `${data.message} Try again after ${retryAt.toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}.`,
            type: "error",
          });
          return;
        }
        if (data?.errors) setFieldErrors(data.errors);
        toast.add({
          title: "Registration failed",
          description: Object.values(data?.errors ?? {}).flat()[0]
            ?? data?.message ?? `The server returned HTTP ${res.status}. Please try again.`,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "Registration submitted",
        description: data.message,
        type: "success",
      });

      router.push("/login");
    } catch {
      toast.add({
        title: "Something went wrong",
        description: "Please try again in a moment.",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-10 dark:bg-background">
      <div className="mx-auto w-full max-w-3xl px-4">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo className="h-20 w-auto" />

          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-primary dark:text-brand-cyan">
            Become a Vendor
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Register your business
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
            Tell us about your business to start managing orders and deliveries with
            BAK Capitals Nepal. Your application will be reviewed before it goes live.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-card sm:p-8"
        >
          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Account & Business Details
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {TEXT_FIELDS.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <Label htmlFor={field.name}>
                    {field.label}
                    {field.required && <span className="text-red-500"> *</span>}
                  </Label>
                  <Input
                    id={field.name}
                    type={field.type ?? "text"}
                    className="rounded-none shadow-none focus-visible:ring-0 aria-invalid:ring-0"
                    aria-required={field.required}
                    aria-invalid={Boolean(fieldErrors[field.name]?.length)}
                    placeholder={field.placeholder}
                    value={fields[field.name] ?? ""}
                    onChange={(e) =>
                      setFields((prev) => ({ ...prev, [field.name]: e.target.value }))
                    }
                  />
                  {fieldErrors[field.name]?.map((msg) => (
                    <p key={msg} className="text-xs text-red-500">
                      {msg}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Logo & Documents (optional)
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {FILE_FIELDS.map((field) => (
                <div key={field.name} className="space-y-1.5">
                  <Label htmlFor={field.name}>{field.label}</Label>
                  <div className="relative">
                    <Upload className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      id={field.name}
                      type="file"
                      accept={field.name === "logo" ? "image/png,image/jpeg,image/webp" : "image/png,image/jpeg,image/webp,application/pdf"}
                      className="rounded-none pl-10 shadow-none focus-visible:ring-0 aria-invalid:ring-0 file:mr-2 file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs dark:file:bg-slate-800"
                      aria-invalid={Boolean(fieldErrors[field.name]?.length)}
                      onChange={(e) =>
                        setFiles((prev) => ({ ...prev, [field.name]: e.target.files?.[0] }))
                      }
                    />
                  </div>
                  <p className="text-xs text-slate-400">{field.hint}</p>
                  {fieldErrors[field.name]?.map((msg) => (
                    <p key={msg} className="text-xs text-red-500">
                      {msg}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-11 w-full font-semibold shadow-sm transition-all disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                Submitting
                <Loader2 className="ml-2 h-4 w-4 animate-spin" />
              </>
            ) : (
              <>
                <Store className="mr-2 h-4 w-4" />
                Register as Vendor
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline dark:text-brand-cyan">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
