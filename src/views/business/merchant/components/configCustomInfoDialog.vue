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
      <div class="config-list">
        <div 
          v-for="(item, index) in formData.configList" 
          :key="index" 
          class="config-item"
        >
          <div class="config-row">
            <div class="form-group">
              <label class="form-label">SKU</label>
              <el-input 
                v-model="item.sku" 
                placeholder="SKU"
                clearable
                size="small"
                class="sku-input"
              />
            </div>
            
            <div class="form-group flex-1">
              <label class="form-label">定制信息</label>
              <el-input 
                v-model="item.currentInput" 
                placeholder="定制信息"
                size="small"
                @keyup.enter.native="addKey(index)"
                class="custom-input"
              />
            </div>
            
            <el-button 
              v-if="formData.configList.length > 1"
              type="text" 
              icon="el-icon-close"
              class="delete-btn"
              @click="removeConfig(index)"
            />
          </div>
          
          <!-- 标签展示区域 -->
          <div v-if="item.keys.length > 0" class="tags-container">
            <el-tag
              v-for="(key, keyIndex) in item.keys"
              :key="keyIndex"
              closable
              size="small"
              @close="removeKey(index, keyIndex)"
              class="key-tag"
            >
              {{ key }}
            </el-tag>
          </div>
        </div>
      </div>
      
      <el-button 
        type="primary" 
        size="small" 
        plain
        @click="addConfig"
        class="add-btn"
      >
        添加
      </el-button>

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
        configList: [
          {
            sku: '',
            keys: [],
            currentInput: '' // 当前输入框的值
          }
        ],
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
    initializeConfig() {
      if (this.customizeConfigF) {
        try {
          let configData = this.customizeConfigF;
          
          // 如果是字符串，先解析
          if (typeof configData === 'string') {
            configData = JSON.parse(configData);
          }
          
          // 如果有数据，转换为表单格式
          if (Array.isArray(configData) && configData.length > 0) {
            this.formData.configList = configData.map(item => ({
              sku: item.sku || '',
              keys: Array.isArray(item.keys) ? [...item.keys] : [],
              currentInput: ''
            }));
          } else {
            // 没有数据，初始化为空
            this.resetConfigList();
          }
        } catch (e) {
          console.error('配置数据解析失败:', e);
          this.resetConfigList();
        }
      } else {
        this.resetConfigList();
      }
    },
    // 重置配置列表
    resetConfigList() {
      this.formData.configList = [
        {
          sku: '',
          keys: [],
          currentInput: ''
        }
      ];
    },

    // 添加key（按回车时触发）
    addKey(index) {
      const item = this.formData.configList[index];
      const input = item.currentInput.trim();
      
      if (input) {
        // 检查是否已存在
        if (!item.keys.includes(input)) {
          item.keys.push(input);
          item.currentInput = ''; // 清空输入框
        } else {
          this.$message.warning('该定制信息已存在');
        }
      }
    },

    // 删除key标签
    removeKey(configIndex, keyIndex) {
      this.formData.configList[configIndex].keys.splice(keyIndex, 1);
    },

    // 添加配置行
    addConfig() {
      this.formData.configList.push({
        sku: '',
        keys: [],
        currentInput: ''
      });
    },

     // 删除配置行
     removeConfig(index) {
      if (this.formData.configList.length > 1) {
        this.formData.configList.splice(index, 1);
      }
    },

     // 确认
     handleSure() {
      // 验证数据
      const validConfigs = this.formData.configList.filter(item => {
        return item.sku.trim() !== '';
      });
      
      if (validConfigs.length === 0) {
        this.$message.warning('请至少填写一个SKU配置');
        return;
      }
      
      // 检查是否有SKU但没有keys的情况
      const hasEmptyKeys = validConfigs.some(item => item.keys.length === 0);
      if (hasEmptyKeys) {
        this.$confirm('存在没有填写定制信息的SKU，是否继续？', '提示', {
          confirmButtonText: '继续',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.submitConfig(validConfigs);
        }).catch(() => {});
      } else {
        this.submitConfig(validConfigs);
      }
    },

     // 提交配置
     submitConfig(validConfigs) {
      // 转换为接口需要的格式
      const configData = validConfigs.map(item => ({
        sku: item.sku.trim(),
        keys: item.keys
      }));
      
      const jsonString = JSON.stringify(configData);
      
      const params = {
        id: this.storeId,
        customizeConfig: jsonString
      };
      
      this.sureLoading = true;
      console.log(params,'hhhhhhhaholou');
      
      customizeConfigSetApi(params)
        .then(res => {
          this.$message.success('定制配置信息提交成功');
          this.$emit('config-updated', {
            storeId: this.storeId,
            customizeConfig: jsonString
          });
          this.handleClose();
        })
        .catch(err => {
          console.error('提交失败:', err);
        })
        .finally(() => {
          this.sureLoading = false;
        });
    },

    // 关闭弹窗
    handleClose() {
      this.$emit("update:show", false);
      this.resetConfigList();
    },

    // 添加key（按回车时触发）- 支持逗号分隔批量添加
    // addKey(index) {
    //   const item = this.formData.configList[index];
    //   const input = item.currentInput.trim();
      
    //   if (input) {
    //     // 按逗号分割，支持中文逗号和英文逗号
    //     const keys = input.split(/[,，]/).map(k => k.trim()).filter(k => k !== '');
        
    //     let addedCount = 0;
    //     let duplicateCount = 0;
        
    //     keys.forEach(key => {
    //       // 检查是否已存在
    //       if (!item.keys.includes(key)) {
    //         item.keys.push(key);
    //         addedCount++;
    //       } else {
    //         duplicateCount++;
    //       }
    //     });
        
    //     // 清空输入框
    //     item.currentInput = '';
        
    //     // 提示信息
    //     if (addedCount > 0 && duplicateCount > 0) {
    //       this.$message.success(`成功添加 ${addedCount} 个标签，${duplicateCount} 个重复已忽略`);
    //     } else if (duplicateCount > 0) {
    //       this.$message.warning('所有标签都已存在');
    //     } else if (addedCount > 0) {
    //       this.$message.success(`成功添加 ${addedCount} 个标签`);
    //     }
    //   }
    // },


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

.config-list {
  max-height: 500px;
  overflow-y: auto;
}

.config-item {
  margin-bottom: 20px;
  padding: 16px;
  background-color: #F5F7FA;
  border-radius: 4px;
  
  &:last-child {
    margin-bottom: 12px;
  }
}

.config-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.form-group {
  display: flex;
  flex-direction: column;
  
  &.flex-1 {
    flex: 1;
  }
}

.form-label {
  margin-bottom: 6px;
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}

.sku-input {
  width: 150px;
}

.custom-input {
  flex: 1;
}

.delete-btn {
  margin-top: 24px;
  padding: 4px;
  color: #F56C6C;
  font-size: 16px;
  
  &:hover {
    color: #F56C6C;
  }
}

.tags-container {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #DCDFE6;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.key-tag {
  margin: 0;
}

.add-btn {
  width: 100%;
  margin-top: 12px;
}

::v-deep .el-dialog__body {
  padding: 20px 20px 0 20px;
}

::v-deep .el-tag__close {
  color: #909399;
  
  &:hover {
    background-color: #F56C6C;
    color: #fff;
  }
}

</style>