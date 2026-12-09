import { useMemo, useRef, useState } from "react";
import { drawnRegions, GROUP_COLORS, HEAD, OUTLINE, regionLabel, VIEWBOX } from "./bodyData";
import { uid } from "./storage";
import { Pin, PinKind, View } from "./types";

interface Props {
  pins: Pin[];
  onChange?: (pins: Pin[]) => void;
  readOnly?: boolean;
  initialView?: View;
  compact?: boolean; // thumbnail: no controls
}

const ZOOMS = [1, 2, 3.2];

export default function BodyMap({ pins, onChange, readOnly, initialView, compact }: Props) {
  const [view, setView] = useState<View>(initialView ?? pins[0]?.view ?? "back");
  const [kind, setKind] = useState<PinKind>("pain");
  const [zoomIdx, setZoomIdx] = useState(0);
  const [hint, setHint] = useState<string>("");
  const svgRef = useRef<SVGSVGElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const downAt = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);

  const regions = useMemo(() => drawnRegions(view), [view]);
  const viewPins = pins.filter((p) => p.view === view);
  const zoom = ZOOMS[zoomIdx];

  // Which drawn shapes (left or right copy) contain a pin, for highlighting.
  const hit = useMemo(() => {
    const m = new Map<string, PinKind>();
    for (const p of viewPins) {
      const key = p.regionId + (p.x <= 100 ? "-a" : "-b");
      const alt = p.regionId + "-a"; // non-mirrored regions only have "-a"
      const k = regions.some((r) => r.key === key) ? key : alt;
      if (m.get(k) !== "pain") m.set(k, p.kind);
    }
    return m;
  }, [viewPins, regions]);

  function handleTap(e: React.PointerEvent<SVGSVGElement>) {
    if (readOnly || !onChange || !svgRef.current) return;
    // Ignore the end of a scroll/pan gesture: only a real tap places a pin.
    const d = downAt.current;
    const el = scrollRef.current;
    if (d && (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8 ||
        (el && (Math.abs(el.scrollLeft - d.sl) > 4 || Math.abs(el.scrollTop - d.st) > 4)))) return;
    const target = e.target as Element;
    const regionEl = target.closest("[data-region]");
    const onBody = regionEl || target.closest("[data-body]");
    if (!onBody) return;

    const pt = svgRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svgRef.current.getScreenCTM();
    if (!ctm) return;
    const { x, y } = pt.matrixTransform(ctm.inverse());

    // Tapping on an existing pin removes it.
    const near = viewPins.find((p) => Math.hypot(p.x - x, p.y - y) < 5 / Math.sqrt(zoom));
    if (near) {
      onChange(pins.filter((p) => p.id !== near.id));
      setHint("Pin removed");
      return;
    }
    const pin: Pin = {
      id: uid(),
      view,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      kind,
      regionId: regionEl?.getAttribute("data-region") ?? "unknown",
    };
    onChange([...pins, pin]);
    setHint(regionLabel(pin));
  }

  function changeZoom(dir: number) {
    const next = Math.max(0, Math.min(ZOOMS.length - 1, zoomIdx + dir));
    if (next === zoomIdx) return;
    const el = scrollRef.current;
    // keep the centre of what you're looking at in place
    let cx = el ? (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth : 0.5;
    let cy = el ? (el.scrollTop + el.clientHeight / 2) / el.scrollHeight : 0.3;
    if (zoomIdx === 0) {
      // zooming in from the full body: focus on the last pin, or the upper body
      const last = viewPins[viewPins.length - 1];
      cx = last ? last.x / VIEWBOX.w : 0.5;
      cy = last ? last.y / VIEWBOX.h : 0.22;
    }
    setZoomIdx(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.scrollLeft = cx * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = cy * el.scrollHeight - el.clientHeight / 2;
    });
  }

  const pinR = 4.2 / Math.sqrt(zoom);

  return (
    <div className={`bodymap ${compact ? "compact" : ""}`}>
      {!compact && <div className="bodymap-toolbar">
        <div className="seg">
          <button className={view === "front" ? "on" : ""} onClick={() => setView("front")}>Front</button>
          <button className={view === "back" ? "on" : ""} onClick={() => setView("back")}>Back</button>
        </div>
        <div className="seg">
          <button aria-label="Zoom out" onClick={() => changeZoom(-1)} disabled={zoomIdx === 0}>−</button>
          <button aria-label="Zoom in" onClick={() => changeZoom(1)} disabled={zoomIdx === ZOOMS.length - 1}>+</button>
        </div>
      </div>}

      {!readOnly && (
        <div className="seg kind-toggle">
          <button className={kind === "pain" ? "on pain" : ""} onClick={() => setKind("pain")}>
            <span className="dot pain" /> Where it hurts
          </button>
          <button className={kind === "spread" ? "on spread" : ""} onClick={() => setKind("spread")}>
            <span className="dot spread" /> Spreads to
          </button>
        </div>
      )}

      <div className="bodymap-scroll" ref={scrollRef}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEWBOX.w} ${VIEWBOX.h}`}
          style={{ width: compact ? "100%" : `calc(${zoom} * min(100%, 31vh))` }}
          onPointerDown={(e) => {
            const el = scrollRef.current;
            downAt.current = { x: e.clientX, y: e.clientY, sl: el?.scrollLeft ?? 0, st: el?.scrollTop ?? 0 };
          }}
          onPointerUp={handleTap}
          role="img"
          aria-label={`Body map, ${view} view`}
        >
          <text x="6" y="12" className="map-side">{view === "front" ? "R" : "L"}</text>
          <text x="188" y="12" className="map-side">{view === "front" ? "L" : "R"}</text>
          <path d={OUTLINE} className="silhouette" data-body="1" />
          <ellipse cx={HEAD.cx} cy={HEAD.cy} rx={HEAD.rx} ry={HEAD.ry} className="silhouette" data-body="1" />
          {regions.map(({ key, region, d }) => {
            const k = hit.get(key);
            return (
              <path
                key={key}
                d={d}
                data-region={region.id}
                className={`muscle ${k ? "hit-" + k : ""}`}
                style={{ fill: k ? undefined : GROUP_COLORS[region.group] }}
              >
                <title>{region.name}</title>
              </path>
            );
          })}
          {view === "back" && <line x1="100" y1="52" x2="100" y2="200" className="spine" />}
          {viewPins.map((p) =>
            p.kind === "pain" ? (
              <g key={p.id} className="pin">
                <circle cx={p.x} cy={p.y} r={pinR * 1.9} className="pin-halo" />
                <circle cx={p.x} cy={p.y} r={pinR} className="pin-pain" />
              </g>
            ) : (
              <circle key={p.id} cx={p.x} cy={p.y} r={pinR} className="pin pin-spread" />
            ),
          )}
        </svg>
      </div>

      {!readOnly && (
        <p className="map-hint">
          {hint || "Tap the exact spot. Tap a pin again to remove it. Use + to zoom in."}
        </p>
      )}
    </div>
  );
}
