<!--完成工单-->
<template>
  <el-dialog
    title="工单完成"
    :visible.sync="visible"
    width="30%"
    :close-on-click-modal="false"
    @close="handleModelClose"
    v-loading="batchReopenModal.submitLoading"
  >
    <el-form ref="batchReopenModalForm" :model="batchReopenModal.form" :rules="rules" label-width="100px" label-position="top" v-loading="batchReopenModal.submitLoading">
      <el-form-item label="评论">
        <el-input v-model="batchReopenModal.form.remark" type="textarea"
                  :rows="5" clearable
                  placeholder="请输入评论"></el-input>
      </el-form-item>
      <el-form-item label="附件上传">
        <el-upload
          ref="upload"
          :file-list="fileList"
          :on-change="handleFileChange"
          :on-remove="handleFileRemove"
          :before-upload="beforeUpload"
          :auto-upload="false"
          multiple
          :limit="5"
          action="#"
          class="upload-demo"
        >
          <el-button size="small" type="primary" icon="el-icon-upload">
            选择文件
          </el-button>
          <div slot="tip" class="el-upload__tip">
            支持图片、文档、日志等（<= 20M 单文件）
          </div>
        </el-upload>
      </el-form-item>
    </el-form>
    <div class="waningbox">
      <i class="el-icon-warning" style="color: #FFC122;margin-right: 8px;font-size: 16px;"></i>
      如果该工单有多个执行人。仅你完成后，工单整体状态会进入【部分处理】，直到所有执行人完成才会进入【已解决】
    </div>
    <span slot="footer" class="dialog-footer">
        <el-button :disabled="batchReopenModal.submitLoading" @click="handleBatchModel('cancel')">取 消</el-button>
        <el-button type="primary" :disabled="batchReopenModal.submitLoading"  @click="handleBatchModel('confirm')">确 定</el-button>
  </span>
  </el-dialog>
</template>
<script>
import {
  completeTicket
} from "@/api/ticketManage";

import {
  autoUploadOSS
} from "@/api/ossAli";

export default {
  name: "batchModel",
  props:{
    value:{
      type: Boolean,
      default: false
    },
    ticketIds: {
      type: Array,
      default: () => []
    },
    // 是否多个执行人
    isManyCustor:{
      type: Boolean,
      default: false
    }
  },
  data(){
    return {
      fileList:[],
      rules:{},
      visible: this.value,
      executorOptions: [],
      // 批量 / 重开 弹框
      batchReopenModal:{
        submitLoading: false,
        form:{
          remark: '', // 评论
          attachmentList: [], // 附件
          ticketIdList: [], // 工单id
        }
      }
    }
  },
  watch: {
    value(newVal) {
      this.visible = newVal
      if (newVal) {
        this.resetForm()
      }
    },
    visible(newVal) {
      this.$emit('input', newVal)
    }
  },
  methods:{
    // 文件变更处理
    async handleFileChange(file, fileList) {
      this.fileList = fileList
      const fileInfo =  await autoUploadOSS(file, file.name);
      for(let i = 0; i < this.fileList.length; i++){
        const obj = this.fileList[i];
        if(obj.name === fileInfo.name){
          obj.url = fileInfo.url;
          break;
        }
      }
    },

    // 文件移除处理
    handleFileRemove(file, fileList) {
      this.fileList = fileList
    },

    // 文件上传前检查
    beforeUpload(file) {
      const isValidType = ['image/jpeg', 'image/png', 'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        .includes(file.type)

      const isLt10M = file.size / 1024 / 1024 < 10

      if (!isValidType) {
        this.$message.error('上传文件只能是 JPG/PNG/PDF/DOC/DOCX 格式!')
        return false
      }
      if (!isLt10M) {
        this.$message.error('上传文件大小不能超过 10MB!')
        return false
      }

      return false // 阻止自动上传
    },
    // 表单的弹框
    handleBatchModel(type){
      if(type === 'confirm'){
        this.$refs.batchReopenModalForm.validate((valid) => {
          if (valid) {
            console.log(this.ticketIds);
            if(this.ticketIds.length === 0){
              this.$message.warning('请选择要完成的工单！')
              return
            }

            const submitData = {
              ...this.batchReopenModal.form,
              attachmentList: this.fileList,
              ticketIdList: this.ticketIds
            }
            this.batchReopenModal.submitLoading = true;
            completeTicket(submitData).then((res) => {
              this.batchReopenModal.submitLoading = false;
              this.visible = false;
              this.$emit('success', submitData)
            }).catch(err=>{
              this.batchReopenModal.submitLoading = false;
              this.$message.warning('操作失败！')
            })
          } else {
            this.$message.error('请填写完整表单！')
          }
        })
      }else {
        this.batchReopenModal.submitLoading = false;
        this.visible = false;
      }
    },
    handleModelClose(){
      this.batchReopenModal.submitLoading = false;
      this.visible = false;
    },
    // 重置表单
    resetForm() {
      this.batchReopenModal.form.remark = '';
      this.batchReopenModal.form.ticketIdList = [];
      this.batchReopenModal.form.attachmentList = [];
      this.fileList = [];
    },

  }
};
</script>
<style
  scoped
  lang="scss">
.waningbox{
  background: #FFF8E1;
  box-sizing: border-box;
  font-size: 13px;
  padding: 12px;
  display: flex;
  align-items: center;
  justify-content: start;
}
</style>
