import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaLinkedinIn,
  FaPinterestP,
  FaYoutube,
  FaWhatsapp,
  FaLink,
} from "react-icons/fa6";
import toast from "react-hot-toast";
import {
  copyLinkForShare,
  facebookShareUrl,
  getSiteUrl,
  linkedInShareUrl,
  pinterestShareUrl,
  whatsappShareUrl,
} from "../utils/socialShare";

const SHARE_TEXT = "Discover FitSnap — AI fashion try-on & couture shopping.";

type SocialItem =
  | { label: string; icon: JSX.Element; kind: "link"; href: string }
  | { label: string; icon: JSX.Element; kind: "copy" };

const ITEM_CLASS =
  "flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-secondary shadow-xs transition-all duration-200 ease-out-expo hover:-translate-y-0.5 hover:border-brand/30 hover:text-brand hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

const SocialMediaFooter = () => {
  const url = typeof window !== "undefined" ? getSiteUrl() : "http://localhost:5173";
  const textWithUrl = `${SHARE_TEXT}\n\n${url}`;

  const socialLinks: SocialItem[] = [
    { label: "Facebook", icon: <FaFacebookF />, kind: "link", href: facebookShareUrl(url) },
    { label: "WhatsApp", icon: <FaWhatsapp />, kind: "link", href: whatsappShareUrl(textWithUrl) },
    { label: "LinkedIn", icon: <FaLinkedinIn />, kind: "link", href: linkedInShareUrl(url) },
    { label: "Pinterest", icon: <FaPinterestP />, kind: "link", href: pinterestShareUrl(url, SHARE_TEXT) },
    { label: "Instagram", icon: <FaInstagram />, kind: "copy" },
    { label: "TikTok", icon: <FaTiktok />, kind: "copy" },
    { label: "YouTube", icon: <FaYoutube />, kind: "copy" },
    { label: "Copy link", icon: <FaLink />, kind: "copy" },
  ];

  const onCopy = async () => {
    const ok = await copyLinkForShare(getSiteUrl());
    if (ok) toast.success("Link copied — paste it anywhere to share.");
    else toast.error("Copy failed — select and copy from the address bar.");
  };

  return (
    <div className="border-b border-line">
      <div className="lm-container py-10 sm:py-12">
        <div className="flex flex-col items-center gap-6 text-center">
          <div>
            <p className="lm-eyebrow justify-center">Share the studio</p>
            <h2 className="lm-heading-2 mt-2">Tell someone what fits</h2>
            <p className="lm-body-sm mx-auto mt-2 max-w-md">
              Instagram, TikTok, YouTube, and Copy link place the site URL on your clipboard.
            </p>
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-3">
            {socialLinks.map((social) => (
              <li key={social.label}>
                {social.kind === "link" ? (
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Share via ${social.label}`}
                    title={`Share via ${social.label}`}
                    className={ITEM_CLASS}
                    onClick={(e) => {
                      const isLocal = /localhost|127\.0\.0\.1|192\.168\./i.test(window.location.hostname);
                      if (isLocal && (social.label === "Facebook" || social.label === "LinkedIn")) {
                        e.preventDefault();
                        void copyLinkForShare(getSiteUrl()).then((ok) => {
                          if (ok) {
                            toast.success(
                              `${social.label} can't preview localhost — link copied. Use WhatsApp or Copy link for now.`
                            );
                          }
                          window.open(social.href, "_blank", "noopener,noreferrer");
                        });
                        return;
                      }
                      toast.success(`Opening ${social.label}…`);
                    }}
                  >
                    {social.icon}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => void onCopy()}
                    aria-label={social.label}
                    title={social.label}
                    className={ITEM_CLASS}
                  >
                    {social.icon}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SocialMediaFooter;
