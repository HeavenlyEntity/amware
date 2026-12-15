/* Measured line drawings for the /work project sheets.

   Drawn at 1:1: one SVG unit is one CSS pixel at the width passed in, so
   lettering stays 12px at every breakpoint. The sheet renders a desktop and
   a phone copy from the same parameters and lets CSS pick one, instead of
   scaling one drawing by its viewBox.

   Three line weights (0.75 / 1.5 / 2.25), butt caps, mitre joins. Signal
   colour is spent only on dimensions. */

const FINE = 0.75
const MEDIUM = 1.5
const HEAVY = 2.25
const PAD = 40
/* JetBrains Mono at 12px is 7.2px a glyph; the label tracking adds 0.72. */
const CHAR = 7.92

function wrap(text, width) {
  const max = Math.max(4, Math.floor(width / CHAR))
  const words = String(text).toUpperCase().split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (next.length > max && line) {
      lines.push(line)
      line = w
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

/* Text named in place, centred on (cx, cy). */
function Lettering({ cx, cy, text, width }) {
  const lines = wrap(text, width)
  const top = cy - ((lines.length - 1) * 16) / 2
  return (
    <text
      className="wk-letter"
      x={cx}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {lines.map((l, i) => (
        <tspan key={i} x={cx} y={top + i * 16}>
          {l}
        </tspan>
      ))}
    </text>
  )
}

/* A horizontal dimension: extension lines from `from`, 45 degree ticks, the
   numeral centred 5px above the line. */
function DimH({ x1, x2, y, from, value }) {
  const out = y > from ? 1 : -1
  const fits = x2 - x1 >= String(value).length * CHAR + 12
  return (
    <g className="wk-dim">
      <path
        strokeWidth={FINE}
        d={`M${x1} ${from + 6 * out}V${y + 6 * out}M${x2} ${from + 6 * out}V${
          y + 6 * out
        }M${x1} ${y}H${x2}`}
      />
      <path
        strokeWidth={MEDIUM}
        d={`M${x1 - 4} ${y + 4}l8 -8M${x2 - 4} ${y + 4}l8 -8`}
      />
      <text
        className="wk-num"
        x={fits ? (x1 + x2) / 2 : x2 + 10}
        y={fits ? y - 5 : y + 4}
        textAnchor={fits ? 'middle' : 'start'}
      >
        {value}
      </text>
    </g>
  )
}

function DimV({ x, y1, y2, from, value }) {
  const out = x > from ? 1 : -1
  return (
    <g className="wk-dim">
      <path
        strokeWidth={FINE}
        d={`M${from + 6 * out} ${y1}H${x + 6 * out}M${from + 6 * out} ${y2}H${
          x + 6 * out
        }M${x} ${y1}V${y2}`}
      />
      <path
        strokeWidth={MEDIUM}
        d={`M${x - 4} ${y1 + 4}l8 -8M${x - 4} ${y2 + 4}l8 -8`}
      />
      <text
        className="wk-num"
        x={x + 5}
        y={(y1 + y2) / 2}
        textAnchor="middle"
        transform={`rotate(90 ${x + 5} ${(y1 + y2) / 2})`}
      >
        {value}
      </text>
    </g>
  )
}

function Svg({ width, height, title, desc, children, className = '' }) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  return (
    <svg
      className={`wk-drawing ${className}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={`${id}-t ${id}-d`}
    >
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{desc}</desc>
      {children}
    </svg>
  )
}

/* Stages named in place, joined by connectors. Horizontal on a sheet,
   stacked on a phone. */
export function FlowDrawing({ stages, measure, width, desc, title }) {
  const n = stages.length
  const vertical = width < 600
  if (!vertical) {
    const gap = 48
    const boxW = Math.floor((width - 2 * PAD - (n - 1) * gap) / n)
    const boxH = 96
    const y0 = PAD + 8
    const xs = stages.map((_, i) => PAD + i * (boxW + gap))
    const height = y0 + boxH + (measure ? 72 : 0) + PAD
    const outline = xs
      .map((x) => `M${x} ${y0}h${boxW}v${boxH}h${-boxW}Z`)
      .join('')
    const links = xs
      .slice(0, -1)
      .map(
        (x) =>
          `M${x + boxW} ${y0 + boxH / 2}h${gap - 2}M${x + boxW + gap - 8} ${
            y0 + boxH / 2 - 5
          }l6 5l-6 5`
      )
      .join('')
    return (
      <Svg width={width} height={height} title={title} desc={desc}>
        <path
          className="wk-line wk-draw"
          strokeWidth={HEAVY}
          d={outline}
          pathLength={1}
        />
        <path className="wk-line wk-late" strokeWidth={MEDIUM} d={links} />
        {stages.map((s, i) => (
          <Lettering
            key={s}
            cx={xs[i] + boxW / 2}
            cy={y0 + boxH / 2}
            text={s}
            width={boxW - 16}
          />
        ))}
        {measure ? (
          <DimH
            x1={xs[measure.from]}
            x2={xs[measure.to] + boxW}
            y={y0 + boxH + 32}
            from={y0 + boxH}
            value={measure.value}
          />
        ) : null}
      </Svg>
    )
  }
  const gap = 32
  const boxH = 56
  const boxW = width - 2 * PAD - (measure ? 40 : 0)
  const x0 = PAD + (measure ? 40 : 0)
  const ys = stages.map((_, i) => PAD + i * (boxH + gap))
  const height = ys[n - 1] + boxH + PAD
  const outline = ys
    .map((y) => `M${x0} ${y}h${boxW}v${boxH}h${-boxW}Z`)
    .join('')
  const links = ys
    .slice(0, -1)
    .map(
      (y) =>
        `M${x0 + boxW / 2} ${y + boxH}v${gap - 2}M${x0 + boxW / 2 - 5} ${
          y + boxH + gap - 8
        }l5 6l5 -6`
    )
    .join('')
  return (
    <Svg width={width} height={height} title={title} desc={desc}>
      <path
        className="wk-line wk-draw"
        strokeWidth={HEAVY}
        d={outline}
        pathLength={1}
      />
      <path className="wk-line wk-late" strokeWidth={MEDIUM} d={links} />
      {stages.map((s, i) => (
        <Lettering
          key={s}
          cx={x0 + boxW / 2}
          cy={ys[i] + boxH / 2}
          text={s}
          width={boxW - 16}
        />
      ))}
      {measure ? (
        <DimV
          x={x0 - 24}
          y1={ys[measure.from]}
          y2={ys[measure.to] + boxH}
          from={x0}
          value={measure.value}
        />
      ) : null}
    </Svg>
  )
}

/* A measured before and after. Solid hatched bar to the low end of a range,
   hidden outline on to the high end; an optional hidden capacity outline. */
export function BarsDrawing({ bars, scaleMax, capacity, width, desc, title }) {
  const k = (width - 2 * PAD - 48) / scaleMax
  const barH = 32
  const top = PAD + (capacity ? 40 : 8)
  const rowH = 104
  const height = top + bars.length * rowH + PAD - 24
  const x0 = PAD
  return (
    <Svg width={width} height={height} title={title} desc={desc}>
      {capacity ? (
        <DimH
          x1={x0}
          x2={x0 + capacity * k}
          y={PAD + 8}
          from={top + 16}
          value={String(capacity)}
        />
      ) : null}
      {bars.map((b, i) => {
        const y = top + 16 + i * rowH
        const solid = Math.round(b.min * k)
        const full = Math.round(b.max * k)
        return (
          <g key={b.label}>
            <text className="wk-letter" x={x0} y={y - 10}>
              {b.label.toUpperCase()}
            </text>
            {capacity ? (
              <rect
                className="wk-line wk-hidden"
                strokeWidth={FINE}
                x={x0}
                y={y}
                width={Math.round(capacity * k)}
                height={barH}
              />
            ) : null}
            <rect
              x={x0}
              y={y}
              width={solid}
              height={barH}
              fill="url(#wk-hatch)"
              className="wk-late"
            />
            <rect
              className="wk-line wk-draw"
              strokeWidth={HEAVY}
              x={x0}
              y={y}
              width={solid}
              height={barH}
              pathLength={1}
            />
            {full > solid ? (
              <rect
                className="wk-line wk-hidden"
                strokeWidth={FINE}
                x={x0 + solid}
                y={y}
                width={full - solid}
                height={barH}
              />
            ) : null}
            <DimH
              x1={x0}
              x2={x0 + full}
              y={y + barH + 24}
              from={y + barH}
              value={b.min === b.max ? String(b.max) : `${b.min}–${b.max}`}
            />
          </g>
        )
      })}
    </Svg>
  )
}

/* One real fork: the option taken in a heavy continuous line, the option
   not taken as a hidden (dashed) line to a dashed box. */
export function ForkDrawing({ taken, notTaken, width, title, desc }) {
  const boxW = Math.min(240, Math.floor((width - 2 * PAD) * 0.42))
  const boxH = 64
  const height = 2 * PAD + 2 * boxH + 64
  const startX = PAD
  const midY = height / 2
  const splitX = startX + Math.floor((width - 2 * PAD - boxW) * 0.35)
  const boxX = width - PAD - boxW
  const yTop = PAD
  const yBot = height - PAD - boxH
  return (
    <Svg width={width} height={height} title={title} desc={desc}>
      <circle className="wk-dot" cx={startX + 3} cy={midY} r={2.5} />
      <path
        className="wk-line wk-draw"
        strokeWidth={HEAVY}
        pathLength={1}
        d={`M${startX} ${midY}H${splitX}V${
          yTop + boxH / 2
        }H${boxX}M${boxX} ${yTop}h${boxW}v${boxH}h${-boxW}Z`}
      />
      <path
        className="wk-line wk-hidden wk-late"
        strokeWidth={FINE}
        d={`M${splitX} ${midY}V${
          yBot + boxH / 2
        }H${boxX}M${boxX} ${yBot}h${boxW}v${boxH}h${-boxW}Z`}
      />
      <Lettering
        cx={boxX + boxW / 2}
        cy={yTop + boxH / 2}
        text={taken}
        width={boxW - 16}
      />
      <Lettering
        cx={boxX + boxW / 2}
        cy={yBot + boxH / 2}
        text={notTaken}
        width={boxW - 16}
      />
      <text
        className="wk-letter wk-quiet"
        x={splitX + 12}
        y={yTop + boxH / 2 - 10}
      >
        TAKEN
      </text>
      <text
        className="wk-letter wk-quiet"
        x={splitX + 12}
        y={yBot + boxH / 2 - 10}
      >
        NOT TAKEN
      </text>
    </Svg>
  )
}

/* Hatch patterns, defined once per page and referenced by id. */
export function HatchDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{ position: 'absolute' }}
    >
      <defs>
        <pattern
          id="wk-hatch"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="var(--wk-ink)"
            strokeWidth={FINE}
          />
        </pattern>
      </defs>
    </svg>
  )
}

/* Renders one drawing three times from the same parameters (sheet,
   tablet, phone) and lets CSS show one, so lettering never shrinks. */
export function SheetDrawing({ spec, title, widths = [752, 640, 343] }) {
  const Drawing =
    spec.kind === 'bars'
      ? BarsDrawing
      : spec.kind === 'fork'
      ? ForkDrawing
      : FlowDrawing
  const [wide, mid, narrow] = widths
  return (
    <>
      <div className="wk-only-wide">
        <Drawing {...spec} width={wide} title={title} />
      </div>
      <div className="wk-only-mid">
        <Drawing {...spec} width={mid} title={`${title}, tablet`} />
      </div>
      <div className="wk-only-narrow">
        <Drawing {...spec} width={narrow} title={`${title}, phone`} />
      </div>
    </>
  )
}
