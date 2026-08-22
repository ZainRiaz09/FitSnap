import React, { useState, useRef, useEffect, useCallback } from "react";
import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { toast } from "react-hot-toast";
import {
  ArrowRight,
  Camera,
  Download,
  Facebook,
  History,
  ImagePlus,
  Mail,
  MessageCircle,
  Plus,
  RotateCcw,
  ScanFace,
  Share2,
  Shirt,
  Wand2,
} from "lucide-react";
import { getPoseLandmarker } from "../utils/poseLandmarkerSingleton";
import { paintPoseOverlay, clearPoseOverlay } from "../utils/paintPoseOverlay";
import { paintGarmentWarp, clearGarmentCanvas } from "../utils/paintGarmentWarp";
import type { HemMode } from "../utils/torsoQuadFromPose";
import {
  requestVirtualTryOn,
  resolveCatalogueImageUrl,
  type LightxSegmentationType,
} from "../utils/lightxClient";
import {
  canUseNativeShare,
  copyLinkForShare,
  shareEmail,
  shareFacebook,
  shareNative,
  shareWhatsApp,
} from "../utils/socialShare";
import { cn } from "../utils/cn";
import { Badge, Card, Container, Section, UploadBox } from "../components/ui";
import Button from "../components/ui/Button";

type PoseStatus = "idle" | "loading" | "ok" | "none" | "error";

type DressOption = { id: number; name: string; image: string; hem: HemMode; file?: File };

const bestSellers: DressOption[] = [
  { id: 1, name: "Solid Brown Kameez", image: "/assets/shalwarkameez.jpg", hem: "hip" },
  { id: 2, name: "Denim Frock", image: "/assets/frok.jpg", hem: "knee" },
  { id: 3, name: "Floral Long Top", image: "/assets/redvelvet.png", hem: "waist" },
];

/** LightX segmentationType: 0 upper, 1 lower, 2 full  -  maps catalogue hem hints. */
function hemToSegmentation(hem: HemMode): LightxSegmentationType {
  switch (hem) {
    case "crop":
    case "waist":
      return 0;
    case "hip":
      return 2;
    case "knee":
    default:
      return 2;
  }
}

