import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { FaCheck, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { FiArrowUpRight, FiCopy, FiDownload, FiMail } from "react-icons/fi";
import { EMAIL, reveal, type PortfolioCopy } from "@/data/portfolio";

type FormState = "idle" | "sending" | "sent" | "mailto" | "error";

interface ContactSectionProps {
  copy: PortfolioCopy;
  isZh: boolean;
  copied: boolean;
  onCopyEmail: () => void;
}

export default function ContactSection({
  copy,
  isZh,
  copied,
  onCopyEmail,
}: ContactSectionProps) {
  const [formState, setFormState] = useState<FormState>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (formState === "sending") return;
    setFormState("sending");

    const form = event.currentTarget;
    const data = new FormData(form);
    const formspreeUrl =
      import.meta.env.VITE_FORMSPREE_URL || import.meta.env.NEXT_PUBLIC_FORMSPREE_URL;

    if (!formspreeUrl) {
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
      const response = await fetch(formspreeUrl, {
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
      <motion.div
        className="section-intro"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={reveal}
      >
        <h2>{copy.contact}</h2>
        <p>{copy.contactIntro}</p>
      </motion.div>

      <form className="contact-form" onSubmit={handleSubmit}>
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
          <button className="send-button" type="submit" disabled={formState === "sending"}>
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
        <a
          className="contact-link-row"
          href="https://github.com/mendresvon"
          target="_blank"
          rel="noreferrer"
        >
          <span className="contact-link-name">
            <FaGithub aria-hidden="true" /> GitHub
          </span>
          <span className="contact-link-value">/mendresvon</span>
          <FiArrowUpRight aria-hidden="true" />
        </a>
        <a
          className="contact-link-row"
          href="https://www.instagram.com/mendrezzzzz/"
          target="_blank"
          rel="noreferrer"
        >
          <span className="contact-link-name">
            <FaInstagram aria-hidden="true" /> Instagram
          </span>
          <span className="contact-link-value">@mendrezzzzz</span>
          <FiArrowUpRight aria-hidden="true" />
        </a>
        <a
          className="contact-link-row"
          href="https://www.linkedin.com/in/vonmendres/"
          target="_blank"
          rel="noreferrer"
        >
          <span className="contact-link-name">
            <FaLinkedin aria-hidden="true" /> LinkedIn
          </span>
          <span className="contact-link-value">/in/vonmendres</span>
          <FiArrowUpRight aria-hidden="true" />
        </a>
        <a
          className="contact-link-row"
          href={copy.resumeUrl}
          target="_blank"
          rel="noreferrer"
        >
          <span className="contact-link-name">
            <FiDownload aria-hidden="true" /> {copy.resume}
          </span>
          <span className="contact-link-value">FlowCV</span>
          <FiArrowUpRight aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
