"use client";
import axios from "axios";
import { useState } from "react";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useRouter } from "next/navigation";
export default function Register() {
    const router = useRouter();
    const account = useAccount();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [skills, setSkills] = useState<string[]>([]);
    const [skillInput,setSkillInput] = useState("");
    const [about, setAbout] = useState("");
    if (account.status === "disconnected") {
        return (
            <div className="p-10 flex flex-col w-full h-full items-center justify-center">
                <p className="text-lg">Please connect your wallet to continue</p>
                <ConnectButton />
            </div>
        );
    }
    else if(account.status === "connecting"){
            <div className="p-10 flex flex-col w-full h-full items-center justify-center">
                <p className="text-3xl">Please Wait Wallet Is Connecting</p>
            </div>
    }
    const addSkill = (skill:string)=>{
        setSkills((s)=>[...s,skill]);
    }
    const register = async()=>{
        const result = await axios.post("/api/profile/create",{skills,firstName,lastName,about});
        if(result.status!=200){
            alert(result.data.message);
        }else{
            alert("Success");
            router.push("/profile");
        }
    }
    return(
        <div className="bg-black/45 min-h-screen w-full flex flex-col items-center justify-center">
            <div className="bg-base-100 h-160 w-220 flex flex-col rounded-2xl py-10 gap-y-4" >
                <h1 className="text-black text-3xl font-bold mb-8 text-center">Register Your Profile</h1>
                <div className="flex w-full px-8 gap-3 justify-center">
                    <input type="text" value={firstName} onChange={(e)=>setFirstName(e.target.value)} className="input" placeholder="First Name" />
                    <input type="text" value={lastName} onChange={(e)=>setLastName(e.target.value)} className="input" placeholder="Last Name" />
                </div>
                <div className="flex w-full px-8 gap-3 justify-center">
                    <textarea value={about} onChange={(e)=>setAbout(e.target.value)} className="textarea" placeholder="About" />
                </div>
                <h1 className="text-black text-xl font-semibold text-center mr-16">Add Your Skills</h1>
                <div className="flex w-full px-8 gap-3 justify-center">
                    <input value={skillInput} onChange={(e)=>setSkillInput(e.target.value)} type="text" className="input" placeholder="e.g. React" />
                    <button className="btn btn-secondary" onClick={()=>{addSkill(skillInput);setSkillInput("")}} type="button">Add</button>
                </div>
                <div className="px-2 gap-1 flex flex-wrap justify-center">
                    {skills.map((s,k)=>{
                        return(
                            <span key={k} className="badge badge-success">{s}</span>
                        )
                    })}
                </div>
                <div className="flex w-full px-8 gap-3 justify-center">
                    <button className="btn btn-primary btn-lg" type="button" onClick={register}>Register</button>
                </div>
            </div>
        </div>
    )
}