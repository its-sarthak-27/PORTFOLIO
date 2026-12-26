import { memo } from "react";
import { m as motion } from "framer-motion";


/* =========================================================
   STATIC PARTICLE DATA
   ---------------------------------------------------------
   Deliberately small particle count.
   No Math.random() during render.
   ========================================================= */




/* =========================================================
   HERO BACKGROUND
   ========================================================= */

function HeroBackground() {
  return (
    <div
      className="hero-background"
      aria-hidden="true"
    >

      {/* =====================================================
          BASE ENVIRONMENT
          ===================================================== */}

      <div className="hero-background__base" />

      <div className="hero-background__vignette" />


      {/* =====================================================
          LARGE ATMOSPHERIC GLOWS
          ===================================================== */}

      


      


      


      {/* =====================================================
          FAINT GRID
          ===================================================== */}

      <div className="hero-background__grid" />


      {/* =====================================================
          DOT MATRICES
          ===================================================== */}

      <motion.div
        className="
          hero-background__dots
          hero-background__dots--right
        "
        animate={{
          y: 0,
          opacity: 0.5,
        }}
        transition={{ duration: 0 }}
      />


      <motion.div
        className="
          hero-background__dots
          hero-background__dots--center
        "
        animate={{
          y: 0,
          opacity: 0.32,
        }}
        transition={{ duration: 0 }}
      />


      {/* =====================================================
          LARGE SVG ENERGY SYSTEM
          ===================================================== */}

      <svg
        className="hero-background__energy"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>

          <linearGradient
            id="backgroundGreenLine"
            x1="300"
            y1="800"
            x2="1500"
            y2="300"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              stopColor="#9DFF00"
              stopOpacity="0"
            />

            <stop
              offset="0.35"
              stopColor="#9DFF00"
              stopOpacity="0.15"
            />

            <stop
              offset="0.65"
              stopColor="#A3FF12"
              stopOpacity="0.5"
            />

            <stop
              offset="1"
              stopColor="#9DFF00"
              stopOpacity="0"
            />
          </linearGradient>


          <linearGradient
            id="backgroundPurpleLine"
            x1="400"
            y1="300"
            x2="1500"
            y2="800"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              stopColor="#744CFF"
              stopOpacity="0"
            />

            <stop
              offset="0.35"
              stopColor="#744CFF"
              stopOpacity="0.3"
            />

            <stop
              offset="0.72"
              stopColor="#405BFF"
              stopOpacity="0.15"
            />

            <stop
              offset="1"
              stopColor="#405BFF"
              stopOpacity="0"
            />
          </linearGradient>


          <filter
            id="backgroundLineGlow"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur
              stdDeviation="3"
              result="blur"
            />

            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

        </defs>


        {/* PURPLE SWEEP */}

        <path
          d="
            M420 600
            C650 320 980 250 1330 390
            C1480 450 1540 580 1640 650
          "
          fill="none"
          stroke="url(#backgroundPurpleLine)"
          strokeWidth="1.1"
         opacity="1" />


        <path
          d="
            M470 670
            C730 390 1050 360 1390 470
            C1500 505 1580 570 1650 620
          "
          fill="none"
          stroke="#754CFF"
          strokeOpacity="0.09"
          strokeWidth="1"
        />


        {/* GREEN SWEEP */}

        <path
          d="
            M560 850
            C800 650 1100 640 1360 500
            C1490 430 1570 340 1650 260
          "
          fill="none"
          stroke="url(#backgroundGreenLine)"
          strokeWidth="1.2"
         opacity="1" />


        <path
          d="
            M720 900
            C920 760 1190 720 1420 550
            C1510 480 1590 380 1660 300
          "
          fill="none"
          stroke="#9DFF00"
          strokeOpacity="0.08"
          strokeWidth="1"
        />


        {/* LOWER ENERGY WAVE */}

        <path
          d="
            M-100 920
            C250 820 480 970 780 900
            C1080 830 1240 660 1690 690
          "
          fill="none"
          stroke="url(#backgroundGreenLine)"
          strokeWidth="1"
         opacity="0.7" />

      </svg>


      {/* =====================================================
          LIGHT STREAKS
          ===================================================== */}

      <motion.span
        className="
          hero-background__streak
          hero-background__streak--one
        "
        animate={{
          opacity: 0.45,
          scaleX: 0.8,
        }}
        transition={{ duration: 0 }}
      />


      <motion.span
        className="
          hero-background__streak
          hero-background__streak--two
        "
        animate={{
          opacity: 0.3,
          scaleX: 0.85,
        }}
        transition={{ duration: 0 }}
      />


      {/* =====================================================
          PARTICLES
          ===================================================== */}

      


      {/* =====================================================
          GREEN RIGHT EDGE ENERGY
          ===================================================== */}

      <div className="hero-background__right-energy">

        <motion.span
          className="hero-background__right-energy-line hero-background__right-energy-line--1"
          animate={{
            opacity: 0.4,
          }}
          transition={{ duration: 0 }}
        />

        <motion.span
          className="hero-background__right-energy-line hero-background__right-energy-line--2"
          animate={{
            opacity: 0.28,
          }}
          transition={{ duration: 0 }}
        />

        <motion.span
          className="hero-background__right-energy-line hero-background__right-energy-line--3"
          animate={{
            opacity: 0.35,
          }}
          transition={{ duration: 0 }}
        />

      </div>


      {/* =====================================================
          TOP SHADOW
          Integrates Hero with Navbar.
          ===================================================== */}

      <div className="hero-background__top-shadow" />


      {/* =====================================================
          BOTTOM FADE
          ===================================================== */}

      <div className="hero-background__bottom-shadow" />

    </div>
  );
}


export default memo(HeroBackground);