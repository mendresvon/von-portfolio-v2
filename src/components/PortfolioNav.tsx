import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  FiAward,
  FiBookOpen,
  FiBriefcase,
  FiCpu,
  FiEdit3,
  FiFolder,
  FiGrid,
  FiHome,
  FiLayers,
  FiMail,
} from "react-icons/fi";
import type { PortfolioCopy } from "@/data/portfolio";

const SECTION_IDS = [
  "top",
  "work",
  "research",
  "favorite-projects",
  "stack",
  "awards",
  "experience",
  "qualifications",
  "writing",
  "contact",
] as const;

interface PortfolioNavProps {
  copy: PortfolioCopy;
  isZh: boolean;
}

export default function PortfolioNav({ copy, isZh }: PortfolioNavProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState("top");

  useEffect(() => {
    const pickActiveSection = () => {
      if (window.scrollY < 160) {
        setActiveSection("top");
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection(SECTION_IDS[SECTION_IDS.length - 1]);
        return;
      }

      const activationOffset = 140;
      let current = "top";
      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= activationOffset) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    pickActiveSection();
    window.addEventListener("scroll", pickActiveSection, { passive: true });
    window.addEventListener("resize", pickActiveSection, { passive: true });
    return () => {
      window.removeEventListener("scroll", pickActiveSection);
      window.removeEventListener("resize", pickActiveSection);
    };
  }, []);

  const navItems = [
    { href: "#top", label: isZh ? "首頁" : "Home", Icon: FiHome },
    { href: "#work", label: copy.workTitle, Icon: FiGrid },
    { href: "#research", label: copy.aiResearch, Icon: FiLayers },
    { href: "#favorite-projects", label: copy.favoriteProjects, Icon: FiFolder },
    { href: "#stack", label: copy.stack, Icon: FiCpu },
    { href: "#awards", label: copy.awards, Icon: FiAward },
    { href: "#experience", label: copy.experienceTitle, Icon: FiBriefcase },
    { href: "#qualifications", label: copy.qualifications, Icon: FiBookOpen },
    { href: "#writing", label: copy.writing, Icon: FiEdit3 },
    { href: "#contact", label: copy.contact, Icon: FiMail },
  ];

  return (
    <nav className="inspiration-nav" aria-label={copy.primaryNavigation}>
      {navItems.map(({ href, label, Icon }) => {
        const sectionId = href.slice(1);
        const isActive = activeSection === sectionId;
        return (
          <a
            href={href}
            key={href}
            aria-label={label}
            aria-current={isActive ? "true" : undefined}
            className={isActive ? "is-active" : undefined}
            onClick={() => setActiveSection(sectionId)}
          >
            {isActive && (
              <motion.span
                layoutId="dock-active-pill"
                className="inspiration-nav-active"
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : { type: "spring", stiffness: 460, damping: 34 }
                }
                aria-hidden="true"
              />
            )}
            <Icon aria-hidden="true" />
            <span className="inspiration-nav-tooltip" aria-hidden="true">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
