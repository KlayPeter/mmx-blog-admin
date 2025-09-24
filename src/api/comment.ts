import request from '@/utils/request'

export const commentApi = {
  /**
   * 获取评论列表
   * @param {Object} params - 请求参数
   * @param {Object} config - 请求配置选项
   * @returns {Promise} - 评论列表
   */
  getAllCommentAdmin(params = {}, config = {}) {
    return request({
      url: '/comment/list',
      method: 'get',
      params,
      ...config,
    })
  },

  /**
   * 删除评论
   * @param {number} id - 评论ID
   * @returns {Promise} - 删除结果
   */
  deleteComment(id) {
    return request({
      url: `/comment/${id}`,
      method: 'delete',
    })
  },

  /**
   * 标记评论为已读
   * @param {number} id - 评论ID
   * @returns {Promise} - 操作结果
   */
  readComment(id) {
    return request({
      url: `/comment/read/${id}`,
      method: 'patch',
    })
  },

  /**
   * 标记所有评论为已读
   * @param {Object} params - 筛选参数
   * @returns {Promise} - 操作结果
   */
  readAllComment(params = {}) {
    return request({
      url: '/comment/readall',
      method: 'patch',
      params,
    })
  },
}
