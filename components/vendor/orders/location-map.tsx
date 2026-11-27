"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Gallimap, GallimapsProvider, Marker, type GalliMapPlugin } from "react-gallimaps";

export const kathmandu = { latitude: 27.7172, longitude: 85.324 };
export type Coordinates = typeof kathmandu;

type LatLng = [number, number];
type StreetMap = {
    setView: (point: LatLng, zoom: number) => StreetMap;
    on: (event: "click", handler: (event: { latlng: { lat: number; lng: number } }) => void) => void;
    remove: () => void;
};
type Marker = { addTo: (map: StreetMap) => Marker; remove: () => void };
type Leaflet = {
    map: (element: HTMLElement, options: { scrollWheelZoom: boolean }) => StreetMap;
    tileLayer: (url: string, options: { maxZoom: number; attribution: string }) => { addTo: (map: StreetMap) => void };
    marker: (point: LatLng) => Marker;
};

let leafletLoader: Promise<Leaflet> | undefined;

function loadLeaflet() {
    if (leafletLoader) return leafletLoader;
    const base = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist";
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = `${base}/leaflet.css`;
    style.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
    style.crossOrigin = "anonymous";
    const script = document.createElement("script");
    script.src = `${base}/leaflet.js`;
    script.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
    script.crossOrigin = "anonymous";

    leafletLoader = Promise.all([style, script].map((asset) => new Promise<void>((resolve, reject) => {
        asset.onload = () => resolve();
        asset.onerror = () => reject(new Error("Unable to load the map."));
        document.head.appendChild(asset);
    }))).then(() => {
        const leaflet = (window as Window & { L?: Leaflet }).L;
        if (!leaflet) throw new Error("Unable to load the map.");
        return leaflet;
    }).catch((error) => {
        style.remove();
        script.remove();
        leafletLoader = undefined;
        throw error;
    });
    return leafletLoader;
}

type MapProps = {
    label: string;
    latitude: number | null;
    longitude: number | null;
    onPick: (point: Coordinates) => void;
};

export function LocationMap(props: MapProps) {
    const galliMapToken = process.env.NEXT_PUBLIC_GALLIMAPS_MAP_TOKEN;
    return galliMapToken ? <GalliLocationMap {...props} token={galliMapToken} /> : <OpenStreetMap {...props} />;
}

function GalliLocationMap({ label, latitude, longitude, onPick, token }: MapProps & { token: string }) {
    const [map, setMap] = useState<GalliMapPlugin | null>(null);
    useEffect(() => {
        if (latitude !== null && longitude !== null) map?.setCenter?.([latitude, longitude]);
    }, [map, latitude, longitude]);

    return (
        <div className="relative isolate h-52 bg-muted" aria-label={label}>
            <GallimapsProvider>
                <Gallimap accessToken={token} clickable zoom={15} onMapInit={setMap}
                    mapStyle={{ height: "100%", width: "100%" }}
                    center={[latitude ?? kathmandu.latitude, longitude ?? kathmandu.longitude]}
                    customClickFunctions={[(event) => {
                        const point = event.lngLat;
                        if (point) onPick({ latitude: point.lat, longitude: ((point.lng + 180) % 360 + 360) % 360 - 180 });
                    }]}>
                    {latitude !== null && longitude !== null && <Marker position={[latitude, longitude]} />}
                </Gallimap>
            </GallimapsProvider>
        </div>
    );
}

function OpenStreetMap({ label, latitude, longitude, onPick }: MapProps) {
    const container = useRef<HTMLDivElement>(null);
    const [map, setMap] = useState<{ leaflet: Leaflet; instance: StreetMap } | null>(null);
    const [failed, setFailed] = useState(false);
    const pickPoint = useEffectEvent(onPick);
    const initialCenter = useEffectEvent((): LatLng => [latitude ?? kathmandu.latitude, longitude ?? kathmandu.longitude]);

    useEffect(() => {
        const element = container.current;
        if (!element) return;
        let disposed = false;
        let instance: StreetMap | undefined;
        void loadLeaflet().then((leaflet) => {
            if (disposed) return;
            instance = leaflet.map(element, { scrollWheelZoom: false }).setView(initialCenter(), 13);
            leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            }).addTo(instance);
            instance.on("click", ({ latlng }) => pickPoint({
                latitude: latlng.lat,
                longitude: ((latlng.lng + 180) % 360 + 360) % 360 - 180,
            }));
            setMap({ leaflet, instance });
        }).catch(() => {
            if (!disposed) setFailed(true);
        });
        return () => {
            disposed = true;
            instance?.remove();
        };
    }, []);

    useEffect(() => {
        if (!map || latitude === null || longitude === null) return;
        const point: LatLng = [latitude, longitude];
        map.instance.setView(point, 16);
        const marker = map.leaflet.marker(point).addTo(map.instance);
        return () => { marker.remove(); };
    }, [map, latitude, longitude]);

    return (
        <div className="relative isolate">
            <div ref={container} className="h-52 bg-muted" aria-label={label} />
            {!map && (
                <p className="absolute inset-0 grid place-items-center px-4 text-center text-sm text-muted-foreground" role="status">
                    {failed ? "Map unavailable. You can still enter the address manually." : "Loading map…"}
                </p>
            )}
        </div>
    );
}
