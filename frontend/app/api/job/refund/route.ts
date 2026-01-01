import { JobStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";
import { createPublicClient, http, isHash } from "viem";
import { sepolia } from "viem/chains";

const client = createPublicClient({
    chain: sepolia,
    transport: http(process.env.RPC_URL)
});


export async function PUT(req: NextRequest) {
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
            return NextResponse.json({ success: false, message: "User does not exist in DB" }, { status: 400 });
        }
        const { jobId, txhash }: { jobId: string, txhash: string } = await req.json();
        if (!isHash(txhash)) {
            return NextResponse.json({ success: false, message: "Bad Request tx hash is not correct" }, { status: 401 });
        }
        const result = await client.getTransactionReceipt({ hash: txhash });
        if (result.status === "success") {
            const jobUpdated = await prisma.job.update({ where: { id: jobId, clientId: user?.id, status:JobStatus.FUNDED }, data: { status: JobStatus.REFUNDED } })
            return Response.json({ success: true, jobId: jobUpdated.id }, { status: 200 });
        }
        return NextResponse.json({ success: false, message: "Transaction did not succeed" }, { status: 401 });
    } catch (err: any) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}