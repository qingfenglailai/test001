<template>
  <div class="app-container home">
    <el-row :gutter="20">
      <el-col :span="8">
        <div class="grid-content bg-purple">
          今日订单统计
          <div class="chart-wrapper">
            <pie-chart :chart-data="todayOrder" title="今日订单"/>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="grid-content bg-purple">
          今日销售统计
          <div class="chart-wrapper">
            <today-sales-line-chart/>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="grid-content bg-purple">
          今日热销SKU
          <div class="chart-wrapper">
            <!-- <bar-chart /> -->
            <today-sku-chart/>
          </div>
        </div>
      </el-col>
    </el-row>
    <el-divider />
     <el-row :gutter="20">
      <el-col :span="4">
        <div class="grid-content bg-purple">
          商户数据
          <div class="chart-wrapper">
            <div style="font-size:1.2rem;margin-top:1rem;"><i class="el-icon-download"></i>APP安装总数 {{appInstallData.installNum}}</div>
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="grid-content bg-purple">
          app授权申请
          <div class="chart-wrapper">
            <pie-chart :chart-data="appAuthData" title="app安装申请"/>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="grid-content bg-purple">
          <!-- 通知 -->
          <div class="chart-wrapper">
            <el-tabs tab-position="left">
              <el-tab-pane label="内部公告">
                <el-table
                  :data="noticeData"
                  style="width: 100%">
                  <el-table-column label="日期" align="center">
                    <template slot-scope="scope">
                      <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="noticeTitle"
                    label="标题">
                    <template slot-scope="scope">
                      <el-link @click="openPre(scope.row)">{{scope.row.noticeTitle}}</el-link>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
              <el-tab-pane label="商户通知">
                <el-table
                  :data="merchantNoticeData"
                  style="width: 100%">
                  <el-table-column label="日期" align="center">
                    <template slot-scope="scope">
                      <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d}') }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column
                    prop="noticeTitle"
                    label="标题">
                    <template slot-scope="scope">
                      <el-link @click="openPre(scope.row)">{{scope.row.noticeTitle}}</el-link>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>
      </el-col>
    </el-row>
    <el-divider />
    <el-dialog title="通知" :visible.sync="openPreview" :fullscreen="true" width="780px" append-to-body>
      <notice-pre-view :content="noticeForm.noticeContent" :title="noticeForm.noticeTitle"/>
    </el-dialog>
  </div>
</template>

<script>
import RaddarChart from './dashboard/RaddarChart'
import PieChart from './dashboard/PieChart'
import TodaySkuChart from './dashboard/TodaySkuChart'

import {getTodayOrder, getAppInstallData, getAppAautData, getNotice, getMerchantNotice} from '@/api/business/chart'
import TodaySalesLineChart from './dashboard/TodaySalesLineChart.vue'
import NoticePreView from '@/views/system/notice/preview.vue'

export default {
  name: "index",
  components: {
    PieChart,
    RaddarChart,
    TodaySkuChart,
    TodaySalesLineChart,
    NoticePreView
  },
  data() {
    return {
      // 版本号
      version: "3.4.0",
      todayOrder: [],
      hotSales: {},
      appAuthData: [],
      noticeData: [],
      merchantNoticeData: [],
      appInstallData: {},
      openPreview: false,
      noticeForm:{
        noticeContent: '',
        noticeTitle: ''
      }
    };
  },
  created() {
    this.init();
  },
  methods: {
    init(){
      getTodayOrder().then(dt=>{
        if (dt && dt.length>0) {
          for (let index = 0; index < dt.length; index++) {
            //TO_BE_SUBMITTED, SUBMITTED, COMPLETED, ABNORMAL
            if (dt[index].name == 'TO_BE_SUBMITTED') {
              dt[index].name = '未处理订单'
            }
            if (dt[index].name == 'SUBMITTED') {
              dt[index].name = '已提交订单'
            }
            if (dt[index].name == 'COMPLETED') {
              dt[index].name = '已完成订单'
            }
            if (dt[index].name == 'ABNORMAL') {
              dt[index].name = '异常订单'
            }
          }
          this.todayOrder = dt
        }
      })
      getAppAautData().then(dt=>{
        var rest = []
        if (dt!=null) {
          rest.push({'name':'提交申请数量','value':dt.total})
          rest.push({'name':'未处理申请数','value':dt.inactive})
        }else{
          rest.push({'name':'提交申请数量','value':0})
          rest.push({'name':'未处理申请数','value':0})
        }
        this.appAuthData = rest
      })
      getNotice().then(dt=>{
        this.noticeData = dt.records
      })
      getMerchantNotice().then(dt=>{
        this.merchantNoticeData = dt
      })
      getAppInstallData().then(dt=>{
        this.appInstallData = dt
      })
    },
    goTarget(href) {
      window.open(href, "_blank");
    },
    openPre(row){
      this.openPreview = true
      this.noticeForm.noticeTitle = row.noticeTitle
      this.noticeForm.noticeContent = row.noticeContent
    },
  },
};
</script>

<style scoped lang="scss">
.home {
  blockquote {
    padding: 10px 20px;
    margin: 0 0 20px;
    font-size: 17.5px;
    border-left: 5px solid #eee;
  }
  hr {
    margin-top: 20px;
    margin-bottom: 20px;
    border: 0;
    border-top: 1px solid #eee;
  }
  .col-item {
    margin-bottom: 20px;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h4 {
    margin-top: 0px;
  }

  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 100;
  }

  p {
    margin-top: 10px;

    b {
      font-weight: 700;
    }
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }
}
</style>

