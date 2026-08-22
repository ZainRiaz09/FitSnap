import { motion } from "framer-motion";
import { ArrowRight, Layers, PersonStanding, Ruler } from "lucide-react";
import { Section } from "./ui/Layout";
import BeforeAfter from "./ui/BeforeAfter";
import { ButtonLink } from "./ui/Button";
import Badge from "./ui/Badge";

const CAPABILITIES = [
  {
    Icon: Layers,
    title: "Drape dynamics",
    body: "Silk, satin, and heavy cotton each fall differently — the render accounts for weight and weave.",
  },
  {
    Icon: PersonStanding,
    title: "Body mapping",
    body: "33 pose landmarks anchor the garment to your shoulders, waist, and hips.",
  },
  {
    Icon: Ruler,
    title: "Fit confidence",
    body: "Every result comes with a size call so you know which one to order.",
  },
];

const AboutVirtualTryOn = () => (
  <Section tone="canvas">
    <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="order-2 lg:order-1"
      >
        <BeforeAfter
          beforeSrc="/assets/before.png"
          afterSrc="/assets/after.png"
          beforeLabel="Your photo"
          afterLabel="AI try-on"
        />
        <p className="mt-3 text-center text-xs text-muted">
          Drag the handle — or use the slider — to compare input and result.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="order-1 lg:order-2"
      >
        <Badge tone="brand" className="mb-5">
          Before / after
        </Badge>
        <h2 className="lm-heading-1">
          The difference between a product shot and <span className="lm-text-gradient">your shot</span>
        </h2>
        <p className="lm-body mt-5">
          Catalogue photography shows the garment on someone else. Our engine shows it on
          you — same pose, same lighting, same body — so what arrives matches what you saw.
        </p>

        <ul className="mt-8 space-y-5">
          {CAPABILITIES.map(({ Icon, title, body }) => (
            <li key={title} className="flex gap-4">
              <span
                className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-brand shadow-xs"
                aria-hidden
              >
                <Icon size={18} strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="text-[0.9375rem] font-semibold text-primary">{title}</h3>
                <p className="lm-body-sm mt-1">{body}</p>
              </div>
            </li>
          ))}
        </ul>

        <ButtonLink
          to="/virtual-studio"
          variant="ai"
          size="lg"
          className="mt-9"
          trailingIcon={<ArrowRight size={16} />}
        >
          Generate your own
        </ButtonLink>
      </motion.div>
    </div>
  </Section>
);

export default AboutVirtualTryOn;
