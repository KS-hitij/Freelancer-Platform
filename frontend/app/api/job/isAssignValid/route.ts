import { JobStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const token = req.cookies.get("token")?.value;
    if (!token || token === undefined) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 400 });
    }
    try{
        const { searchParams } = new URL(req.url);
        const freelancerId = String(searchParams.get("freelancerId"));
        const jobId = String(searchParams.get("jobId"));
        const job = await prisma.job.findUnique({where:{id:jobId,status:JobStatus.FUNDED}});
        if(!job){
            return NextResponse.json({ success: false, message: "Job does not exist" }, { status: 401 });
        }
        const freelancer = await prisma.user.findUnique({where:{id:freelancerId}});
        if(!freelancer){
            return NextResponse.json({ success: false, message: "Freelancers does not exist" }, { status: 401 });
        }
        return NextResponse.json({ success: true,freelancerAddress:freelancer.walletAddress }, { status: 200 });
    } catch(err:any){
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}