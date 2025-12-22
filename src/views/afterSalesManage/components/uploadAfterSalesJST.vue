<!-- 售后导入按钮 -->
<template>
  <div>
    <el-dialog
      title="售后导入"
      :visible="show"
      append-to-body
      :before-close="close"
      width="800px"
    >
      <div class="tips" style="color: #F56C6C;">
        注意：可按照聚水潭售后导出模板直接导入，模板中只要包含内部单号列即可
      </div>
      <el-form
        ref="form"
        :model="formData"
        :rules="rules"
        label-width="86px"
        class="form"
      >
        <el-row :gutter="12">
          <el-col :span="12">
            <el-form-item label="售后类型" prop="type">
              <el-select
                v-model="formData.type" class="width100"
                placeholder="请选择售后类型" @change="handleTypeChange"
                clearable size="small" filterable>
                <el-option
                  v-for="item in typeOptions"
                  :key="item.dictValue"
                  :label="item.dictLabel"
                  :value="item.dictValue"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="售后原因" prop="reason">
              <el-select
                v-model="formData.reason"
                style="width: 90%;"
                placeholder="请选择售后原因"
                clearable size="small" filterable>
                <el-option
                  v-for="(item, index) in reasonOptions"
                  :key="index"
                  :label="item.reason"
                  :value="item.reason"
                />
              </el-select>
              <i
                style=" cursor: pointer; padding-left: 6px"
                class="el-icon-setting"
                @click="afterSalesReaSetting"
              ></i>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任部门" prop="deptTo">
              <el-select
                v-model="formData.deptTo" class="width100"
                placeholder="请选择责任部门"
                clearable size="small" filterable multiple>
                <el-option
                  v-for="item in deptToOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.label"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <!--Refund 退款类型-->
          <el-col :span="24" v-if="formData.type === 'Refund'">
            <el-form-item label="退款类型:" prop="refundType">
              <el-radio-group v-model="formData.refundType">
                <el-radio v-for="(item, index) in afterRefundTypeList" :key="index"
                          style="margin-bottom: 5px;"
                          :label="item.dictValue">{{ item.dictLabel }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- Refund 退库存类型 -->
          <el-col :span="24" v-if="formData.type === 'Refund'">
            <el-form-item label="退库存:" prop="deductInventory">
              <el-radio-group v-model="formData.deductInventory">
                <el-radio v-for="(item, index) in afterSaleInvenList" :key="index"
                          style="margin-bottom: 5px;"
                          :label="item.dictValue">{{ item.dictLabel }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <!--Redelivery 额外费用-->
          <el-col :span="24" v-if="formData.type === 'Redelivery'">
            <el-form-item label="额外费用:" prop="redeliveryFeeName">
              <el-select 
                v-model="formData.redeliveryFeeName" 
                placeholder="请选择" 
                size="small"
                style="width: 90px;">
                <el-option
                  v-for="item in afterRedeliveryList"
                  :key="item.dictValue"
                  :label="item.dictLabel"
                  :value="item.dictValue">
                </el-option>
              </el-select>
              <el-input
                v-model="formData.redeliveryFee"
                size="small"
                placeholder="请输入额外费用"
                style="width: 194px;margin: 0 6px;vertical-align: baseline;">
                <template slot="append">USD</template>
              </el-input>
            </el-form-item>
          </el-col>
          <!-- Resend 补发类型 -->
          <el-col :span="24" v-if="formData.type === 'Resend'">
            <el-form-item label="补发类型:" prop="resendType">
              <el-radio-group v-model="formData.resendType" @input="formData.resendFeeType = ''">
                <el-radio v-for="(item, index) in afterReissueTypeList" :key="index"
                          style="margin-bottom: 5px;"
                          :label="item.dictValue">{{ item.dictLabel }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- Resend 补发类型 客户自购产品免费补发-->
          <el-col :span="24"  v-if="formData.type === 'Resend' && formData.resendType == '3'">
            <el-form-item label="退产品费:" prop="resendFeeType">
              <el-radio-group v-model="formData.resendFeeType">
                <el-radio v-for="(item, index) in afterSaleResendProFeeList" :key="index"
                          style="margin-bottom: 5px;"
                          :label="item.dictValue">{{ item.dictLabel }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!-- Resend 补发类型 部分补发 -->
          <el-col :span="24" v-if="formData.type === 'Resend' && formData.resendType == '4'">
            <el-form-item label="补发费用:" prop="resendFeeType">
              <el-radio-group v-model="formData.resendFeeType" @input="formData.resendFee = 0">
                <el-radio v-for="(item, index) in afterReissueFeeTypeList" :key="index"
                          style="margin-bottom: 5px;"
                          :label="item.dictValue">{{ item.dictLabel }}</el-radio>
              </el-radio-group>
              <el-input v-if="formData.resendFeeType == '4'"
                        v-model="formData.resendFee" @blur="handleResendFeeType(formData.resendFee)"
                        size="small" style="float: right;width: 200px;"
                        placeholder="请输入补发费用">
                <template slot="append">USD</template>
              </el-input>
            </el-form-item>
          </el-col>
          <!-- return 退产品费选项，默认不退产品费 -->
          <el-col :span="12" v-if="formData.type === 'Return'">
            <el-form-item label="退产品费:" prop="returnType">
              <el-radio-group v-model="formData.returnType">
                <el-radio v-for="(item, index) in afterSaleReturnProFeeList" :key="index"
                          style="margin-bottom: 5px;"
                          :label="item.dictValue">{{ item.dictLabel }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="售后备注">
              <el-input
                type="textarea" class="width100"
                v-model="formData.note"
                :rows="3"
                placeholder="请输入售后备注"
              >
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="上传文件" prop="title">
              <el-upload
                ref="upload"
                action=""
                :file-list="fileList"
                :auto-upload="true"
                :http-request="upload"
                :before-upload="handleBeforeUpload"
                :on-error="handleUploadError"
                accept="application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              >
                <el-button
                  slot="trigger"
                  :loading="loading"
                  size="small"
                  type="primary"
                >选取文件</el-button
                >
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template v-if="resultInfo">
        <div class="section">
          <div class="section-title">
            上传结果（成功导入：<span class="success-text">{{
              resultInfo.successNum || 0
            }}</span
          >条，失败导入：<span class="error-text">{{
              resultInfo.failedNum || 0
            }}</span
          >条）
          </div>
          <div class="section-content" v-if="resultInfo.failedDetails.length > 0">
            <div
              class="fail-info"
              v-for="(item, i) in resultInfo.failedDetails || []"
              :key="i"
            >
              {{ i + 1 + "、" + item }}
            </div>
          </div>
        </div>
      </template>
    </el-dialog>
    <!-- 售后原因设置弹窗 -->
    <el-dialog
      :visible.sync="afterSalesReaVisible"
      width="30%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">售后原因设置</span>
      </template>
      <div>
        <el-input
          type="textarea"
          placeholder="请输入售后原因"
          :rows="4"
          v-model="afterSalesReaReasons"
        ></el-input>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="afterSalesReaVisible = false" size="small"
        >取 消</el-button
        >
        <el-button type="primary" @click="updateReason" size="small"
        >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 导入重复弹框-->
    <el-dialog
      :title="repeatObj.title"
      :visible.sync="repeatObj.isShow"
      :width="repeatObj.width"
      :before-close="handleCloseRepeat">
      <div class="fail-info">{{ repeatObj.info }}
        <el-button type="text" size="small" @click="handleCopeInfo(repeatObj.rptData)">复制</el-button>
      </div>
      <span slot="footer" class="dialog-footer2">
        <el-button type="primary"
                   :loading="loadingInit"
                   size="small" @click="handleRepeatSub(1, repeatObj.modelType)">过滤重复后导入</el-button>
        <el-button type="primary" size="small"
                   :loading="loadingInit"
                   @click="handleRepeatSub(2, repeatObj.modelType)">直接导入</el-button>
        <el-button size="small" @click="handleCloseRepeat">关 闭</el-button>
      </span>
    </el-dialog>
  </div>


</template>
<script>
import {
  afterSalesReasonConApi,
  downloadExcelApi,
  getDeptToList,
  importAfterSaleFromJushuitan,
  listAfterSalesReasonApi,
  updateAfterSalesReasonApi
} from "@/api/afterSalesManage/afterSales";
export default {
  name: "uploadAfterSales",
  props: {
    show: Boolean,
    type: {
      type: String,
      default: "add"
    },
    data: Array,
    afterRedeliveryList:{
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      afterSaleInvenList: [], // 退库存list
      afterSaleReturnProFeeList:[
        {dictValue: '1',dictLabel: '不退产品费'},
        {dictValue: '2',dictLabel: '退产品费'},
      ], // return退产品费选项
      afterSaleResendProFeeList:[
        {dictValue: 5,dictLabel: '不退产品费'},
        {dictValue: 6,dictLabel: '退产品费'},
      ], // resend退产品费选项
      loading: false,
      loadingInit: false, // 里层校验
      typeOptions: [], // 售后类型list
      reasonOptions: [], // 售后原因list
      deptToOptions: getDeptToList(), // 责任部门list
      formData: {
        type: '', // 售后类型
        reason: '', // 售后原因
        deptTo: '', // 责任部门
        note: '', // 售后备注,
        refundType: '', // 退款类型
        resendType: '', // 补发类型
        resendFeeType: '', // 补发费用类型  包含是否退产品费
        redeliveryFee: 0, // 额外费用
        resendFee: 0, // 自定以补发费用
        deductInventory: false, // 退库存
        importDataType: 0, //导入的数据过滤类型 0:首次导入，1：重复记录过滤重复导入 2：直接导入
        importType: 0, //已有的数据过滤类型 0:首次导入，1：重复记录过滤重复导入 2：直接导入
        returnType:'1', // return是否退产品费
        redeliveryFeeName: '重派费', //额外收费类型
      },
      rules: {
        type: [
          { required: true, message: "请选择售后类型", trigger: "change" }
        ],
        reason: [
          { required: true, message: "请选择售后原因", trigger: "change" }
        ],
        deptTo: [
          { required: true, message: "请选择责任部门", trigger: "change" }
          ],
        redeliveryFee: [
          { required: true, message: "请输入重派费用", trigger: "blur" },
          {pattern: /^-?\d+(\.\d+)?$/, message: '重派费用必须为数字值', trigger: 'blur'}
        ],
        resendType: [
          { required: true, message: "请选择补发类型", trigger: "change" }
        ],
        refundType: [
          { required: true, message: "请选择退款类型", trigger: "change" }
        ],
        resendFeeType: [
          { required: true, message: "请选择补发费用类型", trigger: "change" }
        ],
      },
      fileList: [],
      resultInfo: null,
      maxSize: 10,
      afterRefundTypeList: [], // 售后退款类型
      afterReissueTypeList: [], // 售后补发类型
      afterReissueFeeTypeList: [], // 售后补发费用类型

      afterSalesReaVisible: false, //
      afterSalesReaReasons: '',
      repeatObj:{
        title: '',
        width: '30%',
        isShow: false,
        modelType: 1,  //导入提示框类型 1：excel文件内容重复提示 2：excel文件内容已创建重复提示
        info: '',
        formData: null,
        rptData: [], // 重复数据，用于复制
      }, // 导入重复弹框
    };
  },
  watch: {
    show(val) {
      if (!val) {
        this.fileList = [];
        this.resultInfo = null;
      }else {
       this.$nextTick(()=>{
         Object.keys(this.formData).forEach(key => {
           if(['redeliveryFee', 'resendFee', 'importDataType', 'importType'].includes(key)){
             this.formData[key] = 0;
           }else{
             this.formData[key] = '';
           }
         })
         this.$refs.form.resetFields();
         this.handleCloseRepeat();
       });
       console.log(this.afterRedeliveryList,'额外收费list');
       
      }
    },
    "formData.resendType": function (newVal) {
        if (newVal == '3') {
          this.formData.resendFeeType = 5;
        } else if (newVal == '4') {
          this.formData.resendFeeType = '1';
        };
    },
  },
  created() {
    this.getAfterTypeData();
    this.getReasonOptions();
  },
  methods: {

    handleBeforeUpload(file) {
      if (file.size > this.maxSize * 1024 * 1024) {
        this.$message.error(`文件超过最大限制：${this.maxSize}M`);
        return false;
      }
    },
    handleUploadError() {
      this.$message({
        type: "error",
        message: "上传失败"
      });
    },
    upload(file) {
      // 售后类型, 原因等必填项
      this.$refs["form"].validate(valid => {
        if (!valid) {
          this.$message.warning("请完善售后信息");
          this.$nextTick(()=>{
            this.loading = false;
            this.fileList = [];
          })
          return false;
        }else {
          let formData = new FormData();
          formData.append("file", file.file);
          formData.append("type", this.formData.type);
          formData.append("reason", this.formData.reason);
          formData.append("deptTo", this.formData.deptTo);
          formData.append("note", this.formData.note);
          formData.append("deductInventory", this.formData.deductInventory);
          formData.append("refundType", this.formData.refundType);
          formData.append("resendType", this.formData.resendType);
          formData.append("resendFeeType", this.formData.resendFeeType);
          formData.append("redeliveryFee", this.formData.redeliveryFee);
          formData.append("resendFee", this.formData.resendFee);
          formData.append("importDataType", this.formData.importDataType);
          formData.append("importType", this.formData.importType);
          formData.append("returnType", this.formData.returnType);
          formData.append("redeliveryFeeName", this.formData.redeliveryFeeName);
          this.loading = true;
          importAfterSaleFromJushuitan(formData)
            .then(res => {
               // res.data.importPrompts 有内容表示重复
              if(res.data.importPrompts){
                this.repeatObj.isShow = true;
                this.repeatObj.info = res.data.importPrompts;
                this.repeatObj.rptData = res.data.duplicateOrderNos || [];
                this.repeatObj.title = '导入重复数据';
                this.repeatObj.modelType = res.data.type;
                this.repeatObj.formData = formData;
              }else {
                this.resultInfo = res.data;
                this.$message.success("上传成功");
              }
            }).catch(err=>{
            this.loading = false;
          })
        }
      })

    },

    save() {
      this.$refs.upload.submit();
      this.close();
      this.$emit("save");
    },
    close() {
      this.$emit("update:show", false);
    },
    // 售后类型change 清空退款/补发字段值
    handleTypeChange(val){
      this.formData.refundType = '';
      this.formData.resendType = '';
      this.formData.resendFeeType = '';
      this.formData.redeliveryFee = 0;
      this.formData.resendFee = 0;
      this.formData.refundType = 1;
      this.formData.deductInventory = false;
      this.formData.returnType = '1';
      this.formData.redeliveryFeeName ='重派费';
      if(val === 'Refund'){
        this.formData.refundType = '1';
      }else {
        this.formData.refundType = '';
      }
    },
    // 获取售后相关字典list
    getAfterTypeData(){
      // 售后类型
      this.getDicts('after_sales_type').then(res=>{
        this.typeOptions = res.data;
      });
      // 售后退款类型
      this.getDicts('after_refund_type').then(res=>{
        this.afterRefundTypeList = res.data;
      });
      // 售后补发类型
      this.getDicts('after_reissue_type').then(res=>{
        this.afterReissueTypeList = res.data;
      });
      // 售后补发费用类型
      this.getDicts('after_reissuefee_type').then(res=>{
        this.afterReissueFeeTypeList = res.data;
      })
      // 退库存类型
      this.getDicts("after_salesreturn_inventory").then(res => {
        res.data.forEach(e=>{
          e.dictValue =  e.dictValue === 'false'?false:true;
        })
        this.afterSaleInvenList = res.data;
      })
    },
    // 获取售后原因下拉列表
    getReasonOptions() {
      listAfterSalesReasonApi().then(res => {
        this.reasonOptions = res.data;
      });
    },
// 补发费用数字类型输入校验
    handleResendFeeType(infoTxt){
      if(infoTxt){
        let reg = /^-?\d+(\.\d+)?$/;
        if(!reg.test(infoTxt)){
          this.$message.warning('请输入数字值');
          this.formData.resendFee = '';
        }
      }
    },
    // 售后原因自定义
    afterSalesReaSetting() {
      this.afterSalesReaVisible = true;
      this.getAfterSalesReasonCon();
    },
    // 获取售后原因详情
    getAfterSalesReasonCon() {
      afterSalesReasonConApi().then(res => {
        this.afterSalesReaReasons = res.data.reasons;
      });
    },
    updateReason(){
      updateAfterSalesReasonApi({ reasons: this.afterSalesReaReasons }).then(res => {
        this.$message({
          message: "售后原因更新成功",
          type: "success"
        });
        this.afterSalesReaVisible = false;
        this.getReasonOptions();
      });
    },
    // 关闭售后导入重复处理弹窗
    handleCloseRepeat(){
      this.repeatObj.info = '';
      this.repeatObj.modelType = 1;
      this.repeatObj.formData = null;
      this.repeatObj.isShow = false;
      this.repeatObj.rptData = [];
      this.fileList = [];
      this.loading = false;
      this.loadingInit = false;
    },
    // 处理售后重复按钮
    handleRepeatSub(btType, repeatType){
      switch (btType) {
        case 1:
          if(repeatType === 1){
            this.repeatObj.formData.set("importDataType", 1);
          } // 内容重复
          if(repeatType === 2){
            this.repeatObj.formData.set("importType", 1);
          } // 与库里数据重复
          this.loadingInit = true;
          importAfterSaleFromJushuitan(this.repeatObj.formData).then(res=>{
            this.resultInfo = res.data;
            this.$message.success("上传成功");
            this.handleCloseRepeat();
          }).catch(err=>{
            this.loadingInit = false;
          })
          break;
        case 2:
          if(repeatType === 1){
            this.repeatObj.formData.set("importDataType", 2);
          } // 内容重复
          if(repeatType === 2){
            this.repeatObj.formData.set("importType", 2);
          } // 与库里数据重复
          this.loadingInit = true;
          importAfterSaleFromJushuitan(this.repeatObj.formData).then(res=>{
            this.resultInfo = res.data;
            this.$message.success("上传成功");
            this.handleCloseRepeat();
          }).catch(err=>{
            this.loadingInit = false;
          })
          break;
        default:
          return
      }
    },
    // 复制
    handleCopeInfo(data){
      let str = data.join(',');
      if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(str)
          .then(() => {
            this.$message.success("复制成功");
          })
          .catch(err => {
            this.$message.error("复制失败: " + err);
          });
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = str;
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand("copy");
          this.$message.success("复制成功");
        } catch (err) {
          this.$message.error("复制失败: " + err);
        } finally {
          document.body.removeChild(textArea);
        }
      }
    }
  }
};
</script>
<style lang="scss" scoped>
.tips {
  display: flex;
  align-items: center;
}
.form {
  padding-top: 26px;
}
.section {
  margin-bottom: 40px;
  .section-title {
    font-size: 16px;
    line-height: 40px;
    display: flex;
    align-items: center;
    margin-bottom: 15px;
    &::before {
      content: "";
      display: block;
      width: 4px;
      height: 14px;
      background: #409eff;
      border-radius: 1px;
      margin-right: 10px;
    }
  }
  .btns-bar {
    margin-bottom: 10px;
  }
}
.success-text {
  color: #67c23a;
}
.error-text {
  color: #f56c6c;
}
.fail-info {
  color: #f56c6c;
}
.cobox-right{
  text-align: right;
}
.dialog-footer2{
  .el-button{
    font-weight: 400;
  }
}
</style>
