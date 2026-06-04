<template>
  <div class="purchaseHistoryDiv">
    <el-dialog
      :title="title"
      :visible="show"
      append-to-body
      :before-close="handleClose"
      :width="width"
    >
      <div style="margin-bottom: 10px;">
        <el-button type="primary" size="mini" :loading="exportLoading"  plain @click="exportHistory">导出</el-button>
        <el-button type="primary" size="mini" plain @click="openPriceChart">曲线图</el-button>
        <span v-if="purchaseAveragePriceAfter" style="color:#E6A23C;font-size: 13px;margin: 0 20px;">近30天平均采购价（分摊后）: {{purchaseAveragePriceAfter}}</span>
      </div>
      <el-table  
        ref="purchanseHistoryTableRef"
        :data="historyTableData"
        style="width: 100%"
        v-loading="loading"
        max-height="300px"
        class="tableClass">
          <el-table-column prop="purchaseOrderNo" label="采购单" align="center" width="150" show-overflow-tooltip />
          <el-table-column prop="purchaseTime" label="采购时间" align="center" width="110" show-overflow-tooltip />
          <el-table-column prop="purchaseQuantity" label="采购数量" align="center" width="80" show-overflow-tooltip />
          <el-table-column prop="purchasePriceBefore" label="采购价(分摊前)" align="center" width="120" show-overflow-tooltip />
          <el-table-column prop="purchasePriceAfter" label="采购价(分摊后)" align="center" width="120" show-overflow-tooltip />
          <el-table-column prop="payPurchaseApportionPrice" label="支付采购单价（分摊后）" align="center" width="175" show-overflow-tooltip class-name="no-wrap-header" />
          <el-table-column prop="productFee" label="产品费" align="center" width="100" >
              <template slot-scope="scope">
                  {{scope.row.productFee}} {{scope.row.productFeeUnit}}
              </template>
          </el-table-column>
          <el-table-column prop="productProfitRate" label="产品利润率" align="center" width="100" >
              <template slot-scope="scope">
                  {{scope.row.productProfitRate}} %
              </template>
          </el-table-column>
          <el-table-column prop="supplierName" label="供应商" align="center" min-width="160"  show-overflow-tooltip>
              <template slot-scope="scope">
                  <el-button type="text" size="small" @click="toSupplier(scope.row.providerUrl)">{{scope.row.supplierName}}</el-button>
              </template>
          </el-table-column>
      </el-table>
      <div slot="footer">
        <el-button type="default" size="mini" @click="handleClose">关闭</el-button>
      </div>
    </el-dialog>
    <!-- 采购分摊前后趋势图 -->
     <div class="price-chart">
      <el-dialog
        title=" "
        :visible.sync="priceChartDialogVisible"
        width="600px"
        @close="handleClosePriceChart"
      >
        <div class="price-chart-container">
          <div ref="priceChart" style="width: 100%; height: 400px;"></div>
          <div v-if="!chartData.series || chartData.series.length === 0" class="no-data-text">暂无数据</div>
        </div>
        
      </el-dialog>
     </div>
  </div>
 
</template>

<script>
import * as echarts from 'echarts';
// 接口引入
import {
  getPurchaseHistoryApi,
  exportPurchaseHistoryApi,
  chartPurchaseHistoryApi
 } from "@/api/purchaseManage/1688proMap";
