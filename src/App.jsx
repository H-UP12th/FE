import { Navigate, Route, Routes } from 'react-router-dom'
import { isAdmin } from './api/auth'
import Intro from './pages/Intro'
import Signup from './pages/Signup'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Main from './pages/Main'
import MenuList from './pages/MenuList'
import MenuDetail from './pages/MenuDetail'
import RecipeCreate from './pages/RecipeCreate'
import QuestionList from './pages/QuestionList'
import QuestionDetail from './pages/QuestionDetail'
import AnswerWrite from './pages/AnswerWrite'
import ToBuy from './pages/ToBuy'
import Memo from './pages/Memo'
import MyPage from './pages/MyPage'
import ProfileEdit from './pages/ProfileEdit'
import MyRecipes from './pages/MyRecipes'
import AdminOnly from './components/AdminOnly'
import AdminHome from './pages/admin/AdminHome'
import AdminUsers from './pages/admin/AdminUsers'
import AdminMenus from './pages/admin/AdminMenus'
import AdminMenuReview from './pages/admin/AdminMenuReview'
import AdminMenuApprove from './pages/admin/AdminMenuApprove'
import AdminStats from './pages/admin/AdminStats'

// 관리자 화면은 AdminOnly로 감싸서 관리자만 들어와요
const admin = (page) => <AdminOnly>{page}</AdminOnly>

// 마이페이지 자리(냉장고 MYPAGE 카드, 헤더 프로필): 관리자는 관리자 홈으로 들어가요
function MyPageEntry() {
  return isAdmin() ? <Navigate to="/admin" replace /> : <MyPage />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Main />} />
      <Route path="/start" element={<Intro />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding/:step" element={<Onboarding />} />
      <Route path="/menus" element={<MenuList />} />
      <Route path="/menus/new" element={<RecipeCreate />} />
      <Route path="/menus/:menuId" element={<MenuDetail />} />
      <Route path="/menus/:menuId/questions" element={<QuestionList />} />
      <Route path="/menus/:menuId/questions/:questionId" element={<QuestionDetail />} />
      <Route path="/menus/:menuId/questions/:questionId/answer" element={<AnswerWrite />} />
      <Route path="/to-buy" element={<ToBuy />} />
      <Route path="/memo" element={<Memo />} />
      <Route path="/mypage" element={<MyPageEntry />} />
      <Route path="/mypage/edit" element={<ProfileEdit />} />
      <Route path="/mypage/bookmarks" element={<MyRecipes key="bookmarks" kind="bookmarks" />} />
      <Route path="/mypage/menus" element={<MyRecipes key="menus" kind="menus" />} />
      <Route path="/mypage/recent" element={<MyRecipes key="recent" kind="recent" />} />
      <Route path="/admin" element={admin(<AdminHome />)} />
      <Route path="/admin/users" element={admin(<AdminUsers />)} />
      <Route path="/admin/menus" element={admin(<AdminMenus />)} />
      <Route path="/admin/menus/:menuId" element={admin(<AdminMenuReview />)} />
      <Route path="/admin/menus/:menuId/approve" element={admin(<AdminMenuApprove />)} />
      <Route path="/admin/stats" element={admin(<AdminStats />)} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
