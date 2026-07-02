import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowUp, Download, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  lineIdsToBullets,
  mbtaLines,
  mtaRoutes,
  routeIdsToBullets,
  signDimensions,
  sourceNotes,
} from "./data/designTokens";
import { findStation, stationsByAgency } from "./data/stations";
import { downloadSignPng, exportedPixelSize } from "./render/exportPng";
import { renderSignSvg } from "./render/renderSign";
import type { Agency, RouteBullet, SignConfig, SignStyle } from "./types";

const defaultStationId = "mta-14-union-square";
const defaultDimensionsKey = "platformWide";

function App() {
  const [sourceAgency, setSourceAgency] = useState<Agency>("mta");
  const [style, setStyle] = useState<SignStyle>("mbta");
  const [stationId, setStationId] = useState(defaultStationId);
  const [stationName, setStationName] = useState("14 Street - Union Square");
  const [lineColor, setLineColor] = useState(mbtaLines[0].color);
  const [routeBullets, setRouteBullets] = useState<RouteBullet[]>(routeIdsToBullets(["L", "N", "Q", "R", "4", "5", "6"]));
  const [customBullet, setCustomBullet] = useState<RouteBullet>({
    label: "B",
    color: mbtaLines[0].color,
    foreground: "#FFFFFF",
  });
  const [dimensionsKey, setDimensionsKey] = useState(defaultDimensionsKey);
  const [exportScale, setExportScale] = useState(3);
  const [status, setStatus] = useState("");

  const stationOptions = sourceAgency === "custom" ? [] : stationsByAgency(sourceAgency);
  const dimensions = signDimensions[dimensionsKey];
  const config: SignConfig = {
    style,
    stationName,
    lineColor,
    routeBullets,
    dimensions,
    exportScale,
  };

  const svg = useMemo(() => renderSignSvg(config), [config]);
  const pixelSize = exportedPixelSize(config);

  const applyStation = (id: string) => {
    setStationId(id);
    const station = findStation(id);
    if (!station) return;

    setStationName(station.name);
    if (station.lines[0]) {
      const line = mbtaLines.find((item) => item.id === station.lines[0]);
      if (line) setLineColor(line.color);
    }
    setRouteBullets(station.agency === "mbta" ? lineIdsToBullets(station.lines) : routeIdsToBullets(station.routes ?? []));
  };

  const changeAgency = (agency: Agency) => {
    setSourceAgency(agency);
    if (agency === "custom") {
      setStationId("");
      return;
    }
    const first = stationsByAgency(agency)[0];
    if (first) applyStation(first.id);
  };

  const addRouteToken = (routeId: string) => {
    setRouteBullets((current) => [...current, ...routeIdsToBullets([routeId])]);
  };

  const addCustomBullet = () => {
    const label = customBullet.label.trim();
    if (!label) return;
    setRouteBullets((current) => [...current, { ...customBullet, label: label.slice(0, 4).toUpperCase() }]);
  };

  const updateRouteBullet = (index: number, patch: Partial<RouteBullet>) => {
    setRouteBullets((current) =>
      current.map((bullet, bulletIndex) => (bulletIndex === index ? { ...bullet, ...patch } : bullet)),
    );
  };

  const moveRouteBullet = (index: number, direction: -1 | 1) => {
    setRouteBullets((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      const [bullet] = next.splice(index, 1);
      next.splice(nextIndex, 0, bullet);
      return next;
    });
  };

  const removeRouteBullet = (index: number) => {
    setRouteBullets((current) => current.filter((_, bulletIndex) => bulletIndex !== index));
  };

  const resetExample = () => {
    setSourceAgency("mta");
    setStyle("mbta");
    setDimensionsKey(defaultDimensionsKey);
    setExportScale(3);
    applyStation(defaultStationId);
  };

  const exportPng = async () => {
    setStatus("Preparing PNG...");
    try {
      await downloadSignPng(config);
      setStatus(`Exported ${pixelSize.width} x ${pixelSize.height}px PNG.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to export PNG.");
    }
  };

  return (
    <main className="app-shell">
      <section className="workspace" aria-label="Sign generator">
        <aside className="control-panel">
          <div className="brand-block">
            <p className="eyebrow">Wrong Sign Generator</p>
            <h1>Transit signs, swapped.</h1>
          </div>

          <div className="field-group">
            <label>Source agency</label>
            <div className="segmented">
              {(["mta", "mbta", "custom"] as Agency[]).map((agency) => (
                <button
                  key={agency}
                  className={sourceAgency === agency ? "active" : ""}
                  onClick={() => changeAgency(agency)}
                  type="button"
                >
                  {agency.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <label>Output style</label>
            <div className="segmented">
              {(["mbta", "mta"] as SignStyle[]).map((item) => (
                <button
                  key={item}
                  className={style === item ? "active" : ""}
                  onClick={() => setStyle(item)}
                  type="button"
                >
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {sourceAgency !== "custom" && (
            <div className="field-group">
              <label htmlFor="station">Station preset</label>
              <select id="station" value={stationId} onChange={(event) => applyStation(event.target.value)}>
                {stationOptions.map((station) => (
                  <option key={station.id} value={station.id}>
                    {station.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="field-group">
            <label htmlFor="station-name">Station name</label>
            <input
              id="station-name"
              value={stationName}
              onChange={(event) => setStationName(event.target.value)}
              placeholder="Station name"
            />
          </div>

          <div className="field-group">
            <label>MBTA panel color</label>
            <div className="swatch-grid">
              {mbtaLines.map((line) => (
                <button
                  key={line.id}
                  className={lineColor === line.color ? "swatch selected" : "swatch"}
                  onClick={() => setLineColor(line.color)}
                  style={{ background: line.color, color: line.foreground }}
                  title={line.label}
                  type="button"
                >
                  {line.label.replace(" Line", "")}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <label>MTA route bullets</label>
            <div className="route-grid">
              {mtaRoutes.map((route) => (
                <button
                  key={route.id}
                  className="route active"
                  onClick={() => addRouteToken(route.id)}
                  style={{ "--route-bg": route.color, "--route-fg": route.foreground } as CSSProperties}
                  title={`Add ${route.label}`}
                  type="button"
                >
                  {route.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <label>Custom bullet</label>
            <div className="custom-bullet-row">
              <input
                aria-label="Custom bullet label"
                value={customBullet.label}
                maxLength={4}
                onChange={(event) => setCustomBullet((current) => ({ ...current, label: event.target.value }))}
              />
              <input
                aria-label="Custom bullet background"
                type="color"
                value={customBullet.color}
                onChange={(event) => setCustomBullet((current) => ({ ...current, color: event.target.value }))}
              />
              <input
                aria-label="Custom bullet text color"
                type="color"
                value={customBullet.foreground}
                onChange={(event) => setCustomBullet((current) => ({ ...current, foreground: event.target.value }))}
              />
              <button className="icon-button compact" type="button" onClick={addCustomBullet} title="Add custom bullet">
                <Plus size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="field-group">
            <label>Bullet order</label>
            <div className="bullet-list">
              {routeBullets.map((bullet, index) => (
                <div className="bullet-row" key={`${bullet.label}-${bullet.color}-${index}`}>
                  <span
                    className="route active"
                    style={{ "--route-bg": bullet.color, "--route-fg": bullet.foreground } as CSSProperties}
                  >
                    {bullet.label}
                  </span>
                  <input
                    aria-label={`Bullet ${index + 1} label`}
                    value={bullet.label}
                    maxLength={4}
                    onChange={(event) => updateRouteBullet(index, { label: event.target.value.toUpperCase() })}
                  />
                  <input
                    aria-label={`Bullet ${index + 1} background`}
                    type="color"
                    value={bullet.color}
                    onChange={(event) => updateRouteBullet(index, { color: event.target.value })}
                  />
                  <input
                    aria-label={`Bullet ${index + 1} text color`}
                    type="color"
                    value={bullet.foreground}
                    onChange={(event) => updateRouteBullet(index, { foreground: event.target.value })}
                  />
                  <button
                    className="icon-button compact"
                    type="button"
                    onClick={() => moveRouteBullet(index, -1)}
                    disabled={index === 0}
                    title="Move bullet up"
                  >
                    <ArrowUp size={16} aria-hidden="true" />
                  </button>
                  <button
                    className="icon-button compact"
                    type="button"
                    onClick={() => moveRouteBullet(index, 1)}
                    disabled={index === routeBullets.length - 1}
                    title="Move bullet down"
                  >
                    <ArrowDown size={16} aria-hidden="true" />
                  </button>
                  <button
                    className="icon-button compact"
                    type="button"
                    onClick={() => removeRouteBullet(index)}
                    title="Remove bullet"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="field-row">
            <div className="field-group">
              <label htmlFor="dimensions">Preview size</label>
              <select id="dimensions" value={dimensionsKey} onChange={(event) => setDimensionsKey(event.target.value)}>
                <option value="platformWide">Wide platform</option>
                <option value="platformStandard">Standard</option>
                <option value="compact">Compact</option>
              </select>
            </div>
            <div className="field-group">
              <label htmlFor="scale">PNG scale</label>
              <input
                id="scale"
                type="number"
                min="1"
                max="6"
                value={exportScale}
                onChange={(event) => setExportScale(Number(event.target.value))}
              />
            </div>
          </div>

          <div className="actions">
            <button className="primary" type="button" onClick={exportPng}>
              <Download size={18} aria-hidden="true" />
              Download PNG
            </button>
            <button className="icon-button" type="button" onClick={resetExample} title="Reset example">
              <RotateCcw size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="status" aria-live="polite">
            {status || `${pixelSize.width} x ${pixelSize.height}px export`}
          </p>
        </aside>

        <section className="preview-panel">
          <div className="preview-frame">
            <div
              className="sign-preview"
              aria-label={`${stationName} ${style.toUpperCase()} style sign preview`}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>
          <details className="source-notes">
            <summary>Source notes</summary>
            <ul>
              {sourceNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </details>
        </section>
      </section>
    </main>
  );
}

export default App;
