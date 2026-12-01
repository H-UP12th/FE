import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../../api/auth'
import { getAdminMenus } from '../../api/admin'
import BackHeader from '../../components/BackHeader'
import chevron from '../../assets/admin/chevron.svg'
import styles from './Admin.module.css'

const MENUS = [
  { to: '/admin/users', label: '회원 관리' },
  { to: '/admin/menus', label: '공유식단', pending: true },
  { to: '/admin/stats', label: '통계' },
]

// 25 관리자 홈 (/admin): 공유식단 카드에 검수 대기 수를 보여줘요
export default function AdminHome() {
  const navigate = useNavigate()
  const [pending, setPending] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    getAdminMenus('PENDING', { signal: controller.signal })
      .then((data) => !controller.signal.aborted && setPending(data.totalCount))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  async function handleLogout() {
    await logout()
    navigate('/start', { replace: true })
  }

  return (
    <div className={styles.screen}>
      {/* 메인의 마이페이지 자리에서 들어오니 뒤로가기로 메인에 돌아가요 */}
      <BackHeader />
      <div className={styles.body} style={{ paddingTop: 0 }}>
        <h1 className={styles.pageTitle}>관리자 홈</h1>
        <nav className={styles.grid}>
          {MENUS.map((menu) => (
            <Link key={menu.to} to={menu.to} className={styles.homeCard}>
              {menu.label}
              {menu.pending && pending > 0 && <span className={styles.countBadge}>검수 대기 {pending}</span>}
              <img src={chevron} alt="" className={styles.chevron} width="6.27" height="10.85" />
            </Link>
          ))}
        </nav>
        <button type="button" className={styles.logout} onClick={handleLogout}>
          로그아웃
        </button>
      </div>
    </div>
  )
}
