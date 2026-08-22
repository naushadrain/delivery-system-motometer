"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, Paperclip, Truck, UserCheck, Wrench } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
    Field,
    FieldGrid,
    FileUpload,
    FormActions,
    FormPageHeader,
    FormSection,
    ToggleRow,
    ToggleRowGroup,
    inputClass,
    selectTriggerClass,
} from "@/components/dashboard/form";
import { kathmanduAreas, riders, vehicles } from "@/lib/mock-data";

const vehicleTypes = ["Bike", "Van"];
const ownershipOptions = ["Company-owned", "Rider-owned", "Leased"];
const statusOptions = [
    "Available",
    "Assigned",
    "On Delivery",
    "Maintenance",
    "Inactive",
];

/** Riders who aren't already driving something can take a new vehicle. */
const unassignedRiders = riders.filter(
    (rider) => !vehicles.some((vehicle) => vehicle.assignedRider === rider.name)
);

export default function AddVehiclePage() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [photo, setPhoto] = useState<File | null>(null);
    const [bluebookCopy, setBluebookCopy] = useState<File | null>(null);
    const [insuranceDocument, setInsuranceDocument] = useState<File | null>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        // UI only — stands in for the create-vehicle mutation so the button's
        // loading state is visible. Replace with the real call.
        setIsSubmitting(true);
        timer.current = setTimeout(() => setIsSubmitting(false), 1200);
    }

    return (
        <div className="w-full space-y-6">
            <FormPageHeader
                backHref="/vehicles"
                breadcrumb={[
                    { label: "Management" },
                    { label: "Vehicles", href: "/vehicles" },
                    { label: "Add Vehicle" },
                ]}
                title="Add Vehicle"
                subtitle="Register a vehicle in the fleet with its papers, rider assignment and service schedule."
            />

            <form onSubmit={handleSubmit} className="space-y-5 pb-2">
                <FormSection
                    title="Vehicle Details"
                    description="How this vehicle is identified across dispatch and reports."
                    icon={Truck}
                >
                    <FieldGrid>
                        <Field
                            id="vehicle-number"
                            label="Vehicle Number"
                            required
                            hint="Plate number exactly as printed, including spaces."
                        >
                            <Input
                                id="vehicle-number"
                                name="number"
                                placeholder="e.g. BA 12 PA 3456"
                                required
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="vehicle-type" label="Vehicle Type" required>
                            <Select
                                name="type"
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

                        <Field id="make" label="Make / Brand">
                            <Input
                                id="make"
                                name="make"
                                placeholder="e.g. Honda"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="model" label="Model">
                            <Input
                                id="model"
                                name="model"
                                placeholder="e.g. Shine 125"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="year" label="Manufacture Year">
                            <Input
                                id="year"
                                name="year"
                                type="number"
                                min={1990}
                                step={1}
                                placeholder="e.g. 2023"
                                disabled={isSubmitting}
                                className={`${inputClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                            />
                        </Field>

                        <Field id="colour" label="Colour">
                            <Input
                                id="colour"
                                name="colour"
                                placeholder="e.g. Matte Black"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Registration & Ownership"
                    description="Bluebook details checked before the vehicle can be dispatched."
                    icon={FileText}
                >
                    <FieldGrid>
                        <Field id="bluebook" label="Bluebook Number">
                            <Input
                                id="bluebook"
                                name="bluebookNumber"
                                placeholder="e.g. 03-06-045-12345"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="chassis" label="Chassis Number">
                            <Input
                                id="chassis"
                                name="chassisNumber"
                                placeholder="17-character VIN"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="engine" label="Engine Number">
                            <Input
                                id="engine"
                                name="engineNumber"
                                placeholder="As printed on the bluebook"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="ownership" label="Ownership">
                            <Select
                                name="ownership"
                                defaultValue="Company-owned"
                                disabled={isSubmitting}
                            >
                                <SelectTrigger
                                    id="ownership"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>
                                    {ownershipOptions.map((option) => (
                                        <SelectItem key={option} value={option}>
                                            {option}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            id="registration-expiry"
                            label="Registration Expiry"
                            hint="Bluebook renewal date."
                        >
                            <Input
                                id="registration-expiry"
                                name="registrationExpiry"
                                type="date"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Assignment"
                    description="Who rides it, where it is based and whether dispatch can use it."
                    icon={UserCheck}
                >
                    <FieldGrid>
                        <Field
                            id="assigned-rider"
                            label="Assign Rider"
                            hint="Only riders without a vehicle are listed. This can be set later."
                        >
                            <Select name="assignedRider" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="assigned-rider"
                                    className={selectTriggerClass}
                                >
                                    <SelectValue placeholder="Leave unassigned" />
                                </SelectTrigger>

                                <SelectContent>
                                    {unassignedRiders.map((rider) => (
                                        <SelectItem key={rider.id} value={rider.name}>
                                            {rider.name} — {rider.location}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field id="base-area" label="Base Area">
                            <Select name="location" disabled={isSubmitting}>
                                <SelectTrigger
                                    id="base-area"
                                    className={selectTriggerClass}
                                >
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

                        <Field id="status" label="Status" required>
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
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Service & Insurance"
                    description="Drives the maintenance reminders on the fleet dashboard."
                    icon={Wrench}
                >
                    <FieldGrid>
                        <Field id="last-service" label="Last Service Date">
                            <Input
                                id="last-service"
                                name="lastService"
                                type="date"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="next-service" label="Next Service Due">
                            <Input
                                id="next-service"
                                name="nextService"
                                type="date"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="odometer" label="Odometer Reading">
                            <div className="relative">
                                <Input
                                    id="odometer"
                                    name="odometer"
                                    type="number"
                                    min={0}
                                    step={100}
                                    placeholder="e.g. 12500"
                                    disabled={isSubmitting}
                                    className={`${inputClass} pr-12 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
                                />

                                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-400 dark:text-slate-500">
                                    km
                                </span>
                            </div>
                        </Field>

                        <Field id="insurer" label="Insurance Provider">
                            <Input
                                id="insurer"
                                name="insuranceProvider"
                                placeholder="e.g. Shikhar Insurance"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="policy-number" label="Policy Number">
                            <Input
                                id="policy-number"
                                name="policyNumber"
                                placeholder="e.g. POL-2026-004521"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>

                        <Field id="insurance-expiry" label="Insurance Expiry">
                            <Input
                                id="insurance-expiry"
                                name="insuranceExpiry"
                                type="date"
                                disabled={isSubmitting}
                                className={inputClass}
                            />
                        </Field>
                    </FieldGrid>
                </FormSection>

                <FormSection
                    title="Documents & Dispatch"
                    description="Scans kept on file, plus how this vehicle behaves in dispatch."
                    icon={Paperclip}
                >
                    <FieldGrid>
                        <Field
                            id="vehicle-photo"
                            label="Vehicle Photo"
                            hint="Helps riders identify the vehicle at handover."
                        >
                            <FileUpload
                                id="vehicle-photo"
                                accept="image/*"
                                formats="PNG or JPG"
                                maxSize="2 MB"
                                preview
                                disabled={isSubmitting}
                                file={photo}
                                onFileChange={setPhoto}
                            />
                        </Field>

                        <Field id="bluebook-copy" label="Bluebook Copy">
                            <FileUpload
                                id="bluebook-copy"
                                accept=".pdf,image/*"
                                formats="PDF, PNG or JPG"
                                maxSize="5 MB"
                                disabled={isSubmitting}
                                file={bluebookCopy}
                                onFileChange={setBluebookCopy}
                            />
                        </Field>

                        <Field id="insurance-document" label="Insurance Document">
                            <FileUpload
                                id="insurance-document"
                                accept=".pdf,image/*"
                                formats="PDF, PNG or JPG"
                                maxSize="5 MB"
                                disabled={isSubmitting}
                                file={insuranceDocument}
                                onFileChange={setInsuranceDocument}
                            />
                        </Field>
                    </FieldGrid>

                    <Separator className="my-6 bg-slate-100 dark:bg-slate-800" />

                    <ToggleRowGroup>
                        <ToggleRow
                            id="availableForDispatch"
                            label="Available for dispatch"
                            description="Include this vehicle when auto-assigning deliveries."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="serviceReminders"
                            label="Send service reminders"
                            description="Alert the fleet team two weeks before the next service is due."
                            defaultChecked
                            disabled={isSubmitting}
                        />

                        <ToggleRow
                            id="gpsTracker"
                            label="GPS tracker installed"
                            description="Show this vehicle on the live delivery map."
                            disabled={isSubmitting}
                        />
                    </ToggleRowGroup>
                </FormSection>

                <FormActions
                    note="Fields marked * are required."
                    cancelHref="/vehicles"
                    draftLabel="Save as Draft"
                    submitLabel="Create Vehicle"
                    submitLoadingLabel="Creating…"
                    loading={isSubmitting}
                />
            </form>
        </div>
    );
}
