<!-- 售后导入按钮 -->
<template>
  <el-dialog
    title="售后导入"
    :visible="show"
    append-to-body
    :before-close="close"
    width="800px"
  >
    <div class="tips">
      注意：请通过下载指定excel模板《<el-link type="primary" @click="handleExcelOutEx">售后导入模板</el-link>》导入
    </div>
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      label-width="80px"
      class="form"
    >
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="售后类型" prop="type">
          <el-select
            v-model="formData.type" class="width100"
            placeholder="请选择售后类型"
            clearable size="small" filterable>
            <el-option
              v-for="item in typeOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="售后原因" prop="reason">
            <el-select
              v-model="formData.reason" class="width100"
              placeholder="请选择售后类型"
              clearable size="small" filterable>
              <el-option
                v-for="(item, index) in reasonOptions"
                :key="index"
                :label="item.reason"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="责任部门" prop="deptTo">
            <el-select
              v-model="formData.deptTo" class="width100"
              placeholder="请选择责任部门"
              clearable size="small" filterable>
              <el-option
                v-for="item in deptToOptions"
                :key="item.value"
                :label="item.label"
                :value="item.label"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="售后备注">
            <el-input
              type="textarea" class="width100"
              v-model="formData.note"
              :rows="3"
              placeholder="请输入售后备注"
            >
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="上传文件" prop="title">
            <el-upload
              ref="upload"
              action=""
              :file-list="fileList"
              :auto-upload="true"
              :http-request="upload"
              :before-upload="handleBeforeUpload"
              :on-error="handleUploadError"
            >
              <el-button
                slot="trigger"
                :loading="loading"
                size="small"
                type="primary"
              >选取文件</el-button
              >
            </el-upload>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template v-if="resultInfo">
      <div class="section">
        <div class="section-title">
          上传结果（成功导入：<span class="success-text">{{
            resultInfo.successNum || 0
          }}</span
        >条，失败导入：<span class="error-text">{{
            resultInfo.errorNum || 0
          }}</span
        >条）
        </div>
        <div class="section-content">
          <div
            class="fail-info"
            v-for="(item, i) in resultInfo.errorDTOList || []"
            :key="i"
          >
            {{ i + 1 + "、" + item.errorMessage }}
          </div>
        </div>
      </div>
    </template>

  </el-dialog>
</template>
<script>
import {productLocalDownBillInfoTemplate } from "@/api/productLib/index";
import {
  importNewNumber,
  listAfterSalesReasonApi
} from "@/api/afterSalesManage/afterSales";
export default {
  name: "uploadAfterSales",
  props: {
    show: Boolean,
    type: {
      type: String,
      default: "add"
    },
    data: Array
  },
  data() {
    return {
      loading: false,
      typeOptions: [], // 售后类型list
      reasonOptions: [], // 售后原因list
      deptToOptions: [
        { value: "无", label: "无" },
        { value: "采购", label: "采购" },
        { value: "业务维护", label: "业务维护" },
        { value: "业务开发", label: "业务开发" },
        { value: "订单", label: "订单" },
        { value: "杭州仓-质检", label: "杭州仓-质检" },
        { value: "杭州仓-打包", label: "杭州仓-打包" },
        { value: "东莞仓-质检", label: "东莞仓-质检" },
        { value: "东莞仓-打包", label: "东莞仓-打包" }
      ], // 责任部门list
      formData: {
        type: '', // 售后类型
        reason: '', // 售后原因
        deptTo: '', // 责任部门
        note: '', // 售后备注
      },
      rules: {
        type: [
          { required: true, message: "请选择售后类型", trigger: "change" }
        ],
        reason: [
          { required: true, message: "请选择售后原因", trigger: "change" }
        ],
        deptTo: [
          { required: true, message: "请选择责任部门", trigger: "change" }
          ]
      },
      paginationData: {
        page: 1,
        size: 20,
        total: 0
      },
      fileList: [],
      resultInfo: null,
      maxSize: 10
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.fileList = [];
        this.resultInfo = null;
      }
    }
  },
  created() {
    this.getAfterTypeData();
    this.getReasonOptions();
  },
  methods: {
    // 下载指定模板
    handleExcelOutEx(){
      productLocalDownBillInfoTemplate().then(res=>{
        this.exportFile(res, "本地产品库报价模板.xlsx", "application/vnd.ms-excel");
      })
    },

    handleBeforeUpload(file) {
      if (file.size > this.maxSize * 1024 * 1024) {
        this.$message.error(`文件超过最大限制：${this.maxSize}M`);
        return false;
      }
    },
    handleUploadError() {
      this.$message({
        type: "error",
        message: "上传失败"
      });
    },
    upload(file) {
      let formData = new FormData();
      formData.append("file", file.file);
      this.loading = true;
      importNewNumber(formData)
        .then(res => {
          console.log(res);
          this.resultInfo = res.data;
        })
        .finally(() => {
          this.loading = false;
        });
    },

    save() {
      this.$refs.upload.submit();
      this.close();
      this.$emit("save");
    },
    close() {
      this.$emit("update:show", false);
    },
    // 获取售后类型
    getAfterTypeData(){
      this.getDicts('after_sales_type').then(res=>{
        this.typeOptions = res.data;
      })
    },
    // 获取售后原因下拉列表
    getReasonOptions() {
      listAfterSalesReasonApi().then(res => {
        this.reasonOptions = res.data;
      });
    },


  }
};
</script>
<style lang="scss" scoped>
.tips {
  display: flex;
  align-items: center;
}
.form {
  padding-top: 26px;
}
.section {
  margin-bottom: 40px;
  .section-title {
    font-size: 16px;
    line-height: 40px;
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    &::before {
      content: "";
      display: block;
      width: 4px;
      height: 14px;
      background: #409eff;
      border-radius: 1px;
      margin-right: 10px;
    }
  }
  .btns-bar {
    margin-bottom: 10px;
  }
}
.success-text {
  color: #67c23a;
}
.error-text {
  color: #f56c6c;
}
.fail-info {
  color: #f56c6c;
}
</style>
