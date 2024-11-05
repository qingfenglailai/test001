<template>
  <div class="upload-file">
    <el-upload v-show="!disabled"
               ref="upload"
               :action="uploadFileUrl"
               :before-upload="handleBeforeUpload"
               :file-list="fileList"
               :limit="limit"
               :accept="accept || '*'"
               :on-error="handleUploadError"
               :on-exceed="handleExceed"
               :on-success="handleUploadSuccess"
               :show-file-list="false"
               :headers="headers"
               :data="uploadData"
               class="upload-file-uploader">
      <!-- 上传按钮 -->
      <el-button size="mini"
                 type="primary">选取文件</el-button>
      <!-- 上传提示 -->
      <div v-if="showTip"
           slot="tip"
           class="el-upload__tip">
        请上传
        <template v-if="fileSize">
          大小不超过 <b style="color: #f56c6c">{{ fileSize }}MB</b>
        </template>
        <template v-if="fileType">
          格式为 <b style="color: #f56c6c">{{ fileType.join("/") }}</b>
        </template>
        的文件
      </div>
    </el-upload>
    <div v-for="(file, index) in fileList"
         :key="index"
         style="display: flex; justify-content: space-between; margin-right: 80px">
      <div>
        <el-link :href="`${file.url}`+'?'+`${Date.parse(new Date())}`"
                 :underline="false"
                 target="_blank">
          <span class="el-icon-tickets"> {{ file.name }}</span>
        </el-link>
      </div>
      <div class="ele-upload-list__item-content-action"
           v-show="!disabled" style="min-width: 50px;">
        <el-link :underline="false"
                 type="danger"
                 @click="handleDelete(index)">删除</el-link>
      </div>
    </div>

    <!-- 文件列表 -->
    <!--  <transition-group class="upload-file-list el-upload-list el-upload-list--text" name="el-fade-in-linear" tag="ul">
      <li v-for="(file, index) in fileList" :key="file.uid" class="el-upload-list__item ele-upload-list__item-content">
        <el-link :href="`${baseUrl}${file.url}`" :underline="false" target="_blank">
          <span class="el-icon-document"> {{ getFileName(file.name) }} </span>
        </el-link>

        <div class="ele-upload-list__item-content-action">
          <el-link :underline="false" type="danger" @click="handleDelete(index)">删除</el-link>
        </div>
      </li>
    </transition-group> -->
  </div>
</template>

