<template>
    <el-dialog
      :title="dialogTitle"
      :visible="show"
      :before-close="handleClose"
      append-to-body
      width="1000px"
      class="payment-dialog"
    >
      <el-form
        ref="paymentForm"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="payment-form"
      >
        <!-- 客户和店铺 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户" prop="cusId">
              <div style="display: flex; align-items: center;">
                <el-select
                v-model="formData.cusId"
                placeholder="请选择"
                filterable
                remote
                clearable
                :loading="customerLoading"
                @change="handleCustomerChange"
                style="width: 100%"
              >
                <el-option
                  v-for="item in merchantOptions"
                  :key="item.id"
                  :label="item.cusCode"
                  :value="item.id"
                />
                </el-select>
                <el-tag
                    v-if="formData.cusId && formData.isNewCustomer"
                    type="danger"
                    size="small"
                    style="margin-left: 10px;"
                    >
                    新客户
                </el-tag>
              </div>

            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="店铺" prop="storeId">
              <el-select
                v-model="formData.storeId"
                placeholder="请选择"
                clearable
                style="width: 100%"
                @change="handleStoreChange"
              >
                <el-option
                  v-for="item in storeOptions"
                  :key="item.id"
                  :label="item.codeName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 收款账户和付款时间 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="收款账户" prop="receiveAccountId">
              <el-select
                v-model="formData.receiveAccountId"
                placeholder="请选择"
                filterable
                clearable
                style="width: 100%"
                @change="checkCurrencyConsistency"
              >
                <el-option
                  v-for="item in accountOptions"
                  :key="item.id"
                  :label="`${item.paymentMethodName} (${item.account})`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="付款时间" prop="paymentTime">
              <el-date-picker
                v-model="formData.paymentTime"
                type="date"
                placeholder="请选择日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 充值金额和币种 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="充值金额" prop="rechargeAmount">
              <el-input
                v-model="formData.rechargeAmount"
                placeholder="请输入充值金额"
                size="small"
              >
                <el-select
                  v-model="formData.currency"
                  slot="append"
                  placeholder="USD"
                  style="width: 90px"
                  @change="checkCurrencyConsistency"
                >
                  <el-option
                    v-for="item in currencyOptions"
                    :key="item.dictValue"
                    :label="item.dictValue"
                    :value="item.dictValue"
                  />
                </el-select>
              </el-input>
            </el-form-item>
          </el-col>
          <!-- ========== 新增：实时汇率（条件显示） ========== -->
          <el-col 
            :span="12"
            v-if="formData.cusCurrency && formData.currency !== formData.cusCurrency"
          >
            <el-form-item label="实时汇率">
              <el-input
                style="width: 100px;"
                v-model="formData.googleExchangeRate"
                placeholder="请输入汇率"
                size="small"
                @input="calculateCustomerBillAmount"
              >
              </el-input>
              <div  v-show="formData.rechargeAmount" style="width: 100px;display: inline-block;margin: 0 6px;">
                <span style="margin: 0 4px;">{{ formData.cusBillCurrencyAmount }}</span>
                <span v-show="formData.cusBillCurrencyAmount">{{ formData.cusCurrency }}</span>
              </div>
            </el-form-item>
          </el-col>

          <!-- <el-col :span="12"> -->
              <!-- 币种一致性提示 -->
              <!-- <div
                v-if="!currencyConsistency"
                style="color: #f56c6c; font-size: 12px; margin-top: 5px;"
              >
                所选的收款账户不支持{{ formData.currency }}币种收款，请找财务确认！！
              </div> -->
          <!-- </el-col> -->


        </el-row>


        
