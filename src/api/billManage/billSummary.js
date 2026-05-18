import request from "@/utils/request";

/** 账单汇总分页查询 POST /bill/summary/page */
export function billSummaryPageApi(data) {
  return request({
    url: "/bill/summary/page",
    method: "post",
    data,
    isCancelToken: true
  });
}

/** 账单汇总可选标签 GET /bill/summary/tag/list */
export function billSummaryTagListApi() {
  return request({
    url: "/bill/summary/tag/list",
    method: "get"
  });
}
