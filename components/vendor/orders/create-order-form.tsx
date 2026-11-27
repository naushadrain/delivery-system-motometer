"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bike, ChevronRight, CreditCard, Plus, Trash2, Truck } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { PageTitle, VendorCard, VendorCardHeader } from "@/components/vendor/ui";
import { authFetch } from "@/lib/auth-client";
import { createVendorOrderSchema } from "@/lib/validations/order";
import { vendorDeliveryFee } from "@/lib/vendor-delivery-data";
import type { OrderCustomer, OrderLocation, OrderProduct } from "@/lib/vendor-order-options";
import { AddressMapPicker } from "./address-map-picker";
import { CustomerPicker } from "./customer-picker";
import { ProductPicker } from "./product-picker";
import { QuantityControl } from "./quantity-control";

type Line = { product: OrderProduct; quantity: number; discount: number };
const money = (value: number) => `Rs. ${value.toLocaleString("en-IN")}`;
const blankLocation = { address: "", latitude: null, longitude: null };
const vehicles = {
    Bike: { Icon: Bike, fee: vendorDeliveryFee.BIKE, description: "Small packages · Up to 15 kg · 30–45 min" },
    Van: { Icon: Truck, fee: vendorDeliveryFee.VAN, description: "Large packages · Up to 200 kg · 45–60 min" },
};
const paymentMethods = {
    COD: "Cash on Delivery",
    ONLINE: "Online Payment",
    CASH_STORE: "Cash / Paid at Store",
};

function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
    return (
        <label className="block text-sm font-medium">
            {label}
            {children}
            {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
        </label>
    );
}

