import { exportTable, type TableExportFormat } from "@/lib/table-export";

export type VendorExportFormat = TableExportFormat;

export function exportVendors(format: VendorExportFormat, rows: string[][]) {
  return exportTable(format, {
    title: "Vendors",
    filename: "vendors",
    headers: ["#", "Business", "Owner", "Email", "Phone", "Location", "Status"],
    widths: [8, 30, 25, 34, 19, 30, 16],
    rows,
  });
}
