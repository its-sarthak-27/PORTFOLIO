import {useContent, mediaUrl} from "../../data/liveContent";
import {publicSocials} from "../../utils/cmsDisplay";
import {
  memo,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  m as motion,
  AnimatePresence,
  LazyMotion, domMax,
} from "framer-motion";

import {
  HiArrowLeft,
  HiArrowUpRight,
  HiCodeBracket,
  HiMagnifyingGlass,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineCommandLine,
  HiOutlineRocketLaunch,
  HiOutlineSparkles,
  HiOutlineSquares2X2,
  HiXMark,
} from "react-icons/hi2";

import { FaGithub } from "react-icons/fa";

import original_projectsData from "../../data/projects.json";

import "./projectsPage.css";


/* =========================================================
   PROJECT IMAGES
   IMPORTANT:
   eager:true REMOVED.

   Images are now loaded only when requested.
========================================================= */

const projectImageModules = import.meta.glob(
  "../../assets/images/projects/*",
  {
    import: "default",
  }
);


/* =========================================================
   IMAGE CACHE

   Once an image module has been resolved, keep its URL
   so navigating around doesn't resolve it repeatedly.
========================================================= */

const projectImageCache = new Map();


const getProjectImageLoader = (imageName) => {
  if (!imageName) return null;

  const imagePath =
    `../../assets/images/projects/${imageName}`;

  return projectImageModules[imagePath.replace(/\.[^.]+$/,".webp")] || projectImageModules[imagePath] || null;
};


/* =========================================================
   PROJECT IMAGE COMPONENT

   Featured:
   - loads immediately
   - high priority

   Normal cards:
   - module is resolved only near viewport
   - browser image remains lazy
========================================================= */

const ProjectImage = memo(
  function ProjectImage({
    imageName,
    alt,
    priority = false,
  }) {

    const imagePath = imageName
      ? `../../assets/images/projects/${imageName}`
      : null;


    const cachedImage =
      imagePath
        ? projectImageCache.get(imagePath)
        : null;


    const [src, setSrc] =
      useState(cachedImage || null);


    const imageRef =
      useRef(null);


    useEffect(() => {

      if(mediaUrl(imageName)){setSrc(imageName.startsWith("/media/")?imageName+"?size=thumb":mediaUrl(imageName));return;}
      if (!imagePath) {setSrc(null);return;}


      if (projectImageCache.has(imagePath)) {

        setSrc(
          projectImageCache.get(imagePath)
        );

        return;
      }


      const loader =
        projectImageModules[imagePath.replace(/\.[^.]+$/,".webp")]||projectImageModules[imagePath];


      if (!loader) {setSrc(null);return;}


      let cancelled = false;


      const loadImageModule = async () => {

        try {

          const resolvedSrc =
            await loader();


          if (cancelled) {
            return;
          }


          projectImageCache.set(
            imagePath,
            resolvedSrc
          );


          setSrc(resolvedSrc);

        } catch (error) {

          console.error(
            `Failed to load project image: ${imageName}`,
            error
          );

        }

      };


      /*
       * Featured image should be available immediately.
       */

      if (priority) {

        loadImageModule();

        return () => {
          cancelled = true;
        };

      }


      /*
       * Normal cards:
       * don't even resolve image module until the image
       * is reasonably close to viewport.
       */

      const element =
        imageRef.current;


      if (!element) {

        loadImageModule();

        return () => {
          cancelled = true;
        };

      }


      if (
        typeof IntersectionObserver ===
        "undefined"
      ) {

        loadImageModule();

        return () => {
          cancelled = true;
        };

      }


      const observer =
        new IntersectionObserver(
          ([entry]) => {

            if (
              entry.isIntersecting
            ) {

              loadImageModule();

              observer.disconnect();

            }

          },
          {
            root: null,

            /*
             * Start resolving before user reaches card.
             * So image is usually ready by the time
             * card becomes visible.
             */

            rootMargin:
              "700px 0px",

            threshold: 0,
          }
        );


      observer.observe(element);


      return () => {

        cancelled = true;

        observer.disconnect();

      };

    }, [
      imagePath,
      imageName,
      priority,
    ]);


    return (
      <div
        ref={imageRef}
        className="project-image-loader"
        style={{
          width: "100%",
          height: "100%",
        }}
      >

        {src ? (

          <img
            src={src}
            alt={alt}

            loading={
              priority
                ? "eager"
                : "lazy"
            }

            decoding="async"

            fetchPriority={
              priority
                ? "high"
                : "low"
            }

            draggable="false"
          />

        ) : (

          <div className="projects-image-fallback">
            <HiCodeBracket />
          </div>

        )}

      </div>
    );
  }
);


