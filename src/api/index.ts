import request from '@/utils/request'
import type { ApiResponse, Friendlink, FriendlinkListParams } from '@/types/api'

// 用户登录
export function login(data: {
  name: string
  password: string
}): Promise<ApiResponse> {
  return request({
    url: '/login',
    method: 'post',
    data,
  })
}

// 修改网站信息
export function changeWebsiteMes(data: any) {
  return request({
    url: '/changeWebsiteMes',
    method: 'post',
    data,
  })
}

// 文章相关接口
export const articleApi = {
  // 获取文章列表
  getArticleAllContent(params: any) {
    return request({
      url: '/articles/getArticleAllContent',
      method: 'post',
      data: params,
    })
  },
  // 获取文章详情
  getArticleContent(id: number) {
    return request({
      url: '/articles/getArticleById',
      method: 'post',
      data: { id },
    })
  },
  // 添加文章
  addArticle(data: any) {
    return request({
      url: '/articles/addArticle',
      method: 'post',
      data,
    })
  },
  // 编辑文章
  editArticle(data: any) {
    return request({
      url: '/articles/editArticle',
      method: 'post',
      data,
    })
  },
  // 删除文章
  deleteArticle(id: number) {
    return request({
      url: '/articles/deleteArticle',
      method: 'post',
      data: { id },
    })
  },
  // 批量删除图片
  deleteImgList(imgList: string[]) {
    return request({
      url: '/articles/deleteImgList',
      method: 'post',
      data: { imgList },
    })
  },
}

// 分类相关接口
export const categoryApi = {
  // 获取分类列表
  getCategories() {
    return request({
      url: '/categories/getCategories',
      method: 'post',
      data: {},
    })
  },
  // 添加分类
  addCategories(data: any) {
    return request({
      url: '/categories/addCategories',
      method: 'post',
      data,
    })
  },
  // 编辑分类
  editCategories(data: any) {
    return request({
      url: '/categories/editCategories',
      method: 'post',
      data,
    })
  },
  // 删除分类
  deleteCategories(id: number) {
    return request({
      url: '/categories/deleteCategories',
      method: 'post',
      data: { id },
    })
  },
}

// 标签相关接口
export const tagApi = {
  // 获取标签列表
  getTags() {
    return request({
      url: '/tags/getTags',
      method: 'post',
      data: {},
    })
  },
  // 添加标签
  addTags(data: any) {
    return request({
      url: '/tags/addTags',
      method: 'post',
      data,
    })
  },
  // 编辑标签
  editTags(data: any) {
    return request({
      url: '/tags/editTags',
      method: 'post',
      data,
    })
  },
  // 删除标签
  deleteTags(id: number) {
    return request({
      url: '/tags/deleteTags',
      method: 'post',
      data: { id },
    })
  },
}

// 评论相关接口
export const commentApi = {
  // 获取所有评论（前台）
  getAllComment(params?: any) {
    return request({
      url: '/comment/getAllComment',
      method: 'post',
      data: params || {},
    })
  },

  // 提交评论
  submitComment(data: any) {
    return request({
      url: '/comment/submitComment',
      method: 'post',
      data,
    })
  },

  // 获取所有评论（管理员）
  getAllCommentAdmin(params?: any) {
    return request({
      url: '/comment/getAllCommentAdmin',
      method: 'post',
      data: { ...params, isBackend: true },
    })
  },

  // 删除评论
  deleteComment(id: number) {
    return request({
      url: `/comment/deleteComment/${id}`,
      method: 'delete',
      data: {},
    })
  },

  // 标记评论为已读
  readComment(id: number) {
    return request({
      url: `/comment/readComment/${id}`,
      method: 'put',
      data: {},
    })
  },

  // 标记所有评论为已读
  readAllComment(params?: any) {
    return request({
      url: '/comment/readAllComment',
      method: 'put',
      data: params || {},
    })
  },
}

// 关于页面接口
export const aboutApi = {
  // 获取关于页面内容
  getAbout() {
    return request({
      url: '/about/getAbout',
      method: 'post',
      data: {},
    })
  },
  // 编辑关于页面内容
  editAbout(data: any) {
    return request({
      url: '/about/editAbout',
      method: 'post',
      data,
    })
  },
}

// 网站信息API
export const websiteApi = {
  // 获取网站信息
  getWebsiteInfo() {
    return request({
      url: '/website/getWebsiteInfo',
      method: 'post',
      data: {},
    })
  },
  // 更新网站信息
  updateWebsiteInfo(data: any) {
    return request({
      url: '/website/updateWebsiteInfo',
      method: 'post',
      data,
    })
  },
}

// 用户相关API
export const userApi = {
  // 登录
  login(data: any) {
    return request({
      url: '/login',
      method: 'post',
      data,
    })
  },
  // 获取用户信息
  getUserInfo() {
    return request({
      url: '/user/getUserInfo',
      method: 'post',
      data: {},
    })
  },
  // 更新用户信息
  updateUserInfo(data: any) {
    return request({
      url: '/user/updateUserInfo',
      method: 'post',
      data,
    })
  },
}

// 上传图片
export function uploadImg(data: FormData) {
  return request({
    url: '/uploadImg',
    method: 'post',
    data,
  })
}

// 删除上传的图片
export function deleteUploadImg(path: string) {
  return request({
    url: '/deleteUploadImg',
    method: 'post',
    data: { imgUrl: path },
  })
}

// 友链相关接口
export const friendlinkApi = {
  // 获取所有友链
  getFriendlinks(
    params?: FriendlinkListParams
  ): Promise<ApiResponse<Friendlink[]>> {
    return request({
      url: '/friendLink/list',
      method: 'post',
      data: params || {},
    })
  },

  // 获取友链详情
  getFriendlinkDetail(id: number): Promise<ApiResponse<Friendlink>> {
    return request({
      url: '/friendLink/detail',
      method: 'post',
      data: { id },
    })
  },

  // 添加友链（管理员）
  addFriendlink(
    data: Omit<Friendlink, 'id' | 'created_at' | 'updated_at'>
  ): Promise<ApiResponse<Friendlink>> {
    return request({
      url: '/friendLink/add',
      method: 'post',
      data,
    })
  },

  // 更新友链（管理员）
  updateFriendlink(
    id: number,
    data: Partial<Omit<Friendlink, 'id' | 'created_at' | 'updated_at'>>
  ): Promise<ApiResponse<Friendlink>> {
    return request({
      url: '/friendLink/update',
      method: 'post',
      data: { id, ...data },
    })
  },

  // 删除友链（管理员）
  deleteFriendlink(id: number): Promise<ApiResponse> {
    return request({
      url: '/friendLink/delete',
      method: 'post',
      data: { id },
    })
  },
}
