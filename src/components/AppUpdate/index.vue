<template>
  <el-dialog
    :visible="internalVisible"
    width="460px"
    :show-close="false"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :append-to-body="true"
    custom-class="app-update-dialog"
    center
  >
    <!-- 顶部图标 + 标题 -->
    <div slot="title" class="app-update-dialog__header">
      <div class="app-update-dialog__icon">
        <i class="el-icon-refresh" />
      </div>
      <span class="app-update-dialog__title">系统更新通知</span>
    </div>

    <!-- 内容区 -->
    <div class="app-update-dialog__body">
      <p class="app-update-dialog__main-text">
        🎉 系统已完成更新，请刷新页面后继续访问。
      </p>
      <div class="app-update-dialog__tip">
        <p>
          <strong>强制清理缓存刷新（推荐）：</strong>按键盘
          <kbd>Ctrl</kbd> + <kbd>F5</kbd>
          进行强制刷新
        </p>
      </div>
      <p class="app-update-dialog__sub-text">
        如果刷新后页面仍显示旧版本，请按推荐方式清除浏览器缓存后重试。
      </p>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="app-update-dialog__footer">
      <el-button
        type="primary"
        size="medium"
        @click="handleClose"
      >
        <i class="el-icon-check" />
        我知道了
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
    // 新版本号，用于刷新前写入 localStorage，防止刷新后再次弹框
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
    // 父组件传入 visible 变化时同步到本地状态
    visible(val) {
      this.internalVisible = val
      if (val) {
        // 弹框显示时注册 Ctrl+F5 监听
        window.addEventListener('keydown', this._onKeydown)
      } else {
        // 弹框关闭时移除监听
        window.removeEventListener('keydown', this._onKeydown)
      }
    }
  },
  beforeDestroy() {
    window.removeEventListener('keydown', this._onKeydown)
  },
  methods: {
    _onKeydown(e) {
      // Ctrl+F5：拦截默认行为，触发与按钮相同的关闭逻辑
      if (e.ctrlKey && e.key === 'F5') {
        e.preventDefault()
        this.handleClose()
      }
    },
    handleClose() {
      if (this.closing) return
      this.closing = true
      // 将新版本写入 localStorage，防止关闭后下次轮询再次弹框
      confirmUpdate(this.newVersion)
      // 直接操作本地状态立即关闭弹框，不依赖 prop 回传链路
      this.internalVisible = false
      // 同时通知父组件同步状态
      this.$emit('close')
      this.closing = false
    }
  }
}
</script>

<style>
.app-update-dialog {
  border-radius: 12px !important;
  overflow: hidden;
}

.app-update-dialog .el-dialog__header {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  padding: 20px 24px 16px;
}

.app-update-dialog .el-dialog__body {
  padding: 24px 28px 8px;
}

.app-update-dialog .el-dialog__footer {
  padding: 12px 28px 24px;
  text-align: center;
}
</style>

<style scoped>
.app-update-dialog__header {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: center;
}

.app-update-dialog__icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-update-dialog__icon .el-icon-refresh {
  font-size: 20px;
  color: #fff;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

.app-update-dialog__title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 1px;
}

.app-update-dialog__body {
  text-align: center;
}

.app-update-dialog__main-text {
  font-size: 16px;
  color: #303133;
  font-weight: 500;
  margin-bottom: 16px;
  line-height: 1.6;
}

.app-update-dialog__tip {
  background: #f0f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 8px;
  padding: 12px 16px;
  text-align: left;
  margin-bottom: 14px;
}

.app-update-dialog__tip p {
  font-size: 14px;
  color: #606266;
  margin: 4px 0;
  line-height: 1.8;
}

.app-update-dialog__tip strong {
  color: #409eff;
}

kbd {
  display: inline-block;
  padding: 2px 7px;
  font-size: 12px;
  color: #444;
  background: #fff;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0,0,0,0.15);
  font-family: monospace;
  margin: 0 2px;
}

.app-update-dialog__sub-text {
  font-size: 12px;
  color: #909399;
  margin-top: 0;
}

.app-update-dialog__footer {
  text-align: center;
}

.app-update-dialog__footer .el-button {
  min-width: 160px;
  height: 42px;
  font-size: 15px;
  border-radius: 21px;
  letter-spacing: 1px;
}
</style>
