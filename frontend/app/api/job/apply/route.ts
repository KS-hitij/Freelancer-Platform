import { JobStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function POST(req: NextRequest) {
    const token = req.cookies.get("token")?.value;
    if (!token || token === undefined) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 400 });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const walletAddress = decoded.walletAddress;
    try {
        const user = await prisma.user.findFirst({
            where: {
                walletAddress
            }
        });
        if (!user) {
            return NextResponse.json({ success: false, message: "User does not exist" }, { status: 401 });
        }
        const { jobId }: { jobId: string } = await req.json();
        const alreadyApplied = await prisma.job.findFirst({where: {id: jobId,peopleApplied: {some: { id: user.id }}}});
        if (alreadyApplied) {
            return NextResponse.json({ success: false, message: "User Already Applied" }, { status: 401 });
        }
        await prisma.job.update({ where: { id: jobId }, data: { peopleApplied: { connect: { id: user.id } } } });
        return NextResponse.json({ success: true}, { status: 200 });
    } catch (err: any) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}