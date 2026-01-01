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
            return NextResponse.json({ success: false, message: "User does not exist" }, { status: 401 });
        }
        const { jobId, assignedId, txhash }: { jobId: string, assignedId: string, txhash: string } = await req.json();
        if (!isHash(txhash)) {
            return NextResponse.json({ success: false, message: "Bad Request tx hash is not correct" }, { status: 401 });
        }
        const result = await client.getTransactionReceipt({ hash: txhash });
        if (result.status === "reverted") {
            return NextResponse.json({ success: false, message: "Transaction did not succeed" }, { status: 401 });
        }
        const job = await prisma.job.findUnique({
            where: { id: jobId, clientId: user.id, status: JobStatus.FUNDED }
        });
        if (!job) {
            return NextResponse.json({ success: false, message: "Job does not exist" }, { status: 401 });
        }
        const freelancer = await prisma.user.findUnique({ where: { id: assignedId } });
        if (freelancer?.id === job.clientId) {
            return NextResponse.json({ success: false, message: "You can not apply for your own job" }, { status: 401 });
        }
        await prisma.job.update({ where: { id: job.id, clientId: user.id, status: JobStatus.FUNDED }, data: { status: JobStatus.IN_PROGRESS, freelancerId: freelancer?.id } })
        return NextResponse.json({ success: true }, { status: 200 });
    } catch (err: any) {
        return NextResponse.json({ success: false, message: err.message }, { status: 500 });
    }
}