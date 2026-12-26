import {useContent, mediaUrl} from "../../data/liveContent";
import { memo, useMemo } from "react";
import {
  m as motion,
  useReducedMotion,
} from "framer-motion";

import { Link } from "react-router-dom";
import { HiArrowUpRight } from "react-icons/hi2";

import ProjectCard from "./ProjectCard";
import original_projectsData from "../../data/projects.json";

import "./projects.css";


/* =========================================================
   ANIMATION
========================================================= */

const premiumEase = [0.22, 1, 0.36, 1];


const headingVariants = {
  hidden: {
    opacity: 0,
    y: 40,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.72,
      ease: premiumEase,
    },
  },
};


/* =========================================================
   PROJECTS
========================================================= */

function Projects() {
  const projectsData=useContent("projects",original_projectsData);
  const reduceMotion = useReducedMotion();


  /* =======================================================
     HOME PAGE PROJECTS

     1. Sort using "order"
     2. Keep featured projects
     3. Show first 3 on homepage
  ======================================================= */

  const homeProjects = useMemo(() => {
    return [...projectsData]
      .filter(
        (project) =>
          project.featured !== false
      )
      .sort(
        (a, b) =>
          Number(a.order) -
          Number(b.order)
      )
      .slice(0, 3);
  }, [projectsData]);


  return (
    <section
      id="projects"
      className="projects-section"

      style={{
        contentVisibility: "auto",
        containIntrinsicSize: "auto 1200px",
      }}

      aria-labelledby="projects-heading-title"
    >

      {/* ===================================================
          TECH BACKGROUND

          IMPORTANT:
          Structure preserved.

          projects.css will turn the entire visual system
          into BLACK + NEON GREEN.
      =================================================== */}

      <div
        className="projects-tech-background"
        aria-hidden="true"
      >

        {/* ===============================================
            DIGITAL GRID
        =============================================== */}

        <div
          className="
            projects-grid
            projects-grid-one
          "
        />

        <div
          className="
            projects-grid
            projects-grid-two
          "
        />


        {/* ===============================================
            AURORA / AMBIENT GLOW
        =============================================== */}

        <div
          className="
            projects-aurora
            projects-aurora-one
          "
        />

        <div
          className="
            projects-aurora
            projects-aurora-two
          "
        />

        <div
          className="
            projects-aurora
            projects-aurora-three
          "
        />

        <div
          className="
            projects-aurora
            projects-aurora-four
          "
        />


        {/* ===============================================
            SCANNER
        =============================================== */}

        <div className="projects-scanner" />


        {/* ===============================================
            VERTICAL DATA LINES
        =============================================== */}

        <div
          className="
            projects-data-line
            data-line-one
          "
        >
          <span />
        </div>


        <div
          className="
            projects-data-line
            data-line-two
          "
        >
          <span />
        </div>


        <div
          className="
            projects-data-line
            data-line-three
          "
        >
          <span />
        </div>


        <div
          className="
            projects-data-line
            data-line-four
          "
        >
          <span />
        </div>


        {/* ===============================================
            CIRCUIT NETWORK — LEFT
        =============================================== */}

        <div
          className="
            projects-circuit
            circuit-left
          "
        >
          <span
            className="
              circuit-node
              circuit-node-one
            "
          />

          <span
            className="
              circuit-node
              circuit-node-two
            "
          />

          <span
            className="
              circuit-node
              circuit-node-three
            "
          />

          <span
            className="
              circuit-node
              circuit-node-four
            "
          />
        </div>


        {/* ===============================================
            CIRCUIT NETWORK — RIGHT
        =============================================== */}

        <div
          className="
            projects-circuit
            circuit-right
          "
        >
          <span
            className="
              circuit-node
              circuit-node-one
            "
          />

          <span
            className="
              circuit-node
              circuit-node-two
            "
          />

          <span
            className="
              circuit-node
              circuit-node-three
            "
          />

          <span
            className="
              circuit-node
              circuit-node-four
            "
          />
        </div>


        {/* ===============================================
            HOLOGRAPHIC RINGS
        =============================================== */}

        <div
          className="
            projects-holo-ring
            holo-ring-one
          "
        >
          <span />
        </div>


        <div
          className="
            projects-holo-ring
            holo-ring-two
          "
        >
          <span />
        </div>


        <div
          className="
            projects-holo-ring
            holo-ring-three
          "
        >
          <span />
        </div>


        {/* ===============================================
            FLOATING CODE
        =============================================== */}

        <span
          className="
            projects-code
            projects-code-one
          "
        >
          {"</>"}
        </span>


        <span
          className="
            projects-code
            projects-code-two
          "
        >
          {"{ }"}
        </span>


        <span
          className="
            projects-code
            projects-code-three
          "
        >
          {"01"}
        </span>


        <span
          className="
            projects-code
            projects-code-four
          "
        >
          {"API"}
        </span>


        <span
          className="
            projects-code
            projects-code-five
          "
        >
          {"=>"}
        </span>


        <span
          className="
            projects-code
            projects-code-six
          "
        >
          {"DEV"}
        </span>


        {/* ===============================================
            DATA TEXT
        =============================================== */}

        <span
          className="
            projects-data-text
            projects-data-text-one
          "
        >
          BUILD / DESIGN / DEPLOY
        </span>


        <span
          className="
            projects-data-text
            projects-data-text-two
          "
        >
          101101 001011 110010 101001
        </span>


        <span
          className="
            projects-data-text
            projects-data-text-three
          "
        >
          REACT / NODE / MERN / AI
        </span>


        {/* ===============================================
            PARTICLES
        =============================================== */}

        <span
          className="
            projects-particle
            particle-one
          "
        />

        <span
          className="
            projects-particle
            particle-two
          "
        />

        <span
          className="
            projects-particle
            particle-three
          "
        />

        <span
          className="
            projects-particle
            particle-four
          "
        />

        <span
          className="
            projects-particle
            particle-five
          "
        />

        <span
          className="
            projects-particle
            particle-six
          "
        />

        <span
          className="
            projects-particle
            particle-seven
          "
        />

        <span
          className="
            projects-particle
            particle-eight
          "
        />


        {/* ===============================================
            DIGITAL ORBIT
        =============================================== */}

        <div className="projects-digital-orbit">

          <span
            className="
              orbit-dot
              orbit-dot-one
            "
          />

          <span
            className="
              orbit-dot
              orbit-dot-two
            "
          />

          <span
            className="
              orbit-dot
              orbit-dot-three
            "
          />

        </div>

      </div>


      {/* ===================================================
          LARGE AMBIENT GLOWS
      =================================================== */}

      <div
        className="
          projects-glow
          projects-glow-one
        "
        aria-hidden="true"
      />

      <div
        className="
          projects-glow
          projects-glow-two
        "
        aria-hidden="true"
      />


      {/* ===================================================
          CONTENT
      =================================================== */}

      <div className="projects-container">


        {/* =================================================
            HEADING
        ================================================= */}

        <motion.div
          className="projects-heading"

          variants={
            reduceMotion
              ? undefined
              : headingVariants
          }

          initial={
            reduceMotion
              ? false
              : "hidden"
          }

          whileInView={
            reduceMotion
              ? undefined
              : "visible"
          }

          viewport={{
            once: true,
            amount: 0.35,
          }}
        >

          <span className="projects-label">
            MY WORK
          </span>


          <h2 id="projects-heading-title">

            Ideas I've turned into

            <span>
              {" "}
              real experiences.
            </span>

          </h2>


          <p>
            A collection of things I've designed,
            built and experimented with while growing
            as a developer.
          </p>

        </motion.div>


        {/* =================================================
            TECH DIVIDER
        ================================================= */}

        <motion.div
          className="projects-tech-divider"

          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  scaleX: 0.6,
                }
          }

          whileInView={
            reduceMotion
              ? undefined
              : {
                  opacity: 1,
                  scaleX: 1,
                }
          }

          viewport={{
            once: true,
            amount: 0.6,
          }}

          transition={{
            duration: 0.8,
            ease: premiumEase,
          }}

          aria-hidden="true"
        >

          <span />


          <div className="projects-divider-core">
            <i />
          </div>


          <span />

        </motion.div>


        {/* =================================================
            PROJECT LIST
        ================================================= */}

        <div className="projects-list">

          {homeProjects.map(
            (project, index) => (

              <ProjectCard
                key={project.id}
                project={project}
                index={index}
              />

            )
          )}

        </div>


        {/* =================================================
            VIEW ALL PROJECTS
        ================================================= */}

        <motion.div
          className="projects-view-all"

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
            amount: 0.7,
          }}

          transition={{
            duration: 0.6,
            ease: premiumEase,
          }}
        >

          <Link to="/projects">

            <span>
              View All Projects
            </span>

            <HiArrowUpRight />

          </Link>

        </motion.div>


        {/* =================================================
            SYSTEM STATUS
        ================================================= */}

        <motion.div
          className="projects-system-status"

          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 10,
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
            amount: 0.8,
          }}

          transition={{
            duration: 0.6,
            ease: premiumEase,
          }}
        >

          <span />


          <p>
            PROJECT SYSTEM / ACTIVE
          </p>


          <div
            className="projects-status-bars"
            aria-hidden="true"
          >
            <i />
            <i />
            <i />
            <i />
          </div>

        </motion.div>

      </div>

    </section>
  );
}


export default memo(Projects);