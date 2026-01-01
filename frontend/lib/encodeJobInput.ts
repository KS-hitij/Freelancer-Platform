import { keccak256, stringToHex } from "viem";

export default function encodeJobInputs(jobId: string, meta: string) {
    const jobIdBytes32 = keccak256(stringToHex(jobId)); 

    return {
        jobIdBytes32,
        meta 
    };
}