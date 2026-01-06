<template>
  <div class="app-container">
    <!-- form -->
    <el-form
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      class="form-style"
      label-width="70px"
    >
    <el-button type="primary" :plain="activeButton !== 'thisMonth'" round size="mini" @click="setThisMonth" >本月</el-button>
    <el-button type="primary" :plain="activeButton !== 'lastMonth'"  round size="mini" @click="setLastMonth" >上月</el-button>
    <el-button type="primary":plain="activeButton !== 'custom'" round size="mini" @click="setCustom" >自定义</el-button>
    <el-form-item class="timeStyle" label="时间范围" prop="">
        <div>
          <el-date-picker
            v-model="queryParams.monthFrom"
            style="width: 180px"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM"
            type="month"
            @change="getDashboardMonthlyData"
          ></el-date-picker>
          <span style="box-sizing: border-box; margin: 0 6px">至</span>
          <el-date-picker
            v-model="queryParams.monthTo"
            style="width: 180px"
            size="small"
            placeholder="结束时间"
            value-format="yyyy-MM"
            type="month"
            :picker-options="endPickerOptions"
            @change="getDashboardMonthlyData"
          ></el-date-picker>
        </div>
      </el-form-item>
    </el-form>
    <!-- 总局总览 -->
    <div class="dashboard-container">
      <el-row :gutter="22" class="dashboard-row">
        <el-col :span="6">
          <div class="dashboard-card">
            <div class="card-title">
              <i class="el-icon-bank-card"></i>
               消费金额
            </div>
            <div class="card-value">${{formatMoneyHandle(dashboardMonthlyData.consumptionAmount)}}</div>
            <div
                class="trend-percent"
                :class="getTrendClass(dashboardMonthlyData.commissionAmountPercent)"
              >
                <span v-if="dashboardMonthlyData.commissionAmountPercent === '--'" style="color: #999;"> -- </span>
                <span v-else>
                  <i :class="getTrendIcon(dashboardMonthlyData.commissionAmountPercent)"></i>
                  {{dashboardMonthlyData.commissionAmountPercent}} % 
                </span>
              </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="dashboard-card">
            <div class="card-title">
              <i class="el-icon-s-data"></i>
               活跃会员数
            </div>
            <div class="card-value">{{dashboardMonthlyData.memberCount}}</div>
            <div
                class="trend-percent"
                :class="getTrendClass(dashboardMonthlyData.memberCountPercent)"
              >
                <span v-if="dashboardMonthlyData.memberCountPercent === '--'" style="color: #999;"> -- </span>
                <span v-else>
                  <i :class="getTrendIcon(dashboardMonthlyData.memberCountPercent)"></i>
                  {{dashboardMonthlyData.memberCountPercent}} %
                </span>
              </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="dashboard-card">
            <div class="card-title">
              <i class="el-icon-s-finance"></i>
              已返点金额
            </div>
            <div class="card-value">${{formatMoneyHandle(dashboardMonthlyData.rebatePoint)}}</div>
            <div
                class="trend-percent"
                :class="getTrendClass(dashboardMonthlyData.rebatePointPercent)"
              >
                <span v-if="dashboardMonthlyData.rebatePointPercent === '--'" style="color: #999;"> -- </span>
                <span v-else>
                  <i :class="getTrendIcon(dashboardMonthlyData.rebatePointPercent)"></i>
                  {{dashboardMonthlyData.rebatePointPercent}} %
                </span>
              </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="dashboard-card">
            <div>
              <span class="card-text">累计返点金额：</span> <span class="card-value"> ${{formatMoneyHandle(dashboardPointData.releasedPointTotal)}}</span>
            </div>
            <div>
              <span class="card-text">待返点金额: </span> <span class="card-value"> ${{formatMoneyHandle(dashboardPointData.unReleasedPointTotal)}}</span>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
     <!-- 年度消费额图表  -->
    <div class="charts-container">
      <div ref="lineChart" class="chart-item chart-item1"></div>
      <div ref="pieChart" class="chart-item chart-item2"></div>
    </div>
    <!-- 客户排行TOP15列表 -->
     <div>
      <h3 style="color:#606266 ;">客户排行榜top15</h3>
      <el-table
        v-loading="loading"
        :data="tableData"
        ref="mainTableRef"
        highlight-selection-row
      >
        <el-table-column label="客户" prop="cusCode"  align="center"></el-table-column>
        <el-table-column label="会员等级" prop="memberLevel" align="center"></el-table-column>
        <el-table-column label="累计消费" prop="commissionAmount" align="center"></el-table-column>
        <el-table-column label="全部返点" prop="pointTotal" align="center"></el-table-column>
        <el-table-column label="已返点" prop="releasedPointTotal" align="center"></el-table-column>
        <el-table-column label="余额情况" prop="balanceAbout" align="center">
          <template slot-scope="scope">
            <el-button :type="scope.row.balanceAbout === '1' ? 'success' : 'warning'" round plain size="mini">{{scope.row.balanceAbout === '1' ? '正常' : '欠费'}}</el-button>
          </template>
        </el-table-column>
      </el-table>
     </div>
  </div>
