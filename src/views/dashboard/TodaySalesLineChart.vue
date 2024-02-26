<template>
  <div :class="className" :style="{height:height,width:width}"/>
</template>

<script>
import echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
import resize from './mixins/resize'

import {getTodaySales} from '@/api/business/chart'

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
      default: '350px'
    },
    autoResize: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      chart: null,
      todayData: [],
      yesterdayData: []
    }
  },
  watch: {
    // chartData: {
    //   deep: true,
    //   handler(val) {
    //     this.setOptions(val)
    //   }
    // }
  },
  mounted() {
    this.$nextTick(() => {
      this.initChart()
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
    initChart() {
      getTodaySales().then(dt=>{
        this.todayData = dt.data.today
        this.yesterdayData = dt.data.yesterday
        this.chart = echarts.init(this.$el, 'macarons')
        this.setOptions()
      })
    },
    setOptions({ expectedData, actualData } = {}) {
      this.chart.setOption({
        title: { // 无数据时占位用
          show: (this.todayData.length === 0 && this.yesterdayData.length === 0), // 判断有没有数据，没有则show为true
          textStyle: {
            color: '#ccc',
            fontSize: 18
          },
          text: "暂无数据",
          left: "center",
          top: "center"
        },
        xAxis: {
          type: 'category',
          data: [ 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 ,10, 11,12,13,14,15,16,17,18,19,20,21,22,23,24],
          boundaryGap: false,
          axisTick: {
            show: false
          }
        },
        yAxis: {
            type: 'value'
        },
        series: [{
            name: '今日',
            data: this.todayData,
            type: 'line',
            smooth: true,
            animationDuration: 2800,
            animationEasing: 'quadraticOut',
            itemStyle: {
              normal: {
                color:'#928CEE'
             }
          }
        },{
          name: '昨日',
            data: this.yesterdayData,
            type: 'line',
            smooth: true,
            animationDuration: 2800,
            animationEasing: 'quadraticOut',
            itemStyle: {
              normal: {
                color:'#EEB238'
             }
          }
        }],
        grid: {
          left: 10,
          right: 10,
          bottom: 60,
          top: 30,
          containLabel: true
        },
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross'
          },
          padding: [5, 10]
        },
        legend: {
          // orient 设置布局方式，默认水平布局，可选值：'horizontal'（水平） ¦ 'vertical'（垂直）
          orient: 'horizontal',
          // x 设置水平安放位置，默认全图居中，可选值：'center' ¦ 'left' ¦ 'right' ¦ {number}（x坐标，单位px）
          x: 'left',
          // y 设置垂直安放位置，默认全图顶端，可选值：'top' ¦ 'bottom' ¦ 'center' ¦ {number}（y坐标，单位px）
          y: 'top',
          data: ['今日','昨日']
          }
      })
    }
  }
}
</script>
