import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Section, SectionHeading } from "./ui/Layout";
import { ButtonLink } from "./ui/Button";
import Badge from "./ui/Badge";
import { cn } from "../utils/cn";

const FEATURED_VIDEO = "/assets/featuredmodel.mp4";

const GALLERY_VIDEOS = [
  "/assets/model9.mp4",
  "/assets/model3.mp4",
  "/assets/model2.mp4",
  "/assets/model5.mp4",
  "/assets/model7.mp4",
  "/assets/model6.mp4",
  "/assets/model8.mp4",
  "/assets/model1.mp4",
];

const ease = [0.22, 1, 0.36, 1] as const;

function GalleryTile({
  src,
  className,
  featured = false,
  delay = 0,
}: {
  src: string;
  className?: string;
  featured?: boolean;
  delay?: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      if (mq.matches) {
        el.pause();
        el.removeAttribute("autoplay");
      } else {
        el.setAttribute("autoplay", "");
        void el.play().catch(() => {});
      }
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [src]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, ease, delay }}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-line bg-muted shadow-xs",
        "transition-all duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lg",
        className
      )}
    >
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        src={src}
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        disablePictureInPicture
        disableRemotePlayback
        controls={false}
        aria-hidden
      />
      {featured ? (
        <div className="absolute left-3 top-3">
          <Badge tone="inverse" size="sm" dot className="bg-inverse/80 backdrop-blur">
            Featured look
          </Badge>
        </div>
      ) : null}
    </motion.div>
  );
}

const AiModelGallery: React.FC = () => (
  <Section tone="canvas" aria-labelledby="ai-gallery-heading">
    <SectionHeading
      eyebrow="Motion & silhouette"
      title={<span id="ai-gallery-heading">AI model gallery</span>}
      description="A living wall of generated looks — the same engine that renders your try-on, running on our own campaign shots."
      action={
        <ButtonLink to="/virtual-studio" variant="secondary">
          Make your own
        </ButtonLink>
      }
    />

    {/* Mobile: horizontal reel. Desktop: mosaic with a featured centre tile. */}
    <div className="mt-10 -mx-4 flex gap-3 overflow-x-auto px-4 pb-3 lm-no-scrollbar sm:hidden">
      <GalleryTile src={FEATURED_VIDEO} featured className="aspect-[3/4] w-[62vw] shrink-0" />
      {GALLERY_VIDEOS.slice(0, 4).map((src, index) => (
        <GalleryTile
          key={`${src}-${index}`}
          src={src}
          className="aspect-[3/4] w-[46vw] shrink-0"
          delay={index * 0.05}
        />
      ))}
    </div>

    <div className="mt-10 hidden auto-rows-fr grid-cols-4 gap-3 sm:grid lg:grid-cols-6 lg:gap-4">
      <GalleryTile
        src={FEATURED_VIDEO}
        featured
        className="col-span-2 row-span-2"
        delay={0}
      />
      {GALLERY_VIDEOS.map((src, index) => (
        <GalleryTile
          key={`${src}-${index}`}
          src={src}
          className={cn("aspect-[3/4]", index >= 6 && "hidden lg:block")}
          delay={0.05 * (index + 1)}
        />
      ))}
    </div>
  </Section>
);

export default AiModelGallery;
