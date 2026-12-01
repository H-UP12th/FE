import { request } from './client'

// 공유식단 목록 (status: PENDING / APPROVED / REJECTED, 없으면 전체)
// → { status, totalCount, menus: [{ menuId, name, authorLoginId, authorName, imageUrl, createdAt }] }
export const getAdminMenus = (status, options) =>
  request(`/api/admin/menus${status ? `?status=${status}` : ''}`, options)

// 공유식단 검수 상세: 사용자 사진, 재료·조리 과정, 자동 계산된 영양 정보, 계산에서 빠진 재료 등
export const getAdminMenu = (menuId, options) => request(`/api/admin/menus/${menuId}`, options)

// 승인: 일러스트 2장(선반용 2:1, 상세용 1:1) + 고친 영양 정보·대체 재료(data, 선택)
export function approveMenu(menuId, data, shelfImage, detailImage) {
  const form = new FormData()
  form.append('data', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  form.append('shelfImage', shelfImage)
  form.append('detailImage', detailImage)
  return request(`/api/admin/menus/${menuId}/approve`, { method: 'POST', body: form })
}

// 반려 (사유 500자 이내, 작성자에게 보여요)
export const rejectMenu = (menuId, reason) =>
  request(`/api/admin/menus/${menuId}/reject`, { method: 'POST', body: JSON.stringify({ reason }) })

// 회원 목록 (최신 가입순, keyword로 이름·닉네임 검색) → { totalCount, users: [...] }
export const getAdminUsers = (keyword, options) =>
  request(`/api/admin/users${keyword ? `?keyword=${encodeURIComponent(keyword)}` : ''}`, options)

// 통계 (period: WEEK 최근 7일 / ALL 전체) → { newUsers, approvedMenus, illustrationCount, pendingMenus }
export const getAdminStats = (period, options) => request(`/api/admin/stats?period=${period}`, options)
