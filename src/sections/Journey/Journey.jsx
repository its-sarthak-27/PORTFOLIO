import {useContent, mediaUrl} from "../../data/liveContent";
import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  m as motion,
  useReducedMotion,
} from "framer-motion";

import {
  FaCode,
  FaReact,
  FaTrophy,
} from "react-icons/fa";

import { Link } from "react-router-dom";

import {
  HiArrowUpRight,
  HiOutlineRocketLaunch,
  HiOutlineSparkles,
} from "react-icons/hi2";

import { MdOutlineWeb } from "react-icons/md";

import original_journeyData from "../../data/journey.json";

import "./journey.css";


/* =========================================================
   CONFIG
========================================================= */

const EASE = [0.22, 1, 0.36, 1];

const journeyIcons = {
  code: <FaCode />,
  web: <MdOutlineWeb />,
  stack: <FaReact />,
  rocket: <HiOutlineRocketLaunch />,
  spark: <HiOutlineSparkles />,
  achievement: <FaTrophy />,
};

const typeLabels = {
  journey: "Journey",
  milestone: "Milestone",
  achievement: "Achievement",
  certification: "Certification",
  education: "Education",
  scholarship: "Scholarship",
  internship: "Internship",
  hackathon: "Hackathon",
};


/* =========================================================
   BACKGROUND
========================================================= */

const JourneyBackground = memo(function JourneyBackground() {
  return (
    <>
      <div
        className="journey-tech-background"
        aria-hidden="true"
      >
        {/* EXISTING GRID */}

        <div className="journey-grid-bg" />
        


        {/* EXISTING AURORAS */}

        <div className="journey-aurora journey-aurora-one" />
        <div className="journey-aurora journey-aurora-two" />
        <div className="journey-aurora journey-aurora-three" />
        <div className="journey-aurora journey-aurora-four" />


        {/* EXISTING RADAR */}

        <div className="journey-radar journey-radar-one">
          <span />
          <i />
        </div>

        <div className="journey-radar journey-radar-two">
          <span />
          <i />
        </div>


        {/* EXISTING NETWORK */}

        <div className="journey-network journey-network-left">
          <span className="journey-network-node network-node-1" />
          <span className="journey-network-node network-node-2" />
          <span className="journey-network-node network-node-3" />
          <span className="journey-network-node network-node-4" />
        </div>

        <div className="journey-network journey-network-right">
          <span className="journey-network-node network-node-1" />
          <span className="journey-network-node network-node-2" />
          <span className="journey-network-node network-node-3" />
          <span className="journey-network-node network-node-4" />
        </div>


        {/* EXISTING DATA STREAMS */}

        <div className="journey-data-stream journey-stream-one">
          <span />
          <span />
          <span />
        </div>

        <div className="journey-data-stream journey-stream-two">
          <span />
          <span />
          <span />
        </div>


        {/* EXISTING SCANNER */}

        <div className="journey-scanner" />


        {/* EXISTING FLOATING CODE */}

        <span className="journey-code journey-code-one">
          {"<01/>"}
        </span>

        <span className="journey-code journey-code-two">
          {"{DEV}"}
        </span>

        <span className="journey-code journey-code-three">
          {"=>"}
        </span>

        <span className="journey-code journey-code-four">
          BUILD
        </span>

        <span className="journey-code journey-code-five">
          10110
        </span>

        <span className="journey-code journey-code-six">
          NEXT
        </span>


        {/* EXISTING PARTICLES */}


        {/* EXISTING SIDE DATA */}

        <span className="journey-side-data journey-side-data-left">
          LEARN / BUILD / GROW / REPEAT
        </span>

        <span className="journey-side-data journey-side-data-right">
          JOURNEY SYSTEM // ACTIVE
        </span>


        {/* NEW: SUBTLE COORDINATE MARKERS */}

        <span className="journey-coordinate journey-coordinate-one">
          27.04 / BUILD
        </span>

        <span className="journey-coordinate journey-coordinate-two">
          NODE // 05
        </span>
      </div>


      {/* EXISTING LARGE GLOWS */}

      <div className="journey-glow journey-glow-one" />
      <div className="journey-glow journey-glow-two" />
    </>
  );
});


