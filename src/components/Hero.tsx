import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Cpu, Layers, ShieldCheck, Star, Timer, Zap } from "lucide-react";
import { ButtonLink } from "./ui/Button";
import Badge from "./ui/Badge";

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease, delay },
});

const PROOF_POINTS = [
  { Icon: Zap, label: "Results in ~60 seconds" },
  { Icon: ShieldCheck, label: "Photos never shared" },
  { Icon: Layers, label: "Real fabric drape" },
];

const Hero: React.FC = () => {
  return (
    <section className="relative overflow-hidden border-b border-line" aria-labelledby="hero-heading">
      <div className="lm-aurora pointer-events-none absolute inset-0" aria-hidden />
      <div className="lm-grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden />

      <div className="lm-container relative py-14 sm:py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          {/* Copy */}
          <div className="max-w-xl">
            <motion.div {...fadeUp(0)}>
              <Badge tone="brand" icon={<Camera size={13} />} className="mb-6">
                AI virtual try-on · Autumn 2026
              </Badge>
            </motion.div>

            <motion.h1 id="hero-heading" className="lm-display" {...fadeUp(0.06)}>
              See it on you,
              <span className="block lm-text-gradient">before you buy.</span>
            </motion.h1>

            <motion.p className="lm-body mt-6 text-lg" {...fadeUp(0.12)}>
              Upload one photo and our fitting engine renders the garment on your body —
              real drape, real proportion, no guesswork. Then shop the pieces that
              actually work for you.
            </motion.p>

            <motion.div className="mt-9 flex flex-col gap-3 sm:flex-row" {...fadeUp(0.18)}>
              <ButtonLink
                to="/virtual-studio"
                variant="ai"
                size="lg"
                leadingIcon={<Camera size={17} />}
                className="sm:w-auto"
              >
                Try it on free
              </ButtonLink>
              <ButtonLink
                to="/shop"
                variant="secondary"
                size="lg"
                trailingIcon={<ArrowRight size={16} />}
              >
                Browse the collection
              </ButtonLink>
            </motion.div>

            <motion.ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3" {...fadeUp(0.24)}>
              {PROOF_POINTS.map(({ Icon, label }) => (
                <li key={label} className="flex items-center gap-2 text-sm text-secondary">
                  <Icon size={15} className="text-brand" aria-hidden />
                  {label}
                </li>
              ))}
            </motion.ul>

            <motion.div
              className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-7"
              {...fadeUp(0.3)}
            >
              <div className="flex items-center gap-2">
                <span className="flex" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className="fill-warning text-warning" />
                  ))}
                </span>
                <span className="text-sm font-semibold text-primary">4.9/5</span>
              </div>
              <p className="text-sm text-muted">
                from <span className="font-semibold text-secondary">1,200+</span> customers ·{" "}
                <span className="font-semibold text-secondary">2,000+</span> try-ons generated
              </p>
            </motion.div>
          </div>

          {/* Visual */}
          <motion.div
            className="relative mx-auto w-full max-w-md lg:max-w-none"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease, delay: 0.1 }}
          >
            <div className="relative overflow-hidden rounded-3xl border border-line bg-surface shadow-xl">
              <div className="flex items-center justify-between gap-3 border-b border-line bg-subtle/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-white" aria-hidden>
                    <Cpu size={13} />
                  </span>
                  <span className="text-xs font-semibold text-primary">FitSnap fitting engine</span>
                </div>
                <Badge tone="success" size="sm" dot>
                  Rendered
                </Badge>
              </div>

              <div className="relative aspect-[4/5] bg-muted sm:aspect-[5/6]">
                <img
                  src="/assets/hero1.png"
                  alt="AI virtual try-on result showing a garment rendered on a model"
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                  {...({ fetchpriority: "high" } as React.ImgHTMLAttributes<HTMLImageElement>)}
                />

                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/50 bg-white/85 px-4 py-3 shadow-lg backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-primary">Ethereal Elegance</p>
                    <p className="text-xs text-muted">Size M · 95% fit confidence</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">$329</span>
                </div>
              </div>
            </div>

            {/* Floating source photo */}
            <motion.div
              className="absolute -bottom-6 -left-4 hidden w-32 overflow-hidden rounded-2xl border border-line bg-surface shadow-lg sm:block lg:-left-10 lg:w-40"
              initial={{ opacity: 0, y: 20, rotate: -6 }}
              animate={{ opacity: 1, y: 0, rotate: -5 }}
              transition={{ duration: 0.8, ease, delay: 0.45 }}
            >
              <img
                src="/assets/before.png"
                alt="Original customer photo used as the try-on input"
                className="aspect-[3/4] w-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <p className="px-3 py-2 text-2xs font-semibold uppercase tracking-[0.1em] text-muted">
                Your photo
              </p>
            </motion.div>

            {/* Floating metric */}
            <motion.div
              className="absolute -right-2 top-24 hidden items-center gap-2.5 rounded-2xl border border-line bg-surface px-4 py-3 shadow-lg md:flex lg:-right-8"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.55 }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand" aria-hidden>
                <Timer size={15} />
              </span>
              <span>
                <span className="block text-sm font-semibold leading-tight">58s</span>
                <span className="block text-xs text-muted">avg. render time</span>
              </span>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
