<template>
  <el-dialog
    title="批量添加商品"
    :visible.sync="dialogVisible"
    width="680px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="batch-add-product-dialog"
  >
    <div class="dialog-content" v-loading="loading">
      <!-- SKU输入区域 -->
      <div class="sku-input-section">
        <el-input
          type="textarea"
          v-model="skuText"
          placeholder="每行一个SKU编码和数量，数量未填写默认为1"
          :rows="10"
          class="sku-textarea"
          resize="none"
        ></el-input>
      </div>

      <!-- 提示信息 -->
      <div class="tip-section">
        <i class="el-icon-warning-outline tip-icon"></i>
        <span class="tip-text">注意：每行一个SKU编码，换行输入或者返号导入多个SKU编码; 数量未填写默认为1</span>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel" round size="medium">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleConfirm" round size="medium">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {addSkus} from "@/api/placeOrdApi/index.js";
export default {
  name: 'BatchAddProductDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    formData:{
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      loading: false,
      dialogVisible: false,
      skuText: '' // SKU文本内容
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val;
        this.loading = false;
        if (val) {
          this.initDialog();
        }
      },
      immediate: true
    },
    dialogVisible(val) {
      this.$emit('update:visible', val);
    }
  },
  methods: {
    /**
     * 初始化弹框
     */
    initDialog() {
      // 清空输入内容
      this.skuText = '';
    },

    /**
     * 取消操作
     */
    handleCancel() {
      this.dialogVisible = false;
      this.skuText = '';
      this.$emit('cancel');
    },

    /**
     * 确认添加商品
     */
    handleConfirm() {
      if (!this.skuText.trim()) {
        this.$message.warning('请输入SKU编码');
        return;
      }

      // 处理SKU文本，按行分割并过滤空行.
      const skuList = this.skuText
        .split('\n')
        .map(sku => sku.trim())
        .filter(sku => sku !== '');

      if (skuList.length === 0) {
        this.$message.warning('请输入有效的SKU编码');
        return;
      }

      // 去重处理
      const uniqueSkuList = [...new Set(skuList)];
      // uniqueSkuList: ['D16516 21', 'F23'] 每行使用空格进行分割,并解析出SKU和数量, 分割长度大于2时, 只应用下标0 和1, 分割长度 = 1时, 默认下标1为1
      const skuQtys = uniqueSkuList.map(sku => {
        let tarr = sku.split(' ');
        if (tarr.length >= 2) {
          return { qty: tarr[1], sku: tarr[0] };
        } else {
          return { qty: '1', sku: tarr[0] };
        }
      })

      this.loading = true;
      // 发送确认事件，传递SKU列表
      let params = {
        code: this.formData.code, // code单据号
        codeType: this.formData.codeType, //单据号类型 1：采购单号 2.珠宝工作室 3.其他
        cusCode: this.formData.cusCode, //客户代码
        cusId: this.formData.cusId, //客户id
        purchaseSkuQtys: skuQtys,
      };
      addSkus(params).then(res=>{
        this.loading = false;
        this.$emit('confirm', skuQtys);
        // 关闭弹框并清空内容
        this.dialogVisible = false;
        this.skuText = '';
        this.$message.success(`成功添加 ${uniqueSkuList.length} 个商品`);
      }).catch(err=>{
        this.loading = false;
        this.dialogVisible = false;
        this.skuText = '';
      })
    }
  }
};
</script>

<style scoped lang="scss">
.batch-add-product-dialog {
  ::v-deep .el-dialog {
    border-radius: 30px;
    background: url("../../../../assets/images/modalBg.png") no-repeat center / cover;
    background-size: 100% 100%;
    .el-dialog__header {
      padding: 20px 20px 10px;
      border-bottom: 1px solid #f0f0f0;

      .el-dialog__title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }

      .el-dialog__close {
        font-size: 18px;
        color: #909399;

        &:hover {
          color: #409eff;
        }
      }
    }

    .el-dialog__body {
      padding: 20px 140px;
    }

    .el-dialog__footer {
      padding: 10px 20px 20px;
      text-align: right;
      border-top: 1px solid #f0f0f0;
    }
  }
}

.dialog-content {
  .sku-input-section {
    margin-bottom: 15px;

    .sku-textarea {
      ::v-deep .el-textarea__inner {
        border: 1px solid #dcdfe6;
        border-radius: 6px;
        padding: 12px;
        font-size: 14px;
        line-height: 1.5;
        resize: none;

        &:focus {
          border-color: #409eff;
          outline: none;
        }

        &::placeholder {
          color: #c0c4cc;
        }
      }
    }
  }

  .tip-section {
    display: flex;
    align-items: flex-start;
    padding: 3px 8px;
    .tip-icon {
      color: #E42222;
      font-size: 16px;
      margin-right: 8px;
      margin-top: 2px;
      flex-shrink: 0;
    }

    .tip-text {
      font-size: 12px;
      color: rgba(51, 51, 51, 0.70);
    }
  }
}

.dialog-footer {
  text-align: center;
  .el-button {
    padding: 12px 40px;

    &:first-child {
      margin-right: 12px;
    }
  }
}
</style>
