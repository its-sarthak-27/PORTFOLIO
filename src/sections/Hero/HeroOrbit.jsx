import {useSettings, mediaUrl} from "../../data/liveContent";
import { m as motion } from "framer-motion";

/*
  IMPORTANT:

  Apni uploaded photo ko project me yahan rakho:

  src/assets/images/sarthak-portrait.webp

  Agar tum file ka naam kuch aur rakhte ho,
  import path ko accordingly change kar dena.
*/

import myPhoto from "../../assets/images/sarthak-portrait.webp";
import heroSmall from "../../assets/images/hero-768.webp";
import heroMedium from "../../assets/images/hero-1152.webp";


const ease = [0.16, 1, 0.3, 1];


export default function HeroOrbit() {
 const profile=useSettings("profile",null);
  return (
    <div
      className="hero-orbit"
      aria-hidden="true"
    >

      {/* =====================================================
          BACKGROUND CORE
          ===================================================== */}

      <div className="hero-orbit__core">

        <motion.div
          className="hero-orbit__core-green"
          animate={{
            opacity: 1,
            scale: 0.96,
          }}
          transition={{ duration: 0 }}
        />

        <motion.div
          className="hero-orbit__core-violet"
          animate={{
            opacity: 0.78,
            scale: 1,
          }}
          transition={{ duration: 0 }}
        />

        <div className="hero-orbit__core-blue" />

      </div>


      {/* =====================================================
          LARGE FUTURISTIC DISC
          ===================================================== */}

      <motion.div
        className="hero-planet"

        initial={{
          opacity: 0,
          scale: 0.82,
          rotate: -12,
        }}

        animate={{
          opacity: 1,
          scale: 1,
          rotate: 0,
        }}

        transition={{
          duration: 1.3,
          delay: 0.25,
          ease,
        }}
      >
        <div className="hero-planet__surface" />

        <div className="hero-planet__highlight" />

        <div className="hero-planet__green" />
      </motion.div>


      {/* =====================================================
          ORBIT SVG
          ===================================================== */}

      <svg
        className="hero-orbit-svg"
        viewBox="0 0 900 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
      >

        <defs>

          <linearGradient
            id="heroOrbitGreen"
            x1="100"
            y1="500"
            x2="800"
            y2="200"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0"
              stopColor="#9dff00"
              stopOpacity="0"
            />

            <stop
              offset="0.35"
              stopColor="#9dff00"
              stopOpacity="0.72"
            />

            <stop
              offset="0.72"
              stopColor="#8cff00"
              stopOpacity="0.24"
            />

            <stop
              offset="1"
              stopColor="#9dff00"
              stopOpacity="0"
            />
          </linearGradient>


          <linearGradient
            id="heroOrbitPurple"
            x1="80"
            y1="190"
            x2="820"
            y2="550"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0"
              stopColor="#7c4dff"
              stopOpacity="0"
            />

            <stop
              offset="0.32"
              stopColor="#7c4dff"
              stopOpacity="0.58"
            />

            <stop
              offset="0.7"
              stopColor="#3d73ff"
              stopOpacity="0.3"
            />

            <stop
              offset="1"
              stopColor="#3d73ff"
              stopOpacity="0"
            />
          </linearGradient>

        </defs>


        {/* purple ellipse */}

        <ellipse
          cx="452"
          cy="388"
          rx="355"
          ry="182"

          stroke="url(#heroOrbitPurple)"
          strokeWidth="1.4"
         opacity="1" />


        {/* secondary purple orbit */}

        <ellipse
          cx="450"
          cy="385"
          rx="308"
          ry="258"

          transform="rotate(-23 450 385)"

          stroke="#744CFF"
          strokeOpacity="0.17"
          strokeWidth="1"
        />


        {/* green orbit */}

        <ellipse
          cx="455"
          cy="385"
          rx="365"
          ry="144"

          transform="rotate(-16 455 385)"

          stroke="url(#heroOrbitGreen)"
          strokeWidth="1.25"
         opacity="1" />


        {/* subtle lower orbit */}

        <path
          d="
            M80 570
            C220 690 620 685 845 520
          "

          stroke="#9DFF00"
          strokeOpacity="0.18"
          strokeWidth="1"
        />


        {/* green travelling dot */}

        <circle
          r="4"
          fill="#9DFF00"
        />

      </svg>


      {/* =====================================================
          DOT MATRIX
          ===================================================== */}

      <motion.div
        className="hero-orbit-dots hero-orbit-dots--right"
        animate={{
          y: 0,
          opacity: 0.65,
        }}
        transition={{ duration: 0 }}
      />


      <motion.div
        className="hero-orbit-dots hero-orbit-dots--left"
        animate={{
          y: 0,
          opacity: 0.45,
        }}
        transition={{ duration: 0 }}
      />


      {/* =====================================================
          FLOATING GEOMETRIC OBJECT — TOP
          ===================================================== */}

      <motion.div
        className="
          hero-geometry
          hero-geometry--top
        "

        animate={{
          y: 0,
          rotate: 0,
        }}

        transition={{ duration: 0 }}
      >
        <span className="hero-geometry__face hero-geometry__face--one" />
        <span className="hero-geometry__face hero-geometry__face--two" />
        <span className="hero-geometry__face hero-geometry__face--three" />
      </motion.div>


      {/* =====================================================
          FLOATING GEOMETRIC OBJECT — LEFT BOTTOM
          ===================================================== */}

      <motion.div
        className="
          hero-geometry
          hero-geometry--bottom
        "

        animate={{
          y: 0,
          rotate: 0,
        }}

        transition={{ duration: 0 }}
      >
        <span className="hero-geometry__face hero-geometry__face--one" />
        <span className="hero-geometry__face hero-geometry__face--two" />
        <span className="hero-geometry__face hero-geometry__face--three" />
      </motion.div>


      {/* =====================================================
          SMALL RIGHT GEOMETRY
          ===================================================== */}

      <motion.div
        className="
          hero-mini-geometry
          hero-mini-geometry--right
        "

        animate={{
          y: 0,
          rotate: 0,
        }}

        transition={{ duration: 0 }}
      >
        <span />
      </motion.div>


      {/* =====================================================
          PARTICLES
          ===================================================== */}

      <div className="hero-orbit-particles">

        <motion.span
          className="hero-orbit-particle hero-orbit-particle--1"
          animate={{
            y: 0,
            opacity: 1,
          }}
          transition={{ duration: 0 }}
        />

        <motion.span
          className="hero-orbit-particle hero-orbit-particle--2"
          animate={{
            y: 0,
            opacity: 0.8,
          }}
          transition={{ duration: 0 }}
        />

        <motion.span
          className="hero-orbit-particle hero-orbit-particle--3"
          animate={{
            x: 0,
            opacity: 1,
          }}
          transition={{ duration: 0 }}
        />

        <motion.span
          className="hero-orbit-particle hero-orbit-particle--4"
          animate={{
            y: 0,
            opacity: 0.7,
          }}
          transition={{ duration: 0 }}
        />

      </div>


      {/* =====================================================
          PORTRAIT LIGHTING
          ===================================================== */}

      <div className="hero-portrait-lighting">

        <div className="hero-portrait-lighting__green" />

        <div className="hero-portrait-lighting__violet" />

        <div className="hero-portrait-lighting__floor" />

      </div>


      {/* =====================================================
          ACTUAL PHOTO

          IMPORTANT:
          This is a normal <img>.
          No generated person.
          No face replacement.
          No CSS filter is applied to the face.
          ===================================================== */}

      <motion.div
        className="hero-portrait"

        initial={{
          opacity: 0,
          y: 45,
          scale: 0.97,
        }}

        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}

        transition={{
          duration: 1.15,
          delay: 0.3,
          ease,
        }}
      >

        <img
          src={mediaUrl(profile?.image)||myPhoto}
          srcSet={!mediaUrl(profile?.image)?heroSmall+" 768w, "+heroMedium+" 1152w, "+myPhoto+" 1536w":undefined}
          sizes="(max-width: 768px) 100vw, 50vw"
          fetchPriority="high" decoding="async"
          alt={profile?.name || "Portfolio portrait"}
          className="hero-portrait__image"
          draggable="false"
        />


        {/* Bottom glow only.
            This does NOT alter the photo. */}

        <div
          className="hero-portrait__bottom-glow"
        />

      </motion.div>


      {/* =====================================================
          FRONT ORBIT
          Creates the reference-style line crossing in front
          of the lower portrait.
          ===================================================== */}

      <svg
        className="hero-front-orbit"
        viewBox="0 0 900 720"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >

        <defs>

          <linearGradient
            id="frontOrbitGradient"
            x1="100"
            y1="550"
            x2="850"
            y2="470"
            gradientUnits="userSpaceOnUse"
          >
            <stop
              stopColor="#744CFF"
              stopOpacity="0"
            />

            <stop
              offset="0.3"
              stopColor="#744CFF"
              stopOpacity="0.5"
            />

            <stop
              offset="0.68"
              stopColor="#9DFF00"
              stopOpacity="0.5"
            />

            <stop
              offset="1"
              stopColor="#9DFF00"
              stopOpacity="0"
            />
          </linearGradient>

        </defs>


        <path
          d="
            M35 560
            C235 660 635 660 875 495
          "

          stroke="url(#frontOrbitGradient)"
          strokeWidth="1.2"
         opacity="1" />

      </svg>


      {/* =====================================================
          LOWER ENERGY STREAKS
          ===================================================== */}

      <div
        className="hero-portrait-energy"
      >
        <span className="hero-portrait-energy__line hero-portrait-energy__line--1" />
        <span className="hero-portrait-energy__line hero-portrait-energy__line--2" />
        <span className="hero-portrait-energy__line hero-portrait-energy__line--3" />
      </div>

    </div>
  );
}