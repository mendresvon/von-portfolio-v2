import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { FaCheck } from "react-icons/fa";
import {
  FiArrowUpRight,
  FiBookOpen,
  FiChevronDown,
  FiCopy,
  FiDownload,
} from "react-icons/fi";
import { useLanguage } from "@/i18n";
import { formatPostDate, getPostsForLanguage } from "@/lib/blog";
import { useDocumentMeta } from "@/lib/head";
import { SiteFooter, SiteMetaBar } from "@/components/SiteShell";
import PortfolioNav from "@/components/PortfolioNav";
import WorkSection from "@/components/WorkSection";
import ContactSection from "@/components/ContactSection";
import {
  awards,
  EMAIL,
  featuredPictures,
  getPortfolioCopy,
  getProjectData,
  heroContainer,
  heroItem,
  HOME_TITLE,
  leadership,
  pictureReveal,
  reveal,
  stackGroups,
  type Job,
} from "@/data/portfolio";

export default function HomePage() {
  const { t } = useTranslation();
  const { lang, isZh } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  useDocumentMeta(HOME_TITLE);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (event.key.toLowerCase() !== "c" || ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      void copyEmail();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [copyEmail]);

  const copy = getPortfolioCopy(isZh);
  const latestPosts = useMemo(() => getPostsForLanguage(lang).slice(0, 3), [lang]);
  const projects = useMemo(() => getProjectData(t), [t]);
  const jobs = (t("experience.jobs", { returnObjects: true }) as Job[]) || [];

  return (
    <main className="portfolio-page">
      <div className="portfolio-container">
        <header className="portfolio-header" id="top">
          <SiteMetaBar />

          <motion.div
            className="intro-block"
            initial={prefersReducedMotion ? false : "hidden"}
            animate="visible"
            variants={prefersReducedMotion ? undefined : heroContainer}
          >
            <motion.div
              className="profile-frame"
              variants={prefersReducedMotion ? undefined : heroItem}
            >
              <img src="/profile.jpg" alt={copy.name} className="w-full h-full object-cover" />
              <span className="online-dot" aria-label={copy.available} />
            </motion.div>
            <motion.div
              className="intro-name-row"
              variants={prefersReducedMotion ? undefined : heroItem}
            >
              <h1>
                <span className="intro-name-main">{copy.name}</span>{" "}
                <span
                  className="verified-mark"
                  role="img"
                  aria-label="Meta Verified"
                  title="Meta Verified"
                >
                  <FaCheck aria-hidden="true" />
                </span>{" "}
                <span className="intro-name-alt" lang={copy.altNameLang}>
                  {copy.altName}
                </span>
              </h1>
            </motion.div>
            <motion.p
              className="intro-role"
              variants={prefersReducedMotion ? undefined : heroItem}
            >
              {copy.introRole}
            </motion.p>
            <motion.p
              className="intro-copy intro-lead"
              variants={prefersReducedMotion ? undefined : heroItem}
            >
              {copy.introLead}
            </motion.p>
            <motion.p
              className="intro-copy"
              variants={prefersReducedMotion ? undefined : heroItem}
            >
              {copy.intro}
            </motion.p>

            <motion.div
              className="intro-actions"
              variants={prefersReducedMotion ? undefined : heroItem}
            >
              <div className="social-links" aria-label={copy.socialLinks}>
                <a href="https://github.com/mendresvon" target="_blank" rel="noreferrer">
                  GitHub <FiArrowUpRight aria-hidden="true" />
                </a>
                <a href="https://www.linkedin.com/in/vonmendres/" target="_blank" rel="noreferrer">
                  LinkedIn <FiArrowUpRight aria-hidden="true" />
                </a>
                <Link to="/blog" className="link-blog">
                  {copy.personalBlog} <FiBookOpen aria-hidden="true" />
                </Link>
                <a
                  href={copy.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="link-download"
                >
                  {copy.resume} <FiDownload aria-hidden="true" />
                </a>
              </div>
              <button
                type="button"
                className={`copy-link${copied ? " is-copied" : ""}`}
                onClick={() => void copyEmail()}
              >
                {copied ? <FaCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                {copied ? copy.copied : copy.emailHint}
              </button>
            </motion.div>
          </motion.div>

          <div className="picture-strip" aria-label={copy.picturesTitle}>
            {featuredPictures.map((picture, index) => (
              <motion.figure
                className={`picture-card picture-card-${index + 1}`}
                key={picture.src}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.16 }}
                variants={pictureReveal}
                transition={{ delay: index * 0.06 }}
              >
                <img
                  src={picture.src}
                  alt={isZh ? picture.altZh : picture.alt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </motion.figure>
            ))}
          </div>
          <div className="picture-caption-row">
            <span>{copy.picturesCaption}</span>
          </div>
        </header>

        <PortfolioNav copy={copy} isZh={isZh} />

        <WorkSection copy={copy} isZh={isZh} projects={projects} />

        <section className="portfolio-section stack-section" id="stack">
          <motion.div
            className="section-intro"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
          >
            <h2>{copy.stack}</h2>
            <p>{copy.stackIntro}</p>
          </motion.div>

          <div className="stack-list">
            {stackGroups.map((group) => (
              <div className="stack-row" key={group.label}>
                <p className="row-label">{isZh ? group.labelZh : group.label}</p>
                <div className="stack-tools">
                  {group.tools.map(({ name, Icon, markClass, tone }) => (
                    <span className={`stack-tool stack-tool-${tone}`} key={name} title={name}>
                      <span className="stack-tool-icon" aria-hidden="true">
                        {Icon ? <Icon /> : <span className={markClass} aria-hidden="true" />}
                      </span>
                      <span className="stack-tool-name">{name}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="portfolio-section split-section" id="awards">
          <div className="split-column">
            <motion.div
              className="section-intro section-intro-compact"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
            >
              <h2>{copy.awards}</h2>
            </motion.div>
            <div className="plain-list">
              {awards.map((item) => (
                <div className="plain-list-row" key={item.title}>
                  <span>{isZh ? item.periodZh : item.period}</span>
                  <div>
                    <h3>{isZh ? item.titleZh : item.title}</h3>
                    <p>{isZh ? item.detailZh : item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="split-column">
            <motion.div
              className="section-intro section-intro-compact"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={reveal}
            >
              <h2>{copy.leadership}</h2>
            </motion.div>
            <div className="plain-list">
              {leadership.map((item) => (
                <div className="plain-list-row" key={item.title}>
                  <span>{isZh ? item.periodZh : item.period}</span>
                  <div>
                    <h3>{isZh ? item.titleZh : item.title}</h3>
                    <p>{isZh ? item.detailZh : item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="portfolio-section experience-section" id="experience">
          <motion.div
            className="section-intro"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
          >
            <h2>{copy.experienceTitle}</h2>
            <p>{copy.experienceIntro}</p>
          </motion.div>

          <div className="experience-path">
            {jobs.map((job, index) => (
              <motion.details
                className="experience-node"
                key={`${job.company}-${job.role}`}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                variants={reveal}
                transition={{ delay: index * 0.05 }}
              >
                <summary className="experience-summary">
                  <span className="experience-period">{job.period}</span>
                  <span className="experience-marker" aria-hidden="true">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="experience-summary-copy">
                    <span className="experience-role">
                      {job.role}
                      <FiChevronDown className="experience-chevron" aria-hidden="true" />
                    </span>
                    <span className="experience-company">{job.company}</span>
                  </span>
                </summary>
                <div className="experience-detail-row">
                  <div className="experience-popover">
                    <ul>
                      {job.description.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.details>
            ))}
          </div>
        </section>

        <section className="portfolio-section qualification-section" id="qualifications">
          <motion.div
            className="section-intro"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
          >
            <h2>{copy.qualifications}</h2>
            <p>{copy.qualificationsIntro}</p>
          </motion.div>

          <div className="qualification-grid">
            <div>
              <p className="row-label">{copy.education}</p>
              <h3>{isZh ? "南臺科技大學" : "Southern Taiwan University of Science and Technology"}</h3>
              <p>{copy.degree}</p>
              <p className="qualification-note">{copy.departmentRank}</p>
            </div>
            <div>
              <p className="row-label">{copy.externalCoursework}</p>
              <p className="qualification-provider">{copy.courseProvider}</p>
              <div className="link-stack">
                <a
                  href="https://certificates.cs50.io/ca725574-9d0f-48d9-bd78-19fa78241779.pdf?size=letter"
                  target="_blank"
                  rel="noreferrer"
                >
                  CS50x · {copy.courseComputerScience} <FiArrowUpRight />
                </a>
                <a
                  href="https://certificates.cs50.io/af766a85-6434-42d1-b271-e04b39ccb6a1.pdf?size=letter"
                  target="_blank"
                  rel="noreferrer"
                >
                  CS50T · {copy.courseUnderstandingTechnology} <FiArrowUpRight />
                </a>
                <a
                  href="https://certificates.cs50.io/e58bc053-4269-4012-8be6-41dd1d92af68.pdf?size=letter"
                  target="_blank"
                  rel="noreferrer"
                >
                  CS50P · {copy.courseProgrammingPython} <FiArrowUpRight />
                </a>
              </div>
            </div>
            <div>
              <p className="row-label">{copy.certifications}</p>
              <div className="link-stack">
                <a
                  href="https://www.coursera.org/account/accomplishments/professional-cert/ZFBSVP8GUL2D"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google IT Support <FiArrowUpRight />
                </a>
                <a
                  href="https://www.coursera.org/account/accomplishments/specialization/MZ3HK8DAZD3F"
                  target="_blank"
                  rel="noreferrer"
                >
                  IBM Software Engineering <FiArrowUpRight />
                </a>
                <a
                  href="https://certificates.simplicdn.net/share/8262965_86191031745763809351.pdf"
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Cloud · Generative AI <FiArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="portfolio-section writing-section" id="writing">
          <motion.div
            className="section-intro"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
          >
            <h2>{copy.writing}</h2>
            <div className="writing-intro-side">
              <Link to="/blog" className="writing-all-link">
                {copy.viewAllWriting} <FiArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <div className="writing-list">
            {latestPosts.map((post) => (
              <Link
                key={`${post.lang}-${post.slug}`}
                to={`/blog/${post.slug}`}
                className="writing-row"
              >
                <span>
                  <time dateTime={post.date}>{formatPostDate(post.date, lang, "short")}</time>
                </span>
                <div>
                  <h3>{post.title}</h3>
                  <p>{post.subtitle || post.description}</p>
                </div>
                <FiArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>

        <ContactSection
          copy={copy}
          isZh={isZh}
          copied={copied}
          onCopyEmail={() => void copyEmail()}
        />

        <SiteFooter />
      </div>
    </main>
  );
}
