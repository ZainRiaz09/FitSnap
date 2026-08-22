import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Camera } from "lucide-react";
import { Section } from "./ui/Layout";
import { ButtonLink } from "./ui/Button";
import Badge from "./ui/Badge";

const VIDEO_SRC = "/assets/homepagevideo.mp4";
const ease = [0.22, 1, 0.36, 1] as const;

const VirtualStudioTeaser: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduceMotion || videoFailed) return;
    const el = videoRef.current;
    if (!el) return;

    el.load();
    const tryPlay = () => {
      void el.play().catch(() => undefined);
    };

    tryPlay();
    el.addEventListener("canplay", tryPlay);
    el.addEventListener("loadeddata", tryPlay);
    return () => {
      el.removeEventListener("canplay", tryPlay);
      el.removeEventListener("loadeddata", tryPlay);
    };
  }, [reduceMotion, videoFailed]);

  const showVideo = !reduceMotion && !videoFailed;

  return (
    <Section tone="subtle" aria-labelledby="virtual-studio-teaser-heading">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.8, ease }}
        className="relative overflow-hidden rounded-3xl border border-line bg-inverse shadow-xl"
      >
        <div className="relative aspect-[4/5] w-full sm:aspect-[16/9] lg:aspect-[21/9]">
          {showVideo ? (
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              controlsList="nodownload nopictureinpicture nofullscreen noremoteplayback"
              aria-label="FitSnap virtual studio reel"
              onError={() => setVideoFailed(true)}
              onContextMenu={(e) => e.preventDefault()}
            >
              <source src={VIDEO_SRC} type="video/mp4" />
            </video>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1d1b2e] via-[#141419] to-[#0b0b0e]" aria-hidden />
          )}

          <div
            className="absolute inset-0 bg-gradient-to-t from-inverse via-inverse/45 to-inverse/10"
            aria-hidden
          />

          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 lg:p-14">
            <div className="max-w-xl">
              <Badge
                tone="inverse"
                className="border-white/20 bg-white/10 text-white/90 backdrop-blur"
                dot
              >
                Studio reel
              </Badge>

              <h2
                id="virtual-studio-teaser-heading"
                className="mt-5 text-3xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-4xl lg:text-5xl"
              >
                The full studio, in motion
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70 sm:text-base">
                Pose detection, garment warping, and a 3D-style preview you can rotate.
                Everything you need to judge a silhouette before it ships.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink
                  to="/virtual-studio"
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90"
                  leadingIcon={<Camera size={17} />}
                >
                  Enter the studio
                </ButtonLink>
                <ButtonLink
                  to="/quick-try-on"
                  size="lg"
                  className="border border-white/25 bg-transparent text-white hover:bg-white/10"
                  trailingIcon={<ArrowRight size={16} />}
                >
                  Or try one garment
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Section>
  );
};

export default VirtualStudioTeaser;
