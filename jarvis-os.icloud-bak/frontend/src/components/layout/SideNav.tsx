import { NavLink } from "react-router-dom";
import { NAV_ITEMS } from "./navItems";

export function SideNav() {
  return (
    <nav className="flex w-56 shrink-0 flex-col gap-1 overflow-y-auto border-r border-jarvis-border px-3 py-4">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
              isActive
                ? "bg-jarvis-cyan/10 text-jarvis-cyanBright shadow-glowSoft"
                : "text-white/45 hover:bg-white/5 hover:text-white/80"
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-jarvis-cyanBright" />}
              <item.icon size={17} strokeWidth={1.75} className="shrink-0" />
              <span className="truncate">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
