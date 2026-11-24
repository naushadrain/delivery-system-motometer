import { DirectoryTablePanel } from "@/components/ui/directory-table";

/** Edge-to-edge card wrapper for a full-width table. */
export function TableCard({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <DirectoryTablePanel className={className}>{children}</DirectoryTablePanel>
    );
}
