<template>
  <div class="floating-robot-demo">
    <transition name="robot-mask-fade">
      <div
        v-if="visible"
        class="robot-mask"
        :class="{ 'clerk-mode-mask': activeView === 'clerk' }"
        @click.self="closeDialog"
      >
        <transition :name="activeView === 'clerk' ? 'robot-slide-left' : 'robot-pop'">
          <div v-if="visible" class="robot-dialog" :class="{ 'robot-dialog-clerk': activeView === 'clerk' }">
            <div class="robot-dialog-header">
              <span>今日待办</span>
              <span class="header-right">
                <template v-if="activeView === 'supervisor'">
                  <span class="supervisor-auto-refresh">
                    <i class="status-dot"></i>
                    每10s自动更新一次
                  </span>
                </template>
                <template v-else>最近更新: {{ lastUpdatedTime || '--:--:--' }}</template>
              </span>
              <i class="el-icon-close close-icon" @click="closeDialog"></i>
            </div>

            <div class="robot-dialog-toolbar">
              <div v-if="canSwitchPerspective" class="toolbar-tabs-row">
                <div
                  class="tab"
                  :class="{ active: activeView === 'clerk' }"
                  @click="switchView('clerk')"
                >账单员视角</div>
                <div
                  class="tab"
                  :class="{ active: activeView === 'supervisor' }"
                  @click="switchView('supervisor')"
                >主管视角</div>
              </div>
              <div v-if="activeView === 'supervisor'" class="supervisor-filter-row">
                <span class="filter-label">账单日期:</span>
                <el-date-picker
                  v-model="query.billDateStart"
                  type="date"
                  value-format="yyyy-MM-dd"
                  size="mini"
                  placeholder="开始日期"
                  style="width: 146px"
                  @change="activeQuickDate = ''"
                />
                <span class="to">至</span>
                <el-date-picker
                  v-model="query.billDateEnd"
                  type="date"
                  value-format="yyyy-MM-dd"
                  size="mini"
                  placeholder="结束日期"
                  style="width: 146px"
                  @change="activeQuickDate = ''"
                />
                <span class="quick-label">快捷日期:</span>
                <el-button
                  size="mini"
                  :type="activeQuickDate === 'today' ? 'primary' : 'default'"
                  @click="applyQuickDate('today')"
                >今天</el-button>
                <el-button
                  size="mini"
                  :type="activeQuickDate === 'week' ? 'primary' : 'default'"
                  @click="applyQuickDate('week')"
                >本周</el-button>
                <el-button
                  size="mini"
                  :type="activeQuickDate === 'month' ? 'primary' : 'default'"
                  @click="applyQuickDate('month')"
                >本月</el-button>
                <el-button
                  size="mini"
                  type="primary"
                  class="supervisor-search-btn"
                  :loading="supervisorPanelLoading"
                  @click="fetchPanel()"
                >搜索</el-button>
                <el-button size="mini" @click="resetSupervisorFilter">重置</el-button>
                <div v-if="panel.canViewSupervisorPerspective" class="supervisor-export-wrap">
                  <el-button
                    size="mini"
                    plain
                    :loading="supervisorExportLoading"
                    @click="exportSupervisorPanel"
                  >导出</el-button>
                </div>
              </div>
            </div>

            <div
              v-if="activeView === 'supervisor'"
              v-loading="supervisorPanelLoading"
              element-loading-text="加载中..."
              class="robot-dialog-body robot-dialog-body--supervisor"
            >
              <el-table
                :data="tableRows"
                :max-height="supervisorTableMaxHeight"
                size="mini"
                border
                style="width: 100%"
                table-layout="fixed"
                :header-cell-style="{ background: '#fafafa' }"
              >
                <el-table-column label="账单员" prop="clerkNickName" width="130" show-overflow-tooltip />
                <el-table-column label="待做" prop="todoCustomerCount" width="120" align="center" />
                <el-table-column label="已做" prop="doneCustomerCount" width="120" align="center" />
                <el-table-column label="应做" prop="shouldDoCount" width="120" align="center" />
                <el-table-column label="客户总数" prop="totalCustomerCount" width="120" align="center" />
                <el-table-column prop="activeCustomerCount" width="140" align="center">
                  <template slot="header">
                    <span>活跃客户数</span>
                    <el-tooltip content="近 15天出单客户" placement="top">
                      <i class="el-icon-question supervisor-th-help-icon" />
                    </el-tooltip>
                  </template>
                </el-table-column>
                <el-table-column
                  label="负责客户账单情况分布"
                  min-width="260"
                >
                  <template slot-scope="scope">
                    <span class="tag t1">一般: {{ scope.row.billSituationGeneral || 0 }}</span>
                    <span class="tag t2">稍难: {{ scope.row.billSituationHarder || 0 }}</span>
                    <span class="tag t3">复杂: {{ scope.row.billSituationComplex || 0 }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>

            <div v-else class="clerk-body">
              <div class="clerk-card">
                <div class="clerk-title">待处理账单</div>
                <div class="clerk-num">{{ rowData.todoCustomerCount || 0 }}</div>
                <div class="chip-wrap">
                  <span class="chip">一般{{ rowData.billSituationGeneral || 0 }}</span>
                  <span class="chip">稍难{{ rowData.billSituationHarder || 0 }}</span>
                  <span class="chip">复杂{{ rowData.billSituationComplex || 0 }}</span>
                </div>
              </div>

              <div class="clerk-card">
                <div class="clerk-title">已做</div>
                <div class="clerk-num">{{ rowData.doneCustomerCount || 0 }}</div>
                <div class="progress-track">
                  <div class="progress-fill" :style="{ width: donePercent + '%' }"></div>
                </div>
              </div>

              <div class="clerk-card">
                <div class="clerk-title">应做</div>
                <div class="clerk-num">{{ rowData.shouldDoCount || 0 }}</div>
              </div>

              <div class="clerk-card">
                <div class="clerk-title">您的客户</div>
                <div class="clerk-num">{{ rowData.totalCustomerCount || 0 }}</div>
                <div class="chip-wrap">
                  <span class="chip">一般{{ rowData.billSituationGeneral || 0 }}</span>
                  <span class="chip">稍难{{ rowData.billSituationHarder || 0 }}</span>
                  <span class="chip">复杂{{ rowData.billSituationComplex || 0 }}</span>
                </div>
              </div>

              <div
                class="clerk-footer-tip"
                :class="{ 'is-burst': loveBursting }"
                @click="handleLoveClick"
              >
                <span>您工作辛苦啦</span>
                <span class="heart-inline">❤️</span>
                <span class="heart-pop heart-pop-1">❤</span>
                <span class="heart-pop heart-pop-2">❤</span>
                <span class="heart-pop heart-pop-3">❤</span>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </transition>
  </div>
</template>

<script>
import {
  getFinanceOutboardPanelApi,
  financeOutboardSupervisorExportApi
} from "@/api/registration/registrationOrder";

export default {
  name: "FloatingRobotDemo",
  data() {
    return {
      visible: false,
      supervisorExportLoading: false,
      /** 主管视角：查询/刷新看板数据时的 loading */
      supervisorPanelLoading: false,
      panelPollTimer: null, // 弹窗打开时每 10s 拉取看板；关闭后清除
      loveTimer: null,
      loveBursting: false,
      lastUpdatedTime: "",
      query: {
        billDateStart: "",
        billDateEnd: ""
      },
      activeQuickDate: "today",
      activeView: "clerk",
      panel: {
        showPanel: false,
        financeDeptUser: false,
        financeSupervisor: false,
        canViewSupervisorPerspective: false,
        canViewBillClerkPerspective: true,
        resolvedView: "",
        panelData: {}
      },
      /** 主管表格表体最大高度，超出则表内纵向滚动 */
      supervisorTableMaxHeight: 420
    };
  },
  computed: {
    canSwitchPerspective() {
      return !!(this.panel?.canViewSupervisorPerspective || this.panel?.financeSupervisor);
    },
    /** 主管视角：panelData.supervisorClerkRows 多行；兼容旧版 supervisorRangeRow 单行 */
    tableRows() {
      if (this.activeView !== "supervisor") {
        return [];
      }
      const pd = this.panel?.panelData || {};
      const rows = pd.supervisorClerkRows;
      if (Array.isArray(rows) && rows.length) {
        return rows;
      }
      const legacy = pd.supervisorRangeRow;
      return legacy ? [legacy] : [];
    },
    rowData() {
      return this.panel?.panelData?.billClerkRow || {};
    },
    donePercent() {
      const shouldDo = Number(this.rowData.shouldDoCount || 0);
      const done = Number(this.rowData.doneCustomerCount || 0);
      if (!shouldDo) return 0;
      return Math.min(100, Math.round((done / shouldDo) * 100));
    }
  },
  mounted() {
    this.updateSupervisorTableMaxHeight();
    if (typeof window !== "undefined") {
      window.addEventListener("resize", this.updateSupervisorTableMaxHeight);
    }
  },
  beforeDestroy() {
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.updateSupervisorTableMaxHeight);
    }
    this.stopPanelPolling();
    if (this.loveTimer) {
      clearTimeout(this.loveTimer);
      this.loveTimer = null;
    }
  },
  methods: {
    /** 根据视口高度计算主管表格滚动区高度 */
    updateSupervisorTableMaxHeight() {
      if (typeof window === "undefined") return;
      const h = window.innerHeight;
      this.supervisorTableMaxHeight = Math.max(280, Math.min(560, h - 260));
    },
    stopPanelPolling() {
      if (this.panelPollTimer) {
        clearInterval(this.panelPollTimer);
        this.panelPollTimer = null;
      }
    },
    /** 弹窗打开后每 10s 轮询；关闭弹窗或组件销毁时停止 */
    startPanelPolling() {
      this.stopPanelPolling();
      this.panelPollTimer = setInterval(() => {
        this.fetchPanel(true);
      }, 10000);
    },
    /** 由操作登记页「今日待办」点击打开 */
    openPanel() {
      this.activeView = "clerk";
      this.applyQuickDate("today", false);
      this.visible = true;
      this.updateSupervisorTableMaxHeight();
      this.fetchPanel();
      this.startPanelPolling();
    },
    closeDialog() {
      this.stopPanelPolling();
      this.visible = false;
      this.loveBursting = false;
      if (this.loveTimer) {
        clearTimeout(this.loveTimer);
        this.loveTimer = null;
      }
    },
    handleLoveClick() {
      if (this.loveBursting) return;
      this.loveBursting = true;
      this.loveTimer = setTimeout(() => {
        this.loveTimer = null;
        this.closeDialog();
      }, 420);
    },
    formatTime(date) {
      const h = String(date.getHours()).padStart(2, "0");
      const m = String(date.getMinutes()).padStart(2, "0");
      const s = String(date.getSeconds()).padStart(2, "0");
      return `${h}:${m}:${s}`;
    },
    /** 主管视角日期与快捷按钮一致；未选时默认「今天」 */
    ensureSupervisorQueryDates() {
      if (!this.query.billDateStart || !this.query.billDateEnd) {
        this.applyQuickDate(this.activeQuickDate || "today", false);
      }
    },
    /**
     * @param {boolean} silent 为 true 时不展示主管表格 loading（用于 10s 自动刷新，避免闪烁）
     */
    fetchPanel(silent = false) {
      const shouldPrefetchSupervisorRange = this.activeView === "supervisor"
        || this.panel?.canViewSupervisorPerspective
        || this.panel?.financeSupervisor;
      if (shouldPrefetchSupervisorRange) {
        this.ensureSupervisorQueryDates();
      }
      // 主管用户在账单员视角下也预取主管区间数据，切换 Tab 可秒开
      const apiQuery = shouldPrefetchSupervisorRange ? this.query : {};
      const showSupervisorLoading = this.activeView === "supervisor" && !silent;
      if (showSupervisorLoading) {
        this.supervisorPanelLoading = true;
      }
      getFinanceOutboardPanelApi(apiQuery)
        .then(res => {
        const data = res?.data || {};
        this.panel = {
          showPanel: !!data.showPanel,
          financeDeptUser: !!data.financeDeptUser,
          financeSupervisor: !!data.financeSupervisor,
          canViewSupervisorPerspective: !!(data.canViewSupervisorPerspective || data.financeSupervisor),
          canViewBillClerkPerspective: data.canViewBillClerkPerspective !== false,
          resolvedView: data.resolvedView || "",
          panelData: data.panelData || {}
        };
        // 与后端返回的筛选区间对齐（与主管时间选择器展示一致）
        if (data.billDateStart) {
          this.query.billDateStart = data.billDateStart;
        }
        if (data.billDateEnd) {
          this.query.billDateEnd = data.billDateEnd;
        }
        this.lastUpdatedTime = this.formatTime(new Date());
        if (!this.panel?.showPanel) {
          this.stopPanelPolling();
          this.visible = false;
          this.$message.warning("暂不可查看财务出账看板");
          return;
        }
        // 默认视角由 openPanel 固定为账单员；resolvedView 仅服务端说明，不强制改 Tab
        // 仅做权限兜底：无权限时不能停留在对应视角
        if (!this.panel.canViewSupervisorPerspective && this.activeView === "supervisor") {
          this.activeView = "clerk";
        }
        if (!this.panel.canViewBillClerkPerspective && this.activeView === "clerk" && this.panel.canViewSupervisorPerspective) {
          this.activeView = "supervisor";
        }
      })
        .catch(() => {
        this.stopPanelPolling();
        this.panel = {
          showPanel: false,
          financeDeptUser: false,
          financeSupervisor: false,
          canViewSupervisorPerspective: false,
          canViewBillClerkPerspective: true,
          resolvedView: "",
          panelData: {}
        };
        this.visible = false;
        this.$message.error("看板数据加载失败");
      })
        .finally(() => {
        if (showSupervisorLoading) {
          this.supervisorPanelLoading = false;
        }
      });
    },
    formatDate(date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    },
    applyQuickDate(type, refresh = true) {
      const now = new Date();
      if (type === "today") {
        const day = this.formatDate(now);
        this.query.billDateStart = day;
        this.query.billDateEnd = day;
      } else if (type === "week") {
        const weekStart = new Date(now);
        const day = weekStart.getDay() || 7;
        weekStart.setDate(weekStart.getDate() - day + 1);
        this.query.billDateStart = this.formatDate(weekStart);
        this.query.billDateEnd = this.formatDate(now);
      } else if (type === "month") {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        this.query.billDateStart = this.formatDate(monthStart);
        this.query.billDateEnd = this.formatDate(now);
      }
      this.activeQuickDate = type;
      if (refresh) this.fetchPanel();
    },
    switchView(view) {
      if (view === "supervisor" && !this.panel.canViewSupervisorPerspective) return;
      this.activeView = view;
      this.fetchPanel();
    },
    /** 与点击「今天」一致：重置为今日区间并刷新 */
    resetSupervisorFilter() {
      this.applyQuickDate("today");
    },
    exportSupervisorPanel() {
      if (!this.panel.canViewSupervisorPerspective) {
        this.$message.warning("仅财务主管可导出");
        return;
      }
      this.ensureSupervisorQueryDates();
      const s = this.query.billDateStart;
      const e = this.query.billDateEnd;
      if (!s || !e) {
        this.$message.warning("请先选择账单日期起止");
        return;
      }
      this.supervisorExportLoading = true;
      financeOutboardSupervisorExportApi({ billDateStart: s, billDateEnd: e })
        .then(blob => {
          const name = `财务出账看板-主管视角_${s}_${e}.xlsx`;
          this.exportFile(
            blob,
            name,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          );
        })
        .finally(() => {
          this.supervisorExportLoading = false;
        });
    }
  }
};
</script>

