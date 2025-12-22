<template>
  <div class="ticket-detail-view" v-loading="pageLoading">
    <!-- 工单标题和状态按钮 -->
    <div class="ticket-header">
      <div class="header-left">
        <h2 class="ticket-title">{{ ticketData.title }}</h2>
        <div class="ticket-meta">
          <span class="ticket-id">{{ ticketData.ticketCode }}</span>
          <el-tag
            :type="getPriorityType(ticketData.priority)"
            size="small"
            class="priority-tag"
            v-if="!isEdit || !isCreator"
          >
            {{ getDictLabel(ticketData.priority, priorityOptions) }}
          </el-tag>
          <el-select v-model="ticketData.priority" placeholder="优先级" size="small" v-else>
            <el-option
              v-for="(item, index) in priorityOptions" :key="index"
              :label="item.dictLabel" :value="Number(item.dictValue)" />
          </el-select>

          <el-tag
            :type="getStatusType(ticketData.status)"
            size="small"
            class="status-tag"
          >
            {{ getDictLabel(ticketData.status, statusOptions) }}
          </el-tag>
        </div>
      </div>
      <div class="header-actions" v-if="isEdit">
        <el-button
          type="primary"
          size="small"
          v-hasPermi = "['ticket:list:edit']"
          @click="handleEditRows"
          v-if="userId === ticketData.reporterId && ticketData.status !== 4"
        >
          修改保存
        </el-button>
        <el-button
          type="success"
          size="small"
          v-hasPermi = "['ticket:list:complete']"
          @click="handleComplete"
          v-if="(userId === ticketData.reporterId || ticketData.assigneeIdList.includes(userId)) && [1,2].includes(ticketData.status)"
        >
          完成
        </el-button>
        <el-button
          type="warning"
          size="small"
          v-hasPermi ="['ticket:list:batch']"
          @click="handleBatch"
          v-if="ticketData.status === 4"
        >
          重开
        </el-button>
        <el-button
          type="info"
          size="small"
          v-hasPermi="['ticket:list:transfer']"
          @click="handleTransfer"
          v-if="ticketData.status !== 4"
        >
          转派
        </el-button>
        <el-button
          type="danger"
          size="small"
          v-hasPermi="['ticket:list:close']"
          @click="handleClose"
          v-if="userId === ticketData.reporterId && ticketData.status !== 4"
        >
          关闭
        </el-button>
      </div>
    </div>

    <div class="ticket-content">
      <!-- 左侧主要内容 -->
      <div class="main-content">
        <!-- 工单详情 -->
        <el-card class="detail-card" shadow="never">
          <div slot="header" class="card-header">
            <span class="card-title">工单详情</span>
          </div>

          <div class="detail-info">
            <el-row :gutter="20">
              <el-col :span="12">
                <div class="info-item">
                  <label>创建人</label>
                  <div class="info-content">
                    <el-link type="primary">{{ ticketData.reporterName }}</el-link>
                  </div>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="info-item">
                  <label>工单分类</label>
                  <div class="info-content" v-if="!isEdit || !isCreator">{{ getDictLabel(ticketData.category, categoryOptions) }}</div>
                  <el-select v-else v-model="ticketData.category" placeholder="工单分类"  class="width100"  >
                    <el-option
                      v-for="(item, index) in categoryOptions" :key="index"
                      :label="item.dictLabel" :value="Number(item.dictValue)" />
                  </el-select>
                </div>
              </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 15px;">
              <el-col :span="12">
                <div class="info-item">
                  <label>开始时间</label>
                  <div class="info-content" v-if="!isEdit || !isCreator">{{ ticketData.startTime || '-' }}</div>
                  <el-date-picker
                    v-else
                    class="width100"
                    v-model="ticketData.startTime"
                    type="datetime"
                    :format="'yyyy-MM-dd HH:mm'"
                    :value-format="'yyyy-MM-dd HH:mm'"
                    placeholder="选择开始时间">
                  </el-date-picker>
                </div>
              </el-col>
              <el-col :span="12">
                <div class="info-item">
                  <label>截止时间</label>
                  <div class="info-content time-info" v-if="!isEdit || !isCreator">
                    <div>{{ ticketData.dueTime || '-' }}</div>
                    <div class="time-status"
                         v-if="ticketData.prompt !== '正常'"
                         :class="getTimeStatusClass(ticketData.prompt)">
                      {{ ticketData.prompt }}
                    </div>
                  </div>
                  <el-date-picker
                    v-else
                    class="width100"
                    v-model="ticketData.dueTime"
                    type="datetime"
                    :format="'yyyy-MM-dd HH:mm'"
                    :value-format="'yyyy-MM-dd HH:mm'"
                    placeholder="选择截止时间">
                  </el-date-picker>
                </div>
              </el-col>
            </el-row>

            <el-row :gutter="20" style="margin-top: 15px;">
              <el-col :span="12">
                <div class="info-item">
                  <label>执行人</label>
                  <div class="info-content" v-if="!isEdit || !isCreator">{{ ticketData.assigneeNameList.join(',') }}</div>
                  <el-select
                    v-else
                    v-model="ticketData.assigneeIdList"
                    placeholder="请选择执行人"
                    filterable
                    multiple
                    clearable
                    class="width100"
                  >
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
                </div>
              </el-col>
              <el-col :span="12">
                <div class="info-item">
                  <label>抄送人</label>
                  <div class="info-content" v-if="!isEdit || !isCreator">{{ ticketData.watcherNameList.join(',') || '-' }}</div>
                  <el-select
                    v-else
                    v-model="ticketData.watcherIdList"
                    placeholder="请选择抄送人"
                    multiple

                    filterable
                    clearable
                    class="width100"
                  >
                    <el-option
                      v-for="user in ccUserOptions"
                      :key="user.userId"
                      :label="user.nickName"
                      :value="user.userId"
                    >
                      <span style="float: left">{{ user.nickName }}</span>
                      <span v-if="user.dept" style="float: right; color: #8492a6; font-size: 13px">{{ user.dept.deptName }}</span>
                    </el-option>
                  </el-select>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-card>

        <!-- 详细描述 -->
        <el-card class="description-card" shadow="never">
          <div slot="header" class="card-header">
            <span class="card-title">详细描述</span>
          </div>

          <div class="description-content">
            <div class="description-text" v-if="!isEdit || !isCreator">
              {{ ticketData.description }}
            </div>
            <el-input v-else v-model="ticketData.description"  type="textarea" rows="6" placeholder="请输入详细描述"></el-input>
          </div>
        </el-card>

        <!-- 附件 -->
        <el-card class="attachmentList-card" shadow="never" v-if="ticketData.attachmentList && ticketData.attachmentList.length > 0">
          <div slot="header" class="card-header">
            <span class="card-title">附件</span>
          </div>

          <div class="attachmentList-list" v-if="!isEdit || !isCreator">
            <div
              v-for="(attachment, index) in ticketData.attachmentList"
              :key="index"
              class="attachment-item"
            >
              <div class="attachment-info">
                <i class="el-icon-document attachment-icon"></i>
                <span class="attachment-name">{{ attachment.name }}</span>
              </div>
              <el-button
                type="text"
                size="mini"
                icon="el-icon-download"
                @click="handleDownloadAttachment(attachment)"
              >
                下载
              </el-button>
            </div>
          </div>
          <el-upload
            v-else
            ref="upload"
            :file-list="fileList2"
            :on-change="handleFileChange2"
            :on-remove="handleFileRemove2"
            :before-upload="beforeUpload2"
            :auto-upload="false"
            multiple
            action="#"
            class="upload-demo"
          >
            <el-button size="small" type="primary" icon="el-icon-upload">
              选择文件
            </el-button>
          </el-upload>

        </el-card>

        <!-- 工单流转记录 -->
        <el-card class="workflow-card" shadow="never">
          <div slot="header" class="card-header">
            <span class="card-title">工单流转记录</span>
          </div>
         <el-scrollbar>
          <div class="workflow-timeline">
            <el-timeline>
              <el-timeline-item
                v-for="(record, index) in workflowRecords"
                :key="index"
                :timestamp="record.timestamp"
                placement="top"
                type="primary"
                color="'#409eff'"
                class="timeline-item"
              >
                <div class="workflow-content">
                  <div class="workflow-header">
                    <div class="workflow-title">