/* =========================================================
   JOURNEY ITEM
========================================================= */

const JourneyItem = memo(function JourneyItem({
  item,
  index,
  isLatest,
  reduceMotion,
}) {
  const isLeft = index % 2 === 0;

  const icon =
    journeyIcons[item.icon] ||
    journeyIcons.code;

  const typeLabel =
    typeLabels[item.type] ||
    item.type ||
    "Journey";

  const statusLabel =
    item.status === "ongoing"
      ? "Ongoing"
      : item.status === "completed"
        ? "Completed"
        : item.status;

  const sequence = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      className={[
        "journey-item",
        isLeft
          ? "journey-item-left"
          : "journey-item-right",
        isLatest
          ? "journey-item-current"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 50,
              x: isLeft ? -30 : 30,
            }
      }
      whileInView={
        reduceMotion
          ? undefined
          : {
              opacity: 1,
              y: 0,
              x: 0,
            }
      }
      viewport={{
        once: true,
        amount: 0.22,
      }}
      transition={{
        duration: 0.72,
        delay: Math.min(index * 0.05, 0.2),
        ease: EASE,
      }}
    >
      {/* ===============================================
          YEAR
      =============================================== */}

      <div className="journey-year">
        <span className="journey-year-signal" />

        <span>{item.year}</span>

        {isLatest && (
          <small>
            CURRENT
          </small>
        )}
      </div>


      {/* ===============================================
          NODE
      =============================================== */}

      <div className="journey-node">
        <div className="journey-node-orbit">
          <span />
        </div>

        <div className="journey-node-pulse" />

        <div className="journey-node-inner">
          {icon}
        </div>
      </div>


      {/* ===============================================
          NEW CONNECTOR
      =============================================== */}

      <div
        className="journey-connector"
        aria-hidden="true"
      >
        <span className="journey-connector-line" />

        <span className="journey-connector-packet" />
      </div>


      {/* ===============================================
          CARD
      =============================================== */}

      <motion.div
        className="journey-card"
        whileHover={
          reduceMotion
            ? undefined
            : {
                y: -6,
                scale: 1.01,
              }
        }
        transition={{
          type: "spring",
          stiffness: 280,
          damping: 22,
        }}
      >
        {/* EXISTING SHINE */}

        <div className="journey-card-shine" />


        {/* EXISTING HUD CORNERS */}

        <span className="journey-corner corner-tl" />
        <span className="journey-corner corner-tr" />
        <span className="journey-corner corner-bl" />
        <span className="journey-corner corner-br" />


        {/* NEW SEQUENCE */}

        <span
          className="journey-card-sequence"
          aria-hidden="true"
        >
          {sequence}
        </span>


        {/* TOP */}

        <div className="journey-card-top">
          <span className="journey-type">
            {typeLabel}
          </span>

          {item.status && (
            <span
              className={`journey-status ${item.status}`}
            >
              <span className="journey-status-dot" />

              {statusLabel}
            </span>
          )}
        </div>


        {/* ICON */}

        <div className="journey-card-icon">
          <div className="journey-icon-ring" />

          {icon}
        </div>


        {/* TITLE */}

        <h3>
          {item.title}
        </h3>


        {/* SUBTITLE */}

        {item.subtitle && (
          <h4>
            {item.subtitle}
          </h4>
        )}


        {/* DESCRIPTION */}

        {item.description && (
          <p>
            {item.description}
          </p>
        )}


        {/* TAGS */}

        {item.tags?.length > 0 && (
          <div className="journey-tags">
            {item.tags.map((tag) => (
              <span key={tag}>
                {tag}
              </span>
            ))}
          </div>
        )}


        {/* ===============================================
            NEW TELEMETRY
        =============================================== */}

        <div className="journey-telemetry">
          <div>
            <small>
              NODE
            </small>

            <strong>
              {sequence}
            </strong>
          </div>

          <span />

          <div>
            <small>
              YEAR
            </small>

            <strong>
              {item.year}
            </strong>
          </div>

          <span />

          <div>
            <small>
              STATE
            </small>

            <strong>
              {item.status === "ongoing"
                ? "ACTIVE"
                : item.status === "completed"
                  ? "SYNCED"
                  : "LOGGED"}
            </strong>
          </div>
        </div>


        {/* EXISTING SIGNAL */}

        <div className="journey-card-signal">
          <span />
          <span />
          <span />
          <span />
        </div>


        {/* EXISTING ORB */}

        <div className="journey-card-orb" />
      </motion.div>
    </motion.article>
  );
});


