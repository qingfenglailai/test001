import request from '@/utils/request';

/**
 * 分页查询收款方式列表
 * @param {Object} data - 查询参数
 * @returns {Promise}
 */
export function getPaymentMethodPageApi(data) {
  return request({
    url: '/admin/paymentMethod/page',
    method: 'post',
    data
  });
}

/**
 * 根据ID获取收款方式详情
 * @param {Number} id - 收款方式ID
 * @returns {Promise}
 */
export function getPaymentMethodDetailApi(id) {
  return request({
    url: `/admin/paymentMethod/${id}`,
    method: 'get'
  });
}

/**
 * 创建收款方式
 * @param {Object} data - 收款方式数据
 * @returns {Promise}
 */
export function createPaymentMethodApi(data) {
  return request({
    url: '/admin/paymentMethod',
    method: 'post',
    data
  });
}

/**
 * 更新收款方式
 * @param {Object} data - 收款方式数据
 * @returns {Promise}
 */
export function updatePaymentMethodApi(data) {
  return request({
    url: '/admin/paymentMethod',
    method: 'put',
    data
  });
}

/**
 * 更新收款方式状态
 * @param {Object} data - 状态数据 {id, status}
 * @returns {Promise}
 */
export function updatePaymentMethodStatusApi(data) {
  return request({
    url: `/admin/paymentMethod/status/${data.id}/${data.status}`,
    method: 'put',
  });
}

/**
 * 删除收款方式
 * @param {Number} id - 收款方式ID
 * @returns {Promise}
 */
export function deletePaymentMethodApi(id) {
  return request({
    url: `/admin/paymentMethod/${id}`,
    method: 'delete'
  });
}
