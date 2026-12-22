/**
 * Rolls the page over one shared cylinder as it leaves through the top of the
 * screen. Content arriving from below is left exactly as laid out.
 *
 * A point's place on the drum depends only on where it is on screen, so blocks
 * next to each other stay joined and section boundaries do not matter. Layout is
 * untouched: each face is measured on its untransformed outer box and only the
 * inner element moves.
 */

export type DrumFaceElements = {
  outer: HTMLElement;
  inner: HTMLElement;
};

type Drum = {
  height: number;
  centerX: number;
  radius: number;
  /** Distance above the screen centre where the curve starts. */
  flat: number;
  maxAngle: number;
};

type FaceStyle = {
  transform: string;
  transformOrigin: string;
  opacity: string;
  pointerEvents: string;
};

const PERSPECTIVE_PX = 1400;
const MOBILE_BREAKPOINT = 768;
/** Surface angle at the top edge of the screen. */
const EDGE_ANGLE_DESKTOP = (46 * Math.PI) / 180;
const EDGE_ANGLE_MOBILE = (30 * Math.PI) / 180;
/** Angle at which the surface has turned out of sight. */
const MAX_ANGLE = (72 * Math.PI) / 180;
/** The curve starts this far above the centre, as a share of the height. */
const FLAT = 0.1;
/** Scroll distance (share of the height) over which the page top curls up. */
const TOP_RAMP = 0.45;
/** Faces taller than this share of the screen follow only a slice of the drum. */
const MAX_SPAN = 0.7;
/** Below this opacity a face no longer takes clicks. */
const CLICKABLE_OPACITY = 0.15;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Where the point `y` px from the screen centre sits on the drum. */
function project(
  y: number,
  drum: Drum
): { y: number; z: number; angle: number } {
  const arc = -y - drum.flat;
  if (arc <= 0) return { y, z: 0, angle: 0 };

  const angle = Math.min(arc / drum.radius, drum.maxAngle);
  // Past the last visible angle the surface carries on as a straight tangent.
  const tail = Math.max(0, arc - drum.radius * drum.maxAngle);

  return {
    y: -(drum.flat + drum.radius * Math.sin(angle) + tail * Math.cos(angle)),
    z: -(drum.radius * (1 - Math.cos(angle)) + tail * Math.sin(angle)),
    angle,
  };
}

/** The transform that lays a box on the drum, or `null` if it lies flat. */
function placeOnDrum(rect: DOMRect, drum: Drum): FaceStyle | null {
  // Faces that are not displayed have no box.
  if (rect.height === 0) return null;

  const half = drum.height / 2;
  const bottom = rect.bottom - half;

  // Wholly past the visible arc: leave it off screen. Transforming it would
  // project an invisible box back into view, on top of what can be seen.
  if (bottom <= -(drum.flat + drum.radius * drum.maxAngle)) return null;

  // The face becomes the chord between two points of the drum, anchored on its
  // bottom edge so it stays joined to the content still to come. A tall face
  // uses only its lowest slice, so it stays flat while most of it is being read.
  const span = Math.min(rect.height, drum.height * MAX_SPAN);
  const start = bottom - span;
  const from = project(start, drum);
  if (from.z === 0) return null;
  const to = project(bottom, drum);

  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const middle = start + span / 2;
  const focus = clamp(0, start + span * 0.25, start + span * 0.75);
  const turned = project(focus, drum).angle / drum.maxAngle;
  const opacity = clamp(1 - turned * turned, 0, 1);

  return {
    // The screen centre is the vanishing point shared by every face.
    transformOrigin: `${(drum.centerX - rect.left).toFixed(1)}px ${(half - rect.top).toFixed(1)}px`,
    transform: [
      `perspective(${PERSPECTIVE_PX}px)`,
      `translate3d(0, ${((from.y + to.y) / 2).toFixed(1)}px, ${((from.z + to.z) / 2).toFixed(1)}px)`,
      `rotateX(${Math.atan2(dz, dy).toFixed(4)}rad)`,
      `scaleY(${(Math.hypot(dy, dz) / span).toFixed(4)})`,
      `translateY(${(-middle).toFixed(1)}px)`,
    ].join(" "),
    opacity: opacity.toFixed(3),
    pointerEvents: opacity < CLICKABLE_OPACITY ? "none" : "",
  };
}

function measureDrum(): Drum {
  const height = window.innerHeight;
  const width = document.documentElement.clientWidth;
  const flat = height * FLAT;
  const edgeAngle =
    width < MOBILE_BREAKPOINT ? EDGE_ANGLE_MOBILE : EDGE_ANGLE_DESKTOP;
  // The curve eases in from the page top, which is flat while scroll rests there.
  const eased = clamp(window.scrollY / (height * TOP_RAMP), 0, 1);

  return {
    height,
    centerX: width / 2,
    radius: (height / 2 - flat) / edgeAngle,
    flat: flat + (height / 2 - flat) * (1 - eased),
    maxAngle: MAX_ANGLE,
  };
}

function paint(inner: HTMLElement, style: FaceStyle | null): void {
  inner.style.transformOrigin = style?.transformOrigin ?? "";
  inner.style.transform = style?.transform ?? "";
  inner.style.opacity = style?.opacity ?? "";
  inner.style.pointerEvents = style?.pointerEvents ?? "";
}

const faces = new Set<DrumFaceElements>();
let frame = 0;
let observer: ResizeObserver | null = null;

function render(): void {
  frame = 0;
  const drum = measureDrum();

  // Read every box before writing any style, to avoid layout thrashing.
  const styles = Array.from(faces, (face) => ({
    inner: face.inner,
    // Never bend something the keyboard user is currently on.
    style: face.outer.querySelector(":focus-visible")
      ? null
      : placeOnDrum(face.outer.getBoundingClientRect(), drum),
  }));

  for (const { inner, style } of styles) paint(inner, style);
}

function schedule(): void {
  if (frame === 0) frame = requestAnimationFrame(render);
}

function start(): void {
  // Page height changes (route content, images) move every face.
  observer = new ResizeObserver(schedule);
  observer.observe(document.body);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  document.addEventListener("focusin", schedule);
  document.addEventListener("focusout", schedule);
}

function stop(): void {
  cancelAnimationFrame(frame);
  frame = 0;
  observer?.disconnect();
  observer = null;
  window.removeEventListener("scroll", schedule);
  window.removeEventListener("resize", schedule);
  document.removeEventListener("focusin", schedule);
  document.removeEventListener("focusout", schedule);
}

/** Puts a face on the drum. Returns the function that takes it off again. */
export function addDrumFace(face: DrumFaceElements): () => void {
  if (faces.size === 0) start();
  faces.add(face);
  observer?.observe(face.outer);
  schedule();

  return () => {
    faces.delete(face);
    observer?.unobserve(face.outer);
    paint(face.inner, null);
    if (faces.size === 0) stop();
    else schedule();
  };
}
