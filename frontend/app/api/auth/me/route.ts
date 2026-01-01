import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";


export async function GET(req: NextRequest) {
    const token = req.cookies.get("token")?.value;
    if (!token || token === undefined) {
        return NextResponse.redirect("/");
    }
    try {
        const decoded = jwt.verify(token,JWT_SECRET);
        if (decoded && decoded.address) {
            return NextResponse.json({ address: decoded.address }, { status: 200 });
        }
        else {
            return NextResponse.json({ status: 400 });
        }
    } catch(err){
        console.log(err.message);
        return NextResponse.json({message:"Internal Server Error"},{ status: 500 });
    }
}