import { NextResponse } from "next/server";
import { getSearchCatalog } from "@/lib/docs/corpus";
import { getSearchProducts } from "@/lib/docs/vectorSearch";

export const dynamic = "force-static";

export function GET() {
  const items = getSearchCatalog();
  const products = getSearchProducts();

  return NextResponse.json(
    {
      updated: "2026-12-30",
      products,
      items
    },
    {
      headers: {
        "Cache-Control": "public, max-age=3600"
      }
    }
  );
}
