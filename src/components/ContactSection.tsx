import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { FaCheck, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { FiArrowUpRight, FiCopy, FiDownload, FiMail } from "react-icons/fi";
import { useLanguage } from "@/i18n";
import { EMAIL, getPortfolioCopy, revealProps, SOCIAL_LINKS } from "@/data/portfolio";

type FormState = "idle" | "sending" | "sent" | "mailto" | "error";

const FORMSPREE_URL =
  import.meta.env.VITE_FORMSPREE_URL || import.meta.env.NEXT_PUBLIC_FORMSPREE_URL || "";

interface ContactSectionProps {
  copied: boolean;
  onCopyEmail: () => void;
}

export default function ContactSection({ copied, onCopyEmail }: ContactSectionProps) {
  const { isZh } = useLanguage();
  const [formState, setFormState] = useState<FormState>("idle");
  const [isHydrated, setIsHydrated] = useState(false);
  const copy = getPortfolioCopy(isZh);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const externalLinks = [
    { id: "github", name: "GitHub", value: "/mendresvon", href: SOCIAL_LINKS.github, Icon: FaGithub },
    { id: "instagram", name: "Instagram", value: "@mendrezzzzz", href: SOCIAL_LINKS.instagram, Icon: FaInstagram },
    { id: "linkedin", name: "LinkedIn", value: "/in/vonmendres", href: SOCIAL_LINKS.linkedin, Icon: FaLinkedin },
    { id: "resume", name: copy.resume, value: "FlowCV", href: copy.resumeUrl, Icon: FiDownload },
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formState === "sending") return;
    setFormState("sending");

    const form = event.currentTarget;
    const data = new FormData(form);

    if (!FORMSPREE_URL) {
      const subject = encodeURIComponent(
        `${copy.mailSubject} ${data.get("name") || copy.mailVisitor}`,
      );
      const body = encodeURIComponent(
        `${data.get("message") || ""}\n\n${copy.mailReplyTo} ${data.get("email") || ""}`,
      );
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      setFormState("mailto");
      return;
    }

    try {
      const response = await fetch(FORMSPREE_URL, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      setFormState(response.ok ? "sent" : "error");
      if (response.ok) form.reset();
    } catch {
      setFormState("error");
    }
  }

  return (
    <section className="portfolio-section contact-section" id="contact">
      <motion.div className="section-intro" {...revealProps}>
        <h2>{copy.contact}</h2>
        <p>{copy.contactIntro}</p>
      </motion.div>

      <form
        className="contact-form"
        action={FORMSPREE_URL || undefined}
        method="post"
        onSubmit={handleSubmit}
      >
        <div className="contact-fields">
          <label className="contact-field">
            <input name="name" type="text" autoComplete="name" placeholder=" " required />
            <span>{copy.contactName}</span>
          </label>
          <label className="contact-field">
            <input name="email" type="email" autoComplete="email" placeholder=" " required />
            <span>{copy.contactEmail}</span>
          </label>
          <label className="contact-field contact-message-field">
            <textarea
              name="message"
              placeholder=" "
              rows={4}
              required
              onKeyDown={(event) => {
                if (
                  (event.metaKey || event.ctrlKey) &&
                  event.key === "Enter" &&
                  !event.repeat &&
                  !event.nativeEvent.isComposing &&
                  formState !== "sending"
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <span>{copy.contactMessage}</span>
          </label>
        </div>
        <div className="contact-submit-row">
          <button
            className="send-button"
            type="submit"
            disabled={formState === "sending" || (!FORMSPREE_URL && !isHydrated)}
          >
            {formState === "sending" ? (
              copy.sending
            ) : formState === "sent" ? (
              <>
                <FaCheck /> {copy.sent}
              </>
            ) : formState === "mailto" ? (
              copy.mailOpened
            ) : formState === "error" ? (
              copy.error
            ) : (
              copy.send
            )}
          </button>
          <span className="enter-hint">{copy.enterHint}</span>
        </div>
      </form>

      <div className="contact-links-list">
        <button type="button" className="contact-link-row" onClick={onCopyEmail}>
          <span className="contact-link-name">
            <FiMail aria-hidden="true" /> {copy.contactEmail}
          </span>
          <span className={`contact-link-value${copied ? " is-copied" : ""}`}>
            {copied ? (isZh ? "已複製 ✓" : "Copied ✓") : EMAIL}
          </span>
          {copied ? <FaCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
        </button>
        {externalLinks.map(({ id, name, value, href, Icon }) => (
          <a key={id} className="contact-link-row" href={href} target="_blank" rel="noreferrer">
            <span className="contact-link-name">
              <Icon aria-hidden="true" /> {name}
            </span>
            <span className="contact-link-value">{value}</span>
            <FiArrowUpRight aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
