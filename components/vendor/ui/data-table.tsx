import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { TableCard } from "./table-card";

/**
 * Table with a header built from a list of column names.
 * `children` are the `<TableRow>` elements for the body.
 *
 * When `isEmpty` is true it renders a single full-width message row instead, so
 * a filtered-to-nothing list explains itself rather than showing bare headers.
 */
export function DataTable({
    headers,
    children,
    isEmpty = false,
    emptyMessage = "Nothing to show yet.",
}: {
    headers: string[];
    children: React.ReactNode;
    isEmpty?: boolean;
    emptyMessage?: string;
}) {
    return (
        <Table>
            <TableHeader className="bg-muted/40">
                <TableRow>
                    {headers.map((header) => (
                        <TableHead key={header}>{header}</TableHead>
                    ))}
                </TableRow>
            </TableHeader>

            <TableBody>
                {isEmpty ? (
                    <TableRow className="hover:bg-transparent">
                        <TableCell
                            colSpan={headers.length}
                            className="py-10 text-center text-sm text-muted-foreground"
                        >
                            {emptyMessage}
                        </TableCell>
                    </TableRow>
                ) : (
                    children
                )}
            </TableBody>
        </Table>
    );
}

/** `DataTable` in its own full-width card — the shape of every vendor list page. */
export function DataTableCard({
    headers,
    children,
    isEmpty,
    emptyMessage,
}: {
    headers: string[];
    children: React.ReactNode;
    isEmpty?: boolean;
    emptyMessage?: string;
}) {
    return (
        <TableCard>
            <DataTable
                headers={headers}
                isEmpty={isEmpty}
                emptyMessage={emptyMessage}
            >
                {children}
            </DataTable>
        </TableCard>
    );
}
