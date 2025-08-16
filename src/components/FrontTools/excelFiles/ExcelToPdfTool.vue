<template>
  <div class="excel-pdf-tool">
    <el-card class="form-card">
      <div slot="header">
        <span>Excel解析转PDF工具</span>
      </div>

      <!-- 表单部分 -->
      <el-form :model="formData" :rules="rules" ref="form" label-width="150px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="salesperson" prop="salesperson1">
              <el-select v-model="formData.salesperson1" placeholder="请选择销售人员姓名" class="width100" @change="handleSaleChange">
                <el-option
                  v-for="item in salespersonOptions"
                  :key="item.code"
                  :label="item.salesperson"
                  :value="item.code">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="E-mail" prop="email">
              <el-input v-model="formData.email" readonly placeholder="请输入邮箱地址"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="WhatsApp" prop="whatsapp">
              <el-input v-model="formData.whatsapp" readonly placeholder="请输入WhatsApp号码"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Prepared for" prop="preparedFor">
              <el-input v-model="formData.preparedFor" placeholder="请输入准备对象"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Client ID" prop="clientId">
              <el-input v-model="formData.clientId" placeholder="请输入客户ID"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="币种" prop="currency">
              <el-select v-model="formData.currency" placeholder="请选择币种" style="width: 100%">
                <el-option label="美元 (USD - $)" value="USD" />
                <el-option label="欧元 (EUR - €)" value="EUR" />
                <el-option label="英镑 (GBP - £)" value="GBP" />
                <el-option label="日元 (JPY - ¥)" value="JPY" />
                <el-option label="人民币 (CNY - ¥)" value="CNY" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Excel文件" prop="excelFile">
          <el-upload
            class="upload-demo"
            drag
            action="#"
            :limit="1"
            :before-upload="beforeExcelUpload"
            :on-change="handleExcelChange"
            :on-remove="handleExcelRemove"
            :auto-upload="false"
            accept=".xlsx,.xls"
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将Excel文件拖到此处，或<em>点击上传</em></div>
            <div class="el-upload__tip" slot="tip">只能上传.xlsx/.xls文件</div>
          </el-upload>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="generatePDF(false)" :loading="loading" :disabled="excelLoading || rawTableData.length === 0">
            <i class="el-icon-download"></i>
            生成PDF
          </el-button>
          <el-button type="success" @click="generatePDF(true)" :loading="loading" :disabled="excelLoading || rawTableData.length === 0">
            <i class="el-icon-view"></i>
            预览图片
          </el-button>
          <el-button @click="resetForm" :disabled="excelLoading">重置</el-button>
          <span v-if="excelLoading" class="excel-loading-text">
            <i class="el-icon-loading"></i>
            正在解析Excel文件...
          </span>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 预览区域 -->
    <div v-if="groupedTableData.length > 0" class="preview-section" v-show="true">
      <el-card>
        <div slot="header">
          <span>数据预览 (共{{ processedTableData.length }}条记录，按Number分组为{{ groupedTableData.length }}个独立表格)</span>
        </div>
        <div class="preview-tables">
          <div v-for="(group, groupIndex) in groupedTableData" :key="groupIndex" class="preview-group">
            <h4>表格 {{ groupIndex + 1 }} - Number: {{ group.number }} ({{ group.rows.length }}行数据)</h4>
            <div class="merged-info">
              <strong>合并后的数据：</strong>
              <ul>
                <li>Number: {{ group.mergedData.number }}</li>
                <li>Product Picture: {{ group.mergedData.product_picture ? '有图片' : '无图片' }}</li>
                <li>Product Price: {{ formatMoneyValue(group.mergedData.product_price) || '无价格' }}</li>
                <li>Size: {{ group.mergedData.size || '无尺寸' }}</li>
                <li>Quantity: {{ group.mergedData.quantity || '0' }}</li>
              </ul>
            </div>
            <el-table :data="group.rows" border style="width: 100%; margin-bottom: 20px;" size="small">
              <el-table-column
                v-for="column in displayColumns"
                :key="column.key"
                :prop="column.key"
                :label="column.label"
                min-width="100"
                show-overflow-tooltip
              >
                <template slot-scope="scope">
                  <div v-if="column.key === 'product_picture' && scope.row[column.key]">
                    <template v-for="(item, itemIndex) in parseMultipleItems(scope.row[column.key])">
                      <img v-if="isImageUrl(item)"
                           :key="'preview-img-' + itemIndex"
                           :src="getImageUrl(item)"
                           alt="Product"
                           style="max-width: 40px; max-height: 40px; object-fit: cover; border-radius: 4px; display: block; margin-bottom: 2px;"
                           referrerpolicy="no-referrer"
                           @error="$event.target.style.display='none'">
                      <div v-else
                           :key="'preview-text-' + itemIndex"
                           style="font-size: 12px; margin-bottom: 2px;">{{ item }}</div>
                    </template>
                  </div>
                  <div v-else-if="column.key === 'more_details' && scope.row[column.key]">
                    <template v-for="(item, itemIndex) in parseMultipleItems(scope.row[column.key])">
                      <img v-if="isImageUrl(item)"
                           :key="'preview-detail-img-' + itemIndex"
                           :src="getImageUrl(item)"
                           alt="Details"
                           style="max-width: 30px; max-height: 30px; object-fit: contain; border-radius: 4px; display: block; margin-bottom: 2px;"
                           referrerpolicy="no-referrer"
                           @error="$event.target.style.display='none'">
                      <div v-else
                           :key="'preview-detail-text-' + itemIndex"
                           style="font-size: 12px; margin-bottom: 2px;">{{ item }}</div>
                    </template>
                  </div>
                  <span v-else-if="isMoneyIcon.includes(column.key)">{{ formatMoneyValue(scope.row[column.key]) }}</span>
                  <span v-else>{{ scope.row[column.key] || '' }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-card>
    </div>

    <!-- PDF预览 (A4纸张宽度: 210mm) -->
    <div ref="pdfContent" class="pdf-content" v-show="htmlToview">
      <div class="pdf-page">
        <!-- 顶部区域 -->
        <div class="pdf-header">
          <!-- 联系信息行 -->
          <div class="contact-row">
            <div class="contact-info-top">
                          <span class="contact-item-top">
                            <span class="label">Salesperson:</span>
                            <span class="value">{{ formData.salesperson }}</span>
                          </span>
              <span class="contact-item-top">
                            <span class="label">E-mail:</span>
                            <span class="value">{{ formData.email }}</span>
                          </span>
              <span class="contact-item-top">
                            <span class="label">WhatsApp:</span>
                            <span class="value">{{ formData.whatsapp }}</span>
                          </span>
            </div>
          </div>

          <!-- 主标题和内容区域 -->
          <div class="main-header">
            <div class="header-left">
              <h1 class="quotation-title">QUOTATION</h1>
              <div class="quotation-info">
                <div class="info-row">
                  <span class="label">Prepared for:</span>
                  <span class="value">{{ formData.preparedFor }}</span>
                </div>
                <el-divider class="divline"></el-divider>
                <div class="validity-period">
                  <span class="validity-label">Quotation validity period:</span>
                  <span class="validity-value">{{ validityPeriod }}</span>
                </div>
                <div class="client-id-row">
                  <span class="client-label">Client ID:</span>
                  <span class="client-value">{{ formData.clientId }}</span>
                </div>
                <div class="quotation-date">
                  <span class="date-label">Quotation Date:</span>
                  <span class="date-value">{{ quotationDate }}</span>
                </div>
              </div>
            </div>
            <div class="header-right">
              <div class="image-container">
                <!-- 使用默认背景图，不需要额外的图片 -->
              </div>
            </div>
          </div>
        </div>

        <!-- 表格区域 -->
        <div class="table-section-outbox">
          <div class="table-section">
            <!-- 为每个分组生成独立的表格 -->
            <div v-for="(group, groupIndex) in groupedTableData" :key="groupIndex" class="individual-table">
              <div class="table-header-wrapper">
                <div class="table-header">
                  <div class="header-content">
                    <div class="left-section">
                      <div class="product-tag">
                        <span class="tag-text">Product Name</span>
                      </div>
                      <div class="header-text">
                        <div class="table-title">{{ group.mergedData.product_name || group.product_name || 'Product ' + group.number }}

                          <div class="right-section">
                            <img src="./pdfimg/logo.png" referrerpolicy="no-referrer"  class="header-logo" alt="Logo">
                          </div>
                        </div>
                        <el-divider class="tbdivider"></el-divider>
                        <div class="table-subtitle">Detail Pricing</div>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              <div class="table-container">
                <table class="data-table">
                  <thead>
                  <tr>
                    <th class="col-number">Number</th>
                    <th class="col-picture">Product<br>Picture</th>
                    <th class="col-price">Product<br>Price</th>
                    <th class="col-size">Size</th>
                    <th class="col-quantity">Quantity</th>
                    <th class="col-shipping-country">Shipping<br>Country</th>
                    <th class="col-shipping-channel">Shipping<br>Channel</th>
                    <th class="col-tax-fee">Tax<br>Fee</th>
                    <th class="col-packing-fee">Packing<br>Fee</th>
                    <th class="col-customization-fee">Customization<br>fee</th>
                    <th class="col-shipping-fee">Shipping<br>Fee</th>
                    <th class="col-total">Total</th>
                    <th class="col-local-fulfillment">Local<br>Fulfillment<br>(Start from)</th>
                    <th class="col-more-details">More<br>details</th>
                  </tr>
                  </thead>
                  <tbody>
                  <tr v-for="(row, rowIndex) in group.rows" :key="rowIndex">
                    <!-- 合并单元格的列 -->
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" class="col-number merged-cell">
                      {{ group.mergedData.number || (groupIndex + 1) }}
                    </td>
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" class="col-picture merged-cell">
                      <div v-if="group.mergedData.product_picture" class="product-image">
                        <template v-for="(item, itemIndex) in parseMultipleItems(group.mergedData.product_picture)">
                          <img v-if="isImageUrl(item)"
                               :key="'img-' + itemIndex"
                               :src="getImageUrl(item)"
                               alt="Product"
                               referrerpolicy="no-referrer"
                               @error="handleImageError"
                               :style="itemIndex > 0 ? 'margin-top: 2px;' : ''" />
                          <div v-else
                               :key="'text-' + itemIndex"
                               class="product-text"
                               :style="itemIndex > 0 ? 'margin-top: 2px;' : ''">
                            {{ item }}
                          </div>
                        </template>
                      </div>
                      <div v-else class="product-placeholder">
                        <div class="placeholder-box">📦</div>
                      </div>
                    </td>
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" class="col-price merged-cell">
                      {{ formatMoneyValue(group.mergedData.product_price) }}
                    </td>
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" class="col-size merged-cell">
                      {{ group.mergedData.size || '' }}
                    </td>
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" class="col-quantity merged-cell">
                      {{ group.mergedData.quantity || '' }}
                    </td>

                    <!-- 不合并的列，每行显示各自的数据 -->
                    <td class="col-shipping-country">{{ row.shipping_country || '' }}</td>
                    <td class="col-shipping-channel">{{ row.shipping_channel || '' }}</td>
                    <td class="col-tax-fee">{{ formatMoneyValue(row.tax_fee) }}</td>
                    <td class="col-packing-fee">{{ formatMoneyValue(row.packing_fee) }}</td>
                    <td class="col-customization-fee">{{ formatMoneyValue(row.customization_fee) }}</td>
                    <td class="col-shipping-fee">{{ formatMoneyValue(row.shipping_fee) }}</td>
                    <td class="col-total total-cell">{{ formatMoneyValue(row.total) }}</td>
                    <td class="col-local-fulfillment fulfillment-cell">{{ formatMoneyValue(row.local_fulfillment) }}</td>
                    <td class="col-more-details">
                      <div v-if="row.more_details" class="detail-container">
                        <template v-for="(item, itemIndex) in parseMultipleItems(row.more_details)">
                          <div v-if="isImageUrl(item)"
                               :key="'detail-img-' + itemIndex"
                               class="detail-image"
                               :style="itemIndex > 0 ? 'margin-top: 2px;' : ''">
                            <img :src="getImageUrl(item)"
                                 alt="Details"
                                 referrerpolicy="no-referrer"
                                 @error="handleImageError" />
                          </div>
                          <div v-else
                               :key="'detail-text-' + itemIndex"
                               class="detail-text"
                               :style="itemIndex > 0 ? 'margin-top: 2px;' : ''">
                            {{ item }}
                          </div>
                        </template>
                      </div>
                    </td>
                  </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        <div></div>
        <div class="otherboxs">
          <!-- Terms & Conditions -->
          <div class="terms-section">
            <h3>Terms & Conditions</h3>
            <p>Make our warehouse the next Terms & Conditions</p>
            <div class="terms-content">
              <div class="qr-code">
                <div class="qr-placeholder">
                  <div class="qr-inner">
                    <img src="./pdfimg/codebg.png" alt="" class="width100">
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Contact Channels -->
          <div class="contact-section">
            <h3>Contact Channels</h3>
            <div class="contact-content">
              <div class="contact-left">
                <div class="contact-item">
                  <span class="contact-icon contact-icon1"></span>
                  <div class="contact-details">
                    <div class="contact-label">Salesperson:</div>
                    <div class="contact-value">{{ formData.salesperson }}</div>
                  </div>
                </div>
                <div class="contact-item">
                  <span class="contact-icon contact-icon2"></span>
                  <div class="contact-details">
                    <div class="contact-label">E-mail:</div>
                    <div class="contact-value">{{ formData.email }}</div>
                  </div>
                </div>
                <div class="contact-item">
                  <span class="contact-icon contact-icon3"></span>
                  <div class="contact-details">
                    <div class="contact-label">WhatsApp:</div>
                    <div class="contact-value">{{ formData.whatsapp }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Bottom Section -->
          <div class="bottom-section">
            <div class="bottom-bg">
              <div class="bottom-content">
                <h2>Introducing Our<br>Hybrid Fulfillment<br>Solution</h2>
                <p>Seamlessly Combine Global<br>and Local Fulfillment</p>

                <div class="features">
                  <div class="feature-item">
                    <div class="feature-icon feaico1"></div>
                    <span>3-5 Days Delivery</span>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico2"></div>
                    <span>3-4 local $2-3$ Per Parcel</span>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico3"></div>
                    <span>Hybrid Fulfillment</span>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico4"></div>
                    <span>Overseas Tech Warehouse</span>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico5"></div>
                    <span>No extra storage risk - Automatic<br>making Simple Integration</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="viewImgData">
      <img :src="viewImgData" alt="Preview" class="preview-img" />
    </div>
  </div>
</template>

<script>
import ExcelJS from 'exceljs'
import jsPDF from 'jspdf'
import JSZip from 'jszip'
import {uploadImageToOss} from "@/api/ossAli"
import { toPng, toCanvas } from 'html-to-image'
import { BDCodeObj } from './js/index'
export default {
  name: 'ExcelToPdfTool',
  data() {
    return {
      salespersonOptions: BDCodeObj(), // 销售人员选项
      htmlToview: true, // 预览html
      viewImgData: null, // 预览pdfimg
      loading: false,
      excelLoading: false, // Excel解析loading状态
      formData: {
        salesperson1: '',
        salesperson: '',
        email: '',
        whatsapp: '',
        preparedFor: 'Aliss',
        clientId: 'JE520',
        currency: 'USD', // 新增币种字段
        excelFile: null
      },
      rules: {
        salesperson1: [{ required: true, message: '请输入销售人员姓名', trigger: 'blur' }],
        email: [
          { required: true, message: '请输入邮箱地址', trigger: 'blur' },
          { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
        ],
        whatsapp: [{ required: true, message: '请输入WhatsApp号码', trigger: 'blur' }],
        preparedFor: [{ required: true, message: '请输入准备对象', trigger: 'blur' }],
        clientId: [{ required: true, message: '请输入客户ID', trigger: 'blur' }],
        currency: [{ required: true, message: '请选择币种', trigger: 'change' }] // 新增币种规则
      },
      rawTableData: [],
      rawTableHeaders: [],
      // 指定要显示的列 - 按图1顺序
      displayColumns: [
        { key: 'number', label: 'Number', class: 'col-number' },
        { key: 'product_picture', label: 'Product Picture', class: 'col-picture' },
        { key: 'product_price', label: 'Product Price', class: 'col-price' },
        { key: 'size', label: 'Size', class: 'col-size' },
        { key: 'quantity', label: 'Quantity', class: 'col-quantity' },
        { key: 'shipping_country', label: 'Shipping Country', class: 'col-shipping-country' },
        { key: 'shipping_channel', label: 'Shipping Channel', class: 'col-shipping-channel' },
        { key: 'tax_fee', label: 'Tax Fee', class: 'col-tax-fee' },
        { key: 'packing_fee', label: 'Packing Fee', class: 'col-packing-fee' },
        { key: 'customization_fee', label: 'Customization fee', class: 'col-customization-fee' },
        { key: 'shipping_fee', label: 'Shipping Fee', class: 'col-shipping-fee' },
        { key: 'total', label: 'Total', class: 'col-total' },
        { key: 'local_fulfillment', label: 'Local Fulfillment (Start from)', class: 'col-local-fulfillment' },
        { key: 'more_details', label: 'More details', class: 'col-more-details' }
      ],
      // 需要合并的列配置
      mergeColumns: ['number', 'product_picture','product_name', 'product_price', 'size', 'quantity'],
      // 需要添加货币符号的列
      isMoneyIcon: ['product_price', 'tax_fee', 'packing_fee', 'customization_fee', 'shipping_fee', 'total', 'local_fulfillment'],
      // number 对应的 product_name
      numberToProductName: {}, // number 对应的 product_picture
    }
  },
  computed: {
    quotationDate() {
      return new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).replace(/\//g,'')
    },
    validityPeriod() {
      const today = new Date()
      const lastSunday = new Date(today)
      lastSunday.setDate(today.getDate() - today.getDay())

      return `${lastSunday.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).replace(/\//g,'')} - ${this.quotationDate}`
    },
    // 获取货币符号
    currencySymbol() {
      const symbols = {
        'USD': '$',
        'EUR': '€',
        'GBP': '£',
        'JPY': '¥',
        'CNY': '¥'
      }
      return symbols[this.formData.currency] || '$'
    },
    processedTableData() {
      return this.rawTableData.map(row => {
        const processedRow = {};
        this.displayColumns.forEach(column => {
          processedRow[column.key] = row[column.key] || ''
        })
        return processedRow
      })
    },
    // 按number分组并处理合并的数据
    groupedTableData() {
      const groups = []
      const processedData = this.processedTableData

      if (processedData.length === 0) return groups

      // 按number分组
      const numberGroups = {}

      processedData.forEach(row => {
        const number = row.number || 'unknown'
        if (!numberGroups[number]) {
          numberGroups[number] = []
        }
        numberGroups[number].push(row)
      })

      // 为每个number组创建表格数据
      Object.keys(numberGroups).forEach(number => {
        const rowsInGroup = numberGroups[number];
        groups.push({
          number: number,
          rows: rowsInGroup,
          mergedData: this.processMergedRows(rowsInGroup),
          product_name: this.rawTableData.find(row => row.number === number)?.product_name || number,
        })
      })
      return groups
    }
  },
  methods: {
    handleSaleChange(val){
      if(this.salespersonOptions.length > 0){
        const items = this.salespersonOptions.find(item => item.code === val);
        this.formData.salesperson = items.salesperson;
        this.formData.email = items.email;
        this.formData.whatsapp = items.whatsAPP;
      }
    },
    // 标准化字段名：转小写，空格转下划线，去除前后空格
    normalizeFieldName(fieldName) {
      if (!fieldName) return ''
      return String(fieldName)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_')
    },

    beforeExcelUpload(file) {
      const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.type === 'application/vnd.ms-excel'

      if (!isExcel) {
        this.$message.error('只能上传Excel文件!')
        return false
      }
      return false // 阻止自动上传
    },

    handleExcelChange(file) {
      if (file.raw) {
        this.formData.excelFile = file.raw
        this.parseExcel(file.raw)
      }
    },

    // 处理文件移除
    handleExcelRemove() {
      this.formData.excelFile = null
      this.rawTableData = []
      this.rawTableHeaders = []
    },

    // 获取excel图片资源（嵌入型图片）
    async getImgByExcelImgId(binary) {
      try {
        const zip = new JSZip();
        const zipContent = binary;
        const loadedZip = await zip.loadAsync(zipContent);

        // 检查是否存在cellimages.xml文件
        if (!loadedZip.file("xl/cellimages.xml")) {
          console.warn('Excel文件中没有找到cellimages.xml，跳过嵌入型图片处理');
          return {};
        }

        // 提取图片资源
        const cellImagesXml = await loadedZip.file("xl/cellimages.xml").async("text");
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(cellImagesXml, "application/xml");
        const imagesMap = {};
        xmlDoc.querySelectorAll("cellImage").forEach((cellImage) => {
          const name = cellImage.querySelector("cNvPr").getAttribute("name");
          const embed = cellImage.querySelector("blip").getAttribute("r:embed");
          imagesMap[name] = embed;
          console.log('找到嵌入图片:', name, '->', embed);
        });

        // 解析 cellimages.xml.rels 文件，获取rId与图片文件名的映射关系
        if (!loadedZip.file("xl/_rels/cellimages.xml.rels")) {
          console.warn('Excel文件中没有找到cellimages.xml.rels，跳过嵌入型图片处理');
          return {};
        }

        const cellImagesRelsXml = await loadedZip.file("xl/_rels/cellimages.xml.rels").async("text");
        const relsXmlDoc = parser.parseFromString(cellImagesRelsXml, "application/xml");

        const imagePathsMap = {};
        relsXmlDoc.querySelectorAll("Relationship").forEach((relationship) => {
          const id = relationship.getAttribute("Id");
          const target = relationship.getAttribute("Target");
          imagePathsMap[id] = target;
          console.log('图片路径映射:', id, '->', target);
        });

        // 获取图片文件名与DISPIMG图片ID的对应关系
        const dispImgMap = {};
        for (const [dispImgId, embedId] of Object.entries(imagesMap)) {
          const imagePath = imagePathsMap[embedId];
          dispImgMap[dispImgId] = imagePath;
          console.log('DISPIMG映射:', dispImgId, '->', imagePath);
        }

        // 读取图片文件
        const imagesData = {};
        for (const [dispImgId, imagePath] of Object.entries(dispImgMap)) {
          const imageBase64 = await loadedZip.file(`xl/${imagePath}`).async("base64");
          imagesData[dispImgId] = imageBase64;
          console.log('成功读取图片:', dispImgId, '大小:', imageBase64.length, 'bytes');
        }

        console.log('嵌入型图片处理完成，共处理', Object.keys(imagesData).length, '张图片');
        return imagesData;
      } catch (error) {
        console.warn('处理嵌入型图片失败:', error);
        return {};
      }
    },

    // 获取excel中的悬浮图
    async getImgByExcelImgId2(worksheet, workbook) {
      try {
        let headData = worksheet.getRow(1).values.filter(e => {
          return e;
        });
        const regex2 = /（(.*?)）|\((.*?)\)/g;
        headData.forEach((e, i) => {
          if (typeof e !== 'string') {
            e = e + '';
          }
          headData[i] = e.replace(/\s+/g, "_");
          const result = headData[i].replace(regex2, (match, p1, p2) => {
            const content = p1 || p2; // 提取中文或英文括号内的内容
            return `(${content.replace(/_/g, '')})`; // 去除下划线并返回处理后的内容
          });
          headData[i] = this.normalizeFieldName(result);
        });

        const getImgByAddImg = []; // 获取页面中的插入的图片（非嵌套的图片）；
        worksheet.getImages().forEach((image) => {
          // 获取图片位置
          const x = image.model.range.tl.nativeRow;
          const y = image.model.range.tl.nativeCol;
          // 只获取指定列的图片作为插入图片；过滤多余图
          if (x > 0 && headData[y] && (headData[y].toLowerCase() === 'product_picture' || headData[y].toLowerCase() === 'more_details')) { // 排除顶部logo图片
            const obj = {};
            // 获取图片数据
            const imageId = image.imageId;
            const imageData = workbook.model.media.find(m => m.index === imageId);
            obj.x = x + 1;
            obj.y = y + 1;
            const cellsItem = worksheet.getCell(obj.x, obj.y);
            const address = cellsItem.address;
            obj.address = address;
            obj.keyName = headData[y].toLowerCase();
            if (imageData) {
              // 将图片数据转换为Base64
              const base64Data = imageData.buffer.toString('base64');
              let imgs = base64Data;
              obj.imgData = imgs;
              getImgByAddImg.push(obj);
            }
          }
        });
        return getImgByAddImg;
      } catch (error) {
        console.warn('处理悬浮图片失败:', error);
        return [];
      }
    },

    // base64转url地址上传oss
    async base64ToUrl(base64Data, type) {
      if (type === 'object') {
        const objs = {};
        console.log('开始处理嵌入型图片上传，共', Object.keys(base64Data).length, '张');
        for (let i in base64Data) {
          try {
            const url = await uploadImageToOss(`data:image/png;base64,${base64Data[i]}`);
            if (url) {
              objs[i] = url;
              console.log('图片上传成功:', i, '->', url);
            }
          } catch (error) {
            console.warn(`图片上传失败，已跳过: ${i}`, error);
            // 上传失败的图片不添加到结果中，直接跳过
          }
        }
        console.log('嵌入型图片上传完成，成功', Object.keys(objs).length, '张');
        console.log('最终图片映射对象:', objs);
        return objs;
      }
      if (type === 'arr') {
        const arrs = [];
        console.log('开始处理悬浮图片上传，共', base64Data.length, '张');
        for (let i = 0; i < base64Data.length; i++) {
          let items = base64Data[i];
          const objInfo = {};
          objInfo.x = items.x;
          objInfo.y = items.y;
          objInfo.address = items.address;
          objInfo.keyName = items.keyName;

          try {
            const url = await uploadImageToOss(`data:image/png;base64,${items.imgData}`);
            if (url) {
              objInfo.imgData = url;
              arrs.push(objInfo);
              console.log('悬浮图片上传成功:', items.address, items.keyName, '->', url);
            }
          } catch (error) {
            console.warn(`图片上传失败，已跳过: ${items.address}`, error);
            // 上传失败的图片不添加到结果数组中，直接跳过
          }
        }
        console.log('悬浮图片上传完成，成功', arrs.length, '张');
        return arrs;
      }
    },

    async parseExcel(file) {
      this.excelLoading = true // 开始Excel解析loading
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const workbook = new ExcelJS.Workbook()
          await workbook.xlsx.load(e.target.result)

          // 获取第一个工作表
          const worksheet = workbook.worksheets[0]
          if (!worksheet) {
            this.$message.error('Excel文件中没有找到工作表!')
            return
          }

          // 图片处理，添加错误处理确保程序继续运行
          let imgDataList2 = {};
          let imgDataList3 = [];

          try {
            const imgDataList = await this.getImgByExcelImgId(e.target.result); // excel解析得到的图片
            imgDataList2 = await this.base64ToUrl(imgDataList, 'object'); // base64转url
          } catch (error) {
            console.warn('处理嵌入型图片失败，已跳过:', error);
            this.$message.warning('部分嵌入型图片处理失败，已跳过');
          }

          try {
            const imgDataByXf = await this.getImgByExcelImgId2(worksheet, workbook); // 获取excel悬浮图片
            imgDataList3 = await this.base64ToUrl(imgDataByXf, 'arr'); // base64转url
          } catch (error) {
            console.warn('处理悬浮图片失败，已跳过:', error);
            this.$message.warning('部分悬浮图片处理失败，已跳过');
          }

          // 将工作表转换为二维数组
          const rows = []
          worksheet.eachRow((row, rowNumber) => {
            const rowData = []
            row.eachCell((cell, colNumber) => {
              let cellValue = cell.value

              // 处理不同类型的单元格值
              if (cellValue !== null && cellValue !== undefined) {
                if (typeof cellValue === 'object') {
                  if (cellValue.text) {
                    // 富文本对象
                    cellValue = cellValue.text
                  } else if (cellValue.result !== undefined) {
                    // 公式对象 - 保留原始对象，不要只取result
                    // 这样我们可以后续提取DISPIMG公式中的ID
                    cellValue = cellValue
                  } else if (cellValue instanceof Date) {
                    // 日期对象
                    cellValue = cellValue.toLocaleDateString()
                  } else if (cellValue.richText && Array.isArray(cellValue.richText)) {
                    // 富文本数组
                    cellValue = cellValue.richText.map(item => item.text).join('');
                  } else {
                    // 其他对象类型，尝试转换为字符串
                    cellValue = String(cellValue)
                  }
                }
                // 对于字符串类型，保持原样
                if (typeof cellValue === 'string') {
                  rowData[colNumber - 1] = cellValue.trim()
                } else {
                  // 对于对象类型（如公式），保留原对象
                  rowData[colNumber - 1] = cellValue
                }
              } else {
                rowData[colNumber - 1] = ''
              }
            })
            rows.push(rowData)
          })

          if (rows.length === 0) {
            this.$message.error('Excel文件为空!')
            return
          }

          // 获取表头
          const headerRow = rows[0]
          const headers = headerRow.map(header => {
            // 处理表头，如果是对象则取字符串值
            if (typeof header === 'object' && header.result !== undefined) {
              return this.normalizeFieldName(header.result || '')
            }
            return this.normalizeFieldName(header || '')
          })

          if (headers.length === 0) {
            this.$message.error('Excel文件表头为空!')
            return
          }

          this.rawTableHeaders = headers

          // 处理数据行
          const dataRows = []
          for (let i = 1; i < rows.length; i++) {
            const row = rows[i]
            const rowData = {}
            let hasData = false

            headers.forEach((header, index) => {
              const cellValue = row[index] || ''
              rowData[header] = cellValue
              if (cellValue !== '' && cellValue !== null && cellValue !== undefined) {
                hasData = true
              }
            })

            // 只添加有数据的行
            if (hasData) {
              dataRows.push(rowData)
            }
          }

          // 处理图片(嵌入型图片) - 改进的逻辑
          dataRows.forEach((row, rowIndex) => {
            // 处理 product_picture 字段
            if (row.product_picture && typeof row.product_picture === 'object') {
              try {
                // 检查是否有公式
                if (row.product_picture.formula && row.product_picture.formula.includes('DISPIMG')) {
                  // 从公式中提取ID: =DISPIMG("ID_717301FF894341C9949CF2DF0DF72837",1)
                  const idMatch = row.product_picture.formula.match(/DISPIMG\s*\(\s*["""]([^"""]+)["""]/)
                  if (idMatch && idMatch[1]) {
                    const imageId = idMatch[1]
                    console.log('提取到product_picture图片ID:', imageId)
                    // 在imgDataList2中查找对应的URL
                    row.product_picture = imgDataList2[imageId] || ''
                    if (!row.product_picture) {
                      console.warn(`未找到ID为${imageId}的图片URL`)
                    }
                  } else {
                    console.warn('无法从公式中提取图片ID:', row.product_picture.formula)
                    row.product_picture = ''
                  }
                } else if (row.product_picture.result && typeof row.product_picture.result === 'string' && row.product_picture.result.includes('DISPIMG')) {
                  // 从result中提取ID
                  const idMatch = row.product_picture.result.match(/DISPIMG\s*\(\s*["""]([^"""]+)["""]/)
                  if (idMatch && idMatch[1]) {
                    const imageId = idMatch[1]
                    console.log('从result提取到product_picture图片ID:', imageId)
                    row.product_picture = imgDataList2[imageId] || ''
                  } else {
                    row.product_picture = ''
                  }
                } else {
                  // 如果不是DISPIMG公式，取result值
                  row.product_picture = row.product_picture.result || ''
                }
              } catch (error) {
                console.warn('处理product_picture图片失败，已设为空:', error);
                row.product_picture = ''
              }
            }

            // 处理 more_details 字段
            if (row.more_details && typeof row.more_details === 'object') {
              try {
                // 检查是否有公式
                if (row.more_details.formula && row.more_details.formula.includes('DISPIMG')) {
                  // 从公式中提取ID: =DISPIMG("ID_717301FF894341C9949CF2DF0DF72837",1)
                  const idMatch = row.more_details.formula.match(/DISPIMG\s*\(\s*["""]([^"""]+)["""]/)
                  if (idMatch && idMatch[1]) {
                    const imageId = idMatch[1]
                    console.log('提取到more_details图片ID:', imageId)
                    // 在imgDataList2中查找对应的URL
                    row.more_details = imgDataList2[imageId] || ''
                    if (!row.more_details) {
                      console.warn(`未找到ID为${imageId}的图片URL`)
                    }
                  } else {
                    console.warn('无法从公式中提取图片ID:', row.more_details.formula)
                    row.more_details = ''
                  }
                } else if (row.more_details.result && typeof row.more_details.result === 'string' && row.more_details.result.includes('DISPIMG')) {
                  // 从result中提取ID
                  const idMatch = row.more_details.result.match(/DISPIMG\s*\(\s*["""]([^"""]+)["""]/)
                  if (idMatch && idMatch[1]) {
                    const imageId = idMatch[1]
                    console.log('从result提取到more_details图片ID:', imageId)
                    row.more_details = imgDataList2[imageId] || ''
                  } else {
                    row.more_details = ''
                  }
                } else {
                  // 如果不是DISPIMG公式，取result值
                  row.more_details = row.more_details.result || ''
                }
              } catch (error) {
                console.warn('处理more_details图片失败，已设为空:', error);
                row.more_details = ''
              }
            }

            // 处理其他对象类型的字段，取result值
            Object.keys(row).forEach(key => {
              if (key !== 'product_picture' && key !== 'more_details' && typeof row[key] === 'object' && row[key] && row[key].result !== undefined) {
                row[key] = row[key].result
              }
            })
          })

          // 处理悬浮图片 - 改进多图片处理逻辑
          imgDataList3.forEach((item, index) => {
            dataRows.forEach((row, i) => {
              if (item.x - 2 === i) { // 假设数据从第2行开始
                if (!row[item.keyName] || typeof row[item.keyName] !== 'string') {
                  row[item.keyName] = '';
                }
                // 使用分号分隔多张图片
                if (item.imgData) {
                  row[item.keyName] = row[item.keyName] ? row[item.keyName] + ';' + item.imgData : item.imgData;
                }
              }
            })
          })

          // 处理合并逻辑 - 填充空的number字段
          this.fillMergedNumbers(dataRows)

          this.rawTableData = dataRows

          if (dataRows.length > 0) {
            this.$message.success(`Excel文件解析成功! 共${dataRows.length}行数据，识别到${headers.length}个字段`)
            console.log('解析后的数据:', dataRows)
          } else {
            this.$message.error('Excel文件中没有找到有效数据!')
          }

        } catch (error) {
          this.$message.error('Excel文件解析失败: ' + error.message)
          console.error('Excel parsing error:', error)
        } finally {
          this.excelLoading = false // 结束Excel解析loading
        }
      }
      reader.readAsArrayBuffer(file)
    },

    // 填充合并的number字段
    fillMergedNumbers(dataRows) {
      // 第一步：填充空的number字段
      let lastValidNumber = ''

      for (let i = 0; i < dataRows.length; i++) {
        const row = dataRows[i]

        if (row.number && row.number.toString().trim() !== '') {
          // 如果当前行有number值，更新lastValidNumber
          lastValidNumber = row.number.toString().trim()
          row.number = lastValidNumber
        } else if (lastValidNumber !== '') {
          // 如果当前行没有number值，但前面有number值，则使用前面的number
          row.number = lastValidNumber
        }
      }

      // 第二步：为相同number的行填充其他合并字段的空值
      const numberGroups = {}

      // 按number分组
      dataRows.forEach((row, index) => {
        const number = row.number || 'unknown'
        if (!numberGroups[number]) {
          numberGroups[number] = []
        }
        numberGroups[number].push({ row, index })
      })

      // 为每个number组填充合并字段
      Object.keys(numberGroups).forEach(number => {
        const group = numberGroups[number]

        this.mergeColumns.forEach(columnKey => {
          if (columnKey !== 'number') {
            // 找到该组中第一个有值的字段
            let masterValue = ''
            for (const item of group) {
              if (item.row[columnKey] && item.row[columnKey].toString().trim() !== '') {
                masterValue = item.row[columnKey].toString().trim()
                break
              }
            }

            // 将该值填充到组内所有空的字段
            if (masterValue !== '') {
              group.forEach(item => {
                if (!item.row[columnKey] || item.row[columnKey].toString().trim() === '') {
                  item.row[columnKey] = masterValue
                }
              })
            }
          }
        })
      })

      console.log('填充合并字段后的数据:', dataRows)
    },

    // 预加载图片到浏览器缓存
    async preloadImages() {
      const imageUrls = new Set()

      // 收集所有图片URL
      this.groupedTableData.forEach(group => {
        if (group.mergedData.product_picture && this.isValidImageUrl(group.mergedData.product_picture)) {
          imageUrls.add(group.mergedData.product_picture)
        }

        group.rows.forEach(row => {
          if (row.more_details && this.isValidImageUrl(row.more_details)) {
            imageUrls.add(row.more_details)
          }
        })
      })

      console.log('开始预加载', imageUrls.size, '张图片...')

      // 预加载所有图片
      const preloadPromises = Array.from(imageUrls).map(url => {
        return new Promise((resolve) => {
          const img = new Image()
          // 不设置crossOrigin避免跨域问题

          const timeout = setTimeout(() => {
            console.warn('图片预加载超时:', url.substring(0, 100) + '...')
            resolve()
          }, 10000)

          img.onload = () => {
            clearTimeout(timeout)
            console.log('图片预加载成功:', url.substring(0, 100) + '...')
            resolve()
          }

          img.onerror = (error) => {
            clearTimeout(timeout)
            console.error('图片预加载失败:', url.substring(0, 100) + '...', error)
            resolve()
          }

          img.src = url
        })
      })

      await Promise.all(preloadPromises)
      console.log('图片预加载完成')
    },

    async generatePDF(isPreview = false) {
      // 验证表单
      const valid = await this.$refs.form.validate().catch(() => false)
      if (!valid) {
        this.$message.error('请完善表单信息!')
        return
      }

      if (this.rawTableData.length === 0) {
        this.$message.error('请先上传Excel文件!')
        return
      }

      this.loading = true

      try {
        // 大数据量时显示详细进度
        if (this.rawTableData.length > 100) {
          this.$message.info(`正在处理 ${this.rawTableData.length} 条数据，请耐心等待...`)
        }

        // 先预加载所有图片
        await this.preloadImages()

        // 显示PDF内容用于截图，使用标准A4宽度
        const pdfElement = this.$refs.pdfContent

        // 创建一个完全独立的高分辨率渲染容器
        const tempContainer = document.createElement('div')
        const containerWidth = 1588 // 使用2倍A4宽度确保高清渲染 (794 * 2)
        tempContainer.style.cssText = `
          position: absolute;
          top: -99999px;
          left: 0;
          width: ${containerWidth}px;
          height: auto;
          margin: 0;
          padding: 0;
          border: none;
          background: white;
          font-family: 'Arial', sans-serif;
          box-sizing: border-box;
          overflow: visible;
          z-index: -9999;
          pointer-events: none;
          transform: scale(1);
          zoom: 1;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          text-rendering: optimizeLegibility;
        `
        document.body.appendChild(tempContainer)

        // 将PDF元素移动到临时容器中
        const originalParent = pdfElement.parentNode
        const originalNextSibling = pdfElement.nextSibling
        tempContainer.appendChild(pdfElement)

        // 重置PDF元素样式，使用高分辨率尺寸
        pdfElement.style.cssText = `
          display: block !important;
          position: relative !important;
          top: 0 !important;
          left: 0 !important;
          width: ${containerWidth}px !important;
          min-width: ${containerWidth}px !important;
          max-width: ${containerWidth}px !important;
          height: auto !important;
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
          box-sizing: border-box !important;
          overflow: visible !important;
          transform: scale(1) !important;
          zoom: 1 !important;
          visibility: visible !important;
          opacity: 1 !important;
          background: white !important;
          font-family: 'Arial', sans-serif !important;
          -webkit-font-smoothing: antialiased !important;
          -moz-osx-font-smoothing: grayscale !important;
          text-rendering: optimizeLegibility !important;
          font-feature-settings: "kern" 1 !important;
        `

        // 等待DOM更新
        await this.$nextTick()

        // 多次等待确保图片完全加载
        console.log('开始等待图片加载...')
        await this.waitForImages(pdfElement)

        // 额外等待时间确保图片和底部内容渲染完成
        await new Promise(resolve => setTimeout(resolve, 5000))
        console.log('图片和内容加载等待完成')

        // 强制触发重排以确保所有内容都被正确计算
        pdfElement.style.display = 'none'
        pdfElement.offsetHeight // 强制重排
        pdfElement.style.display = 'block'
        await this.$nextTick()

        // 再次检查图片状态
        const images = pdfElement.querySelectorAll('img')
        let loadedCount = 0
        let totalCount = images.length

        images.forEach((img, index) => {
          if (img.complete && img.naturalWidth > 0) {
            loadedCount++
            console.log(`图片 ${index + 1} 加载成功:`, img.src.substring(0, 100) + '...')
          } else {
            console.warn(`图片 ${index + 1} 加载失败:`, img.src.substring(0, 100) + '...')
          }
        })

        console.log(`图片加载统计: ${loadedCount}/${totalCount} 张图片加载成功`)

        // 强制刷新布局计算
        pdfElement.offsetHeight // 触发重新计算

        // 获取精确的内容尺寸 - 使用高分辨率
        const rect = pdfElement.getBoundingClientRect()
        const actualWidth = containerWidth // 使用高分辨率宽度
        const actualHeight = pdfElement.scrollHeight || pdfElement.offsetHeight || rect.height

        console.log('=== 内容尺寸详细检查 ===')
        console.log('- 设置的CSS宽度:', pdfElement.style.width)
        console.log('- scrollWidth:', pdfElement.scrollWidth)
        console.log('- scrollHeight:', pdfElement.scrollHeight)
        console.log('- clientWidth:', pdfElement.clientWidth)
        console.log('- clientHeight:', pdfElement.clientHeight)
        console.log('- offsetWidth:', pdfElement.offsetWidth)
        console.log('- offsetHeight:', pdfElement.offsetHeight)
        console.log('- getBoundingClientRect:', rect.width, 'x', rect.height)
        console.log('- 最终使用尺寸:', actualWidth, 'x', actualHeight)

        // 使用精确的高度计算
        const fullHeight = actualHeight

        console.log('=== PDF元素信息 ===')
        console.log('- 固定宽度:', actualWidth, 'px')
        console.log('- 内容高度:', fullHeight, 'px')
        console.log('- 宽高比:', (fullHeight / actualWidth).toFixed(4))

        // 使用html-to-image生成高清晰度canvas
        console.log('开始使用html-to-image生成canvas...')
        console.log('元素尺寸:', {
          offsetWidth: pdfElement.offsetWidth,
          offsetHeight: pdfElement.offsetHeight,
          scrollWidth: pdfElement.scrollWidth,
          scrollHeight: pdfElement.scrollHeight
        })

        // 根据数据量动态调整像素比，大幅提升清晰度
        const dataCount = this.rawTableData.length
        let pixelRatio = 4 // 默认使用4倍像素比确保清晰度
        if (dataCount > 200) {
          pixelRatio = 6 // 大数据量时使用6倍像素比
          console.log('检测到大数据量(', dataCount, '条)，使用6倍像素比提升质量')
        } else if (dataCount > 50) {
          pixelRatio = 5 // 中等数据量使用5倍像素比
          console.log('检测到中等数据量(', dataCount, '条)，使用5倍像素比')
        } else {
          console.log('检测到少量数据(', dataCount, '条)，使用4倍像素比')
        }

        // 使用精确尺寸生成高清图片
        console.log('=== html-to-image配置 ===')
        console.log('- 目标宽度:', actualWidth, 'px')
        console.log('- 目标高度:', fullHeight, 'px')
        console.log('- 像素比:', pixelRatio)
        console.log('- 数据条数:', dataCount)

        // 使用toCanvas方法直接生成超高清canvas
        console.log('使用toCanvas方法生成超高清Canvas...')
        const canvas = await toCanvas(pdfElement, {
          backgroundColor: '#ffffff',
          pixelRatio: pixelRatio, // 根据数据量动态调整像素比
          quality: 1.0, // 始终使用最高质量
          width: actualWidth, // 使用精确的A4宽度
          height: fullHeight, // 使用实际内容高度
          canvasWidth: actualWidth * pixelRatio, // Canvas实际宽度
          canvasHeight: fullHeight * pixelRatio, // Canvas实际高度
          style: {
            // 强制超高质量渲染
            imageRendering: 'high-quality',
            imageRendering: '-webkit-optimize-contrast',
            imageRendering: 'crisp-edges',
            webkitFontSmoothing: 'antialiased',
            mozOsxFontSmoothing: 'grayscale',
            textRendering: 'optimizeLegibility',
            fontFeatureSettings: '"kern" 1, "liga" 1',
            // 确保图片和文字都不被压缩
            imageCompression: 'none',
            // 强制高分辨率文字渲染
            fontSmooth: 'always',
            textSizeAdjust: 'none',
            // 禁用任何缩放
            zoom: '1',
            transform: 'scale(1)',
            // 确保精确像素对齐
            webkitTransform: 'translateZ(0)',
            backfaceVisibility: 'hidden'
          },
          // 禁用任何内部压缩和优化
          skipFonts: false,
          useCORS: true,
          allowTaint: false,
          // Canvas特定的超高质量选项
          filter: (node) => {
            // 过滤掉可能影响质量的元素
            if (node.tagName === 'SCRIPT' || node.tagName === 'STYLE') {
              return false
            }
            return true
          },
          // 确保所有文本都以最高质量渲染
          includeQueryParams: true,
          fetchRequestInit: {
            mode: 'cors',
            credentials: 'same-origin'
          }
        }).catch(error => {
          console.error('toCanvas生成失败，尝试使用toPng备用方案:', error)
          // 如果toCanvas失败，使用toPng作为备用方案
          return toPng(pdfElement, {
            backgroundColor: '#ffffff',
            pixelRatio: pixelRatio,
            quality: 1.0,
            width: actualWidth,
            height: fullHeight,
            canvasWidth: actualWidth * pixelRatio,
            canvasHeight: fullHeight * pixelRatio,
            style: {
              imageRendering: 'high-quality',
              imageRendering: '-webkit-optimize-contrast',
              webkitFontSmoothing: 'antialiased',
              mozOsxFontSmoothing: 'grayscale',
              textRendering: 'optimizeLegibility',
              fontFeatureSettings: '"kern" 1'
            },
            skipFonts: false,
            useCORS: true,
            allowTaint: false
          }).then(dataUrl => {
            // 将dataUrl转换为canvas
            return new Promise((resolve, reject) => {
              const img = new Image()
              img.onload = () => {
                const canvas = document.createElement('canvas')
                const ctx = canvas.getContext('2d')
                canvas.width = img.naturalWidth
                canvas.height = img.naturalHeight
                ctx.drawImage(img, 0, 0)
                resolve(canvas)
              }
              img.onerror = (error) => {
                console.error('图片加载失败:', error)
                reject(new Error('图片转Canvas失败'))
              }
              img.src = dataUrl
            })
          })
        })

        console.log('Canvas生成成功，使用方法: toCanvas (更高清晰度)')

        console.log('Canvas生成完成，尺寸:', canvas.width, 'x', canvas.height)
        console.log('Canvas与目标尺寸对比:')
        console.log('- 目标尺寸:', actualWidth * pixelRatio, 'x', fullHeight * pixelRatio, `(${pixelRatio}倍像素比)`)
        console.log('- 实际Canvas:', canvas.width, 'x', canvas.height)
        console.log('- 尺寸匹配:', canvas.width === actualWidth * pixelRatio && canvas.height === fullHeight * pixelRatio)

        // 清理临时容器并恢复原始位置
        if (originalNextSibling) {
          originalParent.insertBefore(pdfElement, originalNextSibling)
        } else {
          originalParent.appendChild(pdfElement)
        }
        document.body.removeChild(tempContainer)

        // 完全清除所有内联样式，恢复到原始状态
        pdfElement.removeAttribute('style')

        // 使用PNG格式获得最佳清晰度（测试预览）
        const imgData2222 = canvas.toDataURL('image/png', 1.0) // 使用PNG格式，最高质量
        this.viewImgData = imgData2222;
        this.htmlToview = false;

        // 如果只是预览，直接返回
        if (isPreview) {
          this.$message.success('图片预览生成成功!')
          return
        }
        // 使用超高DPI计算A4纸张尺寸（确保最佳清晰度）
        const dpi = dataCount > 100 ? 600 : 450 // 大数据量使用600 DPI，小数据量使用450 DPI
        console.log('使用超高DPI:', dpi, '(数据条数:', dataCount, ')')
        const a4WidthPx = Math.round(210 * dpi / 25.4) // 210mm转换为像素
        const a4HeightPx = Math.round(297 * dpi / 25.4) // 297mm转换为像素

        console.log('A4标准尺寸(像素):', a4WidthPx, 'x', a4HeightPx)

        // 计算内容高度，保持A4宽度
        const contentAspectRatio = canvas.height / canvas.width
        const finalWidth = a4WidthPx
        const finalHeight = Math.round(finalWidth * contentAspectRatio)

        console.log('最终PDF尺寸(像素):', finalWidth, 'x', finalHeight)

        // 计算mm尺寸
        const finalWidthMm = 210 // A4宽度
        const finalHeightMm = Math.round(finalWidthMm * contentAspectRatio)

        // 创建PDF，使用自定义尺寸以适应内容高度，启用高质量模式
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm', // 使用mm单位
          format: [finalWidthMm, finalHeightMm], // 使用计算出的实际尺寸而不是固定的A4格式
          compress: false, // 禁用PDF压缩以保持最佳质量
          precision: 16 // 使用高精度浮点数
        })

        console.log('PDF页面尺寸(mm):', finalWidthMm, 'x', finalHeightMm)

        // 使用PNG格式获得最佳清晰度，确保无损质量
        const imgData = canvas.toDataURL('image/png', 1.0)
        console.log('原始图片数据大小:', Math.round(imgData.length / 1024), 'KB')
        console.log('Canvas原始尺寸:', canvas.width, 'x', canvas.height)

        // 将canvas内容添加到PDF，使用无压缩模式保持最佳质量
        // 对于大数据量，使用SLOW模式确保最佳质量；小数据量使用MEDIUM平衡性能
        const compressionMode = dataCount > 100 ? 'NONE' : 'MEDIUM'
        console.log('使用压缩模式:', compressionMode)

        // 添加图片到PDF，使用精确的像素映射
        pdf.addImage(imgData, 'PNG', 0, 0, finalWidthMm, finalHeightMm, undefined, compressionMode)

        console.log('图片已按A4标准宽度添加到PDF')
        console.log('最终PDF文件信息:')
        console.log('- 页面尺寸:', finalWidthMm + 'mm x ' + finalHeightMm + 'mm')
        console.log('- 图片分辨率:', canvas.width + 'x' + canvas.height)
        console.log('- 像素密度:', Math.round(canvas.width / (finalWidthMm / 25.4)), 'DPI')
        console.log('- 压缩模式:', compressionMode)

        // 下载PDF
        const fileName = `Quotation_${this.formData.clientId}_${Date.now()}.pdf`
        pdf.save(fileName)

        // 显示成功信息和质量提示
        const qualityInfo = dataCount > 100 ? '(已优化为高质量模式)' : ''
        this.$message.success(`PDF生成成功！${qualityInfo}`)

        // PDF生成成功后恢复状态
        this.viewImgData = null
        this.htmlToview = true

      } catch (error) {
        this.$message.error('PDF生成失败!')
        console.error('PDF generation error:', error)
      } finally {
        this.loading = false
      }
    },

    // 改进的等待图片加载完成方法
    waitForImages(element) {
      const images = element.querySelectorAll('img');
      console.log('找到', images.length, '张图片需要等待加载')

      const promises = Array.from(images).map((img, index) => {
        return new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            console.log(`图片 ${index + 1} 已加载完成:`, img.src.substring(0, 100) + '...')
            resolve()
          } else {
            console.log(`等待图片 ${index + 1} 加载:`, img.src.substring(0, 100) + '...')

            // 不设置crossOrigin属性避免跨域问题

            const timeout = setTimeout(() => {
              console.warn(`图片 ${index + 1} 加载超时:`, img.src.substring(0, 100) + '...')
              resolve()
            }, 15000) // 15秒超时

            img.onload = () => {
              clearTimeout(timeout)
              console.log(`图片 ${index + 1} 加载成功:`, img.src.substring(0, 100) + '...')
              resolve()
            }

            img.onerror = (error) => {
              clearTimeout(timeout)
              console.error(`图片 ${index + 1} 加载失败:`, img.src.substring(0, 100) + '...', error)
              resolve()
            }
          }
        })
      })

      return Promise.all(promises)
    },

    resetForm() {
      this.$refs.form.resetFields()
      this.formData.excelFile = null
      this.rawTableData = []
      this.rawTableHeaders = []
      this.excelLoading = false // 重置Excel loading状态
    },

    getImageUrl(url) {
      if (!url) return '';

      // 如果已经是完整的URL
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
      }

      // 如果是相对路径或文件名，可以在这里添加处理逻辑
      // 例如：拼接基础URL
      return url;
    },

    handleImageError(event) {
      console.log('图片加载失败:', event.target.src);
      // 设置默认占位图片
      event.target.style.display = 'none';
      const placeholder = event.target.parentNode;
      if (placeholder) {
        placeholder.innerHTML = '<div class="placeholder-box">📷</div>';
        placeholder.className = 'product-placeholder';
      }
    },

    // 检查是否为有效的图片URL
    isValidImageUrl(url) {
      if (!url) return false;
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
      const lowerUrl = url.toLowerCase();
      return imageExtensions.some(ext => lowerUrl.includes(ext)) || url.startsWith('http');
    },

    // 处理合并的行数据
    processMergedRows(group) {
      if (group.length === 0) return {}

      const mergedRow = {}
      const firstRow = group[0]

      this.displayColumns.forEach(column => {
        const key = column.key
        if (this.mergeColumns.includes(key)) {
          // 需要合并的列
          if (key === 'number') {
            mergedRow[key] = firstRow[key]
          } else if (key === 'product_picture') {
            // 收集所有非空的图片URL，用分号连接
            const validPictures = group
              .map(row => row[key])
              .filter(pic => pic && pic.trim() !== '')

            if (validPictures.length > 0) {
              // 如果有多个图片，合并它们（去重）
              const allPictures = validPictures.join(';').split(';')
                .map(pic => pic.trim())
                .filter(pic => pic !== '')
              const uniquePictures = [...new Set(allPictures)]
              mergedRow[key] = uniquePictures.join(';')
            } else {
              mergedRow[key] = ''
            }
          } else if (key === 'product_price') {
            // 取第一个非空的价格
            const validPrice = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validPrice ? validPrice[key] : ''
          } else if (key === 'size') {
            // 取第一个非空的尺寸
            const validSize = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validSize ? validSize[key] : ''
          } else if (key === 'quantity') {
            // 数量求和
            const totalQuantity = group.reduce((sum, row) => {
              const qty = parseFloat(row[key]) || 0
              return sum + qty
            }, 0)
            mergedRow[key] = totalQuantity > 0 ? totalQuantity.toString() : ''
          } else {
            mergedRow[key] = firstRow[key] || ''
          }
        } else {
          // 不需要合并的列，取第一个非空值
          const validValue = group.find(row => row[key] && row[key] !== '')
          mergedRow[key] = validValue ? validValue[key] : ''
        }
      })

      return mergedRow
    },

    formatMoneyValue(value) {
      if (value === null || value === undefined || value === '' || value === '0' || value === 0) {
        return ''
      }

      // 如果值已经包含货币符号，直接返回
      if (typeof value === 'string' && (value.includes('$') || value.includes('€') || value.includes('£') || value.includes('¥'))) {
        return value
      }

      const numericValue = parseFloat(value)
      if (isNaN(numericValue) || numericValue === 0) {
        return ''
      }

      return `${this.currencySymbol}${numericValue.toFixed(2)}`
    },

    // 处理多图片/文本字符串，按分号分割为数组
    parseMultipleItems(value) {
      if (!value || typeof value !== 'string') {
        return []
      }
      return value.split(';').filter(item => item.trim() !== '')
    },

    // 判断是否为图片URL
    isImageUrl(url) {
      if (!url || typeof url !== 'string') return false
      return url.includes('http://') || url.includes('https://') || this.isValidImageUrl(url)
    }
  }
}
</script>

