// 推荐app发布状态过滤
export function filterAppPub (val){
 switch (val) {
  case 'INACTIVE':
    return '未发布'
    break;
  case 'ACTIVE':
    return '已发布'
    break;
  default:
    return '-'
 }
}
