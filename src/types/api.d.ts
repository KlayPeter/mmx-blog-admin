// API响应接口
export interface ApiResponse<T = any> {
  code: number
  msg: string
  data: T
}

// 友链接口
export interface Friendlink {
  id: number
  name: string
  link: string
  picUrl: string
  description?: string
  order: number
  status: 'active' | 'inactive'
  created_at?: string
  updated_at?: string
}

// 友链列表请求参数
export interface FriendlinkListParams {
  status?: 'active' | 'inactive'
}
