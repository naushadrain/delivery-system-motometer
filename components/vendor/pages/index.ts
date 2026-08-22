/**
 * Vendor portal page bodies — one component per route under `app/(vendor)`.
 *
 * Each route file is a two-liner that renders the matching component from here,
 * so the routing tree stays readable and the UI lives with the other components.
 */

export { CustomerDetailsPage } from "./customer-details-page";
export { CustomersPage } from "./customers-page";
export { DeliveriesPage } from "./deliveries-page";
export { DeliveryCreatePage } from "./delivery-create-page";
export { DeliveryDetailsPage } from "./delivery-details-page";
export { NotificationsPage } from "./notifications-page";
export { OrderDetailsPage } from "./order-details-page";
export { OrdersPage } from "./orders-page";
export { ProductCreatePage } from "./product-create-page";
export { ProductDetailsPage } from "./product-details-page";
export { ProductEditPage } from "./product-edit-page";
export { ProductForm } from "./product-form";
export { ProductsPage } from "./products-page";
export { ProfilePage } from "./profile-page";
export { ReportsPage } from "./reports-page";
export { RidersPage } from "./riders-page";
export { SettingsPage } from "./settings-page";
// `vehicles-page.tsx` default-exports its component.
export { default as VehiclesPage } from "./vehicles-page";
