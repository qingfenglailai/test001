<template>
    <el-dialog
      title="批量核对批量金额"
      :visible="show"
      append-to-body
      :before-close="handleClose"
      width="500px"
    >
      <el-form
        ref="form"
        :model="formData"
        :rules="rules"
        label-width="100px"
        class="formbox"
      >
        <!-- 核对状态单选 -->
        <el-form-item label="" prop="cashierStatus" v-if="type !=='3'">
          <el-radio-group v-model="formData.cashierStatus" @change="handleCheckStatusChange">
            <el-radio :label="1">核对一致</el-radio>
            <el-radio :label="2">核对不一致</el-radio>
          </el-radio-group>
        </el-form-item>
  
        <!-- 手续费（仅核对不一致时显示） -->
        <el-form-item 
          v-if="formData.cashierStatus === 2 || type === '3'" 
          label="手续费" 
          prop="feeAmount"
        >
          <el-input
            v-model.number="formData.feeAmount"
            placeholder="请输入手续费"
            size="small"
            clearable
          >
          </el-input>
        </el-form-item>
  
        <!-- 出纳备注 -->
        <el-form-item label="出纳备注" prop="cashierRemark">
          <el-input
            v-model="formData.cashierRemark"
            type="textarea"
            :rows="3"
            placeholder="请输入出纳备注"
            size="small"
          />
        </el-form-item>
      </el-form>
      
      <div slot="footer">
        <el-button type="default" size="mini" @click="handleClose">取消</el-button>
        <el-button 
          type="primary" 
          size="mini" 
          :loading="confirmLoading" 
          @click="handleConfirm"
        >
          确定
        </el-button>
      </div>
    </el-dialog>
  </template>
  
  <script>
    // 接口
    import { cashierConfirmApi } from "@/api/billManage/payment";

  export default {
    name: "CheckAmountDialog",
    props: {
      show: {
        type: Boolean,
        default: false
      },
      // 类型：1-批量勾选 2-查询参数
      type: {
        type: String,
        default: '',
        validator: (val) => ['', '1', '2','3'].includes(val)  // 允许空字符串
      },
      // 核对参数：1-勾选ids数组 2-查询参数对象 3-单条数据id
      checkParams: {
        type: [Array, Object,Number],
        default: null
      },
      //  行数据（单条核对不一致时使用） 
      rowData: {
        type: Object,
        default: null
      },
    },
    data() {
      return {
        confirmLoading: false,
        formData: {
          cashierStatus: 1, // 默认选中"核对一致"
          feeAmount: '', // 手续费
          cashierRemark: '' // 出纳备注
        },
        rules: {
          cashierStatus: [
            { required: true, message: '请选择核对状态', trigger: 'change' }
          ],
          feeAmount: [
            { required: true, message: '请输入手续费', trigger: 'blur' },
            { type: 'number', message: '手续费必须为数字', trigger: 'blur' }
          ],
        }
      };
    },
    watch: {
      show(val) {
        if (val) {
          this.resetForm();
          if(this.type === '3'){
            this.formData.cashierStatus = 2;
            this.formData.cashierRemark = 'received';
            return;
          }
          this.formData.cashierStatus = 1;
          this.formData.cashierRemark = 'received';
        }
      }
    },
    methods: {
      // 核对状态改变时的处理
      handleCheckStatusChange(val) {
        if (val === 1) {
          this.formData.cashierRemark = 'received';
          this.formData.feeAmount = '';
        } else if (val === 2) {
          // 核对不一致：清空备注，准备手动输入
          this.formData.cashierRemark = '';
        } 
      },

    // 构建提交参数
    buildParams() {
        const baseParams = {
            cashierStatus: this.formData.cashierStatus,
            cashierRemark: this.formData.cashierRemark
        };

        // 核对不一致时才传手续费
        if (this.formData.cashierStatus === 2) {
            baseParams.feeAmount = this.formData.feeAmount;
        };

        // 根据 type 组装不同的参数
        if (this.type === '1') {
            // 批量勾选：传 ids 数组
            return {
                ...baseParams,
                ...this.checkParams
            };
        } else if (this.type === '2') {
            // 查询参数：合并查询条件
            return {
                ...baseParams,
                ...this.checkParams
            };
        } else if(this.type === '3'){
            return {
                cashierStatus: 2,
                cashierRemark: this.formData.cashierRemark,
                feeAmount: this.formData.feeAmount,
                ids: [this.checkParams.id]
            };
        };
        return baseParams;
    },
  
      // 确认提交
      handleConfirm() {
        this.$refs.form.validate(valid => {
          if (valid) {
            const params = this.buildParams();
            console.log('核对金额提交参数:', params);
            // this.confirmLoading = true;
            // cashierConfirmApi(params).then(res => {
            //   this.$message.success('核对成功');
            //   this.$emit('success');
            //   this.handleClose();
            // }).finally(() => {
            //   this.confirmLoading = false;
            // });
          }
        });
      },
  
      // 关闭弹窗
      handleClose() {
        this.$emit('update:show', false);
        this.resetForm();
      },
  
      // 重置表单
      resetForm() {
        this.formData = {
          cashierStatus: 1,
          feeAmount: '',
          cashierRemark: ''
        };
        this.$nextTick(() => {
          this.$refs.form && this.$refs.form.clearValidate();
        });
      }
    }
  };
  </script>
  
  <style scoped lang="scss">
  .formbox {
    width: 90%;
  }
  ::v-deep .el-dialog__body{
    padding: 10px 10px 0 10px;
  }
  </style>