<style scoped lang="scss">
.robot-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1201;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clerk-mode-mask {
  justify-content: flex-end;
  padding-right: 22px;
}

.robot-dialog {
  width: 76vw;
  max-width: 1240px;
  min-width: 980px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.24);
}

.robot-dialog-clerk {
  width: 320px;
  min-width: 320px;
  max-width: 320px;
  border-radius: 14px;
}

.robot-dialog-header {
  height: 58px;
  padding: 0 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 18px;
  font-weight: 600;
  position: relative;
}

.close-icon {
  cursor: pointer;
  color: #909399;
  font-size: 18px;
}

.header-right {
  position: absolute;
  right: 44px;
  top: 0;
  height: 58px;
  display: inline-flex;
  align-items: center;
  color: #909399;
  font-size: 13px;
  font-weight: normal;
}

.supervisor-auto-refresh {
  display: inline-flex;
  align-items: center;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22c55e;
  box-shadow: 0 0 0 2px rgba(34, 197, 94, 0.2);
  margin-right: 6px;
  flex-shrink: 0;
}

.robot-dialog-toolbar {
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
}

.toolbar-tabs-row {
  display: flex;
  align-items: center;
  padding: 10px 16px;
}

.supervisor-filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 16px 12px;
  border-top: 1px solid #f0f0f0;
}

