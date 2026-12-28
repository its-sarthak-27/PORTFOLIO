import {useContent} from "../../data/liveContent";
import {resolveLeetCodeUsername} from "../../utils/portfolioContent";
import {resolveGitHubUsername} from "../../utils/cmsDisplay";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { m as motion } from "framer-motion";

import {
  FaGithub,
  FaCode,
  FaFire,
  FaJava,
} from "react-icons/fa";

import {
  SiLeetcode,
  SiJavascript,
  SiCplusplus,
} from "react-icons/si";

import {
  HiArrowUpRight,
  HiOutlineCodeBracket,
  HiOutlineCommandLine,
  HiOutlineCpuChip,
  HiOutlineRocketLaunch,
  HiOutlineServerStack,
  HiOutlineSignal,
} from "react-icons/hi2";

import { getGitHubData } from "../../services/githubService";
import { getGitHubContributions } from "../../services/githubContributionService";
import { getLeetCodeData } from "../../services/leetcodeService";

import "./codingActivity.css";

/* =========================================================
   CONFIG
========================================================= */

const DEFAULT_GITHUB = "its-sarthak-27";
const DEFAULT_LEETCODE = "Sarthak27_";

/* =========================================================
   LANGUAGE ICONS
========================================================= */

const languageIcons = {
  JavaScript: <SiJavascript />,
  "C++": <SiCplusplus />,
  Java: <FaJava />,
};

/* =========================================================
   CONTRIBUTION LEVELS
========================================================= */

const contributionLevels = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

/* =========================================================
   MONTHS
========================================================= */

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/* =========================================================
   MOTION
========================================================= */

