<template>
  <div>
    <el-upload
      :disabled="disabled"
      :limit="limit"
      :multiple="multiple"
      :on-exceed="onExceed"
      :action="actionUrl"
      :file-list="fileList"
      :on-preview="handleUploadPictureCardPreview"
      list-type="picture-card"
      :http-request="handleUpload"
      :on-remove="handleUploadRemove"
    >
      <i class="el-icon-plus"></i>
    </el-upload>
    <el-dialog :append-to-body="true" :visible.sync="dialogVisible">
      <img width="100%" :src="dialogImageUrl" alt="" />
    </el-dialog>
  </div>
</template>
<script>
import { getPolicy } from "@/api/system/image.js";
import axios from "axios";
import { Message } from "element-ui";

export default {
  name: "ImageUploadOSS",
  mounted() {
    this.initFileList(this.value);
  },
  watch: {
    value(val) {
      this.initFileList(val);
    }
  },
  props: {
    limit: {
      type: Number,
      default: 1
    },
    value: {},
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dialogImageUrl: "",
      dialogVisible: false,
      uploadData: {},
      policy: {},
      fileList: [],
      uploadFile: null,
      actionUrl: ""
    };
  },
  computed: {
    multiple() {
      return this.limit > 1;
    }
  },
  methods: {
    initFileList(val) {
      var self = this;
      if (val) {
        if (this.limit > 1) {
          if (!Array.isArray(val)) {
            var Fn = Function;
            val = new Fn("return (" + val + ")")();
          }
          self.fileList = [];
          val.forEach(url => {
            self.fileList.push({
              uid: url,
              url: url
            });
          });
        } else {
          self.fileList = [];
          self.fileList.push({
            uid: val,
            url: val
          });

        }
      }
    },
    random_string(len) {
      len = len || 32;
      var chars = "ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678";
      var maxPos = chars.length;
      var pwd = "";
      for (let i = 0; i < len; i++) {
        pwd += chars.charAt(Math.floor(Math.random() * maxPos));
      }
      return pwd;
    },
    onExceed() {
      Message({
        message: "最多上传" + this.limit + "张图片",
        type: "error",
        duration: 4 * 1000
      });
    },
    async handleUpload(file) {
      const data = await getPolicy();
      data.data.key = data.data.dir + this.random_string(16) + ".jpg";
      data.data.file = file.file;
      const url = data.data.host + "/" + data.data.key;
      const param = new FormData();
      for (var k in data.data) {
        param.append(k, data.data[k]);
      }
      await axios.post(data.data.host, param).then(() => {
        this.fileList.push({
          uid: url,
          url: url
        });
        this.refUpload();
      });
    },
    handleUploadRemove(file, fileList) {
      this.fileList = fileList;
      this.refUpload(fileList);
    },
    handleUploadPictureCardPreview(file) {
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    refUpload() {
      let images = null;
      if (this.limit === 1) {
        for (let i = 0; i < this.fileList.length; i++) {
          images = this.fileList[i].url;
        }
      } else {
        images = [];
        for (let i = 0; i < this.fileList.length; i++) {
          images.push(this.fileList[i].url);
        }
        images = JSON.stringify(images);
      }
      this.$emit("input", images);
    }
  }
};
</script>

<style scoped></style>
