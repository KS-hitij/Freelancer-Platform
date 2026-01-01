import CardWithNoImg from "@/components/CardWithNoImg";
import NavWithWallet from "@/components/NavWithWallet";
import Link from "next/link";
export default function Home() {
  return (
    <div className="bg-base-300 min-h-screen w-full flex flex-col items-center">
      <NavWithWallet/>
      <div className="h-80 w-200 text-center flex items-center">
        <h1 className="text-6xl font-bold text-black break-after-all">Connecting Clients In Need To Freelancers Who Deliver</h1>
      </div>
      <div className="w-full h-auto flex flex-col items-center justify-center">
        <h1 className="text-black text-3xl font-semibold">Explore Millions Of Pros</h1>
        <div className="w-[55%] px-8 flex py-5 gap-10 flex-wrap">
          <CardWithNoImg title="Development And IT" width="78" btnAction="Hire Now" />
          <CardWithNoImg title="Design & Creative" width="78" btnAction="Hire Now" />
          <CardWithNoImg title="AI Services" width="78" btnAction="Hire Now" />
          <CardWithNoImg title="Sales & Marketing" width="78" btnAction="Hire Now" />
          <CardWithNoImg title="Writing & Translation" width="78" btnAction="Hire Now" />
          <CardWithNoImg title="Admin & Support" width="78" btnAction="Hire Now" />
          <CardWithNoImg title="Finance & Accounting" width="78" btnAction="Hire Now" />
        </div>
      </div>
      <div>
        <button type="button" className="btn btn-primary btn-lg"><Link href="/dashboard">Start Now</Link></button>
      </div>
    </div>
  );
}