<!--                      <i :class="getWorkflowIcon(record.type)" class="workflow-icon"></i>-->
                      <span class="workflow-action">{{ record.operationType }}</span>
                    </div>
                    <div class="workflow-time">{{ record.operationAt }}</div>
                  </div>
                  <div class="workflow-description" v-if="record.operationContent">
                    {{ record.operationContent }}
                  </div>
                  <div class="workflow-operator" v-if="record.operatorBy">
                    操作人：{{ record.operatorBy }}
                  </div>
                </div>
              </el-timeline-item>
            </el-timeline>
          </div>
         </el-scrollbar>
        </el-card>
      </div>

      <!-- 右侧评论区 -->
      <div class="comment-section">
        <el-card class="comment-card" shadow="never">
          <div slot="header" class="card-header">
            <span class="card-title">评论</span>
            <span class="comment-count">{{ comments.length }}条评论</span>
          </div>
          <!-- 添加评论 -->
          <div class="add-comment">
            <el-input
              v-model="content"
              type="textarea"
              :rows="3"
              :readonly="!(ticketData.status !== 4)"
              placeholder="请输入评论内容..."
              maxlength="500"
              show-word-limit
              class="comment-input"
            />
<!-- <Editor v-model="content" :min-height="200" class="comment-input"></Editor>-->

            <div class="comment-actions">
              <el-upload
                v-if="(ticketData.status !== 4)"
                ref="upload"
                :file-list="fileList"
                :on-change="handleFileChange"
                :on-remove="handleFileRemove"
                :before-upload="beforeUpload"
                :auto-upload="false"
                multiple
                action="#"
                class="upload-demo"
              >
                <el-button size="small" type="primary" icon="el-icon-upload">
                  选择文件
                </el-button>
              </el-upload>
              <el-button
                type="primary"
                size="small"
                :disabled="!(ticketData.status !== 4)"
                @click="handleSubmitComment"
                :loading="commentLoading"
                style="height: max-content"
              >
                提交评论
              </el-button>
            </div>
          </div>
          <!-- 评论列表 -->
          <el-scrollbar style="margin-top: 10px;">
          <div class="comment-list">
            <div
              v-for="comment in comments"
              :key="comment.id"
              class="comment-item"
            >
              <div class="comment-header">
                <div class="comment-author">
                  <span class="author-name">{{ comment.commenter }}</span>
                  <el-tag
                    v-if="comment.deptName"
                    size="mini"
                  >
                    {{ comment.deptName }}
                  </el-tag>
                </div>
                <div class="comment-time">{{ comment.commentAt }}</div>
              </div>

              <div class="comment-content">
                {{ comment.content }}
              </div>

              <!-- 评论附件 -->
              <div class="comment-attachmentList" v-if="comment.attachmentList && comment.attachmentList.length > 0">
                <div
                  v-for="(file, fileIndex) in comment.attachmentList"
                  :key="fileIndex"
                  class="comment-attachment"
                >
                  <i class="el-icon-document"></i>
                  <span>{{ file.name }}</span>
                  <el-button type="text" size="mini" icon="el-icon-download" @click="handleDownloadAttachment(file)">下载</el-button>
                  <el-button type="text" size="mini"
                             :disabled="!isEdit" icon="el-icon-delete"
                             @click="handleDeleteAttachment(file, comment)">
                  删除</el-button>
                </div>
              </div>
            </div>
          </div>
          </el-scrollbar>
        </el-card>
      </div>
    </div>

    <!--重开-->
    <BatchModel v-model="batchModalValue" :ticketIds="ticketIds" @success="handleBatchSuccess"></BatchModel>
    <!--  // 转派  -->
    <transferModel v-model="transferModalValue" :ticketIds="ticketIds" @success="handleTransferSuccess"></transferModel>
    <!--完成 -->
    <ComplateModel v-model="complateModalValue" :ticketIds="ticketIds" @success="handleComplateSuccess"></ComplateModel>
  </div>
