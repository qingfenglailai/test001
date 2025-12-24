<template>
  <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
    :width="width"
  >
    <el-form
      ref="form"
      :model="formData"
      :rules="rules"
      class="formbox"
      v-loading="loading"
      label-position="top"
    >
       <!-- JSON输入框 -->
        <el-form-item label="配置信息" prop="customizeConfig">
            <el-input
                v-model.trim="formData.customizeConfig"
                type="textarea"
                :rows="12"
                placeholder="请输入JSON格式的配置信息"
                style="width: 100%;"
                />
            <el-button size="mini" type="primary" plain @click="copyExample">复制示例</el-button>
            <el-button size="mini" type="primary" plain @click="clearInput">清空</el-button>
            <el-button size="mini" type="primary" plain @click="formatDataHandle(formData.customizeConfig)">格式化</el-button>
        </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button type="default" size="mini" @click="handleClose">取消</el-button>
      <el-button type="primary" size="mini" :loading="sureLoading" :disabled="sureLoading" @click="handleSure">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
// 接口
import { customizeConfigSetApi } from "@/api/business/merchant";
export default {
  name: "ConfigCustomInfoDialog",
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "配置定制信息"
    },
    width: {
      type: String,
      default: "600px"
    },
    storeId: {
      type: String,
      default: ""
    },
    customizeConfigF:{
      type: [String, Object, Array], // 根据实际情况选择合适的数据类型
      default: () => {
        return "";
      }
    }
  },
  data() {
    return {
      loading:false,
      sureLoading: false,
      isFormatting: false,
      formData: {
        customizeConfig: ""
      },
      rules: {},
      exampleJson: `[{
        "sku": "demo（具体客户平台SKU）",
        "keys": ["name1（需要作为定制信息的字段）", "name2", "name3"]
        },
        {
        "sku": "demo2",
        "keys": ["name1", "name2", "name3"]
}]`,
    };
  },
  watch: {
    show: {
      handler(newVal) {
        if (newVal) {
          this.initializeConfig();
        }
      },
      immediate: true
    },

//     'formData.customizeConfig': {
//       handler(newVal) {
//         if (!this.isFormatting) {
//           if (newVal && newVal.trim()) {
//             this.formatJson();
//           }
//         }
//       },
//       deep: true
//     }
  },
  methods: {
    // 回显表单
    initializeConfig(){
      if (this.customizeConfigF) {
        if (typeof this.customizeConfigF === 'string') {
          this.formData.customizeConfig = this.customizeConfigF;
          this.formatJson(this.formData.customizeConfig);
        }else {
          try {
            this.formData.customizeConfig = JSON.stringify(this.customizeConfigF, null, 2);
            this.formatJson(this.formData.customizeConfig);
          } catch (e) {
            this.formData.customizeConfig = "";
          }
        }
      }
    },
    // 确认
    handleSure() {
        const inputData = this.formData.customizeConfig.trim();
        // if (!inputData) {
        //     this.$message.warning('请输入配置信息');
        //     return;
        // };
        // 校验JSON格式
         if(inputData && !this.isValidJSONObject(inputData)){
           return this.$message.error('JSON数据格式错误,请检查');
         };

        const params ={
            id:this.storeId,
            customizeConfig:inputData
        };
        this.sureLoading= true;
        customizeConfigSetApi(params).then(res=>{
            this.$message.success('定制配置信息提交成功');
            this.$emit('config-updated', {
                storeId: this.storeId,
                customizeConfig: inputData
            });
        }).finally(() => {
            this.sureLoading = false;
            this.handleClose();
        });
        this.$emit("sure");
    },
    handleClose() {
      this.$emit("update:show", false);
      this.formData.customizeConfig = "";
    },
    // 复制示例
    copyExample(){
        // 格式化JSON显示
        this.formatJson(this.exampleJson);
    },
    // 格式化JSon
    formatJson(data){
        // 如果数据为空，直接设置为空字符串并返回
        if (!data || !data.trim()) {
            this.formData.customizeConfig = "";
            return;
        };
        try {
            this.isFormatting = true;
            const parsed = JSON.parse(data.trim());
            if (parsed !== null && typeof parsed === 'object') {
              this.formData.customizeConfig = JSON.stringify(parsed, null, 2);
            }else {
              throw new Error('JSON数据格式错误,请检查');
            }
          
        } catch (error) {
            this.formData.customizeConfig = data;
            this.$message.error('JSON数据格式错误,请检查');
        }finally {
            this.isFormatting = false;
        };
    },
    // 验证是否为JSon格式
    isValidJSONObject(str) {
        try {
            const result = JSON.parse(str);
            return result !== null && typeof result === 'object';
        } catch (e) {
            return false;
        }
    },
    // 清空
    clearInput(){
        this.formData.customizeConfig = '';
    },
    // 格式化
    formatDataHandle(data){
      // if(!data){
      //   return this.$message.warning('请输入配置信息');
      // }
      this.formatJson(data);
    },
  }
};
</script>

<style scoped lang="scss">
.formbox {
//   width: 90%;
}
::v-deep .el-dialog__body{
    padding: 20px 20px 0 20px;
}

</style>