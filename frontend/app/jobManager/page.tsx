"use client";
import axios from "axios";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import NavWithWallet from "@/components/NavWithWallet";
import { useEffect, useState } from "react";
import { Decimal } from "@prisma/client/runtime/library";
import { JobStatus } from "@prisma/client";
import { useWriteContract, usePublicClient } from 'wagmi';
import { contractABI, contractAddress } from "@/lib/contract";
import encodeJobInputs from "@/lib/encodeJobInput";
import { parseEther } from "viem";
import ApplicationPopUp from "@/components/ApplicationPopUp";
import FreelancerPopUp from "@/components/FreelancerPopUp";
interface IJob {
    title: string,
    id: string,
    description: string,
    amount: Decimal,
    fees: Decimal,
    status: JobStatus,
    clientId: string,
    createdAt: Date,
    duration: number,
    peopleApplied: [{ firstName: string, lastName: string, rating: number, skills: string[], about: string, id: string }]
}
interface INewJob {
    title: string;
    description: string;
    amount: number;
    duration: number
}

export default function JobManager() {
    const publicClient = usePublicClient();
    const account = useAccount();
    const [jobs, setJobs] = useState<IJob[] | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [skipNo, setSkipNo] = useState(1);
    const [newJob, setNewJob] = useState<INewJob>({ title: "", description: "", amount: 0, duration: 0 });
    const { writeContractAsync } = useWriteContract();
    const [selectedJob, setSelectedJob] = useState<IJob | null>(null);
    const [selectedFreelancingJob, setSelectedFreelancingJob] = useState<IJob | null>(null);


    useEffect(() => {
        if (account.status === "connected") {
            async function getJobs() {
                const res = await axios.get("/api/job", { params: { skipNo: 0 } });
                setJobs(res.data.jobs);
            }
            getJobs();
        }
    }, [account.status]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        const numericFields = ["amount", "duration"];
        setNewJob({
            ...newJob,
            [name]: numericFields.includes(name) ? Number(value) : value,
        });
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            let res = await axios.post("/api/job", newJob);
            if (res.data.success) {
                res = await axios.get("/api/job", { params: { skipNo: 0 } });
                setJobs(res.data);
            }
            setShowModal(false);
            setNewJob({ title: "", description: "", amount: 0, duration: 0 });
            res = await axios.get("/api/job", { params: { skipNo: 0 } });
            setJobs(res.data.jobs);
            setSkipNo(1);
        } catch (err) {
            console.error("Error posting job:", err);
        }
    };

    const payForJob = async (job: IJob) => {
        const { jobIdBytes32, meta } = encodeJobInputs(job.id, "kehfiufqhihfu");
        const txhash = await writeContractAsync({
            address: contractAddress,
            abi: contractABI,
            functionName: "deposit",
            args: [jobIdBytes32, parseEther(job.amount.toString()), job.duration, meta],
            value: parseEther(job.amount.toString()) + parseEther(job.fees.toString())
        });
        const reciept = await publicClient?.waitForTransactionReceipt({
            hash: txhash
        });
        if (reciept?.status === "success") {
            const result = await axios.put("/api/job/fund", { jobId: job.id, txhash });
            if (result.data.success) {
                const res = await axios.get("/api/job", { params: { skipNo: 0 } });
                setJobs(res.data);
                setSkipNo(1);
            }
        }
    }

    const refundJob = async (job: IJob) => {
        const { jobIdBytes32, meta } = encodeJobInputs(job.id, "kehfiufqhihfu");
        const txhash = await writeContractAsync({
            abi: contractABI,
            address: contractAddress,
            functionName: "getRefund",
            args: [jobIdBytes32]
        });
        const reciept = await publicClient?.waitForTransactionReceipt({
            hash: txhash
        });
        if (reciept?.status === "success") {
            const result = await axios.put("/api/job/refund", { jobId: job.id, txhash });
            if (result.data.success) {
                const res = await axios.get("/api/job", { params: { skipNo: 0 } });
                setJobs(res.data);
                setSkipNo(1);
            }
        }
    }
    const raiseDispute = async (job: IJob) => {
        const { jobIdBytes32, meta } = encodeJobInputs(job.id, "kehfiufqhihfu");
        const txhash = await writeContractAsync({
            abi: contractABI,
            address: contractAddress,
            functionName: "raiseDispute",
            args: [jobIdBytes32]
        });
        const reciept = await publicClient?.waitForTransactionReceipt({
            hash: txhash
        });
        if (reciept?.status === "success") {
            const result = await axios.put("/api/job/dispute/raise", { jobId: job.id, txhash });
            if (result.data.success) {
                alert("After 7 days you can ask for refund");
                const res = await axios.get("/api/job", { params: { skipNo: 0 } });
                setJobs(res.data);
                setSkipNo(1);
            }
            
        }
    }

    const settleDispute = async(job:IJob,isCompleted:boolean)=>{
        const { jobIdBytes32, meta } = encodeJobInputs(job.id, "kehfiufqhihfu");
        const txhash = await writeContractAsync({
            abi: contractABI,
            address: contractAddress,
            functionName: "settleDispute",
            args: [jobIdBytes32,isCompleted]
        });
        const reciept = await publicClient?.waitForTransactionReceipt({
            hash: txhash
        });
        if (reciept?.status === "success") {
            const result = await axios.put("/api/job/dispute/settle", { jobId: job.id, txhash });
            if (result.data.success) {
                const res = await axios.get("/api/job", { params: { skipNo: 0 } });
                setJobs(res.data);
                setSkipNo(1);
            }
        }
    }

    if (account.status === "disconnected") {
        return (
            <div className="p-10 flex flex-col w-full h-full items-center justify-center">
                <p className="text-lg">Please connect your wallet to continue</p>
                <ConnectButton />
            </div>
        );
    } else if (account.status === "connecting") {
        return (
            <div className="p-10 flex flex-col w-full h-full items-center justify-center">
                <p className="text-3xl">Please Wait, Wallet Is Connecting</p>
            </div>
        );
    }

    return (
        <div className="bg-base-300 min-h-screen w-full flex flex-col items-center p-4">
            <NavWithWallet />

            <div className="w-4/5 flex flex-col gap-4 mt-20 items-center">
                <button type="button" className="btn btn-primary" onClick={() => setShowModal(true)}>
                    Post A Job
                </button>

                {jobs && jobs.length > 0 ? (
                    jobs.map((job) => (
                        <div key={job.id} onClick={() => { if (job.status == "FUNDED") setSelectedJob(job); else if (job.status === "COMPLETED" || job.status === "IN_PROGRESS" || job.status === "PAID") { setSelectedFreelancingJob(job) } }} className="w-full p-4 cursor-pointer hover:shadow-xl hover:-translate-y-1 duration-150 bg-base-100 rounded-md shadow flex items-center gap-4">
                            <div className="flex w-full items-center">
                                <div className="w-4/5">
                                    <h1 className="text-2xl font-semibold">{job.title}</h1>
                                    <p className="text-gray-600">{job.description}</p>
                                    <p className="text-gray-600">{Number(job.amount)} Eth</p>
                                    <p className="text-gray-600">{Number(job.duration)} days</p>
                                </div>
                                <div className="flex gap-x-2 items-center">
                                    <p className="text-xl font-bold">{job.status}</p>
                                    {job.status === "DRAFT" && (
                                        <button type="button" className="btn btn-primary" onClick={() => { payForJob(job) }}>Pay For Job</button>
                                    )}
                                    {job.status === "FUNDED" && (
                                        <button type="button" className="btn btn-error" onClick={() => { refundJob(job) }}>Get Refund</button>
                                    )}
                                    {job.status === "COMPLETED" || job.status==="IN_PROGRESS" && (
                                        <button type="button" className="btn bg-yellow-200" onClick={() => { raiseDispute(job) }}>Raise Dispute</button>
                                    )}
                                    {job.status === "DISPUTED" && (
                                        <button type="button" className="btn bg-green-300" onClick={() => { settleDispute(job,false) }}>Settle Dispute</button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-lg text-gray-500">No jobs available.</p>
                )}
            </div>
            <ApplicationPopUp job={selectedJob} onClose={() => setSelectedJob(null)} />
            <FreelancerPopUp job={selectedFreelancingJob} onClose={() => setSelectedFreelancingJob(null)} />
            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-base-100 p-6 rounded-lg w-md">
                        <h2 className="text-xl font-bold mb-4">Post a Job</h2>
                        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                            <input
                                type="text"
                                name="title"
                                value={newJob.title}
                                onChange={handleInputChange}
                                placeholder="Job Title"
                                className="input input-bordered w-full"
                                required
                            />
                            <textarea
                                name="description"
                                value={newJob.description}
                                onChange={handleInputChange}
                                placeholder="Job Description"
                                className="textarea textarea-bordered w-full"
                                required
                            />
                            <input
                                type="number"
                                name="amount"
                                value={newJob.amount}
                                onChange={handleInputChange}
                                placeholder="Amount"
                                className="input input-bordered w-full"
                                required
                            />
                            <input
                                type="number"
                                name="duration"
                                value={newJob.duration}
                                onChange={handleInputChange}
                                placeholder="Duration"
                                className="input input-bordered w-full"
                                required
                            />
                            <div className="flex justify-end gap-2 mt-2">
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Post
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}