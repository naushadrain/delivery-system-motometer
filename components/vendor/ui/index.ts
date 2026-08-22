/**
 * Shared building blocks for the vendor portal.
 *
 * Import from here so pages read as a list of intent rather than a wall of
 * Tailwind classes:
 *
 *     import { PageTitle, MetricGrid, DataTableCard } from "@/components/vendor/ui";
 */

export { BarChart } from "./bar-chart";
export { DataTable, DataTableCard } from "./data-table";
export { DetailField } from "./detail-field";
export { EntityLink } from "./entity-link";
export { FormField, NativeSelect, TextField } from "./form-field";
export { ListFilters, ResultCount } from "./list-filters";
export { MetricCard, type MetricItem } from "./metric-card";
export { MetricGrid } from "./metric-grid";
export { PageTitle } from "./page-title";
export { ProportionBar } from "./proportion-bar";
export { TableCard } from "./table-card";
export { Timeline } from "./timeline";
export { VendorCard } from "./vendor-card";
export { VendorCardHeader } from "./vendor-card-header";
export { VendorStatus, statusClass } from "./vendor-status";
