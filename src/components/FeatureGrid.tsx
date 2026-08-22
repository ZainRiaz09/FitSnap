import { motion } from "framer-motion";
import {
  Layers,
  Lock,
  Ruler,
  ScanFace,
  Share2,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { Section, SectionHeading } from "./ui/Layout";
import Card from "./ui/Card";

type Feature = {
  Icon: LucideIcon;
  title: string;
  body: string;
};

const FEATURES: Feature[] = [
  {
    Icon: ScanFace,
    title: "Body-aware fitting",
    body: "Pose detection maps shoulders, waist, and hips so the garment follows your actual proportions instead of a generic mannequin.",
  },
  {
    Icon: Layers,
    title: "True fabric behaviour",
    body: "Weave density and weight inform how each piece falls — silk moves differently from heavy cotton, and the preview shows it.",
  },
  {
    Icon: Ruler,
    title: "AI size recommendation",
    body: "Share height, weight, and age to get a size call with 95% accuracy, plus the full size chart whenever you want it.",
  },
  {
    Icon: Smartphone,
    title: "Built for your phone",
    body: "The whole workflow — upload, generate, compare, buy — is designed for a single hand on a small screen.",
  },
  {
    Icon: Share2,
    title: "Share for a second opinion",
    body: "Send a look to WhatsApp, email, or any app through the native share sheet before you commit.",
  },
  {
    Icon: Lock,
    title: "Private by default",
    body: "Your photo is used to render your look and nothing else. No public gallery, no resale, no surprises.",
  },
];

const FeatureGrid = () => (
  <Section id="features" tone="canvas">
    <SectionHeading
      eyebrow="Why FitSnap"
      title="A fitting room that understands fabric"
      description="Most try-on tools paste a flat image over a photo. Ours reads your pose, respects the garment’s weight, and gives you something you can actually make a decision from."
      align="center"
    />

    <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {FEATURES.map(({ Icon, title, body }, index) => (
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, delay: (index % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
        >
          <Card className="h-full" padding="lg">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand"
              aria-hidden
            >
              <Icon size={20} strokeWidth={1.75} />
            </span>
            <h3 className="lm-heading-3 mt-5">{title}</h3>
            <p className="lm-body-sm mt-2.5">{body}</p>
          </Card>
        </motion.div>
      ))}
    </div>
  </Section>
);

export default FeatureGrid;
