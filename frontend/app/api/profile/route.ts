import { NextRequest, NextResponse } from "next/server";
import {prisma} from "@/lib/prisma";
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";


export async function GET(req:NextRequest) {
    const token = req.cookies.get("token")?.value;
    if(!token || token===undefined){
        return NextResponse.json({message:"Unauthorized"},{status:400});
    }
    const decoded = jwt.verify(token,JWT_SECRET);
    const walletAddress = decoded.walletAddress;
    try{
        const existingUser = await prisma.user.findFirst({
            where:{
                walletAddress
            },select:{
                firstName:true,
                lastName:true,
                walletAddress:true,
                skills:true,
                rating:true
            }
        });
        if(existingUser){
            return NextResponse.json({exists:true,user:existingUser},{status:200});
        }else{
            return NextResponse.json({exists:false},{status:200});
        }
    } catch(err){
        return NextResponse.json({message:"Internal Server Error"},{status:500});
    }
}