import { z } from "zod";

export const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const ALLOWED_DOCUMENT_TYPES = [...ALLOWED_IMAGE_TYPES, "application/pdf"];

const NEPAL_PHONE_REGEX = /^(\+977[- ]?)?9\d{9}$/;

function imageFileSchema(label: string) {
  return z
    .instanceof(File, { message: `${label} must be a file.` })
    .refine((file) => file.size > 0, `${label} file is empty.`)
    .refine(
      (file) => file.size <= MAX_LOGO_SIZE_BYTES,
      `${label} must be ${MAX_LOGO_SIZE_BYTES / (1024 * 1024)}MB or smaller.`,
    )
    .refine(
      (file) => ALLOWED_IMAGE_TYPES.includes(file.type),
      `${label} must be a PNG, JPEG or WEBP image.`,
    );
}

function documentFileSchema(label: string) {
  return z
    .instanceof(File, { message: `${label} must be a file.` })
    .refine((file) => file.size > 0, `${label} file is empty.`)
    .refine(
      (file) => file.size <= MAX_DOCUMENT_SIZE_BYTES,
      `${label} must be ${MAX_DOCUMENT_SIZE_BYTES / (1024 * 1024)}MB or smaller.`,
    )
    .refine(
      (file) => ALLOWED_DOCUMENT_TYPES.includes(file.type),
      `${label} must be a PNG, JPEG, WEBP image or PDF.`,
    );
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(""))
    .transform((value) => (value ? value : undefined));

export const vendorAccountFieldsSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().pipe(z.email("Enter a valid email address.").max(254)),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters."),
});

export const vendorBusinessFieldsSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is required.").max(150),
  ownerName: z.string().trim().min(2, "Owner name is required.").max(100),
  phone: z
    .string()
    .trim()
    .regex(NEPAL_PHONE_REGEX, "Enter a valid Nepal phone number (e.g. 98XXXXXXXX)."),
  address: z.string().trim().min(3, "Address is required.").max(255),
  city: z.string().trim().min(2, "City is required.").max(100),
  district: z.string().trim().min(2, "District is required.").max(100),
  panVatNumber: optionalText(50),
  businessRegistrationNo: optionalText(50),
  storeName: z.string().trim().min(2, "Store name is required.").max(150),
  storeAddress: z.string().trim().min(3, "Store address is required.").max(255),
  openingTime: optionalText(20),
  closingTime: optionalText(20),
});

export const vendorRegisterFieldsSchema = vendorAccountFieldsSchema.extend(
  vendorBusinessFieldsSchema.shape,
);

export const vendorFilesSchema = z.object({
  logo: imageFileSchema("Logo").optional(),
  panDocument: documentFileSchema("PAN/VAT document").optional(),
  registrationDocument: documentFileSchema("Business registration document").optional(),
  citizenshipDocument: documentFileSchema("Citizenship/ID document").optional(),
});

// Admin-only: never merged into vendorRegisterFieldsSchema, so the public
// self-register endpoint can never accept a caller-chosen status.
export const vendorStatusSchema = z.enum(["PENDING", "ACTIVE", "SUSPENDED", "REJECTED"]);

export type VendorRegisterFields = z.infer<typeof vendorRegisterFieldsSchema>;
export type VendorBusinessFields = z.infer<typeof vendorBusinessFieldsSchema>;
export type VendorFiles = z.infer<typeof vendorFilesSchema>;
