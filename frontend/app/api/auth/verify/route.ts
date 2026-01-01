import { NextRequest, NextResponse } from "next/server";
import { SiweMessage  } from 'siwe';
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

export async function POST(req:NextRequest){
    const {message,signature} = await req.json();
    if (!message || !signature) {
      return NextResponse.json({ error: "Missing message or signature" }, { status: 400 });
    }
    const siweMsg = new SiweMessage(message);
    try{
        const isVerified = await siweMsg.verify({signature,domain:"localhost:3000",nonce:siweMsg.nonce});
        if(isVerified.success){
            const token = jwt.sign({ walletAddress: siweMsg.address }, JWT_SECRET, { expiresIn: "24h" });
            const response = NextResponse.json({address:siweMsg.address},{status:200});
            response.cookies.set("token",token,{httpOnly:true,maxAge:86400});
            return response;
        }else{
            return NextResponse.json({message:"Invalid Signature"},{status:400});
        }
    } catch(err:any){
        return NextResponse.json({message:err?.message},{status:500});
    }
}