import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { kathmanduAreas, vendorProfile } from "@/lib/vendor-data";
import {
    FormField,
    NativeSelect,
    PageTitle,
    TextField,
    VendorCard,
    VendorCardHeader,
} from "@/components/vendor/ui";

const NOTIFICATION_TOGGLES = [
    "Order Notifications",
    "Delivery Notifications",
    "Promotion Notifications",
    "Email Notifications",
];

/**
 * One tab per settings group. Each `fields` entry becomes a text input; `extra`
 * renders the controls unique to that tab.
 *
 * Input `name`s are prefixed with the tab key so the ids stay unique — every
 * tab panel is in the DOM at once, even when hidden.
 */
const TABS = [
    {
        key: "account",
        label: "Account",
        title: "Account Settings",
        description: "The person who signs in and receives store alerts.",
        fields: [
            { label: "Name", value: vendorProfile.owner },
            { label: "Email", value: vendorProfile.email },
            { label: "Phone", value: vendorProfile.phone },
        ],
    },
    {
        key: "business",
        label: "Business",
        title: "Business Settings",
        description: "How your store appears to customers.",
        fields: [
            { label: "Business Name", value: vendorProfile.businessName },
            { label: "Address", value: vendorProfile.address },
            { label: "Opening Time", value: vendorProfile.openingTime },
            { label: "Closing Time", value: vendorProfile.closingTime },
        ],
    },
    {
        key: "notifications",
        label: "Notifications",
        title: "Notification Preferences",
        description: "Choose what you want to be told about.",
        fields: [],
    },
    {
        key: "security",
        label: "Security",
        title: "Security",
        description: "Keep your vendor account protected.",
        fields: [],
    },
    {
        key: "delivery",
        label: "Delivery Preferences",
        title: "Delivery Preferences",
        description: "Defaults applied to every new delivery request.",
        fields: [],
    },
];

function NotificationToggles() {
    return (
        <div className="space-y-1">
            {NOTIFICATION_TOGGLES.map((toggle) => (
                <label
                    key={toggle}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-muted/60"
                >
                    <span>{toggle}</span>
                    <input
                        type="checkbox"
                        defaultChecked
                        className="size-4 accent-brand-blue"
                    />
                </label>
            ))}
        </div>
    );
}

function SecurityControls() {
    return (
        <div className="space-y-4">
            <TextField
                label="Current Password"
                name="security-current-password"
                type="password"
                placeholder="••••••••"
            />
            <TextField
                label="New Password"
                name="security-new-password"
                type="password"
                placeholder="••••••••"
            />
            <Button variant="outline">Change Password</Button>
        </div>
    );
}

function DeliveryControls() {
    return (
        <div className="space-y-4">
            <FormField label="Default Vehicle">
                <NativeSelect
                    aria-label="Default vehicle"
                    className="mt-2 h-9 w-full"
                    options={["Bike", "Van"]}
                />
            </FormField>

            <FormField label="Default Pickup Area">
                <NativeSelect
                    aria-label="Default pickup area"
                    className="mt-2 h-9 w-full"
                    defaultValue={vendorProfile.area}
                    options={[...kathmanduAreas]}
                />
            </FormField>

            <FormField label="Delivery Instructions">
                <Textarea
                    className="mt-2"
                    placeholder="Default delivery instructions for riders"
                />
            </FormField>
        </div>
    );
}

/** The controls unique to a tab, if it has any. */
function TabExtras({ tabKey }: { tabKey: string }) {
    if (tabKey === "notifications") return <NotificationToggles />;
    if (tabKey === "security") return <SecurityControls />;
    if (tabKey === "delivery") return <DeliveryControls />;
    return null;
}

export function SettingsPage() {
    return (
        <>
            <PageTitle
                title="Settings"
                description="Manage account, business and delivery preferences."
            />

            <Tabs defaultValue="account">
                <TabsList className="mb-6 flex h-auto flex-wrap">
                    {TABS.map((tab) => (
                        <TabsTrigger key={tab.key} value={tab.key}>
                            {tab.label}
                        </TabsTrigger>
                    ))}
                </TabsList>

                {TABS.map((tab) => (
                    <TabsContent key={tab.key} value={tab.key}>
                        <VendorCard className="max-w-3xl">
                            <VendorCardHeader
                                title={tab.title}
                                subtitle={tab.description}
                            />

                            <CardContent className="space-y-5">
                                {tab.fields.length > 0 && (
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {tab.fields.map((field) => (
                                            <TextField
                                                key={field.label}
                                                label={field.label}
                                                name={`${tab.key}-${field.label}`}
                                                defaultValue={field.value}
                                            />
                                        ))}
                                    </div>
                                )}

                                <TabExtras tabKey={tab.key} />

                                <div className="border-t pt-5">
                                    <Button>Save Changes</Button>
                                </div>
                            </CardContent>
                        </VendorCard>
                    </TabsContent>
                ))}
            </Tabs>
        </>
    );
}
