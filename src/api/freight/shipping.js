import request from "@/utils/request";

export function listShipping(data) {
  return request({
    url: "/admin/merchant/shipping/country/profit/page",
    method: "post",
    data
  });
}
export function editShipping(data) {
  return request({
    url: "/admin/merchant/shipping/country/profit/save",
    method: "post", 
    data
  });
}
