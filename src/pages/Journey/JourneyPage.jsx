import {useContent, mediaUrl} from "../../data/liveContent";
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  m as motion,
  AnimatePresence,
  LazyMotion, domMax,
} from "framer-motion";

import {
  HiArrowLeft,
  HiArrowUpRight,
  HiArrowDownTray,
  HiPlus,
  HiAcademicCap,
  HiBriefcase,
  HiCodeBracket,
  HiCpuChip,
  HiFlag,
  HiMagnifyingGlass,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineRocketLaunch,
  HiOutlineSparkles,
  HiTrophy,
  HiUserGroup,
  HiXMark,
  HiOutlineDocumentCheck,
  HiCalendarDays,
} from "react-icons/hi2";

import original_journeyData from "../../data/journey.json";
import original_certificationsData from "../../data/certifications.json";

import "./journeyPage.css";


/* =========================================================
   TYPE CONFIG
========================================================= */

function certificateFile(value) {
  if(typeof value!=="string" || /FILE_ID|YOUR_FILE_ID/i.test(value)) return null;
  return /^(https?:\/\/|\/media\/|\/resume\.pdf)/i.test(value) ? value : null;
}
function downloadFile(value) {
  if(value.startsWith("/media/")) {
    const url=new URL(value, window.location.origin);url.searchParams.set("download","1");return url.pathname+url.search;
  }
  const drive=value.match(/^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)\//);
  if(drive)return "https://drive.google.com/uc?export=download&id="+encodeURIComponent(drive[1]);
  return value;
}
function DocumentActions({file,evidence,kind="certificate"}) {
  const source=certificateFile(file), other=certificateFile(evidence);
  if(!source&&!other)return null;
  return <div className={kind==="certificate"?"certification-actions":"journey-card-actions"}>
    {source ? <><a href={source} target="_blank" rel="noopener noreferrer" className="certificate-view-btn">View Certificate <HiArrowUpRight/></a>
    <a href={downloadFile(source)} download target={source.startsWith("/media/")?undefined:"_blank"} rel="noopener noreferrer">Download <HiArrowDownTray/></a></>:
    <a href={other} target="_blank" rel="noopener noreferrer">View evidence <HiArrowUpRight/></a>}
  </div>;
}

const typeConfig = {
  education: {
    label: "Education",
    icon: HiAcademicCap,
  },

  scholarship: {
    label: "Scholarship",
    icon: HiUserGroup,
  },

  internship: {
    label: "Internship",
    icon: HiBriefcase,
  },

  hackathon: {
    label: "Hackathon",
    icon: HiCodeBracket,
  },

  milestone: {
    label: "Milestone",
    icon: HiOutlineRocketLaunch,
  },

  achievement: {
    label: "Achievement",
    icon: HiTrophy,
  },
};


/* =========================================================
   FILTERS
========================================================= */

const filters = [
  {
    value: "all",
    label: "All",
  },
  {
    value: "education",
    label: "Education",
  },
  {
    value: "scholarship",
    label: "Scholarship",
  },
  {
    value: "internship",
    label: "Internships",
  },
  {
    value: "hackathon",
    label: "Hackathons",
  },
  {
    value: "milestone",
    label: "Milestones",
  },
  {
    value: "achievement",
    label: "Achievements",
  },
  { value: "certification", label: "Certifications" },
];


/* =========================================================
   STATIC MOTION CONFIG
   Objects component ke har render par recreate nahi honge
========================================================= */

const heroMotion = {
  initial: {
    opacity: 0,
    y: 28,
  },

  animate: {
    opacity: 1,
    y: 0,
  },

  transition: {
    duration: 0.7,
    ease: [0.22, 1, 0.36, 1],
  },
};


const cardInitial = {
  opacity: 0,
  y: 34,
};


const cardVisible = {
  opacity: 1,
  y: 0,
};


const cardViewport = {
  once: true,
  amount: 0.12,
};


const certificateInitial = {
  opacity: 0,
  y: 28,
};


const certificateVisible = {
  opacity: 1,
  y: 0,
};


const certificateViewport = {
  once: true,
  amount: 0.15,
};


