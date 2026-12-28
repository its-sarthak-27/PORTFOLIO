import {useSettings,useContent} from "../../data/liveContent";
import {homeSectionId,homeIds} from "../ScrollToTop";
import {publicSocials,footerNavigation} from "../../utils/cmsDisplay";
import { m as motion, useReducedMotion } from "framer-motion";

import {
  HiArrowUp,
  HiArrowUpRight,
  HiCodeBracket,
  HiEnvelope,
  HiMapPin,
  HiOutlineLink,
  HiOutlineBriefcase,
} from "react-icons/hi2";

import {
  FaGithub,
  FaLinkedinIn,
  FaInstagram,
  FaXTwitter,
} from "react-icons/fa6";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import "./footer.css";


/* =========================================================
   NAVIGATION
========================================================= */

const defaultFooterLinks = [
  { number: "01", label: "Home", id: "home" },
  { number: "02", label: "About", id: "about" },
  { number: "03", label: "Skills", id: "skills" },
  { number: "04", label: "Projects", id: "projects" },
  { number: "05", label: "Journey", id: "journey" },
  {
    number: "06",
    label: "Coding",
    id: "coding-activity",
  },
  {
    number: "07",
    label: "Photography",
    id: "photography",
  },
  {
    number: "08",
    label: "Contact",
    id: "contact",
  },
];


/* =========================================================
   SOCIALS — CMS records
========================================================= */

const socialIcons = {github:FaGithub,linkedin:FaLinkedinIn,instagram:FaInstagram,x:FaXTwitter,email:HiEnvelope,link:HiOutlineLink};

/* =========================================================
   FOOTER
========================================================= */

