import { memo } from "react";
import { m as motion, useReducedMotion } from "framer-motion";

import { FaGithub } from "react-icons/fa";

import {
  HiArrowUpRight,
  HiOutlineCalendarDays,
} from "react-icons/hi2";

import { getProjectImage } from "../../utils/projectImages";


const EASE = [0.22, 1, 0.36, 1];


function ProjectCard({ project, index = 0 }) {
  const reduceMotion = useReducedMotion();

  /* =======================================================
     PROJECT STATE
  ======================================================= */

  const isReverse = index % 2 !== 0;

  const hasLive =
    Boolean(project?.live) &&
    project.live !== "#";

  const hasGithub =
    Boolean(project?.github) &&
    project.github !== "#";

  const isComingSoon =
    project?.status === "Coming Soon";

  const imageSrc =
    getProjectImage(project?.image);


  if (!project) {
    return null;
  }


  return (
    <motion.article
      className={[
        "project-card",

        project.featured
          ? "project-card-featured"
          : "",

        isComingSoon
          ? "project-card-coming"
          : "",

        isReverse
          ? "project-card-is-reverse"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}

      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 55,
            }
      }

      whileInView={
        reduceMotion
          ? undefined
          : {
              opacity: 1,
              y: 0,
            }
      }

      viewport={{
        once: true,
        amount: 0.16,
      }}

      transition={{
        duration: 0.72,
        delay: Math.min(index * 0.045, 0.16),
        ease: EASE,
      }}
    >

      {/* ===================================================
          PROJECT NUMBER
      =================================================== */}

      <span
        className="project-number"
        aria-hidden="true"
      >
        {project.number}
      </span>


      {/* ===================================================
          MAIN PROJECT LAYOUT
      =================================================== */}

      <div
        className={[
          "project-card-inner",

          isReverse
            ? "project-card-reverse"
            : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >

        {/* =================================================
            PROJECT VISUAL
        ================================================= */}

        <motion.div
          className="project-image-area"

          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  x: isReverse ? 35 : -35,
                }
          }

          whileInView={
            reduceMotion
              ? undefined
              : {
                  opacity: 1,
                  x: 0,
                }
          }

          viewport={{
            once: true,
            amount: 0.2,
          }}

          transition={{
            duration: 0.75,
            ease: EASE,
          }}

          whileHover={
            reduceMotion
              ? undefined
              : {
                  y: -4,
                }
          }
        >

          {/* NEON GLOW */}

          <div
            className="project-image-glow"
            aria-hidden="true"
          />


          {/* ===============================================
              BROWSER WINDOW
          =============================================== */}

          <div className="project-browser">

            {/* Browser Header */}

            <div className="project-browser-bar">

              <div
                className="project-browser-dots"
                aria-hidden="true"
              >
                <span />
                <span />
                <span />
              </div>


              <div className="project-browser-address">

                <span
                  className="project-browser-lock"
                  aria-hidden="true"
                >
                  ◇
                </span>

                <span>
                  {project.id}.dev
                </span>

              </div>


              <span
                className="project-browser-menu"
                aria-hidden="true"
              >
                •••
              </span>

            </div>


            {/* =============================================
                PROJECT SCREENSHOT
            ============================================= */}

            <div className="project-image-wrapper">

              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt={`${project.title} project preview`}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="project-image-fallback">

                  <span>
                    {project.number}
                  </span>

                  <strong>
                    {project.shortTitle || project.title}
                  </strong>

                  <small>
                    PROJECT PREVIEW
                  </small>

                </div>
              )}


              <div
                className="project-image-overlay"
                aria-hidden="true"
              />


              {/* LIVE PREVIEW */}

              {hasLive && !isComingSoon && (

                <a
                  href={project.live}
                  target="_blank"
                  rel="noreferrer"
                  className="project-preview-link"
                  aria-label={`Open ${project.title} live project`}
                >

                  <HiArrowUpRight />

                  <span>
                    Live Preview
                  </span>

                </a>

              )}


              {/* COMING SOON */}

              {isComingSoon && (

                <div className="project-coming-overlay">

                  <span>
                    COMING SOON
                  </span>

                </div>

              )}

            </div>

          </div>


          {/* ===============================================
              DECORATIVE ELEMENTS
          =============================================== */}

          <div
            className="
              project-decoration
              project-decoration-one
            "
            aria-hidden="true"
          />

          <div
            className="
              project-decoration
              project-decoration-two
            "
            aria-hidden="true"
          />


          {/* SMALL PROJECT INDEX */}

          <div
            className="project-visual-index"
            aria-hidden="true"
          >
            <span>
              PROJECT
            </span>

            <strong>
              {project.number}
            </strong>
          </div>

        </motion.div>


        {/* =================================================
            CONTENT
        ================================================= */}

        <motion.div
          className="project-content"

          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  x: isReverse ? -30 : 30,
                }
          }

          whileInView={
            reduceMotion
              ? undefined
              : {
                  opacity: 1,
                  x: 0,
                }
          }

          viewport={{
            once: true,
            amount: 0.2,
          }}

          transition={{
            duration: 0.72,
            delay: 0.08,
            ease: EASE,
          }}
        >

          {/* ===============================================
              META
          =============================================== */}

          <div className="project-meta">

            <span className="project-category">
              {project.category}
            </span>


            {project.featured && (

              <span className="project-featured-badge">

                <span
                  className="project-featured-dot"
                  aria-hidden="true"
                />

                Featured

              </span>

            )}

          </div>


          {/* ===============================================
              TYPE + YEAR
          =============================================== */}

          <div className="project-info-row">

            <span>
              {project.type}
            </span>


            <span
              className="project-info-divider"
              aria-hidden="true"
            >
              •
            </span>


            <span className="project-year">

              <HiOutlineCalendarDays />

              {project.year}

            </span>

          </div>


          {/* ===============================================
              TITLE
          =============================================== */}

          <h3 className="project-title">
            {project.title}
          </h3>


          {/* ===============================================
              DESCRIPTION
          =============================================== */}

          <p className="project-description">
            {project.description}
          </p>


          {/* ===============================================
              STATUS
          =============================================== */}

          {project.status && (

            <div className="project-status">

              <span
                className="project-status-dot"
                aria-hidden="true"
              />

              <span>
                {project.status}
              </span>

            </div>

          )}


          {/* ===============================================
              TECHNOLOGIES
          =============================================== */}

          {project.technologies?.length > 0 && (

            <div className="project-tech">

              {project.technologies.map(
                (technology) => (

                  <motion.span
                    key={technology}

                    whileHover={
                      reduceMotion
                        ? undefined
                        : {
                            y: -2,
                          }
                    }

                    transition={{
                      duration: 0.2,
                    }}
                  >
                    {technology}
                  </motion.span>

                )
              )}

            </div>

          )}


          {/* ===============================================
              ACTIONS
          =============================================== */}

          {!isComingSoon &&
            (hasLive || hasGithub) && (

              <div className="project-actions">

                {hasLive && (

                  <a
                    href={project.live}
                    target="_blank"
                    rel="noreferrer"
                    className="project-live-button"
                  >

                    <span>
                      View Project
                    </span>

                    <HiArrowUpRight />

                  </a>

                )}


                {hasGithub && (

                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="project-github-button"
                  >

                    <FaGithub />

                    <span>
                      GitHub
                    </span>

                  </a>

                )}

              </div>

            )}


          {/* ===============================================
              NO LINKS
          =============================================== */}

          {!isComingSoon &&
            !hasLive &&
            !hasGithub && (

              <div className="project-no-links">

                <span />

                <p>
                  Project details available soon
                </p>

              </div>

            )}


          {/* ===============================================
              COMING SOON STATUS
          =============================================== */}

          {isComingSoon && (

            <div className="project-coming-status">

              <span />

              Currently cooking something new...

            </div>

          )}

        </motion.div>

      </div>


      {/* ===================================================
          BOTTOM DECORATIVE ORB
      =================================================== */}

      <div
        className="project-card-orb"
        aria-hidden="true"
      />


      {/* ===================================================
          BOTTOM LINE
      =================================================== */}

      <div
        className="project-card-line"
        aria-hidden="true"
      >

        <span />

        <small>
          {project.number}
        </small>

        <span />

      </div>

    </motion.article>
  );
}


export default memo(ProjectCard);