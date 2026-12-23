import { ArrowUp } from "lucide-react";
import { socialLinks } from "@/data/site-links";

export default function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="public-container flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 text-sm text-muted">
        <p>Kian Fontillas <span aria-hidden="true">·</span> © {new Date().getFullYear()}</p>
        <div className="flex flex-wrap items-center gap-x-5">
          {socialLinks.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:text-foreground">{label}</a>)}
          <a href="#top" className="inline-flex min-h-11 items-center gap-1.5 hover:text-foreground">Back to Top <ArrowUp size={14} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}

