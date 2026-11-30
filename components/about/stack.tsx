"use client";

import { RotateCcw } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useIsDarkTheme } from "@/components/ui/use-is-mounted";
import { stackChips as CHIPS, type StackChip as Chip } from "@/lib/content";
import { useReducedMotion } from "@/lib/motion";
import { DarkAboutSection, EditorialAboutSection } from "./about-section-shell";

const CHIP_RADIUS = 14;
const ICON_RADIUS = 10;
const WALL_PAD = 16;
const STEP_MS = 1000 / 60;
const MAX_FRAME_DELTA_MS = 1000 / 30;
const SETTLED_SPEED = 0.05;
const SETTLED_ANGULAR_SPEED = 0.01;
const SETTLED_FRAME_THRESHOLD = 30;

type ChipDim = {
  w: number;
  h: number;
};

type ChipState = {
  chip: Chip;
  body: Matter.Body;
  width: number;
  height: number;
};

type MatterMouseHandlers = Matter.Mouse & {
  mousewheel?: EventListener;
  mousemove?: EventListener;
  mousedown?: EventListener;
  mouseup?: EventListener;
};

function computeStaticPositions(
  dims: ChipDim[],
  width: number,
  height: number
): Array<{ x: number; y: number }> {
  const padX = WALL_PAD + 4;
  const gap = 8;
  const maxRight = Math.max(padX, width - padX);
  const rows: Array<{
    items: Array<{ w: number; h: number; x: number }>;
    height: number;
  }> = [];

  let cursorX = padX;
  let currentRow: Array<{ w: number; h: number; x: number }> = [];
  let currentRowH = 0;

  for (const dim of dims) {
    if (currentRow.length > 0 && cursorX + dim.w > maxRight) {
      rows.push({ items: currentRow, height: currentRowH });
      currentRow = [];
      cursorX = padX;
      currentRowH = 0;
    }
    const clampedCenterX = Math.min(
      Math.max(cursorX + dim.w / 2, WALL_PAD + dim.w / 2),
      Math.max(WALL_PAD + dim.w / 2, width - WALL_PAD - dim.w / 2)
    );
    currentRow.push({ w: dim.w, h: dim.h, x: clampedCenterX });
    cursorX += dim.w + gap;
    currentRowH = Math.max(currentRowH, dim.h);
  }
  if (currentRow.length > 0) {
    rows.push({ items: currentRow, height: currentRowH });
  }

  const positions: Array<{ x: number; y: number }> = [];
  let bottomEdge = height - WALL_PAD;
  for (const row of rows) {
    const centerY = Math.max(
      WALL_PAD + row.height / 2,
      bottomEdge - row.height / 2
    );
    for (const item of row.items) {
      positions.push({ x: item.x, y: centerY });
    }
    bottomEdge = centerY - row.height / 2 - gap;
  }

  return positions;
}

function detachMatterMouseListeners(mouse: Matter.Mouse): void {
  const handlers = mouse as MatterMouseHandlers;
  const el = mouse.element;
  if (!el) return;

  if (handlers.mousewheel) {
    el.removeEventListener("wheel", handlers.mousewheel);
    el.removeEventListener("DOMMouseScroll", handlers.mousewheel);
  }
  if (handlers.mousemove) {
    el.removeEventListener("mousemove", handlers.mousemove);
    el.removeEventListener("touchmove", handlers.mousemove);
  }
  if (handlers.mousedown) {
    el.removeEventListener("mousedown", handlers.mousedown);
    el.removeEventListener("touchstart", handlers.mousedown);
  }
  if (handlers.mouseup) {
    el.removeEventListener("mouseup", handlers.mouseup);
    el.removeEventListener("touchend", handlers.mouseup);
  }
}

/**
 * Interactive tech stack section.
 * Gates Matter.js physics mounting on dark mode after client mount so Light Mode
 * saves CPU and toggling Light -> Dark never measures a display:none container.
 */
export function Stack(): ReactNode {
  const isDark = useIsDarkTheme();

  return (
    <DarkAboutSection
      title="Stack"
      cardClassName="relative h-40 overflow-hidden p-0 sm:h-64 sm:p-0"
    >
      {isDark ? <StackPhysicsHost /> : null}
    </DarkAboutSection>
  );
}

