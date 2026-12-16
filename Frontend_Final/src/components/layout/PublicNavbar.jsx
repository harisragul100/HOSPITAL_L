import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Cross, Menu, Phone, X } from "lucide-react";
import { HOSPITAL } from "@/utils/constants";

const links = [
  { label: "Home", hash: "" },
  { label: "Services", hash: "#services" },
  { label: "Doctors", hash: "#doctors" },
  { label: "Contact us", hash: "#contact" },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Home / Services / Doctors / Contact are sections of the home page ("/").
  // From any other page this goes to the home page; on the home page it scrolls.
  const go = (hash) => (e) => {
    e.preventDefault();
    setOpen(false);
    if (location.pathname !== "/") {
      navigate(`/${hash}`);
      return;
    }
    if (!hash) window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
    navigate(`/${hash}`, { replace: true });
  };

  return (
    <header>
      <div className="flex justify-end bg-primary px-6 py-1.5 text-xs text-white">
        <a href={`tel:${HOSPITAL.emergencyTel}`} className="flex items-center gap-1.5">
          <Phone size={12} /> For emergency {HOSPITAL.emergency}
        </a>
      </div>
      <div className="relative flex items-center justify-between bg-white px-6 py-3 shadow-card">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="rounded-lg bg-primary p-1.5 text-white">
            <Cross size={16} />
          </span>
          {HOSPITAL.name}
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-gray-700 md:flex">
          {links.map(({ label, hash }) => (
            <a key={label} href={`/${hash}`} onClick={go(hash)} className="hover:text-primary">{label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary-dark">
            Login
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 md:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Phone menu */}
        {open && (
          <nav className="absolute inset-x-0 top-full z-30 border-t border-gray-100 bg-white px-6 py-3 shadow-lg md:hidden">
            {links.map(({ label, hash }) => (
              <a key={label} href={`/${hash}`} onClick={go(hash)} className="block rounded-lg px-2 py-3 text-gray-700 hover:bg-gray-50">
                {label}
              </a>
            ))}
            <Link to="/register" onClick={() => setOpen(false)} className="block rounded-lg px-2 py-3 font-medium text-primary hover:bg-gray-50">
              Create patient account
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