/** Decorative sparkle field shown while the AI is working. */
const STAR_POSITIONS = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 17 + (i % 5) * 11) % 100}%`,
  top: `${(i * 23 + (i % 3) * 19) % 100}%`,
  delay: `${(i % 10) * 0.12}s`,
  size: i % 3 === 0 ? 3 : 2,
}));

const PREVIEW_TIPS = [
  { label: "Drag", text: "Sweep sideways on the image to rotate." },
  { label: "Presets", text: "Front, left, and right snaps plus zoom." },
  { label: "Spin", text: "Auto Spin for a slow walk-around." },
];

const VirtualStudio: React.FC = () => {
  const [userImage, setUserImage] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentTries, setRecentTries] = useState<string[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [uploadedDress, setUploadedDress] = useState<DressOption | null>(null);
  const [poseStatus, setPoseStatus] = useState<PoseStatus>("idle");
  const [garmentApplying, setGarmentApplying] = useState(false);
  const [mannequinYaw, setMannequinYaw] = useState(0);
  const [mannequinZoom, setMannequinZoom] = useState(1);
  const [mannequinAutoSpin, setMannequinAutoSpin] = useState(false);

  const dressInputRef = useRef<HTMLInputElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const previewImageRef = useRef<HTMLImageElement>(null);
  const garmentCanvasRef = useRef<HTMLCanvasElement>(null);
  const poseCanvasRef = useRef<HTMLCanvasElement>(null);
  const landmarksRef = useRef<NormalizedLandmark[] | null>(null);
  const mannequinDragRef = useRef<{ active: boolean; x: number }>({ active: false, x: 0 });
  const workspaceAnchorRef = useRef<HTMLDivElement>(null);
  const introVideoRef = useRef<HTMLVideoElement>(null);

  const getSelectedDress = useCallback((): DressOption | null => {
    if (!selectedStyle) return null;
    if (uploadedDress && selectedStyle === uploadedDress.name) return uploadedDress;
    return bestSellers.find((b) => b.name === selectedStyle) ?? null;
  }, [selectedStyle, uploadedDress]);

  const applyGarmentLayer = useCallback(
    (lm: NormalizedLandmark[] | null) => {
      const container = imageContainerRef.current;
      const imgEl = previewImageRef.current;
      const gCanvas = garmentCanvasRef.current;
      const pCanvas = poseCanvasRef.current;
      if (!container || !imgEl || !gCanvas || !imgEl.naturalWidth) return;

      const restorePoseSkeleton = () => {
        const lmNow = landmarksRef.current;
        if (pCanvas && lmNow?.length) {
          paintPoseOverlay(pCanvas, container, imgEl, lmNow);
        }
      };

      if (!lm?.length || !selectedStyle) {
        clearGarmentCanvas(gCanvas);
        restorePoseSkeleton();
        return;
      }
      const item = getSelectedDress();
      if (!item) {
        clearGarmentCanvas(gCanvas);
        restorePoseSkeleton();
        return;
      }
      setGarmentApplying(true);
      gCanvas.classList.remove("lm-garment-reveal");
      const g = new Image();
      g.onload = () => {
        paintGarmentWarp(gCanvas, container, imgEl, lm, g, item.hem);
        if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
        setGarmentApplying(false);
        gCanvas.classList.add("lm-garment-reveal");
        window.setTimeout(() => gCanvas.classList.remove("lm-garment-reveal"), 900);
      };
      g.onerror = () => {
        clearGarmentCanvas(gCanvas);
        restorePoseSkeleton();
        setGarmentApplying(false);
        toast.error("Could not load outfit image (check public /assets files).");
      };
      g.src = item.image;
    },
    [selectedStyle, getSelectedDress]
  );

  const redrawPose = useCallback(() => {
    const container = imageContainerRef.current;
    const img = previewImageRef.current;
    const canvas = poseCanvasRef.current;
    const lm = landmarksRef.current;
    if (!container || !img || !canvas || !lm?.length || !img.naturalWidth) return;
    paintPoseOverlay(canvas, container, img, lm);
  }, []);

  const redrawPoseAndGarment = useCallback(() => {
    if (selectedStyle && landmarksRef.current?.length) {
      applyGarmentLayer(landmarksRef.current);
    } else {
      redrawPose();
      applyGarmentLayer(landmarksRef.current);
    }
  }, [redrawPose, applyGarmentLayer, selectedStyle]);

  const handleUpload = (file: File) => {
    if (userImage) URL.revokeObjectURL(userImage);
    setPoseStatus("idle");
    landmarksRef.current = null;
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    const url = URL.createObjectURL(file);
    setUserImage(url);
    setResultImage(null);
    toast.success("Photo uploaded successfully");
  };

  const handleDressUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedDress((prev) => {
      if (prev?.image.startsWith("blob:")) URL.revokeObjectURL(prev.image);
      return prev;
    });
    const url = URL.createObjectURL(file);
    const uploaded: DressOption = {
      id: 4,
      name: file.name.replace(/\.[^/.]+$/, "") || "Uploaded Dress",
      image: url,
      hem: "hip",
      file,
    };
    setUploadedDress(uploaded);
    setSelectedStyle(uploaded.name);
    toast.success("Dress uploaded and selected");
  };

  const runPoseOnPreview = useCallback(async () => {
    const img = previewImageRef.current;
    const container = imageContainerRef.current;
    const canvas = poseCanvasRef.current;
    if (!img || !container || !canvas || !img.naturalWidth) return;

    setPoseStatus("loading");
    clearPoseOverlay(canvas);
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);

    try {
      const landmarker = await getPoseLandmarker();
      const result = landmarker.detect(img);
      const lm = result.landmarks[0];
      if (!lm?.length) {
        landmarksRef.current = null;
        setPoseStatus("none");
        toast.error("No body pose detected  -  try a clearer full-body photo");
        return;
      }
      landmarksRef.current = lm;
      setPoseStatus("ok");
      if (selectedStyle) {
        applyGarmentLayer(lm);
      } else {
        paintPoseOverlay(canvas, container, img, lm);
      }
    } catch (err) {
      console.error(err);
      landmarksRef.current = null;
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
      setPoseStatus("error");
      toast.error("Pose detection failed");
    }
  }, [applyGarmentLayer, selectedStyle]);

  useEffect(() => {
    const container = imageContainerRef.current;
    if (!container || !userImage) return;

    const ro = new ResizeObserver(() => redrawPoseAndGarment());
    ro.observe(container);
    return () => ro.disconnect();
  }, [userImage, redrawPoseAndGarment]);

  useEffect(() => {
    applyGarmentLayer(landmarksRef.current);
  }, [selectedStyle, applyGarmentLayer]);

  useEffect(() => {
    return () => {
      if (userImage) URL.revokeObjectURL(userImage);
      if (uploadedDress?.image.startsWith("blob:")) URL.revokeObjectURL(uploadedDress.image);
    };
  }, [userImage, uploadedDress]);

  useEffect(() => {
    if (!mannequinAutoSpin) return;
    const timer = window.setInterval(() => {
      setMannequinYaw((prev) => (prev >= 180 ? -180 : prev + 2));
    }, 40);
    return () => window.clearInterval(timer);
  }, [mannequinAutoSpin]);

  const handleStyleSelect = (name: string) => {
    setSelectedStyle((prev) => {
      if (prev === name) {
        toast("Outfit cleared  -  pose overlay back on", { icon: "✓" });
        return null;
      }
      toast(`Outfit selected: ${name}`, { icon: "👗" });
      return name;
    });
  };

  /**
   * LightX Virtual Try-On (official flow): upload images via their API → aivirtualtryon → poll order-status.
   * Dev proxy: POST /api/lightx/virtual-try-on  -  set LIGHTX_API_KEY in .env.local only.
   * Catalogue URL must be fetchable by the dev server (same origin / absolute URL to your site).
   */
  const handleProcess = async () => {
    if (!userImage) return toast.error("Please upload your photo first");
    if (!selectedStyle) return toast.error("Select an outfit from Best Sellers");
    const item = getSelectedDress();
    if (!item) return toast.error("Invalid outfit selection");

    setIsProcessing(true);
    toast.loading("Creating your look… this may take up to a minute or two.", { id: "processing" });

    try {
      const personRes = await fetch(userImage);
      const personBlob = await personRes.blob();
      const styleImageUrl = item.file ? undefined : resolveCatalogueImageUrl(item.image);
      const { outputUrl } = await requestVirtualTryOn({
        personBlob,
        styleBlob: item.file,
        styleImageUrl,
        segmentationType: hemToSegmentation(item.hem),
      });
      setResultImage(outputUrl);
      setRecentTries((prev) => [outputUrl, ...prev].slice(0, 4));
      if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
      toast.success("New look generated");
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Virtual try-on failed");
    } finally {
      setIsProcessing(false);
      toast.dismiss("processing");
    }
  };

  const handleSave = () => {
    const src = resultImage || userImage;
    if (!src) return toast.error("Nothing to download yet");
    const link = document.createElement("a");
    link.href = src;
    link.download = resultImage ? "FitSnap-AI-look.png" : "FitSnap-studio-photo.png";
    link.click();
    toast.success("Saved to your device");
  };

  const handleReset = () => {
    if (userImage) URL.revokeObjectURL(userImage);
    landmarksRef.current = null;
    if (poseCanvasRef.current) clearPoseOverlay(poseCanvasRef.current);
    if (garmentCanvasRef.current) clearGarmentCanvas(garmentCanvasRef.current);
    setPoseStatus("idle");
    setUserImage(null);
    setSelectedStyle(null);
    setResultImage(null);
  };

  const getStudioPageUrl = () => `${window.location.origin}/virtual-studio`;

  const buildStudioShare = () => {
    const pageUrl = getStudioPageUrl();
    const lines = ["I'm trying outfits in the FitSnap Virtual Studio.", pageUrl];
    if (selectedStyle) lines.splice(1, 0, `Outfit: ${selectedStyle}`);
    return { subject: "FitSnap Virtual Studio", body: lines.join("\n\n") };
  };

  const openWhatsAppShare = () => {
    const { body } = buildStudioShare();
    shareWhatsApp(body);
    toast.success("Opening WhatsApp…");
  };

  const openEmailShare = async () => {
    const { subject, body } = buildStudioShare();
    await shareEmail(subject, body);
    toast.success("Opening Gmail — message also copied to clipboard");
  };

  const handleFacebookShare = () => {
    shareFacebook(getStudioPageUrl());
    toast.success("Opening Facebook…");
  };

  const handleCopyShareLink = async () => {
    const ok = await copyLinkForShare(getStudioPageUrl());
    if (ok) toast.success("Link copied");
    else toast.error("Could not copy link");
  };

  const handleNativeShare = async () => {
    if (!canUseNativeShare()) {
      await handleCopyShareLink();
      return;
    }
    const url = getStudioPageUrl();
    const { subject, body } = buildStudioShare();
    const result = await shareNative({
      title: subject,
      text: body,
      url,
      imageSrc: resultImage || userImage,
    });
    if (result === "unsupported" || result === "error") {
      await handleCopyShareLink();
      return;
    }
    if (result === "shared") toast.success("Shared");
  };

  const aiWorking =
    Boolean(userImage) && (poseStatus === "loading" || isProcessing || garmentApplying);
  const mannequinImage = resultImage || userImage;

  const workingLabel = aiWorking
    ? poseStatus === "loading"
      ? "Mapping body & pose"
      : garmentApplying
        ? "Fitting outfit with AI"
        : isProcessing
          ? "Generating your look"
          : null
    : null;

  const scrollToWorkspace = useCallback(() => {
    workspaceAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const scrollToHowItWorks = useCallback(() => {
    document
      .getElementById("vs-how-it-works")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const el = introVideoRef.current;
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
  }, []);

  const shareButtons = [
    { label: "WhatsApp", Icon: MessageCircle, onClick: openWhatsAppShare },
    { label: "Email", Icon: Mail, onClick: () => void openEmailShare() },
    { label: "Facebook", Icon: Facebook, onClick: handleFacebookShare },
    { label: "Copy link", Icon: Share2, onClick: () => void handleCopyShareLink() },
  ];

  const poseMessage =
    poseStatus === "loading"
      ? "Detecting body pose — AI is scanning…"
      : garmentApplying && poseStatus === "ok"
        ? "Placing garment — almost there…"
        : poseStatus === "ok"
          ? selectedStyle
            ? `Try-on: ${selectedStyle} — tap the outfit again to show the skeleton`
            : "Body pose detected — pick an outfit to fit"
          : poseStatus === "none"
            ? "No pose found — use a full-body photo"
            : poseStatus === "error"
              ? "Could not run pose detection"
              : null;

  const renderStyleCard = (item: DressOption) => {
    const isActive = selectedStyle === item.name;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleStyleSelect(item.name)}
        aria-pressed={isActive}
        className={cn(
          "group w-32 shrink-0 overflow-hidden rounded-2xl border bg-surface text-left transition-all duration-300 ease-out-expo sm:w-36 xl:w-auto",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
          isActive
            ? "border-brand shadow-brand"
            : "border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md"
        )}
      >
        <span className="block aspect-[3/4] overflow-hidden bg-muted">
          <img
            src={item.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        </span>
        <span className="flex items-center justify-between gap-2 px-3 py-2.5">
          <span className="truncate text-xs font-medium">{item.name}</span>
          {isActive ? (
            <span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden />
          ) : null}
        </span>
      </button>
    );
  };

  return (
    <>
      {/* ── Intro ──────────────────────────────────────────────────── */}
      <Section tone="subtle" spacing="tight" aria-labelledby="vs-intro-heading">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="lm-eyebrow">
              <Camera size={13} aria-hidden />
              Virtual Studio
            </p>
            <h1 id="vs-intro-heading" className="lm-heading-1 mt-4">
              Everything you need for fashion content creation
            </h1>
            <p className="lm-body mt-5 max-w-prose">
              Pick a dress you love from our best sellers or upload your own piece, then add your
              full-body photo and preview how it looks on you. It's the easiest way to try different
              outfits on yourself before you buy.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                variant="ai"
                leadingIcon={<Camera size={17} />}
                onClick={scrollToWorkspace}
              >
                Try now
              </Button>
              <Button
                size="lg"
                variant="secondary"
                trailingIcon={<ArrowRight size={17} />}
                onClick={scrollToHowItWorks}
              >
                How it works
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            <div className="overflow-hidden rounded-3xl border border-line bg-inverse shadow-lg">
              <img
                src="/assets/virtualstudio.png"
                alt="Lilac wrap maxi dress for virtual try-on preview"
                loading="lazy"
                decoding="async"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
            <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-muted shadow-lg sm:mt-10">
              <video
                ref={introVideoRef}
                src="/assets/virtualstudio.mp4"
                muted
                loop
                playsInline
                autoPlay
                preload="metadata"
                disablePictureInPicture
                disableRemotePlayback
                controls={false}
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </Section>

      {/* ── Workspace ──────────────────────────────────────────────── */}
      <Container className="py-12 sm:py-16">
        <div ref={workspaceAnchorRef} className="scroll-mt-24" />
        <div className="grid gap-6 xl:grid-cols-[17rem_minmax(0,1fr)_15rem]">
          {/* Outfit picker */}
          <Card padding="none" className="overflow-hidden">
            <div className="border-b border-line px-4 py-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Shirt size={15} className="text-brand" aria-hidden />
                Best sellers
              </h2>
              <p className="mt-1 text-xs text-muted">Pick one outfit or upload your own dress</p>
            </div>

            <div className="lm-no-scrollbar flex gap-3 overflow-x-auto p-4 xl:grid xl:grid-cols-2 xl:gap-3 xl:overflow-visible">
              {bestSellers.map(renderStyleCard)}

              <div
                className={cn(
                  "w-32 shrink-0 overflow-hidden rounded-2xl border transition-all duration-300 ease-out-expo sm:w-36 xl:w-auto",
                  uploadedDress && selectedStyle === uploadedDress.name
                    ? "border-brand bg-surface shadow-brand"
                    : "border-dashed border-line-strong bg-subtle"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (uploadedDress) {
                      handleStyleSelect(uploadedDress.name);
                      return;
                    }
                    dressInputRef.current?.click();
                  }}
                  aria-pressed={Boolean(uploadedDress && selectedStyle === uploadedDress.name)}
                  className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
                >
                  {uploadedDress ? (
                    <>
                      <span className="block aspect-[3/4] overflow-hidden bg-muted">
                        <img
                          src={uploadedDress.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span className="block truncate px-3 pt-2.5 text-xs font-medium">
                        {uploadedDress.name}
                      </span>
                    </>
                  ) : (
                    <span className="flex aspect-[3/4] flex-col items-center justify-center gap-2.5 px-3 text-center">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-brand shadow-sm"
                        aria-hidden
                      >
                        <Plus size={18} />
                      </span>
                      <span className="text-xs font-medium">Upload dress</span>
                    </span>
                  )}
                </button>

                {uploadedDress ? (
                  <div className="px-3 pb-2.5">
                    <Button
                      variant="link"
                      size="sm"
                      className="text-2xs font-semibold uppercase tracking-[0.08em]"
                      onClick={() => dressInputRef.current?.click()}
                    >
                      Change image
                    </Button>
                  </div>
                ) : null}

                <input
                  ref={dressInputRef}
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleDressUpload}
                />
              </div>
            </div>
          </Card>

          {/* Mirror stage */}
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand"
                  aria-hidden
                >
                  <ScanFace size={16} />
                </span>
                <div>
                  <h2 className="text-sm font-semibold">AI mirror</h2>
                  <p className="text-xs text-muted">
                    {selectedStyle ? `Outfit: ${selectedStyle}` : "No outfit selected yet"}
                  </p>
                </div>
              </div>
              {poseStatus === "ok" ? (
                <Badge tone="success" size="sm" dot>
                  Pose locked
                </Badge>
              ) : poseStatus === "none" || poseStatus === "error" ? (
                <Badge tone="warning" size="sm">
                  Needs a clearer photo
                </Badge>
              ) : null}
            </div>

            <div className="p-5">
              {!userImage ? (
                <UploadBox
                  onFile={handleUpload}
                  title="Identity upload"
                  description="Drop a full-body portrait, or browse from your device"
                  className="min-h-[26rem]"
                  fill
                />
              ) : (
                <div
                  ref={imageContainerRef}
                  className="relative mx-auto flex h-[26rem] w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-muted sm:h-[34rem]"
                >
                  <img
                    ref={previewImageRef}
                    src={resultImage || userImage}
                    alt={resultImage ? "AI generated look" : "Your uploaded photo"}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-contain"
                    onLoad={() => {
                      void runPoseOnPreview();
                    }}
                  />
                  <canvas
                    ref={garmentCanvasRef}
                    className="pointer-events-none absolute left-0 top-0"
                    aria-hidden
                  />
                  <canvas
                    ref={poseCanvasRef}
                    className="pointer-events-none absolute left-0 top-0"
                    aria-hidden
                  />

                  {resultImage && !aiWorking ? (
                    <div className="absolute left-3 top-3">
                      <Badge tone="brand" size="sm" icon={<Wand2 size={11} />}>
                        AI generated
                      </Badge>
                    </div>
                  ) : null}

                  <div
                    className={cn(
                      "pointer-events-none absolute inset-0 transition-opacity duration-500",
                      aiWorking ? "opacity-100" : "opacity-0"
                    )}
                    aria-hidden
                  >
                    <div className="absolute inset-0 bg-inverse/40 backdrop-blur-[2px]" />
                    <div className="absolute inset-x-0 top-0 h-1/3 animate-sweep-y bg-gradient-to-b from-transparent via-brand/45 to-transparent" />
                    {STAR_POSITIONS.map((star, i) => (
                      <span
                        key={i}
                        className="absolute animate-pulse-soft rounded-full bg-white"
                        style={{
                          left: star.left,
                          top: star.top,
                          width: star.size,
                          height: star.size,
                          animationDelay: star.delay,
                        }}
                      />
                    ))}
                  </div>

                  {workingLabel ? (
                    <p
                      className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full bg-white/95 px-4 py-2.5 text-sm font-medium shadow-lg"
                      role="status"
                      aria-live="polite"
                    >
                      <Wand2 size={15} className="animate-pulse-soft text-brand" aria-hidden />
                      {workingLabel}
                    </p>
                  ) : null}
                </div>
              )}

              {userImage && poseMessage ? (
                <p className="mt-3 text-center text-xs text-muted" role="status">
                  {poseMessage}
                </p>
              ) : null}

              <Button
                variant="ai"
                size="lg"
                fullWidth
                className="mt-5"
                leadingIcon={<Wand2 size={17} />}
                isLoading={isProcessing}
                loadingText="Styling…"
                onClick={handleProcess}
              >
                {resultImage ? "Regenerate AI look" : "Generate AI look"}
              </Button>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leadingIcon={<RotateCcw size={15} />}
                  onClick={handleReset}
                  disabled={!userImage}
                >
                  Reset
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  leadingIcon={<Download size={15} />}
                  onClick={handleSave}
                  disabled={!userImage && !resultImage}
                >
                  Download
                </Button>
                {canUseNativeShare() ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    leadingIcon={<Share2 size={15} />}
                    onClick={() => void handleNativeShare()}
                  >
                    Share sheet
                  </Button>
                ) : null}
              </div>

              <div className="mt-5 border-t border-line pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Share</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {shareButtons.map(({ label, Icon, onClick }) => (
                    <Button
                      key={label}
                      variant="outline"
                      size="sm"
                      leadingIcon={<Icon size={15} />}
                      onClick={onClick}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* History */}
          <Card padding="none" className="overflow-hidden">
            <div className="border-b border-line px-4 py-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <History size={15} className="text-brand" aria-hidden />
                Recent history
              </h2>
              <p className="mt-1 text-xs text-muted">Your last generated looks</p>
            </div>

            {recentTries.length === 0 ? (
              <div className="flex flex-col items-center gap-2.5 px-4 py-10 text-center">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-subtle text-muted"
                  aria-hidden
                >
                  <ImagePlus size={18} />
                </span>
                <p className="text-xs text-muted">
                  Generated looks appear here so you can compare them.
                </p>
              </div>
            ) : (
              <div className="lm-no-scrollbar flex gap-3 overflow-x-auto p-4 xl:grid xl:grid-cols-2 xl:overflow-visible">
                {recentTries.map((img, i) => (
                  <div
                    key={i}
                    className="w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-muted xl:w-auto"
                  >
                    <img
                      src={img}
                      alt={`Generated look ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[3/4] w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </Container>

      {/* ── 3D fitting room ────────────────────────────────────────── */}
      <Section
        tone="subtle"
        id="vs-how-it-works"
        aria-labelledby="vs-preview-heading"
        spacing="tight"
      >
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Card variant="raised" padding="md" className="order-2 lg:order-1">
            <div
              className="relative flex h-[26rem] items-center justify-center overflow-hidden rounded-2xl bg-muted sm:h-[32rem]"
              onPointerDown={(e) => {
                if (!mannequinImage) return;
                mannequinDragRef.current = { active: true, x: e.clientX };
                setMannequinAutoSpin(false);
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!mannequinDragRef.current.active || !mannequinImage) return;
                const deltaX = e.clientX - mannequinDragRef.current.x;
                mannequinDragRef.current.x = e.clientX;
                setMannequinYaw((prev) => {
                  const next = prev + deltaX * 0.28;
                  return Math.max(-55, Math.min(55, next));
                });
              }}
              onPointerUp={(e) => {
                mannequinDragRef.current.active = false;
                (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
              }}
              onPointerCancel={() => {
                mannequinDragRef.current.active = false;
              }}
            >
              {mannequinImage ? (
                <>
                  <img
                    src={mannequinImage}
                    alt="AI mannequin preview"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full cursor-ew-resize touch-none select-none object-contain transition-transform duration-200 ease-out"
                    style={{
                      transform: `perspective(1300px) rotateY(${mannequinYaw}deg) scale(${mannequinZoom})`,
                    }}
                  />
                  <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-2xs font-medium text-secondary shadow-sm backdrop-blur">
                    Drag left or right to rotate
                  </p>
                </>
              ) : (
                <p className="max-w-xs px-6 text-center text-sm text-muted">
                  Generate an AI look above and it will appear here as a vertical preview.
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                variant={mannequinYaw === 0 ? "primary" : "secondary"}
                size="sm"
                onClick={() => setMannequinYaw(0)}
              >
                Front
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setMannequinYaw(-35)}>
                Left
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setMannequinYaw(35)}>
                Right
              </Button>
              <Button
                variant={mannequinAutoSpin ? "ai" : "secondary"}
                size="sm"
                onClick={() => setMannequinAutoSpin((prev) => !prev)}
              >
                {mannequinAutoSpin ? "Stop spin" : "Auto spin"}
              </Button>

              <label className="ml-auto flex items-center gap-2 text-xs font-medium text-secondary">
                Zoom
                <input
                  type="range"
                  min={0.8}
                  max={1.35}
                  step={0.01}
                  value={mannequinZoom}
                  onChange={(e) => setMannequinZoom(Number(e.target.value))}
                  className="h-1.5 w-24 cursor-pointer appearance-none rounded-full bg-muted accent-brand"
                />
              </label>
            </div>
          </Card>

          <div className="order-1 lg:order-2">
            <p className="lm-eyebrow">3D fitting room</p>
            <h2 id="vs-preview-heading" className="lm-heading-2 mt-4">
              A quiet mirror for <span className="lm-text-gradient">the final check</span>
            </h2>
            <p className="lm-body mt-5 max-w-prose">
              After you generate above, the outfit appears in this panel. Spin it, zoom the details,
              and settle on the silhouette before you buy.
            </p>
            <ul className="mt-8 space-y-3" aria-label="Preview controls">
              {PREVIEW_TIPS.map((tip) => (
                <li
                  key={tip.label}
                  className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-xs"
                >
                  <Badge tone="brand" size="sm">
                    {tip.label}
                  </Badge>
                  <span className="lm-body-sm">{tip.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </>
  );
};

export default VirtualStudio;
