

<template>
  <el-dialog
    title="工单重开"
    :visible.sync="visible"
    width="30%"
    :close-on-click-modal="false"
    @close="handleModelClose"
    v-loading="batchReopenModal.submitLoading"
  >
    <el-form ref="batchReopenModalForm" :model="batchReopenModal.form" :rules="rules" label-width="100px" label-position="top" v-loading="batchReopenModal.submitLoading">
      <el-form-item label="执行人" prop="assigneeIdList">
        <el-select v-model="batchReopenModal.form.assigneeIdList" placeholder="请选择" class="width100" filterable multiple clearable>
          <el-option
            v-for="user in executorOptions"
            :key="user.userId"
            :label="user.nickName"
            :value="user.userId"
          >
            <span style="float: left">{{ user.nickName }}</span>
            <span v-if="user.dept" style="float: right; color: #8492a6; font-size: 13px">{{ user.dept.deptName }}</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="重开原因">
        <el-input v-model="batchReopenModal.form.remark" type="textarea"
                  :rows="5" clearable
                  placeholder="请输入重开原因"></el-input>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
        <el-button :disabled="batchReopenModal.submitLoading" @click="handleBatchModel('cancel')">取 消</el-button>
        <el-button type="primary" :disabled="batchReopenModal.submitLoading"  @click="handleBatchModel('confirm')">确 定</el-button>
  </span>
  </el-dialog>
</template>
<script>
import {
  reopenTicket
} from "@/api/ticketManage";
import {
  listUser
} from "@/api/system/user";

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
    }
  },
  data(){
    return {
      rules:{
        assigneeIdList: [
          {required: true, message: '请选择执行人', trigger: 'change' }
        ],
      },

      visible: this.value,
      executorOptions: [],
      // 批量 / 重开 弹框
      batchReopenModal:{
        submitLoading: false,
        form:{
          ticketIdList: [], // 工单id
          assigneeIdList: [],
          remark: ''
        }
      }
    }
  },
  watch: {
    value(newVal) {
      this.visible = newVal
      if (newVal) {
        this.getDictInfo();
        this.resetForm()
      }
    },
    visible(newVal) {
      this.$emit('input', newVal)
    }
  },
  methods:{
    // 批量重开表单的弹框
    handleBatchModel(type){
      if(type === 'confirm'){
        this.$refs.batchReopenModalForm.validate((valid) => {
          if (valid) {
            if(this.ticketIds.length === 0){
              this.$message.warning('请选择要重开的工单！')
              return
            }
            this.batchReopenModal.submitLoading = true;
            this.batchReopenModal.form.ticketIdList= this.ticketIds;
            reopenTicket(this.batchReopenModal.form).then((res) => {
              this.batchReopenModal.submitLoading = false;
              this.visible = false;
              this.$emit('success', this.batchReopenModal.form)
            }).catch(err=>{
              this.batchReopenModal.submitLoading = false;
              this.$message.warning('重开失败！')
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
      this.$nextTick(() => {
        if (this.$refs.batchReopenModalForm) {
          this.$refs.batchReopenModalForm.resetFields()
        }
        this.batchReopenModal.form.remark = '';
        this.batchReopenModal.form.ticketIdList = [];
      })
    },
    getDictInfo(){
      //用户
      listUser({
        pageSize: 9999
      }).then(res=>{
        this.executorOptions = res.rows || [];
      })
    }
  }
};
</script>
<style
  scoped
  lang="scss">

</style>
