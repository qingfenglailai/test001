<!--一口价导出PDF 旧版UI-->
<template>
  <div class="apipdf-tool">
    <el-card class="form-card" :class="isComponents?'form-card-noshow':''">
      <div slot="header" v-if="!isComponents">
        <span>一口价导出PDF工具</span>
      </div>
      <!-- 表单部分 -->
      <el-form :model="formData"  ref="form" label-width=" ">
        <el-form-item>
          <!--          :disabled="excelLoading || rawTableData.length === 0 || loading"-->
          <el-button type="success" @click="handleGeneratePDF" :loading="loading" :disabled="loading || isEqualizing">
            <i class="el-icon-printer"></i>
            {{ loading ? '生成中...' : isEqualizing ? '排版中...' : '生成PDF' }}
          </el-button>
<!--          <el-button type="success" @click="handleGenerateHtml" :loading="loading" :disabled="loading || isEqualizing">-->
<!--            <i class="el-icon-printer"></i>-->
<!--            {{ loading ? '生成中...' : isEqualizing ? '排版中...' : '生成HTML' }}-->
<!--          </el-button>-->
          <!-- <el-button @click="resetForm" :disabled="excelLoading || loading || isEqualizing">重置</el-button> -->
          <span v-if="excelLoading" class="excel-loading-text">
                  <i class="el-icon-loading"></i>
                  正在解析Excel文件...
                </span>
          <span v-if="isEqualizing && !loading" class="pdf-loading-text">
                    <i class="el-icon-loading"></i>
                    正在排版，请稍候...
                  </span>
          <span v-if="loading" class="pdf-loading-text">
                    <i class="el-icon-loading"></i>
                    正在生成PDF，请耐心等待...
                  </span>
        </el-form-item>
      </el-form>
    </el-card>

    <!--PDF主体-->
    <div id="pdfContent" ref="pdfContent" class="pdf-content">
      <div class="pdf-page">
        <!--表头区域-->
        <div class="pdfhead-box">
          <img src="./pdfimg/logo_old.webp" alt="" class="pdfhead-img pdfheadbox-tit-mb8">
          <div class="pdfhead-box-tit pdfheadbox-tit-mb8">Quotation</div>
          <div class="pdfhead-box-tit pdfheadbox-tit-mb8">No. 17 intersection, 8th Street, Jianggan District,</div>
          <div class="pdfhead-box-tit pdfheadbox-tit-mb8">Hangzhou,China</div>
          <div class="pdfhead-box-tit">info@dropshipchinapro.com</div>
        </div>
        <ul class="pdfhead-ul">
          <li class="pdfhead-ul-li pdfheadul-li-line">Client's name: ({{ formData.clientId }})</li>
          <li class="pdfhead-ul-li">Quotation validity period:</li>
        </ul>
        <ul class="pdfhead-ul nobottom-border">
          <li class="pdfhead-ul-li pdfheadul-li-line">Please see the quotation belowas a reference, if you have any questions, please contact us</li>
          <li class="pdfhead-ul-li">
            <p class="pdfheadul-li-p">Salesperson:</p>
            <p class="pdfheadul-li-p">E-mail:</p>
            <p class="pdfheadul-li-p">LinkedIn:</p>
          </li>
        </ul>
        <!-- 表格区域 v-if="rawTableData && rawTableData.length"-->
        <div class="table-section-outbox">
          <table class="pdf-table" >
            <colgroup>
              <col v-for="col in displayColumns" :key="'col-' + col.key" :class="col.class" />
            </colgroup>
            <thead>
              <tr>
                <th
                  v-for="col in displayColumns"
                  :key="'th-' + col.key"
                  :class="col.class"
                  class="pdftable-th"
                >{{ col.label }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, rIdx) in processedRows" :key="'data-tr-' + rIdx">
                <template v-for="col in displayColumns">
                  <td
                    v-if="!isMergeColumn(col.key) || row.spans[col.key] !== 0"
                    :key="'td-' + rIdx + '-' + col.key"
                    :class="col.class"
                    :rowspan="isMergeColumn(col.key) ? row.spans[col.key] : 1"
                  >
                    <template v-if="col.key === 'productUrlPlate'">
                      <div class="pdf-pic-wrap">
                        <img
                          v-for="url in getPicUrls(row)"
                          :key="url"
                          :src="url"
                          class="pdf-pic-img"
                          referrerpolicy="no-referrer"
                          @error="onPicElError"
                          @load="onPicElLoad"
                        />
                      </div>
                    </template>
                    <template v-else-if="isMoneyIcon.includes(col.key)">
                      <span v-if="row.data[col.key] !== '' && row.data[col.key] !== null && row.data[col.key] !== undefined">{{ currencySymbol(row.data) }}{{ row.data[col.key] }}</span>
                    </template>
                    <template v-else-if="col.key === 'gmtModified'">{{ formatDateOnly(row.data[col.key]) }}</template>
                    <template v-else>{{ row.data[col.key] }}</template>
                  </td>
                </template>
              </tr>

              <!-- 固定底部内容：第一列为序号，其余列合并 -->
              <template v-for="(item, fIdx) in pdfFooterRows">
                <tr
                  v-if="item.type === 'section'"
                  :key="'footer-section-' + fIdx"
                  class="pdf-footer-section"
                >
                  <td :colspan="displayColumns.length">{{ item.text }}</td>
                </tr>
                <tr
                  v-else
                  :key="'footer-row-' + fIdx"
                  class="pdf-footer-row"
                  :class="{ 'pdf-footer-row-danger': item.danger }"
                >
                  <td class="pdf-footer-no">{{ item.no }}</td>
                  <td :colspan="displayColumns.length - 1" class="pdf-footer-text">{{ item.text }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import {currencySymbolObj, currencySymbolOption } from './js/index'
import {
  listUser
} from "@/api/system/user";
export default {
  name: 'ExcelToPdfTool',
  data() {
    return {
      isCurrencyByComp: false, //是否是通过组件调用进入, 组件调用时使用数据中的.
      fileList: [],
      moneyOptions: currencySymbolOption(), // 币种选项
      dataTimeType: 'zh-CN', // 日期格式
      pickerOptions: {
        shortcuts: [{
          text: '最近一周',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
            picker.$emit('pick', [start, end]);
          }
        }, {
          text: '最近一个月',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
            picker.$emit('pick', [start, end]);
          }
        }, {
          text: '最近三个月',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
            picker.$emit('pick', [start, end]);
          }
        }]
      },
      salespersonOptions: [], // 销售人员选项
      loading: false,
      excelLoading: false, // Excel解析loading状态
      isEqualizing: false,   // 行高均分进行中，期间禁用 PDF/HTML 按钮
      formData: {
        timeData: [], // 新增时间范围字段，默认为当前日期到往前一周
        salesperson1: '',
        salesperson: '',
        email: '',
        whatsApp: '',
        preparedFor: '',
        clientId: '',
        currency: 'USD', // 新增币种字段
        location: 'CN', // 新增发货地点字段，默认为国内直发
        excelFile: null,
        quoterAbbr: '' // 报价员缩写
      },
      rules: {
        salesperson1: [{ required: true, message: '请输入销售人员姓名', trigger: 'blur' }],
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
        ],
        whatsApp: [{ required: true, message: '请输入WhatsApp号码', trigger: 'blur' }],
        preparedFor: [{ required: true, message: '请输入准备对象', trigger: 'blur' }],
        clientId: [{ required: true, message: '请输入客户ID', trigger: 'blur' }],
        currency: [{ required: true, message: '请选择币种', trigger: 'change' }], // 新增币种规则
        location: [{ required: true, message: '请选择发货地点', trigger: 'change' }] // 新增发货地点规则
      },
      rawTableData: [],
      rawTableHeaders: [],
      // 指定要显示的列 - 按图1顺序
      displayColumns: [
        { key: 'styleCode', label: 'Number', class: 'col-number' },
        { key: 'productUrlPlate', label: 'Pic', class: 'col-picture' },
        { key: 'currency', label: 'Currency', class: 'col-currency' },
        { key: 'productFee', label: 'Product Price', class: 'col-price' },
        { key: 'customizeFee', label: 'Customization Fee', class: 'col-customization-fee' },
        { key: 'operateCost', label: 'Operation Fee', class: 'col-operation-fee' },
        { key: 'stepCost', label: 'Renewal Fee', class: 'col-renewal-fee' },
        { key: 'packingFee', label: 'Packing Fee', class: 'col-packing-fee' },
        { key: 'quantity', label: 'Quantity', class: 'col-quantity' },
        { key: 'countryCode', label: 'Shipping Country', class: 'col-shipping-country' },
        { key: 'shippingChannel', label: 'Shipping Channel', class: 'col-shipping-channel' },
        { key: 'tax', label: 'TAX', class: 'col-tax-fee' },
        { key: 'shippingFee', label: 'Shipping Fee', class: 'col-shipping-fee' },
        { key: 'total', label: 'Total Fee', class: 'col-total' },
        { key: 'gmtModified', label: 'Modification Time', class: 'col-gmtModified' },
      ],
      // 需要合并的列配置（key 与 displayColumns 对齐；分组依据始终是 styleCode）
      mergeColumns: ['styleCode', 'productUrlPlate', 'currency', 'productFee', 'customizeFee', 'operateCost', 'stepCost', 'packingFee', 'quantity'],
      mergeColumnsByQuantity: ['customizeFee', 'operateCost', 'stepCost', 'packingFee'],
      // 需要添加货币符号的列
      isMoneyIcon: ['productFee', 'customizeFee', 'operateCost', 'stepCost', 'packingFee', 'tax', 'shippingFee', 'total'],
      // 图片可访问性校验结果缓存：{ url: true/false }
      picValidMap: {},
      // 表格底部固定内容：type='row' -> 第一列序号 + 其余列合并文字；type='section' -> 整行合并的分节标题
      pdfFooterRows: [
        { type: 'row', no: 1, text: 'This quotation is based on the basic packaging. If you change or upgrade the packaging,the cost needsto be updated.' },
        { type: 'row', no: 2, text: 'This quotation does not include remote area charges. Ordersin remote areas are subjectto additional charges.' },
        { type: 'row', no: 3, text: 'Bulk Delivery:3-4 days after payment of bulk. Price for 1 pc.' },
        { type: 'row', no: 4, text: 'The prices of transportin the quotation are based on the weight and dimensionsreceived from the factory and are subjectto changes.' },
        { type: 'row', no: 5, text: 'Address:No.1-39, Jiuyuan Road, JiangganDistrict, Hangzhou, PRC ,310020' },
        { type: 'row', no: 6, text: 'Some of the parcels may require the recipientsto pick them up.' },
        { type: 'row', no: 7, text: 'AccountNumber: 20000013039429/ Account Name: HONGKONGQITONG INTERNATIONALLIMITED / Bank Name: JP MORGANCHASE BANK, N.A.' },
        { type: 'row', no: 8, text: 'If the number of ordersfrom a single store is less than 5 on the same day, an additionalfee of $1 will be charged.' },
        { type: 'row', no: 9, text: 'The declared price in the United States may change according to local customs policies.', danger: true },
        { type: 'section', text: 'Terms and Conditions' },
        { type: 'row', no: 1, text: "Shipping times: The shipping time marked on the quotation is an estimation based on our realshipping time for the past 30 days. There is no guarantee for the shipping time because unpredictablefactors can affect shipping times." },
        { type: 'row', no: 2, text: 'Refunds, resends, and returns: We will offer a full refund or replacementif the products are badly damaged only if pictures or videosthat prove such damage are providedwithin three days after the product is delivered to the final customer. We will offerfree resend service if the customer providesthe correct address. Still, the package was returned to the overseaswarehouse, or the courier companymade a mistake during the delivery. As returning productswould mean more expenses,we do not require our customersto return the productsto our warehouse.' },
        { type: 'row', no: 3, text: "Pricing:Our initial quotation prices are based on the sales volume expectationsas per the client's communication.However, if we can't get to the initialsales volumementioned previously,we will increase the price or stop cooperation. Prices are subjectto change due to fluctuationsin currency exchange,raw material costs, and other factors. However, users will be informed of such changes one week before the changesstart applying." },
        { type: 'row', no: 4, text: 'Payment Methods: Payments can be made through Alibaba Trade Assurance, Payoneer, Transferwise, and Wire Transfers. Note: Paymentsmay be subjectto the following conditions: 1. Payments under $2000 via Alibaba,USD via ACH network and EUR via SEPA network, and wire transfers over $5000 are free of charge. 2. Wire transfers under $5000 are subjectto a $30 charge the customersshall bear 3. Payments over $2000 via Alibabawill be subjectto a 1% charge the customersshall bear.' },
        { type: 'row', no: 5, text: "Payment structure: We require 100% paymentin advance, and we willstop fulfillmentif the customer's balance is negative." },
        { type: 'row', no: 6, text: "Product Details: During the quotation,the clientshould offer the full details of the product, ie. Particularfunctions, if the productis flammable, containsliquid, magnetic parts, etc. When the client receivesthe quotation, it is the client'sresponsibility to confirm that the product on it is the product they are selling." },
        { type: 'row', no: 7, text: 'VAT: The clientshould decide the amount of VAT that we declare to the shipping company,we can recommendthe amount, but the clientshould undertake all the risks of low declaration.' },
        { type: 'row', no: 8, text: 'MOQs: The MOQ for stock purchassis 30 PCS, and the minimum account balance top-up amountis USD 100.' },
      ],
    }
  },
  props:{
    isComponents: {
      type: Boolean,
      default: false,
    }, // 是否是组件
    fileName: {
      type: String,
      default: '导出PDF',
    },
    formInfo:{
      type: Object,
      default: () => {}
    }, // 表单信息
    dataList: {
      type: Array,
      default: () => [],
    }, // 传入的数据
  },
  watch: {
    dataList: {
      immediate: true,
      deep: false,
      handler(val) {
        this.rawTableData = Array.isArray(val) ? val.slice() : [];
        // 校验仅供后续 PDF 生成等场景使用，不影响渲染显示
        this.$nextTick(() => {
          this.validatePicUrls();
        });
      }
    },
    formInfo: {
      handler(val) {
        this.formData = val || {};
      },
      immediate: true,
      deep: true,
    }
  },
  computed: {
    // 处理后的行数据，附带各 mergeColumn 的 rowspan 信息
    // spans[key] = N (>1: 起始行，需 rowspan=N； =1: 不参与合并的起始行；=0: 被合并跳过)
    // 合并规则：先按 styleCode 分组（styleCode 必须完全相同）；
    //          组内每个 mergeColumn 列再按 "上下值完全相同" 进一步切分子段，子段内才合并。
    //          这样可避免 styleCode 相同但同列具体值不一致时被强制合并。
    processedRows() {
      const rows = Array.isArray(this.rawTableData) ? this.rawTableData : [];
      const result = rows.map(r => ({ data: r, spans: {}, mergedPic: undefined }));
      const n = rows.length;
      const sameVal = (a, b) => {
        const va = a === undefined || a === null ? '' : String(a);
        const vb = b === undefined || b === null ? '' : String(b);
        return va === vb;
      };

      let i = 0;
      while (i < n) {
        let j = i + 1;
        const curCode = rows[i] && rows[i].styleCode;
        while (
          j < n &&
          curCode !== undefined && curCode !== null && curCode !== '' &&
          rows[j] && rows[j].styleCode === curCode
        ) {
          j++;
        }
        const groupSize = j - i;
        // 组内 [i, j)：按列分别做"等值连续子段"合并；styleCode 与图片列保持整组合并
        this.mergeColumns.forEach(key => {
          // styleCode 本身：组内一定相同，整组合并
          // 图片列 productUrlPlate：保留旧策略——styleCode 相同即整组合并，URL 拼接去重
          if (key === 'styleCode' || key === 'productUrlPlate') {
            result[i].spans[key] = groupSize;
            for (let k = i + 1; k < j; k++) result[k].spans[key] = 0;
            return;
          }
          const needQuantity = this.mergeColumnsByQuantity.includes(key);
          let a = i;
          while (a < j) {
            let b = a + 1;
            const va = rows[a] ? rows[a][key] : undefined;
            const vqa = rows[a] ? rows[a].quantity : undefined;
            while (
              b < j &&
              sameVal(rows[b] ? rows[b][key] : undefined, va) &&
              (!needQuantity || sameVal(rows[b] ? rows[b].quantity : undefined, vqa))
            ) {
              b++;
            }
            const sub = b - a;
            result[a].spans[key] = sub;
            for (let k = a + 1; k < b; k++) result[k].spans[key] = 0;
            a = b;
          }
        });
        // 图片列：合并组内 URL 拼接、去重（兼容 ; 和英文 , 两种分隔符）
        if (groupSize > 1) {
          const picSet = [];
          for (let k = i; k < j; k++) {
            const raw = rows[k] && rows[k].productUrlPlate;
            if (raw === undefined || raw === null || raw === '') continue;
            String(raw).split(/[;,]/).forEach(u => {
              const v = u.trim();
              if (v && !picSet.includes(v)) picSet.push(v);
            });
          }
          result[i].mergedPic = picSet.join(';');
        }
        i = j;
      }
      return result;
    },
    // 获取货币符号
    currencySymbol() {
      const symbols = currencySymbolObj();
      // if(!this.isCurrencyByComp) {
      //   return (rowItem) => {
      //     return symbols[this.formData.currency] || '$'
      //   }
      //
      // }
      return (rowItem) => {
        if(rowItem && rowItem.currency) {
          return  symbols[rowItem.currency]
        }else {
          return '$'
        }
      }
    },
  },
  created() {
    // 设置默认时间范围
    this.formData.timeData = this.getDefaultTimeRange();
    // 均分行高并发计数器（普通属性，不需要响应式）
    this._equalizingCount = 0;
  },
  mounted() {
    this.getBusinesOptions();
  },
  methods: {
    // 获取业务开发人员列表
    async getBusinesOptions() {
     await listUser({
        pageNum: 1,
        pageSize: 300,
        deptId: 204
      }).then(res=>{
        this.salespersonOptions = res.rows || [];
      })

    },

    // 获取默认时间范围（当前日期到往前一周）
    getDefaultTimeRange() {
      const today = new Date()
      const oneWeekAgo = new Date(today)
      oneWeekAgo.setDate(today.getDate() + 7)
      return [today, oneWeekAgo]
    },

    // 判断列是否属于需合并列
    isMergeColumn(key) {
      return this.mergeColumns.includes(key);
    },

    // 仅保留年月日（兼容 "2026-05-05 14:16:29" / ISO / Date 等）
    formatDateOnly(val) {
      if (val === undefined || val === null || val === '') return '';
      const str = String(val).trim();
      const m = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
      if (m) {
        const mm = m[2].padStart(2, '0');
        const dd = m[3].padStart(2, '0');
        return `${m[1]}-${mm}-${dd}`;
      }
      const d = new Date(str);
      if (!isNaN(d.getTime())) {
        const y = d.getFullYear();
        const mo = String(d.getMonth() + 1).padStart(2, '0');
        const da = String(d.getDate()).padStart(2, '0');
        return `${y}-${mo}-${da}`;
      }
      return str;
    },

    // 获取某行图片列要展示的 url 数组（去重；兼容 ; , 两种分隔符）
    // 不再依赖异步校验结果过滤——校验器与渲染 <img> 的判定可能不一致，
    // 会出现"先显示，后消失"的抖动。这里始终返回全部去重后的 URL，
    // 单张图片若加载失败由 onPicElError 直接就地隐藏 DOM，不触发重渲染。
    getPicUrls(row) {
      const raw = row && row.mergedPic !== undefined ? row.mergedPic : (row && row.data ? row.data.productUrlPlate : '');
      if (raw === undefined || raw === null || raw === '') return [];
      const urls = String(raw)
        .split(/[;,]/)
        .map(s => s.trim())
        .filter(Boolean);
      const unique = [];
      urls.forEach(u => { if (!unique.includes(u)) unique.push(u); });
      return unique;
    },

    // 单张图片加载失败：仅就地隐藏该 <img>，不修改响应式状态，避免整列重渲染抖动
    onPicElError(e) {
      const img = e && e.target;
      if (!img) return;
      img.style.display = 'none';
      img.dataset.loadFailed = '1';
    },

    // 单张图片加载成功：标记一下，方便后续 PDF 生成时筛选可用图片
    onPicElLoad(e) {
      const img = e && e.target;
      if (!img) return;
      img.dataset.loadFailed = '0';
    },

    // 单张图片可访问性校验
    checkImageUrl(url) {
      return new Promise(resolve => {
        if (!url) return resolve(false);
        const img = new Image();
        let done = false;
        const finish = (ok) => {
          if (done) return;
          done = true;
          resolve(ok);
        };
        img.onload = () => finish(true);
        img.onerror = () => finish(false);
        // 超时兜底
        setTimeout(() => finish(false), 8000);
        img.src = url;
      });
    },

    // 批量校验 rawTableData 中所有图片 URL 的可访问性
    async validatePicUrls() {
      const rows = Array.isArray(this.rawTableData) ? this.rawTableData : [];
      const all = new Set();
      rows.forEach(r => {
        const raw = r && r.productUrlPlate;
        if (raw === undefined || raw === null || raw === '') return;
        String(raw).split(/[;,]/).forEach(u => {
          const v = u.trim();
          if (v) all.add(v);
        });
      });
      const tasks = [];
      all.forEach(url => {
        if (this.picValidMap[url] !== undefined) return;
        tasks.push(
          this.checkImageUrl(url).then(ok => {
            this.$set(this.picValidMap, url, !!ok);
          })
        );
      });
      if (tasks.length) await Promise.all(tasks);
    },

    // 等待 pdfContent 内所有图片加载完成（包括失败/超时）以保证打印的内容与预览一致
    waitForPdfImagesLoaded(timeout = 10000) {
      const root = this.$refs.pdfContent;
      if (!root) return Promise.resolve();
      const imgs = Array.from(root.querySelectorAll('img'));
      const tasks = imgs.map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise(resolve => {
          let done = false;
          const finish = () => { if (done) return; done = true; resolve(); };
          img.addEventListener('load', finish, { once: true });
          img.addEventListener('error', finish, { once: true });
          setTimeout(finish, timeout);
        });
      });
      return Promise.all(tasks);
    },

    // 构造打印用的纯 CSS（拍平自下方 <style> 中 .apipdf-tool 下的全部 SCSS 嵌套）
    // 注意：print-js type:'html' 会把 pdfContent 节点直接克隆到 iframe，外层不再有 .apipdf-tool 祖先，
    //       因此这里所有选择器都不再带 .apipdf-tool 前缀，直接以 iframe 内独立样式作用域生效
    buildPrintStyle(pageWidthMm, pageHeightMm, pageMarginPx) {
      return `
        @page { size: ${pageWidthMm}mm ${pageHeightMm}mm; margin: 0; }
        html, body { margin: 0 !important; padding: 0 !important; background: #fff; }
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          color-adjust: exact !important;
          font-size: 13px;
        }
        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; box-sizing: border-box; }

        .pdf-content {
          box-sizing: border-box;
          width: ${pageWidthMm}mm;
          min-width: ${pageWidthMm}mm;
          max-width: ${pageWidthMm}mm;
          background: #fff;
          position: relative;
          margin: 0;
          padding: ${pageMarginPx}px;
          overflow: visible;
        }

        .pdfhead-box {
          width: 100%;
          min-height: 100px;
          background: #FFEFAB;
          box-sizing: border-box;
          border-top: 1px solid #F8CBAD;
          border-left: 1px solid #F8CBAD;
          border-right: 1px solid #F8CBAD;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          align-content: center;
          padding-top: 25px;
          padding-bottom: 20px;
        }
        .pdfhead-img { width: 150px; height: 60px; }
        .pdfhead-box-tit {
          width: 100%;
          text-align: center;
          color: #000001;
          font-weight: 600;
          font-size: 8px;
        }
        .pdfheadbox-tit-mb8 { margin-bottom: 8px; }

        .pdfhead-ul {
          width: 100%;
          box-sizing: border-box;
          display: flex;
          list-style: none;
          padding: 0;
          margin: 0;
          border-left: 1px solid #F8CBAD;
          border-right: 1px solid #F8CBAD;
          border-bottom: 1px solid #F8CBAD;
        }
        .pdfheadul-li-line { border-right: 1px solid #F8CBAD; }
        .pdfhead-ul-li {
          width: 50%;
          box-sizing: border-box;
          padding: 8px 8px;
          font-size: 8px;
        }
        .pdfheadul-li-p { width: 100%; padding: 0; margin: 0 0 3px; }
        .nobottom-border { border-bottom: none; }

        .table-section-outbox {
          position: relative;
          z-index: 9;
          overflow: visible;
          box-sizing: border-box;
          width: 100%;
          min-height: auto;
        }

        .pdf-table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          font-size: 8px;
          color: #000;
          border: 1px solid #F8CBAD;
        }
        .pdf-table th,
        .pdf-table td {
          border: 1px solid #F8CBAD;
          padding: 8px 4px;
          text-align: center;
          vertical-align: middle;
          word-break: break-word;
          box-sizing: border-box;
        }
        .pdf-table thead th {
          font-weight: 600;
          font-size: 8px;
          padding: 10px 4px;
        }
        .pdf-table .pdf-pic-wrap {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }
        .pdf-table .pdf-pic-img {
          width: 45px;
          object-fit: contain;
          display: block;
        }
        .pdf-table .pdftable-th { font-size: 8px; }

        /* 底部固定说明 */
        .pdf-table .pdf-footer-row td {
          text-align: left;
          padding: 6px 8px;
          line-height: 1.4;
        }
        .pdf-table .pdf-footer-row .pdf-footer-no {
          text-align: center;
          width: 30px;
          padding: 6px 4px;
        }
        .pdf-table .pdf-footer-row-danger .pdf-footer-text,
        .pdf-table .pdf-footer-row-danger .pdf-footer-no {
          color: #FF3639;
        }
        .pdf-table .pdf-footer-section td {
          background: #FFEFAB;
          font-weight: 600;
          text-align: center;
          padding: 8px 4px;
        }

        /* 单页输出：仅对不可切割的整块加 break-avoid，避免对每个 td/tr 施加约束导致大数据量分页计算爆炸 */
        .pdfhead-box,
        .pdfhead-ul,
        .pdf-table .pdf-footer-row,
        .pdf-table .pdf-footer-section {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }
        thead { display: table-header-group; }
      `;
    },

    // 等待 iframe 内所有图片加载完成，但有全局硬超时；规避 print-js 内部 polling 永不 resolve 的 bug
    waitIframeImagesWithTimeout(doc, perImageTimeout = 5000, globalTimeout = 8000) {
      const imgs = Array.from(doc.getElementsByTagName('img'));
      if (imgs.length === 0) return Promise.resolve();
      const tasks = imgs.map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise(resolve => {
          let done = false;
          const finish = () => { if (done) return; done = true; resolve(); };
          img.addEventListener('load', finish, { once: true });
          // 失败也立即继续，不阻塞打印
          img.addEventListener('error', finish, { once: true });
          setTimeout(finish, perImageTimeout);
        });
      });
      // 全局兜底：即便 Promise.all 还没结束，也最多等 globalTimeout
      return Promise.race([
        Promise.all(tasks),
        new Promise(resolve => setTimeout(resolve, globalTimeout))
      ]);
    },

    // 自建 iframe 打印：替代 print-js（其 loadIframeImages 在图片失败时会无限轮询导致打印弹框永不弹出）
    // buildCss(pageWidthMm, pageHeightMm) -> 返回完整打印 css，可两次调用：
    //   - 第一次给一个超大临时高度，先在 iframe 内测量真实渲染高度
    //   - 第二次用测量到的真实高度生成最终 @page，确保单页装下且无多余留白
    printViaIframe({ html, buildCss, title }) {
      return new Promise((resolve) => {
        let finished = false;
        const finish = () => { if (finished) return; finished = true; resolve(); };

        const iframe = document.createElement('iframe');
        iframe.setAttribute('aria-hidden', 'true');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        // 给 iframe 一个足够大的可视区域，确保内部布局按真实 210mm 宽度渲染（而不是 0 宽）
        iframe.style.width = '260mm';
        iframe.style.height = '600px';
        iframe.style.border = '0';
        iframe.style.visibility = 'hidden';
        iframe.style.pointerEvents = 'none';
        document.body.appendChild(iframe);

        const cleanup = () => {
          try { document.body.removeChild(iframe); } catch (e) { /* noop */ }
          finish();
        };

        const safeTitle = (title || '').replace(/[<>]/g, '');
        // 第一次注入：超大高度先让内容自然铺开用于测量
        const measureCss = buildCss(210, 4000);
        const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title><style id="__print_style__">${measureCss}</style></head><body>${html}</body></html>`;

        iframe.onload = async () => {
          try {
            const win = iframe.contentWindow;
            const doc = iframe.contentDocument || (win && win.document);
            if (!doc || !win) { cleanup(); return; }

            // 等图片加载，但带硬超时（图片失败/超时也直接继续打印）
            await this.waitIframeImagesWithTimeout(doc, 5000, 8000);

            // 在 iframe 内真实测量 .pdf-content 的渲染高度（与打印环境完全一致：同 DOM 同样式同字体同列宽）
            const target = doc.querySelector('.pdf-content') || doc.body;
            // 强制一次回流
            // eslint-disable-next-line no-unused-expressions
            target.offsetHeight;
            const realHeightPx = Math.max(target.scrollHeight, Math.ceil(target.getBoundingClientRect().height));
            const PX_PER_MM = 96 / 25.4;
            // +2mm 缓冲，吸收最后一行边框/抗锯齿等亚像素差，避免单页溢出被分页
            const contentHeightMm = Math.ceil(realHeightPx / PX_PER_MM) + 2;
            // 最小高度=A4 纸张高度（297mm）：内容少时用标准 A4，内容超出时用真实高度
            const A4_HEIGHT_MM = 297;
            const finalHeightMm = Math.max(contentHeightMm, A4_HEIGHT_MM);

            // 第二次注入：替换为最终 @page 尺寸
            const styleEl = doc.getElementById('__print_style__');
            if (styleEl) styleEl.textContent = buildCss(210, finalHeightMm);

            // 等浏览器应用新样式
            await new Promise(r => setTimeout(r, 50));

            // 监听打印对话框关闭，关闭后 cleanup
            const onAfterPrint = () => { cleanup(); };
            win.addEventListener('afterprint', onAfterPrint, { once: true });
            // 极端情况下 afterprint 不触发的兜底（如某些浏览器/虚拟打印机）：监听主窗口 focus
            const onFocus = () => {
              setTimeout(cleanup, 300);
              window.removeEventListener('focus', onFocus);
            };
            setTimeout(() => window.addEventListener('focus', onFocus), 0);

            try {
              win.focus();
              win.print();
            } catch (e) {
              cleanup();
            }
          } catch (e) {
            cleanup();
          }
        };

        // 用 srcdoc 让 onload 在文档完全可用之后才触发
        iframe.srcdoc = fullHtml;
      });
    },

    // 点击导出PDF按钮：将 #pdfContent 区域生成 PDF（与预览样式&数据完全一致）
    async handleGeneratePDF() {
      if (this.loading) return;
      const root = this.$refs.pdfContent;
      if (!root) {
        this.$message && this.$message.warning('PDF 内容尚未渲染');
        return;
      }
      this.loading = true;
      const originalTitle = document.title;
      try {
        // 1. 等待预览区图片加载（让用户看到的预览不缺图，iframe 打印时还会再次等待）
        await this.waitForPdfImagesLoaded();
        await new Promise(resolve => this.$nextTick(() => resolve()));

        const pageMarginPx = 20; // 视觉留白（作用在 .pdf-content 的 padding 上，而非 @page margin）

        // 2. 设置 documentTitle，多数浏览器会作为「另存为 PDF」时的默认文件名
        const title = (this.fileName && String(this.fileName).trim()) || 'Quotation';
        document.title = title;

        // 3. 直接拼 HTML（一次性 outerHTML，比 print-js 的递归 cloneNode 单节点克隆快得多）
        const html = root.outerHTML;

        // 4. css 用工厂函数：iframe 内会先用临时大高度渲染并测量实际高度，
        //    再用真实高度替换 @page，确保打印渲染高度严格等于纸张高度，
        //    既不被分页，也无多余底部留白。
        const buildCss = (widthMm, heightMm) => this.buildPrintStyle(widthMm, heightMm, pageMarginPx);

        await this.printViaIframe({ html, buildCss, title });
      } catch (e) {
        this.$message && this.$message.error('生成PDF失败：' + (e && e.message ? e.message : e));
      } finally {
        document.title = originalTitle;
        this.loading = false;
      }
    }

  }
}
</script>

<style lang="scss">
.apipdf-tool {
  padding: 20px;
  font-size: 13px;
  .form-card {
    margin-bottom: 20px;
  }

  .excel-loading-text {
    margin-left: 15px;
    color: #409EFF;
    font-size: 14px;

    .el-icon-loading {
      margin-right: 5px;
    }
  }

  .pdf-loading-text {
    margin-left: 15px;
    color: #E6A23C;
    font-size: 14px;
    font-weight: 600;

    .el-icon-loading {
      margin-right: 5px;
    }
  }

  .avatar-uploader {
    ::v-deep .el-upload {
      border: 1px dashed #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      position: relative;
      overflow: hidden;
      width: 120px;
      height: 120px;

      &:hover {
        border-color: #409EFF;
      }
    }

    .avatar-uploader-icon {
      font-size: 28px;
      color: #8c939d;
      width: 120px;
      height: 120px;
      line-height: 120px;
      text-align: center;
    }

    .avatar {
      width: 120px;
      height: 120px;
      display: block;
      object-fit: cover;
    }
  }
  .pdf-content {
    box-sizing: border-box;
    width: 210mm; // 标准A4纸张宽度
    min-width: 210mm; // 确保最小宽度为A4宽度
    max-width: 210mm; // 限制最大宽度为A4宽度
    background: white;
    position: relative;
    margin: 0;
    padding: 0;
    overflow: visible; // 确保内容完全显示
  }
  .pdfhead-box{
    width: 100%;
    min-height: 100px;
    background: #FFEFAB;
    box-sizing: border-box;
    border-top: 1px solid #F8CBAD;
    border-left: 1px solid #F8CBAD;
    border-right: 1px solid #F8CBAD;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-content: center;
    padding-top: 25px;
    padding-bottom: 20px;
  }
  .pdfhead-img{
    width: 150px;
    height: 60px;
  }
  .pdfhead-box-tit{
    width: 100%;
    text-align: center;
    color: #000001;
    font-weight: 600;
    font-size: 8px;
  }
  .pdfheadbox-tit-mb8{
    margin-bottom: 8px;
  }
  .pdfhead-ul{
    width: 100%;
    box-sizing: border-box;
    display: flex;
    list-style: none;
    padding: 0;
    margin: 0;
    border-left: 1px solid #F8CBAD;
    border-right: 1px solid #F8CBAD;
    border-bottom: 1px solid #F8CBAD;
  }
  .pdfheadul-li-line{
    border-right: 1px solid #F8CBAD;
  }
  .pdfhead-ul-li{
    width: 50%;
    box-sizing: border-box;
    padding: 8px 8px;
    font-size: 8px;
  }
  .pdfheadul-li-p{
    width: 100%;
    padding: 0;
    margin: 0 0 3px;
  }
  .nobottom-border{
    border-bottom: none;
  }
  .table-section-outbox{
    position: relative;
    z-index: 9;
    overflow: visible; // 改为visible确保内容完全显示
    box-sizing: border-box;
    width: 100%;
    min-height: auto; // 确保高度自适应
  }
  .pdf-table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 8px;
    color: #000;
    // background: #fff;
    border: 1px solid #F8CBAD;

    th, td {
      border: 1px solid #F8CBAD;
      padding: 8px 4px;
      text-align: center;
      vertical-align: middle;
      word-break: break-word;
      box-sizing: border-box;
    }
    thead th {

      font-weight: 600;
      font-size: 8px;
      padding: 10px 4px;
    }
    .pdf-pic-wrap {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }
    .pdf-pic-img {
      width: 45px;

      object-fit: contain;
      display: block;
    }
    .pdftable-th{
      font-size: 8px;
    }
    // 底部固定说明
    .pdf-footer-row td {
      text-align: left;
      padding: 6px 8px;
      line-height: 1.4;
    }
    .pdf-footer-row .pdf-footer-no {
      text-align: center;
      width: 30px;
      padding: 6px 4px;
    }
    .pdf-footer-row-danger .pdf-footer-text,
    .pdf-footer-row-danger .pdf-footer-no {
      color: #FF3639;
    }
    .pdf-footer-section td {
      background: #FFEFAB;
      font-weight: 600;
      text-align: center;
      padding: 8px 4px;
    }
  }
}

// 响应式
@media print {
  .no-print, nav, footer, aside { display: none !important; }
  .pdf-content{
    width: 100%;
    margin: 0;
    padding: 0;
  }
}
</style>
<style lang="scss">
  .form-card-noshow{
  box-shadow: none !important;
}
</style>


