"use client";

import { useState, useEffect } from "react";
import { MapPin, Navigation, Star, Crosshair, ShieldAlert, ExternalLink } from "lucide-react";
import { staticDoctors, Doctor } from "@/lib/doctors";

type LocationStatus = "idle" | "requesting" | "granted" | "denied" | "unavailable" | "error";
type NearbyStatus = "idle" | "loading" | "ready" | "error";

type ListItem = {
    id: string;
    name: string;
    distanceLabel: string;
    rating: number | null;
    mapsLink: string;
};

export function DoctorSuggestions() {
    const [loading, setLoading] = useState(true);
    const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
    const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [city, setCity] = useState<string>("");
    const [nearbyStatus, setNearbyStatus] = useState<NearbyStatus>("idle");
    const [nearbyItems, setNearbyItems] = useState<ListItem[] | null>(null);

    useEffect(() => {
        const data = localStorage.getItem("bcRiskReport");
        if (data) {
            try {
                const parsed = JSON.parse(data);
                if (parsed.scoreData && parsed.scoreData.city) {
                    setCity(parsed.scoreData.city);
                }
            } catch (e) {
                // Ignore
            }
        }
        setLoading(false);
    }, []);

    const requestLocation = () => {
        if (!("geolocation" in navigator)) {
            setLocationStatus("unavailable");
            return;
        }

        setLocationStatus("requesting");
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setCoords({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
                setLocationStatus("granted");
            },
            () => {
                setLocationStatus("denied");
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    };

    const getMapsLink = (doc: Doctor) => {
        const base = "https://www.google.com/maps/search/?api=1&query=";
        const queryParts = [doc.mapQuery];
        if (city) queryParts.push(city);
        if (coords) queryParts.push(`${coords.lat},${coords.lng}`);
        return `${base}${encodeURIComponent(queryParts.join(" "))}`;
    };

    const getDistanceKm = (from: { lat: number; lng: number }, to: { lat: number; lng: number }) => {
        const toRad = (v: number) => (v * Math.PI) / 180;
        const R = 6371;
        const dLat = toRad(to.lat - from.lat);
        const dLng = toRad(to.lng - from.lng);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    const getDistanceLabel = (doc: Doctor) => {
        if (coords) {
            const km = getDistanceKm(coords, doc.coords);
            return `${km.toFixed(1)} km`;
        }
        if (city) {
            return `Near ${city}`;
        }
        return doc.distance;
    };

    const getMapsLinkForPlace = (name: string, placeCoords: { lat: number; lng: number }) => {
        const base = "https://www.google.com/maps/search/?api=1&query=";
        return `${base}${encodeURIComponent(`${name} ${placeCoords.lat},${placeCoords.lng}`)}`;
    };

    useEffect(() => {
        if (!coords) return;

        const controller = new AbortController();
        const radiusMeters = 5000;
        const query = `
[out:json][timeout:25];
(
  node(around:${radiusMeters},${coords.lat},${coords.lng})["amenity"~"hospital|clinic"];
  way(around:${radiusMeters},${coords.lat},${coords.lng})["amenity"~"hospital|clinic"];
  relation(around:${radiusMeters},${coords.lat},${coords.lng})["amenity"~"hospital|clinic"];
  node(around:${radiusMeters},${coords.lat},${coords.lng})["healthcare"~"hospital|clinic|doctor"];
  way(around:${radiusMeters},${coords.lat},${coords.lng})["healthcare"~"hospital|clinic|doctor"];
  relation(around:${radiusMeters},${coords.lat},${coords.lng})["healthcare"~"hospital|clinic|doctor"];
);
out center tags;
`;

        const fetchNearby = async () => {
            setNearbyStatus("loading");
            try {
                const res = await fetch("https://overpass-api.de/api/interpreter", {
                    method: "POST",
                    headers: {
                        "Content-Type": "text/plain",
                    },
                    body: query,
                    signal: controller.signal,
                });

                if (!res.ok) {
                    throw new Error(`Overpass error ${res.status}`);
                }

                const data = await res.json();
                const elements = Array.isArray(data?.elements) ? data.elements : [];
                const items: ListItem[] = elements
                    .map((el: any) => {
                        const lat = el.lat ?? el.center?.lat;
                        const lng = el.lon ?? el.center?.lon;
                        if (typeof lat !== "number" || typeof lng !== "number") return null;
                        const name =
                            el.tags?.name ||
                            el.tags?.["operator"] ||
                            el.tags?.["brand"] ||
                            el.tags?.["healthcare"] ||
                            el.tags?.["amenity"] ||
                            "Nearby facility";
                        const km = getDistanceKm(coords, { lat, lng });
                        return {
                            id: `${el.type}:${el.id}`,
                            name,
                            distanceLabel: `${km.toFixed(1)} km`,
                            rating: null,
                            mapsLink: getMapsLinkForPlace(name, { lat, lng }),
                        };
                    })
                    .filter(Boolean) as ListItem[];

                const unique = new Map<string, ListItem>();
                items.forEach((item) => {
                    const key = `${item.name}|${item.distanceLabel}`;
                    if (!unique.has(key)) unique.set(key, item);
                });

                const sorted = Array.from(unique.values()).sort((a, b) => {
                    const aKm = parseFloat(a.distanceLabel);
                    const bKm = parseFloat(b.distanceLabel);
                    return aKm - bKm;
                });

                setNearbyItems(sorted.slice(0, 10));
                setNearbyStatus("ready");
            } catch (e) {
                if (controller.signal.aborted) return;
                setNearbyStatus("error");
                setNearbyItems(null);
            }
        };

        fetchNearby();
        return () => controller.abort();
    }, [coords]);

    const itemsToRender = nearbyItems && nearbyItems.length > 0 ? nearbyItems : [];

    return (
        <div className="w-full max-w-4xl mx-auto my-16">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-medical-blue rounded-full text-white">
                    <MapPin size={28} />
                </div>
                <div>
                    <h2 className="text-3xl font-bold dark:text-white">Suggested Specialists Near You</h2>
                    <p className="text-gray-500 dark:text-gray-400">
                        {locationStatus === "granted"
                            ? "Using GPS (high accuracy) to refine nearby options"
                            : "Showing top-rated specialist examples with vCard details"}
                    </p>
                </div>
            </div>

            <div className="mb-8 p-4 rounded-2xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <div className="flex items-start gap-3">
                    <div className="p-2 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300">
                        <Crosshair size={18} />
                    </div>
                    <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">Use browser GPS (highest accuracy)</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Your browser will ask: “This website wants to know your location.” You can deny and still see the list.
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={requestLocation}
                                disabled={locationStatus === "requesting"}
                                className="px-4 py-2 rounded-full bg-medical-blue text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                            >
                                {locationStatus === "requesting" ? "Requesting GPS..." : "Allow GPS Location"}
                            </button>
                            {locationStatus === "denied" && (
                                <span className="text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                                    <ShieldAlert size={16} /> Location denied. Showing fallback list.
                                </span>
                            )}
                            {locationStatus === "unavailable" && (
                                <span className="text-sm text-amber-600 dark:text-amber-400 flex items-center gap-2">
                                    <ShieldAlert size={16} /> Location unavailable in this browser.
                                </span>
                            )}
                            {locationStatus === "granted" && coords && (
                                <span className="text-sm text-green-600 dark:text-green-400">
                                    GPS locked at {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}.
                                </span>
                            )}
                            {locationStatus === "granted" && coords && (
                                <a
                                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`oncologist near ${coords.lat},${coords.lng}`)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-medical-blue text-white font-semibold hover:bg-blue-700 transition"
                                >
                                    Open Nearby Doctors in Maps <ExternalLink size={14} />
                                </a>
                            )}
                        </div>
                        {city && locationStatus !== "granted" && (
                            <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                                City preference saved: {city}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="animate-pulse flex gap-4 overflow-x-auto">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="min-w-[280px] h-40 bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
                    ))}
                </div>
            ) : itemsToRender.length > 0 ? (
                <ol className="flex flex-col gap-3">
                    {itemsToRender.map((doc) => {
                        return (
                            <li
                                key={doc.id}
                                className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 px-5 py-4 rounded-xl shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">{doc.name}</h3>
                                        <div className="mt-1 flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                                            <span className="inline-flex items-center gap-1">
                                                <Navigation size={14} />
                                                {doc.distanceLabel}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <Star size={14} className="text-medical-yellow fill-medical-yellow" />
                                                {doc.rating ?? "N/A"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        {nearbyItems ? "Tap above to open Maps" : "Enable GPS for nearby results"}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ol>
            ) : null}

            {locationStatus === "granted" && nearbyStatus === "ready" && (
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-500">
                    Nearby results powered by OpenStreetMap data.
                </p>
            )}
        </div>
    );
}
