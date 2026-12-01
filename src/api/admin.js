import { request } from './client'

// 공유식단 목록 (status: PENDING / APPROVED / REJECTED, 없으면 전체)
// → { status, totalCount, menus: [{ menuId, name, authorLoginId, authorName, imageUrl, createdAt }] }
export const getAdminMenus = (status, options) =>
  request(`/api/admin/menus${status ? `?status=${status}` : ''}`, options)
