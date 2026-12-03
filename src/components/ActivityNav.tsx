import { NavLink } from "react-router-dom";
import { ACTIVITIES } from "../lib/activities";

export default function ActivityNav() {
  return (
    <nav
      aria-label="Atividades"
      className="thin-scroll -mx-4 overflow-x-auto border-b border-line bg-surface px-4"
    >
      <ul className="flex w-max gap-1 py-2">
        {ACTIVITIES.map((a) => {
          const Icon = a.icon;
          return (
            <li key={a.to}>
              <NavLink
                to={a.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-primary text-onprimary"
                      : "text-muted hover:bg-surface2 hover:text-ink"
                  }`
                }
              >
                <Icon size={16} />
                {a.short}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
