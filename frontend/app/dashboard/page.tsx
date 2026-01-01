"use client";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import NavWithWallet from "@/components/NavWithWallet";
import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Decimal } from "@prisma/client/runtime/library";
import JobPopup from "@/components/JobPopUp";


interface IJob {
  title: string,
  id: string,
  description: string,
  amount: Decimal,
  createdAt: Date,
  duration: number,
  Client: {
    firstName: string,
    lastName: string
  }
}

export default function Dashboard() {
  const { isConnected } = useAccount();
  const [jobs, setJobs] = useState<IJob[] | null>(null);
  const [skipNo, setSkipNo] = useState(1);
  const [selectedJob, setSelectedJob] = useState<IJob | null>(null);
  const router = useRouter();
  useEffect(() => {
    async function checkForProfile() {
      if (isConnected) {
        const result = await axios.get("api/profile");
        if (!result.data.exists) {
          router.push("profile/register");
        }
      }
    }
    async function getJobs() {
      const res = await axios.get("/api/dashboard", { params: { skipNo: 0 } });
      if (res.data.success) {
        setJobs(res.data.jobs);
      } else {
        alert("Failed to fetch jobs");
      }
    }
    checkForProfile();
    getJobs();
  }, [isConnected, router,selectedJob]);
  if (isConnected) {
    return (
      <div className="bg-base-300 min-h-screen w-full flex flex-col items-center">
        <NavWithWallet />
        <div className="w-full max-w-2xl mt-8 space-y-3 mx-auto px-4 pt-20">
          {jobs?.map((job) => (
            <div
              key={job.id}
              onClick={() => setSelectedJob(job)}
              className="p-4 bg-base-100 rounded-lg shadow cursor-pointer hover:bg-base-200 transition"
            >
              <h2 className="text-lg font-semibold">{job.title}</h2>
              <p className="text-sm opacity-80">
                Amount: {job.amount.toString()}
              </p>
            </div>
          ))}
        </div>
        <JobPopup job={selectedJob} onClose={() => setSelectedJob(null)} />
      </div>
    );
  }

  return (
    <div className="p-10 flex flex-col items-center justify-center">
      <p className="text-lg">Please connect your wallet to continue</p>
      <ConnectButton />
    </div>
  );
}
