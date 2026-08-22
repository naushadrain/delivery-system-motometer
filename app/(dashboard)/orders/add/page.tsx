"use client";

import { useEffect, useRef, useState } from "react";
import { CreditCard, MapPin, ShoppingCart, User } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
    Field,
    FieldGrid,
    FormActions,
    FormPageHeader,
    FormSection,
    ToggleRow,
    ToggleRowGroup,
    fullSpan,
    inputClass,
    selectTriggerClass,
    textareaClass,
} from "@/components/dashboard/form";
import { customers, kathmanduAreas, products, vendors } from "@/lib/mock-data";

const paymentMethods = ["Paid", "Unpaid", "COD"];
const orderStatuses = [
    "Pending",
    "Processing",
    "Ready",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
];

const numberClass = `${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;

export default function AddOrderPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        // UI only — stands in for the create-order mutation so the button's
        // loading state is visible. Replace with the real call.
        setIsSubmitting(true);
        timer.current = setTimeout(() => setIsSubmitting(false), 1200);
    }

    return (
        <div className="w-full space-y-6">
            <FormPageHeader
                backHref="/orders"
                breadcrumb={[
                    { label: "Operations" },
                    { label: "Orders", href: "/orders" },
                    { label: "Create Order" },
                ]}
                title="Create Order"
                subtitle="Raise an order on behalf of a customer — useful for phone and walk-in orders."
            />

            <form onSubmit={handleSubmit} className="space-y-5 pb-2">
                <FormSection
                    title="Vendor & Customer"
                    description="Who is fulfilling this order, and who it's for."
                    icon={User}
                >
                    <FieldGrid>
                        <Field id="vendor" label="Vendor" required>
                            <Select name="vendor" disabled={isSubmitting}>
                                <SelectTrigger id="vendor" className={selectTriggerClass}>
                                    <SelectValue placeholder="Select a vendor" />
                                </SelectTrigger>

                                <SelectContent>
                                    {vendors.map((vendor) => (
                                        <SelectItem key={vendor.id} value={vendor.name}>
                                            {vendor.name} — {vendor.location}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="customer" label="Customer" required>
                            <Select name="customer" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="customer"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue placeholder="Select a customer" />
                                </SelectTrigger>

                                <SelectContent>
                                    {customers.map((customer) => (
                                        <SelectItem
                                            key={customer.id}
                                            value={customer.name}
                                        >
                                            {customer.name} — {customer.phone}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="order-date"
                            label="Order Date"
                            required
                            hint="Defaults to today when left blank."
                        >
                            <Input
                                id="order-date"
                                name="date"
                                type="date"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Items"
                    description="What the customer is buying."
                    icon={ShoppingCart}
                >
                    <FieldGrid>
                        <Field id="product" label="Product" required>
                            <Select name="product" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="product"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue placeholder="Select a product" />
                                </SelectTrigger>

                                <SelectContent>
                                    {products.map((product) => (
                                        <SelectItem key={product.id} value={product.name}>
                                            {product.name} — {product.price}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="quantity" label="Quantity" required>
                            <Input
                                id="quantity"
                                name="quantity"
                                type="number"
                                min={1}
                                step={1}
                                defaultValue="1"
                                required
                                disabled={isSubmitting}
                                className={numberClass}
                            />
                        </Field>

                        <Field
                            id="item-count"
                            label="Total Items"
                            hint="Line-item count shown on the order list."
                        >
                            <Input
                                id="item-count"
                                name="items"
                                type="number"
                                min={1}
                                step={1}
                                defaultValue="1"
                                disabled={isSubmitting}
                                className={numberClass}
                            />
                        </Field>

                        <Field
                            id="notes"
                            label="Order Notes"
                            className={fullSpan}
                            hint="Anything the vendor or rider should know about this order."
                        >
                            <Textarea
                                id="notes"
                                name="notes"
                                placeholder="e.g. Call before delivering, leave at reception."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Delivery Address"
                    description="Where this order is going."
                    icon={MapPin}
                >
                    <FieldGrid>
                        <Field id="area" label="Delivery Area" required>
                            <Select name="area" disabled={isSubmitting}>
                                <SelectTrigger id="area" className={selectTriggerClass}>
                                    <SelectValue placeholder="Select an area" />
                                </SelectTrigger>

                                <SelectContent>
                                    {kathmanduAreas.map((area) => (
                                        <SelectItem key={area} value={area}>
                                            {area}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="contact-phone" label="Contact Phone">
                            <Input
                                id="contact-phone"
                                name="contactPhone"
                                type="tel"
                                placeholder="+977 98XX XXXXX"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="landmark" label="Nearby Landmark">
                            <Input
                                id="landmark"
                                name="landmark"
                                placeholder="e.g. Next to City Centre"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            id="address"
                            label="Full Address"
                            className={fullSpan}
                        >
                            <Textarea
                                id="address"
                                name="address"
                                placeholder="House / building number, ward, street and directions for the rider."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Payment & Status"
                    description="Order total, how it's paid and where it starts."
                    icon={CreditCard}
                >
                    <FieldGrid>
                        <Field id="amount" label="Order Amount" required>
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    Rs.
                                </span>

                                <Input
                                    id="amount"
                                    name="amount"
                                    type="number"
                                    min={0}
                                    step={10}
                                    placeholder="2450"
                                    required
                                    disabled={isSubmitting}
                                    className={`${numberClass} pl-11`}
                                />
                            </div>
                        </Field>

                        <Field id="delivery-fee" label="Delivery Fee">
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    Rs.
                                </span>

                                <Input
                                    id="delivery-fee"
                                    name="deliveryFee"
                                    type="number"
                                    min={0}
                                    step={10}
                                    defaultValue="100"
                                    disabled={isSubmitting}
                                    className={`${numberClass} pl-11`}
                                />
                            </div>
                        </Field>

                        <Field id="payment" label="Payment" required>
                            <Select
                                name="payment"
                                defaultValue="COD"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger
                                    id="payment"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {paymentMethods.map((method) => (
                                        <SelectItem key={method} value={method}>
                                            {method === "COD"
                                                ? "COD — Cash on Delivery"
                                                : method}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="status" label="Order Status" required>
                            <Select
                                name="status"
                                defaultValue="Pending"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger id="status" className={selectTriggerClass}>
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {orderStatuses.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                    </FieldGrid>

                    <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />

                    <ToggleRowGroup>
                        <ToggleRow
                            id="notifyCustomer"
                            label="Notify customer"
                            description="Send an SMS confirmation as soon as the order is created."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="createDelivery"
                            label="Create delivery request"
                            description="Raise a matching delivery so dispatch can assign a rider."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="priorityOrder"
                            label="Priority order"
                            description="Push this order to the front of the dispatch queue."
                            disabled={isSubmitting}
                        />
                    </ToggleRowGroup>
                </FormSection>

                <FormActions
                    note="Fields marked * are required."
                    cancelHref="/orders"
                    draftLabel="Save as Draft"
                    submitLabel="Create Order"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
