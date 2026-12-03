import { NextResponse, type NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const showInfo = req.nextUrl.searchParams.get("info") === "true";

  if (showInfo) {
    return NextResponse.json({
      name: "Axivon Commerce Demo",
      version: "1.0.0",
      filename: "axivon-commerce-demo-v1.0.0.zip",
      downloadUrl: "/downloads/axivon-commerce-demo-v1.0.0.zip",
      prerequisites: "Node.js 18.x+",
    });
  }

  return NextResponse.redirect(new URL("/downloads/axivon-commerce-demo-v1.0.0.zip", req.url));
}
