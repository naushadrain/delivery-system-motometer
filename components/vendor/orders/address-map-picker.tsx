"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authFetch } from "@/lib/auth-client";
import type { OrderLocation } from "@/lib/vendor-order-options";
import { kathmandu, LocationMap, type Coordinates } from "./location-map";

type Suggestion = {
    id: string;
    name: string;
    district?: string | null;
    province?: string | null;
    municipality?: string | null;
    ward?: string | number | null;
};

async function lookup<T>(operation: string, point: Coordinates, signal: AbortSignal, fields: Record<string, string> = {}) {
    const params = new URLSearchParams({ operation, lat: String(point.latitude), lng: String(point.longitude), ...fields });
    const response = await authFetch(`/api/vendor/locations?${params}`, { signal });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message ?? "Location lookup failed.");
    return result as T;
}

export function AddressMapPicker({ label, value, onChange, searchEnabled, searchOrigin = kathmandu, allowGeolocation = false, error }: {
    label: string;
    value: OrderLocation;
    onChange: (value: OrderLocation) => void;
    searchEnabled: boolean;
    searchOrigin?: Coordinates;
    allowGeolocation?: boolean;
    error?: string;
}) {
    const addressId = useId();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<{ query: string; suggestions?: Suggestion[]; error?: string }>();
    const [message, setMessage] = useState("");
    const [locating, setLocating] = useState(false);
    const pending = useRef<AbortController | null>(null);
    const { latitude, longitude } = searchOrigin;
    const search = query.trim();
    const matches = results?.query === search ? results : undefined;

    useEffect(() => {
        if (!searchEnabled || search.length < 3) return;
        const controller = new AbortController();
        const timer = window.setTimeout(async () => {
            try {
                const { suggestions } = await lookup<{ suggestions: Suggestion[] }>("suggest", { latitude, longitude }, controller.signal, { q: search });
                if (!controller.signal.aborted) setResults({ query: search, suggestions });
            } catch (error) {
                if (!controller.signal.aborted) {
                    setResults({ query: search, error: error instanceof Error ? error.message : "Could not search for addresses." });
                }
            }
        }, 300);
        return () => { window.clearTimeout(timer); controller.abort(); };
    }, [search, searchEnabled, latitude, longitude]);

    useEffect(() => () => pending.current?.abort(), []);

    function startLookup() {
        pending.current?.abort();
        const controller = new AbortController();
        pending.current = controller;
        return controller.signal;
    }

    async function applyPoint(point: Coordinates, signal: AbortSignal) {
        const coordinates = `${point.latitude.toFixed(6)}, ${point.longitude.toFixed(6)}`;
        setQuery("");
        onChange({ ...point, address: coordinates });
        setMessage("Pin selected.");
        if (!searchEnabled) return;
        try {
            const { address } = await lookup<{ address: string }>("reverse", point, signal);
            if (signal.aborted) return;
            if (address) onChange({ ...point, address });
            else setMessage("Pin selected. Enter an address if needed.");
        } catch {
            if (!signal.aborted) setMessage("Pin selected. GalliMaps could not look up its address.");
        }
    }

    async function selectSuggestion(suggestion: Suggestion) {
        const signal = startLookup();
        setLocating(false);
        setQuery("");
        setMessage("Finding the map pin…");
        const fields = { q: suggestion.name };
        const { district, municipality, province, ward } = suggestion;
        const address = [...new Set([suggestion.name, municipality, district].filter(Boolean))].join(", ");
        // Keep the selected text usable even if this search result has no point.
        onChange({ address, latitude: null, longitude: null });
        try {
            const location = await lookup<OrderLocation>("search", searchOrigin, signal, {
                ...fields, district: district ?? "", municipality: municipality ?? "", province: province ?? "", ward: String(ward ?? ""),
            });
            if (signal.aborted) return;
            onChange({ ...location, address });
            setMessage("Address and pin selected.");
        } catch (error) {
            if (!signal.aborted) setMessage(error instanceof Error ? error.message : "Could not find the map pin.");
        }
    }

    function useCurrentLocation() {
        if (!window.isSecureContext || !navigator.geolocation) {
            setMessage("Current location requires a browser with location access over HTTPS.");
            return;
        }
        const signal = startLookup();
        setLocating(true);
        setMessage("Getting your current location…");
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                if (signal.aborted) return;
                setLocating(false);
                void applyPoint({ latitude: coords.latitude, longitude: coords.longitude }, signal);
            },
            (error) => {
                if (signal.aborted) return;
                setLocating(false);
                setMessage(error.code === 1 ? "Location permission is blocked. Allow location access or choose a point on the map." : "Could not get your current location. Choose a point on the map.");
            },
            { enableHighAccuracy: true, timeout: 10_000 },
        );
    }

    return (
        <div className="overflow-hidden rounded-lg border bg-muted/20">
            <div className="space-y-3 border-b bg-background p-3 dark:bg-input/20">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor={addressId} className="text-sm font-medium">{label}</label>
                    {allowGeolocation && <Button type="button" size="sm" variant="outline" onClick={useCurrentLocation} disabled={locating}>Use current location</Button>}
                </div>
                <Input id={addressId} value={value.address} aria-invalid={Boolean(error)} onChange={(event) => {
                    pending.current?.abort();
                    setLocating(false);
                    setMessage("");
                    onChange({ address: event.target.value, latitude: null, longitude: null });
                }} placeholder="Enter an address or choose a map pin" />
                {error && <p className="text-xs text-destructive">{error}</p>}
                {searchEnabled ? (
                    <div className="space-y-2">
                        <Input value={query} onChange={(event) => {
                            setResults(undefined);
                            setQuery(event.target.value);
                        }} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
                            aria-label={`Search ${label.toLowerCase()} with GalliMaps`} maxLength={250} placeholder="Search address or landmark with GalliMaps" />
                        {search.length >= 3 && (matches?.suggestions?.length ? (
                            <ul className="max-h-48 overflow-y-auto rounded-lg border bg-popover">
                                {matches.suggestions.map((suggestion) => (
                                    <li key={suggestion.id}>
                                        <button type="button" className="w-full px-3 py-2 text-left text-sm hover:bg-accent focus-visible:bg-accent"
                                            onClick={() => void selectSuggestion(suggestion)}>
                                            {suggestion.name}
                                            <span className="block text-xs text-muted-foreground">{[suggestion.municipality, suggestion.district].filter(Boolean).join(", ")}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : <p role="status" className="text-xs text-muted-foreground">{matches?.error ?? (matches ? "No matching addresses." : "Searching GalliMaps…")}</p>)}
                    </div>
                ) : <p className="text-xs text-muted-foreground">GalliMaps search is unavailable. You can enter an address or select a map pin.</p>}
            </div>
            <LocationMap label={`${label} map`} latitude={value.latitude} longitude={value.longitude} onPick={(point) => {
                setLocating(false);
                void applyPoint(point, startLookup());
            }} />
            {message && <p role="status" className="px-3 py-2 text-xs text-muted-foreground">{message}</p>}
        </div>
    );
}