/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function Journey() {
  const journeyData=useContent("journey",original_journeyData);
  const sectionRef = useRef(null);

  const reduceMotion = useReducedMotion();

  const [isJourneyActive, setIsJourneyActive] =
    useState(false);


  /* =======================================================
     HOME DATA

     IMPORTANT:
     Start from order 3.
     Show ONLY first 5 available items.
  ======================================================= */

  const homeJourney = useMemo(() => {
    return [...journeyData]
      .filter(
        (item) =>
          Number(item.order) >= 3
      )
      .sort(
        (a, b) =>
          Number(a.order) -
          Number(b.order)
      )
      .slice(0, 5);
  }, [journeyData]);


  /* =======================================================
     SUMMARY
  ======================================================= */

  const summary = useMemo(() => {
    const completed =
      homeJourney.filter(
        (item) =>
          item.status === "completed"
      ).length;

    const ongoing =
      homeJourney.filter(
        (item) =>
          item.status === "ongoing"
      ).length;

    return {
      total: homeJourney.length,
      completed,
      ongoing,
    };
  }, [homeJourney]);


  /* =======================================================
     OFF-SCREEN PERFORMANCE
  ======================================================= */

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return undefined;

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          setIsJourneyActive(
            entry.isIntersecting
          );
        },
        {
          root: null,
          rootMargin: "350px 0px",
          threshold: 0,
        }
      );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, []);


  return (
    <section
      ref={sectionRef}
      id="journey"
      className={[
        "journey-section",
        isJourneyActive
          ? "journey-active"
          : "journey-inactive",
      ].join(" ")}
      aria-labelledby="journey-heading-title"
    >
      <JourneyBackground />


      <div className="journey-container">
        {/* ===============================================
            HEADING
        =============================================== */}

        <motion.div
          className="journey-heading"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 35,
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
            amount: 0.35,
          }}
          transition={{
            duration: 0.7,
            ease: EASE,
          }}
        >
          <span className="journey-label">
            JOURNEY & ACHIEVEMENTS
          </span>

          <h2 id="journey-heading-title">
            Every step became part of
            <span>
              {" "}
              the journey.
            </span>
          </h2>

          <p>
            A timeline of learning, building,
            achievements and milestones that continue
            shaping me as a developer.
          </p>
        </motion.div>


        {/* ===============================================
            NEW SYSTEM DASHBOARD
        =============================================== */}

        <motion.div
          className="journey-dashboard"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 20,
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
            amount: 0.4,
          }}
          transition={{
            duration: 0.65,
            ease: EASE,
          }}
        >
          <div className="journey-dashboard-status">
            <span />

            <div>
              <small>
                JOURNEY SYSTEM
              </small>

              <strong>
                ONLINE
              </strong>
            </div>
          </div>

          <div className="journey-dashboard-stat">
            <strong>
              {String(summary.total).padStart(2, "0")}
            </strong>

            <span>
              MILESTONES
            </span>
          </div>

          <div className="journey-dashboard-stat">
            <strong>
              {String(summary.completed).padStart(2, "0")}
            </strong>

            <span>
              COMPLETED
            </span>
          </div>

          <div className="journey-dashboard-stat">
            <strong>
              {String(summary.ongoing).padStart(2, "0")}
            </strong>

            <span>
              ACTIVE
            </span>
          </div>

          <div
            className="journey-dashboard-bars"
            aria-hidden="true"
          >
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </motion.div>


        {/* ===============================================
            EXISTING SYSTEM HEADER
        =============================================== */}

        <motion.div
          className="journey-system-header"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 15,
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
            amount: 0.3,
          }}
        >
          <span className="journey-system-dot" />

          <span>
            TIMELINE ONLINE
          </span>

          <div className="journey-system-wave">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </motion.div>


        {/* ===============================================
            TIMELINE
        =============================================== */}

        <div className="journey-timeline">
          {/* EXISTING ENERGY LINE */}

          <div className="journey-line">
            <div className="journey-line-energy" />

            <span className="journey-line-packet packet-one" />
            <span className="journey-line-packet packet-two" />
            <span className="journey-line-packet packet-three" />

            <motion.div
              className="journey-line-progress"
              initial={
                reduceMotion
                  ? false
                  : {
                      scaleY: 0,
                    }
              }
              whileInView={
                reduceMotion
                  ? undefined
                  : {
                      scaleY: 1,
                    }
              }
              viewport={{
                once: true,
                amount: 0.1,
              }}
              transition={{
                duration: 1.6,
                ease: EASE,
              }}
            />
          </div>


          {/* ITEMS */}

          {homeJourney.map(
            (item, index) => (
              <JourneyItem
                key={item.id}
                item={item}
                index={index}
                reduceMotion={reduceMotion}
                isLatest={
                  index ===
                  homeJourney.length - 1
                }
              />
            )
          )}


          {/* EXISTING FUTURE NODE */}

          <div className="journey-future-node">
            <span className="journey-future-pulse" />

            <div>
              <HiOutlineRocketLaunch />
            </div>
          </div>
        </div>


        {/* ===============================================
            NEW FUTURE TERMINAL
        =============================================== */}

        <motion.div
          className="journey-terminal"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 25,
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
            amount: 0.4,
          }}
          transition={{
            duration: 0.7,
            ease: EASE,
          }}
        >
          <div className="journey-terminal-top">
            <div>
              <span />
              <span />
              <span />
            </div>

            <small>
              journey.sys
            </small>

            <span>
              LIVE
            </span>
          </div>

          <div className="journey-terminal-body">
            <p>
              <span>&gt;</span>
              journey.status
            </p>

            <strong>
              LEARNING...
            </strong>

            <strong>
              BUILDING...
            </strong>

            <strong>
              EXPLORING...
            </strong>

            <p className="journey-terminal-next">
              <span>&gt;</span>
              NEXT_MILESTONE
              <i />
            </p>
          </div>
        </motion.div>


        {/* ===============================================
            EXPLORE
        =============================================== */}

        <motion.div
          className="journey-explore"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 22,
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
            amount: 0.5,
          }}
          transition={{
            duration: 0.6,
            ease: EASE,
          }}
        >
          <Link to="/journey">
            <span>
              Explore My Journey
            </span>

            <HiArrowUpRight />
          </Link>
        </motion.div>


        {/* ===============================================
            EXISTING SYSTEM FOOTER
        =============================================== */}

        <motion.div
          className="journey-system-footer"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                }
          }
          whileInView={
            reduceMotion
              ? undefined
              : {
                  opacity: 1,
                }
          }
          viewport={{
            once: true,
          }}
        >
          <span />

          <p>
            JOURNEY CONTINUES
          </p>

          <span />
        </motion.div>
      </div>
    </section>
  );
}