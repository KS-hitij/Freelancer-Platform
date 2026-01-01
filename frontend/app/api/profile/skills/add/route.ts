import { NextRequest, NextResponse } from "next/server";
import {prisma} from "@/lib/prisma";
import jwt from "jsonwebtoken";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";


export async function PUT(req:NextRequest) {
    const {newSkill}:{newSkill:string} = await req.json();
    const token = req.cookies.get("token")?.value;
    if(!token || token===undefined){
        return NextResponse.json({message:"Unauthorized"},{status:400});
    }
    const decoded = jwt.verify(token,JWT_SECRET);
    const walletAddress = decoded.walletAddress;
    try{
        const existingUser = await prisma.user.update({
            where:{
                walletAddress
            },data:{
                skills:{
                    push:newSkill
                }
            }
        });
        if(!existingUser){
            return NextResponse.json({message:"User does not exist"},{status:400});
        }else{
        return NextResponse.json({user:existingUser},{status:200});
        }
    } catch(err){
        console.log(err);
        
        return NextResponse.json({message:"Internal Server Error"},{status:500});
    }

}