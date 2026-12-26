import {useSettings,useContent} from "../../data/liveContent";
import { m as motion } from "framer-motion";

import {
  FaGithub,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

import {
  HiOutlineEnvelope,
  HiOutlineLink,
} from "react-icons/hi2";

import HeroBackground from "./HeroBackground";
import HeroOrbit from "./HeroOrbit";
import HeroCards from "./HeroCards";

import "./hero.css";


/* =========================================================
   ANIMATION CONFIG
   ========================================================= */

const ease = [0.16, 1, 0.3, 1];


const contentContainer = {
  hidden: {},

  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.16,
    },
  },
};


const contentItem = {
  hidden: {
    opacity: 0,
    y: 24,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.75,
      ease,
    },
  },
};


/* =========================================================
   SOCIAL LINKS
   ---------------------------------------------------------
   Replace URLs with your final accounts if required.
   ========================================================= */

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/",
    icon: FaGithub,
  },

  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/",
    icon: FaLinkedinIn,
  },

  {
    label: "X",
    href: "https://x.com/",
    icon: FaXTwitter,
  },

  {
    label: "Email",
    href: "mailto:your-email@example.com",
    icon: HiOutlineEnvelope,
  },

  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    icon: FaInstagram,
  },
];


/* =========================================================
   HERO
   ========================================================= */

