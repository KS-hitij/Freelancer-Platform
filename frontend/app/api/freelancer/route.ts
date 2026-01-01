import { JobStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function GET(req: NextRequest) {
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
        const { searchParams } = new URL(req.url);
        const jobId = String(searchParams.get("jobId"));
        const job = await prisma.job.findUnique({ where: { id: jobId, status: JobStatus.IN_PROGRESS } });
        if (!job) {
            return NextResponse.json({ success: false, message: "Job does not exist" }, { status: 401 });
        }
        const freelancer = await prisma.user.findUnique({ where: { id: job.freelancerId||"" },select:{firstName:true,lastName:true,skills:true,about:true,rating:true} });
        if (!freelancer) {
            return NextResponse.json({ success: false, message: "Freelancers does not exist" }, { status: 401 });
        }
        return NextResponse.json({ success: true, freelancer }, { status: 200 });
    } catch (err: any) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}