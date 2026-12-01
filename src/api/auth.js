const FALLBACK_ERROR = '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.'

// 실패하면 서버가 보낸 message를 담아 에러를 던져요 (화면에 그대로 표시)
async function postAuth(path, body) {
  let result
  try {
    const response = await fetch(`/api/auth/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    result = await response.json()
  } catch {
    throw new Error(FALLBACK_ERROR)
  }

  if (!result.success) throw new Error(result.message ?? FALLBACK_ERROR)

  localStorage.setItem('accessToken', result.data.accessToken)
  localStorage.setItem('refreshToken', result.data.refreshToken)
  // USER / ADMIN: 관리자 화면을 보여줄지 정할 때 써요 (진짜 권한 검사는 서버가 해요)
  localStorage.setItem('role', result.data.role ?? 'USER')
  return result.data
}

export const signup = (body) => postAuth('signup', body)
export const login = (body) => postAuth('login', body)
// 닉네임 중복 확인 (로그인 없이 호출) → 쓸 수 있으면 true
export async function checkLoginId(loginId, options) {
  const response = await fetch(`/api/auth/check-id?loginId=${encodeURIComponent(loginId)}`, options)
  const result = await response.json()
  if (!result.success) throw new Error(result.message ?? FALLBACK_ERROR)
  return result.data.available
}

export const isLoggedIn = () => Boolean(localStorage.getItem('accessToken'))
export const isAdmin = () => isLoggedIn() && localStorage.getItem('role') === 'ADMIN'

// 로그아웃: 서버에 알리고, 성공·실패(401 등)와 상관없이 토큰을 지워요
// 서버가 잠들어 있으면 오래 걸리니 5초만 기다려요 (다음 로그인 때 냉장고 문 모션도 다시 보이게)
export async function logout() {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      signal: AbortSignal.timeout(5000),
    })
  } catch {
    // 응답이 없어도 로그아웃은 진행해요
  }
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('role')
  sessionStorage.removeItem('fridgeOpened')
}
