"use client";

import { useEffect, useRef, useState } from "react";
import { Bike, MapPin, Phone, ShieldCheck, User } from "lucide-react";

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
    FileUpload,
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
import { kathmanduAreas, vehicles } from "@/lib/mock-data";

const genderOptions = ["Male", "Female", "Other"];
const vehicleTypes = ["Bike", "Van"];
const statusOptions = ["Available", "On Delivery", "Offline"];

/** Only vehicles nobody is riding yet can be handed to a new rider. */
const unassignedVehicles = vehicles.filter(
    (vehicle) => vehicle.assignedRider === null
);

export default function AddRiderPage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [photo, setPhoto] = useState<File | null>(null);
    const [licenseDocument, setLicenseDocument] = useState<File | null>(null);
    const [citizenship, setCitizenship] = useState<File | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        // UI only — stands in for the create-rider mutation so the button's
        // loading state is visible. Replace with the real call.
        setIsSubmitting(true);
        timer.current = setTimeout(() => setIsSubmitting(false), 1200);
    }

    return (
        <div className="w-full space-y-6">
            <FormPageHeader
                backHref="/riders"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Riders", href: "/riders" },
                    { label: "Add Rider" },
                ]}
                title="Add Rider"
                subtitle="Onboard a delivery rider with contact details, coverage area, vehicle and documents."
            />

            <form onSubmit={handleSubmit} className="space-y-5 pb-2">
                <FormSection
                    title="Personal Information"
                    description="Basic identity details shown across the dispatch screens."
                    icon={User}
                >
                    <FieldGrid>
                        <Field id="rider-name" label="Full Name" required>
                            <Input
                                id="rider-name"
                                name="name"
                                placeholder="e.g. Amit Sharma"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="dob" label="Date of Birth">
                            <Input
                                id="dob"
                                name="dob"
                                type="date"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="gender" label="Gender">
                            <Select name="gender" disabled={isSubmitting}>
                                <SelectTrigger id="gender" className={selectTriggerClass}>
                                    <SelectValue placeholder="Select gender" />
                                </SelectTrigger>

                                <SelectContent>
                                    {genderOptions.map((gender) => (
                                        <SelectItem key={gender} value={gender}>
                                            {gender}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="photo"
                            label="Profile Photo"
                            hint="Used for the rider avatar customers see while tracking."
                        >
                            <FileUpload
                                id="photo"
                                accept="image/*"
                                formats="PNG or JPG, square"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                                file={photo}
                                onFileChange={setPhoto}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Contact & Emergency"
                    description="How dispatch reaches the rider, and who to call if something goes wrong."
                    icon={Phone}
                >
                    <FieldGrid>
                        <Field
                            id="phone"
                            label="Phone Number"
                            required
                            hint="Doubles as the rider's app login."
                        >
                            <Input
                                id="phone"
                                name="phone"
                                type="tel"
                                placeholder="+977 98XX XXXXX"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="email" label="Email Address">
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="rider@motometer.com"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="emergency-name" label="Emergency Contact Name">
                            <Input
                                id="emergency-name"
                                name="emergencyName"
                                placeholder="e.g. Sita Sharma"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="emergency-phone" label="Emergency Contact Phone">
                            <Input
                                id="emergency-phone"
                                name="emergencyPhone"
                                type="tel"
                                placeholder="+977 98XX XXXXX"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Address & Coverage"
                    description="The area this rider is dispatched from by default."
                    icon={MapPin}
                >
                    <FieldGrid>
                        <Field id="area" label="Assigned Area" required>
                            <Select name="location" disabled={isSubmitting}>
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

                        <Field id="city" label="City">
                            <Input
                                id="city"
                                name="city"
                                defaultValue="Kathmandu"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="street" label="Street / Locality">
                            <Input
                                id="street"
                                name="street"
                                placeholder="e.g. Mid-Baneshwor Road"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="landmark" label="Nearby Landmark">
                            <Input
                                id="landmark"
                                name="landmark"
                                placeholder="e.g. Beside Shanti Chowk"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            id="full-address"
                            label="Full Address"
                            className={fullSpan}
                            hint="Permanent address as written on the rider's ID document."
                        >
                            <Textarea
                                id="full-address"
                                name="address"
                                placeholder="House / building number, ward, street and district."
                                disabled={isSubmitting}
                                className={textareaClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Vehicle & License"
                    description="What the rider drives, and the paperwork that clears them to drive it."
                    icon={Bike}
                >
                    <FieldGrid>
                        <Field id="vehicle-type" label="Vehicle Type" required>
                            <Select
                                name="vehicleType"
                                defaultValue="Bike"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger
                                    id="vehicle-type"
                                    className={selectTriggerClass}
                                >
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

                        <Field
                            id="assigned-vehicle"
                            label="Assign Vehicle"
                            hint="Only unassigned vehicles are listed. This can be set later."
                        >
                            <Select name="vehicleNumber" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="assigned-vehicle"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue placeholder="Select a vehicle" />
                                </SelectTrigger>

                                <SelectContent>
                                    {unassignedVehicles.map((vehicle) => (
                                        <SelectItem
                                            key={vehicle.id}
                                            value={vehicle.number}
                                        >
                                            {vehicle.number} — {vehicle.type}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="license-number" label="License Number" required>
                            <Input
                                id="license-number"
                                name="licenseNumber"
                                placeholder="e.g. 03-06-00123456"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="license-expiry" label="License Expiry">
                            <Input
                                id="license-expiry"
                                name="licenseExpiry"
                                type="date"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field
                            id="license-document"
                            label="Driving License"
                            className="xl:col-start-1"
                        >
                            <FileUpload
                                id="license-document"
                                accept=".pdf,image/*"
                                formats="PDF, PNG or JPG"
                                maxSize="5 MB"
                                disabled={isSubmitting}
                                file={licenseDocument}
                                onFileChange={setLicenseDocument}
                            />
                        </Field>

                        <Field id="citizenship" label="Citizenship / ID Document">
                            <FileUpload
                                id="citizenship"
                                accept=".pdf,image/*"
                                formats="PDF, PNG or JPG"
                                maxSize="5 MB"
                                disabled={isSubmitting}
                                file={citizenship}
                                onFileChange={setCitizenship}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Account & Availability"
                    description="Shift window, payout rate and what this rider is allowed to do."
                    icon={ShieldCheck}
                >
                    <FieldGrid>
                        <Field id="status" label="Account Status" required>
                            <Select
                                name="status"
                                defaultValue="Available"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger id="status" className={selectTriggerClass}>
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {statusOptions.map((status) => (
                                        <SelectItem key={status} value={status}>
                                            {status}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="delivery-rate"
                            label="Per-Delivery Rate"
                            hint="Paid to the rider for each completed delivery."
                        >
                            <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    Rs.
                                </span>

                                <Input
                                    id="delivery-rate"
                                    name="deliveryRate"
                                    type="number"
                                    min={0}
                                    step={5}
                                    defaultValue="60"
                                    disabled={isSubmitting}
                                    className={`${inputClass} pl-11 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                                />
                            </div>
                        </Field>

                        <Field id="shift-start" label="Shift Start">
                            <Input
                                id="shift-start"
                                name="shiftStart"
                                type="time"
                                defaultValue="09:00"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="shift-end" label="Shift End">
                            <Input
                                id="shift-end"
                                name="shiftEnd"
                                type="time"
                                defaultValue="18:00"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>

                    <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />

                    <ToggleRowGroup>
                        <ToggleRow
                            id="sendWelcomeSms"
                            label="Send welcome SMS"
                            description="Text the rider their app login details once the account is created."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="allowCashCollection"
                            label="Allow cash collection"
                            description="Let this rider accept cash-on-delivery payments from customers."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="nightDeliveries"
                            label="Available for night deliveries"
                            description="Include this rider in the dispatch pool after 8:00 PM."
                            disabled={isSubmitting}
                        />
                    </ToggleRowGroup>
                </FormSection>

                <FormActions
                    note="Fields marked * are required."
                    cancelHref="/riders"
                    draftLabel="Save as Draft"
                    submitLabel="Create Rider"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
