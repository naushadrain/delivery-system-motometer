"use client";

import type { ComponentProps, FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { NativeSelect, PageTitle, VendorCard, VendorCardHeader } from "@/components/vendor/ui";
import { authFetch, clearStoredAuth } from "@/lib/auth-client";
import type { VendorSettings } from "@/lib/vendor-settings";

const settingsUrl = "/api/vendor/settings";
const sections = [
    { id: "account", title: "Account" },
    { id: "business", title: "Business" },
    { id: "notifications", title: "Notifications" },
    { id: "security", title: "Security" },
    { id: "delivery", title: "Delivery Preferences" },
] as const;
type Section = (typeof sections)[number]["id"];

const notificationFields = [
    ["orderNotifications", "Order alerts"],
    ["deliveryNotifications", "Delivery alerts"],
    ["paymentNotifications", "Payment alerts"],
] as const;

type SettingsResponse = {
    settings?: VendorSettings;
    message?: string;
    openOrderCount?: number;
    signInAgain?: boolean;
};

function Field({ label, ...props }: ComponentProps<typeof Input> & { label: string }) {
    return (
        <label className="grid gap-2 text-sm font-medium">
            {label}
            <Input {...props} />
        </label>
    );
}

function CurrentPassword() {
    return <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" required />;
}

function SettingsFields({ section, settings }: { section: Section; settings: VendorSettings }) {
    switch (section) {
        case "account":
            return (
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Name" name="name" defaultValue={settings.user.name} autoComplete="name" required maxLength={100} />
                    <Field label="Email" type="email" value={settings.user.email} readOnly />
                    <Field label="Phone" name="phone" type="tel" defaultValue={settings.user.phone ?? ""} autoComplete="tel" required />
                    <CurrentPassword />
                </div>
            );
        case "business":
            return (
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Business name" name="businessName" defaultValue={settings.businessName} required maxLength={150} />
                    <Field label="Business address" name="address" defaultValue={settings.address} required maxLength={255} />
                    <Field label="Store name" name="storeName" defaultValue={settings.storeName} required maxLength={150} />
                    <Field label="Store address" name="storeAddress" defaultValue={settings.storeAddress} required maxLength={255} />
                    <Field label="Opening time" name="openingTime" type="time" defaultValue={settings.openingTime?.padStart(5, "0") ?? ""} />
                    <Field label="Closing time" name="closingTime" type="time" defaultValue={settings.closingTime?.padStart(5, "0") ?? ""} />
                </div>
            );
        case "notifications":
            return (
                <fieldset className="space-y-2">
                    <legend className="mb-2 text-sm text-muted-foreground">Choose the alerts shown in your vendor portal.</legend>
                    {notificationFields.map(([name, label]) => (
                        <label key={name} className="flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-sm">
                            {label}
                            <input name={name} type="checkbox" defaultChecked={settings[name]} className="size-4 accent-brand-blue" />
                        </label>
                    ))}
                </fieldset>
            );
        case "security":
            return (
                <div className="grid gap-4">
                    <CurrentPassword />
                    <Field label="New password" name="newPassword" type="password" autoComplete="new-password" required minLength={8} />
                    <Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} />
                </div>
            );
        case "delivery":
            return (
                <div className="grid gap-4">
                    <label className="grid gap-2 text-sm font-medium">
                        Default vehicle
                        <NativeSelect name="defaultVehicle" defaultValue={settings.defaultVehicle}>
                            <option value="BIKE">Bike</option>
                            <option value="VAN">Van</option>
                        </NativeSelect>
                    </label>
                    <Field label="Default pickup address" name="defaultPickupAddress" defaultValue={settings.defaultPickupAddress ?? ""} placeholder={settings.storeAddress} maxLength={255} />
                    <label className="grid gap-2 text-sm font-medium">
                        Delivery instructions
                        <Textarea name="deliveryInstructions" defaultValue={settings.deliveryInstructions ?? ""} maxLength={500} />
                    </label>
                </div>
            );
    }
}

async function requestSettings(init: RequestInit) {
    const response = await authFetch(settingsUrl, { cache: "no-store", ...init });
    const data: SettingsResponse = await response.json().catch(() => ({}));
    return { ok: response.ok, data };
}

