"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

interface ConfirmationDialogProps {
    /** Element that opens the dialog (uncontrolled mode). Omit when using `open`/`onOpenChange`. */
    trigger?: React.ReactElement;
    /** Controlled open state — useful when the opener lives inside a menu that unmounts. */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: "default" | "destructive";
    onConfirm?: () => void;
}

/**
 * Reusable confirmation dialog built on the existing base-ui Dialog.
 * Used for destructive/irreversible actions: delete product, cancel order,
 * cancel delivery, logout. UI only — `onConfirm` fires a toast / navigation.
 *
 * Supports both an uncontrolled `trigger` and a controlled `open`/`onOpenChange`.
 */
export function ConfirmationDialog({
    trigger,
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    variant = "default",
    onConfirm,
}: ConfirmationDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {trigger && <DialogTrigger render={trigger} />}

            <DialogContent showCloseButton={false} className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>
                        {cancelLabel}
                    </DialogClose>

                    <DialogClose
                        render={
                            variant === "destructive" ? (
                                <Button variant="destructive" onClick={onConfirm} />
                            ) : (
                                <Button
                                    className="bg-brand-blue text-white hover:bg-brand-blue-hover"
                                    onClick={onConfirm}
                                />
                            )
                        }
                    >
                        {confirmLabel}
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
