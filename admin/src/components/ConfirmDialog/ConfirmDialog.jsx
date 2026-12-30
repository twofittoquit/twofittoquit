import { AlertTriangle } from 'lucide-react'
import styles from './ConfirmDialog.module.css'
import GlassIcon from '../GlassIcon/GlassIcon.jsx'

export default function ConfirmDialog({ isOpen, onConfirm, onCancel, title, message }) {
  if (!isOpen) return null

  return (
    <div className={styles.overlay}>
      <div className={styles.dialog}>
        <GlassIcon icon={AlertTriangle} size={68} round variant="danger" />
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.message}>{message}</p>
        <div className={styles.actions}>
          <button className={styles.cancelBtn} onClick={onCancel}>Cancel</button>
          <button className={styles.confirmBtn} onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  )
}
