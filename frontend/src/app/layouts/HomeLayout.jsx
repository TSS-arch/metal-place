import React, { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LogOut, FlaskConical, Users } from "lucide-react";

import { logoutUser } from "../../features/auth/state/auth/authAction";
import { disconnectSocket } from "../../config/socket";
import { useUnread } from "../../features/chat/hooks/useUnread";
import UnreadBadge from "../../features/chat/ui/components/UnreadBadge";

// Section links for the one-page marketing site (shown only on /home).
// `route: true` items navigate to a separate page instead of scrolling.
const NAV_LINKS = [
  { label: "Products", href: "#products" },
  { label: "Services", href: "#services" },
  { label: "Why Us", href: "#why" },
  { label: "Standards", href: "#standards" },
  { label: "Training Calendar", to: "/home/training-calendar" },
  { label: "Contact", href: "#contact" },
];

// White sticky navbar used across the app (marketing site + chat pages).
const HomeLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((store) => store.auth);

  const onHome = location.pathname === "/home";
  const [logoFailed, setLogoFailed] = useState(false);
  const { total } = useUnread();

  const onLogout = async () => {
    disconnectSocket();
    await dispatch(logoutUser());
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* logo */}
          <button
            onClick={() => navigate("/home")}
            className="flex items-center gap-2.5 font-semibold shrink-0"
          >
            {logoFailed ? (
              <>
                <span className="w-9 h-9 rounded-lg bg-gold flex items-center justify-center text-navy-deep">
                  <FlaskConical size={18} />
                </span>
                <span className="text-navy">
                  Metaloitte<span className="text-gold">Labs</span>
                </span>
              </>
            ) : (
              <img
                src="/images/logo.png"
                alt="Metaloitte Labs"
                className="h-9 w-auto"
                onError={() => setLogoFailed(true)}
              />
            )}
          </button>

          {/* section links (home only) */}
          {onHome && (
            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
              {NAV_LINKS.map((l) =>
                l.to ? (
                  <button
                    key={l.to}
                    onClick={() => navigate(l.to)}
                    className="hover:text-navy transition-colors"
                  >
                    {l.label}
                  </button>
                ) : (
                  <a
                    key={l.href}
                    href={l.href}
                    className="hover:text-navy transition-colors"
                  >
                    {l.label}
                  </a>
                )
              )}
            </nav>
          )}

          {/* actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => navigate("/home/forum")}
              className="relative inline-flex items-center gap-2 h-10 px-3 sm:px-4 rounded-lg bg-navy hover:bg-navy-light text-white text-sm font-medium transition-colors"
            >
              <Users size={16} />
              <span className="hidden sm:inline">Open Forum</span>
              {total > 0 && (
                <UnreadBadge
                  count={total}
                  className="absolute -top-1.5 -right-1.5 border-2 border-white"
                />
              )}
            </button>
            <span className="text-sm text-slate-500 hidden md:block">
              {user?.name}
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase">
                {user?.role}
              </span>
            </span>
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy transition-colors"
            >
              <LogOut size={18} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default HomeLayout;
  