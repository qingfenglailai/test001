<template>
  <div id="app">
    <router-view />
    <!-- 系统更新通知弹框：检测到新版本时自动弹出，点按钮或 Ctrl+F5 关闭 -->
    <app-update :visible="showUpdateDialog" :new-version="latestVersion" @close="showUpdateDialog = false" />
  </div>
</template>

<script>
import AppUpdate from '@/components/AppUpdate/index.vue'
import { startVersionPolling, onVersionChange } from '@/utils/version-check'

export default {
  name: 'App',
  components: { AppUpdate },
  data() {
    return {
      showUpdateDialog: false,
      latestVersion: ''
    }
  },
  mounted() {
    // 只在生产环境开启版本检测
    if (process.env.NODE_ENV === 'production') {
      // 注册版本变化监听器
      onVersionChange((newVersion) => {
        this.latestVersion = newVersion
        this.showUpdateDialog = true
      })
      // 启动版本检测（页面加载时立即对比 + 后台轮询）
      startVersionPolling()
    }
  }
}
</script>