/**
 * Editorial Light Mode Stack section rendered as clean static labels.
 */
export function StackEditorial(): ReactNode {
  return (
    <EditorialAboutSection
      id="about-stack-heading"
      title="Stack"
      headingClassName="border-b border-[#eee] pb-2 text-[#162232]"
    >
      <ul className="flex flex-wrap gap-2">
        {CHIPS.map((chip) => (
          <li
            key={chip.label}
            className="rounded-[4px] border border-[#eee] bg-white px-3 py-1 text-[14px] font-medium text-black/80 transition-[border-color,transform,color] duration-200 hover:-translate-y-0.5 hover:border-[#1e90ff]/50 hover:text-[#162232]"
          >
            {chip.label}
          </li>
        ))}
      </ul>
    </EditorialAboutSection>
  );
}

function StackPhysicsHost(): ReactNode {
  const [resetKey, setResetKey] = useState(0);
  const reducedMotion = useReducedMotion();

  return (
    <>
      <button
        type="button"
        onClick={() => setResetKey((k) => k + 1)}
        aria-label="Reset stack"
        className="focus-ring border-foreground/8 bg-background text-foreground/70 hover:text-foreground absolute top-3 right-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors"
      >
        <RotateCcw className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
      </button>

      <StackPhysics key={resetKey} reducedMotion={reducedMotion} />
    </>
  );
}

