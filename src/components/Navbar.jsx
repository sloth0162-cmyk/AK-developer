import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Menu, UserRound, X } from "lucide-react";
import { useUser } from "../lib/useUser";

const links = [["/", "Home"], ["/property", "Properties"], ["/blogpage", "Blogs"], ["/news", "News"], ["/about", "About us"]];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const user = useUser();
  return (
    <header className="mast" onKeyDown={e => e.key === "Escape" && setOpen(false)}>
      <Link to="/" className="wordmark" aria-label="AK Developer home">
        <svg width="40" height="42" viewBox="0 0 40 42" fill="none" stroke="currentColor" strokeWidth="3.5">
          <path d="M3 37V16L19 4V37M11 37V20L19 14M20 25L36 9M24 21L37 37"/>
        </svg>
        <span>AK <b>Developer</b></span>
      </Link>
      <nav className={open ? "expanded" : ""}>
        {links.map(([path,label]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{label}</NavLink>)}
        <Link className="lg:hidden" to="/connect">Book a site visit</Link>
      </nav>
      <div className="flex items-center gap-4">
        <Link to="/profile" className="flex items-center gap-2"><UserRound size={18}/>{user ? "Profile" : "Sign in"}</Link>
        <Link className="visit hidden lg:flex" to="/connect">Book site visit <ArrowUpRight size={17}/></Link>
        <button aria-label="Toggle navigation" aria-expanded={open} className="lg:hidden" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
    </header>
  );
}
