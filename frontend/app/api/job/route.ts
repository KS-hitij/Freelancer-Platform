import { JobStatus, Prisma } from "@prisma/client";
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
            where: { clientId: user.id },orderBy:{createdAt:"desc"},take:10,skip:skipNo*10,select:{title:true,description:true,amount:true,status:true,createdAt:true,id:true,fees:true,clientId:true,duration:true,peopleApplied:{select:{firstName:true,lastName:true,rating:true,skills:true,about:true,id:true}}}
        });
        return NextResponse.json({ success: true, jobs }, { status: 200 });
    } catch (err: any) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const token = req.cookies.get("token")?.value;
    if (!token || token === undefined) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 400 });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const walletAddress = decoded.walletAddress;
    const { amount, description,title,duration }: { amount: Prisma.Decimal, description: string,title:string,duration:number } = await req.json();
    try {
        const user = await prisma.user.findFirst({
            where: {
                walletAddress
            }
        });
        if (!user) {
            return NextResponse.json({ success: false, message: "User does not exist" }, { status: 401 });
        }
        const amountDecimal = new Prisma.Decimal(amount);
        const fees = amountDecimal.mul(0.1);
        const jobCreated = await prisma.job.create({
            data: {
                description, fees, amount, clientId: user.id,title,duration
            }
        });
        return Response.json({ success: true, jobId: jobCreated.id }, { status: 200 });
    } catch (err: any) {
        console.log(err.message);
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
        
    }
}
