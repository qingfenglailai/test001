<template>
  <el-dialog
    title="等级权益"
    :visible.sync="dialogVisible"
    width="600px"
    :before-close="handleClose"
    class="benefits-selector-dialog"
  >
    <div class="benefits-list">
      <el-checkbox-group v-model="internalSelectedBenefits">
        <div class="benefit-item" v-for="benefit in availableBenefits" :key="benefit.id">
          <el-checkbox :label="benefit.id">{{ benefit.benefitName }}</el-checkbox>
        </div>
      </el-checkbox-group>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose" size="small">取消</el-button>
      <el-button type="primary" @click="handleConfirm" size="small">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {getMemberBenefitList} from '@/api/memberLevelManage/memberBenefit'
export default {
  name: 'BenefitsSelector',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    selectedBenefits: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      // 可选的权益列表
      availableBenefits: [],
      internalSelectedBenefits: []
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(val) {
        this.$emit('update:visible', val)
      }
    }
  },
  watch: {
    selectedBenefits: {
      handler(newVal) {
        this.internalSelectedBenefits = [...newVal].map(res => res.id)
      },
      immediate: true
    },
    visible(newVal) {
      if (newVal) {
        this.getBenefitsList();
      }
    }
  },
  methods: {
    // 获取权益列表
    getBenefitsList() {
      getMemberBenefitList({
        current: 1,
        size: 999,
        status: 1,
      }).then(response => {
        this.availableBenefits = response.data.records;
        // this.availableBenefits = response.data.records
      })
    },

    handleClose() {
      this.dialogVisible = false
    },
    handleConfirm() {
      // 将选中的id转换为对应的名称
      const selectedNames = this.internalSelectedBenefits.map(id => {
        const benefit = this.availableBenefits.find(item => item.id === id)
        return benefit ;
      })
      this.$emit('confirm', selectedNames)
      this.dialogVisible = false
    }
  }
}
</script>

<style scoped lang="scss">
.benefits-selector-dialog {
  .el-dialog__body {
    padding: 20px;
    max-height: 400px;
    overflow-y: auto;
  }
}

.benefits-list {
  .benefit-item {
    margin-bottom: 12px;

    .el-checkbox {
      width: 100%;

      .el-checkbox__label {
        font-size: 14px;
        color: #333;
        line-height: 1.5;
      }
    }
  }
}

.dialog-footer {
  text-align: right;

  .el-button {
    margin-left: 10px;
  }
}
</style>
