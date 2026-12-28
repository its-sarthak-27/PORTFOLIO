import {useSettings,mediaUrl} from "../../data/liveContent";
import { memo } from "react";
import { m as motion, useReducedMotion } from "framer-motion";

import {
  FiArrowRight,
  FiCode,
  FiDownload,
  FiTrendingUp,
  FiUser,
  FiZap,
} from "react-icons/fi";

import myPhoto from "../../assets/images/about.webp";
import aboutSmall from "../../assets/images/about-480.webp";
import "./about.css";

/* =========================================================
   CARDS
========================================================= */

const cards = [
  {
    id: "performance",
    icon: FiTrendingUp,
    title: "Performance Driven",
    description: "Fast, optimized and scalable experiences.",
    tone: "lime",
  },
  {
    id: "code",
    icon: FiCode,
    title: "Clean Code",
    description: "Maintainable and scalable development.",
    tone: "purple",
  },
  {
    id: "technology",
    icon: FiZap,
    title: "Modern Technologies",
    description: "Building with modern tools and frameworks.",
    tone: "lime",
  },
  {
    id: "users",
    icon: FiUser,
    title: "User Focused",
    description: "Intuitive experiences built around users.",
    tone: "purple",
  },
];

/* =========================================================
   PARTICLES
========================================================= */

const particles = [
  { left: "8%", top: "19%", delay: "-1s", duration: "7s" },
  { left: "17%", top: "73%", delay: "-4s", duration: "9s" },
  { left: "29%", top: "35%", delay: "-2s", duration: "8s" },
  { left: "42%", top: "12%", delay: "-5s", duration: "10s" },
  { left: "55%", top: "82%", delay: "-3s", duration: "7.5s" },
  { left: "68%", top: "18%", delay: "-6s", duration: "9.5s" },
  { left: "76%", top: "66%", delay: "-1.5s", duration: "8.5s" },
  { left: "88%", top: "31%", delay: "-4.5s", duration: "11s" },
  { left: "94%", top: "77%", delay: "-2.5s", duration: "9s" },
  { left: "36%", top: "91%", delay: "-7s", duration: "10s" },
];

const ease = [0.16, 1, 0.3, 1];

/* =========================================================
   REVEAL VARIANTS
========================================================= */

const reveal = {
  hidden: {
    opacity: 0,
    y: 26,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.65,
      ease,
    },
  },
};