/* =========================================================
   HELPERS
========================================================= */

const isRealLink = (url) => {

  return Boolean(
    url &&
    url.trim() &&
    url !== "#"
  );

};


const getStatusClass = (
  status = ""
) => {

  return status
    .toLowerCase()
    .replace(/\s+/g, "-");

};


/* =========================================================
   VISIBILITY HOOK
========================================================= */

function usePageVisibility() {

  const [isVisible, setIsVisible] =
    useState(
      () => !document.hidden
    );


  useEffect(() => {

    const handleVisibilityChange =
      () => {

        setIsVisible(
          !document.hidden
        );

      };


    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );


    return () => {

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

    };

  }, []);


  return isVisible;
}


/* =========================================================
   NEAR VIEWPORT HOOK
========================================================= */

function useNearViewport(
  rootMargin = "500px 0px"
) {

  const ref =
    useRef(null);


  const [
    isNearViewport,
    setIsNearViewport,
  ] = useState(false);


  useEffect(() => {

    const element =
      ref.current;


    if (!element) return;


    if (
      typeof IntersectionObserver ===
      "undefined"
    ) {

      setIsNearViewport(true);

      return;

    }


    const observer =
      new IntersectionObserver(
        ([entry]) => {

          setIsNearViewport(
            entry.isIntersecting
          );

        },
        {
          root: null,
          rootMargin,
          threshold: 0,
        }
      );


    observer.observe(element);


    return () => {

      observer.disconnect();

    };

  }, [rootMargin]);


  return [
    ref,
    isNearViewport,
  ];
}


/* =========================================================
   TECH UNIVERSE
========================================================= */

const ProjectsTechUniverse = memo(
  function ProjectsTechUniverse() {

    return (

      <div
        className="projects-tech-universe"
        aria-hidden="true"
      >

        <div className="projects-universe-grid" />

        <div className="projects-universe-grid-fade" />


        <span className="projects-aurora projects-aurora-one" />
        <span className="projects-aurora projects-aurora-two" />
        <span className="projects-aurora projects-aurora-three" />
        <span className="projects-aurora projects-aurora-four" />


        <div className="projects-orbit projects-orbit-one">
          <span />
          <span />
        </div>


        <div className="projects-orbit projects-orbit-two">
          <span />
        </div>


        <div className="projects-orbit projects-orbit-three">
          <span />
        </div>


        <span className="projects-circuit projects-circuit-one" />
        <span className="projects-circuit projects-circuit-two" />
        <span className="projects-circuit projects-circuit-three" />
        <span className="projects-circuit projects-circuit-four" />


        <span className="projects-data-beam projects-data-beam-one" />
        <span className="projects-data-beam projects-data-beam-two" />
        <span className="projects-data-beam projects-data-beam-three" />


        <span className="projects-code-fragment projects-code-one">
          {"{ }"}
        </span>


        <span className="projects-code-fragment projects-code-two">
          {"</>"}
        </span>


        <span className="projects-code-fragment projects-code-three">
          {"01"}
        </span>


        <span className="projects-code-fragment projects-code-four">
          {"=>"}
        </span>


        <span className="projects-code-fragment projects-code-five">
          {"[ ]"}
        </span>


        <span className="projects-code-fragment projects-code-six">
          {"const"}
        </span>


        {Array.from({
          length: 14,
        }).map((_, index) => (

          <span
            key={index}

            className={`
              projects-tech-node
              projects-tech-node-${index + 1}
            `}
          />

        ))}


        <div className="projects-scan-light" />

      </div>

    );

  }
);


/* =========================================================
   PROJECT CARD
========================================================= */