<!-- 实时汇率和客户账单币种金额（仅当充值币种 ≠ 客户账单币种时显示） -->

        

        <!-- 发货标准 -->
        <el-form-item label="发货标准">
          <div style="display: flex; align-items: center; flex-wrap: wrap;">
            <span style="margin-right: 10px;">发含</span>
            <el-date-picker
              v-model="formData.shipStandardDate"
              type="date"
              placeholder="请选择日期"
              format="yyyy-MM-dd"
              value-format="yyyy-MM-dd"
              size="small"
              :disabled="formData.shipStandardType"
              style="width: 160px; margin-right: 10px;"
            />
            <span style="margin-right: 10px;">之前订单</span>
            <el-checkbox
              v-model="formData.shipStandardType"
              style="margin-left: 10px;"
            >
              发全部订单
            </el-checkbox>
          </div>
        </el-form-item>

        <!-- 发货标准备注 -->
        <el-form-item label="发货标准备注">
          <el-input
            v-model="formData.shipStandardRemark"
            type="textarea"
            :rows="3"
            placeholder="请输入"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <!-- BS备注 -->
        <el-form-item label="BS备注">
          <el-input
            v-model="formData.bsRemark"
            type="textarea"
            :rows="3"
            placeholder="产品费+运费"
            maxlength="500"
            show-word-limit
          />
          <div style="margin-top: 5px;">
            <el-button
              type="text"
              size="mini"
              @click="formData.bsRemark = '产品费+运费'"
            >
              产品费+运费
            </el-button>
            <el-button
              type="text"
              size="mini"
              @click="formData.bsRemark = '产品费'"
            >
              产品费
            </el-button>
            <el-button
              type="text"
              size="mini"
              @click="formData.bsRemark = '运费'"
            >
              运费
            </el-button>
          </div>
        </el-form-item>

        <!-- 付款凭证 -->
        <el-form-item label="付款凭证">
          <div class="voucher-upload-wrap">
            <el-upload
              ref="voucherUpload"
              action="#"
              :auto-upload="false"
              :on-change="handleVoucherChange"
              :on-remove="handleVoucherRemove"
              :before-upload="beforeVoucherUpload"
              :file-list="voucherFileList"
              :limit="10"
              :on-exceed="handleVoucherExceed"
              accept="image/*,application/pdf"
              list-type="picture"
              drag
              multiple
            >
              <i class="el-icon-upload" ></i>
              <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            </el-upload>
          </div>
          <div class="el-upload__tip" style="margin-top: 5px; color: #909399; font-size: 12px;">
            支持拖拽、粘贴，最多 10 个文件，格式为 JPG、JPEG、PNG、HELF、PDF
          </div>
          <div class="voucher-paste-zone" tabindex="0">
            <span class="paste-hint">粘贴图片/PDF：</span>
            <span class="paste-action">点击此处后按 Ctrl+V</span>
          </div>
        </el-form-item>



        <!-- 付款凭证 -->
<!-- <el-form-item label="付款凭证">
  <div class="upload-container"> -->
    <!-- 拖拽上传区域 -->
    <!-- <el-upload
      ref="voucherUpload"
      action="#"
      :auto-upload="false"
      drag
      multiple
      :on-change="handleVoucherChange"
      :before-upload="beforeVoucherUpload"
      :show-file-list="false"
      :limit="10"
      :on-exceed="handleVoucherExceed"
      accept="image/*"
    >
      <i class="el-icon-upload"></i>
      <div class="el-upload__text">将图片拖到此处，或<em>点击上传</em></div>
    </el-upload> -->
    
    <!-- 已上传文件列表（缩略图展示） -->
    <!-- <div v-if="voucherFileList.length > 0" style="margin-top: 10px;">
      <el-upload
        action="#"
        :auto-upload="false"
        :file-list="voucherFileList"
        :on-remove="handleVoucherRemove"
        list-type="picture-card"
        :disabled="true"
      >
      </el-upload>
    </div>
  </div>
  <div class="el-upload__tip" style="margin-top: 5px; color: #909399; font-size: 12px;">
    支持批量选择和拖拽，您最多可以上传 10 张图，格式为 JPG、JPEG、PNG、HELF
  </div>
</el-form-item> -->

        <!-- 发票 -->
        <el-form-item label="发票">
          <el-upload
            ref="invoiceUpload"
            action="#"
            drag
            :auto-upload="false"
            :on-change="handleInvoiceChange"
            :on-remove="handleInvoiceRemove"
            :before-upload="beforeInvoiceUpload"
            :on-preview="handleInvoicePreview"
            :file-list="invoiceFileList"
            multiple
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <!-- <div slot="tip" class="el-upload__tip">
              支持上传 PDF/DOC/DOCX/JPG/PNG 等文件，单个文件不超过20MB
            </div> -->
          </el-upload>
        </el-form-item>
      </el-form>

      <div slot="footer" class="dialog-footer">
        <el-button @click="handleClose">返回列表</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确认提交
        </el-button>
      </div>
    </el-dialog>
  </template>

