<template>
  <el-dialog
    title="更换收货地址"
    :visible.sync="dialogVisible"
    width="600px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="address-select-dialog"
  >
    <div class="dialog-content">
      <!-- 提示信息 -->
      <div class="tip-section">
        <span class="tip-text pointer" @click="handleSyncAddr">同步收货地址?</span>
        <el-tooltip class="item" effect="dark" content="为1688买家中心的收货地址">
          <i class="el-icon-warning-outline tip-icon"></i>
        </el-tooltip>
      </div>

       <!-- 地址选择列表 -->
       <div class="address-list">
         <el-scrollbar class="address-list-scroll">
         <el-radio-group v-model="selectedAddress" class="address-radio-group">
           <div
             v-for="(address, index) in addressList"
             :key="index"
             class="address-item"
             @mouseenter="handleAddressHover(address, true)"
             @mouseleave="handleAddressHover(address, false)"
           >
             <el-radio :label="address.addressId" class="address-radio">
               <div class="address-content">
                 <div class="address-info">
                   <span class="address-fullName">({{ address.fullName }})</span>
                   <span class="address-text">{{ address.mobilePhone }}</span>
                   <span class="address-text">{{ address.addressCodeText }}</span>
                   <span v-if="address.townName" class="address-text">{{ address.townName }}</span>
                   <span class="address-text">{{ address.address }}</span>
                 </div>
                 <div
                   class="address-actions"
                   v-if="address.isDefault === 1"
                 >
                   <el-checkbox
                     v-model="address.isDefault"
                     class="default-checkbox"
                     :true-label="1"
                     :false-label="0"
                     disabled
                     @change="handleDefaultChange(address)"
                   >
                     默认
                   </el-checkbox>
                 </div>
               </div>
             </el-radio>
           </div>
         </el-radio-group>
         </el-scrollbar>
       </div>
    </div>

    <!-- 底部按钮 -->
    <div slot="footer" class="dialog-footer">
      <el-button @click="handleCancel" size="medium">取消</el-button>
      <el-button type="primary" @click="handleConfirm" size="medium">确认</el-button>
    </div>
  </el-dialog>
</template>

<script>
import {listAddr} from '@/api/placeOrdApi/index.js';
export default {
  name: 'AddressSelectDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    currentAddress: {
      type: String,
      default: ''
    },
    dataList: {
      type: Array,
      default: () => []
    },
    account1688:{
      type:  String,
      default: ''
    },
    // 默认勾选ID
    addressId:{
      type: String,
      default: ''
    },
  },
  data() {
    return {
      dialogVisible: false,
      selectedAddress: '',
       // 地址列表数据
       addressList: []
    }
  },
  watch: {
    visible: {
      handler(val) {
        this.dialogVisible = val;
        if (val) {
          this.initDialog();
        }
      },
      immediate: true
    },
    dialogVisible(val) {
      this.$emit('update:visible', val);
    }
  },
  methods: {
    /**
     * 初始化弹框
     */
    initDialog() {
      this.addressList = this.dataList;
      // 设置默认选中的地址
      if (this.addressList.length > 0) {
        if(this.addressId){
          this.selectedAddress = this.addressId;
          return
        }
        const arrNew =  this.addressList.filter(item=>{
          return item.isDefault === 1
        });
        if(arrNew.length > 0){
          this.selectedAddress = arrNew[0].addressId;
        }else{
          this.selectedAddress = this.addressList[0].addressId;
        }
      }

      // 确保默认地址的勾选框显示
      this.addressList.forEach(address => {
        if (address.isDefault) {
          this.$set(address, 'showDefaultCheckbox', true);
        }
      });
    },

    /**
     * 取消操作
     */
    handleCancel() {
      this.dialogVisible = false;
      this.$emit('cancel');
    },

    /**
     * 处理地址鼠标悬停事件
     * @param {Object} address - 地址对象
     * @param {Boolean} isEnter - 是否为鼠标进入
     */
    handleAddressHover(address, isEnter) {
      // 如果不是默认地址，则根据鼠标状态显示/隐藏默认勾选框
      if (!address.isDefault) {
        this.$set(address, 'showDefaultCheckbox', isEnter);
      }
    },

    /**
     * 处理默认地址切换
     * @param {Object} currentAddress - 当前操作的地址对象
     */
    handleDefaultChange(currentAddress) {
      if (currentAddress.isDefault) {
        // 如果当前地址被设为默认，则取消其他地址的默认状态
        this.addressList.forEach(address => {
          if (address.addressId !== currentAddress.addressId) {
            this.$set(address, 'isDefault', false);
          }
        });
        // 设为默认后，保持勾选框一直显示
        this.$set(currentAddress, 'showDefaultCheckbox', true);
      } else {
        // 如果取消默认，隐藏勾选框（除非鼠标悬停）
        this.$set(currentAddress, 'showDefaultCheckbox', false);
      }
    },

    /**
     * 确认选择地址
     */
    handleConfirm() {
      const selectedAddressInfo = this.addressList.find(
        item => item.addressId === this.selectedAddress
      );

      if (selectedAddressInfo) {
        this.$emit('confirm', selectedAddressInfo);
        this.dialogVisible = false;
      } else {
        this.$message.warning('请选择一个地址');
      }
    },

    // 同步收获地址
    handleSyncAddr(){
      if(!this.account1688){
        this.$message.warning('请先选择1688账号');
        return;
      }
      this.$confirm('是否同步1688账号的收货地址？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        listAddr({account:this.account1688}).then(res=>{
          this.$message.success('同步成功');
          if(res.data && res.data.length > 0){
            res.data.forEach(item=>{
              if(!item.phone){
                item.phone = item.mobilePhone;
              }
              item.addressBase = item.address;
            })
          }
          this.addressList = res.data;
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消同步'
        });

      })
    },

  }
};
</script>

