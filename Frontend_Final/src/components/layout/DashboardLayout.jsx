import { useState } from "react";
import { Outlet } from "react-router-dom";
import DarkSidebar from "./DarkSidebar";
import Navbar from "./Navbar";

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen gap-5 bg-page p-3 lg:p-5">
      {/* Desktop sidebar */}
      <aside className="sticky top-5 hidden h-[calc(100vh-2.5rem)] w-72 shrink-0 rounded-3xl bg-sidebar lg:block">
        <DarkSidebar />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-72 bg-sidebar" onClick={(e) => e.stopPropagation()}>
            <DarkSidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1 space-y-5">
        <Navbar onMenu={() => setOpen(true)} />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