</template>

<script>
import CreateTicketDialog from '@/views/ticketCenter/components/CreateTicketDialog.vue'
import BatchModel
  from "@/views/ticketCenter/components/BatchModel.vue";
import transferModel
  from "@/views/ticketCenter/components/TransferModel.vue";
import ComplateModel
  from "@/views/ticketCenter/components/ComplateModel.vue";
import Editor from '@/components/Editor/index'
import {
  getTicketById,
  commentList,
  addComment,
  updateComment,
  operationLogList,
  closeTicket,
  editTicket
} from "@/api/ticketManage";
import {
  autoUploadOSS
} from "@/api/ossAli";
import {
  listUser
} from "@/api/system/user";

export default {
  name: 'TicketDetailView',
  components: {
    CreateTicketDialog,
    BatchModel,
    transferModel,
    ComplateModel,
    Editor
  },
  data() {
    return {
      isCreator: false, // 是否是创建者
      isEdit: false, // 是否可编辑
      userId: this.$store.state.user.userInfo.userId, // 当前用户id
      ticketIds: [], // 工单id
      pageLoading: true,
      priorityOptions: [], // 优先级选项
      statusOptions: [], // 状态选项
      categoryOptions: [], // 类别选项
      pageType: 'detail', // 页面类型，默认详情
      fileList: [], // 上传文件列表
      fileList2: [], // 上传文件列表
      executorOptions: [], // 执行人选项
      ccUserOptions: [], // 抄送人选项
      ticketData: {
        id: '',
        title: '',
        category: 1,
        priority: 3,
        status: '',
        reporterName: '',
        assigneeNameList: [],
        watcherNameList: [],
        startTime: '',
        dueTime: '',
        gmtCreate: '',
        description: '',
        attachmentList: [],
        assigneeIdList: [],
        watcherIdList: [],
      },
      // 评论list
      comments: [
        // {
        //   id: 3,
        //   author: '李强',
        //   role: '运维员',
        //   gmtCreate: '2023-05-15 14:45',
        //   content: '问题解决，已调整规则并开放端口。',
        //   attachmentList: [
        //     {
        //       name: 'firewall_rules_update.txt',
        //       size: 1024
        //     }
        //   ]
        // }
      ],
      content: '',
      commentLoading: false,

      // 工单流转记录
      workflowRecords: [
        // {
        //   type: 'create',
        //   action: '工单创建',
        //   description: '张明提交工单，等待分配处理',
        //   operator: '张明(研发部)',
        //   operationAt: '2023-05-15',
        //   timestamp: '2023-05-15',
        //   time: '09:30'
        // },

      ],
      batchModalValue: false, // 重开
      transferModalValue: false, // 转派
      complateModalValue: false, // 完成
    }
  },
  created() {
    this.getDictData();
  },
  mounted() {
    const params = this.$route.query;
    if(params.id){
      this.ticketIds = [params.id];
      this.loadTicketDetail(params.id);
      this.getCommentList(params.id);
      this.getOperationLogList(params.id);
    }
    if(params.type){
      this.pageType = params.type;
    }

  },

  computed:{
  },

  methods: {
    // 加载工单详情
    loadTicketDetail(id) {
      getTicketById(id).then(res=>{
        this.pageLoading = false;
        Object.assign(this.ticketData,res.data);
        this.fileList2 = res.data.attachmentList;
        if(this.userId === res.data.reporterId){
          this.isCreator = true;
        }
        if((this.userId === res.data.reporterId || res.data.assigneeIdList.includes(this.userId)) && res.data.status !== 4 && this.pageType !== 'detail'){
          this.isEdit = true;
        }
      })
    },
    // 获取评论list
    getCommentList(id){
      commentList({
        ticketId: id
      }).then(res=>{
        this.comments = res.data;
      })
    },

    // 获取工单流转记录列表
    getOperationLogList(id) {
      operationLogList({
        ticketId:id
      }).then(res=>{
        this.workflowRecords = res.data;
      })
    },

    // 获取优先级类型
    getPriorityType(priority) {
      const types = {
        3: 'info',
        2: 'warning',
        1: 'danger',
        0: 'danger'
      }
      return types[priority] || 'info'
    },

    // 获取状态类型
    getStatusType(status) {
      const types = {
        new: 'info',
        processing: 'warning',
        pending: 'primary',
        resolved: 'success',
        closed: 'info'
      }
      return types[status] || 'info'
    },

    // 获取时间状态
    getTimeStatus(dueTime) {
      const now = new Date()
      const stop = new Date(dueTime)
      const diff = stop - now

      if (diff < 0) {
        return '已超期'
      } else if (diff < 24 * 60 * 60 * 1000) {
        return '即将到期'
      }
      return '正常'
    },

    // 获取时间状态样式类
    getTimeStatusClass(dueTime) {
      return {
        'overdue': dueTime === '已逾期',
        'warning': dueTime === '即将到期',
        'normal': dueTime === '正常'
      }
    },

    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },

    // 工单修改保存
    handleEditRows(){
      const params = {
        ...this.ticketData,
        attachmentList: this.fileList2
      }
      if(!params.startTime){
        return this.$message.error('开始时间不可为空');
      }
      if(params.assigneeIdList.length === 0 ){
        return this.$message.error('执行人不可为空');
      }
      // if(!params.description){
      //   return this.$message.error('工单描述不可为空');
      // }

      this.pageLoading = true;
      params.ticketId = params.id;
      editTicket(params).then(res=>{
        this.pageLoading = false;
        this.$message.success('修改成功');
        this.loadTicketDetail(params.id);
      }).catch(err=>{
        this.pageLoading = false;
      })
    },

    // 操作处理方法
    handleComplete() {
     this.complateModalValue = true;
    },

    handleBatch() {
      this.batchModalValue = true;
    },

    handleTransfer() {
      this.transferModalValue = true;
    },

    handleClose() {
      this.$confirm('请确认关闭此工单吗?', '工单关闭确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        closeTicket({
          ticketIdList: this.ticketIds
        }).then(res=>{
          this.$message.success('关闭成功');
          this.loadTicketDetail(this.ticketData.id);
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消操作'
        });
      });
    },

    // 处理重开工单完成
    handleBatchSuccess(ticketData) {
      this.loadTicketDetail(this.ticketData.id);
      this.getCommentList(this.ticketData.id);
      this.getOperationLogList(this.ticketData.id);
      // 显示成功消息
      this.$message({
        message: '工单重开成功！',
        type: 'success',
        duration: 3000
      })
    },
    // 处理转派工单完成
    handleTransferSuccess(ticketData) {
      this.loadTicketDetail(this.ticketData.id);
      this.getCommentList(this.ticketData.id);
      this.getOperationLogList(this.ticketData.id);
      // 显示成功消息
      this.$message({
        message: '工单转派成功！',
        type: 'success',
        duration: 3000
      })
    },
    // 完成工单完成
    handleComplateSuccess(ticketData) {
      this.loadTicketDetail(this.ticketData.id);
      this.getCommentList(this.ticketData.id);
      this.getOperationLogList(this.ticketData.id);
      // 显示成功消息
      this.$message({
        message: '工单处理成功！',
        type: 'success',
        duration: 3000
      })
    },

    // 下载附件
    handleDownloadAttachment(attachment) {
      this.$message.success(`开始下载：${attachment.name}`)
      // 这里应该实现真实的下载逻辑
      window.open(attachment.url);
    },
    // 更新删除评论
    handleDeleteAttachment(file, comment){
      comment.attachmentList = comment.attachmentList.filter(item => item.name !== file.name);
      updateComment({
        id: comment.id,
        content: comment.content,
        attachmentList: comment.attachmentList
      }).then(res=>{
        this.$message.success('更新成功');
        this.getCommentList(this.ticketData.id);
      })
    },

    // 提交评论
    handleSubmitComment() {
      if (!this.content.trim()) {
        this.$message.warning('请输入评论内容')
        return
      }

      this.commentLoading = true
      addComment({
        content: this.content,
        ticketId: this.ticketData.id,
        attachmentList: this.fileList
      }).then(res=>{
        this.commentLoading = false;
        this.$message.success('评论成功');
        this.content = '';
        this.fileList = [];
        this.getCommentList(this.ticketData.id);
      })
    },

    // 获取工单流转记录的颜色
    getWorkflowColor(type) {
      const colors = {
        create: '#409eff',      // 蓝色 - 创建
        assign: '#e6a23c',      // 橙色 - 分配
        processing: '#409eff',  // 蓝色 - 处理中
        resolved: '#67c23a',    // 绿色 - 已解决
        closed: '#909399',      // 灰色 - 已关闭
        rejected: '#f56c6c',    // 红色 - 已拒绝
        transferred: '#e6a23c'  // 橙色 - 转派
      }
      return colors[type] || '#909399'
    },

    // 获取工单流转记录的类型
    getWorkflowType(type) {
      const types = {
        create: 'primary',
        assign: 'warning',
        processing: 'primary',
        resolved: 'success',
        closed: 'info',
        rejected: 'danger',
        transferred: 'warning'
      }
      return types[type] || 'info'
    },

    // 获取工单流转记录的图标
    getWorkflowIcon(type) {
      const icons = {
        create: 'el-icon-plus',           // 创建
        assign: 'el-icon-user',           // 分配
        processing: 'el-icon-loading',    // 处理中
        resolved: 'el-icon-check',        // 已解决
        closed: 'el-icon-close',          // 已关闭
        rejected: 'el-icon-close',        // 已拒绝
        transferred: 'el-icon-sort'       // 转派
      }
      return icons[type] || 'el-icon-info'
    },

    /************* 评论 的上传 *********************/
    // 文件变更处理
    async handleFileChange(file, fileList) {
      this.fileList = fileList
      const fileInfo =  await autoUploadOSS(file, file.name);
      for(let i = 0; i < this.fileList.length; i++){
        const obj = this.fileList[i];
        if(obj.name === fileInfo.name){
          obj.url = fileInfo.url;
          break;
        }
      }
    },
    // 文件移除处理
    handleFileRemove(file, fileList) {
      this.fileList = fileList
    },
    // 文件上传前检查
    beforeUpload(file) {
      const isValidType = ['image/jpeg', 'image/png', 'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        .includes(file.type)

      const isLt10M = file.size / 1024 / 1024 < 10

      if (!isValidType) {
        this.$message.error('上传文件只能是 JPG/PNG/PDF/DOC/DOCX 格式!')
        return false
      }
      if (!isLt10M) {
        this.$message.error('上传文件大小不能超过 10MB!')
        return false
      }

      return false // 阻止自动上传
    },

    /************* 详细描述 的上传 *********************/
    // 文件变更处理
    async handleFileChange2(file, fileList) {
      this.fileList2 = fileList
      const fileInfo =  await autoUploadOSS(file, file.name);
      for(let i = 0; i < this.fileList2.length; i++){
        const obj = this.fileList2[i];
        if(obj.name === fileInfo.name){
          obj.url = fileInfo.url;
          break;
        }
      }
    },
    // 文件移除处理
    handleFileRemove2(file, fileList) {
      this.fileList2 = fileList
    },
    // 文件上传前检查
    beforeUpload2(file) {
      const isValidType = ['image/jpeg', 'image/png', 'application/pdf',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
        .includes(file.type)

      const isLt10M = file.size / 1024 / 1024 < 10

      if (!isValidType) {
        this.$message.error('上传文件只能是 JPG/PNG/PDF/DOC/DOCX 格式!')
        return false
      }
      if (!isLt10M) {
        this.$message.error('上传文件大小不能超过 10MB!')
        return false
      }

      return false // 阻止自动上传
    },
    /**********************************/


    // 获取状态数据
    getDictData(){
      // 优先级
      this.getDicts('ticket_priority').then(res=>{
        this.priorityOptions = res.data || [];
      })
      // 状态
      this.getDicts('ticket_status').then(res=>{
        this.statusOptions = res.data || [];
      })
      // 分类
      this.getDicts('ticket_type').then(res=> {
        this.categoryOptions = res.data || [];
      })
      //用户
      listUser({
        pageSize: 9999
      }).then(res=>{
        this.executorOptions = res.rows || [];
        this.ccUserOptions = res.rows || [];
      })
    }
  }
}
</script>