const headingViewport = {
  once: true,
  amount: 0.35,
};


/* =========================================================
   BACKGROUND
========================================================= */

const JourneyBackground = memo(
  function JourneyBackground() {
    return (
      <div
        className="journey-background"
        aria-hidden="true"
      >
        {/* GRID */}

        <div className="journey-bg-grid" />


        {/* AURORAS */}

        <div className="journey-bg-aurora journey-bg-aurora-one" />

        <div className="journey-bg-aurora journey-bg-aurora-two" />

        <div className="journey-bg-aurora journey-bg-aurora-three" />


        {/* TIME RINGS */}

        <div className="journey-time-ring journey-time-ring-one">
          <span />
          <span />
          <span />
        </div>


        <div className="journey-time-ring journey-time-ring-two">
          <span />
          <span />
        </div>


        {/* TEMPORAL LINES */}

        <div className="journey-bg-line journey-bg-line-one" />

        <div className="journey-bg-line journey-bg-line-two" />

        <div className="journey-bg-line journey-bg-line-three" />


        {/* PARTICLES */}

        <div className="journey-time-particle journey-time-particle-one" />

        <div className="journey-time-particle journey-time-particle-two" />

        <div className="journey-time-particle journey-time-particle-three" />

        <div className="journey-time-particle journey-time-particle-four" />

        <div className="journey-time-particle journey-time-particle-five" />

        <div className="journey-time-particle journey-time-particle-six" />


        {/* NOISE */}

        <div className="journey-background-noise" />
      </div>
    );
  }
);


/* =========================================================
   HERO CLOCK
========================================================= */

const JourneyHeroClock = memo(
  function JourneyHeroClock() {
    return (
      <div
        className="journey-hero-clock"
        aria-hidden="true"
      >
        <div className="journey-clock-ring journey-clock-ring-outer">
          <span />
          <span />
          <span />
          <span />
        </div>


        <div className="journey-clock-ring journey-clock-ring-inner" />


        <div className="journey-clock-hand journey-clock-hand-one" />

        <div className="journey-clock-hand journey-clock-hand-two" />


        <div className="journey-clock-center" />
      </div>
    );
  }
);


/* =========================================================
   JOURNEY CARD
========================================================= */

const JourneyCard = memo(
  function JourneyCard({
    item,
    index,
  }) {
    const config =
      typeConfig[item.type] ??
      typeConfig.achievement;


    const Icon =
      config.icon;


    const completed =
      item.status === "completed";


    const ongoing =
      item.status === "ongoing";


    const transition =
      useMemo(
        () => ({
          duration: 0.55,

          delay:
            Math.min(
              index * 0.04,
              0.18
            ),

          ease:
            [0.22, 1, 0.36, 1],
        }),
        [index]
      );


    return (
      <motion.article
        layout="position"
        className={`
          journey-page-card
          journey-card-${item.type}
        `}
        initial={cardInitial}
        whileInView={cardVisible}
        viewport={cardViewport}
        transition={transition}
      >

        {/* =========================================
            TIMELINE NODE
        ========================================== */}

        <div className="journey-page-dot">

          <span className="journey-dot-pulse" />


          <div className="journey-dot-icon">

            <Icon />

          </div>

        </div>


        {/* =========================================
            CONNECTION
        ========================================== */}

        <div className="journey-card-connector">

          <span />

        </div>


        {/* =========================================
            CARD
        ========================================== */}

        <div className="journey-page-card-inner">

          <div className="journey-card-glow" />


          {/* =======================================
              TOP
          ======================================== */}

          <div className="journey-card-top">

            <div className="journey-card-date">

              <HiCalendarDays />


              <span className="journey-card-year">

                {item.year}

              </span>


              {item.date && (
                <>
                  <span className="journey-date-divider">

                    /

                  </span>


                  <span>

                    {item.date}

                  </span>
                </>
              )}

            </div>


            <span
              className={`
                journey-page-type
                type-${item.type}
              `}
            >

              <Icon />

              {config.label}

            </span>

          </div>


          {/* =======================================
              HEADING
          ======================================== */}

          <div className="journey-card-heading">

            <div className="journey-card-title-area">

              <h2>

                {item.title}

              </h2>


              {item.subtitle && (
                <p className="journey-card-subtitle">

                  {item.subtitle}

                </p>
              )}

            </div>


            {item.status && (
              <span
                className={`
                  journey-page-status
                  ${item.status}
                `}
              >

                {completed ? (
                  <HiOutlineCheckCircle />
                ) : ongoing ? (
                  <HiOutlineClock />
                ) : null}


                {completed
                  ? "Completed"
                  : ongoing
                    ? "Ongoing"
                    : item.status}

              </span>
            )}

          </div>


          {/* =======================================
              ORGANIZATION
          ======================================== */}

          {(item.organization ||
            item.location) && (

            <div className="journey-card-organization">

              {item.organization && (
                <strong>

                  {item.organization}

                </strong>
              )}


              {item.organization &&
                item.location && (

                <span className="journey-org-divider">

                  •

                </span>

              )}


              {item.location && (
                <span>

                  {item.location}

                </span>
              )}

            </div>

          )}


          {/* =======================================
              DESCRIPTION
          ======================================== */}

          {item.description && (
            <p className="journey-card-description">

              {item.description}

            </p>
          )}


          {/* =======================================
              TAGS
          ======================================== */}

          {item.tags?.length > 0 && (

            <div className="journey-card-tags">

              {item.tags.map(
                (tag) => (

                  <span key={tag}>

                    {tag}

                  </span>

                )
              )}

            </div>

          )}


          {/* =======================================
              ACTIONS
          ======================================== */}

          <DocumentActions file={item.certificate} evidence={item.credentialUrl} kind="journey" />

        </div>

      </motion.article>
    );
  }
);


