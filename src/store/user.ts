import { defineStore } from 'pinia'
import { login, changeWebsiteMes } from '@/api'

export interface UserInfo {
  id: number
  name: string
  avatar: string
  introduce: string
  desc: string
  github: string
  gitee: string
  recode: string
  websiteAddress: string
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}') as UserInfo,
  }),
  getters: {
    getToken: (state) => state.token,
    getUserInfo: (state) => state.userInfo,
  },
  actions: {
    // 登录
    async login(loginForm: { name: string; password: string }) {
      try {
        const res = await login(loginForm)
        this.token = res.data.token
        this.userInfo = res.data.userInfo

        // 保存到本地
        localStorage.setItem('token', this.token)
        localStorage.setItem('userInfo', JSON.stringify(this.userInfo))

        return Promise.resolve(res)
      } catch (error) {
        return Promise.reject(error)
      }
    },

    // 退出登录
    logout() {
      this.token = ''
      this.userInfo = {} as UserInfo
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    },

    // 修改网站信息
    async updateWebsiteInfo(formData: any) {
      try {
        const res = await changeWebsiteMes(formData)
        this.token = res.data.token
        this.userInfo = res.data.userInfo

        // 更新本地存储
        localStorage.setItem('token', this.token)
        localStorage.setItem('userInfo', JSON.stringify(this.userInfo))

        return Promise.resolve(res)
      } catch (error) {
        return Promise.reject(error)
      }
    },
  },
})
