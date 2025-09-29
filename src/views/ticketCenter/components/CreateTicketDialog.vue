<template>
  <el-dialog
    title="创建新工单"
    :visible.sync="visible"
    width="65vw"
    :before-close="handleClose"
    :close-on-click-modal="false"
    class="create-ticket-dialog"
  >
    <el-form
      ref="ticketForm"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      class="ticket-form"
    >
      <!-- 基础信息 -->
      <div class="form-section">
        <div class="section-title">基础信息</div>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="工单分类" prop="category" required>
              <el-select
                v-model="formData.category"
                placeholder="请选择工单分类"
                style="width: 100%"
                @change="handleCategoryChange"
              >
                <el-option
                  v-for="(item, index) in categoryOptions" :key="index"
                  :label="item.dictLabel" :value="item.dictValue" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="工单标题" prop="title" required>
              <el-input
                v-model="formData.title"
                placeholder="请输入工单标题"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="详细描述" >
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="6"
            placeholder="请详细描述您遇到的问题或需求..."
            maxlength="2000"
            show-word-limit
            resize="vertical"
          />
        </el-form-item>

        <el-form-item label="附件上传">
          <el-upload
            ref="upload"
            :file-list="fileList"
            :on-change="handleFileChange"
            :on-remove="handleFileRemove"
            :before-upload="beforeUpload"
            :auto-upload="false"
            multiple
            :limit="5"
            action="#"
            class="upload-demo"
          >
            <el-button size="small" type="primary" icon="el-icon-upload">
              选择文件
            </el-button>
            <div slot="tip" class="el-upload__tip">
              只能上传jpg/png/pdf/doc/docx文件，且不超过10MB，最多5个文件
            </div>
          </el-upload>
        </el-form-item>
      </div>

      <!-- 优先级和时间 -->
      <div class="form-section">
        <div class="section-title">优先级与时间</div>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="优先级" prop="priority" required>
              <el-select v-model="formData.priority" placeholder="请选择优先级" style="width: 100%">
                <el-option
                  v-for="(item, index) in priorityOptions" :key="index"
                  :label="item.dictLabel" :value="item.dictValue" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="开始时间" prop="startTime">
              <el-date-picker
                v-model="formData.startTime"
                type="datetime"
                placeholder="选择开始时间"
                :format="'yyyy-MM-dd HH:mm'"
                :value-format="'yyyy-MM-dd HH:mm'"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="截止时间" prop="dueTime">
              <el-date-picker
                v-model="formData.dueTime"
                type="datetime"
                placeholder="选择截止时间"
                format="yyyy-MM-dd HH:mm"
                value-format="yyyy-MM-dd HH:mm"
                :picker-options="stopTimeOptions"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </div>

      <!-- 分配信息 -->
      <div class="form-section">
        <div class="section-title">分配信息</div>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="执行人" prop="assigneeIdList" required>
              <el-select
                v-model="formData.assigneeIdList"
                placeholder="请选择执行人"
                style="width: 100%"
                filterable
                multiple
                :loading="executorLoading"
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
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="抄送人" prop="watcherIdList">
              <el-select
                v-model="formData.watcherIdList"
                placeholder="请选择抄送人"
                style="width: 100%"
                multiple
                filterable
                :loading="ccUsersLoading"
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
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
        提交工单
      </el-button>
    </div>
  </el-dialog>
</template>

