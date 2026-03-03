import request from "@/utils/request";

// 查询聚水潭订单信息
export function queryJSTOrderApi(data) {
    return request({
      url: "/admin/bbx/queryJuOrder",
      method: "post",
      data
    });
  }