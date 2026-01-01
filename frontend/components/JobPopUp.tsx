import React from "react";
import { Decimal } from "@prisma/client/runtime/library";
import axios from "axios";

interface IJob {
    title: string,
    id: string,
    description: string,
    amount: Decimal,
    createdAt: Date,
    duration: number,
    Client:{
      firstName:string,
      lastName:string
    }
}

interface JobPopupProps {
  job: IJob | null;
  onClose: () => void;
}

const JobPopup: React.FC<JobPopupProps> = ({ job, onClose }) => {
  if (!job) return null;
  const apply = async()=>{
    const res = await axios.post("/api/job/apply",{jobId:job.id});
    if(res.data.success){
        alert("Applied Successfully");
    }else{
        alert("Application Failed");
    }
  }
  return (
    <div className="fixed inset-0 bg-black/85 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-base-100 p-6 rounded-xl max-w-md w-full space-y-3 shadow-xl">
        <h2 className="text-xl font-bold">{job.title}</h2>

        <p><span className="font-semibold">Amount:</span> {job.amount.toString()} Eth</p>
        <p><span className="font-semibold">Duration:</span> {job.duration} days</p>
        <p><span className="font-semibold">Client:</span> {job.Client.firstName} {job.Client.lastName}</p>
        <p><span className="font-semibold">Created At:</span> Date</p>
        <p className="opacity-90">{job.description}</p>
        <button type="button"
          onClick={()=>{apply();onClose()}}
          className="btn btn-primary w-full mt-4">
          Apply
        </button>
        <button type="button"
          onClick={onClose}
          className="btn btn-error w-full mt-4">
          Close
        </button>
      </div>
    </div>
  );
};

export default JobPopup;
