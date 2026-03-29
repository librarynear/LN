import { NextRequest, NextResponse } from "next/server";

// Firebase handles OAuth callbacks on the client side, so this route can be simplified
// or used as a simple redirect endpoint
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const next = searchParams.get("next") || "/";

  // Firebase Auth is handled client-side, redirect to the next page
  const redirectTo = new URL(next, request.url);
  return NextResponse.redirect(redirectTo);
}
