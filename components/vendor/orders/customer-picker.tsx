"use client";

import { Combobox } from "@base-ui/react/combobox";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { matchesQuery } from "@/lib/vendor-filters";
import type { OrderCustomer } from "@/lib/vendor-order-options";

export function CustomerPicker({ customers, value, onChange }: {
    customers: OrderCustomer[];
    value: OrderCustomer | null;
    onChange: (customer: OrderCustomer | null) => void;
}) {
    if (!customers.length) {
        return <p className="rounded-lg border p-4 text-sm text-muted-foreground">No saved customers yet. Use New Customer to create their first order.</p>;
    }

    return (
        <Combobox.Root<OrderCustomer>
            items={customers}
            value={value}
            onValueChange={onChange}
            itemToStringLabel={(customer) => `${customer.name} · ${customer.phone}`}
            itemToStringValue={(customer) => customer.phone}
            filter={(customer, query) => matchesQuery(query, customer.name, customer.phone, customer.email)}
            openOnInputClick
        >
            <div className="relative">
                <Combobox.Input render={<Input className="pr-9" />} aria-label="Existing customer" placeholder="Search customers by name, phone or email" />
                <Combobox.Trigger type="button" aria-label="Show existing customers" className="absolute inset-y-0 right-0 grid w-9 place-items-center rounded-r-lg text-muted-foreground">
                    <ChevronDown className="size-4" />
                </Combobox.Trigger>
            </div>
            <Combobox.Portal>
                <Combobox.Positioner sideOffset={4} className="z-50 w-[var(--anchor-width)]">
                    <Combobox.Popup className="overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg">
                        <Combobox.Empty className="px-3 py-2 text-sm text-muted-foreground empty:hidden">No matching customers.</Combobox.Empty>
                        <Combobox.List className="max-h-64 overflow-y-auto">
                            {(customer: OrderCustomer) => (
                                <Combobox.Item key={customer.phone} value={customer} className="cursor-default rounded-md px-3 py-2 text-sm data-highlighted:bg-accent data-highlighted:text-accent-foreground">
                                    <span className="block font-medium">{customer.name}</span>
                                    <span className="text-xs text-muted-foreground">{customer.phone}{customer.email ? ` · ${customer.email}` : ""}</span>
                                </Combobox.Item>
                            )}
                        </Combobox.List>
                    </Combobox.Popup>
                </Combobox.Positioner>
            </Combobox.Portal>
        </Combobox.Root>
    );
}
