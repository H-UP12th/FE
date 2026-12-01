import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getAdminMenu, rejectMenu } from '../../api/admin'
import BackHeader from '../../components/BackHeader'
import Button from '../../components/Button'
import StatusBadge from '../../components/StatusBadge'
import { formatDay } from '../../utils/date'
import styles from './Admin.module.css'

const REASONS = ['사진이 잘 보이지 않아요', '재료 정보가 부족해요', '조리 과정이 부족해요', '이미 있는 식단이에요']

// 28-3 반려 사유 바텀시트: 고른 칩 + 기타 사유를 한 문장으로 합쳐 보내요
function RejectSheet({ menuId, onClose, onRejected }) {
  const dialogRef = useRef(null)
  const [selected, setSelected] = useState([])
  const [etc, setEtc] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    dialogRef.current.showModal()
  }, [])

  const reason = [...selected, etc.trim()].filter(Boolean).join(' / ')

  function toggle(text) {
    setSelected((prev) => (prev.includes(text) ? prev.filter((t) => t !== text) : [...prev, text]))
  }

  async function submit() {
    setError('')
    setSubmitting(true)
    try {
      await rejectMenu(menuId, reason)
      onRejected()
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.sheet}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
      aria-labelledby="reject-title"
    >
      <span className={styles.handle} />
      <div>
        <h2 id="reject-title">반려 사유를 알려주세요</h2>
        <p className={styles.sub}>작성자에게 사유가 함께 전달돼요</p>
      </div>
      <div className={styles.chips}>
        {REASONS.map((text) => (
          <button
            key={text}
            type="button"
            className={selected.includes(text) ? styles.chipOn : styles.chip}
            aria-pressed={selected.includes(text)}
            onClick={() => toggle(text)}
          >
            {text}
          </button>
        ))}
      </div>
      <textarea
        value={etc}
        onChange={(e) => setEtc(e.target.value)}
        placeholder="기타 사유를 입력해 주세요 (선택)"
        maxLength={300}
        aria-label="기타 사유"
      />
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <Button onClick={submit} disabled={!reason || submitting}>
        반려하기
      </Button>
    </dialog>
  )
}

// 28 공유식단 검수 상세 (/admin/menus/:menuId): [반려하기] → 28-3, [승인 진행] → 28-1
export default function AdminMenuReview() {
  const { menuId } = useParams()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(null)
  const [error, setError] = useState('')
  const [rejecting, setRejecting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getAdminMenu(menuId, { signal })
      .then((data) => !signal.aborted && setMenu(data))
      .catch((err) => !signal.aborted && setError(err.message))
    return () => controller.abort()
  }, [menuId])

  return (
    <div className={styles.screen}>
      <BackHeader title="공유식단" />
      {error && <p className={styles.empty}>{error}</p>}

      {menu && (
        <>
          <div className={styles.body} style={{ paddingTop: 8, paddingBottom: 24 }}>
            <div className={styles.photo}>
              {menu.originalImageUrl ? (
                <img src={menu.originalImageUrl} alt="사용자가 올린 사진" />
              ) : (
                <span className={styles.photoEmpty}>사진 없음</span>
              )}
              <p>사용자가 올린 사진 · 승인 시 일러스트로 바뀌어요</p>
            </div>

            <div>
              <div className={styles.titleRow}>
                <h1>{menu.name}</h1>
                <StatusBadge status={menu.status} label={menu.status === 'PENDING' ? '검수 대기' : undefined} />
              </div>
              <p className={styles.sub} style={{ marginTop: 6 }}>
                작성자 {menu.authorName} · {formatDay(menu.createdAt.slice(0, 10))} 신청
              </p>
            </div>

            {menu.status === 'REJECTED' && menu.rejectReason && (
              <p className={styles.reason}>반려 사유: {menu.rejectReason}</p>
            )}

            <section className={styles.box}>
              <h2>재료</h2>
              <ul>
                {menu.ingredients.map((item, i) => (
                  <li key={i} className={styles.dot}>
                    {item.name} {item.amount}
                  </li>
                ))}
              </ul>
            </section>

            <section className={styles.box}>
              <h2>조리 과정</h2>
              <ol>
                {menu.recipeSteps.map((step) => (
                  <li key={step.stepNo} className={styles.step}>
                    {step.content}
                  </li>
                ))}
              </ol>
            </section>

            {menu.tip && (
              <section className={styles.tip}>
                <strong>추가 사항</strong>
                {menu.tip}
              </section>
            )}
          </div>

          {/* 검수 대기일 때만 반려·승인할 수 있어요 */}
          {menu.status === 'PENDING' && (
            <div className={styles.actionBar}>
              <Button variant="outline" onClick={() => setRejecting(true)}>
                반려하기
              </Button>
              <Button onClick={() => navigate(`/admin/menus/${menuId}/approve`)}>승인 진행</Button>
            </div>
          )}

          {rejecting && (
            <RejectSheet
              menuId={menuId}
              onClose={() => setRejecting(false)}
              // 목록으로 돌아가면 반려한 식단은 빠진 채로 다시 불러와요
              onRejected={() => navigate(-1)}
            />
          )}
        </>
      )}
    </div>
  )
}
