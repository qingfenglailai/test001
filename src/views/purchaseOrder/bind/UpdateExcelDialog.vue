<template>
  <div class="checkDialog">
    <el-dialog
      :title="title"
      width="800px"
      top="30vh"
      :visible.sync="dialogVisible"
      :before-close="handleClose"
    >
      <el-form ref="queryForm" label-width="110px">
        <div class="top_tip">若商户和易仓sku未绑定，可批量绑定商户和易仓sku，并更新sku的对客户报价、打包费、额外打包费、重量</div>
        <div class="top_tip">若商户和易仓sku已绑定，只更新更新sku的对客户报价、打包费、额外打包费、重量</div>
        <el-form-item label="模版文件:" prop="merchantName">
          <el-button type="text" @click="excelDown"
            >批量更新sku模版.xls</el-button
          >
          (点击文件名，下载模板)
        </el-form-item>
        <el-form-item required label="文件导入:" prop="ecPrdSku">
          <input
            type="file"
            ref="fileInput"
            @change="handleFileUpload"
            accept="application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          />
          <div>仅能选择excel类型文件</div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { getUpdateExcel, updateExcel } from "@/api/purchaseOrder/bind.js";

export default {
  components: {},
  data() {
    return {
      title: "批量更新SKU",
      dialogVisible: false,
      file: null
    };
  },

  methods: {
    async excelDown() {
      const data = await getUpdateExcel();
      let blob = new Blob([data], {
        // type: 'application/actet-stream;charset=utf-8'
        type: "application/vnd.ms-excel"
      }); // 构造一个blob对象来处理数据，并设置文件类型
      console.log(blob);
      let a = document.createElement("a"); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = "mch_sku.xls"; //指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    handleFileUpload(event) {
      const file = event.target.files[0]; // 获取文件
      console.log(file);
      this.file = file;
    },
    handleClose() {
      this.$refs.fileInput.value = "";
      this.dialogVisible = false;
    },

    open() {
      this.dialogVisible = true;
    },
    async submitForm() {
      if (!this.file) {
        this.$message.info("请选择一个文件");
        return;
      }
      const formData = new FormData(); // 创建FormData对象
      formData.append("file", this.file); // 添加文件到formData对象中
      const data = await updateExcel(formData);
      let blob = new Blob([data], {
        // type: 'application/actet-stream;charset=utf-8'
        type: "application/vnd.ms-excel"
      }); // 构造一个blob对象来处理数据，并设置文件类型
      console.log(blob);
      let a = document.createElement("a"); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = "result.xls"; //指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
      this.handleClose();
      this.$emit("init");
    }
  }
};
</script>

<style lang="scss" scoped>
.top_tip{
  margin: 0 0 0 37px;
  font-size: 15px;
  color: #f00;
}
</style>
