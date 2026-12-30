import { useEffect, useRef, useState } from 'react'
import styles from './Charts.module.css'

export const PALETTE = ['#DC6428', '#F2A96E', '#B5541C', '#E8C9A8', '#7A5C45', '#C9A84C']

export const inr = (n) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`

function useWidth() {
  const ref = useRef(null)
  const [w, setW] = useState(600)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    setW(Math.max(260, Math.floor(el.clientWidth)))
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.floor(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

const niceMax = (v) => {
  if (v <= 0) return 4
  const p = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / p
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * p
}

const short = (n) => {
  if (n >= 10000000) return `${(n / 10000000).toFixed(1).replace(/\.0$/, '')}Cr`
  if (n >= 100000) return `${(n / 100000).toFixed(1).replace(/\.0$/, '')}L`
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return String(Math.round(n))
}

export function AreaChart({ data, height = 260, color = '#DC6428', format = (v) => String(v), axisFormat = short, emptyText = 'No data in this period' }) {
  const [ref, width] = useWidth()
  const [hover, setHover] = useState(null)
  const pad = { l: 48, r: 14, t: 14, b: 30 }
  const pw = width - pad.l - pad.r
  const ph = height - pad.t - pad.b
  const n = data.length
  const max = niceMax(Math.max(0, ...data.map(d => d.value)))
  const empty = data.every(d => !d.value)
  const x = (i) => pad.l + (n <= 1 ? pw / 2 : (i / (n - 1)) * pw)
  const y = (v) => pad.t + ph - (v / max) * ph

  let line = ''
  data.forEach((d, i) => {
    if (i === 0) { line = `M${x(0)},${y(d.value)}`; return }
    const x0 = x(i - 1)
    const x1 = x(i)
    const mid = (x0 + x1) / 2
    line += ` C${mid},${y(data[i - 1].value)} ${mid},${y(d.value)} ${x1},${y(d.value)}`
  })
  const area = n ? `${line} L${x(n - 1)},${pad.t + ph} L${x(0)},${pad.t + ph} Z` : ''
  const ticks = [0, 1, 2, 3, 4].map(i => (max / 4) * i)
  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(pw / 70))))
  const gid = useRef(`g${Math.random().toString(36).slice(2, 8)}`).current

  const move = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const idx = n <= 1 ? 0 : Math.round(((mx - pad.l) / pw) * (n - 1))
    setHover(Math.min(n - 1, Math.max(0, idx)))
  }

  const h = hover !== null ? data[hover] : null
  const tipLeft = h ? Math.min(Math.max(x(hover) - 70, 4), width - 144) : 0

  return (
    <div ref={ref} className={styles.chartWrap} style={{ height }}>
      <svg width={width} height={height} onPointerMove={move} onPointerLeave={() => setHover(null)} className={styles.svg}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} className={styles.grid} />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className={styles.axis}>{axisFormat(t)}</text>
          </g>
        ))}
        {data.map((d, i) => (i % labelEvery === 0 ? (
          <text key={i} x={x(i)} y={height - 8} textAnchor="middle" className={styles.axis}>{d.label}</text>
        ) : null))}
        {n > 0 && <path d={area} fill={`url(#${gid})`} />}
        {n > 0 && <path d={line} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
        {n > 0 && n <= 31 && data.map((d, i) => <circle key={i} cx={x(i)} cy={y(d.value)} r="3" fill={color} className={styles.dot} />)}
        {h && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ph} className={styles.cursor} />
            <circle cx={x(hover)} cy={y(h.value)} r="5.5" fill="#fff" stroke={color} strokeWidth="2.5" />
          </g>
        )}
      </svg>
      {h && (
        <div className={styles.tip} style={{ left: tipLeft, top: 6 }}>
          <span className={styles.tipLabel}>{h.label}</span>
          <span className={styles.tipValue}>{format(h.value)}</span>
          {h.extra && <span className={styles.tipExtra}>{h.extra}</span>}
        </div>
      )}
      {empty && <div className={styles.emptyOverlay}>{emptyText}</div>}
    </div>
  )
}