<style lang="scss" scoped>
.excel-pdf-tool {
  padding: 20px;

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

  .preview-section {
    margin-top: 20px;

    .preview-tables {
      max-height: 500px;
      overflow-y: auto;

      .preview-group {
        margin-bottom: 30px;

        h4 {
          color: #1e4d72;
          font-weight: 600;
          margin-bottom: 10px;
          padding-bottom: 5px;
          border-bottom: 2px solid #f7931e;
        }

        .merged-info {
          background: #f8f9fa;
          padding: 10px 15px;
          border-radius: 6px;
          margin-bottom: 15px;
          border-left: 4px solid #007bff;

          strong {
            color: #007bff;
            display: block;
            margin-bottom: 8px;
          }

          ul {
            margin: 0;
            padding-left: 20px;

            li {
              margin-bottom: 4px;
              font-size: 13px;
              color: #495057;
            }
          }
        }
      }
    }
  }

  // PDF预览区域样式
  .pdf-preview-container {
    display: flex;
    justify-content: center;
    padding: 20px;
    background: #f5f5f5;

    .pdf-content {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      border-radius: 8px;
      overflow: hidden;
    }
  }
}

// PDF样式 - 使用高分辨率A4纸张宽度
.pdf-content {
  width: 420mm; // 使用2倍A4纸张宽度确保高清渲染
  min-width: 420mm; // 确保最小宽度
  max-width: 420mm; // 限制最大宽度
  background: white;
  font-family: 'Arial', 'Microsoft YaHei', 'PingFang SC', sans-serif;
  position: relative;
  margin: 0;
  padding: 0;
  box-sizing: border-box;

  // 超高清晰度渲染设置
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  font-feature-settings: "kern" 1, "liga" 1;
  image-rendering: high-quality;
  image-rendering: -webkit-optimize-contrast;
  image-rendering: crisp-edges;

  // 强制硬件加速和高质量渲染
  backface-visibility: hidden;
  transform: translateZ(0);
  will-change: transform;

  // 确保文字清晰
  font-smooth: always;
  -webkit-text-size-adjust: none;
  text-size-adjust: none;

  // 禁用任何压缩或优化
  image-orientation: from-image;

  .pdf-page {
    width: 100%;
    padding: 0;
    margin: 0;
    min-height: auto; // 高度自适应内容
    position: relative;
    overflow: visible; // 确保内容完全显示
    box-sizing: border-box;
  }

  // 顶部区域样式
  .pdf-header {
    padding: 0; // 移除所有padding，让背景图完全覆盖
    position: relative;
    z-index: 2;
    background: url("./pdfimg/quotation-02.png") no-repeat top center;
    background-size: 100% 100%;
    height: 550px;

    // 联系信息行
    .contact-row {
      position: absolute;
      top: 40px; // 根据设计图调整位置
      left: 40px;
      right: 50px;
      margin-bottom: 0;

      .contact-info-top {
        display: flex;
        justify-content: space-between;
        width: 75%;
        .contact-item-top {
          font-size: 12px; // 根据设计图调整字体大小
          color: #666;
          display: flex;
          align-items: center;

          .label {
            font-weight: 600;
            color: #666;
            margin-right: 3px;
          }

          .value {
            font-weight: 400;
            color: #666;
            border-bottom: 1px solid #666;
            padding-bottom: 3px;
            min-width: 35px;
            display: inline-block;
          }
        }
      }
    }

    // 主标题区域
    .main-header {
      position: absolute;
      top: 120px; // 根据设计图调整位置
      left: 40px;
      right: 50px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;

      .header-left {
        flex: 1;
        max-width: 400px; // 限制左侧内容宽度

        .quotation-title {
          font-size: 92px; // 使用2倍字体大小适应高分辨率
          font-weight: 900;
          color: #2c3e50;
          margin: 0 0 60px 0;
          line-height: 0.9;
          text-transform: uppercase;
          letter-spacing: -4px;
          // 高清文字渲染
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          text-rendering: optimizeLegibility;
        }

        .quotation-info {
          .info-row {
            font-size: 18px;
            display: flex;
            align-items: center;

            .label {
              font-weight: 600;
              margin-right: 10px;
              color: #2c3e50;
            }

            .value {
              font-weight: 700;
              color: #2c3e50;
              font-size: 20px;
            }
          }
          .divline{
            margin: 2px 0;
            width: 80%;
            background-color: rgba(0,0,0,0.3);
          }
          .validity-period {
            margin: 0 0 13px;
            font-size: 13px;

            .validity-label {
              color: #666;
              font-weight: 500;
            }

            .validity-value {
              color: #666;
              font-weight: 400;
              margin-left: 8px;
            }
          }

          .client-id-row {
            margin: 13px 0 0;
            font-size: 16px;
            display: flex;
            align-items: center;

            .client-label {
              font-weight: 700;
              color: #F3C31D;
              margin-right: 10px;
            }

            .client-value {
              font-weight: 700;
              color: #F3C31D;
              font-size: 18px;
            }
          }

          .quotation-date {
            margin-top: 20px;
            display: flex;
            align-items: center;

            .date-label {
              font-size: 14px;
              color: white;
              font-weight: 600;
              background: url("./pdfimg/quotation-04.png") no-repeat center / cover;
              background-size: 100% 100%;
              padding: 4px 16px;
              margin-right: 0px;
              box-sizing: border-box;
              border: none;
            }

            .date-value {
              background: url("./pdfimg/quotation-03.png") no-repeat center / cover;
              background-size: 100% 100%;
              color: white;
              padding: 6px 25px;
              font-weight: 600;
              font-size: 16px;
              box-sizing: border-box;
              border: none;
            }
          }
        }
      }

      .header-right {
        flex: 0 0 auto;
        margin-left: 30px;

        .image-container {
          // 图片容器为空，完全使用背景图
          width: 200px;
          height: 200px;
          position: relative;
        }
      }
    }
  }


  // 表格区域样式
  .table-section-outbox{
    position: relative;
    top: -85px;
    background: #FFFFFF;
    z-index: 9;
    border-top-left-radius: 40px;
    border-top-right-radius: 40px;
    overflow: visible; // 改为visible确保内容完全显示
    box-sizing: border-box;
    padding-top: 30px;
    width: 100%;
    min-height: auto; // 确保高度自适应
  }
  .table-section {
    margin: 0 0 15px; // 移除左右边距，只保留底部边距
    padding: 0; // 确保无内边距
    width: 100%; // 确保占满全宽
    box-sizing: border-box;
  }

  .individual-table {
    margin-bottom: 20px; // 进一步减少间距
    page-break-inside: avoid;
    page-break-after: auto;


    &:last-child {
      margin-bottom: 0;
    }

    // 每个表格尽量在新页面开始（如果空间不足）
    &:not(:first-child) {
      page-break-before: auto;
    }

    .table-header-wrapper {
      background: white;
      border-radius: 8px 8px 0 0;
      overflow: hidden;
    }

    .table-header {
      background: white;
      color: #2c3e50;
      padding: 10px 15px; // 进一步减少padding
      position: relative;

      .header-content {
        position: relative;
        z-index: 2;
        .left-section {
          .product-tag {
            width: 120px;
            background: url("./pdfimg/quotation-06.png") no-repeat center / cover;
            background-size: 100% 100%;
            color: white;
            padding: 4px 8px 4px 16px; // 进一步减少padding
            font-size: 10px; // 进一步减小字体
            text-transform: uppercase;
            letter-spacing: 0.5px;

            .tag-text {
              margin-left: 8px;
              text-transform: uppercase;
            }
          }

          .header-text {
            .table-title {
              font-size: 18px; // 进一步减小字体
              font-weight: 800;
              margin-bottom: 2px; // 进一步减少间距
              color: #2c3e50;
              letter-spacing: -0.5px;
              position: relative;
            }
            .right-section {
              position: absolute;
              right: 0;
              top: 0;
              .header-logo {
                width: 60px; // 进一步减小logo尺寸
                height: auto;
                opacity: 0.8;
              }
            }
            .tbdivider{
              margin: 5px 0 12px;
              background-color: #ffffff;
              border-top: 1px dashed #D4D4D4;
            }
            .table-subtitle {
              font-size: 16px; // 进一步减小字体
              color: #2c3e50;
              font-weight: 700;
            }
          }
        }


      }
    }

    .table-container {
      background: white;
      overflow: visible; // 改为visible，让表格完全显示
      width: 100%;
      box-sizing: border-box;
      padding: 0 15px; // 添加内边距
    }

    .data-table {
      width: 100%;
      min-width: 100%; // 使用100%宽度，让表格自适应
      border-collapse: separate;
      border-spacing: 0;
      font-size: 7px; // 进一步减小字体以节省空间
      table-layout: fixed; // 固定表格布局，确保列宽按比例分配
      box-sizing: border-box;
      border-bottom: 1px solid #B7D1E2;

      // 表格高清晰度设置
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-feature-settings: "kern" 1;

      th {
        background: linear-gradient(0, #084876, #27679B);
        font-weight: 700;
        color: white;
        padding: 12px 4px; // 使用2倍padding适应高分辨率
        box-sizing: border-box;
        text-align: center;
        font-size: 12px; // 使用2倍字体大小适应高分辨率
        text-transform: uppercase;
        letter-spacing: 0.2px; // 调整字母间距
        line-height: 1.2; // 调整行高
        position: relative;
        white-space: nowrap; // 防止文字换行
        // 高清文字渲染
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;
        &::after {
          content: '';
          position: absolute;
          bottom: -3px; // 位置在th底部外侧
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 5px solid #084876;
          z-index: 10;
        }


        &:first-child {
          border-left: 1px solid #1e4d72; // 确保左边框
        }

        &:last-child {
          border-right: 1px solid #1e4d72; // 确保右边框
        }

        // 使用百分比分配列宽，确保14列总和为100%
        &.col-number {
          width: 5%; // 较小的列
          border-right: 1px solid #B7D1E2;
        }
        &.col-picture {
          width: 6%; // 图片列稍大
          border-right: 1px solid #B7D1E2;
        }
        &.col-price {
          width: 7%; // 价格列
          border-right: 1px solid #B7D1E2;
        }
        &.col-size {
          width: 5%; // 较小的列
          border-right: 1px solid #B7D1E2;
        }
        &.col-quantity {
          width: 6%; // 数量列
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-country {
          width: 8%; // 国家列稍大
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-channel {
          width: 8%; // 渠道列稍大
          border-right: 1px solid #B7D1E2;
        }
        &.col-tax-fee {
          width: 6%; // 税费列
          border-right: 1px solid #B7D1E2;
        }
        &.col-packing-fee {
          width: 7%; // 包装费列
          border-right: 1px solid #B7D1E2;
        }
        &.col-customization-fee {
          width: 8%; // 定制费列稍大
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-fee {
          width: 7%; // 运费列
          border-right: 1px solid #B7D1E2;
        }
        &.col-total {
          width: 7%; // 总计列
          background: #F4C41E;
          color: white;
          font-weight: 800;
          // 强烈悬浮效果
          transform: scale(1.1) translateY(-2px); // 放大10%并向上移动
          box-shadow: 0 6px 12px rgba(0, 0, 0, 0.25), 0 3px 6px rgba(0, 0, 0, 0.15); // 增强阴影效果
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2)); // 添加滤镜阴影作为备选
          z-index: 10;
          position: relative;
          &::after {
            content: '';
            position: absolute;
            bottom: -3px; // 向下移动更多，确保可见
            left: 50%;
            transform: translateX(-50%) scale(1.2); // 放大箭头并居中
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 5px solid #F4C41E; // 向下的箭头，使用金黄色，加大尺寸
            z-index: 999; // 设置非常高的层级
            pointer-events: none; // 确保不影响交互
          }
        }
        &.col-local-fulfillment {
          width: 10%; // 本地履行列最大
          background: linear-gradient(0, #2D986F, #86D3B0);
          color: white;
          border-right: 1px solid #B7D1E2;
          font-weight: 800;
          &::after {
            border-top: 5px solid #2D986F !important; // 箭头颜色与绿色背景匹配
            z-index: 15 !important; // 确保箭头在最上层
          }
        }
        &.col-more-details {
          width: 10%; // 详情列较大
          //background: #B7D1E2;
        }
      }

      td {
        padding: 20px 8px; // 使用2倍padding适应高分辨率
        text-align: center;
        border-right: 2px solid #B7D1E2; // 使用2倍边框宽度
        border-bottom: 0;
        border-top: 0;
        border-top: none; // 移除顶部边框，避免与表头重叠
        vertical-align: middle;
        font-size: 14px; // 使用2倍字体大小适应高分辨率
        position: relative;
        word-break: break-all;
        // 高清文字渲染
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;
        font-feature-settings: "kern" 1;

        &.merged-cell {
          vertical-align: middle;
          background: #f8f9fa;
          border-left: 1px solid #B7D1E2; // 合并单元格使用蓝色左边框
          border-right: 1px solid #B7D1E2; // 合并单元格使用蓝色右边框
          border-top: none;
          font-weight: 600;
        }
        &.merged-cell:first-child{
          border-left: 1px solid #B7D1E2; // 合并单元格使用蓝色左边框
        }
        &.merged-cell:not(first-child){
          border-left: none;
        }

        &.total-cell {
          font-weight: 700;
          color: #1D5488;
          border-left: 1px solid #B7D1E2; // 使用统一的边框颜色
          border-right: 0 !important;
          border-top: none;
          // 强烈悬浮效果
          transform: scale(1.1) translateY(1px); // 放大10%并向上移动
          box-shadow: 0 5px 8px rgba(0, 0, 0, 0.10), 0 1px 6px rgba(0, 0, 0, 0.1);
          //filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2)); // 添加滤镜阴影作为备选
          z-index: 10;
          position: relative;
        }
        &.total-cell:not(first-child){
          border-left: none;
        }

        &.fulfillment-cell {
          background: #d1ecf1;
          font-weight: 700;
          color: #0c5460;
          border-left: 0 !important; // 使用统一的边框颜色
          border-right: 1px solid #B7D1E2;
          border-top: none;
        }
        &.fulfillment-cell:not(first-child){
          border-left: none;
        }

        .product-image {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 2px;

          img {
            width: 90%;
            // 高质量图片渲染设置
            image-rendering: high-quality;
            image-rendering: -webkit-optimize-contrast;
            image-rendering: crisp-edges;
            -webkit-backface-visibility: hidden;
            backface-visibility: hidden;
            // 确保图片不被压缩
            object-fit: contain;
            max-width: 100%;
            height: auto;
          }

          .product-text {
            font-size: 12px; // 使用2倍字体大小
            color: #495057;
            text-align: center;
            line-height: 1.2;
            max-width: 90%;
            word-break: break-word;
            // 高清文字渲染
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
            text-rendering: optimizeLegibility;
          }
        }

        .product-placeholder {
          display: flex;
          justify-content: center;
          align-items: center;

          .placeholder-box {
            width: 16px; // 进一步减小尺寸
            height: 16px;
            background: #f8f9fa;
            border: 1px dashed #ced4da; // 减小边框宽度
            border-radius: 3px; // 稍微减小圆角
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px; // 稍微减小字体
            color: #6c757d;
          }
        }

        .detail-container {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 2px;
        }

        .detail-image {
          display: flex;
          justify-content: center;
          align-items: center;

          img {
            max-width: 100%;
            height: auto;
            // 高质量图片渲染设置
            image-rendering: high-quality;
            image-rendering: -webkit-optimize-contrast;
            image-rendering: crisp-edges;
            -webkit-backface-visibility: hidden;
            backface-visibility: hidden;
            object-fit: contain;
          }
        }

        .detail-text {
          display: flex;
          justify-content: center;
          align-items: center;

          img {
            width: 70%;
          }
        }

        .detail-text {
          font-size: 12px; // 使用2倍字体大小
          color: #495057;
          font-weight: 600;
          text-align: center;
          line-height: 1.2;
          // 高清文字渲染
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          text-rendering: optimizeLegibility;
        }
      }

      tbody tr {
        &:nth-child(odd) {
          td {
            background: #ffffff;
          }
        }

        &:nth-child(even) {
          td {
            background: #DFEEF9;
          }
          .col-total{
            background: #FDF4D7;
          }
        }

        &:last-child td {
          border-bottom: none;

        }
      }
    }
  }

  .otherboxs{
    background: url("./pdfimg/quotation-05.png")no-repeat;
    background-size: 100% 45%;
    background-position: 100% 25%;
  }
  // Terms & Conditions样式
  .terms-section {
    margin: 0 20px 25px; // 减少左右边距从40px到20px
    text-align: center;

    h3 {
      font-size: 48px;
      margin-bottom: 8px;
      font-weight: 700;
    }

    p {
      padding: 0 !important;
      margin-top: 0 !important;
      font-size: 13px;
      color: #1C5388;
      font-weight: 700;
      margin-bottom: 25px;
    }

    .terms-content {
      display: flex;
      justify-content: center;
      align-items: flex-start;
      gap: 50px;

      .qr-code {
        .qr-placeholder {
          width: 100px;
          height: 100px;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;

          .qr-inner {
            color: #1e4d72;
            font-size: 12px;
            font-weight: 600;
            text-align: center;
            line-height: 1.2;
          }
        }
      }

    }
  }

  // Contact Channels样式
  .contact-section {
    margin: 0 20px 25px; // 减少左右边距从40px到20px
    text-align: left; // 改为左对齐
    h3 {
      font-size: 24px;
      margin-bottom: 30px;
      color: #333;
      font-weight: 700;
      text-align: center;
    }

    .contact-content {
      .contact-left {
        padding: 0;
        display: flex;
        align-items: flex-start;
        justify-content: flex-start;
        flex-direction: column; // 垂直排列
        gap: 20px;

        .contact-item {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0;

          .contact-icon {
            margin-right: 8px;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            display: inline-block;
            background-color: #f7931e; // 橙色背景
          }

          .contact-icon1{
            background: url("./pdfimg/quotation-07.png") no-repeat center / cover;
            background-size: 100% 100%;
          }
          .contact-icon2{
            background: url("./pdfimg/quotation-08.png") no-repeat center / cover;
            background-size: 100% 100%;
          }
          .contact-icon3{
            background: url("./pdfimg/quotation-09.png") no-repeat center / cover;
            background-size: 100% 100%;
          }

          .contact-details {
            width: 268px;
            display: flex;
            flex-direction: row; // 改为横向排列
            align-items: center;
            gap: 2px;

            .contact-label {
              display: inline-block;
              width: 108px;
              font-weight: 600;
              color: #1e4d72; // 蓝色
              font-size: 16px;
              margin-bottom: 0;
              white-space: nowrap;
            }

            .contact-value {
              width: calc(100% - 108px);
              color: #1e4d72; // 蓝色
              font-size: 16px;
              font-weight: 400;
              border-bottom: 2px solid #1e4d72; // 蓝色下划线
              padding-bottom: 2px;
              min-width: 150px;
              display: inline-block;
            }
          }
        }
      }
    }
  }

  // Bottom Section样式
  .bottom-section {
    margin-top: 0; // 改为0确保不会被推到视图外
    position: relative;
    clear: both; // 确保清除浮动
    width: 100%; // 确保占满全宽
    .bottom-bg {
      background: url('./pdfimg/quotation-10.png')no-repeat center / cover;
      background-size: 100% 100%;
      border-radius: 0;
      overflow: hidden;
      position: relative;
      height: 580px;

      .bottom-content {
        position: relative;
        z-index: 2;
        color: white;
        padding: 25px 0 40px 85px;
        box-sizing: border-box;

        h2 {
          font-size: 36px;
          margin-bottom: 10px;
          font-weight: 600;
          line-height: 1.5;
          text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }

        p {
          font-size: 18px;
          font-weight: 500;
          letter-spacing: 1px;
          margin-bottom: 30px;
          opacity: 0.95;
          line-height: 1.3;
        }

        .features {
          .feature-item {
            display: flex;
            align-items: center;
            margin-bottom: 15px;
            font-size: 14px;

            &:last-child {
              margin-bottom: 0;
            }

            .feature-icon {
              margin-right: 15px;
              font-size: 18px;
              width: 28px;
              height: 20px;
              flex-shrink: 0;
            }
            .feaico1{
              background: url("./pdfimg/quotation-11.png") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico2{
              background: url("./pdfimg/quotation-12.png") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico3{
              background: url("./pdfimg/quotation-13.png") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico4{
              background: url("./pdfimg/quotation-14.png") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico5{
              background: url("./pdfimg/quotation-15.png") no-repeat center / cover;
              background-size: 100% 100%;
            }

            span {
              font-weight: 600;
              line-height: 1.3;
            }
          }
        }
      }
    }
  }
}

// 预览图片样式
.preview-img {
  max-width: 100%;
  height: auto;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin: 20px 0;
}

// 响应式
@media print {
  .pdf-content {
    width: 100%;
    margin: 0;
    padding: 0;
  }
}
</style>
