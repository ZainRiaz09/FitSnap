import { motion } from "framer-motion";

const STATS = [
  { value: "2,000+", label: "Try-ons generated" },
  { value: "1,200+", label: "Happy customers" },
  { value: "95%", label: "Size-match accuracy" },
  { value: "~60s", label: "Average render time" },
];

const TrustBar = () => (
  <section className="border-b border-line bg-subtle" aria-label="Platform metrics">
    <div className="lm-container py-8 sm:py-10">
      <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
        {STATS.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="text-center sm:text-left"
          >
            <dt className="order-2 mt-1 text-xs font-medium uppercase tracking-[0.1em] text-muted">
              {stat.label}
            </dt>
            <dd className="order-1 text-2xl font-semibold tabular-nums tracking-[-0.02em] sm:text-3xl">
              {stat.value}
            </dd>
          </motion.div>
        ))}
      </dl>
    </div>
  </section>
);

export default TrustBar;
