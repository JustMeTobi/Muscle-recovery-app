import { Pin, View } from "./types";

/*
 * Body map geometry. viewBox is 0 0 200 440, body centred on x = 100.
 * Shapes are given for the LEFT half of the picture (x < 100) and mirrored,
 * then drawn as smooth closed curves.
 *
 * Front view: the picture's left is the person's RIGHT side.
 * Back view:  the picture's left is the person's LEFT side.
 */

type Pt = [number, number];

export interface Region {
  id: string;
  view: View;
  name: string; // shown to the user
  aiName: string; // more precise wording for the AI prompt
  group: "neck" | "shoulder" | "chest" | "arm" | "core" | "back" | "hip" | "leg" | "other";
  pts: Pt[];
  mirror?: boolean; // default true
  midline?: boolean; // region touches the centre line (spine / sternum)
}

export const VIEWBOX = { w: 200, h: 440 };

const ellipsePts = (cx: number, cy: number, rx: number, ry: number, n = 14): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as Pt;
  });

const mirrorPts = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [200 - x, y] as Pt);

/** Closed Catmull-Rom spline through the points, as an SVG path. */
export function smoothPath(pts: Pt[], tension = 0.5): string {
  const n = pts.length;
  if (n < 3) return "";
  const p = (i: number) => pts[(i + n) % n];
  let d = `M${p(0)[0].toFixed(1)},${p(0)[1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    const t = tension / 3;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}

// Left half of the outline, from the top of the neck down and around to the crotch.
const OUTLINE_LEFT: Pt[] = [
  [89, 46], [86, 60], [78, 68], [62, 74], [53, 80], [49, 92], [47, 110], [44, 135],
  [41, 152], [37, 172], [33, 196], [31, 214], [28, 224], [26, 238], [31, 249], [38, 245],
  [41, 230], [43, 214], [47, 190], [51, 166], [55, 150], [59, 126], [64, 110], [66, 130],
  [69, 160], [70, 180], [66, 200], [65, 218], [66, 242], [68, 272], [71, 304], [72, 322],
  [70, 342], [71, 368], [75, 396], [77, 408], [72, 422], [78, 429], [91, 428], [91, 412],
  [90, 398], [92, 368], [94, 340], [93, 320], [95, 298], [97, 252], [100, 224],
];

export const OUTLINE = smoothPath([...OUTLINE_LEFT, ...mirrorPts(OUTLINE_LEFT).reverse()], 0.35);
export const HEAD = { cx: 100, cy: 32, rx: 13, ry: 17 };

const hand: Pt[] = [[29, 222], [41, 217], [41, 238], [33, 247], [27, 238]];
const forearm: Pt[] = [[48, 155], [42, 170], [36, 194], [34, 212], [41, 213], [46, 192], [52, 168], [55, 155]];
const upperArm: Pt[] = [[56, 112], [51, 118], [48, 138], [50, 150], [56, 149], [60, 130], [62, 114]];

export const REGIONS: Region[] = [
  // ---------- FRONT ----------
  { id: "head-front", view: "front", name: "Head / face", aiName: "head / face / jaw", group: "other", pts: ellipsePts(100, 32, 12.5, 16.5), mirror: false, midline: true },
  { id: "neck-front", view: "front", name: "Front / side of neck", aiName: "front/side of the neck (sternocleidomastoid / scalenes)", group: "neck", pts: [[89, 52], [95, 54], [97, 68], [88, 71], [85, 64]] },
  { id: "delt-front", view: "front", name: "Front shoulder (deltoid)", aiName: "front/side deltoid (front of the shoulder)", group: "shoulder", pts: [[64, 76], [56, 80], [51, 92], [52, 108], [58, 110], [63, 96], [68, 82]] },
  { id: "pec", view: "front", name: "Chest (pectorals)", aiName: "pectoralis major/minor (chest)", group: "chest", pts: [[70, 79], [98, 81], [98, 108], [82, 114], [68, 110], [64, 96]], midline: true },
  { id: "biceps", view: "front", name: "Biceps", aiName: "biceps (front of the upper arm)", group: "arm", pts: upperArm },
  { id: "forearm-front", view: "front", name: "Forearm (flexors)", aiName: "forearm flexors (palm side of the forearm)", group: "arm", pts: forearm },
  { id: "hand-front", view: "front", name: "Hand / wrist", aiName: "wrist / hand (palm side)", group: "arm", pts: hand },
  { id: "abs", view: "front", name: "Abs (rectus abdominis)", aiName: "rectus abdominis (abs)", group: "core", pts: [[88, 117], [98, 117], [98, 200], [90, 198], [87, 160]], midline: true },
  { id: "obliques", view: "front", name: "Obliques / side of ribs", aiName: "obliques / side of the ribcage", group: "core", pts: [[68, 114], [84, 117], [85, 160], [87, 196], [74, 192], [70, 176], [68, 150]] },
  { id: "hip-flexor", view: "front", name: "Hip flexors / groin", aiName: "hip flexors (iliopsoas) / front of hip / groin", group: "hip", pts: [[71, 199], [88, 201], [99, 221], [92, 230], [76, 214]] },
  { id: "quads", view: "front", name: "Quadriceps (front thigh)", aiName: "quadriceps (front of the thigh)", group: "leg", pts: [[67, 214], [80, 218], [88, 240], [90, 270], [88, 300], [80, 308], [72, 300], [68, 262]] },
  { id: "adductors", view: "front", name: "Inner thigh (adductors)", aiName: "adductors (inner thigh)", group: "leg", pts: [[90, 234], [98.5, 228], [97, 252], [94, 285], [90, 268], [89, 248]] },
  { id: "knee-front", view: "front", name: "Knee (front)", aiName: "front of the knee / kneecap", group: "leg", pts: [[73, 307], [89, 305], [91, 322], [82, 328], [73, 322]] },
  { id: "tibialis", view: "front", name: "Shin (tibialis anterior)", aiName: "tibialis anterior (shin)", group: "leg", pts: [[73, 331], [80, 331], [80, 370], [78, 398], [75, 396], [72, 360]] },
  { id: "calf-inner", view: "front", name: "Inner calf", aiName: "inner calf (medial gastrocnemius / soleus)", group: "leg", pts: [[84, 331], [92, 329], [92, 355], [90, 390], [85, 395], [82, 360]] },
  { id: "foot-front", view: "front", name: "Ankle / foot", aiName: "front of the ankle / top of the foot", group: "leg", pts: [[76, 404], [89, 404], [91, 424], [74, 425]] },

  // ---------- BACK ----------
  { id: "head-back", view: "back", name: "Back of head", aiName: "back of the head / base of the skull (suboccipitals)", group: "other", pts: ellipsePts(100, 32, 12.5, 16.5), mirror: false, midline: true },
  { id: "neck-back", view: "back", name: "Back of neck", aiName: "back of the neck (cervical extensors / splenius)", group: "neck", pts: [[91, 50], [100, 50], [100, 68], [90, 66]], midline: true },
  { id: "upper-trap", view: "back", name: "Upper trapezius", aiName: "upper trapezius (between neck and shoulder)", group: "back", pts: [[90, 62], [100, 64], [100, 78], [84, 80], [66, 78], [63, 76], [80, 70]], midline: true },
  { id: "levator", view: "back", name: "Levator scapulae (side of neck)", aiName: "levator scapulae (side/back of neck down to the top inner corner of the shoulder blade)", group: "neck", pts: [[86, 56], [90.5, 56], [89, 66], [83, 75], [78, 74], [84, 64]] },
  { id: "delt-rear", view: "back", name: "Rear shoulder (deltoid)", aiName: "rear deltoid (back of the shoulder)", group: "shoulder", pts: [[62, 79], [54, 82], [50, 94], [52, 108], [58, 110], [62, 96], [66, 85]] },
  { id: "rhomboid", view: "back", name: "Between shoulder blades (rhomboids / mid-trap)", aiName: "rhomboids / middle trapezius (between the spine and the shoulder blade)", group: "back", pts: [[87, 81], [100, 79], [100, 118], [92, 117], [86, 100]], midline: true },
  { id: "scapula", view: "back", name: "Shoulder blade (infraspinatus / teres)", aiName: "on the shoulder blade (infraspinatus / teres minor / teres major)", group: "back", pts: [[70, 83], [84, 82], [85.5, 100], [84, 116], [74, 118], [66, 108], [64, 94]] },
  { id: "lower-trap", view: "back", name: "Lower trapezius", aiName: "lower trapezius (mid-back, below the shoulder blades)", group: "back", pts: [[92, 119], [100, 119], [100, 148], [94, 138]], midline: true },
  { id: "lats", view: "back", name: "Lats (latissimus dorsi)", aiName: "latissimus dorsi (side of the back)", group: "back", pts: [[66, 112], [76, 120], [89, 122], [92, 140], [88, 164], [78, 178], [70, 172], [68, 140]] },
  { id: "triceps", view: "back", name: "Triceps", aiName: "triceps (back of the upper arm)", group: "arm", pts: upperArm },
  { id: "forearm-back", view: "back", name: "Forearm (extensors)", aiName: "forearm extensors (back of the forearm)", group: "arm", pts: forearm },
  { id: "hand-back", view: "back", name: "Hand / wrist (back)", aiName: "back of the wrist / hand", group: "arm", pts: hand },
  { id: "erector", view: "back", name: "Lower back (erector spinae)", aiName: "lumbar erector spinae (lower back, next to the spine)", group: "back", pts: [[90, 149], [100, 149], [100, 200], [87, 198], [85, 178], [88, 165]], midline: true },
  { id: "ql", view: "back", name: "Side of lower back (QL)", aiName: "quadratus lumborum (side of the lower back, above the hip)", group: "back", pts: [[71, 176], [79, 181], [86, 182], [86, 197], [70, 200]] },
  { id: "glutes", view: "back", name: "Glutes", aiName: "gluteus maximus/medius (buttock / outer hip)", group: "hip", pts: [[68, 203], [89, 203], [99, 214], [98, 240], [84, 248], [70, 240], [65, 222]] },
  { id: "hamstrings", view: "back", name: "Hamstrings (back thigh)", aiName: "hamstrings (back of the thigh)", group: "leg", pts: [[68, 246], [84, 252], [96, 248], [95, 280], [90, 304], [80, 308], [72, 300], [68, 270]] },
  { id: "knee-back", view: "back", name: "Back of knee", aiName: "back of the knee (popliteal area)", group: "leg", pts: [[73, 309], [91, 307], [91, 323], [73, 323]] },
  { id: "calves", view: "back", name: "Calves", aiName: "calf (gastrocnemius / soleus)", group: "leg", pts: [[71, 327], [82, 325], [93, 329], [93, 350], [89, 385], [80, 392], [73, 370], [70, 345]] },
  { id: "achilles", view: "back", name: "Achilles / heel", aiName: "Achilles tendon / heel", group: "leg", pts: [[77, 395], [89, 393], [91, 424], [74, 425]] },
];

export const regionById = (id: string) => REGIONS.find((r) => r.id === id);

export interface DrawnRegion {
  key: string;
  region: Region;
  d: string;
}

export function drawnRegions(view: View): DrawnRegion[] {
  const out: DrawnRegion[] = [];
  for (const r of REGIONS) {
    if (r.view !== view) continue;
    out.push({ key: r.id + "-a", region: r, d: smoothPath(r.pts) });
    if (r.mirror !== false) out.push({ key: r.id + "-b", region: r, d: smoothPath(mirrorPts(r.pts)) });
  }
  return out;
}

function bbox(r: Region, mirrored: boolean) {
  const pts = mirrored ? mirrorPts(r.pts) : r.pts;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

/** Which side of the person's body is this point on? */
export function sideOf(pin: Pick<Pin, "x" | "view">): "left" | "right" | "centre" {
  if (Math.abs(pin.x - 100) < 2.5) return "centre";
  const pictureLeft = pin.x < 100;
  if (pin.view === "back") return pictureLeft ? "left" : "right";
  return pictureLeft ? "right" : "left";
}

export function regionLabel(pin: Pin): string {
  const r = regionById(pin.regionId);
  const name = r ? r.name : "Unlabelled area";
  const side = sideOf(pin);
  return side === "centre" ? `${name} (centre)` : `${name} (${side})`;
}

/** A detailed plain-English description of where exactly a pin is. */
export function describePin(pin: Pin): string {
  const r = regionById(pin.regionId);
  const side = sideOf(pin);
  const sideTxt = side === "centre" ? "on the centre line" : `on the ${side} side`;
  if (!r) {
    return `${sideTxt}, ${pin.view} of the body, at a spot between the labelled muscle areas (about ${Math.round((pin.y / 430) * 100)}% down from the top of the head)`;
  }
  const b = bbox(r, pin.x > 100 && r.mirror !== false);
  const vy = (pin.y - b.y0) / Math.max(1, b.y1 - b.y0);
  const vert = vy < 0.33 ? "upper part" : vy > 0.66 ? "lower part" : "middle";
  const fromMid = Math.abs(pin.x - 100);
  let horiz = "";
  if (r.group === "back" || r.group === "neck" || r.group === "core" || r.group === "chest") {
    horiz = fromMid < 5 ? ", right next to the spine/centre line" : fromMid < 12 ? ", close to the spine/centre line" : fromMid < 24 ? ", a hand's width out from the centre line" : ", towards the outer edge / armpit side";
  }
  return `${r.aiName}, ${sideTxt}, ${vert} of that area${horiz}`;
}

// Muted per-group fills (like the reference picture, but calmer so highlights stand out).
export const GROUP_COLORS: Record<Region["group"], string> = {
  neck: "#5b7fa6",
  shoulder: "#4f7bb8",
  chest: "#b0595d",
  arm: "#8e6aa8",
  core: "#5c9a6b",
  back: "#5c9a6b",
  hip: "#b0595d",
  leg: "#4f7bb8",
  other: "#7a8597",
};