function StackPhysics({
  reducedMotion,
}: {
  reducedMotion: boolean;
}): ReactNode {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Array<HTMLDivElement | null>>([]);
  const reducedMotionRef = useRef(reducedMotion);
  const loopControlRef = useRef<{
    wake: () => void;
    pause: () => void;
  } | null>(null);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion) {
      loopControlRef.current?.pause();
    } else {
      loopControlRef.current?.wake();
    }
  }, [reducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    let cancelled = false;
    let waitRo: ResizeObserver | undefined;
    let cleanup: (() => void) | undefined;

    void (async () => {
      const Matter = await import("matter-js");
      if (cancelled) return;

      // Ensure container is laid out (e.g., if .dark class updates asynchronously on theme toggle).
      if (container.clientWidth === 0 || container.clientHeight === 0) {
        await new Promise<void>((resolve) => {
          waitRo = new ResizeObserver(() => {
            if (container.clientWidth > 0 && container.clientHeight > 0) {
              waitRo?.disconnect();
              waitRo = undefined;
              resolve();
            }
          });
          waitRo.observe(container);
        });
        if (cancelled) return;
      }

      const { Engine, World, Bodies, Body, Mouse, MouseConstraint, Events } =
        Matter;

      const measureChildren = Array.from(measure.children) as HTMLElement[];
      const dims: ChipDim[] = measureChildren.map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.max(80, r.width), h: Math.max(28, r.height) };
      });

      let width = container.clientWidth;
      let height = container.clientHeight;

      const engine = Engine.create();
      engine.gravity.y = 1;
      const world = engine.world;

      const wallThickness = 400;
      const floor = Bodies.rectangle(
        width / 2,
        height - WALL_PAD + wallThickness / 2,
        width * 3,
        wallThickness,
        { isStatic: true }
      );
      const leftWall = Bodies.rectangle(
        WALL_PAD - wallThickness / 2,
        height / 2,
        wallThickness,
        height * 4,
        { isStatic: true }
      );
      const rightWall = Bodies.rectangle(
        width - WALL_PAD + wallThickness / 2,
        height / 2,
        wallThickness,
        height * 4,
        { isStatic: true }
      );
      World.add(world, [floor, leftWall, rightWall]);

      const staticPositions = reducedMotionRef.current
        ? computeStaticPositions(
            CHIPS.map((_, i) => dims[i] ?? { w: 120, h: 36 }),
            width,
            height
          )
        : null;

      const states: ChipState[] = CHIPS.map((chip, i) => {
        const dim = dims[i] ?? { w: 120, h: 36 };
        const { w, h } = dim;
        const halfW = w / 2;
        const minX = WALL_PAD + halfW + 4;
        const maxX = width - WALL_PAD - halfW - 4;
        const staticPos = staticPositions?.[i];
        const x =
          staticPos?.x ?? minX + Math.random() * Math.max(1, maxX - minX);
        const y = staticPos?.y ?? -80 - i * 60 - Math.random() * 120;
        const body = Bodies.rectangle(x, y, w, h, {
          chamfer: { radius: CHIP_RADIUS },
          restitution: 0.35,
          friction: 0.5,
          frictionAir: 0.025,
          density: 0.0018,
          angle: staticPos ? 0 : (Math.random() - 0.5) * 0.4,
        });
        World.add(world, body);
        return { chip, body, width: w, height: h };
      });

      const mouse = Mouse.create(container);
      const mouseHandlers = mouse as MatterMouseHandlers;
      if (mouseHandlers.mousewheel) {
        container.removeEventListener("wheel", mouseHandlers.mousewheel);
        container.removeEventListener(
          "DOMMouseScroll",
          mouseHandlers.mousewheel
        );
      }

      const mouseConstraint = MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.2,
          damping: 0.2,
          render: { visible: false },
        },
      });
      World.add(world, mouseConstraint);

      let raf = 0;
      let dragging = false;
      let visible = typeof IntersectionObserver === "undefined";
      let settledFrames = 0;
      let lastTime = 0;
      let accumulator = 0;

      const syncTransforms = (): void => {
        for (let i = 0; i < states.length; i++) {
          const s = states[i];
          const el = chipRefs.current[i];
          if (!s || !el) continue;
          const { x, y } = s.body.position;
          el.style.transform = `translate3d(${x - s.width / 2}px, ${y - s.height / 2}px, 0) rotate(${s.body.angle}rad)`;
        }
      };

      const canRun = (): boolean =>
        !cancelled && visible && !document.hidden && !reducedMotionRef.current;

      const pause = (): void => {
        if (raf !== 0) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        lastTime = 0;
        accumulator = 0;
      };

      const tick = (now: number): void => {
        if (!canRun()) {
          pause();
          return;
        }

        if (lastTime === 0) {
          lastTime = now - STEP_MS;
        }
        const frameDelta = Math.min(
          Math.max(0, now - lastTime),
          MAX_FRAME_DELTA_MS
        );
        lastTime = now;
        accumulator += frameDelta;

        while (accumulator >= STEP_MS) {
          Engine.update(engine, STEP_MS);
          accumulator -= STEP_MS;
        }

        syncTransforms();

        const allSettled =
          !dragging &&
          states.every(
            (s) =>
              s.body.speed < SETTLED_SPEED &&
              s.body.angularSpeed < SETTLED_ANGULAR_SPEED
          );

        if (allSettled) {
          settledFrames += 1;
          if (settledFrames >= SETTLED_FRAME_THRESHOLD) {
            pause();
            return;
          }
        } else {
          settledFrames = 0;
        }

        raf = requestAnimationFrame(tick);
      };

      const wake = (): void => {
        settledFrames = 0;
        if (!canRun() || raf !== 0) return;
        raf = requestAnimationFrame(tick);
      };

      loopControlRef.current = { wake, pause };

      if (reducedMotionRef.current) {
        syncTransforms();
      }

      const handleStartDrag = (): void => {
        dragging = true;
        container.style.cursor = "grabbing";
        wake();
      };

      const handleEndDrag = (): void => {
        dragging = false;
        container.style.cursor = "grab";
        wake();
      };

      const handleCollisionStart = (): void => {
        wake();
      };

      Events.on(mouseConstraint, "startdrag", handleStartDrag);
      Events.on(mouseConstraint, "enddrag", handleEndDrag);
      Events.on(engine, "collisionStart", handleCollisionStart);

      const onPointerDown = (): void => {
        wake();
      };
      container.addEventListener("pointerdown", onPointerDown);

      const onVisibilityChange = (): void => {
        if (document.hidden) {
          pause();
        } else {
          wake();
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      let io: IntersectionObserver | undefined;
      if (typeof IntersectionObserver !== "undefined") {
        io = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            visible = entry.isIntersecting;
            if (visible) {
              wake();
            } else {
              pause();
            }
          },
          { threshold: 0 }
        );
        io.observe(container);
      } else {
        wake();
      }

      const onResize = (): void => {
        const newW = container.clientWidth;
        const newH = container.clientHeight;
        if (newW === 0 || newH === 0) return;
        if (newW === width && newH === height) return;

        Body.setPosition(floor, {
          x: newW / 2,
          y: newH - WALL_PAD + wallThickness / 2,
        });
        Body.setPosition(leftWall, {
          x: WALL_PAD - wallThickness / 2,
          y: newH / 2,
        });
        Body.setPosition(rightWall, {
          x: newW - WALL_PAD + wallThickness / 2,
          y: newH / 2,
        });

        for (const s of states) {
          const halfW = s.width / 2;
          const halfH = s.height / 2;
          const minX = WALL_PAD + halfW;
          const maxX = Math.max(minX, newW - WALL_PAD - halfW);
          const minY = WALL_PAD + halfH;
          const maxY = Math.max(minY, newH - WALL_PAD - halfH);

          const clampedX = Math.min(Math.max(s.body.position.x, minX), maxX);
          let clampedY = s.body.position.y;
          if (clampedY > maxY) {
            clampedY = maxY;
          } else if (clampedY >= 0 && clampedY < minY) {
            clampedY = minY;
          }

          if (
            clampedX !== s.body.position.x ||
            clampedY !== s.body.position.y
          ) {
            Body.setPosition(s.body, { x: clampedX, y: clampedY });
            Body.setVelocity(s.body, { x: 0, y: 0 });
            Body.setAngularVelocity(s.body, 0);
          }
        }

        width = newW;
        height = newH;
        syncTransforms();
        wake();
      };
      const ro = new ResizeObserver(onResize);
      ro.observe(container);

      cleanup = () => {
        loopControlRef.current = null;
        pause();
        ro.disconnect();
        io?.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        container.removeEventListener("pointerdown", onPointerDown);
        Events.off(mouseConstraint, "startdrag", handleStartDrag);
        Events.off(mouseConstraint, "enddrag", handleEndDrag);
        Events.off(engine, "collisionStart", handleCollisionStart);
        detachMatterMouseListeners(mouse);
        Mouse.clearSourceEvents(mouse);
        World.clear(world, false);
        Engine.clear(engine);
      };
    })();

    return () => {
      cancelled = true;
      waitRo?.disconnect();
      cleanup?.();
    };
  }, []);

  return (
    <>
      <div
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 left-0 flex flex-wrap gap-2"
      >
        {CHIPS.map((chip) => (
          <ChipPill key={`m-${chip.label}`} chip={chip} />
        ))}
      </div>

      <div
        ref={containerRef}
        className="absolute inset-0 cursor-grab select-none"
        style={{ touchAction: "none" }}
      >
        {CHIPS.map((chip, i) => (
          <div
            key={chip.label}
            ref={(el) => {
              chipRefs.current[i] = el;
            }}
            data-stack-chip
            className="pointer-events-none absolute top-0 left-0 will-change-transform"
            style={{ transform: "translate3d(-9999px, -9999px, 0)" }}
          >
            <ChipPill chip={chip} />
          </div>
        ))}
      </div>
    </>
  );
}

function ChipPill({ chip }: { chip: Chip }): ReactNode {
  return (
    <div
      className="inline-flex items-center gap-2 p-1 pr-2 text-[15px] font-medium tracking-tight sm:text-[16px] dark:ring-1 dark:ring-white/15"
      style={{
        backgroundColor: chip.bg,
        color: chip.fg,
        borderRadius: `${CHIP_RADIUS}px`,
      }}
    >
      <span
        className="inline-flex h-8 w-8 items-center justify-center bg-white/95"
        style={{ borderRadius: `${ICON_RADIUS}px` }}
        aria-hidden="true"
      >
        <Image
          src={chip.iconUrl ?? `https://cdn.simpleicons.org/${chip.slug}`}
          alt=""
          width={18}
          height={18}
          unoptimized
          className="h-5 w-5"
          draggable={false}
        />
      </span>
      <span>{chip.label}</span>
    </div>
  );
}
