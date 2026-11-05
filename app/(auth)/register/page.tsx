"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Loader2, Store, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";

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
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      for (const [key, value] of Object.entries(fields)) {
        if (value) formData.append(key, value);
      }
      for (const [key, file] of Object.entries(files)) {
        if (file) formData.append(key, file);
      }

      const res = await fetch("/api/vendors/register", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) setFieldErrors(data.errors);
        toast.add({
          title: "Registration failed",
          description: data.message ?? "Please check the form and try again.",
          type: "error",
        });
        return;
      }

      localStorage.setItem("auth_token", data.token);
      localStorage.setItem("auth_user", JSON.stringify(data.user));

      toast.add({
        title: "Vendor account created",
        description: "Your application is pending review by our team.",
        type: "success",
      });

      router.push("/vendor/dashboard");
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
    <main className="min-h-screen bg-slate-50 py-10 dark:bg-[#0B1220]">
      <div className="mx-auto w-full max-w-3xl px-4">
        <div className="mb-8 flex flex-col items-center text-center">
          {/* <Image src="/logo.jpeg" alt="BAK Capitals Nepal" width={200} height={100} className="h-auto w-[170px] object-contain" priority /> */}

          <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-[#2A6CE7] dark:text-[#26D9F0]">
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
          className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#111C2E] sm:p-8"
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
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      className="pl-10 file:mr-2 file:rounded-md file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs dark:file:bg-slate-800"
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
            className="h-11 w-full bg-[#2A6CE7] font-semibold text-white shadow-sm transition-all hover:bg-[#1F5AC9] disabled:opacity-70"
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
            <Link href="/login" className="font-medium text-[#2A6CE7] hover:underline dark:text-[#26D9F0]">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
