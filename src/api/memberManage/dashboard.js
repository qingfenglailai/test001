import request from '@/utils/request'

// 会员系统仪表盘top 15客户列表
export function top15CusMemberApi(params) {
    return request({
        url: '/admin/cusMemberDashboard/top15',
        method: 'get',
        params
    })
}

// 会员等级饼图
export function memberLevelPieDataApi(params) {
    return request({
        url: '/admin/cusMemberDashboard/getMemberLevelPieData',
        method: 'get',
        params
    })
}

// 消费趋势折现图
export function commissionAmountMonthlyApi(params) {
    return request({
        url: '/admin/cusMemberDashboard/commissionAmountMonthly',
        method: 'get',
        params
    })
}

// 会员仪表盘数据前三个卡片
export function dashboardMonthlyDataApi(params) {
    return request({
        url: '/admin/cusMemberDashboard/getDashboardMonthlyData',
        method: 'get',
        params
    })
}

// 会员仪表盘数据第四个卡片
export function dashboardPointDataApi(params) {
    return request({
        url: '/admin/cusMemberDashboard/getDashboardPointData',
        method: 'get',
        params
    })
}