"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import ThemeToggle from "./ThemeToggle";
import { githubAvatarUrl } from "@/data/site-links";

const links = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const handlePointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        if (menuRef.current?.contains(document.activeElement) && !(event.target instanceof Element && event.target.closest("a, button, input, select, textarea"))) menuButtonRef.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const handleDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMenuOpen(false);
        if (menuRef.current?.contains(document.activeElement)) headerRef.current?.querySelector<HTMLAnchorElement>('nav[aria-label="Primary"] a')?.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handlePointer);
    desktop.addEventListener("change", handleDesktop);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handlePointer);
      desktop.removeEventListener("change", handleDesktop);
    };
  }, [menuOpen]);

  const active = pathname === "/" ? "Home" : pathname.startsWith("/projects") ? "Projects" : "";
  const navigate = (restoreFocus = false) => {
    setMenuOpen(false);
    if (restoreFocus) menuButtonRef.current?.focus();
  };

  return (
    <header ref={headerRef} className="nav-enter w-full pt-4 sm:pt-5">
      <div className="public-container relative flex min-h-16 items-center justify-between gap-2">
        <a href="https://github.com/meuorii" target="_blank" rel="noopener noreferrer" className="group motion-control inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-md">
          <span className="motion-control flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-muted [@media(hover:hover)_and_(pointer:fine)]:group-hover:border-muted">
            {avatarFailed ? <FaGithub size={19} aria-hidden="true" /> : (
              // The GitHub avatar endpoint is used directly so it can fail gracefully.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={githubAvatarUrl} alt="" width={36} height={36} onError={() => setAvatarFailed(true)} className="size-full object-cover" />
            )}
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-[-0.025em]">@meuorii<span aria-hidden="true" className="text-accent">_</span></span>
            <span className="mt-1 flex items-center gap-1 text-[10px] font-medium tracking-wide text-muted"><FaGithub size={11} aria-hidden="true" /> IN GITHUB</span>
          </span>
        </a>

        <nav aria-label="Primary" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {links.map(({ label, href }) => (
            <Link key={label} href={href} onClick={() => navigate()} aria-current={active === label ? "page" : undefined}
              className={`motion-control inline-flex min-h-11 items-center rounded-md px-3 text-sm hover:bg-secondary hover:text-foreground ${active === label ? "font-semibold text-foreground" : "font-medium text-muted"}`}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <button ref={menuButtonRef} type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}
            className="motion-control inline-flex size-11 items-center justify-center rounded-md border border-border text-foreground hover:bg-secondary md:hidden">
            {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
        <nav ref={menuRef} id="mobile-menu" aria-label="Mobile" inert={!menuOpen} aria-hidden={!menuOpen} data-open={menuOpen} className="mobile-menu-panel absolute inset-x-0 top-[calc(100%+6px)] z-40 rounded-lg border border-border bg-surface p-2 md:hidden">
          {links.map(({ label, href }) => (
            <Link key={label} href={href} onClick={() => navigate(true)} aria-current={active === label ? "page" : undefined}
              className={`motion-control flex min-h-11 items-center rounded-md px-3 text-sm font-medium hover:bg-secondary ${active === label ? "bg-secondary text-foreground" : "text-muted"}`}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

