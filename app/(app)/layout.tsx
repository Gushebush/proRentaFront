import Sidebar from "@/components/Sidebar";
import AdSlot from "@/components/AdSlot";

// Общий каркас всех страниц после регистрации: меню слева + контент
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <Sidebar />
      <main className="main">
        {children}
        <AdSlot className="ad--inline" />
      </main>
    </div>
  );
}
