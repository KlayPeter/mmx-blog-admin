import request from '@/utils/request'
import { uploadImg } from '@/api'

// 图片管理接口
export const imageApi = {
  // 获取图片列表
  getImageList(params: {
    page?: number
    pageSize?: number
    folder_id?: number
    search?: string
    sort?: { field: string; order: 'ASC' | 'DESC' }
  }) {
    // 由于原始API已被删除，这里使用模拟数据
    // 实际应用中，这里应该连接到后端API
    return new Promise((resolve) => {
      // 模拟一些图片数据
      const mockImages = Array(20)
        .fill(null)
        .map((_, index) => ({
          id: index + 1,
          url: `https://picsum.photos/id/${Math.floor(
            Math.random() * 1000
          )}/300/300`,
          filename: `image_${index + 1}.jpg`,
          originalName: `示例图片${index + 1}`,
          size: Math.floor(Math.random() * 1000000),
          createdAt: new Date().toISOString(),
        }))

      // 处理搜索
      let filteredImages = [...mockImages]
      if (params.search) {
        filteredImages = filteredImages.filter((img) =>
          img.originalName.includes(params.search || '')
        )
      }

      // 处理排序
      if (params.sort) {
        filteredImages.sort((a, b) => {
          const field = params.sort?.field || 'createdAt'
          const order = params.sort?.order || 'DESC'

          if (field === 'createdAt') {
            return order === 'ASC'
              ? new Date(a.createdAt).getTime() -
                  new Date(b.createdAt).getTime()
              : new Date(b.createdAt).getTime() -
                  new Date(a.createdAt).getTime()
          }

          if (field === 'size') {
            return order === 'ASC' ? a.size - b.size : b.size - a.size
          }

          if (field === 'filename') {
            return order === 'ASC'
              ? a.filename.localeCompare(b.filename)
              : b.filename.localeCompare(a.filename)
          }

          return 0
        })
      }

      // 处理分页
      const page = params.page || 1
      const pageSize = params.pageSize || 20
      const startIdx = (page - 1) * pageSize
      const paginatedImages = filteredImages.slice(
        startIdx,
        startIdx + pageSize
      )

      // 返回模拟响应
      setTimeout(() => {
        resolve({
          code: 200,
          message: '获取图片列表成功',
          data: {
            items: paginatedImages,
            total: filteredImages.length,
            page,
            pageSize,
          },
        })
      }, 300)
    })
  },

  // 上传图片 - 使用主API中的uploadImg函数
  uploadImage(data: FormData) {
    return uploadImg(data)
  },
}