/* =========================================================
   CERTIFICATION CARD
========================================================= */

const CertificationCard = memo(
  function CertificationCard({
    certificate,
    index,
  }) {
    const transition =
      useMemo(
        () => ({
          duration: 0.55,

          delay:
            Math.min(
              index * 0.06,
              0.24
            ),

          ease:
            [0.22, 1, 0.36, 1],
        }),
        [index]
      );


    return (
      <motion.article
        className="certification-card"
        initial={certificateInitial}
        whileInView={certificateVisible}
        viewport={certificateViewport}
        transition={transition}
      >

        <div className="certification-card-ambient" />


        {/* =========================================
            TOP
        ========================================== */}

        <div className="certification-card-top">

          <div className="certification-icon">

            <HiOutlineDocumentCheck />

          </div>


          {certificate.year && (
            <span className="certification-year">

              {certificate.year}

            </span>
          )}

        </div>


        {/* =========================================
            BODY
        ========================================== */}

        <div className="certification-card-body">
          {mediaUrl(certificate.image)&&<a href={mediaUrl(certificate.image)} target="_blank" rel="noopener noreferrer" className="certificate-image-preview"><img src={certificate.image.startsWith("/media/")?certificate.image+"?size=thumb":certificate.image} alt={certificate.title+" certificate"} loading="lazy" decoding="async"/></a>}

          <span className="certification-issuer">

            {certificate.issuer}

          </span>


          <h3>

            {certificate.title}

          </h3>


          {certificate.date && (
            <p className="certification-date">

              {certificate.date}

            </p>
          )}


          {certificate.description && (
            <p className="certification-description">

              {certificate.description}

            </p>
          )}


          {certificate.skills?.length > 0 && (

            <div className="certification-skills">

              {certificate.skills.map(
                (skill) => (

                  <span key={skill}>

                    {skill}

                  </span>

                )
              )}

            </div>

          )}

        </div>


        {/* =========================================
            ACTIONS
        ========================================== */}

        <DocumentActions file={certificateFile(certificate.certificateUrl)||certificate.image} />

      </motion.article>
    );
  }
);


/* =========================================================
   JOURNEY PAGE
========================================================= */

