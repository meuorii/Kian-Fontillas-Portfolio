import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="public-container public-section-space-bottom pt-[56px] sm:pt-[88px] lg:pt-[120px]">
      <div className="hero-entrance max-w-[880px]">
        <div className="media-enter hero-portrait-enter enter-delay-1 relative size-[120px] overflow-hidden rounded-full border border-border bg-secondary sm:size-[152px] lg:size-40">
          <Image src="/profile.png" alt="Portrait of Kian Fontillas" fill priority sizes="(max-width: 639px) 120px, (max-width: 1023px) 152px, 160px" className="object-cover object-[50%_24%]" />
        </div>
        <div className="page-enter hero-name-enter enter-delay-1 mt-6">
          <h1 id="hero-heading" className="text-[clamp(2.25rem,4.8vw,4.25rem)] font-semibold leading-[1.08] tracking-[-0.035em]">Hey, I&apos;m Kian Fontillas.</h1>
          <p className="mt-4 text-[clamp(1.5rem,2.8vw,2.25rem)] font-medium leading-tight tracking-[-0.025em] text-muted">Full-Stack Developer</p>
        </div>
        <div className="content-enter enter-delay-2">
          <p className="mt-8 max-w-[58ch] text-lg leading-8 text-muted sm:text-xl sm:leading-9">
            I build software, from interfaces and APIs to databases and AI features. I like figuring out how those pieces fit together and making the result straightforward to use.
          </p>
        </div>
        <div className="content-enter hero-actions-enter enter-delay-3 mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/projects" className="group motion-control inline-flex min-h-12 items-center gap-2 rounded-md bg-foreground px-6 text-base font-semibold text-background hover:bg-muted active:scale-[.98]">
            View Projects <ArrowUpRight size={17} aria-hidden="true" className="motion-arrow" />
          </Link>
          <a href="/Kian-Fontillas-CV.pdf" download className="motion-control inline-flex min-h-12 items-center gap-2 text-base font-medium text-foreground hover:text-focus">
            Download CV <ArrowDown size={16} aria-hidden="true" />
          </a>
          <Link href="#contact" className="motion-control inline-flex min-h-12 items-center text-base font-medium text-muted hover:text-foreground">Get in Touch</Link>
        </div>
      </div>
    </section>
  );
}
