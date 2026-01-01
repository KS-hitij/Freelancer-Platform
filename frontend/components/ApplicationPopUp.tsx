"use client";
import axios from "axios";
import { Decimal } from "@prisma/client/runtime/library";
import React from "react";
import { JobStatus } from "@prisma/client";
import { useWriteContract, usePublicClient } from 'wagmi';
import { contractABI, contractAddress } from "@/lib/contract";
import encodeJobInputs from "@/lib/encodeJobInput";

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

interface ApplicationPopupProps {
    job: IJob | null;
    onClose: () => void;
}
const ApplicationPopUp: React.FC<ApplicationPopupProps> = ({ job, onClose }) => {
    const { writeContractAsync } = useWriteContract();
    const client = usePublicClient();

    if (!job) return null;
    const assign = async (job: IJob, freelancerId: string) => {
        const { jobIdBytes32, meta } = encodeJobInputs(job.id, "sehfaibfiaeb");
        try {
            let res = await axios.get("/api/job/isAssignValid", { params: { jobId: job.id, freelancerId } });
            if (res.data.success) {
                const txhash = await writeContractAsync({ abi: contractABI, address: contractAddress, functionName: "addFreelancer", args: [jobIdBytes32, res.data.freelancerAddress] });
                const reciept = await client?.waitForTransactionReceipt({ hash: txhash });
                if (reciept?.status === "success") {
                    res = await axios.put("/api/job/assign", { jobId: job.id, assignedId: freelancerId, txhash });
                    if (res.data.success) {
                        alert("Freelancer assigned");
                        onClose();
                    } else {
                        alert("Failure");
                    }
                }
            } else {
                alert("Failure");
            }
        } catch (err: any) {
            alert("Failure");
            console.log(err.message);
        }
    }
    return (
        <div className="fixed inset-0 bg-black/85 bg-opacity-50 flex flex-col items-center justify-center z-50">
            <div className="bg-base-100 w-[70%] min-h-[50%] flex flex-col items-center gap-4 text-center rounded-2xl">
                <h2 className="text-2xl font-bold mb-8">{job.title}</h2>
                {job.peopleApplied.map((person, key) => {
                    return (
                        <div key={key} className="bg-base-100 flex flex-col items-center p-6 rounded-xl max-w-md w-full space-y-5 shadow-xl">
                            <h2 className="text-xl font-bold">{person.firstName} {person.lastName}</h2>
                            <h2 className="text-xl font-bold">About</h2>
                            <p>{person.about}</p>
                            <p>Rating: {person.rating}</p>
                            <button type="button" onClick={() => { assign(job, person.id) }} className="btn btn-primary">Assign</button>
                        </div>
                    )
                })}
                <button type="button"
                    onClick={onClose}
                    className="btn btn-error mt-4">
                    Close
                </button>
            </div>
        </div>
    )
}

export default ApplicationPopUp;