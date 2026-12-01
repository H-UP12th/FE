import { useEffect, useState } from 'react'
import { getAdminStats } from '../../api/admin'
import BackHeader from '../../components/BackHeader'
import styles from './Admin.module.css'

// 피그마의 재방문률 카드와 재방문 추이 그래프는 BE에 데이터가 없어서 빼고, 그 자리에 검수 대기 수를 보여줘요
const CARDS = [
  { key: 'newUsers', label: '가입자' },
  { key: 'pendingMenus', label: '검수 대기' },
  { key: 'approvedMenus', label: '공유식단 승인' },
  { key: 'illustrationCount', label: '일러스트 업로드' },
]

// 오늘 포함 최근 7일: "11.20 — 11.26"
function weekRange(today = new Date()) {
  const start = new Date(today)
  start.setDate(today.getDate() - 6)
  const fmt = (d) => `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')}`
  return `${fmt(start)} — ${fmt(today)}`
}

// 29 통계 (/admin/stats): 최근 7일 / 전체 기간
export default function AdminStats() {
  const [period, setPeriod] = useState('WEEK')
  const [result, setResult] = useState({ period: null, stats: null, error: '' })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getAdminStats(period, { signal })
      .then((stats) => !signal.aborted && setResult({ period, stats, error: '' }))
      .catch((err) => !signal.aborted && setResult({ period, stats: null, error: err.message }))
    return () => controller.abort()
  }, [period])

  const stats = result.period === period ? result.stats : null

  return (
    <div className={styles.screen}>
      <BackHeader title="통계" />
      <div className={styles.body} style={{ gap: 24 }}>
        <div className={styles.segment}>
          {[
            ['WEEK', '최근 7일'],
            ['ALL', '전체 기간'],
          ].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>
              {label}
            </button>
          ))}
        </div>

        <section className={styles.section}>
          <div className={styles.listHeader}>
            <h2>한눈에 보기</h2>
            {period === 'WEEK' && <span style={{ color: 'var(--text-sub)' }}>{weekRange()}</span>}
          </div>
          {result.error && <p className={styles.error}>{result.error}</p>}
          <div className={styles.stats}>
            {CARDS.map((card) => (
              <div key={card.key} className={styles.statCard}>
                <span>{card.label}</span>
                <strong>{stats ? stats[card.key].toLocaleString() : '-'}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
