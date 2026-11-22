"use client";

import { useState } from "react";
import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/dashboard/page-header";

function Field({
    id,
    label,
    children,
}: {
    id: string;
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
        </div>
    );
}

function NotificationToggle({
    id,
    label,
    description,
    defaultChecked = false,
}: {
    id: string;
    label: string;
    description: string;
    defaultChecked?: boolean;
}) {
    return (
        <div className="flex items-start justify-between gap-4 py-3">
            <div>
                <Label htmlFor={id} className="text-sm font-medium">
                    {label}
                </Label>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {description}
                </p>
            </div>

            <Checkbox id={id} defaultChecked={defaultChecked} />
        </div>
    );
}

export default function SettingsPage() {
    const [timezone, setTimezone] = useState("Asia/Kathmandu");
    const [currency, setCurrency] = useState("NPR");

    return (
        <div className="space-y-6">
            <PageHeader
                eyebrow="System"
                title="Settings"
                subtitle="Manage your platform preferences and account details."
            />

            <Card className="border-slate-200 shadow-sm dark:border-slate-800 dark:bg-card">
                <CardContent>
                    <Tabs defaultValue="general">
                        <TabsList>
                            <TabsTrigger value="general">General</TabsTrigger>
                            <TabsTrigger value="profile">Profile</TabsTrigger>
                            <TabsTrigger value="notifications">Notifications</TabsTrigger>
                            <TabsTrigger value="security">Security</TabsTrigger>
                        </TabsList>

                        {/* General */}
                        <TabsContent value="general" className="mt-6 space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field id="company-name" label="Company Name">
                                    <Input id="company-name" defaultValue="BAK Capitals Nepal" />
                                </Field>

                                <Field id="support-email" label="Support Email">
                                    <Input id="support-email" type="email" defaultValue="support@motometer.com" />
                                </Field>

                                <Field id="timezone" label="Timezone">
                                    <Select value={timezone} onValueChange={(v) => setTimezone(v as string)}>
                                        <SelectTrigger id="timezone" className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Asia/Kathmandu">Asia/Kathmandu (GMT+5:45)</SelectItem>
                                            <SelectItem value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</SelectItem>
                                            <SelectItem value="UTC">UTC</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>

                                <Field id="currency" label="Currency">
                                    <Select value={currency} onValueChange={(v) => setCurrency(v as string)}>
                                        <SelectTrigger id="currency" className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="NPR">Nepalese Rupee (Rs.)</SelectItem>
                                            <SelectItem value="USD">US Dollar ($)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </div>

                            <Separator />

                            <div className="flex justify-end">
                                <Button className="bg-brand-blue hover:bg-brand-blue-hover">
                                    <Save className="mr-2 h-4 w-4" />
                                    Save Changes
                                </Button>
                            </div>
                        </TabsContent>

                        {/* Profile */}
                        <TabsContent value="profile" className="mt-6 space-y-5">
                            <div className="flex items-center gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-navy to-brand-cyan text-lg font-bold text-white">
                                    AD
                                </div>

                                <Button variant="outline">Change Photo</Button>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field id="full-name" label="Full Name">
                                    <Input id="full-name" defaultValue="Admin User" />
                                </Field>

                                <Field id="role" label="Role">
                                    <Input id="role" defaultValue="Super Admin" disabled />
                                </Field>

                                <Field id="email" label="Email Address">
                                    <Input id="email" type="email" defaultValue="admin@motometer.com" />
                                </Field>

                                <Field id="phone" label="Phone Number">
                                    <Input id="phone" defaultValue="+977 98410 00000" />
                                </Field>
                            </div>

                            <Separator />

                            <div className="flex justify-end">
                                <Button className="bg-brand-blue hover:bg-brand-blue-hover">
                                    <Save className="mr-2 h-4 w-4" />
                                    Save Changes
                                </Button>
                            </div>
                        </TabsContent>

                        {/* Notifications */}
                        <TabsContent value="notifications" className="mt-6">
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                <NotificationToggle
                                    id="notify-orders"
                                    label="New order alerts"
                                    description="Get notified when a new order is placed."
                                    defaultChecked
                                />
                                <NotificationToggle
                                    id="notify-deliveries"
                                    label="Delivery status updates"
                                    description="Get notified on delivery status changes."
                                    defaultChecked
                                />
                                <NotificationToggle
                                    id="notify-vendors"
                                    label="Vendor registrations"
                                    description="Get notified when a new vendor signs up."
                                />
                                <NotificationToggle
                                    id="notify-maintenance"
                                    label="Vehicle maintenance reminders"
                                    description="Get notified when a vehicle is due for service."
                                    defaultChecked
                                />
                            </div>

                            <Separator className="my-5" />

                            <div className="flex justify-end">
                                <Button className="bg-brand-blue hover:bg-brand-blue-hover">
                                    <Save className="mr-2 h-4 w-4" />
                                    Save Changes
                                </Button>
                            </div>
                        </TabsContent>

                        {/* Security */}
                        <TabsContent value="security" className="mt-6 space-y-5">
                            <div className="grid gap-5 sm:grid-cols-2">
                                <Field id="current-password" label="Current Password">
                                    <Input id="current-password" type="password" placeholder="••••••••" />
                                </Field>

                                <div />

                                <Field id="new-password" label="New Password">
                                    <Input id="new-password" type="password" placeholder="••••••••" />
                                </Field>

                                <Field id="confirm-password" label="Confirm New Password">
                                    <Input id="confirm-password" type="password" placeholder="••••••••" />
                                </Field>
                            </div>

                            <Separator />

                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium">Two-Factor Authentication</p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Add an extra layer of security to your account.
                                    </p>
                                </div>

                                <Checkbox id="two-factor" />
                            </div>

                            <Separator />

                            <div className="flex justify-end">
                                <Button className="bg-brand-blue hover:bg-brand-blue-hover">
                                    <Save className="mr-2 h-4 w-4" />
                                    Update Security
                                </Button>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
