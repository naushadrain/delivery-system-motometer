"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { exportTable, type TableExportFormat } from "@/lib/table-export";

export function ReportDownloads({ filename, rows }: { filename: string; rows: string[][] }) {
    const [busy, setBusy] = useState(false);

    async function download(format: TableExportFormat) {
        setBusy(true);
        try {
            await exportTable(format, { title: "Vendor Report", filename, headers: ["Section", "Metric", "Count or value", "Orders", "Amount (NPR)"], rows });
        } catch {
            toast.add({ title: "Report download failed. Please try again.", type: "error" });
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="flex flex-wrap gap-2" aria-label="Download report" role="group">
            <Button type="button" variant="outline" disabled={busy} onClick={() => void download("csv")}>Download CSV</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => void download("excel")}>Download Excel</Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => void download("pdf")}>Download PDF</Button>
        </div>
    );
}
