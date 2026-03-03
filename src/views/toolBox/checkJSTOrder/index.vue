<template>
  <div class="app-container">
    <h2 style="color: #333;margin-top: 0;">查询聚水潭订单信息</h2>
    <!-- 表单 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox"
      label-width="70px"
    >
      <el-form-item label="店铺" prop="storeId">
        <el-select
          v-model="queryParams.storeId"
          placeholder="请选择店铺"
          style="width: 220px;"
          clearable
          size="small"
          filterable
        >
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item  prop="outerOrderNo">
        <el-input 
        size="small" 
        style="width: 220px;" 
        clearable v-model="queryParams.outerOrderNo" 
        placeholder="回车Enter批量搜索店铺单号"
        @keyup.enter.native="mulHandleQuery(queryParams.outerOrderNo)"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          v-hasPermi="['toolBox:JSTOrder:query']"
          >查询订单信息</el-button
        >
      </el-form-item>

    </el-form>

    <!-- 单号批量查询弹窗 -->
    <MulSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      @save="saveMulSearch"
    ></MulSearchDialog>
    <!-- 聚水潭订单查询确认弹窗 -->
    
  </div>
</template>

<script>
// 接口
import { queryJSTOrderApi } from "@/api/toolBox/searchJST";
import { listStoreApi } from "@/api/pub/pubApi";

// 组件
import MulSearchDialog from "@/views/billManage/billDetails/components/mulSearchDialog.vue";

export default {
  name: 'JstOrderQuery',
  components:{
    MulSearchDialog,
  },
  props: {},
  data() {
    return {
      loading: false, // 加载
      total: 0, // 总条数
      queryParams: {
        storeId: "",
        outerOrderNo: "",
      },
      mulSearchDialogData:{
        show: false,
      },
      storeOptions: [], // 店铺列表下拉数据
    };
  },
  mounted() {
    this.getStoreOptions();
  },
  methods: {
    // 查询订单
    handleQuery(){
      const orderNos = this.queryParams.outerOrderNo
      .split(/[,，\n\s]+/)  // 支持中英文逗号、换行、空格
      .map(item => item.trim())  // 去除首尾空格
      .filter(item => item);  // 过滤空值


      const params = {
        storeId: this.queryParams.storeId,
        outerOrderNo: orderNos,
      }
      if (!this.queryParams.storeId || !this.queryParams.outerOrderNo || !this.queryParams.outerOrderNo.trim()) {
        this.$message.warning('请先选择店铺并填写单号再进行查询');
        return;
      }
      if (orderNos.length > 5000) {
        this.$message.warning(`一次最多只能查询5000个订单`);
        return;
      }

      this.$confirm(
        '确定查询后，系统会按照你输入的单号进行查询，查询将在1小时内完成，请耐心等待，企业微信-业务助手会把结果私聊到你的企业微信！！！',
        '查询确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          center: false
        }
      ).then(() => {
        console.log(params,'查询参数');
        queryJSTOrderApi(params).then(res => {
          this.$message.success('查询请求已提交，请耐心等待企业微信通知');
        });
      }).catch(() => {

      });
      
    },
    // 获取店铺列表
    getStoreOptions() {
      listStoreApi().then(res => {
        this.storeOptions= res.data || [];
      });
    },

    // 批量查询
    mulHandleQuery(data) {
      if (!data || !data.trim()){
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    // 保存
    saveMulSearch(data) {
      this.queryParams.outerOrderNo = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },
  }
};
</script>

<style lang="scss" scoped>

</style>