import { z } from "zod";

export const MAX_PRODUCT_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

function imageFileSchema(label: string) {
  return z
    .instanceof(File, { message: `${label} must be a file.` })
    .refine((file) => file.size > 0, `${label} file is empty.`)
    .refine(
      (file) => file.size <= MAX_PRODUCT_IMAGE_SIZE_BYTES,
      `${label} must be ${MAX_PRODUCT_IMAGE_SIZE_BYTES / (1024 * 1024)}MB or smaller.`,
    )
    .refine(
      (file) => ALLOWED_IMAGE_TYPES.includes(file.type),
      `${label} must be a PNG, JPEG or WEBP image.`,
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

/** Coerces a FormData string (or an already-numeric value) into a number before validating. */
function numberField(schema: z.ZodNumber) {
  return z.preprocess(
    (value) => (typeof value === "string" && value.trim() !== "" ? Number(value) : value),
    schema,
  );
}

function optionalNumberField(schema: z.ZodNumber) {
  return z.preprocess(
    (value) =>
      value === "" || value === undefined || value === null
        ? undefined
        : typeof value === "string"
          ? Number(value)
          : value,
    schema.optional(),
  );
}

/**
 * Base UI's Switch omits the field entirely when unchecked, like a native
 * checkbox — so a missing key always means false, regardless of what the
 * switch's UI-level `defaultChecked` was on first render.
 */
function boolField() {
  return z.preprocess(
    (value) => (value === undefined ? false : typeof value === "string" ? value === "true" || value === "on" : value),
    z.boolean(),
  );
}

export const productStatusSchema = z.enum(["ACTIVE", "LOW_STOCK", "OUT_OF_STOCK"]);
export const productTypeSchema = z.enum(["SHOP_PRODUCT", "CUSTOMER_PROVIDED"]);

export const productFieldsSchema = z.object({
  vendorId: z.string().trim().min(1, "Select a vendor."),
  name: z.string().trim().min(2, "Product name is required.").max(150),
  category: z.string().trim().min(2, "Category is required.").max(60),
  productType: productTypeSchema.default("SHOP_PRODUCT"),
  sku: optionalText(60),
  brand: optionalText(80),
  unit: z.string().trim().min(1).max(30).default("Piece"),
  description: optionalText(1000),
  price: numberField(z.number().int("Price must be a whole number of rupees.").nonnegative("Price can't be negative.")),
  discountPrice: optionalNumberField(z.number().int().nonnegative()),
  taxRate: numberField(z.number().min(0).max(100)).default(13),
  stock: numberField(z.number().int().nonnegative("Stock can't be negative.")),
  lowStockAlert: numberField(z.number().int().nonnegative()).default(10),
  minOrderQuantity: numberField(z.number().int().positive()).default(1),
  maxOrderQuantity: numberField(z.number().int().positive()).default(10),
  weightKg: optionalNumberField(z.number().nonnegative()),
  prepTimeMinutes: numberField(z.number().int().nonnegative()).default(15),
  status: productStatusSchema.default("ACTIVE"),
  publishToStorefront: boolField(),
  allowCashOnDelivery: boolField(),
  featureOnHome: boolField(),
  fragile: boolField(),
});

export const productImagesSchema = z.object({
  image: imageFileSchema("Primary image").optional(),
  galleryImage: imageFileSchema("Additional image").optional(),
});

const vendorCreateFields = productFieldsSchema.omit({ vendorId: true, status: true, featureOnHome: true });

export const vendorProductFieldsSchema = z.preprocess((input) => {
  if (!input || typeof input !== "object") return input;
  const fields = { ...input } as Record<string, unknown>;
  for (const field of ["lowStockAlert", "taxRate", "minOrderQuantity", "maxOrderQuantity", "prepTimeMinutes"]) {
    if (fields[field] === "") delete fields[field];
  }
  if (fields.productType === "CUSTOMER_PROVIDED") {
    return { ...fields, price: 0, discountPrice: undefined, publishToStorefront: false, allowCashOnDelivery: false };
  }
  return fields;
}, vendorCreateFields.superRefine((product, context) => {
  if (product.discountPrice !== undefined && product.discountPrice > product.price) {
    context.addIssue({ code: "custom", path: ["discountPrice"], message: "Discount price cannot exceed the selling price." });
  }
  if (product.maxOrderQuantity < product.minOrderQuantity) {
    context.addIssue({ code: "custom", path: ["maxOrderQuantity"], message: "Maximum order quantity must be at least the minimum." });
  }

  const integerFields = ["price", "discountPrice", "stock", "lowStockAlert", "minOrderQuantity", "maxOrderQuantity", "prepTimeMinutes"] as const;
  for (const field of integerFields) {
    if ((product[field] ?? 0) > 2_147_483_647) {
      context.addIssue({ code: "custom", path: [field], message: "Enter a value up to 2,147,483,647." });
    }
  }
}));

export type ProductFields = z.infer<typeof productFieldsSchema>;
export type ProductImages = z.infer<typeof productImagesSchema>;

/** Subset editable from the product detail page's edit dialog. */
export const productEditSchema = z.object({
  name: z.string().trim().min(2, "Product name is required.").max(150),
  category: z.string().trim().min(2, "Category is required.").max(60),
  price: numberField(z.number().int("Price must be a whole number of rupees.").nonnegative()),
  discountPrice: optionalNumberField(z.number().int().nonnegative()),
  stock: numberField(z.number().int().nonnegative("Stock can't be negative.")),
  status: productStatusSchema,
});
