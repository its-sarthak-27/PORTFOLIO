import {useLocation,useNavigate} from "react-router-dom";
import {homeSectionId,homeAnchor,homeIds} from "../ScrollToTop";
import {useSettings,useContent} from "../../data/liveContent";
import { useEffect, useState, useMemo } from "react";
import { m as motion, AnimatePresence } from "framer-motion";
import {
  FiArrowUpRight,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
} from "react-icons/fi";

import "./navbar.css";

const originalNavLinks = [
  { name: "Home", href: "#home" },
  { name: "About", href: "#about" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Journey", href: "#journey" },
  { name: "Photography", href: "#photography" },
  { name: "Contact", href: "#contact" },
];

const Navbar = () => {
 const location=useLocation(),navigate=useNavigate();
 const header=useSettings("header",null), profile=useSettings("profile",null), config=useSettings("settings",null);
 const navRows=useContent("navigation",null),sectionRows=useContent("sections",null);
 const navLinks=useMemo(()=>(navRows||originalNavLinks).map(x=>{
   const name=x.title||x.name,raw=String(x.href||"").trim(),label=name.trim().toLowerCase();
   const slug=homeSectionId(raw),byLabel=homeSectionId(label);
   const id=byLabel==="photography"?"photography":homeIds.includes(slug)&&!/^https?:/i.test(raw)?slug:null;
   const disabled=id&&id!=="home"&&sectionRows&&!sectionRows.some(r=>homeSectionId(r.key)===id);
   return {name:label==="gallery"?"Photography":name,href:id?(disabled?(id==="photography"?"/photography":null):"#"+id):raw,id:disabled?null:id};
 }).filter(x=>x.href),[navRows,sectionRows]);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "dark";

    const savedTheme = localStorage.getItem("portfolio-theme");

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }

    return config?.defaultTheme==="light"?"light":"dark";
  });

  useEffect(()=>{
    if(localStorage.getItem("portfolio-theme")!==null)return;
    const media=window.matchMedia("(prefers-color-scheme: light)");
    const apply=()=>setTheme(config?.defaultTheme==="system"?(media.matches?"light":"dark"):(config?.defaultTheme==="light"?"light":"dark"));
    apply();media.addEventListener("change",apply);return ()=>media.removeEventListener("change",apply);
  },[config?.defaultTheme]);
  const [activeSection, setActiveSection] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /* =====================================================
     THEME
  ===================================================== */

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);

  }, [theme]);

  const toggleTheme = () => {
    const next=theme==="dark"?"light":"dark";
    localStorage.setItem("portfolio-theme",next);
    setTheme(next);
  };

  /* =====================================================
     NAVBAR SCROLL STATE
  ===================================================== */

  useEffect(()=>{
    const sentinel=document.createElement("span");sentinel.setAttribute("aria-hidden","true");sentinel.style.cssText="position:absolute;top:20px;left:0;width:1px;height:1px;pointer-events:none";document.body.append(sentinel);
    const observer=new IntersectionObserver(([entry])=>setScrolled(!entry.isIntersecting&&window.scrollY>20));observer.observe(sentinel);
    return ()=>{observer.disconnect();sentinel.remove()};
  },[]);
  useEffect(()=>{
    if(location.pathname!=="/"){setActiveSection(homeSectionId(location.pathname));return}
    setActiveSection(homeSectionId(location.hash));
    let io;
    const observe=()=>{io?.disconnect();io=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setActiveSection(entry.target.dataset.homeSection||entry.target.id)},{rootMargin:"-25% 0px -69% 0px",threshold:0});for(const item of navLinks){if(item.id){const target=homeAnchor(item.id);if(target)io.observe(target)}}};
    observe();window.addEventListener("portfolio:sections-changed",observe);return ()=>{io?.disconnect();window.removeEventListener("portfolio:sections-changed",observe)};
  },[navLinks,location.pathname,location.hash]);

  /* =====================================================
     BODY LOCK
  ===================================================== */

  useEffect(() => {
    document.body.style.overflow =
      mobileOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /* =====================================================
     NAVIGATION
  ===================================================== */

  const handleNavigation=(event,item)=>{
    if(!item?.id&&!item?.href?.startsWith("#")){setMobileOpen(false);return}
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||(event.button!==undefined&&event.button!==0))return;
    event.preventDefault();setMobileOpen(false);
    const id=item.id||homeSectionId(item.href),dest=id==="home"?"/":"/#"+id;
    setActiveSection(id);navigate(dest,{replace:location.pathname+location.hash===dest,state:{scrollRequest:Date.now()}});
  };

  return (
    <>
      <motion.header
        className={`navbar-wrapper ${
          scrolled
            ? "navbar-wrapper--scrolled"
            : ""
        }`}
        initial={{
          opacity: 0,
          y: -25,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.7,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <nav
          className="navbar"
          aria-label="Main navigation"
        >
          {/* =========================
              LOGO
          ========================= */}

          <a
            href="/"
            className="navbar-brand"
            onClick={(event) =>
              handleNavigation(event, {name:"Home",href:"#home"})
            }
            aria-label={(header?.initials??"SK")+" "+(header?.brand??"SARTHAK")+" "+(header?.brandSubtitle??"Kumar Srivastav")+" - Home"}
          >
            <span className="navbar-logo">
              <span className="navbar-logo__text">
                {header?.initials ?? "SK"}
              </span>

              <span className="navbar-logo__glow" />
            </span>

            <span className="navbar-brand__content" style={{"--brand-name-size":Math.max(14,Math.min(26,Number(header?.brandNameSize)||19))+"px","--brand-subtitle-size":Math.max(10,Math.min(16,Number(header?.brandSubtitleSize)||11))+"px"}}>
              <span className="navbar-brand__name">
                {(header?.brand ?? "SARTHAK").slice(0,-1)}
                <span>{(header?.brand ?? "SARTHAK").slice(-1)}</span>
              </span>

              <span className="navbar-brand__role">
                {header?.brandSubtitle ?? "Kumar Srivastav"}
              </span>
            </span>
          </a>

          {/* =========================
              DESKTOP NAVIGATION
          ========================= */}

          <div className="navbar-center">
            <div className="navbar-links">
              {navLinks.map((item) => {
                const isActive =
                  activeSection === item.id;

                return (
                  <a
                    key={item.name}
                    href={item.id?(item.id==="home"?"/":"/#"+item.id):item.href}
                    aria-current={isActive?"location":undefined}
                    className={`navbar-link ${
                      isActive
                        ? "navbar-link--active"
                        : ""
                    }`}
                    onClick={(event) =>
                      handleNavigation(
                        event,
                        item
                      )
                    }
                  >
                    {isActive && (
                      <span className="navbar-link__dot" aria-hidden="true" />
                    )}

                    <span>
                      {item.name}
                    </span>

                    {isActive && (
                      <span className="navbar-link__line" aria-hidden="true" />
                    )}
                  </a>
                );
              })}
            </div>
          </div>

          {/* =========================
              RIGHT
          ========================= */}

          <div className="navbar-actions">
            <a
              href={profile?.resume || "/resume.pdf"}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar-resume"
            >
              <span>Resume</span>

              <FiArrowUpRight />
            </a>

            {header?.showTheme!==false&&<button
              type="button"
              className="navbar-theme-toggle"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
            >
              <span
                className={`navbar-theme-toggle__track ${
                  theme === "light"
                    ? "navbar-theme-toggle__track--light"
                    : ""
                }`}
              >
                <span className="navbar-theme-toggle__sun">
                  <FiSun />
                </span>

                <motion.span
                  className="navbar-theme-toggle__thumb"
                  animate={{
                    x:
                      theme === "dark"
                        ? 0
                        : 27,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 32,
                  }}
                >
                  {theme === "dark" ? (
                    <FiMoon />
                  ) : (
                    <FiSun />
                  )}
                </motion.span>

                <span className="navbar-theme-toggle__moon">
                  <FiMoon />
                </span>
              </span>
            </button>}

            <button
              type="button"
              className="navbar-mobile-toggle"
              onClick={() =>
                setMobileOpen((current) => !current)
              }
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <FiX />
              ) : (
                <FiMenu />
              )}
            </button>
          </div>
        </nav>
      </motion.header>

      {/* =================================================
          MOBILE MENU
      ================================================= */}

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="navbar-mobile-overlay"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.2,
            }}
          >
            <motion.div
              className="navbar-mobile-menu"
              initial={{
                opacity: 0,
                y: -15,
                scale: 0.98,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: -15,
                scale: 0.98,
              }}
              transition={{
                duration: 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="navbar-mobile-menu__glow" />

              <div className="navbar-mobile-links">
                {navLinks.map(
                  (item, index) => {
                    const isActive =
                      activeSection === item.id;

                    return (
                      <motion.a
                        key={item.name}
                        href={item.id?(item.id==="home"?"/":"/#"+item.id):item.href}
                    aria-current={isActive?"location":undefined}
                        className={`navbar-mobile-link ${
                          isActive
                            ? "navbar-mobile-link--active"
                            : ""
                        }`}
                        onClick={(event) =>
                          handleNavigation(
                            event,
                            item
                          )
                        }
                        initial={{
                          opacity: 0,
                          x: -15,
                        }}
                        animate={{
                          opacity: 1,
                          x: 0,
                        }}
                        transition={{
                          delay:
                            index * 0.035,
                        }}
                      >
                        <span className="navbar-mobile-link__number">
                          {String(
                            index + 1
                          ).padStart(2, "0")}
                        </span>

                        <span>
                          {item.name}
                        </span>

                        {isActive && (
                          <span className="navbar-mobile-link__active-dot" />
                        )}
                      </motion.a>
                    );
                  }
                )}
              </div>

              <div className="navbar-mobile-footer">
                <a
                  href={profile?.resume || "/resume.pdf"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="navbar-mobile-resume"
                >
                  Resume
                  <FiArrowUpRight />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;