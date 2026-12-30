import { Video, Calendar } from 'lucide-react'
import { liveSessionsData } from '../../data/data.js'
import styles from './LiveSessions.module.css'
import GlassIcon from '../../components/GlassIcon/GlassIcon.jsx'

export default function LiveSessions() {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.heading}>{liveSessionsData.heading}</h2>
        <p className={styles.sub}>{liveSessionsData.subheading}</p>
      </div>

      {/* Upcoming */}
      <div className={styles.section}>
        <div className={styles.empty}>
          <GlassIcon icon={Calendar} size={80} round />
          <p>{liveSessionsData.empty}</p>
        </div>
      </div>

      {/* Past recordings */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>{liveSessionsData.pastHeading}</h3>
        <div className={styles.empty}>
          <GlassIcon icon={Video} size={80} round />
          <p>{liveSessionsData.pastEmpty}</p>
        </div>
      </div>
    </div>
  )
}
