"use client";

import { MapPin } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type MapLocation = { lat: () => number; lng: () => number };
type MapLatLng = MapLocation | { lat: number; lng: number };
type Coordinates = { latitude: number; longitude: number } | null;
type GeolocationErrorCode = 1 | 2 | 3;
type Place = {
    formattedAddress?: string;
    location?: MapLocation;
    fetchFields: (request: { fields: string[] }) => Promise<unknown>;
};
type PlaceAutocompleteElement = HTMLElement & {
    placeholder: string;
    includedRegionCodes?: string[];
};
type MapInstance = {
    addListener: (event: string, listener: (event: { latLng?: MapLocation }) => void) => void;
    panTo: (location: MapLatLng) => void;
};

type MapsApi = {
    Map: new (element: HTMLElement, options: object) => {
        addListener: MapInstance["addListener"];
        panTo: MapInstance["panTo"];
    };
    Geocoder: new () => {
        geocode: (
            request: object,
            callback: (results: Array<{ formatted_address: string }> | null, status: string) => void
        ) => void;
    };
    places: {
        PlaceAutocompleteElement: new (options?: { includedRegionCodes?: string[] }) => PlaceAutocompleteElement;
    };
};

declare global {
    interface Window {
        google?: { maps: MapsApi };
    }
}

let mapsLoader: Promise<MapsApi> | undefined;
const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

function coordinatesFromMapLocation(location: MapLatLng): Coordinates {
    const latitude = typeof location.lat === "function" ? location.lat() : location.lat;
    const longitude = typeof location.lng === "function" ? location.lng() : location.lng;
    return Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude } : null;
}

