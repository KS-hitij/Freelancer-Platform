import React, { useEffect, useState } from "react";
import axios from "axios";
import { JobStatus } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";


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

interface FreelancerPopupProps {
    job: IJob | null;
    onClose: () => void;
}
interface Ifreelancer {
    firstName: true,
    lastName: true,
    skill: string[],
    rating: number,
    about: string
}

const JobPopup: React.FC<FreelancerPopupProps> = ({ job, onClose }) => {
    const [freelancer, setFreelancer] = useState<null | Ifreelancer>(null);
    useEffect(() => {
        async function getFreelancerInfo() {
            if (!job || !(job.status === JobStatus.IN_PROGRESS || job.status === JobStatus.COMPLETED || job.status === JobStatus.PAID)) {
                return null;
            } else {
                const res = await axios.get("/api/freelancer", { params: { jobId: job.id } });
                if (res.data.success) {
                    setFreelancer(res.data.freelancer);
                } else {
                    alert("Failure to fetch Freelancer Info");
                }
            }
        }
        getFreelancerInfo();
    })
    if (!job || !(job.status === JobStatus.IN_PROGRESS || job.status === JobStatus.COMPLETED || job.status === JobStatus.PAID)) return null;
    return (
        <div className="fixed inset-0 bg-black/85 bg-opacity-50 flex flex-col items-center justify-center z-50">
            <div className="bg-base-100 w-[70%] min-h-[50%] flex flex-col items-center gap-4 text-center rounded-2xl">
                <h2 className="text-2xl font-bold mb-2">{job.title}</h2>
                <h2 className="text-2xl font-bold mb-4">Freelancer</h2>
                <div className="bg-base-100 flex flex-col items-center p-6 rounded-xl max-w-md w-full space-y-5 shadow-xl">
                    <h2 className="text-xl font-bold">{freelancer?.firstName} {freelancer?.lastName}</h2>
                    <h2 className="text-xl font-bold">About</h2>
                    <p>{freelancer?.about}</p>
                    <p>Rating: {freelancer?.rating}</p>
                </div>
                <button type="button"
                    onClick={onClose}
                    className="btn btn-error mt-4">
                    Close
                </button>
            </div>
        </div>
    )
}

export default JobPopup;