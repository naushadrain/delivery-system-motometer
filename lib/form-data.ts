export function splitFormData(formData: FormData) {
  const fields: Record<string, string> = {};
  const files: Record<string, File> = {};

  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      if (value.name || value.size > 0) files[key] = value;
    } else {
      fields[key] = value;
    }
  }

  return { fields, files };
}
