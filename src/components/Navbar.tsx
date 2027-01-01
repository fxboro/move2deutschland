import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  ShieldAlert,
  LogOut,
  Globe,
  Compass,
  GraduationCap,
  Handshake,
} from "lucide-react";
import { supabase, toAppUser, type AppUser } from "../lib/supabase";
import Logo from "./Logo";
import { checkIsAdmin, checkIsPartner, clearRoleCache } from "../utils/auth";
import { authUrl } from "../utils/navigation";

interface NavbarProps {
  isAlwaysSolid?: boolean;
}

export default function Navbar({ isAlwaysSolid = false }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isPartner, setIsPartner] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let mounted = true;

    const syncUser = async (rawUser: any) => {
      const appUser = toAppUser(rawUser);
      if (!mounted) return;
      setUser(appUser);
      if (appUser) {
        const [admin, partner] = await Promise.all([
          checkIsAdmin(appUser),
          checkIsPartner(appUser),
        ]);
        if (mounted) {
          setIsAdmin(admin);
          setIsPartner(partner);
        }
      } else {
        setIsAdmin(false);
        setIsPartner(false);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      syncUser(data.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user ?? null);
    });

    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    document.addEventListener("mousedown", handleClickOutside);

    // Initial check for scroll
    handleScroll();

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      clearRoleCache();
      setIsDropdownOpen(false);
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleNavClick = () => {
    // Hash links are handled by <ScrollManager /> (header-aware offset + focus).
    setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { label: "How it works", href: "/#how-it-works", icon: GraduationCap },
    { label: "Opportunity Card", href: "/opportunity-card", icon: Compass },
    { label: "Programs", href: "/programs", icon: LayoutDashboard },
    { label: "Partners", href: "/partners", icon: Handshake },
    { label: "About", href: "/about", icon: Globe },
  ];

  const isActive = (href: string) => {
    if (href.startsWith("/#")) {
      return location.pathname === "/" && location.hash === href.slice(1);
    }
    return location.pathname === href;
  };

  // Close the mobile menu on navigation and with Escape.
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isMobileMenuOpen]);

  // Explicit header states: top, scrolled, and mobile (menu open). All states
  // use a dark-tinted translucent navy glass surface (`bg-prussian-blue/35`
  // over the dark top hero and `bg-prussian-blue/65` when scrolled or on inner
  // pages) so scrolling content blurs subtly through while keeping white text
  // >= 4.5:1 over pure white, with @supports / prefers-reduced-transparency /
  // forced-colors fallbacks in src/index.css.
  const isSolid = isAlwaysSolid || isScrolled;
  const headerState = isMobileMenuOpen ? "mobile" : isSolid ? "scrolled" : "top";

  return (
    <header>
    <a href="#main-content" className="skip-link">
      Skip to main content
    </a>
    <nav
      aria-label="Primary"
      data-header-state={headerState}
      className={`navbar-glass fixed top-[max(0.75rem,env(safe-area-inset-top))] sm:top-4 left-1/2 -translate-x-1/2 w-[92%] sm:w-[95%] max-w-7xl px-4 md:px-8 flex justify-between items-center z-50 rounded-2xl transition-[background-color,padding,box-shadow] duration-200 text-white border border-white/20 backdrop-blur-md backdrop-saturate-150 ${
        isSolid
          ? "bg-prussian-blue/65 py-2 md:py-2.5"
          : "bg-prussian-blue/35 py-2.5 md:py-3.5"
      }`}
    >
      {/* Brand Logo */}
      <Logo size="lg" variant="light" />

      {/* Desktop Links */}
      <ul className="hidden lg:flex items-center gap-1 xl:gap-3 list-none m-0 p-0">
        {navLinks.map((link) => {
          const active = isActive(link.href);
          return (
            <li key={link.label}>
              <Link
                to={link.href}
                onClick={handleNavClick}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center min-h-11 px-2 xl:px-3 text-xs xl:text-sm font-semibold whitespace-nowrap rounded-lg border-b-2 transition-colors duration-200 ${
                  active
                    ? "text-gold-bright border-gold-bright bg-prussian-blue-dark/45"
                    : "text-white border-transparent hover:text-gold-bright"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Desktop Actions / Auth dropdown */}
      <div className="hidden lg:flex items-center gap-2 xl:gap-4 shrink-0">
        {user ? (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-haspopup="true"
              aria-expanded={isDropdownOpen}
              className="flex items-center gap-2 bg-white/10 text-white border border-white/30 font-semibold py-2 px-3 xl:px-4 min-h-11 rounded-full hover:bg-white/20 transition-colors group text-xs xl:text-sm"
            >
              <div className="w-7 h-7 xl:w-8 xl:h-8 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold overflow-hidden border border-gold/30 shrink-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  user.displayName?.charAt(0) || user.email?.charAt(0) || "U"
                )}
              </div>
              <span className="max-w-[100px] xl:max-w-[120px] truncate">
                {user.displayName || "Account"}
              </span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`}
              />
            </button>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-[60]"
                >
                  <div className="p-4 border-b border-slate-100">
                    <p className="text-sm font-bold text-prussian-blue truncate">
                      {user.displayName || "Candidate"}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-2">
                    <Link
                      to="/dashboard"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-xl transition-colors"
                    >
                      <LayoutDashboard
                        size={18}
                        className="text-prussian-blue"
                      />
                      Go to Dashboard
                    </Link>
                    {isPartner && (
                      <Link
                        to="/partner/dashboard"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-semibold text-prussian-blue hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <Handshake size={18} className="text-prussian-blue" />
                        Partner Portal
                      </Link>
                    )}
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-bold text-gold hover:bg-gold/5 rounded-xl transition-colors"
                      >
                        <ShieldAlert size={18} />
                        Admin Portal
                      </Link>
                    )}
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 w-full px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      <LogOut size={18} />
                      Sign Out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <>
            <Link
              to={authUrl({ mode: "login", redirect: "/dashboard" })}
              className="inline-flex items-center justify-center min-h-11 bg-transparent text-white border border-white/45 font-semibold py-2 px-4 xl:px-6 rounded-full hover:bg-white/15 transition-colors text-xs xl:text-sm"
            >
              Log in
            </Link>
            <Link
              to={authUrl({ mode: "signup", redirect: "/dashboard" })}
              className="inline-flex items-center justify-center min-h-11 bg-gold text-prussian-blue font-bold py-2 px-4 xl:px-6 rounded-full hover:bg-gold-hover transition-colors text-xs xl:text-sm"
            >
              Start application
            </Link>
          </>
        )}
      </div>

      {/* Mobile / Tablet Controls (< lg) */}
      <div className="flex lg:hidden items-center gap-3">
        <button
          className="text-white p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-lg transition-colors cursor-pointer"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute top-[calc(100%+0.5rem)] left-4 right-4 bg-prussian-blue border border-white/20 rounded-2xl flex flex-col p-4 max-h-[calc(100dvh-7rem)] overflow-y-auto gap-4 lg:hidden shadow-2xl origin-top z-50 text-white"
            role="menu"
          >
            {/* Mobile nav links */}
            <div className="flex flex-col gap-2 border-b border-white/10 pb-4">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.label}
                    to={link.href}
                    onClick={handleNavClick}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 min-h-11 rounded-xl transition-colors ${
                      isActive(link.href)
                        ? "bg-white/15 text-gold font-semibold"
                        : "text-white hover:bg-white/10"
                    }`}
                    role="menuitem"
                  >
                    <Icon size={18} className="text-gold" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {user ? (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="flex flex-col gap-4"
              >
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center text-gold font-bold overflow-hidden border border-gold/30 shrink-0">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Profile"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      user.displayName?.charAt(0) ||
                      user.email?.charAt(0) ||
                      "U"
                    )}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-white font-bold truncate">
                      {user.displayName || "Candidate"}
                    </p>
                    <p className="text-slate-400 text-xs truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <Link
                  to="/dashboard"
                  onClick={() => setIsMobileMenuOpen(false)}
                  role="menuitem"
                  className="w-full text-center bg-white/10 text-white border border-white/20 font-semibold py-3 px-6 rounded-xl hover:bg-white/20 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-gold transition-all"
                >
                  Dashboard
                </Link>
                {isPartner && (
                  <Link
                    to="/partner/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    role="menuitem"
                    className="w-full text-center bg-white/15 text-white border border-gold/40 font-semibold py-3 px-6 rounded-xl hover:bg-white/25 focus:bg-white/25 focus:outline-none focus:ring-2 focus:ring-gold transition-all"
                  >
                    Partner Portal
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setIsMobileMenuOpen(false)}
                    role="menuitem"
                    className="w-full text-center bg-gold text-prussian-blue font-bold py-3 px-6 rounded-xl hover:bg-yellow-400 focus:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-white transition-all"
                  >
                    Admin Portal
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleSignOut();
                    setIsMobileMenuOpen(false);
                  }}
                  role="menuitem"
                  className="w-full text-center bg-red-500/10 text-red-400 border border-red-500/20 font-semibold py-3 px-6 rounded-xl hover:bg-red-500/20 focus:bg-red-500/20 focus:outline-none focus:ring-2 focus:ring-red-500 transition-all"
                >
                  Sign Out
                </button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="flex flex-col gap-4"
              >
                <Link
                  to={authUrl({ mode: "login", redirect: "/dashboard" })}
                  onClick={() => setIsMobileMenuOpen(false)}
                  role="menuitem"
                  className="w-full min-h-11 text-center bg-white/10 text-white border border-white/30 font-semibold py-3 px-6 rounded-xl hover:bg-white/20 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to={authUrl({ mode: "signup", redirect: "/dashboard" })}
                  onClick={() => setIsMobileMenuOpen(false)}
                  role="menuitem"
                  className="w-full min-h-11 text-center bg-gold text-prussian-blue font-bold py-3 px-6 rounded-xl hover:bg-gold-hover transition-colors"
                >
                  Start application
                </Link>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
    </header>
  );
}
