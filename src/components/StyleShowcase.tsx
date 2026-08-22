import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Camera, Shirt, type LucideIcon } from "lucide-react";
import { Container } from "./ui/Layout";
import { cn } from "../utils/cn";

const ease = [0.22, 1, 0.36, 1] as const;

type PromoCard = {
  eyebrow: string;
  Icon: LucideIcon;
  title: string;
  body: string;
  cta: string;
  to: string;
  image: string;
  alt: string;
  tone: "light" | "dark";
};

const CARDS: PromoCard[] = [
  {
    eyebrow: "New season",
    Icon: Shirt,
    title: "The Autumn collection",
    body: "Tailored pieces built around real proportions — now fully try-on ready.",
    cta: "Shop the collection",
    to: "/shop",
    image: "/assets/card.png",
    alt: "Model wearing a piece from the Autumn collection",
    tone: "light",
  },
  {
    eyebrow: "AI Virtual Studio",
    Icon: Camera,
    title: "Try any look on you",
    body: "Bring your own garment photo or pick ours — the fit is rendered on your body.",
    cta: "Open the studio",
    to: "/virtual-studio",
    image: "/assets/hero.png",
    alt: "Virtual try-on preview inside the FitSnap studio",
    tone: "dark",
  },
];

const StyleShowcase: React.FC = () => (
  <section className="lm-section bg-subtle">
    <Container>
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        {CARDS.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: index * 0.1, ease }}
          >
            <Link
              to={card.to}
              className={cn(
                "group relative flex h-full min-h-[26rem] flex-col justify-between overflow-hidden rounded-3xl border p-7 sm:min-h-[30rem] sm:p-9",
                "transition-all duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-xl",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
                card.tone === "dark"
                  ? "border-transparent bg-inverse text-white"
                  : "border-line bg-surface text-primary shadow-xs"
              )}
            >
              <div className="relative z-10 max-w-[19rem]">
                <p
                  className={cn(
                    "inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em]",
                    card.tone === "dark" ? "text-brand-soft" : "text-brand"
                  )}
                >
                  <card.Icon size={13} aria-hidden />
                  {card.eyebrow}
                </p>
                <h2
                  className={cn(
                    "mt-4 text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-3xl",
                    card.tone === "dark" && "text-white"
                  )}
                >
                  {card.title}
                </h2>
                <p
                  className={cn(
                    "mt-3 text-sm leading-relaxed",
                    card.tone === "dark" ? "text-white/70" : "text-secondary"
                  )}
                >
                  {card.body}
                </p>
              </div>

              <span
                className={cn(
                  "relative z-10 inline-flex items-center gap-2 text-sm font-semibold",
                  card.tone === "dark" ? "text-white" : "text-primary"
                )}
              >
                {card.cta}
                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden
                />
              </span>

              <img
                src={card.image}
                alt={card.alt}
                className="pointer-events-none absolute bottom-0 right-0 h-[72%] w-auto max-w-[78%] object-contain object-bottom transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
                loading="lazy"
                decoding="async"
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </Container>
  </section>
);

export default StyleShowcase;
