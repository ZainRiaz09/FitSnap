import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { Section, SectionHeading } from "./ui/Layout";
import Card from "./ui/Card";

type Testimonial = {
  quote: string;
  name: string;
  /** Shown under the name — keep it about how they use FitSnap. */
  detail: string;
  initials: string;
};

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "The virtual studio changed how I shop. I could see drape and proportion before ordering, and the pieces arrived exactly as I imagined.",
    name: "Ayesha K.",
    detail: "Verified buyer · 14 try-ons",
    initials: "AK",
  },
  {
    quote:
      "Impeccable finishing and fabrics that feel considered. This is the first online boutique where the silhouette truly matched the photos.",
    name: "Sara M.",
    detail: "Verified buyer · 6 orders",
    initials: "SM",
  },
  {
    quote:
      "Thoughtful packaging and a try-on flow that feels personal. I've already come back twice this season.",
    name: "Noor F.",
    detail: "Verified buyer · returning customer",
    initials: "NF",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

const SocialProof: React.FC = () => (
  <Section id="testimonials" tone="subtle">
    <SectionHeading
      eyebrow="Customer stories"
      title="Fewer returns, better decisions"
      description="What customers say after seeing the fit before checkout."
      align="center"
    />

    <div className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-3">
      {TESTIMONIALS.map((testimonial, index) => (
        <motion.div
          key={testimonial.name}
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, delay: index * 0.08, ease }}
        >
          <Card className="flex h-full flex-col" padding="lg">
            <div className="flex gap-0.5 text-warning" aria-label="Rated 5 out of 5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={15} className="fill-current" aria-hidden />
              ))}
            </div>

            <blockquote className="mt-5 flex-1 text-[0.9375rem] leading-relaxed text-primary">
              “{testimonial.quote}”
            </blockquote>

            <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand"
                aria-hidden
              >
                {testimonial.initials}
              </span>
              <span>
                <span className="block text-sm font-semibold text-primary">{testimonial.name}</span>
                <span className="block text-xs text-muted">{testimonial.detail}</span>
              </span>
            </figcaption>
          </Card>
        </motion.div>
      ))}
    </div>
  </Section>
);

export default SocialProof;
