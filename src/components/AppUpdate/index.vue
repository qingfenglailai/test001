<template>
  <el-dialog
    :visible="internalVisible"
    width="776px"
    :show-close="false"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :append-to-body="true"
    custom-class="app-update-dialog"
    center
  >

    <div class="app-update-dialog__body">
      <div><span class="app-update-dialog__title">系统更新提醒</span></div>
      <p class="app-update-dialog__main-text">
        检测到系统已完成新版本更新，请立即刷新页面
      </p>

      <div class="app-update-dialog__warning">
        如未刷新，可能会导致部分功能显示异常或无法正常使用
      </div>

      <p class="app-update-dialog__tip-text">
        <span class="app-update-dialog__warn-icon">!</span>
        推荐刷新方式：按 <strong>【 Ctrl + F5 】</strong> 强制刷新
      </p>
    </div>

    <div slot="footer" class="app-update-dialog__footer">
      <el-button
        type="primary"
        size="medium"
        class="app-update-dialog__btn-primary"
        @click="handleRefresh"
      >
        立即刷新
      </el-button>
      <el-button
        size="medium"
        class="app-update-dialog__btn-default"
        @click="handleClose"
      >
        稍后处理
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import { confirmUpdate } from '@/utils/version-check'

export default {
  name: 'AppUpdate',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    newVersion: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      internalVisible: this.visible,
      closing: false
    }
  },
  watch: {
    visible(val) {
      this.internalVisible = val
      if (val) {
        window.addEventListener('keydown', this._onKeydown)
      } else {
        window.removeEventListener('keydown', this._onKeydown)
      }
    }
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this._onKeydown)
  },
  methods: {
    _onKeydown(e) {
      if (e.ctrlKey && e.key === 'F5') {
        e.preventDefault()
        this.handleRefresh()
      }
    },
    handleRefresh() {
      confirmUpdate(this.newVersion)
      // 强制刷新，绕过缓存，等同于 Ctrl + F5
      window.location.reload(true)
    },
    handleClose() {
      if (this.closing) return
      this.closing = true
      confirmUpdate(this.newVersion)
      this.internalVisible = false
      this.$emit('close')
      this.closing = false
    }
  }
}
</script>

<style>
.app-update-dialog {
  overflow: hidden;
  border-radius: 30px !important;
  background: linear-gradient(65deg, #EEF1F6 0%, #FFF 67.69%, #94CCFF 107.6%);
}

.app-update-dialog .el-dialog__header {
  background: linear-gradient(135deg, #e8f3ff 0%, #f5faff 100%);
  padding: 22px 24px 18px;
  display: none;
}

.app-update-dialog .el-dialog__body {
  padding: 50px 32px 8px;
  box-sizing: border-box;
}

.app-update-dialog .el-dialog__footer {
  padding: 8px 28px 28px;
  text-align: center;
}
</style>

<style scoped lang="scss">
.app-update-dialog__title {
  color: #333;
  text-align: center;
  font-size: 32px;
  font-style: normal;
  font-weight: 700;
}

.app-update-dialog__body {
  text-align: center;

}

.app-update-dialog__main-text {
  margin: 11px 0 18px;
  color: rgba(51, 51, 51, 0.70);
  text-align: center;
  font-size: 16px;
  font-style: normal;
  font-weight: 500;
}

.app-update-dialog__warning {
  border-radius: 8px;
  background: #FFF;
  box-sizing: border-box;
  padding: 26px 40px;
  color: #1890FF;
  text-align: center;
  font-size: 24px;
  font-style: normal;
  font-weight: 700;
  margin-bottom: 15px;
}

.app-update-dialog__tip-text {
  color: rgba(51, 51, 51, 0.70);
  text-align: center;
  font-size: 16px;
  font-style: normal;
  font-weight: 500;
}

.app-update-dialog__tip-text strong {
  color: #303133;
  font-weight: 600;
}

.app-update-dialog__warn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #f56c6c;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  font-style: normal;
  margin-right: 4px;
  vertical-align: 1px;
}

.app-update-dialog__footer {
  display: flex;
  justify-content: center;
  gap: 16px;
}

.app-update-dialog__footer .el-button {
  width: 178px;
  height: 46px;
  font-size: 14px;
  border-radius: 40px;
  margin: 0;
}

.app-update-dialog__btn-primary {
  background: #2b7cff !important;
  border-color: #2b7cff !important;
}

.app-update-dialog__btn-primary:hover,
.app-update-dialog__btn-primary:focus {
  background: #4690ff !important;
  border-color: #4690ff !important;
}

.app-update-dialog__btn-default {
  color: #606266 !important;
  background: #fff !important;
  border-color: #dcdfe6 !important;
}

.app-update-dialog__btn-default:hover,
.app-update-dialog__btn-default:focus {
  color: #2b7cff !important;
  background: #ecf5ff !important;
  border-color: #b3d8ff !important;
}
</style>
