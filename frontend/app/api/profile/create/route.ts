import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function POST(req: NextRequest) {
    const { firstName, lastName, skills, about}: { firstName: string, lastName: string, skills: string[], about: string } = await req.json();
    const token = req.cookies.get("token")?.value;
    if (!token || token === undefined) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const walletAddress = decoded.walletAddress;
    console.log("Wallet address ",walletAddress);
    console.log("deoded ",decoded);
    try {
        const existingUser = await prisma.user.findFirst({
            where: { walletAddress }
        });
        if (existingUser) {
            return NextResponse.json({ message: "User already exists" }, { status: 400 });
        }
        const newUser = await prisma.user.create({
            data: { firstName, lastName, skills, walletAddress, about }
        });
        return NextResponse.json({ user: newUser }, { status: 200 });
    } catch (err) {
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}