<style scoped lang="scss">
.address-select-dialog {
  ::v-deep .el-dialog {
    border-radius: 8px;

    .el-dialog__header {
      padding: 20px 20px 10px;
      border-bottom: 1px solid #f0f0f0;

      .el-dialog__title {
        font-size: 16px;
        font-weight: 500;
        color: #303133;
      }

      .el-dialog__close {
        font-size: 18px;
        color: #909399;

        &:hover {
          color: #409eff;
        }
      }
    }

    .el-dialog__body {
      padding: 20px;
    }

    .el-dialog__footer {
      padding: 10px 20px 20px;
      text-align: right;
      border-top: 1px solid #f0f0f0;
    }
  }
}

.dialog-content {
  .tip-section {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    padding: 12px 16px;
    background: #e6f7ff;
    border: 1px solid #91d5ff;
    border-radius: 6px;

    .tip-text {
      font-size: 14px;
      color: #1890ff;
      font-weight: 500;
    }

    .tip-icon {
      margin-left: 8px;
      color: #faad14;
      font-size: 16px;
      cursor: pointer;
    }
  }

  .address-list {
    height: 60vh;
    overflow: hidden;
    box-sizing: border-box;
    .address-list-scroll{
      height: 100%;
      width: 100%;
      overflow-x: hidden;
      ::v-deep .el-scrollbar__wrap{
        overflow-x: hidden !important;
      }
    }
    .address-radio-group {
      width: 100%;

      .address-item {
        margin-bottom: 16px;

        &:last-child {
          margin-bottom: 0;
        }

        .address-radio {
          width: 100%;
          margin-right: 0;
          display: flex;
          align-items: center;
          ::v-deep .el-radio__input {
            margin-top: 2px;
          }

          ::v-deep .el-radio__label {
            width: calc(100% - 16px);
            padding-left: 10px;
          }

          .address-content {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            width: 100%;
            padding: 12px 16px;
            border: 1px solid #e8e8e8;
            border-radius: 6px;
            background: #fafafa;
            transition: all 0.3s;

            &:hover {
              border-color: #409eff;
              background: #f0f9ff;
            }

            .address-info {
              flex: 1;

              .address-fullName {
                color: #666;
                font-size: 14px;
                margin-right: 8px;
              }

              .address-text {
                color: #303133;
                font-size: 14px;
                line-height: 1.5;
                word-break: break-all;
                white-space: wrap;
              }
            }

            .address-actions {
              margin-left: 16px;

              .default-checkbox {
                ::v-deep .el-checkbox__label {
                  font-size: 12px;
                  color: #666;
                }
              }
            }
          }

          // 选中状态样式
          &.is-checked {
            .address-content {
              border-color: #409eff;
              background: #f0f9ff;
            }
          }
        }
      }
    }
  }
}

.dialog-footer {
  .el-button {
    padding: 8px 20px;

    &:first-child {
      margin-right: 12px;
    }
  }
}
</style>
