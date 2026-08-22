import { Bike, ChevronRight, Truck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatNpr, vendorOrders, vendorProfile } from "@/lib/vendor-data";
import {
    FormField,
    NativeSelect,
    PageTitle,
    TextField,
    VendorCard,
    VendorCardHeader,
} from "@/components/vendor/ui";

const WIZARD_STEPS = [
    "Select Order",
    "Customer",
    "Pickup",
    "Destination",
    "Package",
    "Vehicle",
    "Summary",
    "Confirm",
];

const VEHICLE_OPTIONS = [
    { icon: Bike, name: "Bike", detail: "Up to 15 kg · 35–45 mins · Rs. 150" },
    { icon: Truck, name: "Van", detail: "Up to 500 kg · 50–70 mins · Rs. 450" },
];

/** Progress pills across the top of the wizard; only step 1 is built so far. */
function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
    return (
        <nav
            aria-label="Delivery request steps"
            className="mb-6 flex gap-2 overflow-x-auto pb-1"
        >
            {steps.map((step, index) => (
                <span
                    key={step}
                    aria-current={index === current ? "step" : undefined}
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                        index === current
                            ? "bg-[#2A6CE7] text-white"
                            : "bg-muted text-muted-foreground"
                    }`}
                >
                    {index + 1}. {step}
                </span>
            ))}
        </nav>
    );
}

export function DeliveryCreatePage() {
    return (
        <>
            <PageTitle
                title="Request Delivery"
                description="Create a pickup and delivery request for an order."
            />

            <StepIndicator steps={WIZARD_STEPS} current={0} />

            <VendorCard className="max-w-4xl">
                <VendorCardHeader
                    title="1. Select Order"
                    subtitle="Choose the customer order this delivery belongs to."
                />

                <CardContent className="space-y-5">
                    <FormField label="Order">
                        <NativeSelect
                            name="orderId"
                            aria-label="Order"
                            className="mt-2 h-9 w-full"
                        >
                            {vendorOrders.map((order) => (
                                <option key={order.id}>
                                    {order.id} — {order.customer} (
                                    {formatNpr(order.amount)})
                                </option>
                            ))}
                        </NativeSelect>
                    </FormField>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                            label="Pickup Address"
                            name="pickup"
                            defaultValue={vendorProfile.address}
                        />
                        <TextField
                            label="Destination"
                            name="destination"
                            defaultValue="Thamel, Kathmandu"
                        />
                    </div>

                    <fieldset>
                        <legend className="text-sm font-medium">Vehicle</legend>

                        <div className="mt-2 grid gap-4 sm:grid-cols-2">
                            {VEHICLE_OPTIONS.map((option) => (
                                <Button
                                    key={option.name}
                                    variant="outline"
                                    className="h-auto justify-start p-4 text-left"
                                >
                                    <option.icon
                                        aria-hidden
                                        className="size-6 text-[#2A6CE7]"
                                    />
                                    <span>
                                        <b className="block">{option.name}</b>
                                        <small className="text-muted-foreground">
                                            {option.detail}
                                        </small>
                                    </span>
                                </Button>
                            ))}
                        </div>
                    </fieldset>

                    <FormField label="Special Instructions">
                        <Textarea
                            name="instructions"
                            className="mt-2"
                            placeholder="Special instructions for rider..."
                        />
                    </FormField>

                    <div className="flex justify-end border-t pt-5">
                        <Button>
                            Continue <ChevronRight />
                        </Button>
                    </div>
                </CardContent>
            </VendorCard>
        </>
    );
}