const ProjectCard = memo(
  function ProjectCard({
    project,
    index,
  }) {

    const hasGithub =
      isRealLink(
        project.github
      );


    const hasLive =
      isRealLink(
        project.live
      );


    const completed =
      project.status ===
      "Completed";


    return (

      <motion.article
        layout="position"

        className="projects-page-card"

        initial={{
          opacity: 0,
          y: 35,
        }}

        whileInView={{
          opacity: 1,
          y: 0,
        }}

        exit={{
          opacity: 0,
          scale: 0.96,
        }}

        viewport={{
          once: true,
          amount: 0.08,
          margin: "180px 0px",
        }}

        transition={{
          duration: 0.45,

          delay: Math.min(
            index * 0.04,
            0.2
          ),

          ease: [
            0.22,
            1,
            0.36,
            1,
          ],
        }}
      >

        <div className="projects-card-glow" />


        <Link
          to={`/projects/${project.id}`}

          className="projects-page-card-image"
        >

          <ProjectImage
            imageName={
              project.image
            }

            alt={
              project.title
            }
          />


          <div className="projects-page-image-overlay" />


          <span className="projects-page-number">
            {project.number}
          </span>


          <span
            className={`
              projects-page-status
              ${getStatusClass(
                project.status
              )}
            `}
          >

            <span />

            {project.status}

          </span>


          <div className="projects-page-open">
            <HiArrowUpRight />
          </div>

        </Link>


        <div className="projects-page-card-body">

          <div className="projects-page-meta">

            <span>
              {project.category}
            </span>

            <span>
              {project.year}
            </span>

          </div>


          <Link
            to={`/projects/${project.id}`}

            className="projects-page-title"
          >

            {project.title}

          </Link>


          <p className="projects-page-type">
            {project.type}
          </p>


          <p className="projects-page-description">
            {project.description}
          </p>


          <div className="projects-page-tech">

            {project.technologies
              ?.slice(0, 5)
              .map((tech) => (

                <span key={tech}>
                  {tech}
                </span>

              ))}


            {project.technologies
              ?.length > 5 && (

              <span>

                +
                {
                  project
                    .technologies
                    .length - 5
                }

              </span>

            )}

          </div>


          <div className="projects-page-card-footer">

            <Link
              to={`/projects/${project.id}`}

              className="project-details-link"
            >

              Explore Project

              <HiArrowUpRight />

            </Link>


            <div className="projects-page-actions">

              {hasGithub && (

                <a
                  href={
                    project.github
                  }

                  target="_blank"

                  rel="noopener noreferrer"

                  aria-label={
                    `${project.title} GitHub`
                  }
                >

                  <FaGithub />

                </a>

              )}


              {hasLive && (

                <a
                  href={
                    project.live
                  }

                  target="_blank"

                  rel="noopener noreferrer"

                  aria-label={
                    `${project.title} Live Demo`
                  }
                >

                  <HiOutlineRocketLaunch />

                </a>

              )}


              {!hasGithub &&
                !hasLive &&
                !completed && (

                  <span className="project-building-label">

                    <HiOutlineClock />

                    Building

                  </span>

                )}

            </div>

          </div>

        </div>

      </motion.article>

    );

  }
);


/* =========================================================
   FEATURED PROJECT
========================================================= */

