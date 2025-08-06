<template>
    <el-dialog
      title="生成一口价提示"
      :visible.sync="dialogVisible"
      width="500px"
      :before-close="handleCancel"
    >
      <div class="fixed-price-tip-content">
        <div 
          v-for="(item, index) in tipData" 
          :key="index"
          class="tip-item"
        >
          <div class="tip-line">
            <span class="label">客户:</span>
            <span class="value">{{ item.cusCode }}</span>
            <span class="label">财务:</span>
            <span class="value">{{ item.financeName }}</span>
            <span class="label">生成一口价条数:</span>
            <span class="value">{{ item.count }}</span>
          </div>
        </div>
      </div>
      <div class="confirm-question">
        是否确定生成一口价?
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </span>
    </el-dialog>
  </template>
  
  <script>
  export default {
    name: 'FixedPriceTipDialog',
    props: {
      show: {
        type: Boolean,
        default: false
      },
      tipData: {
        type: Array,
        default: () => []
      }
    },
    computed: {
      dialogVisible: {
        get() {
          return this.show;
        },
        set(val) {
          this.$emit('update:show', val);
        }
      }
    },
    methods: {
      handleConfirm() {
        this.$emit('confirm');
      },
      handleCancel() {
        this.$emit('cancel');
      }
    }
  };
  </script>
  
  <style lang="scss" scoped>
  .fixed-price-tip-content {
    .tip-item {
      margin-bottom: 10px;
      
      .tip-line {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        
        .label {
          font-weight: bold;
          margin-right: 5px;
          color: #606266;
        }
        
        .value {
          margin-right: 15px;
          color: #303133;
        }
      }
    }
  }
  
  .confirm-question {
    margin-top: 15px;
    text-align: center;
    font-weight: bold;
    color: #303133;
  }
  </style>