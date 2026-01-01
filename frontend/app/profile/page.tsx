"use client";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useEffect, useState } from "react";
import axios from "axios";
import UpdateSkill from "@/components/UpdateSkill";
import NavWithWallet from "@/components/NavWithWallet";
interface IuserData {
    firstName: string,
    lastName: string,
    rating: number,
    skills: string[],
    walletAddress: string
}
export default function Profile() {
    const account = useAccount();
    const [userData, setUserData] = useState<null | IuserData>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isAdding, setIsAdding] = useState(false);
    useEffect(() => {
        async function getProfileData() {
            const result = await axios.get("api/profile");
            setUserData(result.data.user);
        }
        getProfileData();
    }, [account.status, isUpdating])
    if (account.status === "disconnected") {
        return (
            <div className="p-10 flex flex-col w-full min-h-screen items-center justify-center">
                <p className="text-lg">Please connect your wallet to continue</p>
                <ConnectButton />
            </div>
        );
    }
    else if (account.status === "connecting") {
        return (
            <div className="p-10 flex flex-col w-full min-h-screen items-center justify-center">
                <p className="text-3xl">Please Wait Wallet Is Connecting</p>
            </div>
        )
    }
    else {
        return (
            <div className="bg-base-300 w-full min-h-screen">
                <NavWithWallet />
                <div className={`bg-base-300 flex flex-col items-center w-full min-h-screen justify-center ${isUpdating ? "bg-black/50" : ""}`} >
                    {isUpdating ? <UpdateSkill isAdding={isAdding} setIsUpdating={setIsUpdating} /> : null}
                    <h1 className="text-5xl font-bold mb-2">Your Profile</h1>
                    <div className={`w-200 border-2 bg-base-100 py-15 border-neutral-400 gap-y-8 rounded-2xl flex flex-col items-center ${isUpdating ? "bg-black/10" : ""}`}>
                        <div className="w-full text-center">
                            <h1 className="text-4xl font-black">{userData?.firstName} {userData?.lastName}</h1>
                        </div>
                        <div className="w-full flex justify-around">
                            <div className="flex flex-col w-[45%] items-end">
                                <h1 className="text-2xl font-semibold">Wallet Address</h1>
                                <h1 className="text-2xl font-semibold">Rating</h1>
                            </div>
                            <div className="flex flex-col w-[45%] items-start">
                                <h1 className="text-2xl font-semibold">{userData?.walletAddress.substring(0, 8)}...</h1>
                                <h1 className="text-2xl font-semibold">{userData?.rating}</h1>
                            </div>
                        </div>
                        <div className="w-full text-center">
                            <h1 className="text-2xl font-semibold mb-3">Skills</h1>
                            <div className="w-full px-30 flex flex-wrap gap-4 justify-center">
                                {userData?.skills.map((s, k) => {
                                    return (
                                        <span key={k} className="badge badge-neutral badge-lg cursor-pointer">{s}</span>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                    <div className="w-240 mt-4 flex justify-center gap-3">
                        <button type="button" className="btn btn-dash">Change Name</button>
                        <button type="button" className="btn btn-dash" onClick={() => { setIsAdding(true); setIsUpdating(true) }}>Add Skill</button>
                        <button type="button" className="btn btn-dash" onClick={() => { setIsAdding(false); setIsUpdating(true) }}>Remove Skill</button>
                    </div>
                </div>
            </div>
        )
    }
}