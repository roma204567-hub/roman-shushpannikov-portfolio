import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const RESUME_URL = "/Roman_Shushpannikov_AI_Creator_CV.pdf";
const RESUME_NAME = "Шушпанников_Роман_резюме.pdf";

function CustomCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cursor = cursorRef.current;
    const root = document.documentElement;
    if (!pointerQuery.matches || !cursor) return undefined;

    let frame = 0;
    let hasPosition = false;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    const moveCursor = () => {
      frame = 0;
      if (!hasPosition) {
        x = targetX;
        y = targetY;
        hasPosition = true;
      } else {
        const follow = reduceMotionQuery.matches ? 1 : 0.32;
        x += (targetX - x) * follow;
        y += (targetY - y) * follow;
      }

      cursor.style.transform =
        `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

      if (Math.hypot(targetX - x, targetY - y) > 0.35) {
        frame = window.requestAnimationFrame(moveCursor);
      }
    };

    const scheduleMove = () => {
      if (!frame) frame = window.requestAnimationFrame(moveCursor);
    };
    const handlePointerMove = (event) => {
      if (event.pointerType !== "mouse") return;

      targetX = event.clientX;
      targetY = event.clientY;
      root.classList.add("has-custom-cursor");

      const target = event.target instanceof Element ? event.target : null;
      cursor.classList.toggle(
        "is-interactive",
        Boolean(target?.closest('a, button, [role="button"], [role="tab"], [role="link"]')),
      );
      cursor.classList.toggle(
        "is-text",
        Boolean(target?.closest('input:not([type="range"]), textarea, [contenteditable="true"]')),
      );
      scheduleMove();
    };
    const clearPointerState = () => {
      root.classList.remove("has-custom-cursor");
      cursor.classList.remove("is-interactive", "is-text", "is-pressed");
    };
    const handlePointerOut = (event) => {
      if (!event.relatedTarget) clearPointerState();
    };
    const handlePointerDown = (event) => {
      if (event.pointerType === "mouse") cursor.classList.add("is-pressed");
    };
    const handlePointerUp = () => cursor.classList.remove("is-pressed");
    const handleBlur = () => clearPointerState();

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("pointerout", handlePointerOut);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("pointerout", handlePointerOut);
      if (frame) window.cancelAnimationFrame(frame);
      root.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <span ref={cursorRef} className="custom-cursor" aria-hidden="true">
      <span className="custom-cursor__ring" />
      <span className="custom-cursor__dot" />
    </span>
  );
}

function DownloadIcon() {
  return (
    <svg
      className="download-icon"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4v11" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

const skillGroups = [
  {
    title: "AI-видео",
    tools: ["Kling", "Higgsfield", "Minimax", "Veo", "Runway", "Sora"],
    suffix: "и другие",
  },
  {
    title: "AI-изображения",
    tools: ["ChatGPT", "Nano Banana", "Midjourney"],
  },
  {
    title: "LLM",
    tools: ["ChatGPT", "Claude", "Gemini"],
    suffix: "и другие",
  },
  { title: "Монтаж", tools: ["CapCut"] },
  {
    title: "Технические инструменты",
    tools: ["Python", "aiogram", "FFmpeg", "Groq API", "Gemini API"],
  },
  { title: "Веб", tools: ["Craftum"] },
];

function SkillsIsland({
  isOpen,
  setIsOpen,
  onOpen,
  suppressPointerEnterRef,
}) {
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const skipFocusOpenRef = useRef(false);

  const canHover = () =>
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const openPanel = () => {
    onOpen();
    setIsOpen(true);
  };
  const openOnPointerEnter = (event) => {
    if (!canHover()) return;
    const pointerPosition = suppressPointerEnterRef.current;
    if (pointerPosition) {
      suppressPointerEnterRef.current = null;
      if (
        Math.abs(event.clientX - pointerPosition.x) <= 2 &&
        Math.abs(event.clientY - pointerPosition.y) <= 2
      ) {
        return;
      }
    }
    openPanel();
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        if (document.activeElement !== triggerRef.current) {
          skipFocusOpenRef.current = true;
          triggerRef.current?.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        className="skl-trigger"
        type="button"
        aria-expanded={isOpen}
        aria-controls="skills-panel"
        onPointerEnter={openOnPointerEnter}
        onFocus={(event) => {
          if (skipFocusOpenRef.current) {
            skipFocusOpenRef.current = false;
            return;
          }
          if (event.target.matches(":focus-visible")) openPanel();
        }}
        onBlur={(event) => {
          const pointerWithinPanel = panelRef.current?.matches(":hover");
          if (
            !panelRef.current?.contains(event.relatedTarget) &&
            !pointerWithinPanel
          ) {
            setIsOpen(false);
          }
        }}
        onClick={(event) => {
          if (canHover() && event.detail !== 0) {
            openPanel();
            return;
          }
          if (isOpen) setIsOpen(false);
          else openPanel();
        }}
      >
        Навыки
      </button>
      <div
        ref={panelRef}
        id="skills-panel"
        className="skl-panel"
        role="region"
        aria-label="Навыки"
        aria-hidden={!isOpen}
      >
        <div className="skl-content">
          {skillGroups.map(({ title, tools, suffix }) => (
            <section className="skl-section" key={title}>
              <h2 className="skl-title">{title}</h2>
              <div
                className="skl-chips"
                aria-label={`${tools.join(", ")}${suffix ? ` ${suffix}` : ""}`}
              >
                {tools.map((tool) => (
                  <span className="skl-chip" key={tool}>
                    {tool}
                  </span>
                ))}
                {suffix && <span className="skl-suffix">{suffix}</span>}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4h4v4M16 4l-7 7" />
      <path d="M14 11v5H4V6h5" />
    </svg>
  );
}

function SocialPagesIsland({ isOpen, setIsOpen, onOpen }) {
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const closeTimerRef = useRef(null);
  const canHover = () =>
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cancelClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };
  const scheduleClose = () => {
    if (!canHover()) return;
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      setIsOpen(false);
      closeTimerRef.current = null;
    }, 140);
  };
  const openPanel = () => {
    onOpen();
    setIsOpen(true);
  };

  useEffect(
    () => () => {
      cancelClose();
    },
    [],
  );

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setIsOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        className="social-trigger"
        type="button"
        aria-label="Личные страницы"
        aria-expanded={isOpen}
        aria-controls="social-pages-panel"
        onPointerEnter={() => {
          cancelClose();
          if (canHover()) openPanel();
        }}
        onPointerLeave={scheduleClose}
        onBlur={(event) => {
          if (!panelRef.current?.contains(event.relatedTarget)) {
            cancelClose();
            setIsOpen(false);
          }
        }}
        onClick={(event) => {
          if (canHover() && event.detail !== 0) {
            openPanel();
            return;
          }
          if (isOpen) setIsOpen(false);
          else openPanel();
        }}
      >
        <svg
          className="social-trigger__icon"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="4" cy="5" r="1" />
          <circle cx="4" cy="10" r="1" />
          <circle cx="4" cy="15" r="1" />
          <path d="M8 5h8M8 10h8M8 15h8" />
        </svg>
        <span className="social-trigger__label">Соцсети</span>
        <svg
          className="social-trigger__chevron"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="m4 6 4 4 4-4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.6"
          />
        </svg>
      </button>
      <nav
        ref={panelRef}
        id="social-pages-panel"
        className="social-panel"
        aria-label="Личные страницы"
        aria-hidden={!isOpen}
        inert={!isOpen}
        onPointerEnter={cancelClose}
        onPointerLeave={scheduleClose}
      >
        <a
          className="social-link"
          href="https://t.me/roma_shusha"
          target="_blank"
          rel="noopener noreferrer"
        >
          Telegram <ExternalLinkIcon />
        </a>
        <a
          className="social-link"
          href="https://vk.ru/roma_shusha"
          target="_blank"
          rel="noopener noreferrer"
        >
          ВКонтакте <ExternalLinkIcon />
        </a>
        <a
          className="social-link"
          href="https://max.ru/u/f9LHodD0cOKalVTnLoKjYPe86oVLtvx_xQ64V6ZE4rwa-bBh9uKrl9GtHtM"
          target="_blank"
          rel="noopener noreferrer"
        >
          MAX <ExternalLinkIcon />
        </a>
      </nav>
    </>
  );
}

const withVideoMeta = (list) =>
  list.map((video, index) => ({
    ...video,
    title: `Ролик ${String(index + 1).padStart(2, "0")}`,
    src: `/video/${video.id}.mp4`,
    poster: `/images/${video.id}.webp`,
  }));

const commissionVideos = withVideoMeta([
  { id: "commission-01", duration: "15 сек." },
  { id: "commission-02", duration: "15 сек." },
  { id: "commission-03", duration: "9 сек." },
  { id: "commission-04", duration: "12 сек." },
  { id: "commission-05", duration: "15 сек." },
  { id: "commission-06", duration: "43 сек." },
]);
const videos = commissionVideos;

const freelanceVideoCollection = withVideoMeta([
  { id: "freelance-01", duration: "33 сек." },
  { id: "freelance-02", duration: "26 сек." },
  { id: "freelance-03", duration: "28 сек." },
  { id: "freelance-04", duration: "10 сек." },
  { id: "freelance-05", duration: "15 сек." },
]);

const freelanceAiSourceVideos = withVideoMeta([
  { id: "freelance-ai-01", duration: "10 сек." },
  { id: "freelance-ai-02", duration: "15 сек." },
]);
const freelanceAiVideos = [
  ...freelanceAiSourceVideos,
  ...freelanceVideoCollection.filter(({ id }) =>
    ["freelance-04", "freelance-05"].includes(id),
  ),
];
const freelanceVideos = freelanceVideoCollection.filter(
  ({ id }) => !["freelance-04", "freelance-05"].includes(id),
);

const reusImages = Array.from({ length: 9 }, (_, index) => ({
  src: `/images/reus-0${index + 1}.jpg`,
  alt: `Слайд ${index + 1} карусели для Reus`,
}));

const commissionImages = [
  {
    src: "/images/commission-design-01.webp",
    alt: "Визуал кампании «Твой первый голос»",
  },
  {
    src: "/images/commission-design-02.webp",
    alt: "Приглашение на выборы с маскотом кампании",
  },
];

const thermaAfterImage = {
  src: "/images/therma.jpg",
  alt: "Обновлённый макет расписания работы терм Наутико",
};

const thermaImages = [thermaAfterImage];

const thermaBeforeAfter = {
  before: {
    src: "/images/therma-before.webp",
    alt: "Исходный макет «Режим работы» для терм Наутико",
  },
  after: thermaAfterImage,
};

const alieKateraWebsite = {
  name: "Сайт «Алые катера»",
  url: "https://aliekatera.ru/",
  budget: "5 000 ₽",
  description:
    "Сайт для сервиса проката катеров в Пскове на Craftum: адаптация готового шаблона, доработка отдельных секций в Zero Block, подключение домена и настройка в Вебмастере.",
};

const projects = [
  {
    id: "reus",
    tabName: "Reus Commerce",
    name: "Reus Commerce",
    category: "Работа в команде",
    videos: [],
    design: {
      title: "TikTok-карусель",
      description: "Сценарии и визуалы для серийных публикаций.",
      images: reusImages,
      isCarousel: true,
      carouselName: "Карусель 1",
      metrics: [
        { value: "16+", label: "публикаций за день" },
        { value: "1,2 млн", label: "просмотров в месяц" },
      ],
    },
  },
  {
    id: "commission",
    tabName: "Избирательная комиссия Псковской области",
    name: "Избирательная комиссия Псковской области",
    category: "Проект",
    videos,
    design: {
      title: "Визуалы кампании",
      description: "Макеты для кампании «Твой первый голос».",
      images: commissionImages,
    },
  },
  {
    id: "freelance",
    tabName: "Фриланс",
    name: "Фриланс",
    category: "Отдельные проекты",
    videos: freelanceVideos,
    aiVideos: freelanceAiVideos,
    website: alieKateraWebsite,
    design: {
      title: "Термы Наутико",
      description: "Публикация с расписанием работы городского курорта.",
      images: thermaImages,
      beforeAfter: thermaBeforeAfter,
    },
  },
];


/* ---------- hooks ---------- */

// Срабатывает один раз, когда элемент появился во вьюпорте.
function useInView(threshold = 0.12) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (!("IntersectionObserver" in window)) {
      setSeen(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, seen];
}

// Измеряем ширину обоих состояний островка, чтобы анимировать width плавно.
function useIslandSize(islandRef) {
  const [islandReady, setIslandReady] = useState(false);

  useLayoutEffect(() => {
    const island = islandRef.current;
    if (!island) return undefined;
    const full = island.querySelector(".island-full");
    const mini = island.querySelector(".island-mini");

    const measure = () => {
      island.style.setProperty("--w-full", `${full.offsetWidth}px`);
      island.style.setProperty("--w-mini", `${mini.offsetWidth}px`);
    };

    measure();
    const frame = requestAnimationFrame(() => setIslandReady(true));
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(full);
    resizeObserver.observe(mini);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [islandRef]);

  return islandReady;
}

// Плавное появление блоков [data-reveal] при скролле.
function useReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      document
        .querySelectorAll("[data-reveal]")
        .forEach((element) => element.classList.add("is-visible"));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

// Скользящий индикатор активной вкладки проекта.
function useTabIndicator(containerRef, activeId) {
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const measure = () => {
      const active = container.querySelector('[role="tab"][aria-selected="true"]');
      if (!active) return;
      const right = container.clientWidth - active.offsetLeft - active.offsetWidth;
      const bottom = container.clientHeight - active.offsetTop - active.offsetHeight;
      container.style.setProperty("--ind-x", `${active.offsetLeft}px`);
      container.style.setProperty("--ind-y", `${active.offsetTop}px`);
      container.style.setProperty("--ind-w", `${active.offsetWidth}px`);
      container.style.setProperty("--ind-h", `${active.offsetHeight}px`);
      container.style.setProperty("--ind-clip-top", `${active.offsetTop}px`);
      container.style.setProperty("--ind-clip-right", `${right}px`);
      container.style.setProperty("--ind-clip-bottom", `${bottom}px`);
      container.style.setProperty("--ind-clip-left", `${active.offsetLeft}px`);
    };

    measure();
    const frame = requestAnimationFrame(() =>
      container.classList.add("is-ready"),
    );
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(container);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [containerRef, activeId]);
}

function Gallery({ kind, count, label, children }) {
  const [ref, seen] = useInView(0.1);
  return (
    <div
      ref={ref}
      className={`media-gallery${seen ? " is-in" : ""}`}
      data-kind={kind}
      data-count={count}
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  );
}

function updateCardPointer(event) {
  if (event.pointerType === "touch" || !hasFinePointer()) return;

  const { currentTarget } = event;
  const bounds = currentTarget.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;

  currentTarget.style.setProperty("--pointer-x", `${x * 100}%`);
  currentTarget.style.setProperty("--pointer-y", `${y * 100}%`);
}

function resetCardPointer(event) {
  event.currentTarget.style.removeProperty("--pointer-x");
  event.currentTarget.style.removeProperty("--pointer-y");
}

function hasFinePointer() {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function setPointerTranslate(event, element, maxX, maxY, direction = 1) {
  if (
    event.pointerType === "touch" ||
    !hasFinePointer() ||
    !element
  ) return;

  const bounds = event.currentTarget.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;

  const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
  const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
  element.style.translate = `${x * maxX * direction}px ${y * maxY * direction}px`;
}

function updatePortraitPointer(event) {
  setPointerTranslate(
    event,
    event.currentTarget.querySelector(".portrait-art"),
    7,
    7,
    -1,
  );
}

function updateMagneticPointer(event) {
  setPointerTranslate(event, event.currentTarget, 6, 5);
}

function resetPointerTranslate(event, selector) {
  const element = selector
    ? event.currentTarget.querySelector(selector)
    : event.currentTarget;
  element?.style.removeProperty("translate");
}

function updateMediaImagePointer(event) {
  if (event.pointerType === "touch" || !hasFinePointer()) return;

  const thumb = event.currentTarget.querySelector(".media-thumb");
  const image =
    thumb?.querySelector(".stack-layer.layer-0") ?? thumb?.querySelector("img");
  if (!thumb || !image) return;

  const bounds = thumb.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)) - 0.5;
  const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height)) - 0.5;
  image.style.translate = `${-x * 8}px ${-y * 6}px`;
}

function resetMediaImagePointer(event) {
  const thumb = event.currentTarget.querySelector(".media-thumb");
  const image =
    thumb?.querySelector(".stack-layer.layer-0") ?? thumb?.querySelector("img");
  image?.style.removeProperty("translate");
}

function handleTabKeyDown(event, _vertical, onSelect) {
  const tabs = Array.from(
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]'),
  );
  const currentIndex = tabs.indexOf(event.currentTarget);
  let nextIndex = currentIndex;

  if (event.key === "Home") {
    nextIndex = 0;
  } else if (event.key === "End") {
    nextIndex = tabs.length - 1;
  } else if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    nextIndex = (currentIndex + 1) % tabs.length;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  } else {
    return;
  }

  event.preventDefault();
  const nextTab = tabs[nextIndex];
  nextTab.focus();
  onSelect(nextTab.dataset.value);
}

function trapDialogFocus(event, dialog) {
  if (event.key !== "Tab" || !dialog) return;

  const focusable = Array.from(
    dialog.querySelectorAll(
      'button:not([disabled]), video[controls], a[href], [tabindex]:not([tabindex="-1"])',
    ),
  );
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

const OVERLAY_EXIT_MS = 180;

function useExitPresence(isOpen) {
  const [isPresent, setIsPresent] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setIsPresent(true);
      return undefined;
    }
    if (!isPresent) return undefined;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = window.setTimeout(
      () => setIsPresent(false),
      reducedMotion ? 1 : OVERLAY_EXIT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [isOpen, isPresent]);

  return {
    isPresent: isOpen || isPresent,
    isClosing: !isOpen && isPresent,
  };
}

function VideoProject({ project, videos = project.videos }) {
  const [selectedVideo, setSelectedVideo] = useState(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const {
    isPresent: isViewerPresent,
    isClosing: isViewerClosing,
  } = useExitPresence(isViewerOpen);
  const viewerRef = useRef(null);
  const openerRef = useRef(null);
  const projectVideos = videos;
  const video = projectVideos[selectedVideo];

  const closeViewer = () => {
    viewerRef.current?.querySelector("video")?.pause();
    openerRef.current?.focus({ preventScroll: true });
    setIsViewerOpen(false);
  };

  const selectVideo = (direction) => {
    setSelectedVideo(
      (current) =>
        (current + direction + projectVideos.length) % projectVideos.length,
    );
  };

  useEffect(() => {
    if (!isViewerPresent) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (!viewerRef.current?.isConnected) {
        openerRef.current?.focus({ preventScroll: true });
      }
    };
  }, [isViewerPresent]);

  useEffect(() => {
    if (!isViewerOpen || !isViewerPresent) return undefined;

    viewerRef.current?.querySelector("video")?.play().catch(() => {});
    const handleKeyDown = (event) => {
      trapDialogFocus(event, viewerRef.current);
      if (event.key === "Escape") {
        closeViewer();
        return;
      }
      if (event.target instanceof HTMLVideoElement) return;
      if (event.key === "ArrowLeft") selectVideo(-1);
      if (event.key === "ArrowRight") selectVideo(1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isViewerOpen, isViewerPresent, projectVideos.length]);

  return (
    <article className="video-project">
      <Gallery
        kind="video"
        count={projectVideos.length}
        label="Ролики проекта"
      >
        {projectVideos.map((item, index) => (
          <button
            className="media-card"
            type="button"
            key={item.id}
            aria-label={`Открыть ${item.title}, длительность ${item.duration}`}
            onPointerMove={updateMediaImagePointer}
            onPointerLeave={resetMediaImagePointer}
            onClick={(event) => {
              openerRef.current = event.currentTarget;
              setSelectedVideo(index);
              setIsViewerOpen(true);
            }}
          >
            <span className="media-thumb" style={{ "--ar": "9 / 16" }}>
              <img
                src={item.poster}
                alt=""
                width="640"
                height="1138"
                loading="lazy"
                decoding="async"
              />
              <span className="play-badge" aria-hidden="true" />
            </span>
            <span className="media-meta">
              <strong>{item.title}</strong>
              <small>{item.duration}</small>
            </span>
          </button>
        ))}
      </Gallery>

      {isViewerPresent &&
        createPortal(
          <div
            ref={viewerRef}
            className={`image-lightbox media-viewer${isViewerClosing ? " is-closing" : ""}`}
            role="dialog"
            aria-modal={isViewerOpen}
            aria-hidden={isViewerClosing}
            inert={isViewerClosing}
            aria-label={`Просмотр видео: ${video.title}`}
            onClick={(event) => {
              if (event.target === event.currentTarget)
                closeViewer();
            }}
          >
            <button
              className="lightbox-close"
              type="button"
              autoFocus
              onClick={closeViewer}
            >
              Закрыть
            </button>
            {projectVideos.length > 1 && (
              <>
                <button
                  className="lightbox-navigation lightbox-previous"
                  type="button"
                  aria-label="Предыдущее видео"
                  onClick={() => selectVideo(-1)}
                >
                  ←
                </button>
                <p className="lightbox-counter" aria-live="polite">
                  {selectedVideo + 1} / {projectVideos.length}
                </p>
                <button
                  className="lightbox-navigation lightbox-next"
                  type="button"
                  aria-label="Следующее видео"
                  onClick={() => selectVideo(1)}
                >
                  →
                </button>
              </>
            )}
            <div className="video-lightbox-viewer">
              <video
                key={video.id}
                src={video.src}
                poster={video.poster}
                controls
                autoPlay
                playsInline
                preload="metadata"
                aria-label={`${video.title}, проект ${project.name}`}
              />
              <p>{video.title} · {video.duration}</p>
            </div>
          </div>,
          document.body,
        )}
    </article>
  );
}

function BeforeAfterComparison({ before, after }) {
  const [position, setPosition] = useState(50);

  const updatePositionFromPointer = (element, clientX) => {
    const bounds = element.getBoundingClientRect();
    if (!bounds.width) return;
    const nextPosition = ((clientX - bounds.left) / bounds.width) * 100;
    setPosition(Math.round(Math.max(0, Math.min(100, nextPosition))));
  };

  return (
    <div
      className="before-after-comparison"
      role="group"
      aria-label="Сравнение макетов до и после"
      style={{ "--comparison-position": `${position}%` }}
    >
      <img
        className="before-after-comparison__image"
        src={after.src}
        alt={after.alt}
        draggable={false}
      />
      <img
        className="before-after-comparison__image before-after-comparison__before"
        src={before.src}
        alt={before.alt}
        draggable={false}
      />
      <span className="before-after-comparison__label before-after-comparison__label--before">
        До
      </span>
      <span className="before-after-comparison__label before-after-comparison__label--after">
        После
      </span>
      <span className="before-after-comparison__divider" aria-hidden="true" />
      <span className="before-after-comparison__handle" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M7 12h10M10 8l-4 4 4 4M14 8l4 4-4 4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
        </svg>
      </span>
      <input
        className="before-after-comparison__range"
        type="range"
        min="0"
        max="100"
        value={position}
        aria-label="Положение границы сравнения"
        aria-valuetext={`До: ${position}%, после: ${100 - position}%`}
        onPointerDown={(event) => {
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
          event.currentTarget.setPointerCapture(event.pointerId);
          updatePositionFromPointer(event.currentTarget, event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            updatePositionFromPointer(event.currentTarget, event.clientX);
          }
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
      />
    </div>
  );
}

function ImageProject({ design }) {
  const {
    title,
    images,
    isCarousel = false,
    carouselName,
    beforeAfter,
  } = design;
  const [selectedImage, setSelectedImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const {
    isPresent: isLightboxPresent,
    isClosing: isLightboxClosing,
  } = useExitPresence(isLightboxOpen);
  const touchStart = useRef(null);
  const viewerRef = useRef(null);
  const openerRef = useRef(null);
  const image = images[selectedImage];

  const closeLightbox = () => {
    openerRef.current?.focus({ preventScroll: true });
    setIsLightboxOpen(false);
  };

  const selectImage = (direction) => {
    setSelectedImage(
      (current) => (current + direction + images.length) % images.length,
    );
  };
  const handleTouchStart = (event) => {
    touchStart.current = event.changedTouches[0].clientX;
  };
  const handleTouchEnd = (event) => {
    if (touchStart.current === null) return;
    const delta = event.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (images.length > 1 && Math.abs(delta) > 48) {
      event.preventDefault();
      selectImage(delta < 0 ? 1 : -1);
    }
  };

  useEffect(() => {
    if (!isLightboxPresent) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (!viewerRef.current?.isConnected) {
        openerRef.current?.focus({ preventScroll: true });
      }
    };
  }, [isLightboxPresent]);

  useEffect(() => {
    if (!isLightboxOpen) return undefined;

    const handleKeyDown = (event) => {
      trapDialogFocus(event, viewerRef.current);
      if (event.key === "Escape") {
        closeLightbox();
        return;
      }
      if (
        event.target instanceof HTMLInputElement &&
        event.target.type === "range"
      ) {
        return;
      }
      if (event.key === "ArrowLeft") selectImage(-1);
      if (event.key === "ArrowRight") selectImage(1);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isLightboxOpen, images.length]);

  return (
    <article className="image-project">
      <Gallery
        kind={isCarousel ? "stack" : "design"}
        count={isCarousel ? 1 : images.length}
        label={`Материалы: ${title}`}
      >
        {(isCarousel ? [images[0]] : images).map((item, index) => {
          const itemTitle = isCarousel
            ? carouselName
            : images.length > 1
              ? `Слайд ${index + 1}`
              : title;
          const itemDescription = isCarousel
            ? `${images.length} слайдов`
            : beforeAfter
              ? "Сравнить до / после"
              : "Открыть";

          return (
            <button
              className="media-card"
              type="button"
              key={item.src}
              onPointerMove={updateMediaImagePointer}
              onPointerLeave={resetMediaImagePointer}
              aria-label={
                isCarousel
                  ? `Открыть ${carouselName}, ${images.length} слайдов`
                  : beforeAfter
                    ? `Сравнить макет «${title}» до и после`
                  : `Открыть изображение «${item.alt}»`
              }
              onClick={(event) => {
                openerRef.current = event.currentTarget;
                setSelectedImage(index);
                setIsLightboxOpen(true);
              }}
            >
              {isCarousel ? (
                <span
                  className="media-thumb is-stack"
                  style={{ "--ar": "3 / 4" }}
                >
                  {images
                    .slice(0, 3)
                    .map((slide, layer) => (
                      <img
                        key={slide.src}
                        className={`stack-layer layer-${layer}`}
                        src={slide.src}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ))
                    .reverse()}
                </span>
              ) : (
                <span className="media-thumb" style={{ "--ar": "5 / 7" }}>
                  <img
                    src={item.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              )}
              <span className="media-meta">
                <strong>{itemTitle}</strong>
                <small>{itemDescription}</small>
              </span>
            </button>
          );
        })}
      </Gallery>

      {isLightboxPresent &&
        createPortal(
          <div
            ref={viewerRef}
            className={`image-lightbox${images.length > 1 ? " has-navigation" : ""}${isLightboxClosing ? " is-closing" : ""}`}
            role="dialog"
            aria-modal={isLightboxOpen}
            aria-hidden={isLightboxClosing}
            inert={isLightboxClosing}
            aria-label={
              beforeAfter
                ? `Сравнение до и после: ${title}`
                : `Просмотр изображений: ${title}`
            }
            onClick={(event) => {
              if (event.target === event.currentTarget)
                closeLightbox();
            }}
          >
            <button
              className="lightbox-close"
              type="button"
              autoFocus
              onClick={closeLightbox}
            >
              Закрыть
            </button>
            {images.length > 1 && (
              <>
                <button
                  className="lightbox-navigation lightbox-previous"
                  type="button"
                  aria-label="Предыдущее фото"
                  onClick={() => selectImage(-1)}
                >
                  ←
                </button>
                <p className="lightbox-counter" aria-live="polite">
                  {selectedImage + 1} / {images.length}
                </p>
                <button
                  className="lightbox-navigation lightbox-next"
                  type="button"
                  aria-label="Следующее фото"
                  onClick={() => selectImage(1)}
                >
                  →
                </button>
              </>
            )}
            <div className="lightbox-viewer">
              {beforeAfter ? (
                <BeforeAfterComparison
                  before={beforeAfter.before}
                  after={beforeAfter.after}
                />
              ) : (
                <img
                  key={image.src}
                  src={image.src}
                  alt={image.alt}
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                />
              )}
            </div>
          </div>,
          document.body,
        )}
    </article>
  );
}

function WebsiteProject({ website }) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const {
    isPresent: isPreviewPresent,
    isClosing: isPreviewClosing,
  } = useExitPresence(isPreviewOpen);
  const viewerRef = useRef(null);
  const openerRef = useRef(null);

  const closePreview = () => {
    openerRef.current?.focus({ preventScroll: true });
    setIsPreviewOpen(false);
  };

  useEffect(() => {
    if (!isPreviewPresent) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (!viewerRef.current?.isConnected) {
        openerRef.current?.focus({ preventScroll: true });
      }
    };
  }, [isPreviewPresent]);

  useEffect(() => {
    if (!isPreviewOpen) return undefined;

    const handleKeyDown = (event) => {
      trapDialogFocus(event, viewerRef.current);
      if (event.key === "Escape") {
        closePreview();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPreviewOpen]);

  return (
    <article className="website-project">
      <Gallery kind="website" count={1} label={`Веб-разработка: ${website.name}`}>
        <div className="website-card-wrap">
          <button
            className="media-card website-card"
            type="button"
            aria-label={`Открыть предпросмотр: ${website.name}`}
            aria-describedby="website-description-alie-katera"
            onPointerMove={updateMediaImagePointer}
            onPointerLeave={resetMediaImagePointer}
            onClick={(event) => {
              openerRef.current = event.currentTarget;
              setIsPreviewOpen(true);
            }}
          >
            <span className="media-thumb website-thumb" style={{ "--ar": "16 / 9" }}>
              <span className="website-browser-bar" aria-hidden="true">
                <span className="website-browser-dots"><i /><i /><i /></span>
                <span className="website-browser-address">aliekatera.ru</span>
                <span className="website-browser-spacer" />
              </span>
              {!isPreviewOpen && (
                <iframe
                  className="website-card-frame"
                  src={website.url}
                  title={`Миниатюра сайта ${website.name}`}
                  loading="lazy"
                  tabIndex="-1"
                  aria-hidden="true"
                />
              )}
              <span className="website-preview-cue" aria-hidden="true">
                Предпросмотр <span>↗</span>
              </span>
            </span>
            <span className="media-meta">
              <strong>{website.name}</strong>
              <small>Бюджет: {website.budget}</small>
            </span>
          </button>
          <aside
            id="website-description-alie-katera"
            className="website-description"
          >
            <p>{website.description}</p>
          </aside>
        </div>
      </Gallery>

      {isPreviewPresent &&
        createPortal(
          <div
            ref={viewerRef}
            className={`image-lightbox website-lightbox${isPreviewClosing ? " is-closing" : ""}`}
            role="dialog"
            aria-modal={isPreviewOpen}
            aria-hidden={isPreviewClosing}
            inert={isPreviewClosing}
            aria-label={`Предпросмотр: ${website.name}`}
            onClick={(event) => {
              if (event.target === event.currentTarget) closePreview();
            }}
          >
            <button
              className="lightbox-close"
              type="button"
              autoFocus
              onClick={closePreview}
            >
              Закрыть
            </button>
            <a
              className="website-open-link"
              href={website.url}
              target="_blank"
              rel="noreferrer"
            >
              Открыть сайт ↗
            </a>
            <div className="website-viewer">
              <iframe
                src={website.url}
                title={`Предпросмотр сайта ${website.name}`}
                allow="fullscreen"
              />
            </div>
          </div>,
          document.body,
        )}
    </article>
  );
}

function App() {
  const [selectedProjectId, setSelectedProjectId] = useState("commission");
  const [mediaType, setMediaType] = useState("video");
  const [isProjectsOpen, setIsProjectsOpen] = useState(false);
  const [isSkillsOpen, setIsSkillsOpen] = useState(false);
  const [isSocialOpen, setIsSocialOpen] = useState(false);
  const [isSocialClosing, setIsSocialClosing] = useState(false);
  const tabsRef = useRef(null);
  const islandRef = useRef(null);
  const pointerPositionRef = useRef(null);
  const suppressSkillsPointerEnterRef = useRef(null);
  const isSocialOpenRef = useRef(false);
  const project = projects.find((item) => item.id === selectedProjectId);

  const setSocialOpen = useCallback((nextIsOpen) => {
    const wasOpen = isSocialOpenRef.current;
    if (wasOpen === nextIsOpen) return;
    isSocialOpenRef.current = nextIsOpen;
    setIsSocialClosing(!nextIsOpen && wasOpen);
    setIsSocialOpen(nextIsOpen);
  }, []);

  // Единая точка выбора проекта: и клик, и стрелки на клавиатуре
  // (раньше стрелками менялся проект, но не менялся mediaType → пустая галерея).
  const selectProject = (id) => {
    const next = projects.find((item) => item.id === id);
    if (!next) return;
    setSelectedProjectId(id);
    setMediaType(
      next.videos.length ? "video" : next.website ? "website" : "design",
    );
  };

  const islandReady = useIslandSize(islandRef);
  useReveal();
  useTabIndicator(tabsRef, selectedProjectId);

  return (
    <>
      <CustomCursor />
      <header
        className={`site-island${islandReady ? " is-ready" : ""}${isProjectsOpen ? " is-collapsed" : ""}${isSkillsOpen ? " is-skills-open" : ""}${isSocialOpen ? " is-social-open" : ""}${isSocialClosing ? " is-social-closing" : ""}`}
        ref={islandRef}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse") {
            pointerPositionRef.current = {
              x: event.clientX,
              y: event.clientY,
            };
          }
        }}
        onPointerLeave={() => {
          if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            setIsSkillsOpen(false);
            setSocialOpen(false);
          }
        }}
        onTransitionEnd={(event) => {
          if (
            event.target === event.currentTarget &&
            event.propertyName === "height" &&
            isSocialClosing
          ) {
            setIsSocialClosing(false);
          }
        }}
      >
        <div className="island-full">
          <a
            className="island-name"
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              setIsProjectsOpen(false);
              setIsSkillsOpen(false);
              setSocialOpen(false);
            }}
          >
            <span className="island-name-full">Роман Шушпанников</span>
            <span className="island-name-short">Роман</span>
          </a>
          <SkillsIsland
            isOpen={isSkillsOpen}
            setIsOpen={setIsSkillsOpen}
            onOpen={() => setSocialOpen(false)}
            suppressPointerEnterRef={suppressSkillsPointerEnterRef}
          />
          <SocialPagesIsland
            isOpen={isSocialOpen}
            setIsOpen={setSocialOpen}
            onOpen={() => setIsSkillsOpen(false)}
          />
          <a
            className="island-cv"
            href={RESUME_URL}
            download={RESUME_NAME}
            onPointerEnter={() => setSocialOpen(false)}
          >
            Резюме
            <DownloadIcon />
          </a>
        </div>
        <div className="island-mini">
          <a
            className="island-mark"
            href="#top"
            aria-label="Вернуться к началу"
            onClick={(event) => {
              event.preventDefault();
              suppressSkillsPointerEnterRef.current =
                event.detail === 0
                  ? pointerPositionRef.current
                  : { x: event.clientX, y: event.clientY };
              setIsProjectsOpen(false);
              setIsSkillsOpen(false);
              setSocialOpen(false);
            }}
          >
            Наверх
          </a>
          <a
            className="island-download"
            href={RESUME_URL}
            download={RESUME_NAME}
            aria-label="Скачать резюме"
            title="Скачать резюме"
          >
            <DownloadIcon />
          </a>
        </div>
      </header>

      <main
        id="top"
        className={`site-stage${isProjectsOpen ? " is-projects-open" : ""}`}
      >
        <section className="hero section-wrap" inert={isProjectsOpen}>
          <div className="hero-copy">
            <h1>
              <span className="line hero-line-first">
                <span>Роман</span>
              </span>
              <span className="line hero-line-last">
                <span>Шушпанников</span>
              </span>
            </h1>
            <p className="hero-role">Контент-креатор</p>
            <a
              className="hero-portfolio-link"
              href="#projects"
              aria-controls="projects"
              onPointerMove={updateMagneticPointer}
              onPointerLeave={(event) => resetPointerTranslate(event)}
              onClick={(event) => {
                event.preventDefault();
                setIsSkillsOpen(false);
                setSocialOpen(false);
                setIsProjectsOpen(true);
              }}
            >
              Портфолио
              <span aria-hidden="true">↓</span>
            </a>
          </div>
          <figure
            className="hero-portrait"
            onPointerMove={updatePortraitPointer}
            onPointerLeave={(event) =>
              resetPointerTranslate(event, ".portrait-art")
            }
          >
            <div className="portrait-art">
              <img
                src="/images/portrait-cutout.webp"
                alt="Роман Шушпанников в золотых очках"
                width="768"
                height="768"
              />
            </div>
          </figure>
        </section>

        <section
          className="portfolio section-wrap"
          id="projects"
          inert={!isProjectsOpen}
        >
          <div className="portfolio-heading">
            <h2 data-reveal data-reveal-text>Проекты и опыт</h2>
          </div>

          <div
            className="project-tabs"
            ref={tabsRef}
            data-reveal
            role="tablist"
            aria-label="Проекты и места работы"
          >
            <span className="tab-indicator" aria-hidden="true" />
            {projects.map((item) => (
              <button
                type="button"
                role="tab"
                id={`${item.id}-project-tab`}
                data-value={item.id}
                tabIndex={selectedProjectId === item.id ? 0 : -1}
                key={item.id}
                className={selectedProjectId === item.id ? "is-active" : ""}
                aria-selected={selectedProjectId === item.id}
                aria-controls="project-content"
                onKeyDown={(event) =>
                  handleTabKeyDown(event, false, selectProject)
                }
                onPointerMove={updateCardPointer}
                onPointerLeave={resetCardPointer}
                onClick={() => selectProject(item.id)}
              >
                <span>{item.tabName}</span>
                <small>{item.category}</small>
              </button>
            ))}
          </div>

          <div
            className="project-content"
            id="project-content"
            role="tabpanel"
            aria-labelledby={`${project.id}-project-tab`}
          >
            <div className="panel-body" key={project.id}>
              <div className="panel-head">
                <div className="panel-aside">
                  {project.design.metrics && (
                    <div className="project-metrics">
                      {project.design.metrics.map((metric) => (
                        <p key={metric.value}>
                          <strong>{metric.value}</strong>
                          <span>{metric.label}</span>
                        </p>
                      ))}
                    </div>
                  )}
                  {project.videos.length > 0 && (
                    <div
                      className="media-tabs"
                      role="tablist"
                      aria-label={`Материалы проекта ${project.name}`}
                    >
                      <button
                        id="video-tab"
                        type="button"
                        role="tab"
                        aria-selected={mediaType === "video"}
                        aria-controls="project-media"
                        data-value="video"
                        tabIndex={mediaType === "video" ? 0 : -1}
                        onKeyDown={(event) =>
                          handleTabKeyDown(event, false, setMediaType)
                        }
                        onClick={() => setMediaType("video")}
                      >
                        Видео <span>{project.videos.length}</span>
                      </button>
                      {project.aiVideos?.length > 0 && (
                        <button
                          id="ai-video-tab"
                          type="button"
                          role="tab"
                          aria-label="Помогает ИИ"
                          aria-selected={mediaType === "ai-video"}
                          aria-controls="project-media"
                          data-value="ai-video"
                          tabIndex={mediaType === "ai-video" ? 0 : -1}
                          onKeyDown={(event) =>
                            handleTabKeyDown(event, false, setMediaType)
                          }
                          onClick={() => setMediaType("ai-video")}
                        >
                          <span className="media-tab-label-full">Помогает ИИ</span>
                          <span className="media-tab-label-short">ИИ</span>
                          <span>{project.aiVideos.length}</span>
                        </button>
                      )}
                      <button
                        id="design-tab"
                        type="button"
                        role="tab"
                        aria-selected={mediaType === "design"}
                        aria-controls="project-media"
                        data-value="design"
                        tabIndex={mediaType === "design" ? 0 : -1}
                        onKeyDown={(event) =>
                          handleTabKeyDown(event, false, setMediaType)
                        }
                        onClick={() => setMediaType("design")}
                      >
                        Дизайн <span>{project.design.images.length}</span>
                      </button>
                      {project.website && (
                        <button
                          id="website-tab"
                          type="button"
                          role="tab"
                          aria-label="Веб-разработка"
                          aria-selected={mediaType === "website"}
                          aria-controls="project-media"
                          data-value="website"
                          tabIndex={mediaType === "website" ? 0 : -1}
                          onKeyDown={(event) =>
                            handleTabKeyDown(event, false, setMediaType)
                          }
                          onClick={() => setMediaType("website")}
                        >
                          <span className="media-tab-label-full">Веб-разработка</span>
                          <span className="media-tab-label-short">Веб</span>
                          <span>1</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div
                className="project-media"
                id="project-media"
                key={`${project.id}-${mediaType}`}
                role={
                  project.videos.length || project.website
                    ? "tabpanel"
                    : undefined
                }
                aria-labelledby={
                  project.videos.length || project.website
                    ? `${mediaType}-tab`
                    : undefined
                }
              >
                {(mediaType === "video" && project.videos.length) ||
                (mediaType === "ai-video" && project.aiVideos?.length) ? (
                  <VideoProject
                    key={`${project.id}-${mediaType}`}
                    project={project}
                    videos={
                      mediaType === "ai-video"
                        ? project.aiVideos
                        : project.videos
                    }
                  />
                ) : mediaType === "website" && project.website ? (
                  <WebsiteProject
                    key={`${project.id}-website`}
                    website={project.website}
                  />
                ) : (
                  <ImageProject
                    key={`${project.id}-design`}
                    design={project.design}
                  />
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;