const FeaturedProject = memo(
  function FeaturedProject({
    project,
  }) {

    if (!project) {
      return null;
    }


    const hasGithub =
      isRealLink(
        project.github
      );


    const hasLive =
      isRealLink(
        project.live
      );


    return (

      <motion.section
        className="project-spotlight"

        initial={{
          opacity: 0,
          y: 35,
        }}

        whileInView={{
          opacity: 1,
          y: 0,
        }}

        viewport={{
          once: true,
          amount: 0.15,
          margin: "150px 0px",
        }}

        transition={{
          duration: 0.7,

          ease: [
            0.22,
            1,
            0.36,
            1,
          ],
        }}
      >

        <div className="spotlight-background-glow" />


        <div className="project-spotlight-visual">

          <div className="spotlight-browser">

            <div className="spotlight-browser-bar">

              <div>
                <span />
                <span />
                <span />
              </div>


              <span className="spotlight-address">
                {project.id}
              </span>

            </div>


            <Link
              to={`/projects/${project.id}`}

              className="spotlight-image"
            >

              <ProjectImage
                imageName={
                  project.image
                }

                alt={
                  project.title
                }

                priority
              />

            </Link>

          </div>

        </div>


        <div className="project-spotlight-content">

          <div className="spotlight-label">

            <HiOutlineSparkles />

            FEATURED PROJECT

          </div>


          <div className="spotlight-meta">

            <span>
              {project.category}
            </span>

            <span>
              •
            </span>

            <span>
              {project.year}
            </span>

          </div>


          <h2>
            {project.title}
          </h2>


          <p className="spotlight-type">
            {project.type}
          </p>


          <p className="spotlight-description">
            {project.longDescription}
          </p>


          <div className="spotlight-highlights">

            {project.highlights
              ?.slice(0, 3)
              .map(
                (highlight) => (

                  <div
                    key={
                      highlight
                    }
                  >

                    <HiOutlineCheckCircle />

                    <span>
                      {highlight}
                    </span>

                  </div>

                )
              )}

          </div>


          <div className="spotlight-tech">

            {project.technologies
              ?.map(
                (tech) => (

                  <span key={tech}>
                    {tech}
                  </span>

                )
              )}

          </div>


          <div className="spotlight-actions">

            <Link
              to={`/projects/${project.id}`}

              className="spotlight-primary"
            >

              View Case Study

              <HiArrowUpRight />

            </Link>


            {hasLive && (

              <a
                href={
                  project.live
                }

                target="_blank"

                rel="noopener noreferrer"
              >

                Live Demo

                <HiOutlineRocketLaunch />

              </a>

            )}


            {hasGithub && (

              <a
                href={
                  project.github
                }

                target="_blank"

                rel="noopener noreferrer"
              >

                <FaGithub />

                GitHub

              </a>

            )}

          </div>

        </div>

      </motion.section>

    );

  }
);


/* =========================================================
   PROJECTS PAGE
========================================================= */

