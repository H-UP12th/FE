import { Navigate } from 'react-router-dom'
import { isAdmin, isLoggedIn } from '../api/auth'

// 관리자 화면 보호: 로그인 안 했으면 시작 화면, 관리자가 아니면 메인으로 보내요
// 화면만 막는 거라 실제 권한 검사는 서버(/api/admin)가 해요
// 사용법: <Route path="/admin" element={<AdminOnly><AdminHome /></AdminOnly>} />
export default function AdminOnly({ children }) {
  if (!isLoggedIn()) return <Navigate to="/start" replace />
  if (!isAdmin()) return <Navigate to="/" replace />
  return children
}