export function SettingsPage() {
    const router = useRouter();
    const [settings, setSettings] = useState<VendorSettings>();
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState<Section | "delete" | null>(null);
    const [error, setError] = useState("");
    const [formRevision, setFormRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        void requestSettings({ signal: controller.signal }).then(({ ok, data }) => {
            if (controller.signal.aborted) return;
            if (ok && data.settings) setSettings(data.settings);
            else setError(data.message ?? "Could not load settings.");
        }).catch(() => {
            if (!controller.signal.aborted) setError("Could not load settings.");
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, []);

    async function refreshSettings() {
        setLoading(true);
        setError("");
        try {
            const { ok, data } = await requestSettings({});
            if (!ok || !data.settings) throw new Error(data.message ?? "Could not load settings.");
            setSettings(data.settings);
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Could not load settings.");
        } finally {
            setLoading(false);
        }
    }

    async function submit(event: FormEvent<HTMLFormElement>, section: Section | "delete") {
        event.preventDefault();
        if (busy) return;
        const form = new FormData(event.currentTarget);
        const payload = section === "notifications"
            ? { section, ...Object.fromEntries(notificationFields.map(([name]) => [name, form.has(name)])) }
            : { section, ...Object.fromEntries(form) };

        setBusy(section);
        setError("");
        try {
            const { ok, data } = await requestSettings({
                method: section === "delete" ? "DELETE" : "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!ok) {
                if (data.openOrderCount !== undefined) {
                    const openOrderCount = data.openOrderCount;
                    setSettings((current) => current && { ...current, openOrderCount });
                }
                throw new Error(data.message ?? "Could not save your changes.");
            }
            toast.add({ title: data.message ?? "Settings saved.", type: "success" });
            if (section === "delete" || data.signInAgain) {
                clearStoredAuth();
                router.replace("/login");
                return;
            }
            if (data.settings) setSettings(data.settings);
            setFormRevision((revision) => revision + 1);
            if (section === "account" || section === "business") router.refresh();
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Could not save your changes.");
        } finally {
            setBusy(null);
        }
    }

    return (
        <>
            <PageTitle title="Settings" description="Manage your vendor account, store details and delivery preferences." />
            {error && <p role="alert" className="mb-4 max-w-3xl rounded-lg border border-destructive/30 p-3 text-sm text-destructive">{error}</p>}
            {!settings && (loading
                ? <p role="status" className="text-sm text-muted-foreground">Loading settings…</p>
                : <Button variant="outline" onClick={() => void refreshSettings()}>Try again</Button>)}

            {settings && (
                <Tabs defaultValue="account" onValueChange={() => setError("")}>
                    <TabsList className="mb-6 flex h-auto flex-wrap">
                        {sections.map(({ id, title }) => <TabsTrigger key={id} value={id}>{title}</TabsTrigger>)}
                        <TabsTrigger value="delete">Delete account</TabsTrigger>
                    </TabsList>
                    {sections.map(({ id, title }) => (
                        <TabsContent key={id} value={id} className="space-y-4">
                            <VendorCard className="max-w-3xl">
                                <VendorCardHeader title={title} />
                                <CardContent>
                                    <form key={formRevision} className="space-y-5" onSubmit={(event) => void submit(event, id)}>
                                        <fieldset disabled={busy !== null}>
                                            <SettingsFields section={id} settings={settings} />
                                        </fieldset>
                                        <Button type="submit" disabled={busy !== null}>
                                            {busy === id ? "Saving…" : id === "security" ? "Change password" : "Save changes"}
                                        </Button>
                                    </form>
                                </CardContent>
                            </VendorCard>
                        </TabsContent>
                    ))}
                    <TabsContent value="delete">
                        <VendorCard className="max-w-3xl border border-destructive/30">
                            <VendorCardHeader
                                title="Delete vendor account"
                                subtitle="Deleting your account signs you out and disables vendor access. Your account and order records are retained."
                            />
                            <CardContent className="space-y-4">
                                {settings.openOrderCount > 0 ? (
                                    <>
                                        <p className="text-sm" role="status">
                                            {settings.openOrderCount === 1
                                                ? "Complete or cancel your 1 open order before deleting your account."
                                                : `Complete or cancel all ${settings.openOrderCount} open orders before deleting your account.`}
                                        </p>
                                        <Button variant="outline" disabled={loading || busy !== null} onClick={() => void refreshSettings()}>
                                            {loading ? "Checking…" : "Refresh order status"}
                                        </Button>
                                    </>
                                ) : (
                                    <form className="grid gap-4" onSubmit={(event) => void submit(event, "delete")}>
                                        <fieldset className="grid gap-4 sm:grid-cols-2" disabled={busy !== null}>
                                            <CurrentPassword />
                                            <Field label="Type DELETE to confirm" name="confirmation" required autoComplete="off" />
                                        </fieldset>
                                        <Button type="submit" variant="destructive" className="w-fit" disabled={busy !== null}>
                                            {busy === "delete" ? "Deleting…" : "Delete account"}
                                        </Button>
                                    </form>
                                )}
                            </CardContent>
                        </VendorCard>
                    </TabsContent>
                </Tabs>
            )}
        </>
    );
}
