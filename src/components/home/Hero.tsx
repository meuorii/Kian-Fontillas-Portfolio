import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

const technologies = ["TypeScript", "React", "Next.js", "Tailwind CSS", "Python", "MongoDB"];

export default function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="public-container pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
      <div className="reading-container hero-entrance">
        <div className="media-enter hero-portrait-enter relative size-[72px] overflow-hidden rounded-full bg-secondary">
          <Image src="/profile(1).png" alt="Portrait of Kian Fontillas" fill sizes="72px" className="object-cover object-[50%_24%]" />
        </div>
        <div className="page-enter hero-name-enter enter-delay-1 mt-6">
          <h1 id="hero-heading" className="text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.035em]">Hey, I&apos;m Kian Fontillas.</h1>
          <p className="mt-3 text-[clamp(1.4rem,3vw,2.25rem)] font-medium leading-tight tracking-[-0.025em] text-muted">Full-Stack Developer</p>
        </div>
        <div className="content-enter enter-delay-2">
          <p className="mt-6 max-w-[62ch] text-base leading-7 text-muted sm:text-lg sm:leading-8">
            I build web applications, APIs, and database-backed systems. My work spans frontend development, backend services, and applied AI.
          </p>
          <div className="mt-6">
            <h2 className="text-sm font-semibold">Technical toolkit</h2>
            <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm leading-6 text-muted sm:text-base">
              {technologies.map((technology, index) => (
                <li key={technology} className="inline-flex items-center gap-2">
                  {index > 0 && <span aria-hidden="true" className="text-muted">·</span>}
                  {technology}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="content-enter hero-actions-enter enter-delay-3 mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href="/projects" className="group motion-control inline-flex min-h-11 items-center gap-2 rounded-md bg-foreground px-5 text-[15px] font-semibold text-background hover:bg-muted active:scale-[.98]">
            View Projects <ArrowUpRight size={17} aria-hidden="true" className="motion-arrow" />
          </Link>
          <a href="/Kian-Fontillas-CV.pdf" download className="motion-control inline-flex min-h-11 items-center gap-2 text-[15px] font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-focus">
            Download CV <ArrowDown size={16} aria-hidden="true" />
          </a>
          <Link href="#contact" className="motion-control inline-flex min-h-11 items-center text-[15px] font-medium text-muted underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-focus">Get in Touch</Link>
        </div>
      </div>
    </section>
  );
}
