import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建axios实例
const service = axios.create({
  baseURL: '/api', // url = base url + request url
  timeout: 30000, // 请求超时时间增加到30秒
  headers: {
    'Content-Type': 'application/json',
  },
})

// 本地缓存管理
const cacheStore = {
  data: new Map(),
  // 设置缓存，支持过期时间(单位：秒)
  set(key: string, value: any, expiration = 60) {
    const expired = expiration ? Date.now() + expiration * 1000 : null
    this.data.set(key, {
      value,
      expired,
      timestamp: Date.now(),
    })
  },
  // 获取缓存
  get(key: string) {
    const cache = this.data.get(key)
    if (!cache) return null

    // 如果已过期，删除缓存
    if (cache.expired && Date.now() > cache.expired) {
      this.data.delete(key)
      return null
    }

    return cache.value
  },
  // 删除单个缓存
  remove(key: string) {
    this.data.delete(key)
  },
  // 删除所有缓存
  clear() {
    this.data.clear()
  },
  // 获取缓存键
  getCacheKey(config: any) {
    const { url, method, params, data } = config
    return `${method}_${url}_${JSON.stringify(params || {})}_${JSON.stringify(
      data || {}
    )}`
  },
}

// 请求计数和重试配置
const pendingRequests = new Map()
const retryLimit = 2 // 最大重试次数
const retryDelay = 1000 // 重试间隔(毫秒)

// 请求拦截
service.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    // 如果有token则附带在请求头中
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }

    // 确保POST请求至少发送一个空对象，避免服务端500错误
    if (config.method === 'post' && !config.data) {
      config.data = {}
    }

    // 是否启用缓存
    if (config.cache) {
      const cacheKey = cacheStore.getCacheKey(config)
      const cachedData = cacheStore.get(cacheKey)

      if (cachedData) {
        // 返回缓存数据
        config.adapter = () => {
          return Promise.resolve({
            data: cachedData,
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
            request: {},
          })
        }
      }
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 设置重试方法
const retryRequest = (error: any) => {
  const config = error.config

  // 确保有配置 且 是有效的HTTP错误 且 不是401(不重试认证错误)
  if (!config || !error.response || error.response.status === 401) {
    return Promise.reject(error)
  }

  // 初始化重试次数
  config.__retryCount = config.__retryCount || 0

  // 检查是否已达到重试上限
  if (config.__retryCount >= retryLimit) {
    return Promise.reject(error)
  }

  // 增加重试计数
  config.__retryCount += 1

  // 创建新的Promise来处理重试逻辑
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(service(config))
    }, retryDelay)
  })
}

// 响应拦截
service.interceptors.response.use(
  (response) => {
    const config = response.config
    const res = response.data

    // 如果启用缓存且请求成功，则缓存结果
    if (config.cache && res.code === 200) {
      const cacheKey = cacheStore.getCacheKey(config)
      cacheStore.set(cacheKey, res, config.cacheExpiration || 60) // 默认缓存60秒
    }

    // 如果返回的状态码不是200，说明接口请求失败
    if (res.code !== 200) {
      // 401: 未登录或token过期
      if (res.code === 401) {
        ElMessage.error('登录已过期，请重新登录')
        localStorage.removeItem('token')
        router.push('/login')
      } else {
        ElMessage.error(res.msg || '系统错误')
      }
      return Promise.reject(res.msg || '系统错误')
    }
    return res
  },
  (error) => {
    // 网络错误或超时，尝试重试
    if (!error.response || error.code === 'ECONNABORTED') {
      return retryRequest(error)
    }

    // 对不同HTTP状态码进行不同处理
    if (error.response) {
      const status = error.response.status
      switch (status) {
        case 400:
          ElMessage.error('请求参数错误')
          break
        case 401:
          ElMessage.error('登录已过期，请重新登录')
          localStorage.removeItem('token')
          router.push('/login')
          break
        case 403:
          ElMessage.error('没有访问权限')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          // 服务器错误也尝试重试
          return retryRequest(error)
        default:
          ElMessage.error('网络错误，请稍后重试')
      }
    } else {
      ElMessage.error('网络错误，请稍后重试')
    }
    return Promise.reject(error)
  }
)

// 导出额外的缓存控制API
export const clearCache = cacheStore.clear.bind(cacheStore)
export const removeCache = cacheStore.remove.bind(cacheStore)

export default service
