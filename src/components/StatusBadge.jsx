import styles from './StatusBadge.module.css'

// 공유식단 승인 상태 배지 (23 내가 만든 레시피, 메뉴 상세, 관리자 검수)
// 사용법: <StatusBadge status="PENDING" />  → 승인 대기
//         <StatusBadge status="PENDING" label="검수 대기" />  → 관리자 화면처럼 글자만 바꿔요
const STATUS = {
  PENDING: { label: '승인 대기', className: styles.pending },
  APPROVED: { label: '공개', className: styles.approved },
  REJECTED: { label: '반려됨', className: styles.rejected },
}

export default function StatusBadge({ status, label }) {
  const item = STATUS[status]
  if (!item) return null
  return <span className={`${styles.badge} ${item.className}`}>{label ?? item.label}</span>
}
