import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAdminMenus } from '../../api/admin'
import BackHeader from '../../components/BackHeader'
import { formatDay } from '../../utils/date'
import chevron from '../../assets/admin/chevron.svg'
import styles from './Admin.module.css'

// 27 공유식단 (/admin/menus): 검수 대기 중인 새 식단 목록 → 누르면 28 검수 상세
export default function AdminMenus() {
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getAdminMenus('PENDING', { signal })
      .then((data) => !signal.aborted && setResult(data))
      .catch((err) => !signal.aborted && setError(err.message))
    return () => controller.abort()
  }, [])

  return (
    <div className={styles.fixedScreen}>
      <BackHeader title="공유식단" />
      <div className={styles.body}>
        <h1 className={styles.pageTitle}>
          새로 들어온 식단
          {result && <span className={styles.countBadge}>검수 대기 {result.totalCount}</span>}
        </h1>

        {error && <p className={styles.error}>{error}</p>}
        {result?.menus.length === 0 && <p className={styles.empty}>검수할 식단이 없어요</p>}

        <ul className={styles.list} style={{ gap: 24 }}>
          {result?.menus.map((menu) => (
            <li key={menu.menuId}>
              <Link to={`/admin/menus/${menu.menuId}`} className={styles.listCard}>
                <div>
                  <p className={styles.listName}>{menu.name}</p>
                  <p className={styles.listInfo}>
                    {menu.authorName} · {formatDay(menu.createdAt.slice(0, 10))}
                  </p>
                </div>
                <span className={styles.roleBadge}>검수 대기</span>
                <img src={chevron} alt="" className={styles.chevron} width="6.27" height="10.85" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