<style scoped lang="scss">
.ticket-detail-view {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.ticket-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);

  .header-left {
    flex: 1;

    .ticket-title {
      font-size: 24px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 10px 0;
    }

    .ticket-meta {
      display: flex;
      align-items: center;
      gap: 10px;

      .ticket-id {
        color: #606266;
        font-size: 14px;
      }

      .priority-tag,
      .status-tag {
        margin-left: 5px;
      }
    }
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }
}

.ticket-content {
  display: flex;
  gap: 20px;

  .main-content {
    flex: 2;

    .detail-card,
    .description-card,
    .attachmentList-card {
      margin-bottom: 20px;

      ::v-deep .el-card__header {
        padding: 15px 20px;
        border-bottom: 1px solid #e4e7ed;

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;

          .card-title {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
          }
        }
      }

      ::v-deep .el-card__body {
        padding: 20px;
      }
    }
  }

  .comment-section {
    flex: 1;
    min-width: 350px;
  }
}

.detail-info {
  .info-item {
    margin-bottom: 15px;

    label {
      display: block;
      font-size: 12px;
      color: #909399;
      margin-bottom: 5px;
    }

    .info-content {
      font-size: 14px;
      color: #303133;

      &.time-info {
        .time-status {
          font-size: 12px;
          margin-top: 2px;

          &.overdue {
            color: #f56c6c;
          }

          &.warning {
            color: #e6a23c;
          }

          &.normal {
            color: #67c23a;
          }
        }
      }
    }
  }
}

