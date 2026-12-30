import { Users, Cake, Mountain, Footprints, CalendarDays, Salad, ShieldCheck, Repeat2, Flag, Plus, Minus, Check, X, Medal, Heart, Bike, Newspaper, Play } from "lucide-react"

const icons = {
  users: Users,
  cake: Cake,
  mountain: Mountain,
  footprints: Footprints,
  "calendar-days": CalendarDays,
  salad: Salad,
  "shield-check": ShieldCheck,
  "repeat-2": Repeat2,
  flag: Flag,
  plus: Plus,
  minus: Minus,
  check: Check,
  x: X,
  medal: Medal,
  heart: Heart,
  bike: Bike,
  newspaper: Newspaper,
  play: Play,
}

export default function GlassIcon({ name, size = 44, iconSize, variant, round = false }) {
  const Icon = icons[name] || Flag
  const cls = ["glass-icon", variant === "solid" && "glass-icon--solid", variant === "danger" && "glass-icon--danger"].filter(Boolean).join(" ")
  return (
    <span className={cls} style={{ "--gi-size": `${size}px`, borderRadius: round ? "50%" : Math.round(size * 0.3) }}>
      <Icon size={iconSize || Math.round(size * 0.46)} strokeWidth={2} />
    </span>
  )
}
