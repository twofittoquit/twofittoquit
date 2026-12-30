import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { BookOpen, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import { homeData } from '../../data/data.js'
import styles from './Home.module.css'
import GlassIcon from '../../components/GlassIcon/GlassIcon.jsx'

const iconMap = { BookOpen, CheckCircle, Clock, TrendingUp }

export default function Home() {
  const { userData } = useAuth()

  const totalVideos = 1 // Will be dynamic later
  const completedCount = userData?.completedChapters
    ? new Set(userData.completedChapters).size
    : 0
  const progress = Math.min(userData?.progress || 0, 100)

  const stats = [
    { icon: 'BookOpen', label: 'Enrolled Courses', value: 1 },
    { icon: 'CheckCircle', label: 'Completed Chapters', value: Math.min(completedCount, totalVideos) },
    { icon: 'Clock', label: 'Watch Time', value: `${userData?.watchTimeMinutes || 0} mins` },
    { icon: 'TrendingUp', label: 'Overall Progress', value: `${progress}%` },
  ]

  return (
    <div className={styles.page}>
      {/* Greeting */}
      <div className={styles.greeting}>
        <h2 className={styles.greetingText}>
          {homeData.greeting},{' '}
          <span className={styles.name}>
            {userData?.name?.split(' ')[0] || 'Student'}
          </span>
        </h2>
        <p className={styles.sub}>{homeData.subheading}</p>
      </div>

      {/* Stats grid */}
      <div className={styles.statsGrid}>
        {stats.map((stat, i) => {
          const Icon = iconMap[stat.icon]
          return (
            <div key={i} className={styles.statCard}>
              {Icon && <GlassIcon icon={Icon} size={48} />}
              <div className={styles.statInfo}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Continue learning */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Continue Learning</h3>
        {userData?.hasAccess !== false && 
         userData?.enrolledCourseId &&
         (!userData?.accessExpiresAt || new Date(userData.accessExpiresAt) > new Date()) ? (
          <div className={styles.courseGrid}>
            <div className={styles.courseCard}>
              <div className={styles.courseInfo}>
                <span className={styles.courseTitle}>Two Fit to Quit — Running Course</span>
                <span className={styles.courseProgress}>
                  {Math.min(userData?.progress || 0, 100)}% complete
                </span>
              </div>
              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${Math.min(userData?.progress || 0, 100)}%` }}
                />
              </div>
              <Link to={userData?.enrolledCourseId ? `/courses/${userData.enrolledCourseId}` : '/courses'} className={styles.continueBtn}>
                Continue
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <GlassIcon icon={BookOpen} size={80} round />
            <p>No courses enrolled yet.</p>
            <p className={styles.emptySubtext}>
              Complete your enrollment to access your course.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
