<template>
  <el-drawer
    title="导出任务列表"
    :visible.sync="visible"
    direction="rtl"
    size="68%"
    :before-close="handleClose"
    append-to-body
    custom-class="download-hub-drawer"
  >
    <div class="download-hub-container">
      <!-- Header / Toolbar -->
      <div class="header-actions">
        <h3>下载记录</h3>
        <el-button type="primary" icon="el-icon-refresh" size="small" @click="getList">刷新</el-button>
      </div>

      <!-- Table -->
      <el-table :data="tableData" style="width: 100%"  border stripe>
        <el-table-column prop="taskCode" label="记录ID" width="120" align="center" show-overflow-tooltip />
        <el-table-column prop="fileName" label="文件名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="totalRows" label="导出数量" width="100" align="center">
          <template slot-scope="scope">
            {{ scope.row.totalRows ? scope.row.totalRows.toLocaleString() : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="gmtCreate" label="创建时间" width="160" align="center" show-overflow-tooltip />
        <el-table-column prop="downloadType" label="下载类型" width="100" align="center" show-overflow-tooltip />
        <el-table-column label="进度" width="160" align="center">
          <template slot-scope="scope">
            <el-progress
               :text-inside="true"
              :percentage="scope.row.progress || 0"
              :status="getProgressStatus(scope.row.status)"
              :stroke-width="20"
            ></el-progress>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="scope">
            <el-tag :type="getStatusTagType(scope.row.status)" size="small" effect="plain">
              {{ getStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="结果信息" min-width="120" show-overflow-tooltip align="center">
           <template slot-scope="scope">
            {{ scope.row.message || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createByName" label="操作人"  show-overflow-tooltip align="center">
           <template slot-scope="scope">
            {{ scope.row.createByName || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button
              v-if="['2',2].includes(scope.row.status)"
              type="text"
              size="mini"
              :disabled="scope.row.btnLoading"
              @click="handleDownload(scope.row)"
            >下载</el-button>
            <el-button
              v-if="['1', '0', 1, 0].includes(scope.row.status)"
              type="text"
              size="mini"
              :disabled="scope.row.btnLoading"
              @click="handleCancel(scope.row)"
            >取消</el-button>
            <el-button
               v-if="['3', 3].includes(scope.row.status)"
               type="text"
               size="mini"
               :disabled="scope.row.btnLoading"
               @click="handleRetry(scope.row)"
            >重试</el-button>
            <el-button
              type="text"
              size="mini"
              class="text-danger"
              :disabled="scope.row.btnLoading"
              @click="handleDelete(scope.row)"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- Pagination -->
      <div class="pagination-container">
        <el-pagination
          background
          layout="total, prev, pager, next"
          :total="total"
          :current-page.sync="queryParams.current"
          :page-size="queryParams.size"
          @current-change="getList"
        />
      </div>
    </div>
  </el-drawer>
</template>

<script>
import {
  listExportTasks,
  downloadExportTask,
  cancelExportTask,
  retryExportTask,
  deleteExportTask
} from '@/api/system/downloadHub'

export default {
  name: "DownloadHub",
  data() {
    return {
      pollingTask: null, // 轮询定时任务
      visible: false,
      loading: false,
      total: 0,
      queryParams: {
        current: 1,
        size: 10
      },
      tableData: [],
      // Status Dictionary
      statusMap: {
        '0': { label: '排队中', type: 'warning' },
        '1': { label: '处理中', type: '' }, // Default blue
        '2': { label: '成功', type: 'success' },
        '3': { label: '失败', type: 'danger' },
        '4': { label: '已取消', type: 'info' },
        '5': { label: '已过期', type: 'info' }
      }
    };
  },
  watch:{
    visible(val) {
      if (!val) {
        this.pollingTask && clearInterval(this.pollingTask);
      }
    }
  },
  methods: {
    open() {
      this.visible = true;
      this.getList();
      // 创建轮询定时任务
      let _this = this;
      _this.pollingTask = setInterval(() => {
        _this.getList();
      }, 3000);
    },
    handleClose(done) {
      this.visible = false;
      done();
    },
    getList() {
      listExportTasks(this.queryParams).then(response => {
        const records = response.data.records || [];
        // 初始化每行的 loading 状态
        records.forEach(item => {
          item.btnLoading = false;
        });
        this.tableData = records;
        this.total = Number(response.data.total) || 0;

      }).catch(() => {
        this.tableData = [];
      });
    },
    getStatusLabel(status) {
      return this.statusMap[status] ? this.statusMap[status].label : status;
    },
    getStatusTagType(status) {
      return this.statusMap[status] ? this.statusMap[status].type : '';
    },
    getProgressStatus(status) {
      if (status === '2') return 'success';
      if (status === '3') return 'exception';
      return null;
    },
    downLoadByUrl(url, fileName) {
      if (!url) {
        this.$message.error('下载链接不存在');
        return Promise.reject('No URL');
      }

      // 使用 fetch 获取 Blob 以支持重命名
      return fetch(url)
        .then(response => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.blob();
        })
        .then(blob => {
          const elink = document.createElement('a');
          elink.style.display = 'none';
          elink.href = URL.createObjectURL(blob);
          elink.download = fileName || `downloadFile_${new Date().getTime()}`;
          document.body.appendChild(elink);
          elink.click();
          URL.revokeObjectURL(elink.href);
          document.body.removeChild(elink);
        })
        .catch(e => {
          console.warn('Fetch下载失败，尝试直接打开链接下载（文件名可能无法自定义）', e);
          // 降级处理：直接打开链接
          const elink = document.createElement('a');
          elink.style.display = 'none';
          elink.href = url;
          elink.download = fileName || `downloadFile_${new Date().getTime()}`;
          document.body.appendChild(elink);
          elink.click();
          document.body.removeChild(elink);
        });
    },
    handleDownload(row) {
      if (row.downloadUrl) {
        this.$set(row, 'btnLoading', true);
        this.downLoadByUrl(row.downloadUrl, row.fileName).finally(() => {
          this.$set(row, 'btnLoading', false);
        });
      } else {
        this.$message.error('下载链接无效');
      }
    },
    handleDelete(row) {
      this.$confirm('确认删除该记录吗?', '提示', {
        type: 'warning'
      }).then(() => {
        this.$set(row, 'btnLoading', true);
        return deleteExportTask(row.id);
      }).then(() => {
        this.$message.success('删除成功');
        this.getList();
      }).catch(() => {
        if(row) row.btnLoading = false;
      });
    },
    handleCancel(row) {
      this.$confirm('确认取消该任务吗?', '提示', {
        type: 'warning'
      }).then(() => {
        this.$set(row, 'btnLoading', true);
        return cancelExportTask(row.id);
      }).then(() => {
        this.$message.success('任务已取消');
        this.getList();
      }).catch(() => {
        if(row) row.btnLoading = false;
      });
    },
    handleRetry(row) {
      this.$confirm('确认重试该任务吗?', '提示', {
        type: 'warning'
      }).then(() => {
        this.$set(row, 'btnLoading', true);
        return retryExportTask(row.id);
      }).then(() => {
        this.$message.success('任务已重试');
        this.getList();
      }).catch(() => {
        if(row) row.btnLoading = false;
      });
    }
  },
  beforeDestroy() {
    // 清除轮询任务
    // if(this.pollingTask){
    //   clearInterval(this.pollingTask);
    // }
  }
};
</script>

<style lang="scss">
/* Global styles for drawer if needed, or scoped */
.download-hub-drawer {
  .el-drawer__body {
    padding: 0;
    overflow-y: auto;
  }
}
</style>

<style scoped lang="scss">
.download-hub-container {
  padding: 20px;

  .header-actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid #ebeef5;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #303133;
    }
  }

  .text-danger {
    color: #F56C6C;
    &:hover {
      color: #f78989;
    }
  }

  .pagination-container {
    margin-top: 20px;
    text-align: right;
  }
}
</style>
