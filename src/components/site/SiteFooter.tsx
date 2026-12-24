import ScrollEntrance from "./ScrollEntrance";
import { ArrowUp } from "lucide-react";
import { socialLinks } from "@/data/site-links";

export default function SiteFooter() {
  return (
    <footer>
      <ScrollEntrance className="footer-entrance" initialDelay={240}>
        <div className="public-container public-section-space flex flex-col items-start justify-between gap-5 text-sm text-muted sm:flex-row sm:items-center sm:gap-8">
          <p className="font-medium text-foreground">Kian Fontillas <span aria-hidden="true" className="px-1 text-muted">·</span><span className="font-normal text-muted">© {new Date().getFullYear()}</span></p>
          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {socialLinks.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="motion-control inline-flex min-h-11 items-center hover:text-foreground">{label}</a>)}
            <a href="#top" className="group motion-control inline-flex min-h-11 items-center gap-1.5 hover:text-foreground">Back to Top <ArrowUp size={14} aria-hidden="true" className="motion-arrow" /></a>
          </nav>
        </div>
      </ScrollEntrance>
    </footer>
  );
}

