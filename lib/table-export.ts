export type TableExportFormat = "copy" | "csv" | "excel" | "pdf";

function spreadsheetText(value: string) {
  return /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(value) ? `'${value}` : value;
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportTable(format: TableExportFormat, {
  title, filename, headers, rows, widths,
}: {
  title: string;
  filename: string;
  headers: string[];
  rows: string[][];
  widths?: number[];
}) {
  if (format === "copy") {
    const text = [headers, ...rows].map((row) =>
      row.map((value) => spreadsheetText(value.replace(/[\t\r\n]+/g, " "))).join("\t"),
    ).join("\n");
    await navigator.clipboard.writeText(text);
    return;
  }

  if (format === "csv") {
    const csv = [headers, ...rows].map((row) =>
      row.map((value) => `"${spreadsheetText(value).replaceAll('"', '""')}"`).join(","),
    ).join("\r\n");
    download(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }), `${filename}.csv`);
    return;
  }

  if (format === "excel") {
    const { Workbook } = await import("exceljs");
    const workbook = new Workbook();
    const sheet = workbook.addWorksheet(title, { views: [{ state: "frozen", ySplit: 1 }] });
    sheet.columns = headers.map((header, index) => ({ header, width: widths?.[index] ?? 24 }));
    sheet.getRow(1).font = { bold: true };
    sheet.addRows(rows);
    const buffer = await workbook.xlsx.writeBuffer();
    download(new Blob([new Uint8Array(buffer)], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }), `${filename}.xlsx`);
    return;
  }

  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const pdf = new jsPDF({ orientation: "landscape" });
  pdf.text(title, 14, 16);
  autoTable(pdf, { startY: 22, head: [headers], body: rows, styles: { fontSize: 9, overflow: "linebreak" } });
  pdf.save(`${filename}.pdf`);
}
