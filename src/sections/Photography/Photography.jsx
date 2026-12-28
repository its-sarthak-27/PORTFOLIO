import {photoImage,photoSet} from "../../utils/photoImages";
import {useContent} from "../../data/liveContent";
import {selectHomePhotos} from "../../utils/portfolioContent";
import {
  AnimatePresence,
  m as motion,
  useReducedMotion,
} from "framer-motion";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  HiArrowLongRight,
  HiChevronLeft,
  HiChevronRight,
  HiOutlineCamera,
  HiOutlineSparkles,
  HiXMark,
} from "react-icons/hi2";

import original_photographyData from "../../data/photography.json";

import "./photography.css";


/* =========================================================
   IMAGE MODULES
========================================================= */


/* =========================================================
   PHOTO CARD
========================================================= */

const PhotoCard = memo(function PhotoCard({
  item,
  index,
  image,
  onOpen,
  duplicate=false,
}) {
  if (!image) return null;

  return (
    <article
      className={`
        photography-card
        photography-card-${(index % 6) + 1}
      `}
      onClick={() => onOpen(item)}
      role="button" tabIndex={duplicate?-1:0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onOpen(item)}}}
    >
      <div className="photography-card-frame">

        <img
          src={image}
          srcSet={photoSet(item.image)} sizes="(max-width:600px) 65vw, 320px"
          alt={item.title}
          loading="lazy"
          decoding="async"
          draggable="false"
        />


        {/* EXPOSURE */}

        <div className="photography-exposure" />


        {/* FOCUS CORNERS */}

        <div className="photography-focus">
          <span className="focus-tl" />
          <span className="focus-tr" />
          <span className="focus-bl" />
          <span className="focus-br" />
        </div>


        {/* NUMBER */}

        <span className="photography-number">
          {item.number}
        </span>


        {/* CATEGORY */}

        <span className="photography-category">
          {item.category}
        </span>


        {/* DETAILS */}

        <div className="photography-card-info">

          <div>
            <span className="photography-card-location">
              {item.location}
            </span>

            <h3>
              {item.title}
            </h3>
          </div>


          {item.camera && (
            <div className="photography-camera-meta">

              <span>
                {item.camera.iso}
              </span>

              <span>
                {item.camera.aperture}
              </span>

              <span>
                {item.camera.shutter}
              </span>

            </div>
          )}

        </div>

      </div>
    </article>
  );
});


/* =========================================================
   INFINITE FILM STRIP
========================================================= */

