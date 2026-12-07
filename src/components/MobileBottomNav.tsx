import { useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { useAppNavigate } from "../hooks/useAppNavigate";
import { paths } from "../routes/paths";

type IconName = "home" | "venue" | "specialist" | "favorites" | "profile";

const items: { label: string; path: string; icon: IconName }[] = [
  { label: "Bosh sahifa", path: paths.home, icon: "home" },
  { label: "To‘yxonalar", path: paths.catalog, icon: "venue" },
  { label: "Mutaxassislar", path: paths.specialists, icon: "specialist" },
  { label: "Sevimlilar", path: paths.favorites, icon: "favorites" },
];

function NavIcon({ name, active }: { name: IconName; active: boolean }) {
  const className = `size-5 transition-transform ${active ? "scale-110" : ""}`;
  if (name === "home") return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z" /></svg>;
  if (name === "venue") return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-5h6v5M7 11h.01M12 11h.01M17 11h.01" /></svg>;
  if (name === "specialist") return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="3.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 20c.8-3.7 3.3-5.5 7.5-5.5s6.7 1.8 7.5 5.5M17 4.5l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.5.8.3-1.7-1.2-1.2 1.7-.2.7-1.6Z" /></svg>;
  if (name === "favorites") return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M20.8 8.8c0 5.5-8.8 10.2-8.8 10.2S3.2 14.3 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z" /></svg>;
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="3.2" /><path strokeLinecap="round" strokeLinejoin="round" d="M5 20c.7-3.5 3-5.2 7-5.2s6.3 1.7 7 5.2" /></svg>;
}

export default function MobileBottomNav() {
  const navigate = useAppNavigate();
  const location = useLocation();
  const { user } = useAppContext();
  const profilePath = user?.role === "customer" ? paths.account.root : paths.auth;
  const profileActive = location.pathname.startsWith("/account") || location.pathname === paths.auth;

  return (
    <nav aria-label="Mobil navigatsiya" className="fixed inset-x-0 bottom-0 z-50 border-t bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur lg:hidden" style={{ borderColor: "var(--border)" }}>
      <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
        {items.map((item) => {
          const active = item.path === paths.home ? location.pathname === paths.home : location.pathname.startsWith(item.path);
          return <button key={item.path} type="button" onClick={() => navigate(item.path)} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition ${active ? "bg-[#E8F8F1] text-[#008F5A]" : "text-gray-500 hover:bg-gray-50"}`} aria-current={active ? "page" : undefined}><NavIcon name={item.icon} active={active} /><span className="max-w-full truncate">{item.label}</span></button>;
        })}
        <button type="button" onClick={() => navigate(profilePath)} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition ${profileActive ? "bg-[#E8F8F1] text-[#008F5A]" : "text-gray-500 hover:bg-gray-50"}`} aria-current={profileActive ? "page" : undefined}><NavIcon name="profile" active={profileActive} /><span className="max-w-full truncate">Profil</span></button>
      </div>
    </nav>
  );
}
