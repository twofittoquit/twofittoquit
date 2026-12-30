export default function GlassIcon({ icon: Icon, size = 44, iconSize, variant, round = false, className = '' }) {
  const cls = [
    'glass-icon',
    variant === 'solid' && 'glass-icon--solid',
    variant === 'danger' && 'glass-icon--danger',
    className,
  ].filter(Boolean).join(' ')
  return (
    <span
      className={cls}
      style={{ '--gi-size': `${size}px`, borderRadius: round ? '50%' : Math.round(size * 0.3) }}
    >
      <Icon size={iconSize || Math.round(size * 0.46)} strokeWidth={2} />
    </span>
  )
}
