import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Section, SectionHeading } from "./ui/Layout";

const LOOKS = [
  {
    image: "/assets/style3.png",
    title: "Everyday tailoring",
    caption: "Casual wear",
    to: "/shop",
  },
  {
    image: "/assets/style1.png",
    title: "Evening silhouettes",
    caption: "Party wear",
    to: "/virtual-studio",
  },
  {
    image: "/assets/style2.png",
    title: "Traditional edits",
    caption: "Traditional wear",
    to: "/shop",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const VirtualMirror = () => (
  <Section tone="canvas">
    <SectionHeading
      eyebrow="Explore looks"
      title="Start from a silhouette"
      description="Pick a direction and try the whole category on before narrowing down."
      align="center"
    />

    <div className="mt-12 grid gap-4 sm:grid-cols-3 sm:gap-5">
      {LOOKS.map((look, index) => (
        <motion.div
          key={look.title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, delay: index * 0.08, ease }}
          className={index === 1 ? "sm:-mt-6" : ""}
        >
          <Link
            to={look.to}
            className="group block overflow-hidden rounded-3xl border border-line bg-surface shadow-xs transition-all duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-muted">
              <img
                src={look.image}
                alt={look.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <p className="text-2xs font-semibold uppercase tracking-[0.12em] text-muted">
                  {look.caption}
                </p>
                <h3 className="mt-1 truncate text-base font-semibold">{look.title}</h3>
              </div>
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-secondary transition-colors group-hover:bg-brand group-hover:text-white"
                aria-hidden
              >
                <ArrowUpRight size={16} />
              </span>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  </Section>
);

export default VirtualMirror;
