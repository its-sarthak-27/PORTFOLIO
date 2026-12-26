import { memo } from "react";
import { m as motion } from "framer-motion";

import {
  FiCode,
  FiZap,
} from "react-icons/fi";

import {
  HiOutlineRocketLaunch,
} from "react-icons/hi2";


/* =========================================================
   MOTION
   ========================================================= */

const ease = [0.16, 1, 0.3, 1];


const cardEntrance = {
  hidden: {
    opacity: 0,
    y: 24,
    scale: 0.94,
  },

  visible: {
    opacity: 1,
    y: 0,
    scale: 1,

    transition: {
      duration: 0.8,
      ease,
    },
  },
};


/* =========================================================
   REUSABLE FLOATING CARD
   ========================================================= */

const FloatingCard = memo(function FloatingCard({
  className = "",
  icon: Icon,
  title,
  subtitle,
  delay = 0,
  duration = 6,
  floatDistance = 7,
}) {
  return (
    <motion.div
      className={[
        "hero-feature-card",
        className,
      ]
        .filter(Boolean)
        .join(" ")}

      variants={cardEntrance}

      initial="hidden"

      animate={{
        opacity: 1,

        y: 0,

        scale: 1,
      }}

      transition={{
        opacity: {
          duration: 0.75,
          delay,
          ease,
        },

        scale: {
          duration: 0.75,
          delay,
          ease,
        },

        y: {
          duration: 0.75, ease: "easeOut",
        },
      }}
    >

      {/* glow */}

      <div
        className="hero-feature-card__glow"
        aria-hidden="true"
      />


      {/* top shine */}

      <span
        className="hero-feature-card__shine"
        aria-hidden="true"
      />


      <div className="hero-feature-card__content">

        <div className="hero-feature-card__icon">
          <Icon />
        </div>


        <div className="hero-feature-card__text">

          <strong>
            {title}
          </strong>

          <span>
            {subtitle}
          </span>

        </div>

      </div>

    </motion.div>
  );
});


/* =========================================================
   TERMINAL CARD
   ========================================================= */

const TerminalCard = memo(function TerminalCard() {
  return (
    <motion.div
      className="hero-terminal"

      initial={{
        opacity: 0,
        x: 35,
        y: 28,
        scale: 0.94,
      }}

      animate={{
        opacity: 1,
        x: 0,

        y: 0,

        scale: 1,
      }}

      transition={{
        opacity: {
          duration: 0.9,
          delay: 0.75,
          ease,
        },

        x: {
          duration: 0.9,
          delay: 0.75,
          ease,
        },

        scale: {
          duration: 0.9,
          delay: 0.75,
          ease,
        },

        y: {
          duration: 0.75, ease: "easeOut",
        },
      }}
    >

      {/* ===============================================
          TERMINAL GLOW
          =============================================== */}

      <div
        className="hero-terminal__glow"
        aria-hidden="true"
      />


      {/* ===============================================
          TERMINAL HEADER
          =============================================== */}

      <div className="hero-terminal__header">

        <div
          className="hero-terminal__controls"
          aria-hidden="true"
        >
          <span className="hero-terminal__control hero-terminal__control--red" />

          <span className="hero-terminal__control hero-terminal__control--yellow" />

          <span className="hero-terminal__control hero-terminal__control--green" />
        </div>


        <div
          className="hero-terminal__dash"
          aria-hidden="true"
        />

      </div>


      {/* ===============================================
          TERMINAL CODE
          =============================================== */}

      <div
        className="hero-terminal__body"
        aria-label="Developer code example"
      >

        <code>

          <span className="terminal-line">

            <span className="terminal-purple">
              const
            </span>

            {" "}

            <span className="terminal-white">
              developer
            </span>

            {" "}

            <span className="terminal-muted">
              =
            </span>

            {" "}

            <span className="terminal-white">
              {"{"}
            </span>

          </span>


          <span className="terminal-line terminal-line--indent">

            <span className="terminal-green">
              passion
            </span>

            <span className="terminal-white">
              :
            </span>

            {" "}

            <span className="terminal-yellow">
              &quot;Building&quot;
            </span>

            <span className="terminal-white">
              ,
            </span>

          </span>


          <span className="terminal-line terminal-line--indent">

            <span className="terminal-green">
              focus
            </span>

            <span className="terminal-white">
              :
            </span>

            {" "}

            <span className="terminal-yellow">
              &quot;User Experience&quot;
            </span>

            <span className="terminal-white">
              ,
            </span>

          </span>


          <span className="terminal-line terminal-line--indent">

            <span className="terminal-green">
              commitment
            </span>

            <span className="terminal-white">
              :
            </span>

            {" "}

            <span className="terminal-yellow">
              &quot;Excellence&quot;
            </span>

          </span>


          <span className="terminal-line">

            <span className="terminal-white">
              {"};"}
            </span>

          </span>

        </code>

      </div>


      {/* ===============================================
          TERMINAL SCAN LINE
          =============================================== */}

      <span
        className="hero-terminal__scan"
        aria-hidden="true"
      />

    </motion.div>
  );
});


/* =========================================================
   HERO CARDS
   ========================================================= */

function HeroCards() {
  return (
    <div className="hero-cards">

      {/* =====================================================
          LEFT CARD
          PERFORMANCE DRIVEN
          ===================================================== */}

      <FloatingCard
        className="
          hero-feature-card--performance
          hero-feature-card--green
        "
        icon={HiOutlineRocketLaunch}
        title="Performance"
        subtitle="Driven"
        delay={0.55}
        duration={6.8}
        floatDistance={7}
      />


      {/* =====================================================
          TOP RIGHT CARD
          CLEAN CODE
          ===================================================== */}

      <FloatingCard
        className="
          hero-feature-card--clean
          hero-feature-card--violet
        "
        icon={FiCode}
        title="Clean Code"
        subtitle="Scalable Solutions"
        delay={0.7}
        duration={7.4}
        floatDistance={6}
      />


      {/* =====================================================
          RIGHT CARD
          MODERN TECHNOLOGIES
          ===================================================== */}

      <FloatingCard
        className="
          hero-feature-card--modern
          hero-feature-card--green
        "
        icon={FiZap}
        title="Modern"
        subtitle="Technologies"
        delay={0.85}
        duration={6.4}
        floatDistance={8}
      />


      {/* =====================================================
          TERMINAL
          ===================================================== */}

      <TerminalCard />

    </div>
  );
}


export default memo(HeroCards);