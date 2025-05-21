<template>
  <el-dialog :title="'导入'" :visible="show" append-to-body :before-close="close" width="900px">
    <div class="block">
      <div style="margin-bottom: 20px;margin-left: 50px;">
        <!-- 注意：请下载指定excel模板《<el-link type="primary" :underline="false" @click="templateExport()">下载导入模板</el-link>》导入 -->
      </div>
      <el-form label-width="120px" ref="form">
        <el-form-item class="custom-form-item" label="客户" prop="name">
          <el-select size="small" v-model="formData.cusId" filterable clearable>
            <el-option :value="item.id" :label="item.cusCode" v-for="item in customerList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <div style="margin-bottom: 20px;">
            <el-radio-group v-model="formData.importType" class="radio-group-horizontal">
              <el-radio v-for="(item,index) in importList" :key="index" :label="item.type">{{ item.name }}</el-radio>
            </el-radio-group>
            <div style="margin-top: 15px;">
              <el-link type="primary" :underline="false" @click="templateExport(importList[0].type)" style="margin-left: 0px;">{{ importList[0].downloadTxt }}</el-link>
              <el-link type="primary" :underline="false" @click="templateExport(importList[1].type)" style="margin-left: 60px;">{{ importList[1].downloadTxt }}<span style="color: #606266;margin-left: 50px">模板于2025-05-21更新，请注意下载最新模板</span> </el-link>
            </div>
          </div>
        </el-form-item>
        <el-form-item class="custom-form-item" label="上传文件">
          <el-upload class="upload-demo" :auto-upload="false" :limit="1" accept=".xls, .xlsx" ref="uploadRefAdd"
            :headers="headers" :http-request="customUploadRequest" :file-list="fileList" :on-change="handleChange"
            :action="uploadFileUrl" :multiple="false">
            <i class="el-icon-upload"></i>
            <div class="el-upload__text"><em>点击上传</em></div>
            <div class="el-upload__tip" slot="tip">只能上传xls/xlsx文件</div>
          </el-upload>
        </el-form-item>
      </el-form>
    </div>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">放弃导入</el-button>
      <el-button type="primary" size="mini" @click="save" :loading="loadingImportBtn">确认导入</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { exportTemplateTpl } from "@/api/billManage/fixedPrice";
import InputNumber from "@/components/InputNumber";
import _ from "lodash";
import axios from "axios";
import { getToken } from "@/utils/auth";

export default {
  name: "ImportExcelDlg",
  components: { InputNumber },
  props: {
    show: Boolean,
    data: Object,
    customerList: Array,
    type: {
      type: String,
      default: "add"
    }
  },
  data() {
    return {
      importList:[
        {type: 0, name: '新增', downloadTxt: '导入模板'},
        {type: 1, name: '更新', downloadTxt: '更新模板'}
      ],
      uploadFileUrl: process.env.VUE_APP_BASE_API + "/system/fixedPrice/import?type=", // 上传服务器地址
      headers: {
        Token: getToken(),
      },
      fileList: [],
      formData: {
        cusId: '',
        importType: 0
      },
      cloneFormData: null,
      rules: {
      },
      loadingImportBtn: false,
      currencyList: [],
      maxHeight: 400
    };
  },
  created() {
    this.cloneFormData = _.cloneDeep(this.formData);
  },
  mounted() { },
  methods: {
    handleChange(file, fileList) {
      this.fileList = fileList;
    },
    async templateExport(type) {
      const data = await exportTemplateTpl(type)
      var name = type === 0 ? "一口价新增模板" : "一口价更新模板";
      let blob = new Blob([data], {
        type: 'application/vnd.ms-excel'
      }); // 构造一个blob对象来处理数据，并设置文件类型
      let a = document.createElement('a'); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = name + '.xls'//指定下载文件名
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    async detailExport(item) {
      console.log(item)
      const data = await exportTpl(item.id)
      console.log(data)
      let blob = new Blob([data], {
        type: 'application/vnd.ms-excel'
      }); // 构造一个blob对象来处理数据，并设置文件类型
      let a = document.createElement('a'); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = '一口价导出.xls'//指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    reset() {
      this.formData = _.cloneDeep(this.cloneFormData);
    },
    customUploadRequest(param) {
      if (param.file == null) {
        this.$message.error("请选择文件");
        return;
      }
      this.loadingImportBtn = true;
      const headers = {
        ...this.headers,
        'Content-Type': 'multipart/form-data'
      };
      const formData = new FormData();
      formData.append('file', param.file);
      Object.keys(this.formData).forEach(key => {
        formData.append(key, this.formData[key]);
      });

      // 发送自定义上传请求
      axios.post(this.uploadFileUrl + this.formData.importType, formData, { headers, timeout: 0 })
        .then(response => {
          console.log(response);
          if (response.data.code == 200) {
            if (response.data.data == null) { 
              this.$message.success("导入成功");
              this.$emit("importRefreshSearch", 'success');
              this.$emit("update:show", false);
            }else {
            var mt = ''
            var msg = response.data.data;
            msg.forEach(el => {
              mt += el + '</br>';
            });
            this.$alert('<div style="color:red;max-height: 600px;overflow-y:auto;"><span style="margin-bottom:2px;">' + mt + '</span></div>', '上传失败,请修正后重新上传', {
              dangerouslyUseHTMLString: true
            });
          }
        }
        }).finally(()=>{
          this.loadingImportBtn = false;
          this.fileList = [];
        });
    },

    save() {
      if (this.formData.cusId == '') {
        return this.$message.warning('请先选择客户');
      }
      if (this.fileList.length == 0) {
          this.$message.error("请选择文件");
          return;
        }
      // 发送请求
      this.$refs.uploadRefAdd.submit();
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
<style lang="scss" scoped>
.radio-group-horizontal {
  display: flex;
  flex-direction: row;
  gap: 30px;
  .radio-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 8px;
    .desc-text {
      display: inline-block;
      line-height: 1.4;
    }
  }
}

.section {
  margin-bottom: 40px;

  &.baseinfo {
    width: 600px;
  }

  .section-title {
    font-size: 16px;
    line-height: 40px;
    font-weight: bold;
    display: flex;
    align-items: center;
    margin-bottom: 15px;

    &::before {
      content: "";
      display: block;
      width: 4px;
      height: 16px;
      background: #409eff;
      border-radius: 1px;
      margin-right: 10px;
      margin-top: -2px;
    }
  }

  .btns-bar {
    margin-bottom: 10px;
  }
}

.product-img {
  width: 110px;
  height: 100px;
}

.flex-wrap {
  display: flex;
  align-items: center;
  gap: 20px;
}

.select {
  width: 100%;
}
</style>