export function Funnel({ steps }) {
  const top = Math.max(1, ...steps.map(s => s.value))
  return (
    <div className={styles.funnel}>
      {steps.map((s, i) => {
        const prev = i > 0 ? steps[i - 1].value : null
        const rate = prev ? Math.min(100, Math.round((s.value / prev) * 100)) : null
        return (
          <div key={s.key} className={styles.funnelStep}>
            <div className={styles.funnelHead}>
              <span className={styles.funnelLabel}>{s.label}</span>
              <span className={styles.funnelValue}>
                {s.value.toLocaleString('en-IN')}
                {rate !== null && <em className={styles.funnelRate}>{rate}% of previous</em>}
              </span>
            </div>
            <div className={styles.funnelTrack}>
              <div className={styles.funnelBar} style={{ width: `${Math.max(s.value ? 4 : 0, (s.value / top) * 100)}%`, background: PALETTE[i % PALETTE.length], opacity: 1 - i * 0.12 }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function Donut({ slices, centerLabel, centerValue, format = (v) => String(v) }) {
  const total = slices.reduce((s, x) => s + x.value, 0)
  const size = 176
  const stroke = 26
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  let offset = 0
  return (
    <div className={styles.donutWrap}>
      <div className={styles.donut}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" className={styles.donutBase} strokeWidth={stroke} />
          {total > 0 && slices.map((s, i) => {
            const len = (s.value / total) * c
            const el = (
              <circle key={s.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color || PALETTE[i % PALETTE.length]}
                strokeWidth={stroke} strokeDasharray={`${Math.max(len - 2, 0)} ${c - Math.max(len - 2, 0)}`} strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`} />
            )
            offset += len
            return el
          })}
        </svg>
        <div className={styles.donutCenter}>
          <span className={styles.donutValue}>{total > 0 ? centerValue : '0'}</span>
          <span className={styles.donutLabel}>{centerLabel}</span>
        </div>
      </div>
      <ul className={styles.legend}>
        {slices.map((s, i) => (
          <li key={s.label} className={styles.legendRow}>
            <span className={styles.swatch} style={{ background: s.color || PALETTE[i % PALETTE.length] }} />
            <span className={styles.legendName}>{s.label}</span>
            <span className={styles.legendVal}>{format(s.value)}{total > 0 && <em>{Math.round((s.value / total) * 100)}%</em>}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Columns({ items, height = 190, highlight }) {
  const max = Math.max(1, ...items.map(i => i.count))
  return (
    <div className={styles.columns} style={{ height }}>
      {items.map((it, i) => (
        <div key={it.label} className={styles.col}>
          <span className={styles.colValue}>{it.count}</span>
          <div className={styles.colTrack}>
            <div className={styles.colBar} style={{ height: `${Math.max(it.count ? 6 : 2, (it.count / max) * 100)}%`, background: i === highlight ? '#DC6428' : '#F2A96E' }} />
          </div>
          <span className={styles.colLabel}>{it.label}</span>
        </div>
      ))}
    </div>
  )
}

export function BarList({ items, format = (v) => `${v}%`, max = 100 }) {
  return (
    <div className={styles.barList}>
      {items.map((it) => (
        <div key={it.key} className={styles.barRow}>
          <div className={styles.barHead}>
            <span className={styles.barLabel} title={it.label}>{it.label}</span>
            <span className={styles.barValue}>{format(it.value)}</span>
          </div>
          <div className={styles.barTrack}>
            <div className={styles.barFill} style={{ width: `${Math.max(it.value ? 2 : 0, (it.value / max) * 100)}%`, background: it.hot ? '#B5541C' : '#DC6428' }} />
          </div>
          {it.note && <span className={styles.barNote}>{it.note}</span>}
        </div>
      ))}
    </div>
  )
}
