import axios from "axios"
import { useState } from "react"

export default function UpdateSkill({isAdding,setIsUpdating}:{isAdding: boolean, setIsUpdating: React.Dispatch<React.SetStateAction<boolean>>}) {
    const [skill, setSkill] = useState("");
    const update = async () => {
        try {
            if(skill.trim().length==0){
                alert("Please write a skill");
                return;
            }
            if (isAdding) {
                await axios.put("/api/profile/skills/add", { newSkill: skill });
            } else {
                await axios.put("/api/profile/skills/remove", { skill });
            }
        }catch(err){
            console.log(err);
            alert(`Some error occurred`);
        }
        setIsUpdating(false);
    }
    return (
        <div className="absolute h-100 w-160 bg-base-100 shadow-2xl flex flex-col justify-center items-center rounded-2xl">
            <h1 className="text-xl font-semibold mb-3">{isAdding?"Add Skill":"Remove Skill"}</h1>
            <input type="text" value={skill} onChange={(e) => { setSkill(e.target.value) }} className="input" placeholder="Skill" />
            <div className="flex gap-3 mt-5">
                <button type="button" onClick={update} className="btn btn-primary">{isAdding ? "Add" : "Remove"}</button>
                <button type="button" onClick={()=>setIsUpdating(false)} className="btn btn-error">Cancel</button>
            </div>
        </div>
    )
}