export default function Hero() {
 const profile=useSettings("profile",null), header=useSettings("header",null);
 const socialIcon=(label,href)=>{const v=String(label||"").toLowerCase().replace(/[^a-z]/g,""),u=String(href||"").toLowerCase();return /github/.test(u)||["git","github"].includes(v)?FaGithub:/linkedin/.test(u)||["in","linkedin"].includes(v)?FaLinkedinIn:/instagram/.test(u)||["insta","instagram"].includes(v)?FaInstagram:/twitter\.com|x\.com/.test(u)||["x","twitter"].includes(v)?FaXTwitter:u.startsWith("mailto:")||["mail","email"].includes(v)?HiOutlineEnvelope:HiOutlineLink};
 const socialRows=useContent("socials",null);
 const socials=socialRows?socialRows.filter(x=>typeof x.href==="string"&&x.href.trim()).map(x=>({label:x.title||"Social profile",href:x.href,icon:socialIcon(x.title,x.href)})):SOCIAL_LINKS;
  return (
    <section
      id="home"
      className="hero-section"
      aria-labelledby="hero-title"
    >

      {/* ===================================================
          BACKGROUND
          =================================================== */}

      <HeroBackground />


      {/* ===================================================
          HERO MAIN CONTENT
          =================================================== */}

      <div className="hero-container">

        <div className="hero-layout">


          {/* =================================================
              LEFT CONTENT
              ================================================= */}

          <motion.div
            className="hero-content"
            variants={contentContainer}
            initial="hidden"
            animate="visible"
          >

            {/* -----------------------------------------------
                AVAILABILITY
                ----------------------------------------------- */}

            <motion.div
              className="hero-availability"
              variants={contentItem}
            >
              <span className="hero-availability__dot">
                <span />
              </span>

              <span className="hero-availability__text">
                {profile?.availability ?? "Available for new opportunities"}
              </span>
            </motion.div>


            {/* -----------------------------------------------
                NAME
                ----------------------------------------------- */}

            <motion.div
              className="hero-heading-wrap"
              variants={contentItem}
            >

              <span className="hero-heading-kicker">
                {header?.tagline ?? "Hey I'm"} 
              </span>


              <h1
                className="hero-title"
                id="hero-title"
              >
                <span className="hero-title__line">
                  {profile?.firstName ?? "SARTHAK"}
                </span>

                <span className="hero-title__line">
                  {profile?.middleName ?? "KUMAR"}
                </span>

                <span
                  className="
                    hero-title__line
                    hero-title__line--accent
                  "
                >
                  {profile?.lastName ?? "SRIVASTAV"}
                  <span
                    className="hero-title__period"
                    aria-hidden="true"
                  >
                    .
                  </span>
                </span>
              </h1>

            </motion.div>


            {/* -----------------------------------------------
                DESCRIPTION
                ----------------------------------------------- */}

            <motion.div
              className="hero-description-wrap"
              variants={contentItem}
            >
              <span
                className="hero-description-line"
                aria-hidden="true"
              />

              <p className="hero-description">
                {profile?.intro ?? "I'm a Full Stack Developer who builds modern, responsive and interactive web applications that are fast, scalable and user-focused."}
              </p>
            </motion.div>


            {/* -----------------------------------------------
                CONNECT AREA
                ----------------------------------------------- */}

            <motion.div
              className="hero-connect-area"
              variants={contentItem}
            >

              <div className="hero-connect-heading">
                <span>
                  Let&apos;s connect
                </span>

                <span
                  className="hero-connect-heading__line"
                  aria-hidden="true"
                />
              </div>


              <div className="hero-socials">

                {socials.map(
                  ({
                    label,
                    href,
                    icon: Icon,
                  }) => (
                    <motion.a
                      key={href}
                      href={href}
                      className="hero-social-button"
                      aria-label={label}
                      title={label}

                      target={
                        href.startsWith("mailto:")
                          ? undefined
                          : "_blank"
                      }

                      rel={
                        href.startsWith("mailto:")
                          ? undefined
                          : "noopener noreferrer"
                      }

                      whileHover={{
                        y: -4,
                      }}

                      whileTap={{
                        scale: 0.94,
                      }}

                      transition={{
                        duration: 0.2,
                      }}
                    >
                      <Icon />


                    </motion.a>
                  )
                )}

              </div>

            </motion.div>


            {/* -----------------------------------------------
                SMALL SIGNATURE LINE
                ----------------------------------------------- */}

            <motion.div
              className="hero-signature"
              variants={contentItem}
              aria-hidden="true"
            >
              <span className="hero-signature__line" />

              <span>
                Code
              </span>

              <span className="hero-signature__dot">
                •
              </span>

              <span>
                Design
              </span>

              <span className="hero-signature__dot">
                •
              </span>

              <span>
                Build
              </span>
            </motion.div>

          </motion.div>


          {/* =================================================
              RIGHT PORTRAIT COMPOSITION
              ================================================= */}

          <motion.div
            className="hero-visual"

            initial={{
              opacity: 0,
              x: 50,
              scale: 0.97,
            }}

            animate={{
              opacity: 1,
              x: 0,
              scale: 1,
            }}

            transition={{
              duration: 1,
              delay: 0.18,
              ease,
            }}
          >

            {/* Glow behind entire visual */}

            <div
              className="hero-visual__ambient"
              aria-hidden="true"
            />


            {/* dotted decoration */}

            <div
              className="
                hero-dot-field
                hero-dot-field--top
              "
              aria-hidden="true"
            />


            <div
              className="
                hero-dot-field
                hero-dot-field--bottom
              "
              aria-hidden="true"
            />


            {/* Green star */}

            <motion.span
              className="
                hero-spark
                hero-spark--green
              "
              aria-hidden="true"

              animate={{
                rotate: 0,
                scale: 1,
                opacity: 1,
              }}

              transition={{ duration: 0 }}
            >
              ✦
            </motion.span>


            {/* Violet star */}

            <motion.span
              className="
                hero-spark
                hero-spark--violet
              "
              aria-hidden="true"

              animate={{
                rotate: 0,
                scale: 0.85,
              }}

              transition={{ duration: 0 }}
            >
              ✦
            </motion.span>


            {/* Actual portrait composition */}

            <HeroOrbit />


            {/* Floating cards + terminal */}

            <HeroCards />

          </motion.div>

        </div>

      </div>


      {/* ===================================================
          BOTTOM HERO ATMOSPHERE
          =================================================== */}

      <div
        className="hero-energy-line"
        aria-hidden="true"
      />


      <div
        className="hero-bottom-glow"
        aria-hidden="true"
      />


      <div
        className="hero-bottom-fade"
        aria-hidden="true"
      />

    </section>
  );
}