export default {
  name: "ComponentName",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "历史采购"
    },
    width: {
      type: String,
      default: "1180px"
    },
    sureLoading: {
      type: Boolean,
      default: false
    },
    proId: {
      type: [String, Number],
      default: null
    },
    url1688: {
      type: String,
      default: null
    },
  },
  data() {
    return {
        loading: false,
        historyTableData: [], // 采购历史table数据
        purchaseAveragePriceAfter:'', // 近30天平均采购价（分摊后）
        priceChartDialogVisible: false, // 价格图表弹窗
        chartData: {}, // 图表数据
        exportLoading: false, // 导出loading
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.getPurchaseHistory();
      }
    }
  },
  methods: {
    handleClose() {
      this.$emit("update:show", false);
    },
    // 获取采购历史
    getPurchaseHistory(){
      const param= {
        id: this.proId,
        url1688:this.url1688,
      };
      this.loading = true;
      getPurchaseHistoryApi(param).then(res => {
        this.historyTableData = res.data.records;
        this.purchaseAveragePriceAfter = res.data.purchaseAveragePriceAfter;
      }).finally(() => {
        this.loading = false;
      });
    },
    // 导出
    exportHistory() {
      this.exportLoading = true;
      const exportParams = {
        id: this.proId,
        url1688:this.url1688,
      }
      exportPurchaseHistoryApi(exportParams).then(res => {
          this.exportFile(res, "历史采购.xlsx", "application/vnd.ms-excel");
      }).finally(() => {
        this.exportLoading = false;
      });
    },
    // 跳转供应商
    toSupplier(url) {
      url && window.open(url, '_blank');
    },
    // 获取图表数据
    getChartData() {
      const chartParams = {
        id: this.proId,
        url1688:this.url1688,
      }
      chartPurchaseHistoryApi(chartParams).then(res => {
        res.data && (this.chartData = res.data);
        this.$nextTick(() => {
          this.initChart();
        });
      });
    },
    // 打开采购价图表弹窗
    openPriceChart() {
      this.priceChartDialogVisible = true;
      this.getChartData();
    },
    initChart() {
      const chartDom = this.$refs.priceChart;
      if (!chartDom) return;
      const myChart = echarts.init(chartDom);
      const colorList = ["#9E87FF",  '#ffc29D', ];

      const option = {
          title: {
            text: ' ',
            textStyle: {
              color: '#409EFF'
            },
            right: 'right',
            subtext:`单位：${this.chartData.unit}`,
            subtextStyle: {
              fontSize: 12,
              color: '#999',
              lineHeight: -15,
            },
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
            label: {
                show: true,
                backgroundColor: '#fff',
                color: '#556677',
                borderColor: 'rgba(0,0,0,0)',
                shadowColor: 'rgba(0,0,0,0)',
                shadowOffsetY: 0
            },
            lineStyle: {
                width: 0
            }
            },
            backgroundColor: '#fff',
            textStyle: {
                color: '#5c6c7c'
            },
            padding: [10, 10],
            extraCssText: 'box-shadow: 1px 0 2px 0 rgba(163,163,163,0.5)'
          },
          legend: {
            data: ['分摊前采购价', '分摊后采购价'],
            icon: 'circle',
            itemWidth: 6,
            bottom: '10',
            textStyle: {
              color: '#333'
            },
          },
        
          grid: {
            left: '10%',
            right: '5%',
            top: '15%',
            bottom: '20%'
          },
          xAxis: {
            type: 'category',
            data: this.chartData.xData,
            axisLabel: {
              color: '#666'
            },
            axisLine: {
              lineStyle: {
                color: '#eee'
              }
            }
          },
          yAxis: {
            type: 'value',
            name: '采购价变化',
            nameTextStyle: {
              color: '#9E90FF',
              lineHeight: 50,
              fontSize: 14,
              fontWeight: 'bold',
            },
            axisLabel: {
              color: '#999'
            },
            splitLine: {
              lineStyle: {
                color: '#eee'
              }
            },
            axisLine: {
              show: false
            },
            axisTick:  {
              show: false
            },
          },
          series: [
            {
              name: '分摊前采购价',
              type: 'line',
              smooth: true,
              itemStyle: {
                normal: {
                    color: colorList[0],
                    borderColor: colorList[0]
                }
              },
              lineStyle: {
                width: 5,
                color: new echarts.graphic.LinearGradient(0, 0 , 1, 0, [{
                          offset: 0,
                          color: '#9effff'
                      },
                      {
                          offset: 1,
                          color: '#9E87FF'
                      }
                  ]),
                  shadowColor: 'rgba(158,135,255, 0.3)',
                  shadowBlur: 5,
                  shadowOffsetY: 10
              },
              data: this.chartData.series.length > 0 ? this.chartData.series[0].data : [],
            },
            {
              name: '分摊后采购价',
              type: 'line',
              smooth: true,
              itemStyle: {
                normal: {
                    color: colorList[1],
                    borderColor: colorList[1]
                }
              },
              lineStyle: {
                width: 5,
                color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{
                        offset: 0,
                        color: '#fe9a'
                    },
                    {
                        offset: 1,
                        color: '#fe9a8b'
                    }
                ]),
                shadowColor: 'rgba(254,154,139, 0.3)',
                shadowBlur: 5,
                shadowOffsetY: 10
              },
              data: this.chartData.series.length > 1 ? this.chartData.series[1].data : [],
            }
          ],

          // text: this.chartData.series && this.chartData.series.length === 0 ? '暂无数据' : '',
          // textAlign: 'center',
          // textVerticalAlign: 'middle',
          // textStyle: {
          //   fontSize: 14,
          //   color: '#999'
          // },
          // z: 10,

      };
      myChart.setOption(option);

      // 监听窗口大小变化，重绘图表（可选，保证响应式）
      window.addEventListener('resize', () => {
        myChart.resize();
      });
    },
    // 关闭弹窗时销毁图表
    handleClosePriceChart() {
      const chartDom = this.$refs.priceChart;
      if (chartDom && chartDom.chart) {
        chartDom.chart.dispose();
      }
    },
    
  }
}
</script>

<style scoped lang="scss">
.formbox {
  width: 90%;
}
.purchaseHistoryDiv{
  ::v-deep .el-dialog {
    border-radius: 25px!important;
  }
}
.price-chart {
  ::v-deep .el-dialog__body {
    padding: 12px 20px 20px 20px !important;
  }
  
}
.price-chart-container {
  position: relative;
  width: 100%;
  height: 400px;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.no-data-text {
  position: absolute;
  color: #999;
  font-size: 14px;
  text-align: center;
  z-index: 10;
}

::v-deep .no-wrap-header .cell {
  white-space: nowrap;
}

</style>