function loadGoogleMaps(key: string) {
    if (window.google?.maps) return Promise.resolve(window.google.maps);
    if (mapsLoader) return mapsLoader;

    mapsLoader = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places&v=weekly`;
        script.async = true;
        script.onload = () => window.google?.maps ? resolve(window.google.maps) : reject(new Error("Google Maps did not load."));
        script.onerror = () => reject(new Error("Unable to load Google Maps."));
        document.head.appendChild(script);
    });
    return mapsLoader;
}

export function AddressMapPicker({
    onAddressChange,
    searchPlaceholder = "Search location on map...",
}: {
    onAddressChange: (address: string) => void;
    searchPlaceholder?: string;
}) {
    const pickupMapRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<HTMLDivElement>(null);
    const pickupSearchRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);
    const pickupMapInstanceRef = useRef<MapInstance | null>(null);
    const mapsRef = useRef<MapsApi | null>(null);
    const [pickupAddress, setPickupAddress] = useState("Kathmandu Mart, Baneshwor");
    const [pickupCoordinates, setPickupCoordinates] = useState<Coordinates>({ latitude: 27.705, longitude: 85.337 });
    const [deliveryCoordinates, setDeliveryCoordinates] = useState<Coordinates>(null);
    const [isLocating, setIsLocating] = useState(false);
    const [message, setMessage] = useState(
        googleMapsKey
            ? "Search for a location or click the map to set the delivery address."
            : "Google Maps is unavailable because no public Maps API key is configured."
    );

    useEffect(() => {
        if (!googleMapsKey) return;
        if (!pickupMapRef.current || !mapRef.current || !pickupSearchRef.current || !searchRef.current) return;

        let disposed = false;
        loadGoogleMaps(googleMapsKey).then((maps) => {
            if (disposed || !pickupMapRef.current || !mapRef.current || !pickupSearchRef.current || !searchRef.current) return;
            mapsRef.current = maps;
            const pickupMap = new maps.Map(pickupMapRef.current, {
                center: { lat: 27.705, lng: 85.337 },
                zoom: 15,
                disableDefaultUI: true,
                zoomControl: true,
            });
            pickupMapInstanceRef.current = pickupMap;
            const map = new maps.Map(mapRef.current, {
                center: { lat: 27.7172, lng: 85.324 },
                zoom: 13,
                disableDefaultUI: true,
                zoomControl: true,
            });
            const geocoder = new maps.Geocoder();
            pickupMap.addListener("click", ({ latLng }) => {
                if (!latLng) return;
                geocoder.geocode({ location: { lat: latLng.lat(), lng: latLng.lng() } }, (results, status) => {
                    if (status === "OK" && results?.[0]) {
                        setPickupAddress(results[0].formatted_address);
                        setPickupCoordinates({ latitude: latLng.lat(), longitude: latLng.lng() });
                        setMessage("Pickup address selected from the map.");
                    } else {
                        setPickupAddress(`${latLng.lat().toFixed(6)}, ${latLng.lng().toFixed(6)}`);
                        setPickupCoordinates({ latitude: latLng.lat(), longitude: latLng.lng() });
                        setMessage("Pickup point selected. Refine the address manually if needed.");
                    }
                });
            });
            map.addListener("click", ({ latLng }) => {
                if (!latLng) return;
                geocoder.geocode({ location: { lat: latLng.lat(), lng: latLng.lng() } }, (results, status) => {
                    if (status === "OK" && results?.[0]) {
                        onAddressChange(results[0].formatted_address);
                        setDeliveryCoordinates({ latitude: latLng.lat(), longitude: latLng.lng() });
                        setMessage("Address selected from the map. You can still edit it manually below.");
                    } else setMessage("Location selected. Enter the address manually below.");
                });
            });
            const deliveryAutocomplete = new maps.places.PlaceAutocompleteElement({ includedRegionCodes: ["np"] });
            deliveryAutocomplete.placeholder = searchPlaceholder;
            searchRef.current.replaceChildren(deliveryAutocomplete);
            deliveryAutocomplete.addEventListener("gmp-select", async (event) => {
                const place = (event as CustomEvent<{ placePrediction: { toPlace: () => Place } }>).detail.placePrediction.toPlace();
                await place.fetchFields({ fields: ["formattedAddress", "location"] });
                if (place.formattedAddress) onAddressChange(place.formattedAddress);
                const coordinates = place.location ? coordinatesFromMapLocation(place.location) : null;
                if (coordinates) {
                    setDeliveryCoordinates(coordinates);
                    map.panTo({ lat: coordinates.latitude, lng: coordinates.longitude });
                }
                setMessage(place.formattedAddress ? "Address selected. Review or refine it manually below." : "Select a suggested location or enter the address manually.");
            });
            const pickupAutocomplete = new maps.places.PlaceAutocompleteElement({ includedRegionCodes: ["np"] });
            pickupAutocomplete.placeholder = "Search pickup location on map...";
            pickupSearchRef.current.replaceChildren(pickupAutocomplete);
            pickupAutocomplete.addEventListener("gmp-select", async (event) => {
                const place = (event as CustomEvent<{ placePrediction: { toPlace: () => Place } }>).detail.placePrediction.toPlace();
                await place.fetchFields({ fields: ["formattedAddress", "location"] });
                if (place.formattedAddress) setPickupAddress(place.formattedAddress);
                const coordinates = place.location ? coordinatesFromMapLocation(place.location) : null;
                if (coordinates) {
                    setPickupCoordinates(coordinates);
                    pickupMap.panTo({ lat: coordinates.latitude, lng: coordinates.longitude });
                }
                setMessage(place.formattedAddress ? "Pickup address selected. You can refine it manually." : "Select a pickup suggestion or enter the address manually.");
            });
        }).catch(() => setMessage("Google Maps could not be loaded. Enter the delivery address manually below."));
        return () => { disposed = true; };
    }, [onAddressChange, searchPlaceholder]);

    function useCurrentPickupLocation() {
        // This request must run directly from a user click for browsers to show their permission prompt.
        // Google Maps is only needed afterwards to display and reverse-geocode the result.
        if (!window.isSecureContext) {
            setMessage("Location permission requires HTTPS. Open the secure app URL (not an insecure HTTP or IP address), then try again.");
            return;
        }
        if (!navigator.geolocation) {
            setMessage("This browser does not support location. Use a current mobile browser or enter the pickup point manually.");
            return;
        }
        setIsLocating(true);
        setMessage("Getting your current location…");
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const location = { lat: coords.latitude, lng: coords.longitude };
                pickupMapInstanceRef.current?.panTo(location);
                setPickupAddress(`${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`);
                setPickupCoordinates({ latitude: coords.latitude, longitude: coords.longitude });
                if (!mapsRef.current) {
                    setMessage("Current location added. The map is still loading, so the address is shown as coordinates for now.");
                    setIsLocating(false);
                    return;
                }
                const geocoder = new mapsRef.current.Geocoder();
                geocoder.geocode({ location: { lat: coords.latitude, lng: coords.longitude } }, (results, status) => {
                    if (status === "OK" && results?.[0]) {
                        setPickupAddress(results[0].formatted_address);
                        setMessage("Pickup location updated from your current location.");
                    } else setMessage("Current location filled in the pickup input. Refine the address manually if needed.");
                    setIsLocating(false);
                });
            },
            (error) => {
                const messages: Record<GeolocationErrorCode, string> = {
                    1: "Location access is blocked. Allow Location for this site in your browser or phone settings, then tap ‘Use current location’ again.",
                    2: "Your device could not determine a location. Turn on phone Location/GPS and try again.",
                    3: "Location request timed out. Check your GPS/network connection and try again.",
                };
                setMessage(messages[error.code as GeolocationErrorCode] ?? "Could not get your current location. Try again or select it on the map.");
                setIsLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }

    return <div className="space-y-4">
        <input type="hidden" name="pickupAddress" value={pickupAddress} />
        <input type="hidden" name="pickupLatitude" value={pickupCoordinates?.latitude ?? ""} />
        <input type="hidden" name="pickupLongitude" value={pickupCoordinates?.longitude ?? ""} />
        <input type="hidden" name="deliveryLatitude" value={deliveryCoordinates?.latitude ?? ""} />
        <input type="hidden" name="deliveryLongitude" value={deliveryCoordinates?.longitude ?? ""} />
        <div className="overflow-hidden rounded-lg border bg-muted/20">
            <div className="border-b bg-background p-3 dark:bg-input/20"><div className="flex items-center justify-between gap-3"><p className="text-sm font-medium">Pickup Location</p><Button type="button" size="sm" variant="outline" onClick={useCurrentPickupLocation} disabled={isLocating}>{isLocating ? "Getting location…" : "Use current location"}</Button></div><p className="mt-1 text-xs text-muted-foreground">Your browser will ask for location permission when you tap this button.</p><Input value={pickupAddress} onChange={(event) => setPickupAddress(event.target.value)} placeholder="Enter pickup address manually..." className="mt-2" /><div ref={pickupSearchRef} className="mt-2" /></div>
            <div ref={pickupMapRef} className="h-40 bg-muted" aria-label="Pickup location map" />
        </div>
        <div className="overflow-hidden rounded-lg border bg-muted/20">
        <div className="border-b bg-background p-3 dark:bg-input/20">
            <p className="mb-2 text-sm font-medium">Delivery Location</p>
            <div ref={searchRef} />
        </div>
        <div ref={mapRef} className="h-56 bg-muted" aria-label="Delivery address map" />
        <p className="flex gap-2 p-3 text-xs text-muted-foreground"><MapPin className="size-4 shrink-0 text-primary" />{message}</p>
        </div>
    </div>;
}