.supervisor-export-wrap {
  margin-left: auto;
}

.filter-label {
  color: #909399;
  font-size: 12px;
}

.supervisor-search-btn.el-button--primary {
  background-color: #9b7fd4;
  border-color: #9b7fd4;
}

.supervisor-search-btn.el-button--primary:hover,
.supervisor-search-btn.el-button--primary:focus {
  background-color: #8a6bc9;
  border-color: #8a6bc9;
}

.tab {
  font-size: 14px;
  padding: 5px 10px;
  margin-right: 10px;
  border-bottom: 2px solid transparent;
  color: #606266;
  cursor: pointer;
}

.tab.active {
  color: #5b6ee1;
  border-color: #5b6ee1;
}

.quick-label {
  color: #909399;
  font-size: 12px;
}

.to {
  color: #909399;
  font-size: 12px;
}

.robot-dialog-body {
  padding: 18px;
  min-height: 460px;
}

/* 主管视角：表格固定可视高度，多行数据在表体内滚动 */
.robot-dialog-body--supervisor {
  min-height: 0;
  max-height: calc(100vh - 200px);
  overflow: hidden;
  box-sizing: border-box;
}

.supervisor-th-help-icon {
  margin-left: 4px;
  color: #909399;
  font-size: 13px;
  cursor: help;
  vertical-align: middle;
}