</template>

<script>
import {
  dashboardPointDataApi,
  dashboardMonthlyDataApi,
  commissionAmountMonthlyApi,
  memberLevelPieDataApi,
  top15CusMemberApi
} from "@/api/memberManage/dashboard";
import { formatMoney } from "@/utils/formatMoney";
import * as echarts from 'echarts';
export default {
  name: 'MemberDashbord',
  props: {},
  data() {
    return {
        loading: false,
        queryParams: {
          monthFrom: '',
          monthTo: '',
        },
        tableData: [],
        endPickerOptions: {
          disabledDate: time => {
            if (!this.queryParams.monthFrom) {
              return false;
            }
            return (
              time.getTime() < new Date(this.queryParams.monthFrom).getTime()
            );
          },
        },
        lineData: [],
        pieData: [],
        presetColors: [
          '#73DDFF',
          '#73ACFF',
          '#FDD56A',
          '#FDB36A',
          '#58D5FF',
          '#9E87FF',
          '#409EFF',
          '#8CC6FF',
          '#F56C6C', // 红色系
          '#E6A23C',
          '#67C23A', // 绿色系
          '#909399', // 灰色系
          '#409EFF',
          '#9E87FF',
          '#67C23A',
          '#E6A23C',
        ], // 预设颜色
        dashboardMonthlyData: {
          commissionAmountPercent: '',
          consumptionAmount: '',
          memberCount: '',
          memberCountPercent: '',
          rebatePoint: '',
          rebatePointPercent: ''
        },
        dashboardPointData:{
          releasedPointTotal: '',
          unReleasedPointTotal: '',
        },
        activeButton: 'thisMonth', //  默认本月
    };
  },
  created() {
    this.setThisMonth();
    this.getPieChart();
    this.getLineChart();
  },
  mounted() {
    this.getDashboardMonthlyData();
    this.getDashboardPointData();
    this.getTableData();
  },
  methods: {
    // top15客户排行
    getTableData() {
      top15CusMemberApi().then(res => {
        this.tableData = res.data || [];
      });
    },
    // 获取饼状图
    getPieChart(){
      memberLevelPieDataApi().then(res=>{
        this.pieData = (res.data || []).map((item, index) => {
          return {
            ...item,
            color: this.presetColors[index % this.presetColors.length] // 循环使用颜色
          };
        });
        
        this.$nextTick(() => {
          this.initPieChart();
        });
      })
      .catch(err => {
        console.error('获取饼状图数据失败:', err);
      });
    },
    // 获取年度消费趋势折线图
    getLineChart(){
      commissionAmountMonthlyApi().then(res=>{
        this.lineData = res.data || [];
        this.$nextTick(() => {
          this.initLineChart();
        });
      })
      .catch(err => {
        console.error('获取年度消费趋势折线图失败:', err);
      });
    },
    // 数据总览前3卡
    getDashboardMonthlyData(){
      if(!this.queryParams.monthFrom || !this.queryParams.monthTo){
        return this.$message.error('时间范围不全');
      } 
      dashboardMonthlyDataApi(this.queryParams).then(res=>{
        this.dashboardMonthlyData = res.data || {};
      })
      .catch(err => {
        console.error('获取月度数据失败:', err);
      });
    },
   
    // 设置月份范围
    setMonthRange(offset) {
      const date = new Date();
      date.setMonth(date.getMonth() + offset);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const formattedDate = `${year}-${month}`;
      
      this.queryParams.monthFrom = formattedDate;
      this.queryParams.monthTo = formattedDate;
      this.getDashboardMonthlyData();
    },
    // 时间选择
    setThisMonth(){
      this.setMonthRange(0);
      this.activeButton = 'thisMonth';
    },
    setLastMonth(){
      this.setMonthRange(-1);
      this.activeButton = 'lastMonth';
    },
    setCustom(){
      this.activeButton = 'custom';
      this.queryParams.monthFrom = '';
      this.queryParams.monthTo = '';
    },
    // 总览数据第4卡
    getDashboardPointData(){
      dashboardPointDataApi().then(res=>{
        this.dashboardPointData = res.data || {};
      })
    },
    getTrendClass(val) {
      return Number(val) < 0 ? "trend-down" : "trend-up";
    },
    getTrendIcon(val) {
      return Number(val) < 0 ? "el-icon-caret-bottom" : "el-icon-caret-top";
    },
    initLineChart() {
      const chart = echarts.init(this.$refs.lineChart);
      let that = this
      const option = {
        grid:{
          top: 150
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'line'
          }
        },
        toolbox:{
          show: true,
          feature: {
          saveAsImage: {
            name: '年度消费额趋势',
            title: '保存为图片',
            type: 'png',
            pixelRatio: 2
          }
        },
          right: '10px',
          top: '10px'
        },
        xAxis: {
          type: 'category',
          data: this.lineData.map(item => item.month),
          axisLabel: {
            color: '#666'
          },
          axisLine: {
            lineStyle: {
                color: '#999'
            }
          },
        },
        yAxis: {
          type: 'value',
          name: '消费额 ($)',
          axisTick:{
            show: false
          },
          axisLabel: {
            formatter: '{value}',
            color: '#666'
          },
          axisLine: {
            show: false,
            lineStyle: {
                color: '#333'
            },
          },
          nameTextStyle: {
            color: '#999'
          },
          splitLine:{
            show: false,
          },
          splitArea: {
            show: false
        }
        },
        series: [{
          name: '消费额',
          type: 'line',
          smooth: true,
          data: this.lineData.map(item => item.commissionAmount),
          label: {
            show: true,
            formatter: function(params){
              // return '$' + params.value;
              return '$' + that.formatMoneyHandle(params.value);
            },
            color: '#666'
          },
          lineStyle: {
            normal: {
                width: 2,
                color: {
                    type: 'linear',
                    colorStops: [{
                        offset: 0,
                        color: '#409EFF' // 0% 处的颜色
                    }, {
                        offset: 1,
                        color: '#8CC6FF' // 100% 处的颜色
                    }],
                    globalCoord: false // 缺省为 false
                },
                shadowColor: 'rgba(64, 158, 255, 0.3)',
                shadowBlur: 6,
                shadowOffsetY: 10
            }
        },
        itemStyle: {
            normal: {
              color: '#fff',
              borderWidth: 2,
              borderColor: '#409EFF'
            }
        },
        }]
      };
      chart.setOption(option);
      window.addEventListener('resize', chart.resize());
    },
    initPieChart() {
      const chart = echarts.init(this.$refs.pieChart);
      const that = this;
      const option = {
        // tooltip: {
        //   trigger: 'item',
        //   formatter: '{b}:{d}%',
        // },
        title: {
          text: '客户等级分布',
          left: 'center',
          top: '40%',
          textStyle: {
            fontWeight: 'bold',
            color: '#606266',
          },
        },
        legend: {
          top: 'bottom',
          left: 'center',
          data: this.pieData.map(item => item.memberLevel),
          textStyle: {
            color: '#666',
            fontSize: 12,
            fontFamily: 'normal',
          },
          itemWidth: 18,
          itemGap: 15,
          // 设置图例项的宽度和高度
          itemWidth: 8,
          itemHeight: 8,
          // 增加图例容器的宽度
          width: 'auto', // 自动计算宽度
          // 调整图例的布局
          orient: 'horizontal', // 水平布局
          // 添加图例的边距
          padding: [10, 0, 10, 10],
          formatter: function(name) {
            const item = that.pieData.find(i => i.memberLevel === name);
            return name + ' ' + (item ? item.levelPercent + '%' : '');
          }
        },
        series: [{
          name: '会员等级分布',
          type: 'pie',
          radius: ['40%', '63%'],
          center: ['50%', '42%'], // 将中心点向上移动，从默认的 50% 改为 40%
          label: {
            show: false, // 显示标签
            position: 'outside', // 标签位置在外部
            formatter: '{b}: {d}%', // 标签格式
            color: '#666', // 标签颜色
            avoidLabelOverlap: true,
            align: 'left',
          },
          labelLine: {
            show: true,
            // normal: {
            //     length: 20,
            //     length2: 30,
            //     lineStyle: {
            //         width: 1,
            //         opacity: 0.8
            //     }
            // }
          },
          emphasis: {
            label: {
              show: true,
              fontSize: '16',
              fontWeight: 'bold',
              formatter: function(params) {
                return params.name + ': ' + params.percent + '%';
              },
              position: 'center',
            },
            // labelLine: {
            //   show: true,
            // }
          },
          data: this.pieData.map(item => ({
            name: item.memberLevel,
            value: item.levelPercent,
            itemStyle: {
              color: item.color
            }
          })),
        }]
      };
      chart.setOption(option);
      // ✅ 默认高亮“启程”
      this.$nextTick(() => {
        const startIndex = this.pieData.findIndex(item => item.memberLevel === '启程');
        if (startIndex !== -1) {
          chart.dispatchAction({
            type: 'highlight',
            seriesIndex: 0,
            dataIndex: startIndex
          });
        }
      });

        // ✅ 监听 hover 事件，动态控制
      chart.on('mouseover', (params) => {
        if (params.name !== '启程') {
          chart.dispatchAction({
            type: 'downplay',
            seriesIndex: 0,
            dataIndex: this.pieData.findIndex(item => item.memberLevel === '启程')
          });
        }
      });

      chart.on('mouseout', (params) => {
        if (params.name !== '启程') {
          chart.dispatchAction({
            type: 'highlight',
            seriesIndex: 0,
            dataIndex: this.pieData.findIndex(item => item.memberLevel === '启程')
          });
        }
      });

      window.addEventListener('resize', chart.resize());
    },
    formatMoneyHandle(money) {
      return formatMoney(money, 2);
    },
  }
};
</script>

