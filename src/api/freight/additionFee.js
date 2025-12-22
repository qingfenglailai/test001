import request from "@/utils/request";

// 结算附加费用新增或者修改
export function saveOrUpdate(data) {
  return request({
    url: "/bill/additionalFee/saveOrUpdate",
    method: "post",
    data
  })
}

// 分页查询结算附加费用
export function getPageList(data) {
  return request({
    url: "/bill/additionalFee/page",
    method: "post",
    data
  })
}

// 结算附加费用删除

export function deleteById(id) {
  return request({
    url: `/bill/additionalFee/delete/${id}`,
    method: "post"
  })
}
