"use client";
import { useState, useEffect, useCallback } from "react";
import { Search, MapPin, Star, CheckCircle2, XCircle, Circle } from "lucide-react";

interface LibraryItem {
  place_id: string;
  name: string;
  address: string | null;
  rating: number | null;
  total_ratings: number | null;
  open_now: boolean | null;
  photo_url: string | null;
  lat: number | null;
  lng: number | null;
}

const SKELETON = Array.from({ length: 4 }, (_, i) => i);

export default function LibraryDiscoveryPage() {
  const [libraries, setLibraries] = useState<LibraryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const fetchNearby = useCallback(async (lat: number, lng: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/libraries/nearby?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch");
      setLibraries(data.results || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchSearch = useCallback(async (q: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/libraries/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setLibraries(data.results || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const requestLocation = useCallback(() => {
    setLocationError(null);
    setIsLoading(true);
    if (!navigator.geolocation) {
      setLocationError("Geolocation not supported.");
      setIsLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setCoords({ lat, lng });
        fetchNearby(lat, lng);
      },
      () => {
        setLocationError("Location access denied. Please enable it.");
        setIsLoading(false);
      },
      { timeout: 15000 }
    );
  }, [fetchNearby]);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      if (coords) fetchNearby(coords.lat, coords.lng);
      return;
    }
    const t = setTimeout(() => fetchSearch(searchTerm.trim()), 300);
    return () => clearTimeout(t);
  }, [searchTerm, coords, fetchNearby, fetchSearch]);

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h1 className="mb-1 text-2xl font-bold text-slate-900">Discover Nearby Libraries</h1>
          <p className="mb-4 text-sm text-slate-500">Libraries near you, or search anywhere.</p>
          <div className="flex gap-2 items-center">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, city, area..."
                className="w-full rounded-xl border border-slate-200 pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
              />
            </div>
            <button
              onClick={requestLocation}
              className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
            >
              Near me
            </button>
          </div>
          {locationError && (
            <div className="mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
              {locationError}{" "}
              <button onClick={requestLocation} className="underline font-semibold">Retry</button>
            </div>
          )}
        </div>

        <p className="mb-4 px-1 text-sm text-slate-500">
          {isLoading
            ? "Loading..."
            : libraries.length === 0
            ? "No libraries found."
            : `${libraries.length} libraries ${searchTerm ? "found" : "near you"}`}
        </p>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">{error}</div>
        )}

        {!error && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {isLoading
              ? SKELETON.map((k) => (
                  <div key={k} className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-3 h-36 rounded-lg bg-slate-200" />
                    <div className="h-4 w-3/4 rounded bg-slate-200 mb-2" />
                    <div className="h-3 w-1/2 rounded bg-slate-200 mb-3" />
                    <div className="h-6 w-1/3 rounded bg-slate-200" />
                  </div>
                ))
              : libraries.map((lib) => (
                  <article
                    key={lib.place_id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"
                  >
                    <div className="h-40 w-full bg-slate-100 overflow-hidden">
                      {lib.photo_url ? (
                        <img src={lib.photo_url} alt={lib.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-slate-400">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-slate-900 mb-2 truncate">{lib.name}</h3>
                      <div className="flex items-start gap-1 text-slate-500 mb-3">
                        <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                        <span className="text-xs line-clamp-2">{lib.address || "No address"}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-sm text-slate-700">
                          <Star size={13} className="text-amber-400" />
                          <span>{lib.rating ? lib.rating.toFixed(1) : "—"}</span>
                          <span className="text-xs text-slate-400">({lib.total_ratings ?? 0})</span>
                        </div>
                        {lib.open_now === true && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full">
                            <CheckCircle2 size={12} /> Open
                          </span>
                        )}
                        {lib.open_now === false && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-100 px-2 py-1 rounded-full">
                            <XCircle size={12} /> Closed
                          </span>
                        )}
                        {lib.open_now === null && (
                          <span className="flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                            <Circle size={10} /> Unknown
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
          </div>
        )}
      </div>
    </main>
  );
}