import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAuth } from 'firebase/auth'
import { useAuth } from '../../context/AuthContext.jsx'
import { BookOpen, ChevronRight } from 'lucide-react'
import styles from './MyCourses.module.css'
import GlassIcon from '../../components/GlassIcon/GlassIcon.jsx'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'
const LANDING_URL = import.meta.env.VITE_LANDING_URL || '/'

export default function MyCourses() {
  const { userData } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [accessDenied, setAccessDenied] = useState(false)

  useEffect(() => {
    if (!userData) return

    const isExpired = userData?.accessExpiresAt && 
      new Date(userData.accessExpiresAt) < new Date()
    const isRevoked = userData?.hasAccess === false

    if (isExpired || isRevoked) {
      setCourse(null)
      setLoading(false)
      setAccessDenied(true)
      return
    }

    const fetchCourse = async () => {
      try {
        const token = await getAuth().currentUser.getIdToken()
        const res = await fetch(`${BACKEND_URL}/api/courses/mine`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.status === 403) {
          setAccessDenied(true)
        } else {
          const data = await res.json()
          if (data.course) setCourse(data.course)
        }
      } catch (err) {
        console.error('Fetch course error:', err)
      }
      setLoading(false)
    }
    fetchCourse()
  }, [userData])

  if (accessDenied) return (
    <div className={styles.page}>
      <div className={styles.empty}>
        <h3 style={{ color: 'var(--danger)' }}>
          {userData?.hasAccess === false ? 'Access Revoked' : 'Access Expired'}
        </h3>
        <p>
          {userData?.hasAccess === false 
            ? 'Your access has been revoked. Contact support.'
            : 'Your access period has ended. Re-enroll to continue.'
          }
        </p>
        <a href={LANDING_URL} className={styles.enrollBtn}>
          Re-Enroll Now
        </a>
      </div>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.heading}>My Courses</h2>
        <span className={styles.count}>{course ? '1' : '0'} enrolled</span>
      </div>

      {loading ? (
        <div className={styles.empty}>
          <p>Loading...</p>
        </div>
      ) : course ? (
        <div className={styles.grid}>
          <div
            className={styles.card}
            onClick={() => navigate(`/courses/${course.id}`)}
          >
            <div className={styles.thumbnail}>
              {course.thumbnailUrl ? (
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className={styles.thumbnailImg}
                  loading="lazy"
                />
              ) : (
                <GlassIcon icon={BookOpen} size={64} className={styles.thumbnailIcon} />
              )}
            </div>
            <div className={styles.cardContent}>
              <h3 className={styles.courseTitle}>{course.title}</h3>
              {(() => {
                if (!userData?.accessExpiresAt) return null
                const expiry = new Date(userData.accessExpiresAt)
                const now = new Date()
                const daysLeft = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24))
                
                if (daysLeft <= 0) return (
                  <span className={styles.expired}>Access Expired</span>
                )
                
                if (daysLeft <= 7) return (
                  <span className={styles.expiryWarning}>
                    {daysLeft} days left
                  </span>
                )
                
                return (
                  <span className={styles.expiryInfo}>
                    Valid till {expiry.toLocaleDateString('en-IN')}
                  </span>
                )
              })()}
              <p className={styles.courseDesc}>{course.description}</p>
              <div className={styles.cardFooter}>
                <div className={styles.progressWrap}>
                  <div className={styles.progressBar}>
                    <div
                      className={styles.progressFill}
                      style={{ width: `${Math.min(userData?.progress || 0, 100)}%` }}
                    />
                  </div>
                  <span className={styles.progressText}>
                    {Math.min(userData?.progress || 0, 100)}% complete
                  </span>
                </div>
                <ChevronRight size={18} className={styles.arrow} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.empty}>
          <GlassIcon icon={BookOpen} size={84} round />
          <h3>No Courses Yet</h3>
          <p>Complete your enrollment to access your course content.</p>
        </div>
      )}
    </div>
  )
}