.description-content {
  .description-text {
    font-size: 14px;
    line-height: 1.6;
    color: #303133;
    white-space: pre-line;
    margin-bottom: 15px;
  }

  .additional-info {
    font-size: 14px;
    color: #606266;
  }
}

.attachmentList-list {
  .attachment-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border: 1px solid #e4e7ed;
    border-radius: 6px;
    margin-bottom: 10px;

    &:last-child {
      margin-bottom: 0;
    }

    .attachment-info {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;

      .attachment-icon {
        color: #409eff;
        font-size: 16px;
      }

      .attachment-name {
        font-size: 14px;
        color: #303133;
        font-weight: 500;
      }

      .attachment-size,
      .attachment-date {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

.comment-card {
  ::v-deep .el-card__header {
    .card-header {
      .comment-count {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

.comment-list {
  max-height: 500px;
  margin-bottom: 20px;
  box-sizing: border-box;
  .comment-item {
    padding: 15px 0;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      .comment-author {
        display: flex;
        align-items: center;
        gap: 8px;

        .author-name {
          font-size: 14px;
          font-weight: 500;
          color: #303133;
        }
      }

      .comment-time {
        font-size: 12px;
        color: #909399;
      }
    }

    .comment-content {
      font-size: 14px;
      line-height: 1.5;
      color: #606266;
      margin-bottom: 8px;
    }

    .comment-attachmentList {
      .comment-attachment {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        color: #909399;
        margin-top: 5px;
      }
    }
  }
}

.add-comment {
  .comment-input {
    margin-bottom: 10px;
  }

  .comment-actions {
    display: flex;
    justify-content: space-between;
  }
}

.workflow-card {
  .workflow-timeline {
    max-height: 400px;
    padding: 10px 0;

    ::v-deep .el-timeline {
      padding-left: 0;

      .el-timeline-item {
        padding-bottom: 20px;

        &:last-child {
          padding-bottom: 0;
        }

        .el-timeline-item__node {
          //left: 20px;
          //width: 12px;
          //height: 12px;

          &.el-timeline-item__node--large {
            width: 14px;
            height: 14px;
          }
        }

        .el-timeline-item__wrapper {
          //padding-left: 50px;
          //top: -6px;
        }

        .el-timeline-item__timestamp {
          display: none; // 隐藏默认时间戳，使用自定义时间显示
        }
      }
    }

    .workflow-content {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 16px;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        left: -8px;
        top: 12px;
        width: 0;
        height: 0;
        border-top: 6px solid transparent;
        border-bottom: 6px solid transparent;
        border-right: 8px solid #e9ecef;
      }

      &::after {
        content: '';
        position: absolute;
        left: -7px;
        top: 12px;
        width: 0;
        height: 0;
        border-top: 6px solid transparent;
        border-bottom: 6px solid transparent;
        border-right: 8px solid #f8f9fa;
      }

      .workflow-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 8px;

        .workflow-title {
          display: flex;
          align-items: center;

          .workflow-icon {
            margin-right: 8px;
            font-size: 14px;
            color: #409eff;
          }

          .workflow-action {
            font-size: 14px;
            font-weight: 600;
            color: #303133;
          }
        }

        .workflow-time {
          font-size: 12px;
          color: #909399;
          white-space: nowrap;
        }
      }

      .workflow-description {
        font-size: 13px;
        color: #606266;
        line-height: 1.5;
        margin-bottom: 8px;
      }

      .workflow-operator {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .ticket-content {
    flex-direction: column;

    .comment-section {
      min-width: auto;
    }
  }
}

@media (max-width: 768px) {
  .ticket-detail-view {
    padding: 10px;
  }

  .ticket-header {
    flex-direction: column;
    gap: 15px;

    .header-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }

  .ticket-content {
    gap: 15px;

    .main-content {
      .detail-card,
      .description-card,
      .attachmentList-card {
        margin-bottom: 15px;

        ::v-deep .el-card__body {
          padding: 15px;
        }
      }
    }
  }

  .detail-info {
    .el-row {
      .el-col {
        margin-bottom: 10px;
      }
    }
  }
}
</style>