<script>
// 工具
import { getToken } from '@/utils/auth';
import { autoUploadOSS } from '@/api/ossAli';

//   接口
import { listStoreApi, getStoreByCustomerIdApi } from "@/api/pub/pubApi";// 客户获取店铺
import { customerVerifyApi,createPaymentApi,updatePaymentApi,getCustomerDetailApi, getExchangeRateApi  } from "@/api/billManage/payment"; // 客户最近一次登记内容，为空则是第一次登记


  export default {
    name: 'AddPaymentDialog',
    props: {
      show: {
        type: Boolean,
        default: false
      },
      editData: {
        type: Object,
        default: null
      },
      merchantOptions: {
        type: Array,
        default: () => []
      },
        // 从父组件接收收款账户列表
      accountOptions: {
        type: Array,
        default: () => []
      },
    },
    data() {
      return {
        submitLoading: false,
        customerLoading: false,
        storeOptions: [],
        currencyConsistency: true,

        formData: {
          cusId: '',
          storeId: '',
          receiveAccountId: '',
          paymentTime: '',
          rechargeAmount: '',
          currency: 'USD',
          shipStandardDate: '', // 发货标准-截止日期
          shipStandardType: false, // 发货标准类型：false-发含指定日期前订单 true-发全部订单
          shipStandardRemark: '', // 发货标准备注
          bsRemark: '产品费+运费',
          transferVoucherUrls: [], // 转账凭证
          invoiceUrls: [], // 发票附件URL列表
          isNewCustomer: false, // 是否为新客户


          cusCurrency: '', // ← 新增：客户账单币种
          googleExchangeRate: '', // ← 新增：实时汇率
          cusBillCurrencyAmount: '', // ← 新增：客户账单币种的充值金额
        },
        voucherFileList: [],
        invoiceFileList: [],
        currencyOptions:[], // 币种下拉选项
        rules: {
          cusId: [
            { required: true, message: '请选择客户', trigger: 'change' }
          ],
          storeId: [
            { required: false, message: '请选择店铺', trigger: 'change' }
          ],
          receiveAccountId: [
            { required: true, message: '请选择收款账户', trigger: 'change' }
          ],
          paymentTime: [
            { required: true, message: '请选择付款时间', trigger: 'change' }
          ],
          rechargeAmount: [
            { required: true, message: '请输入充值金额', trigger: 'blur' },
          ]
        },
        uploadingVouchers: new Set(), // 正在上传的凭证文件 UID
      };
    },
    computed: {
      dialogTitle() {
        return this.editData ? '编辑Payment' : '新增Payment';
      },
      // isSendAllOrders: {
      //   get() {
      //     return this.formData.shipStandardType === 2;
      //   },
      //   set(val) {
      //     this.formData.shipStandardType = val ? 2 : 1;
      //   },
      // },
    },
    mounted() {
        // this.loadAllStores();
        this.getDictData();
    },
    beforeDestroy() {
      document.removeEventListener('paste', this.globalVoucherPasteHandler);
    },
    watch: {
      show(val) {
        if (val) {
          this.initDialog();
          this.$nextTick(() => {
            document.addEventListener('paste', this.globalVoucherPasteHandler);
          });
        } else {
          document.removeEventListener('paste', this.globalVoucherPasteHandler);
        }
      },
      // 监听"发全部订单"，清空日期
      'formData.shipStandardType'(val) {
        if (val) {
          this.formData.shipStandardDate = '';
        } else if (!val) {
          if (!this.formData.shipStandardDate) {
            this.formData.shipStandardDate = this.getCurrentDate();
          }
        }
      },



       // ========== 新增：监听充值金额变化 ==========
      "formData.rechargeAmount"(newVal) {
        if (newVal && this.formData.googleExchangeRate) {
          this.calculateCustomerBillAmount();
        }
      },
      // ========== 新增：监听充值币种变化 ==========
      // "formData.currency"(newVal) {
      //   if (newVal && this.formData.cusCurrency && 
      //       newVal !== this.formData.cusCurrency) {
      //     this.loadExchangeRate();
      //   } else {
      //     // 币种相同，清空汇率字段
      //     this.formData.googleExchangeRate = "";
      //     this.formData.cusBillCurrencyAmount = "";
      //   }
      // },
      // ========== 新增：监听汇率变化 ==========
      "formData.googleExchangeRate"(newVal) {
        if (newVal && this.formData.rechargeAmount) {
          this.calculateCustomerBillAmount();
        }else {
          this.formData.cusBillCurrencyAmount = "";
        }
      }


    },
    methods: {
      // 获取当前日期
      getCurrentDate() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      },
      // 初始化数据
      initDialog() {
        if (this.editData) {
            this.loadEditData();
        } else {
            this.resetForm();
            this.loadAllStores();
        }
      },
      // 客户选择
       async handleCustomerChange(cusId) {
        // 清空店铺选择
        this.formData.storeId = '';
        this.formData.isNewCustomer = false;


        this.formData.cusCurrency = '';  // ← 新增：清空客户账单币种
        this.formData.googleExchangeRate = '';          // ← 新增：清空汇率
        this.formData.cusBillCurrencyAmount = '';    // ← 新增：清空客户账单币种金额
        if (!cusId) {
          this.loadAllStores();
          return;
        };

        await this.loadStoresByCustomer(cusId);
        await this.verifyCustomer(cusId);

        
        // this.loadCustomerCurrency(cusId);  // ← 新增：加载客户币种
          // ========== 新增：验证客户币种 ==========
          getCustomerDetailApi(cusId).then(res => {
            const customerCurrency = res.data?.currency || "";
            
            // ⚠️ 只在选择客户时验证一次
            if (!customerCurrency) {
              this.$message.warning("该客户未设置币种，请联系财务到客户管理设置");
            }
            
            // 如果没有店铺，直接使用客户币种
            if (!this.formData.storeId) {
              this.formData.cusCurrency = customerCurrency;
              
              // 判断是否需要加载汇率
              if (this.formData.currency && this.formData.cusCurrency && 
                  this.formData.currency !== this.formData.cusCurrency) {
                this.loadExchangeRate();
              }
            }
          }).catch(err => {
            console.error("获取客户币种失败:", err);
          });
      },
      // 根据客户获取店铺
      loadStoresByCustomer(cusId){
        const params = {
          customerId:cusId
        };

        getStoreByCustomerIdApi(params).then(res => {
          this.storeOptions = res.data;
        }).catch(err => {
          console.error("获取店铺选项失败:", err);
        });
      },
      // 验证客户之前有无登记过
      async verifyCustomer(data) {
        try {
          const res = await customerVerifyApi(data);

          if (!res.data) {
            // ========== 新客户 ==========
            this.formData.isNewCustomer = true;
          } else {
            // ========== 老客户，只填充店铺和收款账户 ==========
            const lastData = res.data;
            this.formData.isNewCustomer = false;
            this.formData.storeId = lastData.storeId || '';
            this.formData.receiveAccountId = lastData.receiveAccountId || '';
            // 触发币种验证（因为收款账户变了）
            this.$nextTick(() => {
              this.checkCurrencyConsistency();
              this.loadCustomerCurrency(this.formData.cusId);
            });
            this.$message.success('已自动填充该客户上次登记的店铺和收款账户');
          }
        } catch (err) {
          console.error('验证客户失败:', err);
        }
      },
      // 获取字典（币种）
      getDictData() {
        this.getDicts('currency_type').then(res => {
          // this.currencyOptions = res.data || [];
          this.currencyOptions = (res.data || []).filter(item => item.dictValue !== 'ALL');
        })
      },

      loadEditData() {
        this.formData = {
          ...this.formData,
          ...this.editData
        };

        if (this.editData.transferVoucherUrls) {
          this.voucherFileList = this.editData.transferVoucherUrls.map((url, index) => ({
            name: `凭证${index + 1}`,
            url: url,
            uid: Date.now() + index
          }));
        }

        if (this.editData.invoiceUrls) {
          this.invoiceFileList = this.editData.invoiceUrls.map((url, index) => ({
            name: `发票${index + 1}`,
            url: url,
            uid: Date.now() + 1000 + index
          }));
        }

        if (this.editData.cusId) {
          this.loadStoresByCustomer(this.editData.cusId);
        }
      },
      // loadStoreOptions(cusId) {
      //   if (cusId) {
      //     this.loadStoresByCustomer(cusId);
      //   } else {
      //     this.storeOptions = [];
      //   }
      // },

      loadLastPaymentData(cusId) {
        console.log('加载客户上次登记数据:', cusId);
      },
      // 验证所选币种是否支持收款账户，验证币种和客户币种是否一致
      checkCurrencyConsistency() {
        if (!this.formData.receiveAccountId || !this.formData.currency) {
          this.currencyConsistency = true;
          return;
        }
        const account = this.accountOptions.find(a => a.id === this.formData.receiveAccountId);
        if (account && account.currencySupport) {
          if (account.currencySupport.includes('ALL')) {
            this.currencyConsistency = true;
          } else {
            this.currencyConsistency = account.currencySupport.includes(this.formData.currency);
            // ========== 修改：改为弹窗提示 ==========
            if (!this.currencyConsistency) {
              this.$message.warning(`所选的收款账户不支持${this.formData.currency}币种收款，请找财务确认！！`);
            }


          }
        } else {
            // 如果没有 currencySupport 数据，默认认为一致
            this.currencyConsistency = true;
        }

        // ========== 新增：判断是否需要加载汇率 ==========
        if (this.formData.currency && this.formData.cusCurrency && 
            this.formData.currency !== this.formData.cusCurrency) {
          // 充值币种 ≠ 客户账单币种 → 重新加载汇率
          this.loadExchangeRate();
        } else {
          // 币种相同，清空汇率字段
          this.formData.googleExchangeRate = "";
          this.formData.cusBillCurrencyAmount = "";
        }
      },
      handleClose() {
        this.$emit('update:show', false);
        this.resetForm();
      },
      resetForm() {
        this.formData = {
          cusId: '',
          storeId: '',
          receiveAccountId: '',
          paymentTime: this.getCurrentDate(),
          rechargeAmount: '',
          currency: 'USD',
          shipStandardDate: this.getCurrentDate(),
          shipStandardType: false, // 发含指定日期前订单
          shipStandardRemark: '',
          bsRemark: '产品费+运费',
          transferVoucherUrls: [],
          invoiceUrls: [],
          isNewCustomer: false,

          cusCurrency: '',      // ← 新增
          googleExchangeRate: '',               // ← 新增
          cusBillCurrencyAmount: '',         // ← 新增
        };
        this.voucherFileList = [];
        this.invoiceFileList = [];
        this.storeOptions = this.allStoreOptions;
        this.currencyConsistency = true;

        this.$nextTick(() => {
            this.$refs.paymentForm && this.$refs.paymentForm.clearValidate();
        });
      },
     // 加载所有店铺（未选择客户时显示）
      loadAllStores(){
        listStoreApi().then(res => {
            this.storeOptions = res.data;
        });
      },
      // ========== 付款凭证上传方法 ==========
      async handleVoucherChange(file, fileList) {
        this.voucherFileList = fileList;
        // 编辑模式已有服务器 URL 则跳过；blob: 是拖拽/点击时的预览 URL，需上传
        if (file.url && !file.url.startsWith('blob:')) return;
        this.submitLoading = true;
        try {
          await this.uploadVoucherFile(file);
        } finally {
          this.submitLoading = false;
        }
      },
      globalVoucherPasteHandler(e) {
        if (!this.show) return;
        const items = e.clipboardData?.items;
        if (!items || items.length === 0) return;
        let hasImageOrPdf = false;
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === 'file') {
            const file = item.getAsFile();
            if (file && (file.type.startsWith('image/') || file.type === 'application/pdf')) {
              hasImageOrPdf = true;
              break;
            }
          }
        }
        if (hasImageOrPdf) this.handleVoucherPaste(e);
      },
      async handleVoucherPaste(e) {
        const items = e.clipboardData?.items;
        if (!items || items.length === 0) return;

        const files = [];
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.kind === 'file') {
            const file = item.getAsFile();
            if (file && (file.type.startsWith('image/') || file.type === 'application/pdf')) {
              files.push(file);
            }
          }
        }
        if (files.length === 0) return;

        e.preventDefault();
        if (this.voucherFileList.length + files.length > 10) {
          this.$message.warning('最多只能上传10个付款凭证！');
          return;
        }
        this.submitLoading = true;
        const baseTime = Date.now();
        try {
          for (let i = 0; i < files.length; i++) {
            const blob = files[i];
            const ext = blob.type === 'application/pdf' ? 'pdf' : (blob.type.split('/')[1] || 'png');
            const fileName = `pasted-${baseTime}-${i}.${ext}`;
            const file = new File([blob], fileName, { type: blob.type });
            const uploadFile = {
              uid: baseTime + i + Math.random(),
              name: fileName,
              raw: file
            };
            this.voucherFileList.push(uploadFile);
            await this.uploadVoucherFile(uploadFile);
          }
        } finally {
          this.submitLoading = false;
        }
      },
      async uploadVoucherFile(fileObj) {
        try {
          const timestamp = Date.now();
          const fileName = `payment/vouchers/${timestamp}_${fileObj.name}`;
          const fileInfo = await autoUploadOSS(fileObj, fileName);
          const idx = this.voucherFileList.findIndex(f => f.uid === fileObj.uid);
          if (idx > -1) {
            this.$set(this.voucherFileList[idx], 'url', fileInfo.url);
          }
          this.formData.transferVoucherUrls = this.voucherFileList
            .filter(f => f.url)
            .map(f => f.url);
        } catch (error) {
          console.error('付款凭证上传失败:', error);
          this.voucherFileList = this.voucherFileList.filter(f => f.uid !== fileObj.uid);
          this.$message.error('上传失败：' + (error.message || '未知错误'));
        }
      },
      handleVoucherRemove(file, fileList) {
        this.voucherFileList = fileList;
        this.formData.transferVoucherUrls = this.voucherFileList
          .filter(f => f.url)
          .map(f => f.url);
      },
      beforeVoucherUpload(file) {
        const isImage = file.type.startsWith('image/');
        const isPdf = file.type === 'application/pdf';
        const isLt10M = file.size / 1024 / 1024 < 10;

        if (!isImage && !isPdf) {
          this.$message.error('只能上传图片或 PDF 文件！');
          return false;
        }
        if (!isLt10M) {
          this.$message.error('文件大小不能超过 10MB！');
          return false;
        }
        return false; // 阻止自动上传
      },
      handleVoucherExceed() {
        this.$message.warning('最多只能上传10张付款凭证！');
      },
      // ========== 发票上传方法（完全参考工单） ==========
      async handleInvoiceChange(file, fileList) {
        this.invoiceFileList = fileList;
        try {
          const timestamp = Date.now();
          const fileName = `payment/invoices/${timestamp}_${file.name}`;
          this.submitLoading = true;
          const fileInfo = await autoUploadOSS(file, fileName);
          this.submitLoading = false;
          // 找到对应的文件并设置 URL
          for (let i = 0; i < this.invoiceFileList.length; i++) {
            const obj = this.invoiceFileList[i];
            if (obj.uid === file.uid) {
              obj.url = fileInfo.url;
              break;
            }
          }
          // 更新表单数据
          this.formData.invoiceUrls = this.invoiceFileList
            .filter(f => f.url)
            .map(f => f.url);

          // this.$message.success('发票上传成功');
        } catch (error) {
          this.submitLoading = false;
          console.error('发票上传失败:', error);
          this.invoiceFileList = this.invoiceFileList.filter(f => f.uid !== file.uid);
        }
      },
      handleInvoiceRemove(file, fileList) {
        this.invoiceFileList = fileList;
        this.formData.invoiceUrls = this.invoiceFileList
          .filter(f => f.url)
          .map(f => f.url);
      },

      beforeInvoiceUpload(file) {
        // const isLt20M = file.size / 1024 / 1024 < 20;
        // if (!isLt20M) {
        //   this.$message.error('文件大小不能超过 20MB！');
        //   return false;
        // }
        // return false; // 阻止自动上传
      },
      // 确认提交
      handleSubmit() {
        this.$refs.paymentForm.validate(valid => {
          if (valid) {
            // if (!this.formData.rechargeAmount || this.formData.rechargeAmount <= 0) {
            //   this.$message.warning('充值金额必须大于0');
            //   return;
            // }
            // 验证发货标准：如果未勾选"发全部订单"，则日期必填
            if (!this.formData.shipStandardType  && !this.formData.shipStandardDate) {
              this.$message.warning('请选择发货标准日期或勾选"发全部订单"');
              return;
            }

            if (!this.formData.cusCurrency) {
              this.$message.warning('该客户未设置币种，请联系财务到客户管理设置');
              return;
            }

            // 如果充值币种 ≠ 客户账单币种，则汇率必须填写
            if (this.formData.cusCurrency && 
                this.formData.currency !== this.formData.cusCurrency && 
                !this.formData.googleExchangeRate) {
              this.$message.warning('实时汇率不能为空');
              return;
            }
            this.submitLoading = true;
            const params = {
              ...this.formData,
              transferVoucherUrls: this.voucherFileList.map(f => f.url || f.response?.data?.url),
              invoiceUrls: this.invoiceFileList.map(f => f.url || f.response?.data?.url)
            };
            if(this.editData && this.editData.id){
              updatePaymentApi(params).then( res =>{
                this.$message.success('编辑成功');
                this.$emit('success');
                this.handleClose();
              }).finally(()=>{
                this.submitLoading = false;
              });
            } else {
              createPaymentApi(params).then( res =>{
                this.$message.success( '新增成功');
                this.$emit('success');
                this.handleClose();
              }).finally(()=>{
                this.submitLoading = false;
              });
            };

          }
        });
      },

      // 发票预览/下载
      handleInvoicePreview(file) {
        if (file.url) {
          this.downloadFile(file.url, file.name);
        } else {
          // this.$message.warning('文件正在上传中，请稍后再试');
          return
        }
      },

      // 通用文件下载方法
      downloadFile(url, fileName) {
        try {
          const link = document.createElement('a');
          link.href = url;
          link.download = fileName || '发票文件';

          // 对于跨域的文件，使用 fetch + blob 方式下载
          if (url.includes('http') && !url.includes(window.location.host)) {
            fetch(url)
              .then(res => res.blob())
              .then(blob => {
                const blobUrl = window.URL.createObjectURL(blob);
                link.href = blobUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(blobUrl);
              })
              .catch(err => {
                console.error('下载失败:', err);
                // 如果 fetch 失败（可能是跨域），直接在新窗口打开
                window.open(url, '_blank');
              });
          } else {
            // 同域文件直接下载
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
        } catch (err) {
          console.error('下载失败:', err);
        }
      },

      // 加载客户账单币种（优先店铺币种，其次客户币种）
      loadCustomerCurrency(cusId) {
        if (!cusId) {
          this.formData.cusCurrency = "";
          return;
        }

        getCustomerDetailApi(cusId).then(res => {
          const customerCurrency = res.data?.currency || "";
          
          // 1. 强制检查：客户是否设置了币种
          // if (!customerCurrency) {
          //   this.$message.warning("该客户未设置币种，请联系财务到客户管理设置111");
          // }
          
          // 2. 确定客户账单币种（优先店铺币种，其次客户币种） 
          let finalCurrency = "";
          
          if (this.formData.storeId) {
            // 如果选择了店铺，优先使用店铺币种
            const selectedStore = this.storeOptions.find(s => s.id === this.formData.storeId);
            const storeCurrency = selectedStore?.currency || "";
            
            if (storeCurrency) {
              finalCurrency = storeCurrency; // 使用店铺币种
            } else if (customerCurrency) {
              finalCurrency = customerCurrency; // 店铺无币种，使用客户币种
            } else {
              this.$message.warning("该客户未设置币种，请联系财务到店铺管理设置");
            }
          } else {
            // 没有选择店铺，直接使用客户币种
            finalCurrency = customerCurrency;
            // if (!customerCurrency) {
            //   this.$message.warning("该店铺未设置币种，请联系财务到客户管理设置");
            // }
          }
          
          // 3. 设置客户账单币种
          this.formData.cusCurrency = finalCurrency;

          // 4. 判断是否需要加载汇率
          if (this.formData.currency && this.formData.cusCurrency && 
              this.formData.currency !== this.formData.cusCurrency) {
            this.loadExchangeRate();
          } else {
            this.formData.googleExchangeRate = "";
            this.formData.cusBillCurrencyAmount = "";
          }
        }).catch(err => {
          console.error("获取客户币种失败:", err);
          this.formData.cusCurrency = "";
        });
      },
      // 加载实时汇率
      loadExchangeRate() {
        if (!this.formData.currency || !this.formData.cusCurrency) {
          return;
        }

        const params = {
          sourceCurrency: this.formData.currency, // 充值币种
          targetCurrency: this.formData.cusCurrency // 客户账单币种
        };

        getExchangeRateApi(params).then(res => {
          if (res.data) {
            this.formData.googleExchangeRate = Number(res.data).toFixed(4); // 保留4位小数
            this.calculateCustomerBillAmount(); // 自动计算客户账单币种金额
          } else {
            this.$message.warning("找不到该币种的汇率，请手动输入实时汇率或者联系财务添加11");
            this.formData.googleExchangeRate = "";
            this.formData.cusBillCurrencyAmount = "";
          }
        }).catch(err => {  // ← 新增错误处理
          console.error("获取汇率失败:", err);
          this.formData.googleExchangeRate = "";  // 清空汇率
          this.formData.cusBillCurrencyAmount = ""; // 清空客户账单币种金额
        });
      },
      // 计算客户账单币种的充值金额
      calculateCustomerBillAmount() {
        if (this.formData.rechargeAmount && this.formData.googleExchangeRate) {
          const amount = Number(this.formData.rechargeAmount) / Number(this.formData.googleExchangeRate);
          this.formData.cusBillCurrencyAmount = amount.toFixed(2); // 保留2位小数
        } else {
          this.formData.cusBillCurrencyAmount = "";
        }
      },
      // 店铺选择变化时，重新计算客户账单币种
      handleStoreChange(storeId) {
        if (this.formData.cusId) {
          // 重新加载客户账单币种（会自动应用店铺优先级）
          this.loadCustomerCurrency(this.formData.cusId);
        }
      },
    }
  };
  </script>

  <style scoped lang="scss">
  .payment-dialog {
    ::v-deep .el-dialog__body {
      max-height: 600px;
      overflow-y: auto;
    }
  }

  .payment-form {
    padding: 0 20px;

    ::v-deep .el-form-item__label {
      font-weight: 500;
    }

    ::v-deep .el-upload-list--picture-card .el-upload-list__item {
      width: 100px;
      height: 100px;
    }

    ::v-deep .el-upload--picture-card {
      width: 100px;
      height: 100px;
      line-height: 100px;
    }

    &::-webkit-scrollbar {
        width: 4px;
        height: 4px;
    }

    &::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb:hover {
        background: #a8a8a8;
    }
  }

  .dialog-footer {
    text-align: right;
    padding: 10px 20px 0;
  }

  .voucher-upload-wrap {
    outline: none;
  }

  .voucher-paste-zone {
    margin-top: 8px;
    padding: 8px 12px;
    background: #f5f7fa;
    border: 1px dashed #dcdfe6;
    border-radius: 4px;
    font-size: 12px;
    color: #606266;
    cursor: pointer;
    outline: none;
    transition: all 0.2s;

    &:hover {
      background: #ecf5ff;
      border-color: #409eff;
      color: #409eff;
    }

    &:focus {
      border-color: #409eff;
      background: #ecf5ff;
    }

    .paste-hint {
      color: #909399;
    }

    .paste-action {
      color: #409eff;
      font-weight: 500;
    }
  }

  // 优化付款凭证样式
  // ::v-deep .el-upload-list {
  //   display: flex;
  //   gap: 10px;
  //   flex-wrap: wrap;
  // }
  // ::v-deep .el-upload-list--picture .el-upload-list__item{
  //   width: 48%;
  // }
  </style>
