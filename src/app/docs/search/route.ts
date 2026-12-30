import { NextRequest, NextResponse } from "next/server";
import { getSearchProducts, searchDocs } from "@/lib/docs/vectorSearch";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("q") || "").slice(0, 240);
  const productRaw = (searchParams.get("product") || "").trim().toLowerCase();
  const product = productRaw && productRaw !== "all" ? productRaw : undefined;
  const kParam = Number(searchParams.get("k") || "8");
  const limit = Number.isFinite(kParam) ? Math.max(1, Math.min(20, Math.floor(kParam))) : 8;

  const results = searchDocs(query, { product, limit });
  const products = getSearchProducts();

  return NextResponse.json(
    {
      query,
      product: product || "all",
      total: results.length,
      products,
      results
    },
    {
      headers: {
        "Cache-Control": "public, max-age=300"
      }
    }
  );
}