const cardContainer = {
  hidden: {},

  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const cardReveal = {
  hidden: {
    opacity: 0,
    y: 30,
    scale: 0.96,
  },

  visible: {
    opacity: 1,
    y: 0,
    scale: 1,

    transition: {
      duration: 0.58,
      ease,
    },
  },
};

/* =========================================================
   ABOUT
========================================================= */

const About = () => {
 const profile=useSettings("profile",null);
  const reducedMotion = useReducedMotion();

  return (
    <section
      className="about"
      id="about"
    >
      {/* ===================================================
          BACKGROUND
      =================================================== */}

      <motion.div
        className="about-atmosphere"
        aria-hidden="true"

        initial={{
          opacity: 0,
        }}

        whileInView={{
          opacity: 1,
        }}

        viewport={{
          once: true,
          amount: 0.08,
        }}

        transition={{
          duration: 0.8,
          ease,
        }}
      >
        <div className="about-atmosphere__grid" />

        

        

        

        

        <div className="about-bg-orbit about-bg-orbit--one" />

        

        <div className="about-geometry about-geometry--one" />

        <div className="about-geometry about-geometry--two" />

        <div className="about-geometry about-geometry--three" />

        
      </motion.div>

      {/* ===================================================
          CONTAINER
      =================================================== */}

      <div className="about-container">

        <div className="about-layout">

          {/* =================================================
              LEFT VISUAL
          ================================================= */}

          <motion.div
            className="about-visual"

            initial={
              reducedMotion
                ? {
                    opacity: 0,
                  }
                : {
                    opacity: 0,
                    x: -55,
                    y: 25,
                    scale: 0.95,
                  }
            }

            whileInView={{
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
            }}

            viewport={{
              once: true,
              amount: 0.18,
            }}

            transition={{
              duration: 0.85,
              ease,
            }}
          >
            

            {/* DOTS */}

            <div className="about-visual__dots about-visual__dots--one" />

            

            {/* ===============================================
                HALO
            =============================================== */}

            <motion.div
              className="about-visual__halo"

              initial={{
                opacity: 0,
                scale: reducedMotion
                  ? 1
                  : 0.75,
              }}

              whileInView={{
                opacity: 1,
                scale: 1,
              }}

              viewport={{
                once: true,
                amount: 0.2,
              }}

              transition={{
                delay: 0.12,
                duration: 0.9,
                ease,
              }}
            >
              <span className="about-visual__halo-green" />

              <span className="about-visual__halo-purple" />

              <span className="about-visual__halo-core" />
            </motion.div>

            {/* ===============================================
                ORBITS
            =============================================== */}

            <svg className="about-visual__orbits" viewBox="0 0 650 760" fill="none" aria-hidden="true">
              <ellipse
                cx="325"
                cy="390"
                rx="305"
                ry="145"
                stroke="url(#aboutOrbitGreen)"
              />

              <ellipse
                cx="325"
                cy="390"
                rx="300"
                ry="170"
                transform="rotate(-24 325 390)"
                stroke="url(#aboutOrbitPurple)"
              />

              <ellipse
                cx="325"
                cy="390"
                rx="270"
                ry="125"
                transform="rotate(34 325 390)"
                stroke="url(#aboutOrbitBlue)"
              />

              <defs>

                <linearGradient
                  id="aboutOrbitGreen"
                  x1="20"
                  y1="390"
                  x2="630"
                  y2="390"
                >
                  <stop
                    stopColor="#9dff00"
                    stopOpacity="0"
                  />

                  <stop
                    offset="0.5"
                    stopColor="#9dff00"
                    stopOpacity="0.8"
                  />

                  <stop
                    offset="1"
                    stopColor="#9dff00"
                    stopOpacity="0"
                  />
                </linearGradient>

                <linearGradient
                  id="aboutOrbitPurple"
                  x1="20"
                  y1="390"
                  x2="630"
                  y2="390"
                >
                  <stop
                    stopColor="#805cff"
                    stopOpacity="0"
                  />

                  <stop
                    offset="0.5"
                    stopColor="#805cff"
                    stopOpacity="0.8"
                  />

                  <stop
                    offset="1"
                    stopColor="#805cff"
                    stopOpacity="0"
                  />
                </linearGradient>

                <linearGradient
                  id="aboutOrbitBlue"
                  x1="20"
                  y1="390"
                  x2="630"
                  y2="390"
                >
                  <stop
                    stopColor="#4368ff"
                    stopOpacity="0"
                  />

                  <stop
                    offset="0.5"
                    stopColor="#4368ff"
                    stopOpacity="0.42"
                  />

                  <stop
                    offset="1"
                    stopColor="#4368ff"
                    stopOpacity="0"
                  />
                </linearGradient>

              </defs>
            </svg>

            {/* ===============================================
                PORTRAIT FRAME
            =============================================== */}

            <motion.div
              className="about-portrait-frame"

              initial={{
                opacity: 0,
                y:
                  reducedMotion
                    ? 0
                    : 35,

                scale:
                  reducedMotion
                    ? 1
                    : 0.95,
              }}

              whileInView={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}

              viewport={{
                once: true,
                amount: 0.18,
              }}

              transition={{
                delay: 0.18,
                duration: 0.8,
                ease,
              }}
            >
              <div className="about-portrait-frame__border" />

              <div className="about-portrait-frame__inner">

                <div className="about-portrait-frame__light" />

                <div className="about-portrait-float">

                  <img
                    src={mediaUrl(profile?.aboutImage)||myPhoto}
                    srcSet={!mediaUrl(profile?.aboutImage)?aboutSmall+" 480w, "+myPhoto+" 896w":undefined}
                    sizes="(max-width: 800px) 90vw, 400px" loading="lazy" decoding="async"
                    alt={profile?.name || "Portfolio portrait"}
                    className="about-portrait"
                    draggable="false"
                  />

                </div>

                <div className="about-portrait-floor" />

              </div>
            </motion.div>

            {/* NODES */}

            <div className="about-node about-node--one" />

            <div className="about-node about-node--two" />

            <div className="about-node about-node--three" />

            {/* DIAMONDS */}

            <div className="about-diamond about-diamond--one" />

            <div className="about-diamond about-diamond--two" />

            

          </motion.div>

          {/* =================================================
              RIGHT CONTENT
          ================================================= */}

          <div className="about-content">

            {/* ===============================================
                BADGE
            =============================================== */}

            <motion.div
              className="about-badge"

              variants={reveal}

              initial="hidden"

              whileInView="visible"

              viewport={{
                once: true,
                amount: 0.5,
              }}
            >
              <span className="about-badge__icon">
                <span />
              </span>

              ABOUT ME
            </motion.div>

            {/* ===============================================
                HEADING
            =============================================== */}

            <div className="about-title">

              <motion.h2
                initial={{
                  opacity: 0,

                  y:
                    reducedMotion
                      ? 0
                      : 28,
                }}

                whileInView={{
                  opacity: 1,
                  y: 0,
                }}

                viewport={{
                  once: true,
                  amount: 0.4,
                }}

                transition={{
                  delay: 0.08,
                  duration: 0.65,
                  ease,
                }}
              >
                Crafting digital experiences
              </motion.h2>

              <motion.h2
                initial={{
                  opacity: 0,

                  y:
                    reducedMotion
                      ? 0
                      : 28,
                }}

                whileInView={{
                  opacity: 1,
                  y: 0,
                }}

                viewport={{
                  once: true,
                  amount: 0.4,
                }}

                transition={{
                  delay: 0.16,
                  duration: 0.65,
                  ease,
                }}
              >
                that{" "}
                <span>
                  make an impact.
                </span>
              </motion.h2>

            </div>

            {/* ===============================================
                DESCRIPTION
            =============================================== */}

            <motion.p
              className="about-description"

              initial={{
                opacity: 0,

                y:
                  reducedMotion
                    ? 0
                    : 22,
              }}

              whileInView={{
                opacity: 1,
                y: 0,
              }}

              viewport={{
                once: true,
                amount: 0.35,
              }}

              transition={{
                delay: 0.24,
                duration: 0.65,
                ease,
              }}
            >
              I&apos;m{" "}

              <strong>
                {profile?.name ?? "Sarthak Kumar Srivastav"}
              </strong>

              , {profile?.bio ?? "a developer passionate about turning ideas into modern, responsive and interactive digital experiences. I enjoy building clean, scalable applications where thoughtful design meets reliable engineering."}
            </motion.p>

            {/* ===============================================
                CARDS
            =============================================== */}

            <motion.div
              className="about-cards"

              variants={
                cardContainer
              }

              initial="hidden"

              whileInView="visible"

              viewport={{
                once: true,
                amount: 0.15,
              }}
            >
              {cards.map(
                (card) => {

                  const Icon =
                    card.icon;

                  return (
                    <motion.article
                      className={`about-card about-card--${card.tone}`}

                      key={
                        card.id
                      }

                      variants={
                        cardReveal
                      }
                    >
                      <div className="about-card__sweep" />

                      <div className="about-card__icon">
                        <Icon />
                      </div>

                      <h3>
                        {card.title}
                      </h3>

                      <p>
                        {
                          card.description
                        }
                      </p>

                    </motion.article>
                  );
                }
              )}
            </motion.div>

            {/* ===============================================
                CTA
            =============================================== */}

            <motion.div
              className="about-actions"

              initial={{
                opacity: 0,

                y:
                  reducedMotion
                    ? 0
                    : 24,
              }}

              whileInView={{
                opacity: 1,
                y: 0,
              }}

              viewport={{
                once: true,
                amount: 0.25,
              }}

              transition={{
                delay: 0.2,
                duration: 0.65,
                ease,
              }}
            >
              <div className="about-actions__line" />

              <div className="about-actions__buttons">

                <a
                  href="#contact"
                  className="about-button about-button--primary"
                >
                  <span>
                    Hire Me
                  </span>

                  <FiArrowRight />
                </a>

                <a
                  href={profile?.resume || "https://drive.google.com/file/d/1za97-5NswsA78dd0ma-tnr1La6F-Zg3y/view?usp=drive_link"}
                  target="_blank"
                  rel="noreferrer"
                  className="about-button about-button--secondary"
                >
                  <span>
                    Download Resume
                  </span>

                  <FiDownload />
                </a>

              </div>
            </motion.div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default memo(About);