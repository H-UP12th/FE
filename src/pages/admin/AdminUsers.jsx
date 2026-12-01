import { useEffect, useState } from 'react'
import { getAdminUsers } from '../../api/admin'
import BackHeader from '../../components/BackHeader'
import search from '../../assets/admin/search.svg'
import styles from './Admin.module.css'

// "2026-11-19T10:00:00" → "2026.11.19"
const joinedAt = (dateTime) => dateTime.slice(0, 10).replaceAll('-', '.')

// 26 회원 관리 (/admin/users): 최신 가입순, 이름·닉네임으로 검색 (입력을 멈추고 0.3초 뒤 검색)
export default function AdminUsers() {
  const [keyword, setKeyword] = useState('')
  const [result, setResult] = useState({ keyword: null, users: [], error: '' })
  const target = keyword.trim()

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const timer = setTimeout(() => {
      getAdminUsers(target, { signal })
        .then((data) => !signal.aborted && setResult({ keyword: target, users: data.users, error: '' }))
        .catch((err) => !signal.aborted && setResult({ keyword: target, users: [], error: err.message }))
    }, 300)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [target])

  const loaded = result.keyword === target

  return (
    <div className={styles.fixedScreen}>
      <BackHeader title="회원 관리" />
      <div className={styles.body} style={{ paddingTop: 8 }}>
        <label className={styles.search}>
          <img src={search} alt="" width="20" height="20" />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="이름, 닉네임으로 검색"
            aria-label="회원 검색"
          />
        </label>

        <div className={styles.listHeader}>
          <h2>회원 목록</h2>
          <span>최신 가입순</span>
        </div>

        {loaded && result.error && <p className={styles.error}>{result.error}</p>}
        {loaded && !result.error && result.users.length === 0 && (
          <p className={styles.empty}>{target ? '검색 결과가 없어요' : '아직 가입한 회원이 없어요'}</p>
        )}

        <ul className={styles.list}>
          {result.users.map((user) => (
            <li key={user.userId} className={styles.listCard}>
              <div>
                <p className={styles.listName}>{user.name}</p>
                <p className={styles.listInfo}>
                  @{user.loginId} · {joinedAt(user.createdAt)} 가입
                </p>
              </div>
              {user.role === 'ADMIN' && <span className={styles.roleBadge}>관리자</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