const reveal = {
  hidden: {
    opacity: 0,
    y: 34,
    scale: 0.985,
  },

  visible: (index = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,

    transition: {
      duration: 0.68,
      delay: index * 0.07,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const fade = {
  hidden: {
    opacity: 0,
    y: 22,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

/* =========================================================
   HELPERS
========================================================= */

function buildContributionWeeks(days = []) {
  const weeks = [];

  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return weeks;
}

function getMonthLabels(weeks = []) {
  let previousMonth = null;

  return weeks.map((week) => {
    if (!week?.length) return "";

    const date = new Date(
      `${week[0].date}T00:00:00`
    );

    const month = date.getMonth();

    if (month === previousMonth) {
      return "";
    }

    previousMonth = month;

    return MONTH_NAMES[month];
  });
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function CodingActivity() {
 const profiles=useContent("activity",null);
 const GITHUB_USERNAME=resolveGitHubUsername(profiles?.find(x=>x.title?.trim().toLowerCase()==="github"),DEFAULT_GITHUB);
 const LEETCODE_USERNAME=resolveLeetCodeUsername(profiles?.find(x=>x.title?.trim().toLowerCase()==="leetcode"), DEFAULT_LEETCODE);
  const sectionRef = useRef(null);

  /* =======================================================
     VIEWPORT CONTROL
  ======================================================= */

  const [isNearViewport, setIsNearViewport] =
    useState(false);

  const [isVisible, setIsVisible] =
    useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const preloadObserver =
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsNearViewport(true);
            preloadObserver.disconnect();
          }
        },
        {
          rootMargin: "650px 0px",
          threshold: 0,
        }
      );

    const visibilityObserver =
      new IntersectionObserver(
        ([entry]) => {
          setIsVisible(entry.isIntersecting);
        },
        {
          rootMargin: "150px 0px",
          threshold: 0,
        }
      );

    preloadObserver.observe(section);
    visibilityObserver.observe(section);

    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  /* =======================================================
     GITHUB
  ======================================================= */

  const [github, setGithub] =
    useState(null);

  const [githubLoading, setGithubLoading] =
    useState(true);

  const [githubError, setGithubError] =
    useState(false);

  /* =======================================================
     CONTRIBUTIONS
  ======================================================= */

  const [contributions, setContributions] =
    useState(null);

  const [
    contributionsLoading,
    setContributionsLoading,
  ] = useState(true);

  const [
    contributionsError,
    setContributionsError,
  ] = useState(false);

  /* =======================================================
     LEETCODE
  ======================================================= */

  const [leetcode, setLeetcode] =
    useState(null);

  const [
    leetcodeLoading,
    setLeetcodeLoading,
  ] = useState(true);

  const [
    leetcodeError,
    setLeetcodeError,
  ] = useState(false);

  /* =======================================================
     LOAD GITHUB
  ======================================================= */

  useEffect(() => {
    if (!isNearViewport) return;

    let cancelled = false;

    async function loadGitHub() {
      try {
        setGithubLoading(true);
        setGithubError(false);
        setGithub(null);

        const data = await getGitHubData(
          GITHUB_USERNAME
        );

        if (!cancelled) {
          setGithub(data);
        }
      } catch (error) {
        console.error(
          "GitHub fetch failed:",
          error
        );

        if (!cancelled) {
          setGithubError(true);
        }
      } finally {
        if (!cancelled) {
          setGithubLoading(false);
        }
      }
    }

    loadGitHub();

    return () => {
      cancelled = true;
    };
  }, [isNearViewport,GITHUB_USERNAME]);

  /* =======================================================
     LOAD CONTRIBUTIONS
  ======================================================= */

  useEffect(() => {
    if (!isNearViewport) return;

    let cancelled = false;

    async function loadContributions() {
      try {
        setContributionsLoading(true);
        setContributionsError(false);

        const data =
          await getGitHubContributions(
            GITHUB_USERNAME
          );

        if (!cancelled) {
          setContributions(data);
        }
      } catch (error) {
        console.error(
          "GitHub contributions failed:",
          error
        );

        if (!cancelled) {
          setContributionsError(true);
        }
      } finally {
        if (!cancelled) {
          setContributionsLoading(false);
        }
      }
    }

    loadContributions();

    return () => {
      cancelled = true;
    };
  }, [isNearViewport,GITHUB_USERNAME]);

  /* =======================================================
     LOAD LEETCODE
  ======================================================= */

  useEffect(() => {
    if (!isNearViewport) return;

    let cancelled = false;

    async function loadLeetCode() {
      try {
        setLeetcodeLoading(true);
        setLeetcodeError(false);
        setLeetcode(null);

        const data =
          await getLeetCodeData(
            LEETCODE_USERNAME
          );

        if (!cancelled) {
          setLeetcode(data);
        }
      } catch (error) {
        console.error(
          "LeetCode fetch failed:",
          error
        );

        if (!cancelled) {
          setLeetcodeError(true);
        }
      } finally {
        if (!cancelled) {
          setLeetcodeLoading(false);
        }
      }
    }

    loadLeetCode();

    return () => {
      cancelled = true;
    };
  }, [isNearViewport,LEETCODE_USERNAME]);

  /* =======================================================
     DERIVED DATA
  ======================================================= */

  const languages =
    github?.languages || [];

  const contributionDays =
    contributions?.days || [];

  const contributionWeeks = useMemo(
    () =>
      buildContributionWeeks(
        contributionDays
      ),
    [contributionDays]
  );

  const monthLabels = useMemo(
    () =>
      getMonthLabels(
        contributionWeeks
      ),
    [contributionWeeks]
  );

  const totalContributions =
    contributions?.totalContributions ?? 0;

  const repositoryCount =
    github?.stats?.repositories ?? 0;

  const solvedTotal =
    leetcode?.solved?.total ?? 0;

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <section
      ref={sectionRef}
      id="coding"
      className={`coding-section ${
        isVisible
          ? "coding-section-active"
          : "coding-section-inactive"
      }`}
    >
      {/* ===================================================
          BACKGROUND
      ==================================================== */}

      <div className="coding-blueprint-grid" />

      

      

      <div className="coding-background-code">
        &lt;/&gt;
      </div>

      <div className="coding-circuit coding-circuit-one">
        <span />
        <span />
        <span />
      </div>

      <div className="coding-circuit coding-circuit-two">
        <span />
        <span />
        <span />
      </div>

      <div className="coding-coordinate coding-coordinate-one">
        SYS://DEV.ACTIVITY
      </div>

      <div className="coding-coordinate coding-coordinate-two">
        NODE_27 // ONLINE
      </div>

      <div className="coding-coordinate coding-coordinate-three">
        BUILD.SOLVE.SHIP
      </div>

      <div className="coding-ambient coding-ambient-one" />
      <div className="coding-ambient coding-ambient-two" />

      {/* ===================================================
          CONTENT
      ==================================================== */}

      <div className="coding-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <motion.header
          className="coding-heading"
          variants={fade}
          initial="hidden"
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.3,
          }}
        >
          <div className="coding-label-row">
            <div className="coding-label-left">
              <span className="coding-status-dot" />

              <span>
                CODING ACTIVITY
              </span>
            </div>

            <div className="coding-header-id">
              SYSTEM // 01
            </div>
          </div>

          <div className="coding-heading-main">
            <div>
              <span className="coding-heading-kicker">
                DEVELOPER COMMAND CENTER
              </span>

              <h2>
                Code. Solve. Build.
                <span>
                  {" "}Ship. Repeat_
                </span>
              </h2>
            </div>

            <p>
              Live engineering activity,
              problem-solving progress and the
              technologies powering everything
              I build.
            </p>
          </div>

        </motion.header>

        {/* =================================================
            COMMAND CENTER
        ================================================= */}

        <div className="coding-command-grid">

          {/* =================================================
              GITHUB CORE
          ================================================= */}

          <motion.article
            className="coding-panel coding-github-core"
            custom={0}
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.12,
            }}
          >
            <PanelCorners />

            <div className="coding-panel-scan" />

            <PanelHeader
              eyebrow="GITHUB // DEVELOPER CORE"
              title="Development Activity"
              icon={<FaGithub />}
              action={
                <a
                  href={
                    github?.profile?.profileUrl ||
                    `https://github.com/${GITHUB_USERNAME}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="coding-icon-button"
                  aria-label="Open GitHub profile"
                >
                  <HiArrowUpRight />
                </a>
              }
            />

            {/* PROFILE */}

            <div className="github-command-profile">
              <div className="github-command-avatar">
                {github?.profile?.avatar ? (
                  <img
                    src={
                      github.profile.avatar
                    }
                    alt="GitHub profile"
                  />
                ) : (
                  <FaGithub />
                )}

                <span />
              </div>

              <div className="github-command-user">
                <span>
                  DEVELOPER IDENTITY
                </span>

                <strong>
                  @
                  {github?.profile?.username ||
                    GITHUB_USERNAME}
                </strong>
              </div>

              <div className="github-command-live">
                <i />
                LIVE CONNECTION
              </div>
            </div>

            {/* STATS */}

            <div className="github-command-stats">
              <CommandStat
                number={
                  githubLoading
                    ? "..."
                    : githubError
                    ? "--"
                    : repositoryCount
                }
                label="REPOSITORIES"
                index="01"
              />

              <CommandStat
                number={
                  githubLoading
                    ? "..."
                    : githubError
                    ? "--"
                    : github?.stats?.stars ?? 0
                }
                label="STARS"
                index="02"
              />

              <CommandStat
                number={
                  githubLoading
                    ? "..."
                    : githubError
                    ? "--"
                    : github?.stats?.followers ?? 0
                }
                label="FOLLOWERS"
                index="03"
              />
            </div>

            {/* CONTRIBUTION MATRIX */}

            <div className="github-matrix">
              <div className="github-matrix-header">
                <div>
                  <span>
                    CONTRIBUTION MATRIX
                  </span>

                  <strong>
                    DEVELOPMENT FREQUENCY
                  </strong>
                </div>

                <div className="github-matrix-total">
                  <FaFire />

                  {contributionsLoading
                    ? "SYNCING..."
                    : contributionsError
                    ? "UNAVAILABLE"
                    : `${totalContributions} CONTRIBUTIONS`}
                </div>
              </div>

              {contributionsLoading && (
                <LoadingMessage>
                  Synchronizing contribution
                  matrix...
                </LoadingMessage>
              )}

              {!contributionsLoading &&
                contributionsError && (
                  <ErrorMessage>
                    Contribution stream unavailable.
                  </ErrorMessage>
                )}

              {!contributionsLoading &&
                !contributionsError &&
                contributionDays.length > 0 && (
                  <ContributionCalendar
                    contributionDays={
                      contributionDays
                    }
                    contributionWeeks={
                      contributionWeeks
                    }
                    monthLabels={
                      monthLabels
                    }
                  />
                )}

              {!contributionsLoading &&
                !contributionsError &&
                contributionDays.length === 0 && (
                  <ErrorMessage>
                    No contribution data found.
                  </ErrorMessage>
                )}
            </div>

            {/* MINI TERMINAL */}

            <div className="github-core-terminal">
              <div className="github-terminal-controls">
                <i />
                <i />
                <i />
              </div>

              <div className="github-terminal-line">
                <span>
                  $
                </span>

                <p>
                  git log --developer
                </p>

                <strong>
                  activity_stream_active_
                </strong>
              </div>
            </div>
          </motion.article>

          {/* =================================================
              LANGUAGE MATRIX
          ================================================= */}

          <motion.article
            className="coding-panel coding-language-panel"
            custom={3}
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.18,
            }}
          >
            <PanelCorners />

            <PanelHeader
              eyebrow="DEVELOPMENT // STACK"
              title="Language Matrix"
              icon={
                <HiOutlineCodeBracket />
              }
              action={
                <HiOutlineCpuChip className="language-watermark-icon" />
              }
            />

            {githubLoading && (
              <LoadingMessage>
                Analyzing repositories...
              </LoadingMessage>
            )}

            {!githubLoading &&
              githubError && (
                <ErrorMessage>
                  Language matrix unavailable.
                </ErrorMessage>
              )}

            {!githubLoading &&
              !githubError &&
              languages.length > 0 && (
                <div className="language-matrix-list">
                  {languages
                    .slice(0, 5)
                    .map(
                      (
                        language,
                        index
                      ) => {
                        const percentage =
                          Number(
                            language.percentage
                          ) || 0;

                        return (
                          <div
                            className="language-matrix-row"
                            key={
                              language.name
                            }
                          >
                            <span className="language-index">
                              {String(
                                index + 1
                              ).padStart(
                                2,
                                "0"
                              )}
                            </span>

                            <div className="language-main">
                              <div className="language-name-row">
                                <div>
                                  <span className="language-matrix-icon">
                                    {languageIcons[
                                      language
                                        .name
                                    ] || (
                                      <FaCode />
                                    )}
                                  </span>

                                  <strong>
                                    {
                                      language.name
                                    }
                                  </strong>
                                </div>

                                <span>
                                  {percentage.toFixed(
                                    1
                                  )}
                                  %
                                </span>
                              </div>

                              <div className="language-matrix-track">
                                <motion.span
                                  initial={{
                                    width: "0%",
                                  }}
                                  whileInView={{
                                    width: `${Math.min(
                                      percentage,
                                      100
                                    )}%`,
                                  }}
                                  viewport={{
                                    once: true,
                                    amount: 0.4,
                                  }}
                                  transition={{
                                    duration: 1.05,
                                    delay:
                                      index *
                                      0.08,
                                    ease: [
                                      0.22,
                                      1,
                                      0.36,
                                      1,
                                    ],
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      }
                    )}
                </div>
              )}

            {!githubLoading &&
              !githubError &&
              languages.length === 0 && (
                <ErrorMessage>
                  No language data available.
                </ErrorMessage>
              )}

            <div className="language-footer">
              <FaCode />

              <span>
                Repository language distribution
                calculated from public projects.
              </span>
            </div>
          </motion.article>

          {/* =================================================
              LEETCODE
          ================================================= */}

          <motion.article
            className="coding-panel coding-leetcode-panel"
            custom={2}
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.18,
            }}
          >
            <PanelCorners />

            <PanelHeader
              eyebrow="LEETCODE // DSA"
              title="Problem Solving"
              icon={<SiLeetcode />}
              accent="leetcode"
            />

            <div className="leetcode-command-content">
              <div className="leetcode-command-ring">
                <div className="leetcode-ring-radar" />

                <svg
                  viewBox="0 0 150 150"
                  aria-hidden="true"
                >
                  <circle
                    className="leetcode-command-ring-bg"
                    cx="75"
                    cy="75"
                    r="61"
                  />

                  <motion.circle
                    className="leetcode-command-ring-progress"
                    cx="75"
                    cy="75"
                    r="61"
                    pathLength="100"
                    strokeDasharray="100"
                    initial={{
                      strokeDashoffset: 100,
                    }}
                    whileInView={{
                      strokeDashoffset:
                        leetcodeLoading ||
                        leetcodeError
                          ? 100
                          : Math.max(
                              10,
                              100 -
                                Math.min(
                                  solvedTotal,
                                  100
                                )
                            ),
                    }}
                    viewport={{
                      once: true,
                      amount: 0.4,
                    }}
                    transition={{
                      duration: 1.2,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </svg>

                <div className="leetcode-command-center">
                  <span>
                    TOTAL
                  </span>

                  <strong>
                    {leetcodeLoading
                      ? "..."
                      : leetcodeError
                      ? "--"
                      : solvedTotal}
                  </strong>

                  <small>
                    SOLVED
                  </small>
                </div>
              </div>

              <div className="leetcode-command-levels">
                <ProblemLevel
                  number="01"
                  type="easy"
                  label="EASY"
                  value={
                    leetcodeLoading
                      ? "..."
                      : leetcodeError
                      ? "--"
                      : leetcode?.solved
                          ?.easy ?? 0
                  }
                />

                <ProblemLevel
                  number="02"
                  type="medium"
                  label="MEDIUM"
                  value={
                    leetcodeLoading
                      ? "..."
                      : leetcodeError
                      ? "--"
                      : leetcode?.solved
                          ?.medium ?? 0
                  }
                />

                <ProblemLevel
                  number="03"
                  type="hard"
                  label="HARD"
                  value={
                    leetcodeLoading
                      ? "..."
                      : leetcodeError
                      ? "--"
                      : leetcode?.solved
                          ?.hard ?? 0
                  }
                />
              </div>
            </div>

            <a
              href={
                `https://leetcode.com/u/${encodeURIComponent(LEETCODE_USERNAME)}/`
              }
              target="_blank"
              rel="noreferrer"
              className="leetcode-command-link"
            >
              <div>
                <SiLeetcode />

                <span>
                  @
                  {LEETCODE_USERNAME}
                </span>
              </div>

              <div>
                OPEN PROFILE
                <HiArrowUpRight />
              </div>
            </a>
          </motion.article>

          {/* =================================================
              LANGUAGE MATRIX
          ================================================= */}

          

          {/* =================================================
              ACTIVITY TRANSMISSION
          ================================================= */}

          
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   PANEL HEADER
========================================================= */

function PanelHeader({
  eyebrow,
  title,
  icon,
  action,
  accent = "",
}) {
  return (
    <div
      className={`coding-panel-header ${
        accent
          ? `coding-panel-header-${accent}`
          : ""
      }`}
    >
      <div className="coding-panel-title">
        <div className="coding-panel-icon">
          {icon}
        </div>

        <div>
          <span>
            {eyebrow}
          </span>

          <h3>
            {title}
          </h3>
        </div>
      </div>

      {action && (
        <div className="coding-panel-action">
          {action}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   CORNERS
========================================================= */

function PanelCorners() {
  return (
    <>
      <span className="panel-corner panel-corner-tl" />
      <span className="panel-corner panel-corner-tr" />
      <span className="panel-corner panel-corner-bl" />
      <span className="panel-corner panel-corner-br" />
    </>
  );
}

/* =========================================================
   COMMAND STAT
========================================================= */

function CommandStat({
  number,
  label,
  index,
}) {
  return (
    <div className="github-command-stat">
      <span>
        {index}
      </span>

      <strong>
        {number}
      </strong>

      <small>
        {label}
      </small>
    </div>
  );
}

/* =========================================================
   SYSTEM CONNECTION
========================================================= */


/* =========================================================
   SYSTEM INFO
========================================================= */


/* =========================================================
   PROBLEM LEVEL
========================================================= */

function ProblemLevel({
  number,
  type,
  label,
  value,
}) {
  return (
    <div
      className={`problem-level problem-level-${type}`}
    >
      <span className="problem-level-number">
        {number}
      </span>

      <div className="problem-level-main">
        <div>
          <span
            className={`problem-dot problem-dot-${type}`}
          />

          <strong>
            {label}
          </strong>
        </div>

        <span>
          {value}
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   TRANSMISSION STATUS
========================================================= */


/* =========================================================
   LOADING
========================================================= */

function LoadingMessage({
  children,
}) {
  return (
    <div className="coding-loading-message">
      <span className="coding-loader" />

      {children}
    </div>
  );
}

/* =========================================================
   ERROR
========================================================= */

function ErrorMessage({
  children,
}) {
  return (
    <div className="coding-error-message">
      {children}
    </div>
  );
}

/* =========================================================
   CONTRIBUTION CALENDAR
========================================================= */

function ContributionCalendar({
  contributionDays,
  contributionWeeks,
  monthLabels,
}) {
  return (
    <div className="github-calendar-scroll">
      <div className="github-calendar">
        <div className="github-calendar-months">
          <div className="github-calendar-label-space" />

          <div
            className="github-month-grid"
            style={{
              gridTemplateColumns:
                `repeat(${contributionWeeks.length}, minmax(0, 1fr))`,
            }}
          >
            {monthLabels.map(
              (label, index) => (
                <span
                  className="github-month-label"
                  key={`month-${index}`}
                >
                  {label}
                </span>
              )
            )}
          </div>
        </div>

        <div className="github-calendar-body">
          <div className="github-weekdays">
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
            <span />
          </div>

          <div
            className="github-weeks"
            style={{
              gridTemplateColumns:
                `repeat(${contributionWeeks.length}, minmax(0, 1fr))`,
            }}
          >
            {contributionWeeks.map(
              (week, weekIndex) => (
                <div
                  className="github-week"
                  key={`week-${weekIndex}`}
                >
                  {week.map(
                    (
                      day,
                      dayIndex
                    ) => {
                      const level =
                        contributionLevels[
                          day.level
                        ] ?? 0;

                      return (
                        <div
                          key={
                            day.date
                          }
                          className={`github-day contribution-level-${level}`}
                          style={{
                            animationDelay:
                              `${
                                (
                                  weekIndex *
                                    7 +
                                  dayIndex
                                ) *
                                0.003
                              }s`,
                          }}
                        >
                          <div className="github-day-tooltip">
                            <strong>
                              {day.count}{" "}
                              {day.count === 1
                                ? "contribution"
                                : "contributions"}
                            </strong>

                            <span>
                              {new Date(
                                `${day.date}T00:00:00`
                              ).toLocaleDateString(
                                "en-US",
                                {
                                  month:
                                    "short",
                                  day:
                                    "numeric",
                                  year:
                                    "numeric",
                                }
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              )
            )}
          </div>
        </div>

        <div className="github-calendar-footer">
          <span className="github-calendar-year">
            {contributionDays.length >
            0
              ? `${new Date(
                  `${contributionDays[0].date}T00:00:00`
                ).getFullYear()} – ${new Date(
                  `${
                    contributionDays[
                      contributionDays.length -
                        1
                    ].date
                  }T00:00:00`
                ).getFullYear()}`
              : ""}
          </span>

          <ContributionLegend />
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   CONTRIBUTION LEGEND
========================================================= */

function ContributionLegend() {
  return (
    <div className="github-contribution-legend">
      <span>
        LESS
      </span>

      <i className="contribution-level-0" />
      <i className="contribution-level-1" />
      <i className="contribution-level-2" />
      <i className="contribution-level-3" />
      <i className="contribution-level-4" />

      <span>
        MORE
      </span>
    </div>
  );
}