<script>
import { getToken } from '@/utils/auth'
export default {
  name: 'FileUpload',
  props: {
    uploadData: {
      type: Object,
      default() {
        return {}
      }
    },
    // uploadUrl: {
    //   type: String,
    //   default: "",
    // },

    valueObj: [String, Object, Array],
    // 值
    value: [String, Object, Array],
    // 数量限制
    limit: {
      type: Number,
      default: 5
    },
    // 大小限制(MB)
    fileSize: {
      type: Number,
      default: 5
    },
    // 文件类型, 例如['png', 'jpg', 'jpeg']
    fileType: {
      type: Array,
      // default: () => ['doc', 'xls', 'ppt', 'txt', 'pdf']
      default: null
    },
    accept: {
      type: String,
      default: '*'
    },
    // 是否显示提示
    isShowTip: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      baseUrl: process.env.VUE_APP_BASE_API,
      uploadFileUrl:
        (this.uploadData && this.uploadData.url) ||
        process.env.VUE_APP_BASE_API + '/event/file/pdf/upload', // 上传的图片服务器地址
      headers: {
        Authorization: 'Bearer ' + getToken()
      },
      fileList: []
    }
  },
  computed: {
    // 是否显示提示
    showTip() {
      return this.isShowTip && (this.fileType || this.fileSize)
    }
  },
  watch: {
    value: {
      handler(val) {
        if (val) {
          let temp = 1
          // 首先将值转为数组
          const list = Array.isArray(val) ? [...val] : this.value.split(',');
          // 然后将数组转为对象数组
          this.fileList = list.map((item) => {
            if (typeof item === 'string') {
              item = { name: item, url: item }
            } else if (typeof item === 'object') {
              //如果有自定义上传成功返回键值  使用自定义键值
              if(this.uploadData.lableName && this.uploadData.urlKey){
                item = { name: eval('item.' + this.uploadData.lableName), url: eval('item.' + this.uploadData.urlKey)}
              }else {
                item = { name: item.name || item.fileName, url: ((item.url || item.filePathName))}
              }
            }
            // item.name = ''
            item.uid = item.uid || new Date().getTime() + temp++
            return item
          })
        } else {
          this.fileList = []
          return []
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    // 上传前校检格式和大小
    handleBeforeUpload(file) {
      // 校检文件类型
      if (this.fileType) {
        let fileExtension = ''
        if (file.name.lastIndexOf('.') > -1) {
          fileExtension = file.name.slice(file.name.lastIndexOf('.') + 1)
        }
        // const isTypeOk = this.fileType.some((type) => {
        //   if (file.type.indexOf(type) > -1) return true
        //   if (fileExtension && fileExtension.indexOf(type) > -1) return true
        //   return false
        // })
        const isTypeOk = this.fileType.includes(fileExtension);
        if (!isTypeOk) {
          this.$message.error(
            `文件格式不正确, 请上传${this.fileType.join('/')}格式文件!`
          )
          return false
        }
      }
      return
      // 校检文件大小
      if (this.fileSize) {
        const isLt = file.size / 1024 / 1024 < this.fileSize
        if (!isLt) {
          this.$message.error(`上传文件大小不能超过 ${this.fileSize} MB!`)
          return false
        }
      }
      return true
    },
    // 文件个数超出
    handleExceed() {
      this.$message.error(`上传文件数量不能超过 ${this.limit} 个!`)
    },
    // 上传失败
    handleUploadError(err) {
      this.$message.error('上传失败, 请重试', err)
    },
    // 上传成功回调
    handleUploadSuccess(res, file) {
      if (res.code == 200) {
        this.$message.success(res.msg);
        if(this.uploadData.lableName && this.uploadData.urlKey){
          this.fileList.push({
           name: eval('res.data.' + this.uploadData.lableName) || file.name,
           url: eval('res.data.' + this.uploadData.urlKey) || res.data
          })
        }else {
          this.fileList.push({
            name: res.data.fileName || file.name,
            url: res.data.filePathName || res.data
          })
        }
        this.$emit('input', this.listToString(this.fileList), this.valueObj)
      } else if (res.code == 500||3006) {
        this.$message.error(res.msg)
      }
    },
    // 删除文件
    handleDelete(index) {
      this.fileList.splice(index, 1)
      this.$emit('input', this.listToString(this.fileList), this.valueObj)
    },
    // 获取文件名称
    getFileName(name) {
      if (name.lastIndexOf('/') > -1) {
        return name.slice(name.lastIndexOf('/') + 1).toLowerCase()
      } else {
        return ''
      }
    },
    // 对象转成指定字符串分隔
    listToString(list) {
      const arr = [];
      (list || []).forEach((obj) => {
        arr.push({
          name: obj.name,
          url: obj.url
        })
      })
      return arr
    }
    // listToString(list, separator) {
    //   let strs = "";
    //   separator = separator || ",";
    //   for (const i in list) {
    //     strs += list[i].url + separator;
    //   }
    //   return strs!== "" ? strs.substr(0, strs.length - 1) : "";
    // },
  }
}
</script>

<style scoped lang="scss">
.upload-file-uploader {
  margin-bottom: 5px;
}
.upload-file-list .el-upload-list__item {
  border: 1px solid #e4e7ed;
  line-height: 2;
  margin-bottom: 10px;
  position: relative;
}
.upload-file-list .ele-upload-list__item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: inherit;
}
.ele-upload-list__item-content-action .el-link {
  margin-right: 10px;
}
</style>