function JourneyPage() {
  const journeyRows=useContent("journey",original_journeyData);
  const achievements=useContent("achievements",[]);
  const journeyData=useMemo(()=>[...journeyRows,...achievements.map(x=>({...x,type:"achievement",subtitle:x.organization||"",status:x.status||"completed"}))],[journeyRows,achievements]);
  const certificationsData=useContent("certifications",original_certificationsData);

  const navigate =
    useNavigate();
  const [canManageCertificates,setCanManageCertificates]=useState(false);


  const pageRef =
    useRef(null);


  const [
    activeFilter,
    setActiveFilter,
  ] = useState("all");
  useEffect(()=>{
    if(activeFilter!=="certification")return;
    const controller=new AbortController();
    fetch("/api/admin/session",{credentials:"same-origin",signal:controller.signal})
      .then(r=>setCanManageCertificates(r.ok)).catch(()=>{});
    return ()=>controller.abort();
  },[activeFilter]);


  const [
    search,
    setSearch,
  ] = useState("");


  /* =======================================================
     BACK
  ======================================================= */

  const handleBack =
    useCallback(() => {

      if(window.history.state?.idx>0) navigate(-1); else navigate("/#journey");

    }, [navigate]);


  /* =======================================================
     CLEAR SEARCH
  ======================================================= */

  const clearSearch =
    useCallback(() => {

      setSearch("");

    }, []);


  /* =======================================================
     RESET FILTER
  ======================================================= */

  const resetJourney =
    useCallback(() => {

      setSearch("");

      setActiveFilter("all");

    }, []);


  /* =======================================================
     SORT JOURNEY
  ======================================================= */

  const allJourney =
    useMemo(() => {

      return [...journeyData].sort(
        (a, b) =>
          Number(a.order ?? 0) -
          Number(b.order ?? 0)
      );

    }, [journeyData]);


  /* =======================================================
     SORT CERTIFICATIONS

     IMPORTANT:
     Purane code me render ke andar:
     [...certificationsData].sort(...)

     Filter/search ke har render me sorting dobara
     ho sakti thi.

     Ab ek hi baar.
  ======================================================= */

  const sortedCertifications =
    useMemo(() => {

      return [...certificationsData].sort(
        (a, b) =>
          Number(a.order ?? 0) -
          Number(b.order ?? 0)
      );

    }, [certificationsData]);


  const filteredCertifications=useMemo(()=>{
    const query=search.trim().toLowerCase();
    return sortedCertifications.filter(c=>[c.title,c.issuer,c.date,c.year,c.description,...(c.skills||[])].filter(Boolean).join(" ").toLowerCase().includes(query));
  },[sortedCertifications,search]);
  const certOnly=activeFilter==="certification";
  const showCertifications=activeFilter==="all"||certOnly;

  /* =======================================================
     PRECOMPUTED SEARCH INDEX

     Har keystroke par join/filter/toLowerCase
     repeatedly karne ke bajaye searchable string
     ek baar create hoti hai.
  ======================================================= */

  const searchableJourney =
    useMemo(() => {

      return allJourney.map(
        (item) => ({
          item,

          searchableText: [
            item.title,
            item.subtitle,
            item.description,
            item.organization,
            item.location,
            item.year,
            item.date,
            item.status,
            ...(item.tags ?? []),
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase(),
        })
      );

    }, [allJourney]);


  /* =======================================================
     FILTER
  ======================================================= */

  const filteredJourney =
    useMemo(() => {

      const query =
        search
          .trim()
          .toLowerCase();


      return searchableJourney
        .filter(
          ({
            item,
            searchableText,
          }) => {

            const typeMatch =
              activeFilter === "all" ||
              item.type === activeFilter;


            if (!typeMatch) {
              return false;
            }


            if (!query) {
              return true;
            }


            return searchableText.includes(
              query
            );

          }
        )
        .map(
          ({ item }) => item
        );

    }, [
      searchableJourney,
      activeFilter,
      search,
    ]);


  /* =======================================================
     STATS

     Ek hi traversal me calculate.
  ======================================================= */

  const stats =
    useMemo(() => {

      let completed = 0;

      let internships = 0;


      for (
        const item of allJourney
      ) {

        if (
          item.status === "completed"
        ) {
          completed += 1;
        }


        if (
          item.type === "internship"
        ) {
          internships += 1;
        }

      }


      return {
        completed,
        internships,
      };

    }, [allJourney]);


  const certificationCount =
    sortedCertifications.length;


  /* =======================================================
     ACTIVE FILTER LABEL
  ======================================================= */

  const activeFilterLabel =
    useMemo(() => {

      if (
        activeFilter === "all"
      ) {
        return null;
      }


      return (
        filters.find(
          (filter) =>
            filter.value === activeFilter
        )?.label ?? null
      );

    }, [activeFilter]);


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <main
      ref={pageRef}
      className="journey-page"
    >

      {/* ===================================================
          GLOBAL BACKGROUND
      =================================================== */}

      <JourneyBackground />


      {/* ===================================================
          HERO
      =================================================== */}

      <section className="journey-page-hero">

        <div className="journey-page-grid" />


        <div className="journey-orb journey-orb-one" />

        <div className="journey-orb journey-orb-two" />


        <JourneyHeroClock />


        <motion.div
          className="journey-page-hero-inner"
          initial={heroMotion.initial}
          animate={heroMotion.animate}
          transition={heroMotion.transition}
        >

          {/* BACK */}

          <button
            type="button"
            onClick={handleBack}
            className="journey-page-back"
          >

            <HiArrowLeft />

            Portfolio

          </button>


          {/* EYEBROW */}

          <div className="journey-page-eyebrow">

            <span className="journey-eyebrow-line" />

            <HiOutlineSparkles />

            MY STORY

            <HiOutlineSparkles />

            <span className="journey-eyebrow-line" />

          </div>


          {/* TITLE */}

          <h1>

            Journey

            <span>
              {" "}
              & Achievements.
            </span>

          </h1>


          {/* DESCRIPTION */}

          <p>

            From education and learning
            experiences to internships,
            hackathons, milestones and
            achievements — the moments
            shaping my journey in technology.

          </p>


          {/* STATS */}

          <div className="journey-page-stats">

            <div>

              <strong>

                {allJourney.length}

              </strong>

              <span>

                Milestones

              </span>

            </div>


            <div>

              <strong>

                {stats.completed}

              </strong>

              <span>

                Completed

              </span>

            </div>


            <div>

              <strong>

                {certificationCount}

              </strong>

              <span>

                Certifications

              </span>

            </div>


            <div>

              <strong>

                {stats.internships}

              </strong>

              <span>

                Internships

              </span>

            </div>

          </div>

        </motion.div>

      </section>


      {/* ===================================================
          CONTENT
      =================================================== */}

      <section className="journey-page-content">

        {/* BACKGROUND ORBITS */}

        <div className="journey-content-orbit journey-content-orbit-one" />

        <div className="journey-content-orbit journey-content-orbit-two" />


        <div className="journey-page-container">


          {/* =================================================
              CONTROLS
          ================================================= */}

          <div className="journey-page-controls">

            <div className="journey-filter-scroll">

              <div className="journey-page-filters">

                {filters.map(
                  (filter) => (

                    <button
                      type="button"
                      key={filter.value}
                      aria-pressed={activeFilter===filter.value}
                      className={
                        activeFilter ===
                        filter.value
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        setActiveFilter(
                          filter.value
                        )
                      }
                    >

                      {filter.label}

                    </button>

                  )
                )}

              </div>

            </div>


            {/* SEARCH */}

            <label className="journey-page-search">

              <HiMagnifyingGlass />


              <input
                type="search"
                value={search}
                placeholder={certOnly?"Search certifications...":"Search journey..."}
                autoComplete="off"
                spellCheck="false"
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
              />


              {search && (

                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Clear search"
                >

                  <HiXMark />

                </button>

              )}

            </label>

          </div>


          {/* =================================================
              RESULTS
          ================================================= */}

          <div className="journey-results">

            <div>

              <HiFlag />


              <span>

                {certOnly ? filteredCertifications.length : filteredJourney.length + (showCertifications ? filteredCertifications.length : 0)}
                {" "}
                {certOnly ? "certificates" : showCertifications ? "results" : filteredJourney.length === 1 ? "milestone" : "milestones"}

              </span>

            </div>


            {activeFilterLabel && (

              <span className="journey-active-filter">

                {activeFilterLabel}

              </span>

            )}

          </div>


          {/* =================================================
              TIMELINE
          ================================================= */}

          {!certOnly && <>
          <AnimatePresence
            mode="popLayout"
            initial={false}
          >

            {filteredJourney.length > 0 ? (

              <motion.div
                key="journey-results"
                className="journey-page-timeline"
                layout="position"
              >

                {/* MOVING ENERGY */}

                <div
                  className="journey-timeline-energy"
                  aria-hidden="true"
                />


                {/* CARDS */}

                {filteredJourney.map(
                  (item, index) => (

                    <JourneyCard
                      key={item.id}
                      item={item}
                      index={index}
                    />

                  )
                )}

              </motion.div>

            ) : (

              <motion.div
                key="journey-empty"
                className="journey-page-empty"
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
                  duration: 0.25,
                }}
              >

                <HiCpuChip />


                <h3>

                  Nothing found

                </h3>


                <p>

                  Try another category
                  or search term.

                </p>


                <button
                  type="button"
                  onClick={resetJourney}
                >

                  Show complete journey

                </button>

              </motion.div>

            )}

          </AnimatePresence>


          {/* =================================================
              ENDING
          ================================================= */}

          <motion.div
            className="journey-page-ending"
            initial={{
              opacity: 0,
              y: 20,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.15,
            }}
            transition={{
              duration: 0.55,
              ease:
                [0.22, 1, 0.36, 1],
            }}
          >

            <div className="journey-ending-icon">

              <HiOutlineRocketLaunch />

            </div>


            <div>

              <span>

                THE JOURNEY CONTINUES

              </span>


              <h2>

                Still learning.
                Still building.

              </h2>


              <p>

                Every project, challenge
                and experience adds another
                chapter.

              </p>

            </div>

          </motion.div>


          {/* =================================================
              CERTIFICATIONS
          ================================================= */}

          </>}
          {showCertifications && <section className={"certifications-section"+(certOnly?" certification-filter-only":"")} aria-label="Certifications">


            {/* HEADING */}

            <motion.div
              className="certifications-heading"
              initial={{
                opacity: 0,
                y: 25,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={headingViewport}
              transition={{
                duration: 0.6,
                ease:
                  [0.22, 1, 0.36, 1],
              }}
            >

              <div className="certifications-eyebrow">

                <HiOutlineSparkles />

                CERTIFICATIONS

              </div>


              <div className="certifications-title-row">

                <div>

                  <h2>

                    Learning,

                    <span>
                      {" "}
                      validated.
                    </span>

                  </h2>


                  <p>

                    Certifications earned while
                    exploring technologies,
                    strengthening fundamentals and
                    building practical skills.

                  </p>

                </div>


                <div className="certifications-count">

                  <strong>

                    {filteredCertifications.length}

                  </strong>


                  <span>

                    Certificates

                  </span>

                </div>

              </div>

            </motion.div>


            {/* CERTIFICATION GRID */}

            {certOnly&&canManageCertificates&&<a href="/admin?section=certifications&add=1" className="certificate-manage-link"><HiPlus/> Add certificate</a>}

            {filteredCertifications.length > 0 ? (

              <div className="certifications-grid">

                {filteredCertifications.map(
                  (
                    certificate,
                    index
                  ) => (

                    <CertificationCard
                      key={certificate.id}
                      certificate={certificate}
                      index={index}
                    />

                  )
                )}

              </div>

            ) : (

              <div className="certifications-empty">

                <HiOutlineDocumentCheck />


                <h3>

                  {search ? "No matching certificates" : "Certifications coming soon"}

                </h3>


                <p>

                  {search ? "Try another search term." : "New learning milestones will appear here."}

                </p>

              </div>

            )}

          </section>}

        </div>

      </section>

    </main>
  );
}
export default function JourneyRoute() {
  return <LazyMotion features={domMax}><JourneyPage /></LazyMotion>;
}
