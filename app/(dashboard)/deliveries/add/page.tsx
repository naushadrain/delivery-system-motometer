"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, MapPin, Package, UserCheck } from "lucide-react";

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
import {
    customers,
    kathmanduAreas,
    orders,
    riders,
    vendors,
} from "@/lib/mock-data";

const vehicleTypes = ["Bike", "Van"];
const deliveryStatuses = ["Pending", "Assigned", "On the Way", "Delivered"];
const priorities = ["Standard", "Express", "Scheduled"];

/** Riders dispatch can hand a new job to right now. */
const availableRiders = riders.filter((rider) => rider.status !== "Offline");

const numberClass = `${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;

export default function AddDeliveryPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        // UI only — stands in for the create-delivery mutation so the button's
        // loading state is visible. Replace with the real call.
        setIsSubmitting(true);
        timer.current = setTimeout(() => setIsSubmitting(false), 1200);
    }

    return (
        <div className="w-full space-y-6">
            <FormPageHeader
                backHref="/deliveries"
                breadcrumb={[
                    { label: "Operations" },
                    { label: "Deliveries", href: "/deliveries" },
                    { label: "Create Delivery" },
                ]}
                title="Create Delivery"
                subtitle="Raise a dispatch job, pick the route and assign a rider and vehicle."
            />

            <form onSubmit={handleSubmit} className="space-y-5 pb-2">
                <FormSection
                    title="Order & Parties"
                    description="Which order this delivery is for, and who is involved."
                    icon={Package}
                >
                    <FieldGrid>
                        <Field
                            id="order"
                            label="Linked Order"
                            hint="Leave blank for an ad-hoc delivery with no order behind it."
                        >
                            <Select name="orderId" disabled={isSubmitting}>
                                <SelectTrigger id="order" className={selectTriggerClass}>
                                    <SelectValue placeholder="Select an order" />
                                </SelectTrigger>

                                <SelectContent>
                                    {orders.map((order) => (
                                        <SelectItem key={order.id} value={order.id}>
                                            {order.id} — {order.customer}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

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
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Route"
                    description="Where the rider collects the parcel and where it goes."
                    icon={MapPin}
                >
                    <FieldGrid>
                        <Field id="pickup" label="Pickup Area" required>
                            <Select name="pickup" disabled={isSubmitting}>
                                <SelectTrigger id="pickup" className={selectTriggerClass}>
                                    <SelectValue placeholder="Select pickup area" />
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

                        <Field id="destination" label="Destination Area" required>
                            <Select name="destination" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="destination"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue placeholder="Select destination area" />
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

                        <Field id="distance" label="Distance">
                            <div className="relative">
                                <Input
                                    id="distance"
                                    name="distance"
                                    type="number"
                                    min={0}
                                    step={0.5}
                                    placeholder="6.5"
                                    disabled={isSubmitting}
                                    className={`${numberClass} pr-11`}
                                />

                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    km
                                </span>
                            </div>
                        </Field>

                        <Field
                            id="pickup-address"
                            label="Pickup Address"
                            className={fullSpan}
                        >
                            <Textarea
                                id="pickup-address"
                                name="pickupAddress"
                                placeholder="Store name, street and any collection instructions."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>

                        <Field
                            id="drop-address"
                            label="Drop-off Address"
                            className={fullSpan}
                        >
                            <Textarea
                                id="drop-address"
                                name="dropAddress"
                                placeholder="House / building number, ward, street and landmark."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Rider & Vehicle"
                    description="Who carries this delivery. Both can be assigned later."
                    icon={UserCheck}
                >
                    <FieldGrid>
                        <Field
                            id="rider"
                            label="Assign Rider"
                            hint="Only riders who are online are listed."
                        >
                            <Select name="rider" disabled={isSubmitting}>
                                <SelectTrigger id="rider" className={selectTriggerClass}>
                                    <SelectValue placeholder="Auto-assign nearest rider" />
                                </SelectTrigger>

                                <SelectContent>
                                    {availableRiders.map((rider) => (
                                        <SelectItem key={rider.id} value={rider.name}>
                                            {rider.name} — {rider.location} (
                                            {rider.status})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="vehicle" label="Vehicle Type" required>
                            <Select
                                name="vehicle"
                                defaultValue="Bike"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger id="vehicle" className={selectTriggerClass}>
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {vehicleTypes.map((type) => (
                                        <SelectItem key={type} value={type}>
                                            {type}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="status" label="Delivery Status" required>
                            <Select
                                name="status"
                                defaultValue="Pending"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger id="status" className={selectTriggerClass}>
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {deliveryStatuses.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Schedule & Charges"
                    description="When it needs to arrive and what it costs."
                    icon={Clock}
                >
                    <FieldGrid>
                        <Field id="priority" label="Priority" required>
                            <Select
                                name="priority"
                                defaultValue="Standard"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger
                                    id="priority"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {priorities.map((priority) => (
                                        <SelectItem key={priority} value={priority}>
                                            {priority}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="eta"
                            label="Expected Duration"
                            hint="Shown to the customer as the ETA."
                        >
                            <div className="relative">
                                <Input
                                    id="eta"
                                    name="eta"
                                    type="number"
                                    min={0}
                                    step={5}
                                    defaultValue="30"
                                    disabled={isSubmitting}
                                    className={`${numberClass} pr-14`}
                                />

                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    mins
                                </span>
                            </div>
                        </Field>

                        <Field id="pickup-time" label="Pickup Time">
                            <Input
                                id="pickup-time"
                                name="pickupTime"
                                type="time"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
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

                        <Field id="cod-amount" label="COD Amount to Collect">
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    Rs.
                                </span>

                                <Input
                                    id="cod-amount"
                                    name="codAmount"
                                    type="number"
                                    min={0}
                                    step={10}
                                    placeholder="0"
                                    disabled={isSubmitting}
                                    className={`${numberClass} pl-11`}
                                />
                            </div>
                        </Field>

                        <Field
                            id="instructions"
                            label="Rider Instructions"
                            className={fullSpan}
                        >
                            <Textarea
                                id="instructions"
                                name="instructions"
                                placeholder="e.g. Fragile parcel, call on arrival, gate code 4501."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>

                    <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />

                    <ToggleRowGroup>
                        <ToggleRow
                            id="notifyRider"
                            label="Notify rider"
                            description="Push this job to the rider's app as soon as it's created."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="notifyCustomer"
                            label="Send tracking link"
                            description="Text the customer a live tracking link for this delivery."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="requireProofOfDelivery"
                            label="Require proof of delivery"
                            description="Rider must capture a photo or signature at drop-off."
                            disabled={isSubmitting}
                        />
                    </ToggleRowGroup>
                </FormSection>

                <FormActions
                    note="Fields marked * are required."
                    cancelHref="/deliveries"
                    draftLabel="Save as Draft"
                    submitLabel="Create Delivery"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