function FilmStrip({
  items,
  direction = "left",
  isActive,
  onOpen,
  className = "",
}) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);

  const positionRef = useRef(0);
  const halfWidthRef = useRef(0);


  const pointerActiveRef = useRef(false);
  const horizontalDragRef = useRef(false);

  const startXRef = useRef(0);
  const startYRef = useRef(0);

  const lastXRef = useRef(0);

  const autoRef=useRef(null);
  const [paused,setPaused]=useState(false);
  const [hover,setHover]=useState(false);
  const [visible,setVisible]=useState(false);
  const [inView,setInView]=useState(false);
  useEffect(()=>{const io=new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.05});if(viewportRef.current)io.observe(viewportRef.current);return ()=>io.disconnect()},[]);
  const [focused,setFocused]=useState(false);
  const [dragging,setDragging]=useState(false);
  const [width,setWidth]=useState(0);
  useEffect(()=>{const update=()=>setVisible(!document.hidden);update();document.addEventListener("visibilitychange",update);return ()=>document.removeEventListener("visibilitychange",update)},[]);
  const stopAuto=useCallback(()=>{
    if(!autoRef.current)return;
    if(!trackRef.current){autoRef.current.cancel();autoRef.current=null;return;}
    const transform=getComputedStyle(trackRef.current).transform;
    if(transform!=="none")positionRef.current=new DOMMatrixReadOnly(transform).m41;
    autoRef.current.cancel();autoRef.current=null;
    trackRef.current.style.transform="translate3d("+positionRef.current+"px,0,0)";
  },[]);



  /* =======================================================
     MEASURE
  ======================================================= */

  const measure = useCallback(() => {
    if (!trackRef.current) return;

    const children=trackRef.current.children;
    halfWidthRef.current=children.length>1?children[Math.floor(children.length/2)].offsetLeft-children[0].offsetLeft:0;
    setWidth(halfWidthRef.current);
  }, []);


  /* =======================================================
     NORMALIZE
  ======================================================= */

  const normalize = useCallback(() => {
    const width = halfWidthRef.current;

    if (!width) return;

    while (positionRef.current <= -width) {
      positionRef.current += width;
    }

    while (positionRef.current > 0) {
      positionRef.current -= width;
    }
  }, []);


  /* =======================================================
     APPLY
  ======================================================= */

  const applyTransform = useCallback(() => {
    if (!trackRef.current) return;

    trackRef.current.style.transform =
      `translate3d(${positionRef.current}px, 0, 0)`;
  }, []);


  /* =======================================================
     INITIALIZE
  ======================================================= */

  useEffect(() => {
    const initialize = () => {
      measure();

      if (!halfWidthRef.current) return;

      positionRef.current =
        direction === "right"
          ? -halfWidthRef.current
          : 0;

      applyTransform();
    };


    const frame =
      requestAnimationFrame(initialize);


    let observer = null;

    if (
      typeof ResizeObserver !== "undefined" &&
      trackRef.current
    ) {
      observer = new ResizeObserver(() => {
        measure();
        normalize();
        applyTransform();
      });

      observer.observe(trackRef.current);
    }


    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [
    direction,
    measure,
    normalize,
    applyTransform,
  ]);


  /* =======================================================
     ANIMATION LOOP
  ======================================================= */

  // Loop uses a compositor animation and pauses outside the viewport.
  useEffect(()=>{
    if(!isActive||!visible||!inView||paused||hover||focused||dragging||!width||!trackRef.current)return;
    normalize();
    const duration=width/25*1000;
    const animation=trackRef.current.animate([{transform:"translate3d(0,0,0)"},{transform:"translate3d(-"+width+"px,0,0)"}],{duration,iterations:Infinity,direction:direction==="right"?"reverse":"normal",easing:"linear"});
    animation.currentTime=direction==="right"?duration*(1+positionRef.current/width):duration*(-positionRef.current/width);
    autoRef.current=animation;
    return stopAuto;
  },[isActive,visible,inView,paused,hover,focused,dragging,width,direction,normalize,stopAuto]);
  const stepFilm = (direction) => {
    stopAuto();
    positionRef.current += direction * Math.max(180,(viewportRef.current?.clientWidth||500)*0.65);
    normalize(); applyTransform();
  };

  /* =======================================================
     POINTER DOWN
  ======================================================= */

  const handlePointerDown = (event) => {
    if (
      event.button !== undefined &&
      event.button !== 0
    ) {
      return;
    }


    stopAuto();setDragging(true);
    pointerActiveRef.current = true;
    horizontalDragRef.current = false;

    startXRef.current = event.clientX;
    startYRef.current = event.clientY;

    lastXRef.current = event.clientX;
  };


  /* =======================================================
     POINTER MOVE
  ======================================================= */

  const handlePointerMove = (event) => {
    if (!pointerActiveRef.current) {
      return;
    }


    const totalX =
      event.clientX -
      startXRef.current;

    const totalY =
      event.clientY -
      startYRef.current;


    if (!horizontalDragRef.current) {

      const distance =
        Math.hypot(totalX, totalY);


      if (distance < 7) {
        return;
      }


      /*
       * Vertical gesture belongs to page.
       */

      if (
        Math.abs(totalY) >
        Math.abs(totalX)
      ) {
        pointerActiveRef.current = false;

        return;
      }


      horizontalDragRef.current = true;

      lastXRef.current =
        event.clientX;


      viewportRef.current
        ?.classList.add("is-dragging");


      try {
        viewportRef.current
          ?.setPointerCapture(
            event.pointerId
          );
      } catch {
        // ignored
      }

      return;
    }


    const delta =
      event.clientX -
      lastXRef.current;


    positionRef.current += delta;


    lastXRef.current =
      event.clientX;


    normalize();
    applyTransform();
  };


  /* =======================================================
     POINTER END
  ======================================================= */

  const handlePointerEnd = (event) => {


    try {
      if (
        viewportRef.current
          ?.hasPointerCapture?.(
            event.pointerId
          )
      ) {
        viewportRef.current
          .releasePointerCapture(
            event.pointerId
          );
      }
    } catch {
      // ignored
    }


    pointerActiveRef.current = false;
    horizontalDragRef.current = false;
    setDragging(false);


    viewportRef.current
      ?.classList.remove("is-dragging");
  };


  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      ref={viewportRef}
      className={`
        photography-film-viewport
        ${className}
      `}
      onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
      onFocusCapture={()=>setFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocused(false)}}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      tabIndex={0}
      aria-label="Photography film strip; use left and right arrow keys to browse"
      onKeyDown={(event)=>{if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();stepFilm(event.key==="ArrowLeft"?1:-1)}}}
    >

      <button className="film-pause" type="button" aria-pressed={paused} onPointerDown={e=>e.stopPropagation()} onClick={()=>setPaused(v=>!v)}>{paused?"Play":"Pause"}</button>
      {/* FILM HOLES TOP */}

      <div className="photography-film-holes photography-film-holes-top">
        {Array.from({ length: 32 }).map(
          (_, index) => (
            <span key={index} />
          )
        )}
      </div>


      <div
        ref={trackRef}
        className="photography-film-track"
      >

        {items.map((item, index) => {

          const image =
            photoImage(item.image,"small");

          return (
            <PhotoCard
              key={`${item.id}-${index}`}
              item={item}
              index={index}
              duplicate={index>=items.length/2}
              image={image}
              onOpen={onOpen}
            />
          );
        })}

      </div>


      {/* FILM HOLES BOTTOM */}

      <div className="photography-film-holes photography-film-holes-bottom">
        {Array.from({ length: 32 }).map(
          (_, index) => (
            <span key={index} />
          )
        )}
      </div>

    </div>
  );
}


