import { NextResponse } from "next/server";
import { getTerms } from "@/lib/terms";

export async function GET(request: Request) {
  const pathname = new URL(request.url).pathname;

  try {
    const terms = await getTerms();
    console.log(`GET ${pathname} 200`);
    return NextResponse.json(terms);
  } catch (error) {
    console.error("Failed to read terms:", error);
    console.log(`GET ${pathname} 500`);
    return NextResponse.json(
      { error: "Something went wrong on the server while reading terms." },
      { status: 500 },
    );
  }
}