.tag {
  display: inline-block;
  padding: 2px 12px;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 6px;
}

.t1 {
  color: #4a78c2;
  background: #eaf2ff;
}

.t2 {
  color: #b77a00;
  background: #fff5df;
}

.t3 {
  color: #be4a67;
  background: #ffeaf0;
}

.clerk-body {
  padding: 12px 14px 14px;
}

.clerk-card {
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  padding: 12px 14px;
  margin-bottom: 10px;
}

.clerk-title {
  color: #7b89a6;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.clerk-num {
  color: #1f2d45;
  font-size: 32px;
  font-weight: 700;
  line-height: 1.1;
  margin-bottom: 8px;
}

.chip-wrap {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.chip {
  font-size: 12px;
  color: #7a8699;
  background: #f1f4fa;
  border-radius: 999px;
  padding: 3px 8px;
}

.progress-track {
  height: 10px;
  border-radius: 999px;
  background: #e8edf7;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  background: #8aa7e6;
}

.clerk-footer-tip {
  margin-top: 8px;
  text-align: center;
  background: #edf2fb;
  color: #5f6c84;
  border-radius: 14px;
  padding: 10px 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transform-origin: center;
  transition: transform 0.22s ease, background-color 0.22s ease, color 0.22s ease;
}

.clerk-footer-tip:hover {
  transform: scale(1.05);
  background: #ffe4ef;
  color: #c41e6e;
  overflow: visible;
  z-index: 2;
}

.heart-inline {
  margin-left: 4px;
}

.heart-pop {
  position: absolute;
  left: 50%;
  top: 50%;
  opacity: 0;
  transform: translate(-50%, -40%) scale(0.7);
  pointer-events: none;
  color: #ff4d6d;
  font-size: 14px;
}

.heart-pop-1 {
  margin-left: -22px;
}

.heart-pop-2 {
  margin-left: 0;
}

.heart-pop-3 {
  margin-left: 22px;
}

.clerk-footer-tip.is-burst .heart-pop-1 {
  animation: heartBurstLeft 0.42s ease-out forwards;
}

.clerk-footer-tip.is-burst .heart-pop-2 {
  animation: heartBurstMid 0.42s ease-out forwards;
}

.clerk-footer-tip.is-burst .heart-pop-3 {
  animation: heartBurstRight 0.42s ease-out forwards;
}

@keyframes heartBurstLeft {
  0% {
    opacity: 0;
    transform: translate(-50%, -20%) scale(0.7);
  }
  25% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-88%, -150%) scale(1.15);
  }
}

