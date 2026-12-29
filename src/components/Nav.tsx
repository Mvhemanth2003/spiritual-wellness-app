"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const tabs = [["/", "Talk", "talk"], ["/browse", "Browse", "book"], ["/japa", "Japa", "mala"], ["/settings", "Settings", "settings"]] as const;

export function Nav({ hidden = false }: { hidden?: boolean }) {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Main" data-hidden={hidden || undefined} inert={hidden}>
      {tabs.map(([href, name, icon]) => (
        <Link key={href} href={href} aria-current={path === href || (href === "/browse" && path.startsWith("/shloka")) ? "page" : undefined}>
          <Icon name={icon} size={23} />
          {name}
        </Link>
      ))}
    </nav>
  );
}
