import { request } from './client'

// 공유식단 목록 (status: PENDING / APPROVED / REJECTED, 없으면 전체)
// → { status, totalCount, menus: [{ menuId, name, authorLoginId, authorName, imageUrl, createdAt }] }
export const getAdminMenus = (status, options) =>
  request(`/api/admin/menus${status ? `?status=${status}` : ''}`, options)

// 공유식단 검수 상세: 사용자 사진, 재료·조리 과정, 자동 계산된 영양 정보, 계산에서 빠진 재료 등
export const getAdminMenu = (menuId, options) => request(`/api/admin/menus/${menuId}`, options)

// 반려 (사유 500자 이내, 작성자에게 보여요)
export const rejectMenu = (menuId, reason) =>
  request(`/api/admin/menus/${menuId}/reject`, { method: 'POST', body: JSON.stringify({ reason }) })
