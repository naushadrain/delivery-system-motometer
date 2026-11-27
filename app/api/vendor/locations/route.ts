import { z } from "zod";
import { AuthError, requireRole } from "@/lib/auth";

const galliApi = "https://route-init.gallimap.com/api/v1";
const headers = { "Cache-Control": "private, no-store" };
const latitude = z.number().min(-90).max(90);
const longitude = z.number().min(-180).max(180);
const addressParts = z.object({
    municipality: z.string().nullish(),
    district: z.string().nullish(),
    province: z.string().nullish(),
    ward: z.union([z.string(), z.number()]).nullish(),
});
const suggestion = addressParts.extend({ id: z.string(), name: z.string().trim().min(1).max(250) });
const point = z.object({
    properties: addressParts.extend({ searchedItem: z.string().optional() }),
    geometry: z.object({ type: z.literal("Point"), coordinates: z.tuple([longitude, latitude]).rest(z.number()) }),
});
const reversed = addressParts.extend({
    generalName: z.string().nullish(),
    roadName: z.string().nullish(),
    place: z.string().nullish(),
});

export async function GET(request: Request) {
    try {
        await requireRole(request, ["VENDOR"]);
        const token = process.env.GALLIMAPS_ACCESS_TOKEN?.trim();
        if (!token) return Response.json({ message: "GalliMaps search is unavailable. Enter an address manually." }, { status: 503, headers });

        const params = new URL(request.url).searchParams;
        const operation = params.get("operation");
        const rawLat = params.get("lat");
        const rawLng = params.get("lng");
        const lat = latitude.safeParse(rawLat?.trim() ? Number(rawLat) : NaN);
        const lng = longitude.safeParse(rawLng?.trim() ? Number(rawLng) : NaN);
        const query = params.get("q")?.trim() ?? "";
        if (!lat.success || !lng.success ||
            (operation !== "reverse" && (query.length > 250 || query.length < (operation === "suggest" ? 3 : 1)))) {
            return Response.json({ message: "Enter a valid location or search term." }, { status: 400, headers });
        }

        const upstreamParams = new URLSearchParams({ accessToken: token });
        let path: string;
        switch (operation) {
            case "suggest":
                path = "search/autocomplete";
                upstreamParams.set("word", query);
                upstreamParams.set("lat", String(lat.data));
                upstreamParams.set("lng", String(lng.data));
                break;
            case "search":
                path = "search/currentLocation";
                upstreamParams.set("name", query);
                upstreamParams.set("currentLat", String(lat.data));
                upstreamParams.set("currentLng", String(lng.data));
                break;
            case "reverse":
                path = "reverse/generalReverse";
                upstreamParams.set("lat", String(lat.data));
                upstreamParams.set("lng", String(lng.data));
                break;
            default:
                return Response.json({ message: "Unknown location operation." }, { status: 400, headers });
        }

        const result = await fetch(`${galliApi}/${path}?${upstreamParams}`, {
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.any([request.signal, AbortSignal.timeout(8_000)]),
        });
        if (!result.ok) throw new Error("Location request failed.");
        const body = z.object({ success: z.boolean(), data: z.unknown() }).parse(await result.json());

        if (operation === "suggest") {
            const results = body.success ? z.array(z.unknown()).parse(body.data) : [];
            const suggestions = results.flatMap((entry) => {
                const parsed = suggestion.safeParse(entry);
                return parsed.success ? [parsed.data] : [];
            }).slice(0, 8);
            return Response.json({ suggestions }, { headers });
        }
        if (operation === "search") {
            const features = body.success ? z.object({ features: z.array(z.unknown()) }).parse(body.data).features : [];
            for (const feature of features) {
                const parsed = point.safeParse(feature);
                if (!parsed.success) continue;
                if (Object.keys(addressParts.shape).some((field) => {
                    const selected = params.get(field)?.trim().toLowerCase();
                    const actual = parsed.data.properties[field as keyof typeof addressParts.shape];
                    return selected && actual != null && String(actual).trim().toLowerCase() !== selected;
                })) continue;
                const [longitude, latitude] = parsed.data.geometry.coordinates;
                return Response.json({ address: query, longitude, latitude }, { headers });
            }
            return Response.json({ message: "No map pin was found for that address. Try a nearby landmark or select a point on the map." }, { status: 404, headers });
        }

        const parsed = body.success ? reversed.safeParse(body.data) : null;
        const data = parsed?.data;
        const address = data ? [...new Set([
            data.generalName, data.roadName, data.place, data.municipality,
            data.ward ? `Ward ${data.ward}` : "", data.district,
        ].map((part) => part?.trim()).filter(Boolean))].join(", ") : "";
        return Response.json({ address }, { headers });
    } catch (error) {
        if (error instanceof AuthError) return Response.json({ message: error.message }, { status: error.status, headers });
        return Response.json({ message: "GalliMaps could not look up this location. You can enter the address manually." }, { status: 502, headers });
    }
}