function ProjectsPage() {
  const projectsData=useContent("projects",original_projectsData);
  const githubLink=publicSocials(useContent("socials",null)).find(row=>row.kind==="github")?.href;

  const navigate =
    useNavigate();


  const isPageVisible =
    usePageVisibility();


  const [
    universeRef,
    isUniverseNear,
  ] = useNearViewport(
    "900px 0px"
  );


  const handleBack =
    () => {

      if(window.history.state?.idx>0) navigate(-1); else navigate("/#projects");

    };


  const [
    search,
    setSearch,
  ] = useState("");


  const deferredSearch =
    useDeferredValue(search);


  const [
    category,
    setCategory,
  ] = useState("All");


  const [
    status,
    setStatus,
  ] = useState("All");


  const [
    sort,
    setSort,
  ] = useState("order");


  /* =======================================================
     PROJECTS
  ======================================================= */

  const projects =
    useMemo(() => {

      return [...projectsData].sort(
        (a, b) =>
          Number(a.order) -
          Number(b.order)
      );

    }, [projectsData]);


  /* =======================================================
     CATEGORIES
  ======================================================= */

  const categories =
    useMemo(() => {

      return [
        "All",

        ...new Set(
          projects.map(
            (project) =>
              project.category
          )
        ),
      ];

    }, [projects]);


  /* =======================================================
     STATS
  ======================================================= */

  const {
    completedCount,
    buildingCount,
    technologyCount,
  } = useMemo(() => {

    let completed = 0;

    let building = 0;

    const technologies =
      new Set();


    projects.forEach(
      (project) => {

        if (
          project.status ===
          "Completed"
        ) {

          completed += 1;

        }


        if (
          project.status ===
          "In Development"
        ) {

          building += 1;

        }


        project.technologies
          ?.forEach(
            (technology) => {

              technologies.add(
                technology
              );

            }
          );

      }
    );


    return {

      completedCount:
        completed,

      buildingCount:
        building,

      technologyCount:
        technologies.size,

    };

  }, [projects]);


  /* =======================================================
     FEATURED
  ======================================================= */

  const featuredProject =
    useMemo(
      () =>
        projects.find(
          (project) =>
            project.featured
        ),
      [projects]
    );


  /* =======================================================
     FILTER + SORT
  ======================================================= */

  const filteredProjects =
    useMemo(() => {

      const query =
        deferredSearch
          .trim()
          .toLowerCase();


      const result =
        projects.filter(
          (project) => {

            const matchesCategory =
              category === "All" ||
              project.category ===
                category;


            const matchesStatus =
              status === "All" ||
              project.status ===
                status;


            if (
              !matchesCategory ||
              !matchesStatus
            ) {

              return false;

            }


            if (!query) {

              return true;

            }


            const searchable =
              [
                project.title,
                project.shortTitle,
                project.category,
                project.type,
                project.description,
                project.longDescription,
                project.year,
                project.status,

                ...(project.technologies ??
                  []),

                ...(project.highlights ??
                  []),
              ]

                .filter(Boolean)

                .join(" ")

                .toLowerCase();


            return searchable.includes(
              query
            );

          }
        );


      return [...result].sort(
        (a, b) => {

          if (
            sort === "newest"
          ) {

            return (
              Number(b.year) -
                Number(a.year) ||

              Number(a.order) -
                Number(b.order)
            );

          }


          if (
            sort === "oldest"
          ) {

            return (
              Number(a.year) -
                Number(b.year) ||

              Number(a.order) -
                Number(b.order)
            );

          }


          if (
            sort === "featured"
          ) {

            return (
              Number(
                Boolean(
                  b.featured
                )
              ) -

              Number(
                Boolean(
                  a.featured
                )
              ) ||

              Number(a.order) -
                Number(b.order)
            );

          }


          return (
            Number(a.order) -
            Number(b.order)
          );

        }
      );

    }, [
      projects,
      deferredSearch,
      category,
      status,
      sort,
    ]);


  /* =======================================================
     RESET
  ======================================================= */

  const resetFilters =
    () => {

      setSearch("");

      setCategory("All");

      setStatus("All");

      setSort("order");

    };


  const filtersActive =
    Boolean(
      search ||
      category !== "All" ||
      status !== "All" ||
      sort !== "order"
    );


  /* =======================================================
     RENDER
  ======================================================= */

  return (

    <main
      ref={universeRef}

      className="projects-page"
    >

      {isUniverseNear &&
        isPageVisible && (

          <ProjectsTechUniverse />

        )}


      {/* ===================================================
          HERO
      =================================================== */}

      <section className="projects-page-hero">

        <div className="projects-hero-grid" />


        <div
          className="
            projects-glow
            projects-glow-one
          "
        />


        <div
          className="
            projects-glow
            projects-glow-two
          "
        />


        <div
          className="projects-hero-orbit"

          aria-hidden="true"
        >

          <span className="projects-hero-orbit-node node-one" />

          <span className="projects-hero-orbit-node node-two" />

          <span className="projects-hero-orbit-node node-three" />

        </div>


        <motion.div
          className="projects-page-hero-inner"

          initial={{
            opacity: 0,
            y: 30,
          }}

          animate={{
            opacity: 1,
            y: 0,
          }}

          transition={{
            duration: 0.7,

            ease: [
              0.22,
              1,
              0.36,
              1,
            ],
          }}
        >

          <button
            type="button"

            onClick={
              handleBack
            }

            className="projects-back"
          >

            <HiArrowLeft />

            Portfolio

          </button>


          <div className="projects-eyebrow">

            <HiOutlineCommandLine />

            PROJECT ARCHIVE

          </div>


          <h1>

            Projects

            <span>
              {" "}
              & Experiments.
            </span>

          </h1>


          <p>

            A collection of products,
            experiments and applications
            where ideas became code.

          </p>


          <div className="projects-page-stats">

            <div>

              <strong>
                {projects.length}
              </strong>

              <span>
                Projects
              </span>

            </div>


            <div>

              <strong>
                {completedCount}
              </strong>

              <span>
                Completed
              </span>

            </div>


            <div>

              <strong>
                {buildingCount}
              </strong>

              <span>
                Building
              </span>

            </div>


            <div>

              <strong>
                {technologyCount}
              </strong>

              <span>
                Technologies
              </span>

            </div>

          </div>

        </motion.div>

      </section>


      {/* ===================================================
          CONTENT
      =================================================== */}

      <div className="projects-page-container">


        <div className="projects-section-heading">

          <div>

            <span>
              SELECTED WORK
            </span>

            <h2>
              Featured Project
            </h2>

          </div>


          <p>

            A closer look at one of the
            projects currently defining
            my development journey.

          </p>

        </div>


        <FeaturedProject
          project={
            featuredProject
          }
        />


        {/* =================================================
            PROJECT LIBRARY
        ================================================= */}

        <section className="projects-explore-section">

          <div className="projects-section-heading">

            <div>

              <span>
                PROJECT LIBRARY
              </span>

              <h2>
                Explore everything.
              </h2>

            </div>


            <p>

              From full-stack products to
              AI experiments, Java systems
              and smaller applications.

            </p>

          </div>


          <div className="projects-controls">

            <label className="projects-search">

              <HiMagnifyingGlass />


              <input
                type="search"

                placeholder="Search projects, technologies..."

                value={search}

                autoComplete="off"

                onChange={
                  (event) =>
                    setSearch(
                      event.target.value
                    )
                }
              />


              {search && (

                <button
                  type="button"

                  aria-label="Clear search"

                  onClick={
                    () =>
                      setSearch("")
                  }
                >

                  <HiXMark />

                </button>

              )}

            </label>


            <select
              value={status}

              aria-label="Filter by status"

              onChange={
                (event) =>
                  setStatus(
                    event.target.value
                  )
              }
            >

              <option value="All">
                All Status
              </option>

              <option value="Completed">
                Completed
              </option>

              <option value="In Development">
                In Development
              </option>

            </select>


            <select
              value={sort}

              aria-label="Sort projects"

              onChange={
                (event) =>
                  setSort(
                    event.target.value
                  )
              }
            >

              <option value="order">
                Default
              </option>

              <option value="newest">
                Newest
              </option>

              <option value="oldest">
                Oldest
              </option>

              <option value="featured">
                Featured
              </option>

            </select>

          </div>


          <div className="projects-category-scroll">

            <div className="projects-categories">

              {categories.map(
                (item) => (

                  <button
                    type="button"

                    key={item}

                    className={
                      category === item
                        ? "active"
                        : ""
                    }

                    onClick={
                      () =>
                        setCategory(
                          item
                        )
                    }
                  >

                    {item}

                  </button>

                )
              )}

            </div>

          </div>


          <div className="projects-results">

            <div>

              <HiOutlineSquares2X2 />

              <span>

                {
                  filteredProjects
                    .length
                }

                {" "}

                {
                  filteredProjects
                    .length === 1

                    ? "project"

                    : "projects"
                }

              </span>

            </div>


            {filtersActive && (

              <button
                type="button"

                onClick={
                  resetFilters
                }
              >

                Clear filters

                <HiXMark />

              </button>

            )}

          </div>


          {filteredProjects.length >
          0 ? (

            <motion.div
              layout="position"

              className="projects-page-grid"
            >

              <AnimatePresence
                mode="popLayout"

                initial={false}
              >

                {filteredProjects.map(
                  (
                    project,
                    index
                  ) => (

                    <ProjectCard
                      key={
                        project.id
                      }

                      project={
                        project
                      }

                      index={
                        index
                      }
                    />

                  )
                )}

              </AnimatePresence>

            </motion.div>

          ) : (

            <motion.div
              className="projects-empty"

              initial={{
                opacity: 0,
              }}

              animate={{
                opacity: 1,
              }}

              transition={{
                duration: 0.3,
              }}
            >

              <HiCodeBracket />


              <h3>
                No projects found.
              </h3>


              <p>

                Try another search,
                category or status.

              </p>


              <button
                type="button"

                onClick={
                  resetFilters
                }
              >

                Show all projects

              </button>

            </motion.div>

          )}

        </section>


        {/* =================================================
            ENDING
        ================================================= */}

        <motion.section
          className="projects-ending"

          initial={{
            opacity: 0,
            y: 25,
          }}

          whileInView={{
            opacity: 1,
            y: 0,
          }}

          viewport={{
            once: true,
            amount: 0.15,
            margin: "150px 0px",
          }}

          transition={{
            duration: 0.6,

            ease: [
              0.22,
              1,
              0.36,
              1,
            ],
          }}
        >

          <div className="projects-ending-icon">

            <HiOutlineRocketLaunch />

          </div>


          <div>

            <span>
              ALWAYS BUILDING
            </span>


            <h2>
              More ideas are becoming code.
            </h2>


            <p>

              Projects evolve,
              experiments fail,
              lessons stay — and
              something new is always
              being built.

            </p>

          </div>


          {githubLink&&<a
            href={githubLink}

            target="_blank"

            rel="noopener noreferrer"
          >

            <FaGithub />

            GitHub

            <HiArrowUpRight />

          </a>}

        </motion.section>

      </div>

    </main>

  );
}
export default function ProjectsRoute() {
  return <LazyMotion features={domMax}><ProjectsPage /></LazyMotion>;
}