export function CreateOrderForm({ defaultVehicle, pickupAddress, deliveryInstructions, mapSearchEnabled, customers, products }: {
    defaultVehicle: keyof typeof vehicles;
    pickupAddress: string;
    deliveryInstructions: string;
    mapSearchEnabled: boolean;
    customers: OrderCustomer[];
    products: OrderProduct[];
}) {
    const router = useRouter();
    const [mode, setMode] = useState<"existing" | "new">(customers.length ? "existing" : "new");
    const [customer, setCustomer] = useState<OrderCustomer | null>(null);
    const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", email: "" });
    const [lines, setLines] = useState<Line[]>([]);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [delivery, setDelivery] = useState(true);
    const [vehicle, setVehicle] = useState(defaultVehicle);
    const [payment, setPayment] = useState<keyof typeof paymentMethods>("COD");
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [pickup, setPickup] = useState<OrderLocation>({ ...blankLocation, address: pickupAddress });
    const [destination, setDestination] = useState<OrderLocation>(blankLocation);
    const [destinationVersion, setDestinationVersion] = useState(0);
    const savedAddress = mode === "existing" ? customer?.location : null;
    const pickupPoint = pickup.latitude !== null && pickup.longitude !== null ? { latitude: pickup.latitude, longitude: pickup.longitude } : undefined;

    const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity - line.discount, 0);
    const deliveryCharge = delivery ? vehicles[vehicle].fee : 0;
    const total = subtotal + deliveryCharge;

    function resetDestination(location?: OrderLocation | null) {
        setDestination(location ?? blankLocation);
        setDestinationVersion((version) => version + 1);
    }

    function changeMode(next: typeof mode) {
        if (mode === next) return;
        setMode(next);
        resetDestination(next === "existing" ? customer?.location : null);
        setErrors({});
    }

    function selectCustomer(selected: OrderCustomer | null) {
        setCustomer(selected);
        resetDestination(selected?.location);
        setErrors({});
    }

    function addProduct(product: OrderProduct) {
        if (product.stock <= 0) return;
        setLines((current) => current.some((line) => line.product.id === product.id)
            ? current.map((line) => line.product.id === product.id ? { ...line, quantity: Math.min(product.stock, line.quantity + 1) } : line)
            : [...current, { product, quantity: 1, discount: 0 }]);
        setErrors((current) => ({ ...current, items: "" }));
        setPickerOpen(false);
    }

    function updateLine(id: string, update: Partial<Pick<Line, "quantity" | "discount">>) {
        setLines((current) => current.map((line) => {
            if (line.product.id !== id) return line;
            const quantity = update.quantity ?? line.quantity;
            const discount = Math.max(0, Math.min(line.product.price * quantity, Math.round(update.discount ?? line.discount)));
            return { ...line, quantity, discount };
        }));
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submitting) return;
        const fields = new FormData(event.currentTarget);
        if (mode === "existing" && !customer) {
            setErrors({ customer: "Select an existing customer or switch to New Customer." });
            return;
        }
        const contact = mode === "existing" && customer ? customer : newCustomer;
        const validation = createVendorOrderSchema.safeParse({
            customer: { name: contact.name, phone: contact.phone.replace(/\s/g, ""), email: contact.email ?? "" },
            items: lines.map(({ product, quantity, discount }) => ({ productId: product.id, quantity, discount })),
            paymentMethod: payment,
            paymentStatus: payment === "CASH_STORE" ? "PAID" : "PENDING",
            requiresDelivery: delivery,
            vehicleType: delivery ? vehicle === "Bike" ? "BIKE" : "VAN" : null,
            pickup: delivery ? pickup : { ...blankLocation, address: pickupAddress },
            delivery: delivery ? destination : null,
            notes: delivery ? String(fields.get("deliveryInstructions") ?? "") : "",
        });
        if (!validation.success) {
            const next: Record<string, string> = {};
            for (const issue of validation.error.issues) {
                const [section, field] = issue.path;
                const key = section === "customer" && mode === "new" ? String(field)
                    : section === "vehicleType" ? "vehicle"
                    : String(section ?? "form");
                next[key] ??= issue.message;
            }
            setErrors(next);
            toast.add({ title: "Please correct the form", description: validation.error.issues[0]?.message, type: "error" });
            return;
        }

        setSubmitting(true);
        setErrors({});
        try {
            const response = await authFetch("/api/vendor/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(validation.data),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message ?? "Unable to create the order.");
            toast.add({ title: "Order created", description: `${result.order.orderNumber} was saved successfully.`, type: "success" });
            router.push("/vendor/orders");
        } catch (error) {
            const message = error instanceof Error ? error.message : "Unable to create the order. Please try again.";
            setErrors({ form: message });
            toast.add({ title: "Order not created", description: message, type: "error" });
            setSubmitting(false);
        }
    }

    return (
        <>
            <PageTitle title="Create New Order" description="Create a customer order and prepare it for delivery." action={
                <div className="flex flex-wrap gap-2">
                    <Button variant="ghost" render={<Link href="/vendor/orders" />}>Cancel</Button>
                    <Button type="submit" form="create-order" disabled={submitting}>{submitting ? "Creating…" : "Create Order"}</Button>
                </div>
            } />
            <div className="mb-5 text-sm text-muted-foreground">
                Vendor <ChevronRight className="mx-1 inline size-3" /> Orders <ChevronRight className="mx-1 inline size-3" /> <span className="text-foreground">Create Order</span>
            </div>
            <form id="create-order" onSubmit={submit} className="grid gap-6 xl:grid-cols-12">
                <div className="space-y-6 xl:col-span-8">
                    <VendorCard>
                        <VendorCardHeader title="Customer Information" subtitle="Select a customer from your past orders or enter their details." />
                        <CardContent className="space-y-5">
                            <div className="flex w-fit rounded-lg bg-muted p-1">
                                <Button type="button" size="sm" variant={mode === "existing" ? "default" : "ghost"} onClick={() => changeMode("existing")}>Existing Customer</Button>
                                <Button type="button" size="sm" variant={mode === "new" ? "default" : "ghost"} onClick={() => changeMode("new")}>New Customer</Button>
                            </div>
                            {mode === "existing" ? (
                                <div className="space-y-3">
                                    <CustomerPicker customers={customers} value={customer} onChange={selectCustomer} />
                                    {customer && (
                                        <div className="rounded-lg border bg-muted/40 p-4">
                                            <p className="font-medium">{customer.name}</p>
                                            <p className="text-sm text-muted-foreground">{[customer.phone, customer.email].filter(Boolean).join(" · ")}</p>
                                            {customer.location && <p className="mt-1 text-sm text-muted-foreground">{customer.location.address}</p>}
                                        </div>
                                    )}
                                    {errors.customer && <p className="text-xs text-destructive" role="alert">{errors.customer}</p>}
                                </div>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Full Name *" error={errors.name}><Input className="mt-2" value={newCustomer.name} onChange={(event) => setNewCustomer({ ...newCustomer, name: event.target.value })} /></Field>
                                    <Field label="Phone Number *" error={errors.phone}><Input className="mt-2" type="tel" value={newCustomer.phone} onChange={(event) => setNewCustomer({ ...newCustomer, phone: event.target.value })} placeholder="98XXXXXXXX" /></Field>
                                    <Field label="Email" error={errors.email}><Input className="mt-2" type="email" value={newCustomer.email} onChange={(event) => setNewCustomer({ ...newCustomer, email: event.target.value })} /></Field>
                                </div>
                            )}
                        </CardContent>
                    </VendorCard>
                    <VendorCard>
                        <VendorCardHeader title="Order Items" subtitle="Add items from your product catalog." action={
                            <Button type="button" onClick={() => setPickerOpen(true)}><Plus /> Add Product</Button>
                        } />
                        <CardContent className="space-y-4">
                            {errors.items && <p className="text-xs text-destructive" role="alert">{errors.items}</p>}
                            {!lines.length ? <p className="text-sm text-muted-foreground">No products added yet.</p> : (
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[640px] text-sm">
                                        <thead className="border-b text-left text-muted-foreground">
                                            <tr><th className="p-2">Product</th><th className="p-2">Price</th><th className="p-2">Quantity</th><th className="p-2">Discount</th><th className="p-2 text-right">Total</th><th /></tr>
                                        </thead>
                                        <tbody>
                                            {lines.map(({ product, quantity, discount }) => (
                                                <tr key={product.id} className="border-b last:border-0">
                                                    <td className="p-2">
                                                        <p className="font-medium">{product.name}</p>
                                                        <p className="text-xs text-muted-foreground">{[product.sku, `${product.stock} available`].filter(Boolean).join(" · ")}</p>
                                                    </td>
                                                    <td className="p-2">{money(product.price)}</td>
                                                    <td className="p-2"><QuantityControl value={quantity} max={product.stock} onChange={(quantity) => updateLine(product.id, { quantity })} /></td>
                                                    <td className="p-2"><Input aria-label={`Discount for ${product.name}`} type="number" min={0} value={discount} onChange={(event) => updateLine(product.id, { discount: Number(event.target.value) || 0 })} className="w-20" /></td>
                                                    <td className="p-2 text-right font-medium">{money(product.price * quantity - discount)}</td>
                                                    <td><Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${product.name}`} onClick={() => setLines((current) => current.filter((line) => line.product.id !== product.id))}><Trash2 className="text-destructive" /></Button></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </VendorCard>
                    <VendorCard>
                        <VendorCardHeader title="Delivery" subtitle="Choose whether this order requires MOTOMETER delivery." />
                        <CardContent className="space-y-5">
                            <div className="flex items-center justify-between rounded-lg border p-3">
                                <div><p className="font-medium">Requires Delivery</p><p className="text-sm text-muted-foreground">{delivery ? "A rider will be assigned after order creation." : "Customer will collect this order from the store."}</p></div>
                                <Switch aria-label="Requires delivery" checked={delivery} onCheckedChange={setDelivery} />
                            </div>
                            {delivery && (
                                <>
                                    <AddressMapPicker label="Pickup address" value={pickup} onChange={setPickup} searchEnabled={mapSearchEnabled} searchOrigin={pickupPoint} allowGeolocation error={errors.pickup} />
                                    {savedAddress && destination !== savedAddress && (
                                        <Button type="button" variant="outline" size="sm" onClick={() => resetDestination(savedAddress)}>Use customer&apos;s saved address</Button>
                                    )}
                                    <AddressMapPicker key={destinationVersion} label="Delivery address" value={destination} onChange={setDestination}
                                        searchEnabled={mapSearchEnabled} searchOrigin={pickupPoint} error={errors.delivery} />
                                    <div>
                                        <p className="mb-2 text-sm font-medium">Delivery Vehicle</p>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            {(["Bike", "Van"] as const).map((name) => {
                                                const { Icon, fee, description } = vehicles[name];
                                                return (
                                                    <button type="button" key={name} aria-pressed={vehicle === name} onClick={() => setVehicle(name)} className={`rounded-lg border p-4 text-left ${vehicle === name ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-muted/50"}`}>
                                                        <span className="flex items-center gap-2 font-medium"><Icon className="size-5 text-primary" />{name}</span>
                                                        <p className="mt-2 text-xs text-muted-foreground">{description} · {money(fee)}</p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {errors.vehicle && <p className="mt-1 text-xs text-destructive">{errors.vehicle}</p>}
                                    </div>
                                    <Field label="Delivery Instructions" error={errors.notes}><Textarea name="deliveryInstructions" className="mt-2" maxLength={500} defaultValue={deliveryInstructions} placeholder="Delivery instructions for the rider" /></Field>
                                </>
                            )}
                        </CardContent>
                    </VendorCard>
                    <VendorCard>
                        <VendorCardHeader title="Payment Information" subtitle="Choose how this order will be paid." />
                        <CardContent className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-3">
                                {(["COD", "ONLINE", "CASH_STORE"] as const).map((method) => (
                                    <button key={method} type="button" aria-pressed={payment === method} onClick={() => setPayment(method)} className={`rounded-lg border p-3 text-left text-sm ${payment === method ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-muted/50"}`}>
                                        <CreditCard className="mb-2 size-4 text-primary" /><b className="block">{paymentMethods[method]}</b>
                                    </button>
                                ))}
                            </div>
                            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                                <span className="text-sm font-medium">Payment Status</span><Badge variant={payment === "CASH_STORE" ? "secondary" : "outline"}>{payment === "CASH_STORE" ? "Paid" : "Pending"}</Badge>
                            </div>
                        </CardContent>
                    </VendorCard>
                </div>
                <aside className="xl:col-span-4">
                    <Card className="sticky top-6 border-slate-200 shadow-sm dark:border-slate-800 dark:bg-card">
                        <CardHeader><CardTitle>Order Summary</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            {lines.length > 0 && (
                                <div className="space-y-3">
                                    {lines.map(({ product, quantity, discount }) => (
                                        <div key={product.id} className="flex justify-between gap-3 text-sm">
                                            <div><p className="font-medium">{product.name}</p><p className="text-muted-foreground">{quantity} × {money(product.price)}</p></div>
                                            <span>{money(product.price * quantity - discount)}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="space-y-2 text-sm">
                                <p className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></p>
                                <p className="flex justify-between"><span>Delivery Charge</span><span>{money(deliveryCharge)}</span></p>
                            </div>
                            <Separator />
                            <div className="flex justify-between text-lg font-bold"><span>Grand Total</span><span className="text-primary">{money(total)}</span></div>
                            <div className="rounded-lg bg-muted/60 p-3 text-sm">
                                <p className="font-medium">{delivery ? `Delivery · ${vehicle}` : "Store Pickup"}</p>
                                {delivery && <p className="mt-1 text-muted-foreground">{pickup.address || "Pickup pending"} to {destination.address || "Destination pending"}</p>}
                            </div>
                            <div className="flex items-center justify-between text-sm"><span>Payment Method</span><Badge variant="outline">{paymentMethods[payment]}</Badge></div>
                            {errors.form && <p className="text-sm text-destructive" role="alert">{errors.form}</p>}
                            <Button className="w-full" type="submit" disabled={submitting}>{submitting ? "Creating…" : "Create Order"}</Button>
                        </CardContent>
                    </Card>
                </aside>
            </form>
            <ProductPicker open={pickerOpen} onOpenChange={setPickerOpen} onAdd={addProduct} products={products} />
        </>
    );
}
