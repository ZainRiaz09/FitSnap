import React from "react";
import { motion } from "framer-motion";
import { Camera, ShoppingBag, Upload, Wand2, type LucideIcon } from "lucide-react";
import { Section, SectionHeading } from "./ui/Layout";
import { ButtonLink } from "./ui/Button";

type Step = {
  step: string;
  title: string;
  body: string;
  Icon: LucideIcon;
};

const STEPS: Step[] = [
  {
    step: "01",
    title: "Upload your photo",
    body: "One full-body photo in decent light. Drag it in from your desktop or pick it straight from your camera roll.",
    Icon: Upload,
  },
  {
    step: "02",
    title: "Generate the look",
    body: "Pick a piece from the collection or upload your own garment. The engine maps your pose and renders the fit.",
    Icon: Wand2,
  },
  {
    step: "03",
    title: "Compare, then buy",
    body: "Slide between before and after, download or share the result, and add the piece to your bag in the right size.",
    Icon: ShoppingBag,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const TryOnSteps: React.FC = () => (
  <Section id="how-it-works" tone="subtle">
    <SectionHeading
      eyebrow="How it works"
      title="Three steps from photo to purchase"
      description="No app to install, no measuring tape, no account required to try it."
      action={
        <ButtonLink to="/quick-try-on" variant="secondary" leadingIcon={<Camera size={15} />}>
          Start a quick try-on
        </ButtonLink>
      }
    />

    <ol className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-3">
      {STEPS.map(({ step, title, body, Icon }, index) => (
        <motion.li
          key={step}
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, delay: index * 0.08, ease }}
          className="relative flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-xs sm:p-7"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand" aria-hidden>
              <Icon size={20} strokeWidth={1.75} />
            </span>
            <span className="font-display text-3xl font-medium text-line-strong" aria-hidden>
              {step}
            </span>
          </div>
          <h3 className="lm-heading-3 mt-5">{title}</h3>
          <p className="lm-body-sm mt-2.5">{body}</p>
        </motion.li>
      ))}
    </ol>
  </Section>
);

export default TryOnSteps;
