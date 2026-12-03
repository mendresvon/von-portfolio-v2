import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import {
  getResearchItems,
  reveal,
  type PortfolioCopy,
  type Project,
} from "@/data/portfolio";

const NEURON_NODES = [
  [56, 46, 7, 0],
  [56, 115, 7, 0.3],
  [56, 184, 7, 0.6],
  [196, 46, 9, 0.4],
  [196, 115, 9, 0.8],
  [196, 184, 9, 1.1],
  [304, 84, 7, 0.7],
  [304, 115, 7, 1],
  [304, 146, 7, 1.3],
] as const;

function FilmfolioNote({ note, isZh }: { note: string; isZh: boolean }) {
  const noteRef = useRef<HTMLElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [isHoverDismissed, setIsHoverDismissed] = useState(false);
  const [isFocusDismissed, setIsFocusDismissed] = useState(false);

  const isExpanded =
    isPinned ||
    (isHovered && !isHoverDismissed) ||
    (isFocused && !isFocusDismissed);

  useEffect(() => {
    if (!isPinned) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (noteRef.current && !noteRef.current.contains(event.target as Node)) {
        setIsPinned(false);
        setIsHoverDismissed(true);
        setIsFocusDismissed(true);
      }
    };

    document.addEventListener("click", closeOnOutsideClick);
    return () => document.removeEventListener("click", closeOnOutsideClick);
  }, [isPinned]);

  const togglePinned = () => {
    if (isPinned) {
      setIsPinned(false);
      setIsHoverDismissed(true);
      setIsFocusDismissed(true);
      return;
    }

    setIsPinned(true);
    setIsHoverDismissed(false);
    setIsFocusDismissed(false);
  };

  return (
    <aside
      className={`filmfolio-note${isExpanded ? " is-expanded" : ""}`}
      ref={noteRef}
      onPointerEnter={() => {
        setIsHovered(true);
        setIsHoverDismissed(false);
      }}
      onPointerLeave={() => {
        setIsHovered(false);
        setIsHoverDismissed(false);
      }}
    >
      <button
        type="button"
        className="filmfolio-note-toggle"
        aria-expanded={isExpanded}
        aria-controls="filmfolio-note-details"
        onClick={togglePinned}
        onFocus={() => {
          setIsFocused(true);
          setIsFocusDismissed(false);
        }}
        onBlur={() => {
          setIsFocused(false);
          setIsFocusDismissed(false);
        }}
      >
        <span className="eyebrow">{isZh ? "個人緣起" : "WHY I BUILT IT"}</span>
        <span className="filmfolio-note-summary">
          {isZh ? "我為妹妹打造了 FilmFolio…" : "I built it for my baby sister…"}
          <span className="filmfolio-note-action">
            {isPinned ? (isZh ? "收起" : "See less") : (isZh ? "查看更多" : "See more")}
          </span>
        </span>
      </button>
      <p id="filmfolio-note-details" className="filmfolio-note-full" aria-hidden={!isExpanded}>
        {note}
      </p>
    </aside>
  );
}

interface WorkSectionProps {
  copy: PortfolioCopy;
  isZh: boolean;
  projects: Project[];
}

export default function WorkSection({ copy, isZh, projects }: WorkSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const researchItems = getResearchItems(isZh);

  return (
    <section className="portfolio-section work-section" id="work">
      <motion.div
        className="section-intro featured-work-intro"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={reveal}
      >
        <h2>{copy.workTitle}</h2>
      </motion.div>

      <div className="featured-group research-featured" id="research">
        <div className="featured-group-heading research-heading">
          <div>
            <span className="featured-index">01</span>
            <h3>{copy.aiResearch}</h3>
          </div>
          <div className="research-introduction">
            <p className="research-question">{copy.researchIntro}</p>
            <p className="research-context">{copy.researchContext}</p>
          </div>
        </div>

        <div className="research-layout">
          <div className="research-list">
            {researchItems.map((item) => (
              <motion.div
                className="research-row"
                key={item.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={reveal}
              >
                <span className="research-year">{item.year}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="research-figure" aria-label={copy.neuronDiagramAlt} role="img">
            <div className="figure-label">{copy.neuronSignalFlow}</div>
            <motion.svg
              viewBox="0 0 360 230"
              fill="none"
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { opacity: [0.72, 1, 0.72] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.path
                d="M56 46C122 46 132 115 196 115M56 115C120 115 135 46 196 46M56 184C122 184 132 115 196 115M196 46C247 46 255 84 304 84M196 115C245 115 258 115 304 115M196 184C247 184 255 146 304 146"
                stroke="currentColor"
                strokeWidth="1"
                animate={prefersReducedMotion ? undefined : { pathLength: [0.82, 1, 0.82] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              />
              {NEURON_NODES.map(([cx, cy, radius, delay]) => (
                <motion.circle
                  key={`${cx}-${cy}`}
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="currentColor"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scale: [0.88, 1.14, 0.88], opacity: [0.55, 1, 0.55] }
                  }
                  transition={{ duration: 2.6, repeat: Infinity, delay, ease: "easeInOut" }}
                />
              ))}
            </motion.svg>
            <div className="figure-caption">
              <span>{copy.signalIn}</span>
              <span>{copy.signalOut}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="featured-group favorite-featured" id="favorite-projects">
        <div className="featured-group-heading">
          <div>
            <span className="featured-index">02</span>
            <h3>{copy.favoriteProjects}</h3>
          </div>
          <p>{copy.favoriteProjectsIntro}</p>
        </div>

        <div className="project-stage">
          <div className="dot-grid" aria-hidden="true" />
          {projects.map((project, index) => (
            <motion.article
              className={`project-item project-item-${index + 1}`}
              key={project.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.16 }}
              variants={reveal}
              transition={{ delay: index * 0.08 }}
            >
              <div className="project-media">
                <img
                  src={project.imageUrl}
                  alt={`${project.title} ${copy.projectImageAlt}`}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="project-copy">
                <div className="project-index">{project.number}</div>
                <h3>{project.title}</h3>
                <p className="project-introduction">{project.introduction}</p>
                {project.note && <FilmfolioNote note={project.note} isZh={isZh} />}
                <p className="project-description">{project.description}</p>
                <div className="project-footer">
                  <div className="project-tags">{project.techStack.join(" · ")}</div>
                  <div className="project-links">
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noreferrer">
                        {copy.linkLive} <FiArrowUpRight />
                      </a>
                    )}
                    {project.repoUrl && (
                      <a href={project.repoUrl} target="_blank" rel="noreferrer">
                        {copy.linkCode} <FiArrowUpRight />
                      </a>
                    )}
                    {project.videoUrl && (
                      <a href={project.videoUrl} target="_blank" rel="noreferrer">
                        {copy.linkDemo} <FiArrowUpRight />
                      </a>
                    )}
                    {project.blogUrl && (
                      <Link to={project.blogUrl}>
                        {copy.linkBlog} <FiArrowUpRight />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <p className="more-work-note">
          {isZh ? (
            <>
              {copy.moreWorkPrefix}{" "}
              <a href="https://github.com/mendresvon" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              {copy.moreWorkSuffix}
            </>
          ) : (
            <>
              {copy.moreWorkPrefix}{" "}
              <a href="https://github.com/mendresvon" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>{" "}
              {copy.moreWorkSuffix}
            </>
          )}
        </p>
      </div>
    </section>
  );
}
