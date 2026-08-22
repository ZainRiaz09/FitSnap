import { ArrowRight, Camera, Gift } from "lucide-react";
import { ButtonLink } from "./ui/Button";
import { Container } from "./ui/Layout";

const CtaBanner = () => (
  <section className="lm-section-tight bg-canvas">
    <Container>
      <div className="relative overflow-hidden rounded-3xl border border-line bg-inverse px-6 py-12 text-center sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "radial-gradient(60% 60% at 20% 0%, rgb(67 56 232 / 0.5), transparent 70%), radial-gradient(50% 50% at 85% 100%, rgb(199 106 128 / 0.35), transparent 70%)",
          }}
          aria-hidden
        />

        <div className="relative mx-auto max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/85 backdrop-blur">
            <Gift size={13} aria-hidden />
            Free to try — no account needed
          </span>

          <h2 className="mt-6 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.75rem]">
            Stop guessing your size
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-white/70">
            One photo is all it takes. Generate your first look in under a minute and see
            exactly how the piece sits before it ships.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink
              to="/virtual-studio"
              size="lg"
              className="bg-white text-primary hover:bg-white/90"
              leadingIcon={<Camera size={17} />}
            >
              Open Virtual Studio
            </ButtonLink>
            <ButtonLink
              to="/shop"
              size="lg"
              className="border border-white/25 bg-transparent text-white hover:bg-white/10"
              trailingIcon={<ArrowRight size={16} />}
            >
              See the collection
            </ButtonLink>
          </div>
        </div>
      </div>
    </Container>
  </section>
);

export default CtaBanner;
