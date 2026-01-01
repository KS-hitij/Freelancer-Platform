import { JobStatus} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
import jwt from "jsonwebtoken";


export async function GET(req: NextRequest) {
    const token = req.cookies.get("token")?.value;
    if (!token || token === undefined) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 400 });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const walletAddress = decoded.walletAddress;
    try {
        const { searchParams } = new URL(req.url);
        const skipNo = Number(searchParams.get("skipNo"));
        const user = await prisma.user.findFirst({
            where: {
                walletAddress
            }
        });
        if (!user) {
            return NextResponse.json({ success: false, message: "User does not exist" }, { status: 401 });
        }
        const jobs = await prisma.job.findMany({
            where:{status:JobStatus.FUNDED,NOT:{clientId:user.id},peopleApplied:{none:{id:user.id}}},take:10,skip:skipNo*10,select:{
                createdAt:true,amount:true,title:true,Client:{select:{firstName:true,lastName:true}},description:true,id:true,duration:true
            }
        });
        return NextResponse.json({ success: true, jobs }, { status: 200 });
    } catch (err: any) {
        console.log(err.message);
        
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}