import { NextRequest, NextResponse } from "next/server";
import { generateSiweNonce } from "viem/siwe";

export async function GET(req:NextRequest){
    try{
        const nonce = generateSiweNonce();
        return NextResponse.json({nonce},{status:200});
    } catch(err){
        return NextResponse.json({nonce:""},{status:500});
    }
}