/* =========================================================
   MAIN PHOTOGRAPHY
========================================================= */

export default function Photography() {
  const photographyData=useContent("photography",original_photographyData);
  const sectionRef = useRef(null);

  const reduceMotion =
    useReducedMotion();


  const [
    isActive,
    setIsActive,
  ] = useState(false);


  const [
    selected,
    setSelected,
  ] = useState(null);


  /* =======================================================
     FEATURED DATA
  ======================================================= */

  const featured = useMemo(
    () => selectHomePhotos(photographyData, item => Boolean(photoImage(item.image, "small"))),
    [photographyData]
  );


  /*
   * Duplicate exactly once.
   * Required for infinite track.
   */

  const topItems = useMemo(
    () => [
      ...featured,
      ...featured,
    ],
    [featured]
  );


  const bottomItems = useMemo(() => {
    const reverse =
      [...featured].reverse();

    return [
      ...reverse,
      ...reverse,
    ];
  }, [featured]);


  /* =======================================================
     SECTION OBSERVER
  ======================================================= */

  useEffect(() => {
    const section =
      sectionRef.current;

    if (!section) return;


    const observer =
      new IntersectionObserver(
        ([entry]) => {
          setIsActive(
            entry.isIntersecting
          );
        },
        {
          rootMargin:
            "0px",

          threshold: 0,
        }
      );


    observer.observe(section);


    return () => {
      observer.disconnect();
    };
  }, []);


  /* =======================================================
     SELECTED INDEX
  ======================================================= */

  const selectedIndex =
    selected
      ? featured.findIndex(
          (item) =>
            item.id === selected.id
        )
      : -1;


  /* =======================================================
     PREVIOUS
  ======================================================= */

  const previousPhoto =
    useCallback(() => {

      if (
        selectedIndex < 0 ||
        !featured.length
      ) {
        return;
      }


      const nextIndex =
        (
          selectedIndex -
          1 +
          featured.length
        ) %
        featured.length;


      setSelected(
        featured[nextIndex]
      );

    }, [
      selectedIndex,
      featured,
    ]);


  /* =======================================================
     NEXT
  ======================================================= */

  const nextPhoto =
    useCallback(() => {

      if (
        selectedIndex < 0 ||
        !featured.length
      ) {
        return;
      }


      const nextIndex =
        (
          selectedIndex + 1
        ) %
        featured.length;


      setSelected(
        featured[nextIndex]
      );

    }, [
      selectedIndex,
      featured,
    ]);


  /* =======================================================
     MODAL CONTROL
  ======================================================= */

  useEffect(() => {
    if (!selected) return;


    const previousOverflow =
      document.body.style.overflow;


    document.body.style.overflow =
      "hidden";


    const handleKey = (event) => {

      if (event.key === "Escape") {
        setSelected(null);
      }


      if (event.key === "ArrowLeft") {
        previousPhoto();
      }


      if (event.key === "ArrowRight") {
        nextPhoto();
      }
    };


    window.addEventListener(
      "keydown",
      handleKey
    );


    return () => {

      document.body.style.overflow =
        previousOverflow;


      window.removeEventListener(
        "keydown",
        handleKey
      );
    };

  }, [
    selected,
    previousPhoto,
    nextPhoto,
  ]);


  return (
    <section
      ref={sectionRef}
      id="photography"
      className={`
        photography-section
        ${
          isActive
            ? "photography-active"
            : "photography-inactive"
        }
      `}
    >

      {/* BACKGROUND */}

      <div className="photography-grid" />

      <div className="photography-vignette" />

      


      {/* EXPOSURE LIGHTS */}

      <div
        className="photography-ambient"
        aria-hidden="true"
      >

        <span className="photo-light photo-light-blue" />

        <span className="photo-light photo-light-amber" />

        <span className="photo-light photo-light-center" />

      </div>


      {/* TOP LINE */}

      <div className="photography-top-line" />


      {/* HEADER */}

      <div className="photography-container">

        <motion.header
          className="photography-header"
          initial={{
            opacity: 0,
            y: reduceMotion
              ? 0
              : 35,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.25,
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

          <div className="photography-header-left">

            <div className="photography-eyebrow">

              <HiOutlineCamera />

              <span>
                VISUAL STORIES
              </span>

              <span className="photography-eyebrow-line" />

              <span>
                06
              </span>

            </div>


            <h2>
              Photography
              <br />

              <span>
                through my lens.
              </span>
            </h2>


            <p>
              Moments I noticed,
              stories I captured and
              fragments of the world
              preserved through my lens.
            </p>

          </div>


          <div className="photography-header-right">

            <div className="photography-stat">

              <span className="photography-stat-value">
                {featured.length
                  .toString()
                  .padStart(2, "0")}
              </span>

              <span className="photography-stat-label">
                FEATURED
                <br />
                CAPTURES
              </span>

            </div>


            <div className="photography-stat-divider" />


            <div className="photography-stat">

              <HiOutlineSparkles />

              <span className="photography-stat-label">
                MOMENTS
                <br />
                PRESERVED
              </span>

            </div>

          </div>

        </motion.header>

      </div>


      {/* ===================================================
          FILM STAGE
      =================================================== */}

      {featured.length > 0 && (

        <motion.div
          className="photography-film-stage"
          initial={{
            opacity: 0,
            y: reduceMotion
              ? 0
              : 35,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.1,
          }}
          transition={{
            duration: 0.8,
            ease: [
              0.22,
              1,
              0.36,
              1,
            ],
          }}
        >

          {/* TOP LABEL */}

          <div className="photography-strip-label">

            <span>
              35MM / CONTACT SERIES
            </span>

            <span>
              DRAG TO EXPLORE
            </span>

          </div>


          {/* TOP ROW — LEFT */}

          <FilmStrip
            items={topItems}
            direction="left"
            isActive={
              isActive &&
              !reduceMotion && !selected
            }
            onOpen={setSelected}
            className="photography-strip-top"
          />


          {/* BETWEEN ROWS */}

          <div className="photography-film-divider">

            <span />

            <div>
              FRAME
              <i />
              STORIES
            </div>

            <span />

          </div>


          {/* BOTTOM ROW — RIGHT */}

          <FilmStrip
            items={bottomItems}
            direction="right"
            isActive={
              isActive &&
              !reduceMotion && !selected
            }
            onOpen={setSelected}
            className="photography-strip-bottom"
          />


          {/* BOTTOM META */}

          <div className="photography-strip-label photography-strip-label-bottom">

            <span>
              CAPTURE / OBSERVE / REMEMBER
            </span>

            <span>
              © {new Date().getFullYear()}
            </span>

          </div>

        </motion.div>

      )}


      {/* CTA */}

      <div className="photography-container">

        <motion.div
          className="photography-footer"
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
            amount: 0.5,
          }}
        >

          <span className="photography-footer-line" />


          <Link
            to="/photography"
            className="photography-view-button"
          >

            <span>
              Explore Photography Archive
            </span>

            <HiArrowLongRight />

          </Link>


          <span className="photography-footer-line" />

        </motion.div>

      </div>


      {/* ===================================================
          DARKROOM VIEWER
      =================================================== */}

      <AnimatePresence>

        {selected && (

          <motion.div
            className="photography-viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() =>
              setSelected(null)
            }
          >

            <div className="viewer-top">

              <span>
                DARKROOM / PREVIEW
              </span>


              <span>
                {String(
                  selectedIndex + 1
                ).padStart(2, "0")}
                {" / "}
                {String(
                  featured.length
                ).padStart(2, "0")}
              </span>

            </div>


            <button
              className="viewer-close"
              type="button"
              aria-label="Close preview"
              onClick={() =>
                setSelected(null)
              }
            >
              <HiXMark />
            </button>


            <button
              className="viewer-nav viewer-prev"
              type="button"
              aria-label="Previous photograph"
              onClick={(event) => {
                event.stopPropagation();
                previousPhoto();
              }}
            >
              <HiChevronLeft />
            </button>


            <motion.div
              key={selected.id}
              className="viewer-content"
              initial={{
                opacity: 0,
                scale: 0.96,
                y: 15,
              }}
              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}
              transition={{
                duration: 0.35,
              }}
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <div className="viewer-image-frame">

                <img
                  src={
                    photoImage(selected.image)
                  }
                  alt={selected.title}
                  decoding="async"
                  draggable="false"
                />

                <span className="viewer-focus viewer-focus-tl" />
                <span className="viewer-focus viewer-focus-tr" />
                <span className="viewer-focus viewer-focus-bl" />
                <span className="viewer-focus viewer-focus-br" />

              </div>


              <div className="viewer-info">

                <div>

                  <span className="viewer-category">
                    {selected.category}
                  </span>

                  <h3>
                    {selected.title}
                  </h3>

                  <p>
                    {selected.location}
                    {" · "}
                    {selected.year}
                  </p>

                </div>


                {selected.camera && (

                  <div className="viewer-camera">

                    <span>
                      {selected.camera.iso}
                    </span>

                    <span>
                      {selected.camera.aperture}
                    </span>

                    <span>
                      {selected.camera.shutter}
                    </span>

                  </div>

                )}

              </div>

            </motion.div>


            <button
              className="viewer-nav viewer-next"
              type="button"
              aria-label="Next photograph"
              onClick={(event) => {
                event.stopPropagation();
                nextPhoto();
              }}
            >
              <HiChevronRight />
            </button>

          </motion.div>

        )}

      </AnimatePresence>

    </section>
  );
}