<script>
import {
  listUser
} from "@/api/system/user";
import {autoUploadOSS} from "@/api/ossAli";
import {addTicket} from "@/api/ticketManage";
export default {
  name: 'CreateTicketDialog',
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 截止时间选择器配置
      stopTimeOptions: {
        disabledDate: (time) => {
          return time.getTime() < Date.now() - 8.64e7 // 不能选择今天之前的日期
        }
      },
      categoryOptions: [], // 分类选项
      priorityOptions: [], // 优先级选项
      visible: this.value,
      submitLoading: false,
      executorLoading: false,
      ccUsersLoading: false,

      // 表单数据
      formData: {
        category: '0',
        title: '',
        description: '',
        priority: '2',
        startTime: new Date(),
        dueTime: '',
        assigneeIdList: '',
        watcherIdList: []
      },

      // 文件列表
      fileList: [],

      // 执行人选项
      executorOptions: [],

      // 抄送人选项
      ccUserOptions: [],

      // 表单验证规则
      formRules: {
        category: [
          { required: true, message: '请选择工单分类', trigger: 'change' }
        ],
        title: [
          { required: true, message: '请输入工单标题', trigger: 'blur' },
          { min: 0, max: 100, message: '标题长度在100 个字符内', trigger: 'blur' }
        ],
        description: [
          { required: true, message: '请输入详细描述', trigger: 'blur' },
          { min: 0, max: 2000, message: '描述长度在2000 个字符内', trigger: 'blur' }
        ],
        priority: [
          { required: true, message: '请选择优先级', trigger: 'change' }
        ],
        dueTime: [
          { required: true, message: '请选择截止时间', trigger: 'change' }
        ],
        assigneeIdList: [
          { required: true, message: '请选择执行人', trigger: 'change' }
        ]
      },


    }
  },

  watch: {
    value(newVal) {
      this.visible = newVal
      if (newVal) {
        this.getDictData();
        this.resetForm()
        this.setDefaultTime()
      }
    },

    visible(newVal) {
      this.$emit('input', newVal)
    }
  },

  methods: {
    // 重置表单
    resetForm() {
      this.$nextTick(() => {
        if (this.$refs.ticketForm) {
          this.$refs.ticketForm.resetFields()
        }
        this.formData = {
          category: '0',
          title: '',
          description: '',
          priority: '2',
          startTime: new Date(),
          dueTime: '',
          assigneeIdList: '',
          watcherIdList: []
        }
        this.fileList = []
      })
    },

    // 设置默认时间
    setDefaultTime() {
      const now = new Date()
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)

      // 设置开始时间为当前时间
      this.formData.startTime = this.formatDateTime(now)

      // 根据优先级设置默认截止时间
      this.setDefaultStopTime()
    },

    // 根据优先级设置默认截止时间
    setDefaultStopTime() {
      const now = new Date()
      let dueTime = new Date()

      switch (this.formData.priority) {
        case 'urgent':
          dueTime = new Date(now.getTime() + 4 * 60 * 60 * 1000) // 4小时后
          break
        case 'high':
          dueTime = new Date(now.getTime() + 24 * 60 * 60 * 1000) // 1天后
          break
        case 'medium':
          dueTime = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) // 3天后
          break
        case 'low':
          dueTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) // 7天后
          break
        default:
          dueTime = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000) // 默认3天后
      }

      this.formData.dueTime = this.formatDateTime(dueTime)
    },

    // 格式化日期时间
    formatDateTime(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')

      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
    },

    // 处理分类变更
    handleCategoryChange(category) {
      // 根据分类自动推荐执行人
      // this.recommendExecutor(category)
    },

    // 根据分类推荐执行人
    recommendExecutor(category) {
      const recommendations = {
        tech: '3', // 李华 - 技术部
        product: '2', // 吉梦 - 产品部
        account: '4', // 王芳 - 运营部
        other: '5' // 赵强 - 技术部
      }

      if (recommendations[category]) {
        this.formData.assigneeIdList = recommendations[category]
      }
    },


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

    // 提交表单
    handleSubmit() {
      this.$refs.ticketForm.validate((valid) => {
        if (valid) {
          this.submitLoading = true

          // 构建提交数据
          const submitData = {
            ...this.formData,
            attachmentList: this.fileList
          }
          addTicket(submitData).then((res) => {
            this.submitLoading = false
            this.$message.success('工单创建成功！')
            this.handleClose()
            // 通知父组件刷新列表
            this.$emit('success', submitData)
          }).catch(err=>{
            this.submitLoading = false
            this.$message.warning('工单创建失败！')
          })
        } else {
          this.$message.error('请完善必填信息')
        }
      })
    },

    // 关闭弹框
    handleClose() {
      this.visible = false
      this.resetForm()
    },
    // 获取状态数据
    getDictData(){
      // 优先级
      this.getDicts('ticket_priority').then(res=>{
        this.priorityOptions = res.data || [];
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
.create-ticket-dialog {
  ::v-deep .el-dialog__body {
    padding: 20px 25px;
    max-height: 70vh;
    overflow-y: auto;
  }

  .ticket-form {
    .form-section {
      margin-bottom: 30px;

      &:last-child {
        margin-bottom: 0;
      }

      .section-title {
        font-size: 16px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 20px;
        padding-left: 10px;
        border-left: 4px solid #409eff;
      }
    }

    .el-form-item {
      margin-bottom: 20px;
    }

    .el-textarea {
      ::v-deep .el-textarea__inner {
        resize: vertical;
        min-height: 120px;
      }
    }

    .upload-demo {
      ::v-deep .el-upload__tip {
        color: #606266;
        font-size: 12px;
        margin-top: 8px;
      }
    }
  }

  .dialog-footer {
    text-align: right;
    padding-top: 20px;
    border-top: 1px solid #e4e7ed;

    .el-button {
      margin-left: 10px;
    }
  }
}

// Element UI 样式覆盖
::v-deep .el-select-dropdown__item {
  padding: 8px 20px;

  &:hover {
    background-color: #f5f7fa;
  }
}

::v-deep .el-upload-list {
  margin-top: 10px;
}

::v-deep .el-form-item__label {
  font-weight: 500;
  color: #606266;
}

::v-deep .el-form-item.is-required .el-form-item__label:before {
  content: '*';
  color: #f56c6c;
  margin-right: 4px;
}

// 优先级选择器样式
::v-deep .el-select-dropdown__item span {
  display: inline-block;
  width: 100%;
}

// 响应式设计
@media (max-width: 768px) {
  .create-ticket-dialog {
    ::v-deep .el-dialog {
      width: 95% !important;
      margin: 5vh auto !important;
    }

    ::v-deep .el-dialog__body {
      padding: 15px 20px;
    }
  }

  .ticket-form {
    .el-col {
      margin-bottom: 10px;
    }
  }
}
</style>
