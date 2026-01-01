import { NextRequest } from "next/server";

export async function POST(req:NextRequest) {
    req.cookies.set("token","");
  return Response.json({ success: true });
}
