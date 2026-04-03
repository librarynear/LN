import { NextRequest, NextResponse } from "next/server";

interface GooglePlaceResult {
  place_id: string;
  name: string;
  vicinity?: string;
  formatted_address?: string;
  rating?: number;
  user_ratings_total?: number;
  opening_hours?: { open_now?: boolean };
  photos?: Array<{ photo_reference: string }>;
  geometry?: { location?: { lat: number; lng: number } };
}

const BUILD_PHOTO_URL = (photoReference: string, apiKey: string) =>
  `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${encodeURIComponent(photoReference)}&key=${encodeURIComponent(apiKey)}`;

const mapPlacesResult = (place: GooglePlaceResult, apiKey: string) => {
  const photoReference = place.photos?.[0]?.photo_reference;

  return {
    place_id: place.place_id,
    name: place.name,
    address: place.formatted_address || place.vicinity || null,
    rating: place.rating ?? null,
    total_ratings: place.user_ratings_total ?? null,
    open_now: place.opening_hours?.open_now ?? null,
    photo_url: photoReference ? BUILD_PHOTO_URL(photoReference, apiKey) : null,
    lat: place.geometry?.location?.lat ?? null,
    lng: place.geometry?.location?.lng ?? null,
  };
};

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const rawQuery = url.searchParams.get("q")?.trim();

  if (!rawQuery) {
    return NextResponse.json({ error: "Missing required q parameter" }, { status: 400 });
  }

  const query = /library/i.test(rawQuery) ? rawQuery : `${rawQuery} library`;

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GOOGLE_PLACES_API_KEY not configured" }, { status: 500 });
  }

  const endpoint = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&type=library&key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(endpoint);
    if (!res.ok) {
      const body = await res.text();
      return NextResponse.json({ error: "Google Places request failed", details: body }, { status: res.status });
    }

    const data = await res.json();
    if (data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      return NextResponse.json({ error: "Google Places error", status: data.status, message: data.error_message || null }, { status: 502 });
    }

    const results = (data.results || []).map((place: any) => mapPlacesResult(place, apiKey));

    return NextResponse.json({ results });
  } catch (error) {
    return NextResponse.json({ error: "Server error", details: String(error) }, { status: 500 });
  }
}
