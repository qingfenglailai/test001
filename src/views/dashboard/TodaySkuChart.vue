<template>
  <div :class="className" :style="{minHeight:height,width:width}" />
</template>

<script>
import echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
import resize from './mixins/resize'

const animationDuration = 6000

import {getHotSale} from '@/api/business/chart'
export default {
  mixins: [resize],
  props: {
    className: {
      type: String,
      default: 'chart'
    },
    width: {
      type: String,
      default: '100%'
    },
    height: {
      type: String,
      default: '300px'
    }
  },
  data() {
    return {
      chart: null,
      dtHead: [],
      dtToday: [],
      dtYesterday: []
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.init()
    })
  },
  beforeDestroy() {
    if (!this.chart) {
      return
    }
    this.chart.dispose()
    this.chart = null
  },
  methods: {
    init(){
      getHotSale().then(dt=>{
        this.dtHead = dt.data.sku
        // this.dtHead = [
        //   'nadhiofowifwfowhfwofwoejwjweoeqoiweuqoieuqeuqwueqeuqoi','bubu','bddgsafdsfsaf','hfwofwoejwjweoeqoiweuqoieuqeuqwueqeuqoi','121212122121', 'hfwofwoejwjweoeqoiweuqoieuqeuqwueqeuqoi',
        // ]
        this.dtToday = dt.data.today
        // this.dtToday = [
        //   1000000,700,10,99
        // ]
        this.dtYesterday = dt.data.yesterday
        this.initChart()
      })
    },
    initChart() {
      this.chart = echarts.init(this.$el, 'macarons')

      this.chart.setOption({
        title: { // 无数据时占位用
          show: (this.dtToday.length === 0 && this.dtYesterday.length === 0), // 判断有没有数据，没有则show为true
          textStyle: {
            color: '#ccc',
            fontSize: 18
          },
          text: "暂无数据",
          left: "center",
          top: "center"
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: { // 坐标轴指示器，坐标轴触发有效
            type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
          }
        },
        grid: {
          top: 10,
          left: '2%',
          right: '2%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [{
          type: 'category',
          data: this.dtHead,
          axisTick: {
            alignWithLabel: true
          },
          axisLabel: {
            interval:0,
            rotate:20,
            // formatter: function(params) {
            //     var newParamsName = "";
            //     var paramsNameNumber = params.length;
            //     // 设置一行显示多少字
            //     var provideNumber = 10;
            //     var rowNumber = Math.ceil(paramsNameNumber / provideNumber);
            //     if (paramsNameNumber > provideNumber) {
            //       for (var p = 0; p < rowNumber; p++) {
            //         var tempStr = "";
            //         var start = p * provideNumber;
            //         var end = start + provideNumber;
            //         if (p == rowNumber - 1) {
            //           tempStr = params.substring(start, paramsNameNumber);
            //         } else {
            //           tempStr = params.substring(start, end) + "\n";
            //         }
            //         newParamsName += tempStr;
            //       }
            //     } else {
            //       newParamsName = params;
            //     }
            //     return newParamsName
            //   }
          }
        }],
        yAxis: [{
          type: 'value',
          axisTick: {
            show: false
          }
        }],
        series: [{
          name: '今日',
          type: 'bar',
          // stack: 'vistors',
          // barWidth: '60%',
          data: this.dtToday,
          animationDuration,
          itemStyle: {
              normal: {
                color:'#928CEE'
             }
          }
        }, {
          name: '昨日',
          type: 'bar',
          // stack: 'vistors',
          // barWidth: '60%',
          data: this.dtYesterday,
          animationDuration,
          itemStyle: {
              normal: {
                color:'#EEB238'
             }
          }
        }]
      })
    }
  }
}
</script>