<style lang="scss" scoped>
.form-style{
  .timeStyle{
    margin-left: 10px;
    vertical-align: baseline;
  }
}

.dashboard-container {
  padding: 10px 20px;
  .dashboard-row {
    margin: 0 !important;
    display: flex;
    justify-content: space-between;
    flex-wrap: nowrap; // 强制不换行
  }

  .dashboard-card {
    padding: 24px 40px;
    height: 150px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0; // 防止内容溢出
  }
  .card-title {
    display: flex;
    align-items: center;
    font-size: 14px;
    color: #999;

    i {
      margin-right: 4px;
      font-size: 18px;
      color: #666;
    }
  }

  .card-value {
    font-size: 30px;
    font-weight: bold;
    color: #606266;
    margin: 14px 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .card-text{
    width: 100px;
    display: inline-block;
    font-size: 14px;
    color: #999;
  }


  .trend-percent {
    display: flex;
    align-items: center;
    font-weight: 500;

    i {
      margin-right: 2px;
      font-size: 12px;
    }

    &.trend-up {
      color: #67c23a;
    }

    &.trend-down {
      color: #f56c6c;
    }
  }

}
.charts-container {
  display: flex;
  justify-content: space-between;
  margin-top: 20px;
  min-height: 300px; 

  .chart-item {
    height: 370px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    padding-bottom: 10px;
  }
  .chart-item1{
    width: 60%;
  }
  .chart-item2{
    width: 38%;
  }
}
</style>