import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getAuth } from 'firebase/auth'
import { useAuth } from '../../context/AuthContext.jsx'
import {
  Play, ChevronDown, ChevronRight, FileText,
  CheckCircle, ArrowLeft, X
} from 'lucide-react'
import styles from './CoursePlayer.module.css'
import GlassIcon from '../../components/GlassIcon/GlassIcon.jsx'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'

function SecureVideoPlayer({ publicId, studentName, studentEmail }) {
  const [embedUrl, setEmbedUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchEmbedUrl = async () => {
    setLoading(true)
    setError(null)
    try {
      const token = await getAuth().currentUser.getIdToken()
      const res = await fetch(`${BACKEND_URL}/api/video/bunny-url/${encodeURIComponent(publicId)}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()
      if (data.success) {
        setEmbedUrl(data.iframeUrl)
      } else {
        setError(data.error || 'Failed to load video. Please try again.')
      }
    } catch {
      setError('Failed to load video. Please try again.')
    }
    setLoading(false)
  }

  useEffect(() => {
    if (!publicId) return
    fetchEmbedUrl()
  }, [publicId])

  if (loading) return (
    <div className={styles.videoLoading}>
      <div className={styles.spinner} />
      <p>Loading video...</p>
    </div>
  )

  if (error) return (
    <div className={styles.videoError}>
      <p>{error}</p>
      <button onClick={fetchEmbedUrl} className={styles.retryBtn}>Retry</button>
    </div>
  )

  return (
    <div className={styles.videoWrapper} onContextMenu={e => e.preventDefault()}>
      <iframe
        src={embedUrl}
        className={styles.video}
        title="Lesson video"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        style={{ border: 0 }}
      />
      <div className={styles.watermarkTopLeft}>{studentName} | {studentEmail}</div>
      <div className={styles.watermarkCenter}>{studentName} | {studentEmail}</div>
    </div>
  )
}

// ── Main Course Player ────────────────────────────────
export default function CoursePlayer() {
  const { courseId } = useParams()
  const { userData } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeVideo, setActiveVideo] = useState(null)
  const [expandedChapter, setExpandedChapter] = useState(0)
  const [completing, setCompleting] = useState(false)
  const [pdfUrl, setPdfUrl] = useState(null)
  const [showPdf, setShowPdf] = useState(false)

  useEffect(() => {
    if (!userData) return

    const isExpired = userData?.accessExpiresAt && 
      new Date(userData.accessExpiresAt) < new Date()
    const isRevoked = userData?.hasAccess === false

    if (isExpired || isRevoked) {
      navigate('/courses')
      return
    }

    const fetchCourse = async () => {
      try {
        const token = await getAuth().currentUser.getIdToken()
        const res = await fetch(`${BACKEND_URL}/api/courses/mine`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.status === 403) { navigate('/courses'); return }
        const data = await res.json()
        if (data.course) {
          setCourse(data.course)
          if (data.course.chapters?.[0]?.videos?.[0]) {
            setActiveVideo({
              ...data.course.chapters[0].videos[0],
              chapterIdx: 0,
              videoIdx: 0,
            })
          }
        }
      } catch (err) {
        console.error('Fetch course error:', err)
      }
      setLoading(false)
    }
    fetchCourse()
  }, [userData, navigate])

  const markComplete = async () => {
    if (!activeVideo || !course || !userData) return
    setCompleting(true)
    try {
      const auth = getAuth()
      const token = await auth.currentUser.getIdToken()
      const completedKey = `${activeVideo.chapterIdx}_${activeVideo.videoIdx}`
      await fetch(`${BACKEND_URL}/api/auth/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          completedKey,
          totalVideos: course.chapters.reduce((sum, ch) => sum + (ch.videos?.length || 0), 0)
        })
      })
      goToNext()
    } catch (err) {
      console.error('Mark complete error:', err)
    }
    setCompleting(false)
  }

  const goToNext = () => {
    if (!course || !activeVideo) return
    const { chapterIdx, videoIdx } = activeVideo
    const chapter = course.chapters[chapterIdx]

    if (videoIdx < (chapter.videos?.length || 0) - 1) {
      // Next video in same chapter
      setActiveVideo({
        ...chapter.videos[videoIdx + 1],
        chapterIdx,
        videoIdx: videoIdx + 1,
      })
    } else if (chapterIdx < course.chapters.length - 1) {
      // First video of next chapter
      setExpandedChapter(chapterIdx + 1)
      setActiveVideo({
        ...course.chapters[chapterIdx + 1].videos[0],
        chapterIdx: chapterIdx + 1,
        videoIdx: 0,
      })
    }
  }

  const goToPrev = () => {
    if (!course || !activeVideo) return
    const { chapterIdx, videoIdx } = activeVideo

    if (videoIdx > 0) {
      const chapter = course.chapters[chapterIdx]
      setActiveVideo({
        ...chapter.videos[videoIdx - 1],
        chapterIdx,
        videoIdx: videoIdx - 1,
      })
    } else if (chapterIdx > 0) {
      const prevChapter = course.chapters[chapterIdx - 1]
      const lastVideoIdx = (prevChapter.videos?.length || 1) - 1
      setExpandedChapter(chapterIdx - 1)
      setActiveVideo({
        ...prevChapter.videos[lastVideoIdx],
        chapterIdx: chapterIdx - 1,
        videoIdx: lastVideoIdx,
      })
    }
  }

  const isCompleted = (chapterIdx, videoIdx) => {
    const key = `${chapterIdx}_${videoIdx}`
    return userData?.completedChapters?.includes(key)
  }

  const openPdf = (pdfUrl) => {
    setPdfUrl(pdfUrl)
    setShowPdf(true)
  }

  if (loading) return (
    <div className={styles.loading}>Loading course...</div>
  )
  if (!course) return (
    <div className={styles.loading}>Course not found.</div>
  )

  const totalVideos = course.chapters?.reduce(
    (sum, ch) => sum + (ch.videos?.length || 0), 0
  ) || 0
  const completedCount = Math.min(
    userData?.completedChapters?.length || 0,
    totalVideos
  )
  const progress = totalVideos > 0
    ? Math.min(Math.round((completedCount / totalVideos) * 100), 100)
    : 0

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <Link to="/courses" className={styles.backBtn}>
          <ArrowLeft size={16} /> Back to Courses
        </Link>
        <div className={styles.headerRight}>
          <span className={styles.courseTitle}>{course.title}</span>
          <span className={styles.progressText}>
            {Math.min(completedCount, totalVideos)} / {totalVideos} Lessons ({progress}%)
          </span>
        </div>
      </div>

      <div className={styles.layout}>
        {/* Left — Video Player */}
        <div className={styles.playerSection}>
          {activeVideo ? (
            <>
              {activeVideo.videoUrl ? (
                <SecureVideoPlayer
                  publicId={activeVideo.videoUrl}
                  studentName={userData?.name || 'Student'}
                  studentEmail={userData?.email || ''}
                />
              ) : (
                <div className={styles.pdfOnlyLesson}>
                  <GlassIcon icon={FileText} size={84} round />
                  <p>This lesson contains study material only</p>
                  <button
                    className={styles.pdfBtn}
                    onClick={() => openPdf(activeVideo.pdfUrl)}
                  >
                    <FileText size={15} />
                    Open Study Material
                  </button>
                </div>
              )}

              <div className={styles.videoInfo}>
                <h2 className={styles.videoTitle}>{activeVideo.title}</h2>
                {activeVideo.pdfUrl && activeVideo.videoUrl && (
                  <button
                    className={styles.pdfBtn}
                    onClick={() => openPdf(activeVideo.pdfUrl)}
                  >
                    <FileText size={15} />
                    View Study Material
                  </button>
                )}
              </div>
              <div className={styles.navButtons}>
                <button className={styles.prevBtn} onClick={goToPrev}>
                  Previous
                </button>
                <button
                  className={styles.completeBtn}
                  onClick={markComplete}
                  disabled={completing}
                >
                  <CheckCircle size={16} />
                  {completing ? 'Saving...' : 'Mark Complete'}
                </button>
                <button
                  className={styles.nextBtn}
                  onClick={goToNext}
                  disabled={!isCompleted(activeVideo?.chapterIdx, activeVideo?.videoIdx)}
                  style={{
                    opacity: isCompleted(activeVideo?.chapterIdx, activeVideo?.videoIdx) ? 1 : 0.4,
                    cursor: isCompleted(activeVideo?.chapterIdx, activeVideo?.videoIdx) ? 'pointer' : 'not-allowed'
                  }}
                >
                  Next
                </button>
              </div>
            </>
          ) : (
            <div className={styles.selectPrompt}>
              <GlassIcon icon={Play} size={80} round variant="solid" />
              <p>Select a lesson to start watching</p>
            </div>
          )}
        </div>

        {/* Right — Curriculum */}
        <aside className={styles.curriculum}>
          <div className={styles.curriculumHeader}>
            <h3>Course Curriculum</h3>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className={styles.progressLabel}>
              Your Progress {progress}%
            </span>
          </div>

          <div className={styles.chapterList}>
            {course.chapters?.map((chapter, ci) => (
              <div key={ci} className={styles.chapterItem}>
                <button
                  className={`${styles.chapterBtn} ${expandedChapter === ci ? styles.expanded : ''}`}
                  onClick={() => setExpandedChapter(expandedChapter === ci ? null : ci)}
                >
                  <span className={styles.chapterTitle}>{chapter.title}</span>
                  <ChevronDown size={14} className={styles.chevron} />
                </button>

                {expandedChapter === ci && (
                  <div className={styles.videoList}>
                    {chapter.videos?.map((video, vi) => (
                      <button
                        key={vi}
                        className={`${styles.videoBtn} ${
                          activeVideo?.chapterIdx === ci &&
                          activeVideo?.videoIdx === vi
                            ? styles.activeVideo : ''
                        }`}
                         onClick={() => {
                          setActiveVideo({
                            ...video, chapterIdx: ci, videoIdx: vi
                          })
                          if (!video.videoUrl && video.pdfUrl) {
                            openPdf(video.pdfUrl)
                          }
                        }}
                      >
                        <div className={styles.videoBtnLeft}>
                          {isCompleted(ci, vi) ? (
                            <CheckCircle size={14} className={styles.completedIcon} />
                          ) : (
                            <ChevronRight size={14} />
                          )}
                          <span>{video.title}</span>
                        </div>
                        {video.duration && (
                          <span className={styles.duration}>{video.duration}</span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </aside>
      </div>

      {showPdf && pdfUrl && (
        <div className={styles.pdfModal}>
          <div className={styles.pdfModalHeader}>
            <span>Study Material</span>
            <button
              className={styles.pdfCloseBtn}
              onClick={() => { setShowPdf(false); setPdfUrl(null) }}
            >
              <X size={16} />
            </button>
          </div>
          <iframe
            src={pdfUrl}
            className={styles.pdfIframe}
            title="Study Material"
          />
        </div>
      )}
    </div>
  )
}
