"use client";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function NavWithWallet() {
    return (
        <div className="w-full fixed top-0 left-0 border-b-2 border-gray-200 bg-base-300">
            <div className="max-w-6xl mx-auto px-4 navbar">
                <div className="navbar-start flex gap-5">
                    <Link className="btn btn-ghost" href="/dashboard">Dashboard</Link>
                    <Link className="btn btn-ghost" href="/profile">Profile</Link>
                    <Link className="btn btn-ghost" href="/jobManager">Post a Job</Link>
                </div>

                <div className="navbar-end">
                    <ConnectButton />
                </div>
            </div>
        </div>
    )
}