export default function Footer() {
 const footer=useSettings("footer",null),profile=useSettings("profile",null);
 const rows=useContent("socials",null),navRows=useContent("navigation",null),sectionRows=useContent("sections",null);
 const socialLinks=publicSocials(rows);
 const footerLinks=footerNavigation(navRows??defaultFooterLinks.map((row,i)=>({title:row.label,href:"#"+row.id,order:i})),sectionRows,homeSectionId,homeIds);
 const available=profile?.available!==false;
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const currentYear = new Date().getFullYear();


  /* =======================================================
     SCROLL
  ======================================================= */

  const scrollToSection = (id) => {
    if (id === "home") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

      return;
    }

    const section = document.getElementById(id);

    if (!section) return;

    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };


  /* =======================================================
     NAVIGATION
  ======================================================= */

  const handleNavigation = (event,id) => {
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
    event.preventDefault();
    const target=id==="gallery"?"photography":id;
    const href=target==="home"?"/":"/#"+target;
    if(location.pathname+location.hash===href){scrollToSection(target);return;}
    navigate(href);
  };


  /* =======================================================
     REVEAL
  ======================================================= */

  const reveal = {
    initial: reduceMotion
      ? { opacity: 1 }
      : {
          opacity: 0,
          y: 22,
        },

    whileInView: {
      opacity: 1,
      y: 0,
    },

    viewport: {
      once: false,
      amount: 0.15,
    },

    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  };


  return (
    <footer className="site-footer">

      {/* ===================================================
          BACKGROUND
      =================================================== */}

      <div
        className="footer-atmosphere"
        aria-hidden="true"
      >
        <div className="footer-grid" />

        <div className="footer-glow footer-glow-lime" />

        <div className="footer-glow footer-glow-purple" />

        <div className="footer-glow footer-glow-blue" />

        <div className="footer-orbit footer-orbit-one" />

        <div className="footer-orbit footer-orbit-two" />

        <span className="footer-node footer-node-one" />
        <span className="footer-node footer-node-two" />
        <span className="footer-node footer-node-three" />

        <span className="footer-diamond footer-diamond-one" />
        <span className="footer-diamond footer-diamond-two" />
      </div>


      {/* ===================================================
          TOP ENERGY LINE
      =================================================== */}

      <div
        className="footer-energy-line"
        aria-hidden="true"
      >
        <span />
      </div>


      <div className="footer-container">

        {/* =================================================
            TOP
        ================================================= */}

        <motion.div
          className="footer-top"
          {...reveal}
        >
          <a
            href="/"
            className="footer-brand"
            onClick={(event) =>
              handleNavigation(event, "home")
            }
          >
            <span className="footer-logo">
              {footer?.initials ?? "SK"}
            </span>

            <span className="footer-brand-content">
              <strong>
                {footer?.brand ?? "SARTHAK"}
              </strong>

              <small>
                {footer?.subtitle ?? "DEVELOPER / PORTFOLIO"}
              </small>
            </span>
          </a>


          <div className="footer-top-right">

            <span className="footer-system">
              PORTFOLIO_SYS / {currentYear}
            </span>

            <span className="footer-available">
              {available&&<i />}

              {available ? (profile?.availability || "AVAILABLE FOR OPPORTUNITIES") : "NOT CURRENTLY AVAILABLE"}
            </span>

          </div>
        </motion.div>


        {/* =================================================
            MAIN
        ================================================= */}

        <motion.div
          className="footer-main"
          {...reveal}
        >

          {/* =================================================
              IDENTITY
          ================================================= */}

          <div className="footer-intro">

            <span className="footer-section-number">
              00 / {profile?.role || "DEVELOPER"}
            </span>

            <h2>
              Building ideas
              <br />

              into{" "}

              <span>
                digital reality.
              </span>
            </h2>

            <p>
              Developer exploring the intersection of
              software, design and intelligent systems —
              focused on creating useful, thoughtful and
              modern digital experiences.
            </p>


            <div className="footer-tech-line">

              <span>
                FRONTEND
              </span>

              <i />

              <span>
                FULL STACK
              </span>

              <i />

              <span>
                AI / ML
              </span>

            </div>

          </div>


          {/* =================================================
              NAVIGATE
          ================================================= */}

          <div className="footer-column">

            <div className="footer-heading">
              <span>
                01
              </span>

              <h3>
                NAVIGATE
              </h3>
            </div>


            <nav
              className="footer-navigation"
              aria-label="Footer navigation"
            >
              {footerLinks.map((link) => (
                <a
                  key={link.key}
                  href={link.href}
                  onClick={link.id ? (event)=>handleNavigation(event,link.id) : undefined}
                >
                  <span>
                    {link.number}
                  </span>

                  <strong>
                    {link.label}
                  </strong>

                  <HiArrowUpRight />
                </a>
              ))}
            </nav>

          </div>


          {/* =================================================
              CONNECT
          ================================================= */}

          <div className="footer-column">

            <div className="footer-heading">
              <span>
                02
              </span>

              <h3>
                CONNECT
              </h3>
            </div>


            <div className="footer-socials">

              {socialLinks.map((social) => {
                const Icon = socialIcons[social.kind] || HiOutlineLink;

                const external =
                  social.href.startsWith("http");


                return (
                  <a
                    className="footer-social"
                    key={social.key}
                    href={social.href}
                    title={social.username}
                    target={
                      external
                        ? "_blank"
                        : undefined
                    }
                    rel={
                      external
                        ? "noopener noreferrer"
                        : undefined
                    }
                  >
                    <span className="footer-social-icon">
                      <Icon />
                    </span>

                    <span className="footer-social-text">
                      <small>
                        {social.label}
                      </small>

                      <strong>
                        {social.username}
                      </strong>
                    </span>

                    <HiArrowUpRight />
                  </a>
                );
              })}

            </div>

          </div>


          {/* =================================================
              STATUS
          ================================================= */}

          <div className="footer-column">

            <div className="footer-heading">
              <span>
                03
              </span>

              <h3>
                STATUS
              </h3>
            </div>


            <div className="footer-status">

              <div className="footer-status-item">

                <span className="footer-status-icon">
                  <HiOutlineBriefcase />
                </span>

                <div>
                  <small>
                    AVAILABILITY
                  </small>

                  <strong className={available ? "footer-status-active" : undefined}>
                    {available ? "OPEN TO WORK" : "NOT AVAILABLE"}
                  </strong>
                </div>

              </div>


              <div className="footer-status-item">

                <span className="footer-status-icon footer-status-icon-purple">
                  <HiMapPin />
                </span>

                <div>
                  <small>
                    LOCATION
                  </small>

                  <strong>
                    {profile?.location || "INDIA"}
                  </strong>
                </div>

              </div>


              <div className="footer-status-item">

                <span className="footer-status-icon footer-status-icon-blue">
                  <HiCodeBracket />
                </span>

                <div>
                  <small>
                    WORK MODE
                  </small>

                  <strong>
                    FLEXIBLE
                  </strong>
                </div>

              </div>

            </div>

          </div>

        </motion.div>


        {/* =================================================
            BOTTOM
        ================================================= */}

        <motion.div
          className="footer-bottom"
          {...reveal}
        >

          <div className="footer-copyright">

            <span>
              © {currentYear}
            </span>

            <strong>
              {footer?.copyright ?? "SARTHAK KUMAR SRIVASTAV"}
            </strong>

            <i />

            <span>
              Designed & built with
            </span>

            <HiCodeBracket />

            <span>
              {footer?.text ?? "curiosity."}
            </span>

          </div>


          <div className="footer-online">
            <span />

            PORTFOLIO ONLINE
          </div>


          <button
            type="button"
            className="footer-back-top"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
          >
            BACK TO TOP

            <span>
              <HiArrowUp />
            </span>
          </button>

        </motion.div>

      </div>

    </footer>
  );
}