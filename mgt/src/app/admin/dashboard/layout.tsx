import { Suspense } from "react";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin";
import DeliveryProvider from "./marketing/DeliveryProvider";
import Sidebar from "./Sidebar";
import "./dashboard.css";

async function Workspace({ children }: { children: React.ReactNode }) {
  const admin = await currentAdmin();
  if (!admin) redirect("/admin");
  return (
    <div className="workspace fixed inset-0 flex flex-col overflow-hidden lg:flex-row">
      <Sidebar name={[admin.firstName, admin.lastName].filter(Boolean).join(" ")} email={admin.email} />
      <div className="flex-1 overflow-auto">
        <div className="mx-auto max-w-[1500px] space-y-6 p-4 md:p-8 xl:p-10">
          <DeliveryProvider>{children}</DeliveryProvider>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<p className="p-10">Opening dashboard…</p>}><Workspace>{children}</Workspace></Suspense>;
}