@keyframes heartBurstMid {
  0% {
    opacity: 0;
    transform: translate(-50%, -20%) scale(0.7);
  }
  25% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -170%) scale(1.2);
  }
}

@keyframes heartBurstRight {
  0% {
    opacity: 0;
    transform: translate(-50%, -20%) scale(0.7);
  }
  25% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(-12%, -150%) scale(1.15);
  }
}

.robot-mask-fade-enter-active,
.robot-mask-fade-leave-active {
  transition: opacity 0.2s ease;
}

.robot-mask-fade-enter,
.robot-mask-fade-leave-to {
  opacity: 0;
}

.robot-pop-enter-active {
  transition: all 0.26s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.robot-pop-leave-active {
  transition: all 0.16s ease-in;
}

.robot-pop-enter,
.robot-pop-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.96);
}

.robot-slide-left-enter-active {
  transition: all 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.robot-slide-left-leave-active {
  transition: all 0.18s ease-in;
}

.robot-slide-left-enter,
.robot-slide-left-leave-to {
  opacity: 0;
  transform: translateX(18px);
}

@media (max-width: 1200px) {
  .robot-dialog {
    width: calc(100vw - 28px);
    min-width: 0;
  }
  .robot-dialog-clerk {
    width: calc(100vw - 28px);
    min-width: 0;
    max-width: calc(100vw - 28px);
  }
  .clerk-mode-mask {
    padding-right: 0;
    justify-content: center;
  }
}
</style>
