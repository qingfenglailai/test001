<template>
  <div class="excel-pdf-tool">
    <el-card class="form-card" :class="isComponents?'form-card-noshow':''">
      <div slot="header" v-if="!isComponents">
        <span>生成新版报价单小工具</span>
      </div>

      <!-- 表单部分 -->
      <el-form :model="formData"  ref="form" label-width="200px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="BD" prop="salesperson1">
              <el-select v-model="formData.salesperson1" placeholder="请选择销售人员姓名" class="width100" @change="handleSaleChange" :disabled="isPreviewOnly">
                <el-option
                  v-for="(item, index) in salespersonOptions"
                  :key="index"
                  :label="item.userName"
                  :value="item.userId">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="E-mail" prop="email">
              <el-input v-model="formData.email" placeholder="请输入邮箱地址" :disabled="isPreviewOnly"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="WhatsApp" prop="whatsApp">
              <el-input v-model="formData.whatsApp" placeholder="请输入WhatsApp号码" :disabled="isPreviewOnly"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="Prepared for" prop="preparedFor">
              <el-input v-model="formData.preparedFor" placeholder="请输入准备对象" :disabled="isPreviewOnly"></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Client ID" prop="clientId">
              <el-input v-model="formData.clientId" placeholder="请输入客户ID" :disabled="isPreviewOnly"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="!isCurrencyByComp">
            <el-form-item label="币种" prop="currency">
              <el-select v-model="formData.currency" placeholder="请选择币种" style="width: 100%" :disabled="isPreviewOnly">
                <el-option
                  v-for="(item,index) in moneyOptions" :key="index"
                  :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Location" prop="location">
              <el-select v-model="formData.location" placeholder="请选择发货地点" style="width: 100%" @change="handleChangeLocation" :disabled="isPreviewOnly">
                <el-option label="国内直发" value="CN" />
                <el-option label="海外仓" value="US" />
                <el-option label="大货" value="DH" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Quotation validity period" prop="clientId">
              <el-date-picker
                v-model="formData.timeData"
                type="daterange"
                align="right"
                unlink-panels
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                class="width100"
                :disabled="isPreviewOnly"
                :picker-options="pickerOptions">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="Excel文件" prop="excelFile" v-if="!isComponents">
          <el-upload
            ref="uploadForm"
            class="upload-demo"
            drag
            action="#"
            :multiple="false"
            :file-list="fileList"
            :before-upload="beforeExcelUpload"
            :on-change="handleExcelChange"
            :on-remove="handleExcelRemove"
            :auto-upload="false"
            :disabled="loading"
            accept=".xlsx,.xls"
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">将Excel文件拖到此处，或<em>点击上传</em></div>
            <div class="el-upload__tip" slot="tip">只能上传.xlsx/.xls文件</div>
          </el-upload>
        </el-form-item>

        <el-form-item v-if="!isPreviewOnly">
          <!--          :disabled="excelLoading || rawTableData.length === 0 || loading"-->
          <el-button type="success" @click="handleGeneratePDFByLocation" :loading="loading" :disabled="loading || isEqualizing">
            <i class="el-icon-printer"></i>
            {{ loading ? '生成中...' : isEqualizing ? '排版中...' : '生成PDF' }}
          </el-button>
          <el-button v-if="isDev" type="primary" @click="handlePreviewByLocation" :loading="previewLoading" :disabled="loading || isEqualizing || previewLoading">
            <i class="el-icon-view"></i>
            {{ previewLoading ? '加载中...' : '导出预览' }}
          </el-button>
<!--          <el-button type="success" @click="handleGenerateHtml" :loading="loading" :disabled="loading || isEqualizing">-->
<!--            <i class="el-icon-printer"></i>-->
<!--            {{ loading ? '生成中...' : isEqualizing ? '排版中...' : '生成HTML' }}-->
<!--          </el-button>-->
          <el-button @click="resetForm" :disabled="excelLoading || loading || isEqualizing">重置</el-button>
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

    <!-- 导出预览弹窗 -->
    <el-dialog
      title="导出预览"
      :visible.sync="previewDialogVisible"
      fullscreen
      :before-close="closePreviewDialog"
      custom-class="pdf-preview-dialog"
    >
      <div class="pdf-preview-wrapper">
        <div v-if="!previewLoading && previewPageCount > 1" class="pdf-preview-toolbar">
          <el-button size="small" icon="el-icon-arrow-left" :disabled="previewCurrentPage <= 0" @click="previewPrevPage">
            上一页
          </el-button>
          <span class="pdf-preview-page-indicator">{{ previewCurrentPage + 1 }} / {{ previewPageCount }}</span>
          <el-button size="small" :disabled="previewCurrentPage >= previewPageCount - 1" @click="previewNextPage">
            下一页
            <i class="el-icon-arrow-right el-icon--right"></i>
          </el-button>
        </div>
        <div class="pdf-preview-container">
          <div v-if="previewLoading" class="pdf-preview-loading">
            <i class="el-icon-loading"></i>
            <span>正在生成预览，请稍候...</span>
          </div>
          <iframe
            v-else
            ref="previewIframe"
            class="pdf-preview-iframe"
            :srcdoc="previewHtmlContent"
            frameborder="0"
            scrolling="auto"
            @load="onPreviewIframeLoad"
          ></iframe>
        </div>
      </div>
    </el-dialog>

    <!-- PDF内容 (A4纸张宽度: 210mm) -->
    <h3>{{ formData.location }}</h3>

    <!--国内直发-->
    <div ref="pdfContent" :class="['pdf-content', { 'pdf-content--landscape': isBigpage }]" v-show="formData.location === 'CN'">
      <div class="pdf-page">
        <!-- 顶部区域 -->
        <div class="pdf-header">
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
              <!-- 联系信息行 -->
              <div class="contact-row">
                <div class="contact-info-top">
                   <div class="contact-item-top">
                      <span class="label">BD:</span>
                      <span class="value">{{ formData.salesperson }}</span>
                    </div>
                   <div class="contact-item-top">
                      <span class="label">Quotation by:</span>
                      <span class="value">{{ formData.quoterAbbr }}</span>
                    </div>
                   <div class="contact-item-top">
                      <span class="label">E-mail:</span>
                      <span class="value">{{ formData.email }}</span>
                    </div>
                   <div class="contact-item-top">
                      <span class="label">WhatsApp:</span>
                      <span class="value">{{ formData.whatsApp }}</span>
                    </div>
                </div>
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
                        <div class="table-title">
                          <div class="table-title-p1">{{ group.mergedData.product_name || group.product_name || 'Product ' + group.number }}</div>
                          <div class="right-section">
                            <img src="./pdfimg/logo.svg" referrerpolicy="no-referrer"  class="header-logo" alt="Logo">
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
                    <th class="col-number" columKey="number">Number</th>
                    <th class="col-picture" columKey="product_picture">Product<br>Picture</th>
                    <th class="col-size" columKey="size">Size</th>
                    <th class="col-price" columKey="product_price">Product<br>Price</th>
                    <th class="col-quantity" columKey="quantity">Quantity</th>
                    <th class="col-shipping-country" columKey="shipping_country">Shipping<br>Country</th>
                    <th class="col-shipping-channel" columKey="shipping_channel">Shipping<br>Channel</th>
                    <th class="col-tax-fee" columKey="tax_fee">Tax<br>Fee</th>
                    <th class="col-packing-fee" columKey="packing_fee">Packing<br>Fee</th>
                    <th class="col-customization-fee" columKey="customization_fee">Customization<br>fee</th>
                    <th class="col-oversize-fee" v-if="formInfo.isOverSizeFeeFlg" columKey="oversize_fee">Oversize<br>Fee</th>
                    <th class="col-misc-other-fee" v-if="formInfo.isOtherFeeFlg" columKey="eu_process_cost">EU Process<br>Cost</th>
                    <th class="col-shipping-fee" columKey="shipping_fee">Shipping<br>Fee</th>
                    <th class="col-total" columKey="total">Total</th>
                    <th class="col-local-fulfillment" columKey="local_fulfillment">Local<br>Fulfillment<br>(Start from)</th>
                    <th class="col-more-details" columKey="more_details">More<br>details</th>
                  </tr>
                  </thead>
                  <tbody>
                  <tr v-for="(row, rowIndex) in group.rows" :key="rowIndex">
                    <!-- Number列 - 总是合并整个表格 -->
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" :class="['col-number', 'merged-cell', getRowZebraClass(group, rowIndex, 'shipping_country')]" coluKey="number">
                      {{ group.mergedData.number || (groupIndex + 1) }}
                    </td>

                    <!-- Product Picture列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'product_picture', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'product_picture')"
                        :class="[getMergedCellClass(row, 'product_picture', 'col-picture'), getRowZebraClass(group, rowIndex, 'shipping_country')]" coluKey="product_picture">
                      <div v-if="row.product_picture" class="product-image">
                        <template v-for="(item, itemIndex) in parseMultipleItems(row.product_picture)">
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
                      <div v-else class="product-placeholder"></div>
                    </td>

                    <!-- Size列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'size', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'size')"
                        :class="[getMergedCellClass(row, 'size', 'col-size'), getRowZebraClass(group, rowIndex, 'shipping_country'), mergedSubgroupClass(row, 'size', rowIndex)]" coluKey="size">
                      {{ row.size || '' }}
                    </td>

                    <!-- Product Price列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'product_price', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'product_price')"
                        :class="[getMergedCellClass(row, 'product_price', 'col-price'), getRowZebraClass(group, rowIndex, 'shipping_country'), mergedSubgroupClass(row, 'product_price', rowIndex)]" coluKey="product_price">
                      {{ formatMoneyValue(row.product_price, row) }}
                      <br v-if="row.moq_text" />
                      <span style="color: #4A78B9;font-size: 6px;font-weight: bold;" v-if="row.moq_text">
                        (MOQ: {{ row.moq_text }})
                       </span>
                    </td>

                    <!-- Quantity列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'quantity', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'quantity')"
                        :class="[getMergedCellClass(row, 'quantity', 'col-quantity'), getRowZebraClass(group, rowIndex, 'shipping_country'), mergedSubgroupClass(row, 'quantity', rowIndex)]" coluKey="quantity">
                      {{ row.quantity || '' }}
                    </td>
                    <!--shipping_country - 按列智能合并，但始终显示列-->
                    <td v-if="shouldShowMergedCell(row, 'shipping_country', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'shipping_country')"
                        :class="[getMergedCellClass(row, 'shipping_country', 'col-shipping-country'), getRowZebraClass(group, rowIndex, 'shipping_country'), mergedSubgroupClass(row, 'shipping_country', rowIndex)]" coluKey="shipping_country">
                      {{ row.shipping_country || '' }}
                    </td>

                    <!-- 不合并的列，每行显示各自的数据 -->
                    <!--                    <td class="col-shipping-country" coluKey="shipping_country">{{ row.shipping_country || '' }}</td>-->
                    <td class="col-shipping-channel" coluKey="shipping_channel">{{ row.shipping_channel || '' }}</td>
                    <td class="col-tax-fee" coluKey="tax_fee">{{ formatMoneyValue(row.tax_fee, row) }}</td>
                    <td class="col-packing-fee" coluKey="packing_fee">{{ formatMoneyValue(row.packing_fee, row) }}</td>
                    <td class="col-customization-fee" coluKey="customization_fee">{{ formatMoneyValue(row.customization_fee, row) }}</td>
                    <td class="col-oversize-fee"  v-if="formInfo.isOverSizeFeeFlg" coluKey="oversize_fee">{{ formatMoneyValue(row.oversize_fee, row) }}</td>
                    <td class="col-misc-other-fee" v-if="formInfo.isOtherFeeFlg" coluKey="eu_process_cost">{{ formatMoneyValue(row.eu_process_cost, row) }}</td>
                    <td class="col-shipping-fee" coluKey="shipping_fee">{{ formatMoneyValue(row.shipping_fee, row) }}</td>
                    <td class="col-total total-cell" coluKey="total">{{ formatMoneyValue(row.total, row) }}</td>
                    <!-- Local Fulfillment列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'local_fulfillment', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'local_fulfillment')"
                        :class="[getMergedCellClass(row, 'local_fulfillment', 'col-local-fulfillment fulfillment-cell'), getRowZebraClass(group, rowIndex, 'shipping_country'), mergedSubgroupClass(row, 'local_fulfillment', rowIndex)]" coluKey="local_fulfillment">
                      {{ formatMoneyValue(row.local_fulfillment, row) }}
                    </td>

                    <!-- More Details列 - 合并显示，去重后保留差异内容 -->
                    <td v-if="rowIndex === 0"
                        :rowspan="group.rows.length"
                        class="col-more-details merged-cell col-more-details-merged"
                        coluKey="more_details">
                      <div v-if="group.mergedData.more_details" class="detail-container-pdf">
                        <template v-for="(item, itemIndex) in parseMultipleItems(group.mergedData.more_details)">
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
                               class="detail-text paragraph-box"
                               :style="itemIndex > 0 ? 'margin-top: 2px;' : ''">
                            {{ item?item.replace(/([,\-])/g,'$1\u200B'):'' }}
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

        <!-- 底部区域 -->
        <div class="otherboxs">
          <!-- Terms & Conditions -->
          <div class="terms-section">
            <h3>Terms <span class="terms-section-span"> & Conditions</span></h3>
            <p>Make Sure to Check The Full Terms & Conditions</p>
            <div class="terms-content">
              <div class="qr-code">
                <div class="qr-placeholder">
                  <div class="qr-inner" ref="qrBox" id="qrBox">
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Bottom Section -->
          <div class="bottom-section">
            <div class="bottom-bg">
              <div class="bottom-content">
                <h2>Introducing Our<br><span class="bottom-content-span2">Hybrid Fulfillment Solution</span></h2>
                <p>Seamlessly Combine Global and Local Fulfillment</p>

                <div class="features">
                  <div class="feature-item">
                    <div class="feature-icon feaico1"></div>
                    <div class="feature-span">3-5 Days Delivery</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico2"></div>
                    <div class="feature-span">3-6 Save $3-$6 Per Parcel</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico3"></div>
                    <div class="feature-span">Hybrid Fulfillment</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico4"></div>
                    <div class="feature-span">Overseas Twin Warehouse</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico5"></div>
                    <div class="feature-span">No extra storage risk · Automatic routing · Simple integration</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 海外仓PDF内容 (A4纸张宽度: 210mm) -->
    <div ref="pdfContentHwc" :class="['pdf-content-hwc', { 'pdf-content-hwc--landscape': isBigpage }]" v-show="formData.location === 'US'">
      <div class="pdf-page">
        <!-- 顶部区域 -->
        <div class="pdf-header">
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
              <!-- 联系信息行 -->
              <div class="contact-row">
                <div class="contact-info-top">
                                <span class="contact-item-top">
                                  <span class="label">BD:</span>
                                  <span class="value">{{ formData.salesperson }}</span>
                                </span>
                  <div class="contact-item-top">
                    <span class="label">Quotation by:</span>
                    <span class="value">{{ formData.quoterAbbr }}</span>
                  </div>
                  <span class="contact-item-top">
                                  <span class="label">E-mail:</span>
                                  <span class="value">{{ formData.email }}</span>
                                </span>
                  <span class="contact-item-top">
                                  <span class="label">WhatsApp:</span>
                                  <span class="value">{{ formData.whatsApp }}</span>
                                </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 表格区域 -->
        <div class="table-section-outbox">
          <div class="table-section">
            <!-- 为每个分组生成独立的表格 -->
            <div v-for="(group, groupIndex) in groupedTableDataHwc" :key="groupIndex" class="individual-table">
              <div class="table-header-wrapper">
                <div class="table-header">
                  <div class="header-content">
                    <div class="left-section">

                      <div class="product-tag" >
                        <span class="tag-text">Product Name</span>
                      </div>

                      <div class="header-text">
                        <div class="table-title">
                          <div class="table-title-p1">{{ group.mergedData.product_name || group.product_name || 'Product ' + group.number }}</div>
                          <span class="us-customer-text" v-if="groupIndex === 0">{{ cusTitleInfo }}</span>

                          <div class="right-section">
                            <img src="./pdfimg/logo.svg" referrerpolicy="no-referrer"  class="header-logo" alt="Logo">
                          </div>
                        </div>

                        <el-divider class="tbdivider"></el-divider>

                      </div>
                    </div>

                  </div>
                </div>
              </div>

              <div class="table-container">
                <table class="data-table">
                  <thead>
                  <tr>
                    <th class="col-number" columKey="number">Number</th>
                    <th class="col-picture" columKey="product_picture">Product<br>Picture</th>
                    <th class="col-size" columKey="size">Size<br>(cm)</th>
                    <th class="col-price" columKey="product_price">Product<br>Price</th>
                    <th class="col-quantity" columKey="quantity">Quantity</th>
                    <th class="col-packing-fee" columKey="packing_fee">Packing<br>Fee</th>
                    <th class="col-customization-fee" columKey="customization_fee">Customization<br>fee</th>
                    <th class="col-oversize-fee" v-if="formInfo.isOverSizeFeeFlg" columKey="oversize_fee">Oversize<br>Fee</th>
                    <th class="col-misc-other-fee" v-if="formInfo.isOtherFeeFlg" columKey="eu_process_cost">EU Process<br>Cost</th>
                    <th class="col-processing-fee" columKey="processing_fee">Processing<br>fee</th>

                    <th class="col-renewal-fee" columKey="renewal_fee">Renewal<br>Fee</th>
                    <th class="col-shipping-channel" columKey="shipping_channel">Shipping<br>Channel</th>
                    <th class="col-shipping-country" columKey="shipping_country">Shipping<br>Country</th>
                    <th class="col-shipping-fee" columKey="shipping_fee">Shipping<br>Fee</th>
                    <th class="col-total" columKey="total">Total</th>
                    <th class="col-more-details" columKey="more_details">More<br>details</th>
                  </tr>
                  </thead>
                  <tbody>
                  <tr v-for="(row, rowIndex) in group.rows" :key="rowIndex">
                    <!-- Number列 - 总是合并整个表格 -->
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" :class="['col-number', 'merged-cell', getRowZebraClass(group, rowIndex)]" coluKey="number">
                      {{ group.mergedData.number || (groupIndex + 1) }}
                    </td>

                    <!-- Product Picture列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'product_picture', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'product_picture')"
                        :class="[getMergedCellClass(row, 'product_picture', 'col-picture'), getRowZebraClass(group, rowIndex)]" coluKey="product_picture">
                      <div v-if="row.product_picture" class="product-image">
                        <template v-for="(item, itemIndex) in parseMultipleItems(row.product_picture)">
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
                      <div v-else class="product-placeholder"></div>
                    </td>
                    <!-- Size列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'size', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'size')"
                        :class="[getMergedCellClass(row, 'size', 'col-size'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'size', rowIndex)]" coluKey="size">
                      {{ row.size || '' }}
                    </td>
                    <!-- Product Price列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'product_price', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'product_price')"
                        :class="[getMergedCellClass(row, 'product_price', 'col-price'), getRowZebraClass(group, rowIndex, 'shipping_country'), mergedSubgroupClass(row, 'product_price', rowIndex)]" coluKey="product_price">
                      {{ formatMoneyValue(row.product_price, row) }}
                      <br v-if="row.moq_text" />
                      <span style="color: #4A78B9;font-size: 6px;font-weight: bold;" v-if="row.moq_text">
                        (MOQ: {{ row.moq_text }})
                       </span>
                    </td>
                    <!-- Quantity列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'quantity', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'quantity')"
                        :class="[getMergedCellClass(row, 'quantity', 'col-quantity'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'quantity', rowIndex)]" coluKey="quantity">
                      {{ row.quantity || '' }}
                    </td>

                    <!-- Packing Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'packing_fee', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'packing_fee')"
                        :class="[getMergedCellClass(row, 'packing_fee', 'col-packing-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'packing_fee', rowIndex)]" coluKey="packing_fee">
                      {{ formatMoneyValue(row.packing_fee, row) }}
                    </td>
                    <!-- 定制费-->
<!--                    <td class="col-customization-fee" coluKey="customization_fee">{{ formatMoneyValue(row.customization_fee, row) }}</td>-->
                    <td v-if="shouldShowMergedCell(row, 'customization_fee', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'customization_fee')"
                        :class="[getMergedCellClass(row, 'customization_fee', 'col-customization-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'customization_fee', rowIndex)]" coluKey="customization_fee">
                      {{ formatMoneyValue(row.customization_fee, row) }}
                    </td>

                    <!-- Oversize Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'oversize_fee', rowIndex) && formInfo.isOverSizeFeeFlg"
                        :rowspan="getMergedRowspan(row, 'oversize_fee')"
                        :class="[getMergedCellClass(row, 'oversize_fee', 'col-oversize-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'oversize_fee', rowIndex)]" coluKey="oversize_fee">
                      {{ formatMoneyValue(row.oversize_fee, row) }}
                    </td>

                    <!-- Other Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'eu_process_cost', rowIndex) && formInfo.isOtherFeeFlg"
                        :rowspan="getMergedRowspan(row, 'eu_process_cost')"
                        :class="[getMergedCellClass(row, 'eu_process_cost', 'col-misc-other-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'eu_process_cost', rowIndex)]" coluKey="eu_process_cost">
                      {{ formatMoneyValue(row.eu_process_cost, row) }}
                    </td>

                    <!-- processing Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'processing_fee', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'processing_fee')"
                        :class="[getMergedCellClass(row, 'processing_fee', 'col-processing-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'processing_fee', rowIndex)]" coluKey="processing_fee">
                      {{ formatMoneyValue(row.processing_fee, row) }}
                    </td>

                    <!-- Renewal Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'renewal_fee', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'renewal_fee')"
                        :class="[getMergedCellClass(row, 'renewal_fee', 'col-renewal-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'renewal_fee', rowIndex)]" coluKey="renewal_fee">
                      {{ formatMoneyValue(row.renewal_fee, row) }}
                    </td>
                    <!-- shipping_channel - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'shipping_channel', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'shipping_channel')"
                        :class="[getMergedCellClass(row, 'shipping_channel', 'col-shipping-channel'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'shipping_channel', rowIndex)]" coluKey="shipping_channel">{{ row.shipping_channel || '' }}</td>
                    <!-- 不合并的列，每行显示各自的数据 -->
                    <td class="col-shipping-country" coluKey="shipping_country">{{ row.shipping_country || '' }}</td>
                    <td class="col-shipping-fee" coluKey="shipping_fee">{{ formatMoneyValue(row.shipping_fee, row) }}</td>
                    <td class="col-total total-cell" coluKey="total">{{ formatMoneyValue(row.total, row) }}</td>
                    <!-- More Details列 - 合并显示，去重后保留差异内容 -->
                    <td v-if="rowIndex === 0"
                        :rowspan="group.rows.length"
                        class="col-more-details merged-cell col-more-details-merged"
                        coluKey="more_details">
                      <div v-if="group.mergedData.more_details" class="detail-container-pdf">
                        <template v-for="(item, itemIndex) in parseMultipleItems(group.mergedData.more_details)">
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
                               class="detail-text paragraph-box"
                               :style="itemIndex > 0 ? 'margin-top: 2px;' : ''">
                            {{ item?item.replace(/([,\-])/g,'$1\u200B'):'' }}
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
<!--        <el-divider class="tbdivider2"></el-divider>-->

        <!-- 底部区域 -->
        <div class="otherboxs pdfother-relative">
          <!-- Terms & Conditions -->
          <div class="terms-section">
            <h3 style="display: none;">Terms <span class="terms-section-span"> & Conditions</span></h3>
            <p style="display: none;">Make Sure to Check The Full Terms & Conditions</p>
            <div class="terms-content terms-content-bghwdh" >
              <div class="qr-code" style="display: none;">
                <div class="qr-placeholder">
                  <div class="qr-inner" ref="qrBox2" id="qrBox2">
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Bottom Section -->
          <div class="bottom-section">
            <div class="bottom-bg">
              <div class="bottom-content">
                <h2>DSCP <br> <span class="bottom-content-span2">Smart Fulfillment</span>
                </h2>
                <p>End fulfillment uncertainty</p>

                <div class="features">
                  <div class="feature-item">
                    <div class="feature-icon feaico1"></div>
                    <div class="feature-span">3-5 Days Delivery</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico2"></div>
                    <div class="feature-span">3-6 Save $3-$6 Per Parcel</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico3"></div>
                    <div class="feature-span">Hybrid Fulfillment</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico4"></div>
                    <div class="feature-span">Overseas Twin Warehouse</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico5"></div>
                    <div class="feature-span">No extra storage risk · Automatic routing · Simple integration</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 大货PDF内容 (A4纸张宽度: 210mm) -->
    <div ref="pdfContentDH" :class="['pdf-content-hwc', { 'pdf-content-hwc--landscape': isBigpage }]" v-show="formData.location === 'DH'">
      <div class="pdf-page">
        <!-- 顶部区域 -->
        <div class="pdf-header">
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
              <!-- 联系信息行 -->
              <div class="contact-row">
                <div class="contact-info-top">
                                <span class="contact-item-top">
                                  <span class="label">BD:</span>
                                  <span class="value">{{ formData.salesperson }}</span>
                                </span>
                  <div class="contact-item-top">
                    <span class="label">Quotation by:</span>
                    <span class="value">{{ formData.quoterAbbr }}</span>
                  </div>
                  <span class="contact-item-top">
                                  <span class="label">E-mail:</span>
                                  <span class="value">{{ formData.email }}</span>
                                </span>
                  <span class="contact-item-top">
                                  <span class="label">WhatsApp:</span>
                                  <span class="value">{{ formData.whatsApp }}</span>
                                </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 表格区域 -->
        <div class="table-section-outbox">
          <div class="table-section">
            <!-- 为每个分组生成独立的表格 -->
            <div v-for="(group, groupIndex) in groupedTableDataDH" :key="groupIndex" class="individual-table">
              <div class="table-header-wrapper">
                <div class="table-header">
                  <div class="header-content">
                    <div class="left-section">

                      <div class="product-tag" >
                        <span class="tag-text">Product Name</span>
                      </div>

                      <div class="header-text">
                        <div class="table-title">
                          <div class="table-title-p1">
                            {{ group.mergedData.product_name || group.product_name || 'Product ' + group.number }}
                          </div>

                          <span class="us-customer-text" v-if="groupIndex === 0"></span>

                          <div class="right-section">
                            <img src="./pdfimg/logo.svg" referrerpolicy="no-referrer"  class="header-logo" alt="Logo">
                          </div>
                        </div>

                        <el-divider class="tbdivider"></el-divider>

                      </div>
                    </div>

                  </div>
                </div>
              </div>

              <div class="table-container">
                <table class="data-table">
                  <thead>
                  <tr>
                    <th class="col-number" columKey="number">Number</th>
                    <th class="col-picture" columKey="product_picture">Product<br>Picture</th>
                    <th class="col-quantity" columKey="quantity">Quantity</th>
                    <th class="col-product-fee" columKey="product_price">Product Fee</th>
                    <th class="col-other-fee" columKey="shipping_fee">The cost of shipping to overseas warehouses in the US</th>
                    <th class="col-packing-fee" columKey="packing_fee">Packing<br>Fee</th>
                    <th class="col-oversize-fee" v-if="formInfo.isOverSizeFeeFlg"  columKey="oversize_fee">Oversize<br>Fee</th>
                    <th class="col-misc-other-fee" v-if="formInfo.isOtherFeeFlg" columKey="eu_process_cost">EU Process<br>Cost</th>
                    <th class="col-total" columKey="total">Total</th>
                    <th class="col-note" columKey="note">Note</th>
                  </tr>
                  </thead>
                  <tbody>
                  <tr v-for="(row, rowIndex) in group.rows" :key="rowIndex">
                    <!-- Number列 - 总是合并整个表格 -->
                    <td v-if="rowIndex === 0" :rowspan="group.rows.length" :class="['col-number', 'merged-cell', getRowZebraClass(group, rowIndex)]" coluKey="number">
                      {{ group.mergedData.number || (groupIndex + 1) }}
                    </td>

                    <!-- Product Picture列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'product_picture', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'product_picture')"
                        :class="[getMergedCellClass(row, 'product_picture', 'col-picture'), getRowZebraClass(group, rowIndex)]" coluKey="product_picture">
                      <div v-if="row.product_picture" class="product-image">
                        <template v-for="(item, itemIndex) in parseMultipleItems(row.product_picture)">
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
                      <div v-else class="product-placeholder"></div>
                    </td>
                    <!-- Quantity列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'quantity', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'quantity')"
                        :class="[getMergedCellClass(row, 'quantity', 'col-quantity'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'quantity', rowIndex)]" coluKey="quantity">
                      {{ row.quantity || '' }}
                    </td>

                    <!-- Product Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'product_price', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'product_price')"
                        :class="[getMergedCellClass(row, 'product_price', 'col-product-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'product_price', rowIndex)]" coluKey="product_price">
                      {{ formatMoneyValue(row.product_price, row) }}
                      <br v-if="row.moq_text" />
                      <span style="color: #4A78B9;font-size: 6px;font-weight: bold;" v-if="row.moq_text">
                        (MOQ: {{ row.moq_text }})
                       </span>
                    </td>

                    <!-- processing Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'shipping_fee', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'shipping_fee')"
                        :class="[getMergedCellClass(row, 'shipping_fee', 'col-other-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'shipping_fee', rowIndex)]" coluKey="shipping_fee">
                      {{ formatMoneyValue(row.shipping_fee, row) }}
                    </td>
                    <!-- Packing Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'packing_fee', rowIndex)"
                        :rowspan="getMergedRowspan(row, 'packing_fee')"
                        :class="[getMergedCellClass(row, 'packing_fee', 'col-packing-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'packing_fee', rowIndex)]" coluKey="packing_fee">
                      {{ formatMoneyValue(row.packing_fee, row) }}
                    </td>
                    <!-- Oversize Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'oversize_fee', rowIndex) && formInfo.isOverSizeFeeFlg"
                        :rowspan="getMergedRowspan(row, 'oversize_fee')"
                        :class="[getMergedCellClass(row, 'oversize_fee', 'col-oversize-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'oversize_fee', rowIndex)]" coluKey="oversize_fee">
                      {{ formatMoneyValue(row.oversize_fee, row) }}
                    </td>
                    <!-- Other Fee列 - 按列智能合并，但始终显示列 -->
                    <td v-if="shouldShowMergedCell(row, 'eu_process_cost', rowIndex) && formInfo.isOtherFeeFlg"
                        :rowspan="getMergedRowspan(row, 'eu_process_cost')"
                        :class="[getMergedCellClass(row, 'eu_process_cost', 'col-misc-other-fee'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'eu_process_cost', rowIndex)]" coluKey="eu_process_cost">
                      {{ formatMoneyValue(row.eu_process_cost, row) }}
                    </td>
                    <!-- 不合并的列，每行显示各自的数据 -->
                    <td class="col-total total-cell" coluKey="total">{{ formatMoneyValue(row.total, row) }}</td>
                    <!-- Note列 - 按列智能合并，但始终显示列 -->
<!--                    <td v-if="shouldShowMergedCell(row, 'note', rowIndex)"-->
<!--                        :rowspan="getMergedRowspan(row, 'note')"-->
<!--                        :class="[getMergedCellClass(row, 'note', 'col-note'), getRowZebraClass(group, rowIndex), mergedSubgroupClass(row, 'note', rowIndex)]" coluKey="note">-->
<!--                      {{ row.note || '' }}-->
<!--&lt;!&ndash;                      <div v-html="paragraphs(row.note || '')">&ndash;&gt;-->

<!--&lt;!&ndash;                      </div>&ndash;&gt;-->
<!--                    </td>-->
                    <td v-if="rowIndex === 0"
                        :rowspan="group.rows.length"
                        class="col-more-details merged-cell col-more-details-merged"
                        coluKey="more_details">
                      <div v-if="group.mergedData.more_details" class="detail-container-pdf">
                        <template v-for="(item, itemIndex) in parseMultipleItems(group.mergedData.more_details)">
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
                               class="detail-text paragraph-box"
                               :style="itemIndex > 0 ? 'margin-top: 2px;' : ''">
                            {{ item?item.replace(/([,\-])/g,'$1\u200B'):'' }}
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
        <el-divider class="tbdivider2"></el-divider>

        <!-- 底部区域 -->
        <div class="otherboxs  pdfother-relative">
          <!-- Terms & Conditions -->
          <div class="terms-section">
            <h3 style="display: none;">Terms <span class="terms-section-span"> & Conditions</span></h3>
            <p style="display: none;">Make Sure to Check The Full Terms & Conditions</p>
            <div class="terms-content terms-content-bghwdh" >
              <div class="qr-code" style="display: none;">
                <div class="qr-placeholder">
                  <div class="qr-inner" ref="qrBox3" id="qrBox3">
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- Bottom Section -->
          <div class="bottom-section">
            <div class="bottom-bg">
              <div class="bottom-content">
                <h2>DSCP<br>
                  <span class="bottom-content-span2">Smart Fulfillment</span>
                </h2>
                <p>End fulfillment uncertainty</p>

                <div class="features">
                  <div class="feature-item">
                    <div class="feature-icon feaico1"></div>
                    <div class="feature-span">3-5 Days Delivery</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico2"></div>
                    <div class="feature-span">3-6 Save $3-$6 Per Parcel</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico3"></div>
                    <div class="feature-span">Hybrid Fulfillment</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico4"></div>
                    <div class="feature-span">Overseas Twin Warehouse</div>
                  </div>
                  <div class="feature-item">
                    <div class="feature-icon feaico5"></div>
                    <div class="feature-span">No extra storage risk · Automatic routing · Simple integration</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import ExcelJS from 'exceljs'
import JSZip from 'jszip'
import {uploadImageToOss} from "@/api/ossAli"
import { BDCodeObj,currencySymbolObj, currencySymbolOption } from './js/index'
import QRCode from 'qrcodejs2'
import quopg2 from '@/components/FrontTools/excelFiles/pdfimg/quotation-02.svg'
import quopg4 from '@/components/FrontTools/excelFiles/pdfimg/quotation-04.svg'
import quopg3 from '@/components/FrontTools/excelFiles/pdfimg/quotation-03.svg'
import quopg6 from '@/components/FrontTools/excelFiles/pdfimg/quotation-06.svg'
import quopg11 from '@/components/FrontTools/excelFiles/pdfimg/quotation-11.svg'
import quopg12 from '@/components/FrontTools/excelFiles/pdfimg/quotation-12.svg'
import quopg13 from '@/components/FrontTools/excelFiles/pdfimg/quotation-13.svg'
import quopg14 from '@/components/FrontTools/excelFiles/pdfimg/quotation-14.svg'
import quopg15 from '@/components/FrontTools/excelFiles/pdfimg/quotation-15.svg'
import quopg16 from '@/components/FrontTools/excelFiles/pdfimg/img66.svg'
import {
  listUser
} from "@/api/system/user";
export default {
  name: 'ExcelToPdfTool',
  data() {
    return {
      isDev: process.env.NODE_ENV === 'development',
      isCurrencyByComp: false, //是否是通过组件调用进入, 组件调用时使用数据中的.
      previewDialogVisible: false,
      previewLoading: false,
      previewHtmlContent: '',
      previewPageCount: 1,
      previewCurrentPage: 0,
      fileList: [],
      cusTitleInfo: 'From US To US Customer', // 海外仓大货的标题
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
        { key: 'oversize_fee', label: 'Oversize Fee', class: 'col-oversize-fee' },
        { key: 'eu_process_cost', label: 'Other Fee', class: 'col-misc-other-fee' },
        { key: 'shipping_fee', label: 'Shipping Fee', class: 'col-shipping-fee' },
        { key: 'total', label: 'Total', class: 'col-total' },
        { key: 'local_fulfillment', label: 'Local Fulfillment (Start from)', class: 'col-local-fulfillment' },
        { key: 'more_details', label: 'More details', class: 'col-more-details' }
      ],
      displayColumnsHYC: [
        { key: 'number', label: 'Number', class: 'col-number' },
        { key: 'product_picture', label: 'Product Picture', class: 'col-picture' },
        { key: 'product_price', label: 'Product Price', class: 'col-price' },
        { key: 'size', label: 'Size', class: 'col-size' },
        { key: 'shipping_channel', label: 'Shipping Channel', class: 'col-shipping-channel' },
        { key: 'quantity', label: 'Quantity', class: 'col-quantity' },
        { key: 'packing_fee', label: 'Packing Fee', class: 'col-packing-fee' },
        { key: 'customization_fee', label: 'Customization fee', class: 'col-customization-fee' },
        { key: 'oversize_fee', label: 'Oversize Fee', class: 'col-oversize-fee' },
        { key: 'eu_process_cost', label: 'Other Fee', class: 'col-misc-other-fee' },
        { key: 'processing_fee', label: 'Processing Fee', class: 'col-processing-fee' },
        { key: 'renewal_fee', label: 'Renewal fee', class: 'col-renewal-fee' },
        { key: 'shipping_country', label: 'Shipping Country', class: 'col-shipping-country' },
        { key: 'shipping_fee', label: 'Shipping Fee', class: 'col-shipping-fee' },
        { key: 'total', label: 'Total', class: 'col-total' },
        { key: 'more_details', label: 'More details', class: 'col-more-details' },
        { key: 'moq_text', label: 'MOQ', class: 'col-moq-text' }
      ],
      displayColumnsDH: [
        { key: 'number', label: 'Number', class: 'col-number' },
        { key: 'product_picture', label: 'Product Picture', class: 'col-picture' },
        { key: 'quantity', label: 'Quantity', class: 'col-quantity' },
        { key: 'product_price', label: 'Product Fee', class: 'col-product-fee' },
        { key: 'shipping_fee', label: 'The cost of shipping to overseas warehouses in the US', class: 'col-other-fee' },
        { key: 'packing_fee', label: 'Packing Fee', class: 'col-packing-fee' },
        { key: 'oversize_fee', label: 'Oversize Fee', class: 'col-oversize-fee' },
        { key: 'eu_process_cost', label: 'Other Fee', class: 'col-misc-other-fee' },
        { key: 'total', label: 'Total', class: 'col-total' },
        { key: 'more_details', label: 'Note', class: 'col-note' },
        { key: 'moq_text', label: 'MOQ', class: 'col-moq-text' }
      ],
      // 需要合并的列配置
      mergeColumns: ['number', 'product_picture', 'product_price', 'shipping_country', 'size', 'quantity', 'local_fulfillment', 'more_details'],
      mergeColumnsByQuantity: ['shipping_country', 'local_fulfillment'], // 国内直发按数量进行2次合并的列配置
      // 海外仓需要合并的列配置
      mergeColumnsHwc: ['number', 'product_picture','product_price', 'size', 'shipping_channel', 'quantity', 'packing_fee','customization_fee', 'oversize_fee', 'eu_process_cost', 'processing_fee', 'renewal_fee'],
      mergeColumnsHwcByQuantity: ['packing_fee', 'customization_fee', 'oversize_fee', 'eu_process_cost', 'processing_fee', 'renewal_fee', 'shipping_channel'], // 海外仓按数量进行2次合并的列配置
      // 大货需要合并的列配置
      mergeColumnsDH: ['number', 'product_picture',  'quantity', 'packing_fee', 'oversize_fee', 'eu_process_cost', 'product_price','shipping_fee', 'more_details'],
      mergeColumnsDHByQuantity: [], // 大货按数量进行2次合并的列配置
      // 需要添加货币符号的列
      isMoneyIcon: ['product_price', 'tax_fee', 'packing_fee', 'customization_fee', 'oversize_fee', 'eu_process_cost', 'shipping_fee', 'total', 'local_fulfillment', 'processing_fee', 'renewal_fee'],
      // number 对应的 product_name
      numberToProductName: {}, // number 对应的 product_picture
      // 字段映射关系（新字段名 -> 原始字段名）
      fieldKeyMapping: {},
      qrURLInfo: 'https://dropshipchinapro.com/',
      isBigpage: true,
      // 排版完成后若首次 print() 被浏览器拦截，保留 iframe 供二次点击立即打印
      preparedPrintSession: null,
    }
  },
  props:{
    isComponents: {
      type: Boolean,
      default: false,
    }, // 是否是组件
    isPreviewOnly: {
      type: Boolean,
      default: false,
    }, // 是否为只读预览模式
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
    dataList:{
      handler(newInfo, oldInfo){
        if(newInfo && newInfo.length > 0 && this.isComponents){
          console.log('通过组件式调用导出', newInfo);
          let _this = this;
          this.isCurrencyByComp = true;
          let pt = setTimeout(()=>{
            clearTimeout(pt);
            _this.formData.currency = _this.formInfo.currency || 'USD';
            _this.formData.location = _this.formInfo.location || 'CN';
            _this.formData.clientId = _this.formInfo.cusCode || '';
            _this.formData.preparedFor = _this.formInfo.cusNickName || '';
            _this.formData.quoterAbbr = _this.formInfo.quoterAbbr || '';

            _this.handleChangeLocation(_this.formData.location)
          },800)
          if(this.dataList.length > 0){
              let t = setTimeout(()=>{
                clearTimeout(t)
                _this.convertToPdfData(_this.dataList);
              }, 400)
          }
          // 填充BD
          if(this.formInfo && this.formInfo.busUserId){
            let t = setTimeout(()=>{
              clearTimeout(t);
              this.formData.salesperson1 = this.formInfo.busUserId;
              this.handleSaleChange(this.formData.salesperson1);
            },400)
          }
          this.$nextTick(()=>{
            this.makeCode('qrBox');
          })
        }
      },
      immediate: true,
      deep: true,
    },
    // 数据变化时（含 Excel 上传场景）等图片加载完再均分行高
    rawTableData(newVal) {
      if (!newVal || newVal.length === 0) return
      this.$nextTick(() => {
        this.waitImagesAndEqualize(this.$refs.pdfContent)
        this.waitImagesAndEqualize(this.$refs.pdfContentHwc)
        this.waitImagesAndEqualize(this.$refs.pdfContentDH)
      })
    },
    // 三个 PDF 容器互斥 v-show：当前隐藏的容器在 rawTableData 变化时均分会因高度为 0 被跳过。
    // 切换 location 后对应容器变为可见，需对当前模式再执行一次 waitImagesAndEqualize，避免「先 DH/US 再切 CN」时
    // CN 仍为未均分的自然行高（如 48px），而 US/DH 已是均分高度（如 55px）的不一致。
    'formData.location'(val) {
      if (!this.rawTableData || !this.rawTableData.length) return
      this.$nextTick(() => {
        if (val === 'CN') this.waitImagesAndEqualize(this.$refs.pdfContent)
        else if (val === 'US') this.waitImagesAndEqualize(this.$refs.pdfContentHwc)
        else if (val === 'DH') this.waitImagesAndEqualize(this.$refs.pdfContentDH)
      })
    },
  },
  computed: {
    quotationDate() {
      return new Date().toLocaleDateString(this.dataTimeType, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).replace(/\//g,'')
    },
    validityPeriod() {
      if (this.formData.timeData && this.formData.timeData.length === 2) {
        const startDate = this.formData.timeData[0]
        const endDate = this.formData.timeData[1]

        const formatDate = (date) => {
          return date.toLocaleDateString(this.dataTimeType, {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          }).replace(/\//g, '')
        }

        return `${formatDate(startDate)}-${formatDate(endDate)}`
      }

      // 如果没有选择日期，使用默认逻辑
      const today = new Date()
      const oneWeekAgo = new Date(today)
      oneWeekAgo.setDate(today.getDate() + 7)

      const formatDate = (date) => {
        return date.toLocaleDateString(this.dataTimeType, {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).replace(/\//g, '')
      }

      return `${formatDate(today)} - ${formatDate(oneWeekAgo)}`
    },
    // 获取货币符号
    currencySymbol() {
      const symbols = currencySymbolObj();
      if(!this.isCurrencyByComp) {
        return (rowItem) => {
          return symbols[this.formData.currency] || '$'
        }

      }
      return (rowItem) => {
        if(rowItem && rowItem.currency) {
          return  symbols[rowItem.currency]
        }else {
          return '$'
        }
      }
    },
    processedTableData() {
      return this.rawTableData.map(row => {
        const processedRow = {};

        // 首先复制所有原始数据
        this.displayColumns.forEach(column => {
          processedRow[column.key] = row[column.key] || ''
        })

        // 然后处理带单位字段的映射，将带单位字段的值赋值给基础字段
        Object.keys(this.fieldKeyMapping).forEach(unitFieldKey => {
          const baseFieldKey = this.fieldKeyMapping[unitFieldKey]
          if (row[unitFieldKey] !== undefined && row[unitFieldKey] !== '') {
            // 将带单位字段的值赋值给基础字段
            processedRow[baseFieldKey] = row[unitFieldKey]
          }
        })
        // 额外增加币种字段
        if(this.isCurrencyByComp) {
          processedRow.currency = row.currency || 'USD'
        }
        return processedRow
      })
    },
    processedTableDataHYC() {
      return this.rawTableData.map(row => {
        const processedRow = {};

        // 首先复制所有原始数据
        this.displayColumnsHYC.forEach(column => {
          processedRow[column.key] = row[column.key] || ''
        })

        // 然后处理带单位字段的映射，将带单位字段的值赋值给基础字段
        Object.keys(this.fieldKeyMapping).forEach(unitFieldKey => {
          const baseFieldKey = this.fieldKeyMapping[unitFieldKey]
          if (row[unitFieldKey] !== undefined && row[unitFieldKey] !== '') {
            // 将带单位字段的值赋值给基础字段
            processedRow[baseFieldKey] = row[unitFieldKey]
          }
        })
        // 额外增加币种字段
        if(this.isCurrencyByComp) {
          processedRow.currency = row.currency || 'USD'
        }
        return processedRow
      })
    },
    processedTableDataDH() {
      return this.rawTableData.map(row => {
        const processedRow = {};

        // 首先复制所有原始数据
        this.displayColumnsDH.forEach(column => {
          processedRow[column.key] = row[column.key] || ''
        })

        // 然后处理带单位字段的映射，将带单位字段的值赋值给基础字段
        Object.keys(this.fieldKeyMapping).forEach(unitFieldKey => {
          const baseFieldKey = this.fieldKeyMapping[unitFieldKey]
          if (row[unitFieldKey] !== undefined && row[unitFieldKey] !== '') {
            // 将带单位字段的值赋值给基础字段
            processedRow[baseFieldKey] = row[unitFieldKey]
          }
        })
        // 额外增加币种字段
        if(this.isCurrencyByComp) {
          processedRow.currency = row.currency || 'USD'
        }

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

      // 为每个number组创建表格数据，并处理智能合并
      Object.keys(numberGroups).forEach(number => {
        const rowsInGroup = numberGroups[number]
        const smartMergedRows = this.processSmartMerging(rowsInGroup)

        groups.push({
          number: number,
          rows: smartMergedRows,
          mergedData: this.processMergedRows(smartMergedRows),
          product_name: this.rawTableData.find(row => row.number === number)?.product_name || number,
        })
      })
      console.log(groups, 'groups');
      return groups
    },
    // 海外仓按number分组并处理合并的数据
    groupedTableDataHwc() {
      const groups = []
      const processedData = this.processedTableDataHYC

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

      // 为每个number组创建表格数据，并处理智能合并
      Object.keys(numberGroups).forEach(number => {
        const rowsInGroup = numberGroups[number]
        const smartMergedRows = this.processSmartMergingHwc(rowsInGroup)

        groups.push({
          number: number,
          rows: smartMergedRows,
          mergedData: this.processMergedRowsHwc(smartMergedRows),
          product_name: this.rawTableData.find(row => row.number === number)?.product_name || number,
        })
      })
      return groups
    },
    // 大货按number分组并处理合并的数据
    groupedTableDataDH() {
      const groups = []
      const processedData = this.processedTableDataDH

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

      // 为每个number组创建表格数据，并处理智能合并
      Object.keys(numberGroups).forEach(number => {
        const rowsInGroup = numberGroups[number]
        const smartMergedRows = this.processSmartMergingDH(rowsInGroup)

        groups.push({
          number: number,
          rows: smartMergedRows,
          mergedData: this.processMergedRowsDH(smartMergedRows),
          product_name: this.rawTableData.find(row => row.number === number)?.product_name || number,
        })
      })
      return groups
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
    this.$nextTick(()=>{
      this.makeCode('qrBox');
    })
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

    // 切换location 生成二维码
    handleChangeLocation(info){
      this.$nextTick(()=>{
        switch (info) {
          case 'CN':
            this.makeCode('qrBox');
            break;
          case 'US':
            this.makeCode('qrBox2');
            break;
          case 'DH':
            this.makeCode('qrBox3');
          break;
          default:
            return
        }
      })
    },

    makeCode(qrBox) {
      let _this = this;
        const box = _this.$refs[qrBox];
        if(!box)return
        // 清空旧二维码（否则会叠加）
        box.innerHTML = ''
        // 生成新二维码
       new QRCode(box, {
            text: 'https://dropshipchinapro.com',   // 这里就是要转换成二维码的网站地址
            width: 100,
            height: 100,
            colorDark: '#000',
            colorLight: '#fff',
            correctLevel: QRCode.CorrectLevel.H
          })

    },
    // 应用在组件中时候的数据转为PDF数据
    convertToPdfData(data) {
      console.log(data, 'zujianpDF2');
      this.rawTableData = data;
      // rawTableData watcher 会自动触发 waitImagesAndEqualize，无需重复调用
    },

    // 获取默认时间范围（当前日期到往前一周）
    getDefaultTimeRange() {
      const today = new Date()
      const oneWeekAgo = new Date(today)
      oneWeekAgo.setDate(today.getDate() + 7)
      return [today, oneWeekAgo]
    },

    // 大货智能合并处理：为每列计算合并范围
    processSmartMergingDH(rows) {
      if (!rows || rows.length <= 1) return rows || []

      // 为每行添加合并信息
      const processedRows = rows.map((row, index) => {
        // 确保row是一个对象
        const safeRow = row && typeof row === 'object' ? row : {}
        return {
          ...safeRow,
          _rowIndex: index,
          _mergeInfo: {} // 存储每列的合并信息
        }
      })

      // 为每个合并列计算合并范围
      if (this.mergeColumnsDH && Array.isArray(this.mergeColumnsDH)) {
        this.mergeColumnsDH.forEach(columnKey => {
          if (columnKey === 'number') return // number列总是合并整个表格

          try {
            const requireSameQuantity = Array.isArray(this.mergeColumnsDHByQuantity) && this.mergeColumnsDHByQuantity.includes(columnKey)
            this.calculateColumnMergeRanges(processedRows, columnKey, requireSameQuantity)
          } catch (error) {
            console.warn(`计算列 ${columnKey} 的合并范围时出错:`, error)
          }
        })
      }

      return processedRows
    },
    // 海外仓智能合并处理：为每列计算合并范围
    processSmartMergingHwc(rows) {
      if (!rows || rows.length <= 1) return rows || []

      // 为每行添加合并信息
      const processedRows = rows.map((row, index) => {
        // 确保row是一个对象
        const safeRow = row && typeof row === 'object' ? row : {}
        return {
          ...safeRow,
          _rowIndex: index,
          _mergeInfo: {} // 存储每列的合并信息
        }
      })

      // 为每个合并列计算合并范围
      if (this.mergeColumnsHwc && Array.isArray(this.mergeColumnsHwc)) {
        this.mergeColumnsHwc.forEach(columnKey => {
          if (columnKey === 'number') return // number列总是合并整个表格

          try {
            const requireSameQuantity = Array.isArray(this.mergeColumnsHwcByQuantity) && this.mergeColumnsHwcByQuantity.includes(columnKey)
            this.calculateColumnMergeRanges(processedRows, columnKey, requireSameQuantity)
          } catch (error) {
            console.warn(`计算列 ${columnKey} 的合并范围时出错:`, error)
          }
        })
      }

      return processedRows
    },

    // 智能合并处理：为每列计算合并范围
    processSmartMerging(rows) {
      if (!rows || rows.length <= 1) return rows || []

      // 为每行添加合并信息
      const processedRows = rows.map((row, index) => {
        // 确保row是一个对象
        const safeRow = row && typeof row === 'object' ? row : {}
        return {
          ...safeRow,
          _rowIndex: index,
          _mergeInfo: {} // 存储每列的合并信息
        }
      })

      // 为每个合并列计算合并范围
      if (this.mergeColumns && Array.isArray(this.mergeColumns)) {
        this.mergeColumns.forEach(columnKey => {
          if (columnKey === 'number') return // number列总是合并整个表格

          try {
            const requireSameQuantity = Array.isArray(this.mergeColumnsByQuantity) && this.mergeColumnsByQuantity.includes(columnKey)
            this.calculateColumnMergeRanges(processedRows, columnKey, requireSameQuantity)
          } catch (error) {
            console.warn(`计算列 ${columnKey} 的合并范围时出错:`, error)
          }
        })
      }

      return processedRows
    },

    // 计算指定列的合并范围
    // requireSameQuantity: 若为 true, 则同组还要求 quantity 相同才能合并
    calculateColumnMergeRanges(rows, columnKey, requireSameQuantity = false) {
      if (!rows || rows.length === 0) return

      let currentGroupStart = 0
      let currentValue = this.getColumnValue(rows[0], columnKey)
      let currentQuantity = requireSameQuantity ? this.getColumnValue(rows[0], 'quantity') : null

      for (let i = 1; i <= rows.length; i++) {
        const nextValue = i < rows.length ? this.getColumnValue(rows[i], columnKey) : null
        const nextQuantity = (requireSameQuantity && i < rows.length) ? this.getColumnValue(rows[i], 'quantity') : null

        const quantityMismatch = requireSameQuantity && i < rows.length && nextQuantity !== currentQuantity

        // 如果值不同、quantity 不同（启用约束时）或到达末尾，完成当前合并组
        if (nextValue !== currentValue || quantityMismatch || i === rows.length) {
          const groupSize = i - currentGroupStart

          // 为这个合并组中的所有行设置合并信息
          for (let j = currentGroupStart; j < i; j++) {
            if (!rows[j]._mergeInfo) {
              rows[j]._mergeInfo = {}
            }
            rows[j]._mergeInfo[columnKey] = {
              isFirst: j === currentGroupStart,
              rowspan: groupSize,
              groupStart: currentGroupStart,
              groupEnd: i - 1
            }
          }

          // 开始新的合并组
          if (i < rows.length) {
            currentGroupStart = i
            currentValue = nextValue
            if (requireSameQuantity) {
              currentQuantity = nextQuantity
            }
          }
        }
      }
    },

    // 安全获取列值
    getColumnValue(row, columnKey) {
      if (!row || typeof row !== 'object') return ''
      const value = row[columnKey]
      if (value === null || value === undefined) return ''
      return String(value).trim()
    },

    // 将 more_details 内容均匀分配到组内各行
    // 避免所有内容挤在一个 rowspan 合并单元格导致最后一行异常高
    getMoreDetailsItemsForRow(group, rowIndex) {
      const moreDetailsValue = (group.mergedData && group.mergedData.more_details)
        || (group.rows && group.rows[0] && group.rows[0].more_details)
        || ''
      if (!moreDetailsValue) return []

      const allItems = this.parseMultipleItems(moreDetailsValue)
      if (allItems.length === 0) return []

      const numRows = group.rows ? group.rows.length : 1
      if (numRows <= 1) return allItems

      // 将 allItems 均匀分配：每行约 ceil(total/numRows) 个
      const itemsPerRow = Math.ceil(allItems.length / numRows)
      const startIdx = rowIndex * itemsPerRow
      if (startIdx >= allItems.length) return []
      const endIdx = Math.min(startIdx + itemsPerRow, allItems.length)
      return allItems.slice(startIdx, endIdx)
    },

    // 返回合并格子组分割线 class：当某列在非首行开始新的值组时，需要 border-top
    // 场景1：shipping_country 全部相同时，product_price/quantity 等列子组分割线丢失
    // 场景2：rowspan=1（每行值各不同），同样需要在非首行添加 border-top
    mergedSubgroupClass(row, columnKey, rowIndex) {
      if (rowIndex === 0) return ''
      if (!row._mergeInfo || !row._mergeInfo[columnKey]) return ''
      const info = row._mergeInfo[columnKey]
      // isFirst=true 表示此行是该列新值组的起点（rowspan=1 或 >1 均适用）
      return info.isFirst ? 'merge-subgroup-divider' : ''
    },

    // 判断是否应该显示合并单元格
    shouldShowMergedCell(row, columnKey, rowIndex) {
      // 如果没有合并信息，则每行都显示（不合并）
      if (!row._mergeInfo || !row._mergeInfo[columnKey]) {
        return true
      }

      // 只有合并组的第一行才显示单元格
      return row._mergeInfo[columnKey].isFirst
    },

    // 获取合并行数
    getMergedRowspan(row, columnKey) {
      if (!row._mergeInfo || !row._mergeInfo[columnKey]) {
        return 1 // 不合并时rowspan为1
      }

      return row._mergeInfo[columnKey].rowspan
    },

    // 获取合并单元格的CSS类
    getMergedCellClass(row, columnKey, baseClass) {
      if (!row._mergeInfo || !row._mergeInfo[columnKey]) {
        return baseClass // 不合并时使用基础类
      }

      // 合并时添加merged-cell类
      return row._mergeInfo[columnKey].rowspan > 1 ? `${baseClass} merged-cell` : baseClass
    },

    // 获取合并列单元格的CSS类（白底 + 分组分割线）
    // dividerColumn: 指定用于判断分组分割线的列名，不传则检查所有合并列
    getRowZebraClass(group, rowIndex, dividerColumn) {
      const classes = ['merge-col-cell']
      // 判断当前行是否为新分组的起始行（排除第一行）
      if (rowIndex > 0) {
        const row = group.rows[rowIndex]
        if (row && row._mergeInfo) {
          const mergeInfo = row._mergeInfo
          let hasNewGroup = false

          if (dividerColumn) {
            // CN模式：使用指定列（如shipping_country）判断分组
            if (mergeInfo[dividerColumn] && mergeInfo[dividerColumn].isFirst) {
              hasNewGroup = true
            }
          } else {
            // HWC/DH模式：检查任意合并列是否有新分组
            for (const colKey of Object.keys(mergeInfo)) {
              if (mergeInfo[colKey] && mergeInfo[colKey].isFirst) {
                hasNewGroup = true
                break
              }
            }
          }

          if (hasNewGroup) {
            classes.push('merge-group-divider')
          }
        } else {
          // 没有合并信息时，每行视为独立组，添加分割线
          classes.push('merge-group-divider')
        }
      }
      return classes
    },

    // 防重复提交的PDF生成包装器
    async handleGeneratePDF() {
      // 防止重复点击
      if (this.loading) {
        console.log('PDF正在生成中，忽略重复点击')
        this.$message.warning('PDF正在生成中，请稍候...')
        return
      }

      // 立即设置loading状态，防止快速连续点击
      this.loading = true

      // 🕐 开始计时
      const startTime = Date.now()
      console.log('⏰ PDF导出开始时间:', new Date(startTime).toLocaleTimeString())

      try {
        await this.generatePDF()

        // 🕐 计算总耗时
        const endTime = Date.now()
        const totalTime = endTime - startTime
        const seconds = (totalTime / 1000).toFixed(2)
        console.log('⏰ PDF导出完成时间:', new Date(endTime).toLocaleTimeString())
        console.log(`🎯 PDF导出总耗时: ${seconds}秒 (${totalTime}ms)`)
        this.$message.success(`🎉 PDF生成成功！耗时: ${seconds}秒`)

      } catch (error) {
        const endTime = Date.now()
        const totalTime = endTime - startTime
        const seconds = (totalTime / 1000).toFixed(2)
        console.error('PDF生成失败:', error)
        console.log(`❌ PDF导出失败，耗时: ${seconds}秒`)
        this.$message.error('PDF生成失败: ' + (error.message || '未知错误'))
      } finally {
        // 确保loading状态被重置
        this.loading = false
      }
    },

    // 根据location调用不同的PDF生成方法
    handleGeneratePDFByLocation() {
      // 二次点击：在用户手势有效期内直接唤起已排版好的 iframe 打印
      if (this.preparedPrintSession && this.preparedPrintSession.ready) {
        this.retryPreparedPrint()
        return
      }

      const fileName = this.generateFileName()
      const originalTitle = document.title
      this.setDocumentTitle(fileName)

      if (this.formData.location === 'CN') {
        this.downloadPDFNative(originalTitle)
      } else if (this.formData.location === 'US') {
        this.downloadPDFNativeHwc(originalTitle)
      } else {
        this.downloadPDFNativeDH(originalTitle)
      }
    },

    /** 清除待打印会话（iframe 等） */
    clearPreparedPrintSession() {
      const session = this.preparedPrintSession
      if (!session) return
      try {
        if (session.iframe && session.iframe.parentNode) {
          session.iframe.parentNode.removeChild(session.iframe)
        }
      } catch (e) { /* noop */ }
      if (typeof session.onCleanup === 'function') session.onCleanup()
      this.preparedPrintSession = null
    },

    /** 二次点击：对已完成排版的 iframe 立即调用 print()（新手势有效） */
    async retryPreparedPrint() {
      const session = this.preparedPrintSession
      if (!session || !session.ready || !session.win) {
        this.clearPreparedPrintSession()
        return
      }
      console.log('【PDF调试】使用已排版会话，二次唤起打印预览')
      const printOpened = await this.invokeIframePrintDialog(session.win)
      if (!printOpened) {
        this.$message.warning('打印预览仍未打开，请检查浏览器打印/弹窗权限')
        return
      }
      await this.waitPrintDialogClosed(session.win)
      this.clearPreparedPrintSession()
      console.log('📄 PDF导出完成（二次点击 iframe 打印）')
    },

    // 关闭预览弹窗
    closePreviewDialog() {
      this.previewDialogVisible = false
      this.previewHtmlContent = ''
      this.previewPageCount = 1
      this.previewCurrentPage = 0
    },

    onPreviewIframeLoad() {
      if (this.previewPageCount > 1) {
        this.$nextTick(() => this.scrollPreviewToPage(this.previewCurrentPage))
      }
    },

    scrollPreviewToPage(pageIdx) {
      const iframe = this.$refs.previewIframe
      if (!iframe) return
      const doc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document)
      if (!doc) return
      const section = doc.querySelector('.pdf-page-section-' + pageIdx) ||
        doc.getElementById('pdf-preview-page-' + pageIdx)
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },

    previewPrevPage() {
      if (this.previewCurrentPage <= 0) return
      this.previewCurrentPage--
      this.$nextTick(() => this.scrollPreviewToPage(this.previewCurrentPage))
    },

    previewNextPage() {
      if (this.previewCurrentPage >= this.previewPageCount - 1) return
      this.previewCurrentPage++
      this.$nextTick(() => this.scrollPreviewToPage(this.previewCurrentPage))
    },

    // 根据 location 选择对应预览方法
    async handlePreviewByLocation() {
      if (this.rawTableData.length === 0) {
        this.$message.warning('请先上传Excel文件!')
        return
      }
      const location = this.formData.location
      this.previewLoading = true
      this.previewDialogVisible = true
      try {
        if (location === 'CN') {
          await this.previewPDFNative()
        } else if (location === 'US') {
          await this.previewPDFNativeHwc()
        } else {
          await this.previewPDFNativeDH()
        }
      } catch (e) {
        this.$message.error('预览生成失败: ' + (e && e.message ? e.message : e))
        this.previewDialogVisible = false
      } finally {
        this.previewLoading = false
      }
    },

    /**
     * 构建预览 HTML：与 printViaIframe 逻辑完全一致，包含分页测量和多页布局重构，
     * 最终注入屏幕展示样式，让每一页以独立白色卡片形式呈现。
     */
    buildPreviewHtml({ pdfContent, buildCss, contentSelector }) {
      return new Promise(async (resolve, reject) => {
        try {
          await this.applyTableCellStyles()
          await this.$nextTick()
          await new Promise(r => setTimeout(r, 100))

          pdfContent.style.display = 'block'
          pdfContent.style.visibility = 'visible'
          await new Promise(r => setTimeout(r, 50))

          await this.waitForPdfImagesLoadedInRoot(pdfContent)

          const html = pdfContent.outerHTML
          const pageWidthMm = this.getPdfPageWidthMm()
          const measureCss = buildCss(pageWidthMm, 4000)
          const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style id="__print_style__">${measureCss}</style></head><body>${html}</body></html>`

          // 创建隐藏测量 iframe，与 printViaIframe 保持一致
          const iframe = document.createElement('iframe')
          iframe.style.cssText = `position:fixed;right:0;bottom:0;width:${this.getPdfMeasureIframeWidthMm()}mm;height:600px;border:0;visibility:hidden;pointer-events:none;`
          document.body.appendChild(iframe)

          iframe.onload = async () => {
            try {
              const win = iframe.contentWindow
              const doc = iframe.contentDocument || (win && win.document)
              if (!doc || !win) {
                try { document.body.removeChild(iframe) } catch (_) {}
                reject(new Error('预览 iframe 加载失败'))
                return
              }

              await this.waitIframeImagesWithTimeout(doc, 5000, 8000)

              const target = doc.querySelector(contentSelector) || doc.body
              win.scrollTo(0, 0)
              // eslint-disable-next-line no-unused-expressions
              target.offsetHeight

              const PX_PER_MM = 96 / 25.4
              const A4_MIN_HEIGHT_MM = this.getPdfPageMinHeightMm()
              const MM_BUFFER = 8
              const MAX_PAGE_HEIGHT_MM = this.getMaxPageHeightMm()

              const realHeightPx = this.measurePdfContentHeightPx(target)
              let contentHeightMm = Math.ceil(realHeightPx / PX_PER_MM) + MM_BUFFER
              let finalHeightMm = Math.max(contentHeightMm, A4_MIN_HEIGHT_MM)

              const styleEl = doc.getElementById('__print_style__')
              let pageHeightsMm = []
              let isMultiPage = false

              if (finalHeightMm > MAX_PAGE_HEIGHT_MM) {
                // ======= 多页分页模式（与 printViaIframe 一致）=======
                isMultiPage = true
                pageHeightsMm = this.applyMultiPageLayout(doc, {
                  maxPageHeightMm: MAX_PAGE_HEIGHT_MM,
                  pxPerMm: PX_PER_MM,
                  a4HeightMm: A4_MIN_HEIGHT_MM,
                  mmBuffer: MM_BUFFER,
                  buildCss,
                  contentSelector
                })
                if (Array.isArray(pageHeightsMm) && pageHeightsMm.length > 0) {
                  const multiPageCss = this.buildMultiPageCss(pageHeightsMm, buildCss, contentSelector)
                  if (styleEl) styleEl.textContent = multiPageCss
                  await new Promise(r => setTimeout(r, 80))
                  this.applySectionHeightsToDom(doc, pageHeightsMm)
                  pageHeightsMm = await this.recalibrateMultiPageHeights(doc, {
                    initialHeightsMm: pageHeightsMm,
                    buildCss,
                    contentSelector,
                    styleEl,
                    pxPerMm: PX_PER_MM,
                    mmBuffer: MM_BUFFER,
                    minHeightMm: A4_MIN_HEIGHT_MM,
                  })
                }
              } else {
                // ======= 单页模式（与 printViaIframe 一致）=======
                if (styleEl) styleEl.textContent = buildCss(pageWidthMm, finalHeightMm)
                await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
                await new Promise(r => setTimeout(r, 80))

                win.scrollTo(0, 0)
                const realHeightPx2 = this.measurePdfContentHeightPx(target)
                const contentHeightMm2 = Math.ceil(realHeightPx2 / PX_PER_MM) + MM_BUFFER
                if (contentHeightMm2 > finalHeightMm) {
                  finalHeightMm = Math.max(contentHeightMm2, A4_MIN_HEIGHT_MM)
                  if (styleEl) styleEl.textContent = buildCss(pageWidthMm, finalHeightMm)
                  await new Promise(r => setTimeout(r, 50))
                }
                pageHeightsMm = [finalHeightMm]
              }

              // 注入屏幕展示样式（叠加在打印 CSS 之后，让每页以白色纸张卡片呈现）
              const screenStyleEl = doc.createElement('style')
              screenStyleEl.textContent = this.buildScreenPreviewCss(contentSelector, pageHeightsMm, isMultiPage)
              doc.head.appendChild(screenStyleEl)

              await new Promise(r => setTimeout(r, 80))

              // 提取最终 HTML（含已重构的 DOM 和完整 CSS）
              const finalHtml = '<!DOCTYPE html>\n' + doc.documentElement.outerHTML

              try { document.body.removeChild(iframe) } catch (_) {}
              this.previewHtmlContent = finalHtml
              this.previewPageCount = Math.max(pageHeightsMm.length, 1)
              this.previewCurrentPage = 0
              resolve()
            } catch (e) {
              try { document.body.removeChild(iframe) } catch (_) {}
              reject(e)
            }
          }

          iframe.srcdoc = fullHtml
        } catch (e) {
          reject(e)
        }
      })
    },

    /**
     * 生成屏幕预览 CSS：覆盖打印样式，将每个页面段渲染为独立白色卡片，背景为灰色。
     */
    buildScreenPreviewCss(contentSelector, pageHeightsMm, isMultiPage) {
      const pageWidthMm = this.getPdfPageWidthMm()
      const sectionHeightStyles = isMultiPage
        ? pageHeightsMm.map((hMm, idx) =>
          `.pdf-page-section-${idx} {
            width: ${pageWidthMm}mm !important;
            height: ${hMm}mm !important;
            max-height: ${hMm}mm !important;
            min-height: ${hMm}mm !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }`
        ).join('\n')
        : ''

      return `
        html, body {
          background: #6b6b6b !important;
          margin: 0 !important;
          padding: 24px 0 !important;
          box-sizing: border-box !important;
          width: auto !important;
          height: auto !important;
        }
        ${contentSelector} {
          display: block !important;
          visibility: visible !important;
        }
        ${isMultiPage ? `
          .pdf-page-section {
            margin: 0 auto 20px auto !important;
            box-shadow: 0 4px 20px rgba(0,0,0,0.5) !important;
            background: #fff !important;
          }
          .pdf-page-section:last-child { margin-bottom: 0 !important; }
          ${sectionHeightStyles}
        ` : `
          ${contentSelector} {
            margin: 0 auto !important;
            box-shadow: 0 4px 20px rgba(0,0,0,0.5) !important;
          }
        `}
      `
    },

    // 国内直发预览
    async previewPDFNative() {
      const pdfContent = this.$refs.pdfContent
      if (!pdfContent) throw new Error('未找到PDF内容容器')
      const hostUrl = window.location.origin
      await this.buildPreviewHtml({
        pdfContent,
        buildCss: (w, h) => this.getPrintStyles(w, h, hostUrl),
        contentSelector: '.pdf-content'
      })
    },

    // 海外仓预览
    async previewPDFNativeHwc() {
      const pdfContent = this.$refs.pdfContentHwc
      if (!pdfContent) throw new Error('未找到海外仓PDF内容容器')
      const hostUrl = window.location.origin
      await this.buildPreviewHtml({
        pdfContent,
        buildCss: (w, h) => this.getHwcPrintStyles(w, h, hostUrl),
        contentSelector: '.pdf-content-hwc'
      })
    },

    // 大货预览
    async previewPDFNativeDH() {
      const pdfContent = this.$refs.pdfContentDH
      if (!pdfContent) throw new Error('未找到大货PDF内容容器')
      const hostUrl = window.location.origin
      await this.buildPreviewHtml({
        pdfContent,
        buildCss: (w, h) => this.getHwcPrintStyles(w, h, hostUrl),
        contentSelector: '.pdf-content-hwc'
      })
    },

    // 打开Terms链接
    openTermsLink() {
      window.open('https://dropshipchinapro.com/', '_blank')
    },

    async handleSaleChange(val){
      await this.getBusinesOptions();
      if(this.salespersonOptions.length > 0){
        this.salespersonOptions.forEach((items)=>{
          if(items.userId === val){
            this.formData.salesperson = items.userName;
            this.formData.email = items.email || '';
            this.formData.whatsApp = items.whatsApp || '';
          }
        })
      }
    },
    // 标准化字段名：转小写，空格转下划线，去除前后空格，处理单位括号
    normalizeFieldName(fieldName) {
      if (!fieldName) return ''
      let normalizedName = String(fieldName).trim().toLowerCase()

      // 检查是否包含中文或英文括号内的单位
      const unitRegex = /^(.+?)\s*[（(]([^）)]+)[）)]\s*$/
      const match = normalizedName.match(unitRegex)

      if (match) {
        // 提取主字段名和单位
        const mainField = match[1].trim().replace(/\s+/g, '_')
        const unit = match[2].trim().replace(/\s+/g, '_')
        return `${mainField}_${unit}`
      }

      // 没有单位的情况，按原逻辑处理
      return normalizedName.replace(/\s+/g, '_')
    },

    // 动态调整displayColumns以兼容带单位的字段
    adjustDisplayColumnsForUnits(originalHeaders, normalizedHeaders) {
      // 创建一个映射，记录哪些字段有单位变化
      const fieldMapping = {}

      originalHeaders.forEach((original, index) => {
        const normalized = normalizedHeaders[index]
        if (original && normalized) {
          // 检查是否是带单位的字段
          const originalLower = original.toString().trim().toLowerCase()
          const unitRegex = /^(.+?)\s*[（(]([^）)]+)[）)]\s*$/
          const match = originalLower.match(unitRegex)

          if (match) {
            const baseField = match[1].trim().replace(/\s+/g, '_')
            fieldMapping[baseField] = {
              originalKey: baseField,
              newKey: normalized,
              originalLabel: original.toString().trim()
            }
          }
        }
      })

      // 保存字段映射关系，用于数据处理（带单位字段名 -> 基础字段名）
      this.fieldKeyMapping = {}
      Object.values(fieldMapping).forEach(mapping => {
        this.fieldKeyMapping[mapping.newKey] = mapping.originalKey
      })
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

    handleExcelChange(file, fileList) {
      this.fileList = fileList.slice(-1);
      if (file.raw) {
        this.formData.excelFile = file.raw
        if(this.formData.location === 'CN'){
          this.parseExcel(file.raw)
        }else if(this.formData.location === 'US'){
          this.parseExcelHYC(file.raw)
        }else {
          this.parseExcelDH(file.raw)
        }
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

    //  国内直发Excel解析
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
                // 对于字符串类型，处理换行符
                if (typeof cellValue === 'string') {
                  // 保留换行符，将Excel的换行符转换为HTML可识别的换行符
                  cellValue = cellValue.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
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
          const originalHeaders = headerRow.map(header => {
            // 获取原始表头文本
            if (typeof header === 'object' && header.result !== undefined) {
              return header.result || ''
            }
            return header || ''
          })

          const headers = originalHeaders.map(header => this.normalizeFieldName(header))

          if (headers.length === 0) {
            this.$message.error('Excel文件表头为空!')
            return
          }

          // 动态调整displayColumns以兼容带单位的字段
          this.adjustDisplayColumnsForUnits(originalHeaders, headers)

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

            // 处理其他对象类型的字段，取result值并处理换行符
            Object.keys(row).forEach(key => {
              if (key !== 'product_picture' && key !== 'more_details' && typeof row[key] === 'object' && row[key] && row[key].result !== undefined) {
                let resultValue = row[key].result
                // 如果result是字符串，处理换行符
                if (typeof resultValue === 'string') {
                  resultValue = resultValue.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
                }
                row[key] = resultValue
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
            // console.log('📊 解析后的表头:', headers)
            // console.log('📊 原始表头:', originalHeaders)
            // console.log('📊 解析后的数据:', dataRows.slice(0, 2)) // 只显示前2行数据

            // 应用表格单元格样式到预览
            this.$nextTick(() => {
              setTimeout(() => {
                this.applyTableCellStyles()
              }, 500)
            })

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
    // 海外仓Excel 解析
    async parseExcelHYC(file) {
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
                // 对于字符串类型，处理换行符
                if (typeof cellValue === 'string') {
                  // 保留换行符，将Excel的换行符转换为HTML可识别的换行符
                  cellValue = cellValue.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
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
          const cusfomTitle = rows[0];
          this.cusTitleInfo = cusfomTitle[0];
          const headerRow = rows[1];
          const originalHeaders = headerRow.map(header => {
            // 获取原始表头文本
            if (typeof header === 'object' && header.result !== undefined) {
              return header.result || ''
            }
            return header || ''
          })

          const headers = originalHeaders.map(header => this.normalizeFieldName(header))

          if (headers.length === 0) {
            this.$message.error('Excel文件表头为空!')
            return
          }

          // 动态调整displayColumns以兼容带单位的字段
          this.adjustDisplayColumnsForUnits(originalHeaders, headers)

          this.rawTableHeaders = headers
          // 处理数据行
          const dataRows = []
          for (let i = 2; i < rows.length; i++) {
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

            // 处理其他对象类型的字段，取result值并处理换行符
            Object.keys(row).forEach(key => {
              if (key !== 'product_picture' && key !== 'more_details' && typeof row[key] === 'object' && row[key] && row[key].result !== undefined) {
                let resultValue = row[key].result
                // 如果result是字符串，处理换行符
                if (typeof resultValue === 'string') {
                  resultValue = resultValue.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
                }
                row[key] = resultValue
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
          // this.fillMergedNumbers(dataRows)

          this.rawTableData = dataRows

          if (dataRows.length > 0) {
            this.$message.success(`Excel文件解析成功! 共${dataRows.length}行数据，识别到${headers.length}个字段`)
            // console.log('📊 解析后的表头:', headers)
            // console.log('📊 原始表头:', originalHeaders)
            // console.log('📊 解析后的数据:', dataRows.slice(0, 2)) // 只显示前2行数据

            // 应用表格单元格样式到预览
            this.$nextTick(() => {
              setTimeout(() => {
                this.applyTableCellStyles()
              }, 500)
            })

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
    // 大货Excel 解析
    async parseExcelDH(file) {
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
                // 对于字符串类型，处理换行符
                if (typeof cellValue === 'string') {
                  // 保留换行符，将Excel的换行符转换为HTML可识别的换行符
                  cellValue = cellValue.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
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
          const cusfomTitle = rows[0];
          this.cusTitleInfo = cusfomTitle[0];
          const headerRow = rows[1];
          const originalHeaders = headerRow.map(header => {
            // 获取原始表头文本
            if (typeof header === 'object' && header.result !== undefined) {
              return header.result || ''
            }
            return header || ''
          })

          const headers = originalHeaders.map(header => this.normalizeFieldName(header))

          if (headers.length === 0) {
            this.$message.error('Excel文件表头为空!')
            return
          }

          // 动态调整displayColumns以兼容带单位的字段
          this.adjustDisplayColumnsForUnits(originalHeaders, headers)

          this.rawTableHeaders = headers
          // 处理数据行
          const dataRows = []
          for (let i = 2; i < rows.length; i++) {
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

            // 处理其他对象类型的字段，取result值并处理换行符
            Object.keys(row).forEach(key => {
              if (key !== 'product_picture' && key !== 'more_details' && typeof row[key] === 'object' && row[key] && row[key].result !== undefined) {
                let resultValue = row[key].result
                // 如果result是字符串，处理换行符
                if (typeof resultValue === 'string') {
                  resultValue = resultValue.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
                }
                row[key] = resultValue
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
          // this.fillMergedNumbers(dataRows)

          this.rawTableData = dataRows

          if (dataRows.length > 0) {
            this.$message.success(`Excel文件解析成功! 共${dataRows.length}行数据，识别到${headers.length}个字段`)
            // console.log('📊 解析后的表头:', headers)
            // console.log('📊 原始表头:', originalHeaders)
            // console.log('📊 解析后的数据:', dataRows.slice(0, 2)) // 只显示前2行数据

            // 应用表格单元格样式到预览
            this.$nextTick(() => {
              setTimeout(() => {
                this.applyTableCellStyles()
              }, 500)
            })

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
            // 特殊处理图片字段：product_picture 和 more_details
            if (columnKey === 'product_picture' || columnKey === 'more_details') {
              // 收集该组中所有行的图片内容
              const allImages = []
              group.forEach(item => {
                const value = item.row[columnKey]
                if (value && typeof value === 'string' && value.trim() !== '') {
                  // 按分号分割，获取所有图片
                  const images = value.split(';').map(img => img.trim()).filter(img => img !== '')
                  allImages.push(...images)
                }
              })

              // 去重处理
              const uniqueImages = [...new Set(allImages)]
              const mergedValue = uniqueImages.join(';')

              console.log(`合并${columnKey}字段 (Number: ${number}):`)
              console.log(`- 原始图片数量: ${allImages.length}`)
              console.log(`- 去重后数量: ${uniqueImages.length}`)
              console.log(`- 合并结果: ${mergedValue.substring(0, 100)}...`)

              // 将合并后的值填充到组内所有行
              if (mergedValue !== '') {
                group.forEach(item => {
                  item.row[columnKey] = mergedValue
                })
              }
            } else {
              // 其他字段的原有逻辑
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
          }
        })
      })

      console.log('填充合并字段后的数据:', dataRows)

      // 调试：检查图片合并结果
      // this.debugImageMerging(dataRows)
    },

    // 等容器内所有图片加载完成后再均分行高
    // 比固定延迟更可靠：图片加载快时立即执行，慢时耐心等待，超时兜底
    // 期间通过 isEqualizing 锁定 PDF/HTML 按钮，均分结束后解锁
    waitImagesAndEqualize(containerEl) {
      if (!containerEl) return

      // 开始计数，标记进入均分状态
      this._equalizingCount++
      this.isEqualizing = true

      const finish = () => {
        this.equalizeGroupRowHeights(containerEl)
        this._equalizingCount--
        if (this._equalizingCount <= 0) {
          this._equalizingCount = 0
          this.isEqualizing = false
        }
      }

      const imgs = Array.from(containerEl.querySelectorAll('img'))
      const unloaded = imgs.filter(img => !img.complete)

      if (unloaded.length === 0) {
        finish()
        return
      }

      let resolved = false
      const run = () => {
        if (resolved) return
        resolved = true
        finish()
      }
      // 每张图片 load/error 后检查是否全部完成
      let done = 0
      const check = () => { if (++done >= unloaded.length) run() }
      unloaded.forEach(img => {
        img.addEventListener('load', check, { once: true })
        img.addEventListener('error', check, { once: true })
      })
      // 3 秒兜底，防止个别图片永远不触发事件
      setTimeout(run, 3000)
    },

    // 均分 More Details 合并单元格所在分组的各行高度
    // 原理：获取 rowspan 合并格实际渲染高度，再除以行数，强制每行等高
    equalizeGroupRowHeights(containerEl) {
      const container = containerEl || this.$el
      if (!container) return

      const groups = container.querySelectorAll('.individual-table')
      groups.forEach(group => {
        const tbody = group.querySelector('tbody')
        if (!tbody) return
        const rows = Array.from(tbody.querySelectorAll('tr'))
        if (rows.length <= 1) return

        // 先重置所有行的强制高度，获得浏览器自然布局
        rows.forEach(tr => { tr.style.height = '' })

        // 找到 more_details 合并单元格（rowspan 跨越所有行）
        const moreCell = tbody.querySelector('td.col-more-details-merged')
        if (!moreCell) return

        // getBoundingClientRect 强制同步 reflow，获取真实渲染高度
        const totalHeight = moreCell.getBoundingClientRect().height
        if (totalHeight <= 0) return

        const equalHeight = Math.floor(totalHeight / rows.length)
        if (equalHeight <= 0) return

        console.log(`均分行高: 合并格总高=${totalHeight}px, 行数=${rows.length}, 每行=${equalHeight}px`)

        // 对每一行设置强制等高
        rows.forEach(tr => {
          tr.style.height = equalHeight + 'px'
        })
      })
    },

    // 预加载图片到浏览器缓存
    async preloadImages() {
      const imageUrls = new Set()

      try {
        // 收集所有图片URL
        this.groupedTableData.forEach(group => {
          // 处理产品图片
          if (group.mergedData.product_picture) {
            const pictures = this.parseMultipleItems(group.mergedData.product_picture)
            pictures.forEach(pic => {
              if (this.isValidImageUrl(pic)) {
                imageUrls.add(pic)
              }
            })
          }

          // 处理详情图片
          group.rows.forEach(row => {
            if (row.more_details) {
              const details = this.parseMultipleItems(row.more_details)
              details.forEach(detail => {
                if (this.isValidImageUrl(detail)) {
                  imageUrls.add(detail)
                }
              })
            }
          })
        })
      } catch (error) {
        console.warn('收集图片URL时出错:', error)
      }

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

    async generatePDF() {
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

      console.log('🎯 开始PDF生成流程，数据量:', this.rawTableData.length)

      // 移除内存检查，专注最大清晰度
      console.log('🎯 使用最大清晰度模式，无内存限制')

      // 大数据量提示（仅提示，不限制）
      if (this.rawTableData.length > 100) {
        console.log(`📊 处理 ${this.rawTableData.length} 行数据，使用最大清晰度模式`)
        this.$message.info(`正在处理 ${this.rawTableData.length} 行数据，使用最大清晰度模式，请耐心等待...`)
      }

      // 移除超时限制，允许大文件完整生成
      console.log('🚀 无超时限制模式，允许大文件完整生成')

      try {
        // 大数据量时显示详细进度
        if (this.rawTableData.length > 100) {
          this.$message.info(`正在处理 ${this.rawTableData.length} 条数据，请耐心等待...`)
        }

        // 📸 阶段1：预加载图片
        const preloadStart = Date.now()
        console.log('📸 阶段1：开始预加载图片...')
        await this.preloadImages()
        const preloadTime = Date.now() - preloadStart
        console.log(`📸 阶段1完成：图片预加载耗时 ${(preloadTime / 1000).toFixed(2)}秒`)

        // ⚖️ 阶段1.5：图片加载完毕后均分 More Details 各行高度
        await this.$nextTick()
        const pdfContainer = this.formData.location === 'CN'
          ? this.$refs.pdfContent
          : (this.formData.location === 'US' ? this.$refs.pdfContentHwc : this.$refs.pdfContentDH)
        this.equalizeGroupRowHeights(pdfContainer)
        console.log('⚖️ 行高均分完成')

        // 🎨 阶段2：分区域渲染
        const renderStart = Date.now()
        console.log('🎨 阶段2：开始分区域渲染...')
        await this.generatePDFWithSectionedRendering()
        const renderTime = Date.now() - renderStart
        console.log(`🎨 阶段2完成：分区域渲染耗时 ${(renderTime / 1000).toFixed(2)}秒`)

        console.log('✅ PDF生成完成')
        console.log(`📊 各阶段耗时统计:`)
        console.log(`  - 图片预加载: ${(preloadTime / 1000).toFixed(2)}秒`)
        console.log(`  - 分区域渲染: ${(renderTime / 1000).toFixed(2)}秒`)

      } catch (error) {
        console.error('❌ PDF生成失败:', error)

        // 提供更详细的错误信息
        let errorMessage = 'PDF生成失败'
        if (error.message?.includes('toLowerCase')) {
          errorMessage = '数据处理出错，可能是图片信息格式不正确'
        } else if (error.message?.includes('Canvas')) {
          errorMessage = 'PDF渲染失败，请检查数据内容'
        } else if (error.message?.includes('14400')) {
          errorMessage = 'PDF内容过大，请减少数据量'
        }

        this.$message.error(errorMessage)
        throw error // 重新抛出错误供上层处理

      } finally {
        console.log('🔄 PDF生成流程结束')
      }
    },

    resetForm() {
      this.$refs.form.resetFields()
      this.formData.excelFile = null
      this.rawTableData = []
      this.rawTableHeaders = []
      this.excelLoading = false // 重置Excel loading状态
      if(this.$refs.uploadForm){
        this.$refs.uploadForm.clearFiles();
      }
      // 重置displayColumns到原始状态
      this.resetDisplayColumns()
      // 清空字段映射
      this.fieldKeyMapping = {};
      this.formData.salesperson = '';
    },

    // 重置displayColumns到原始状态
    resetDisplayColumns() {
      this.displayColumns = [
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
        { key: 'oversize_fee', label: 'Oversize Fee', class: 'col-oversize-fee' },
        { key: 'eu_process_cost', label: 'Other Fee', class: 'col-misc-other-fee' },
        { key: 'shipping_fee', label: 'Shipping Fee', class: 'col-shipping-fee' },
        { key: 'total', label: 'Total', class: 'col-total' },
        { key: 'local_fulfillment', label: 'Local Fulfillment (Start from)', class: 'col-local-fulfillment' },
        { key: 'more_details', label: 'More details', class: 'col-more-details' },
        { key: 'moq_text', label: 'MOQ', class: 'col-moq-text' }
      ]
    },

    getImageUrl(url) {
      if (!url || typeof url !== 'string') return '';

      try {
        // 如果已经是完整的URL
        if (url.startsWith('http://') || url.startsWith('https://')) {
          return url;
        }

        // 如果是相对路径或文件名，可以在这里添加处理逻辑
        // 例如：拼接基础URL
        return url;
      } catch (error) {
        console.warn('获取图片URL时出错:', error);
        return '';
      }
    },

    handleImageError(event) {
      console.log('图片加载失败:', event.target.src);
      // 设置默认占位图片
      event.target.style.display = 'none';
      const placeholder = event.target.parentNode;
      if (placeholder) {
        placeholder.innerHTML = "";
        // <div class="placeholder-box"></div>
        // placeholder.className = 'product-placeholder';
      }
    },

    // 检查是否为有效的图片URL
    isValidImageUrl(url) {
      if (!url || typeof url !== 'string') return false;
      try {
        const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
        const lowerUrl = url.toLowerCase();
        return imageExtensions.some(ext => lowerUrl.includes(ext)) || url.startsWith('http');
      } catch (error) {
        console.warn('检查图片URL时出错:', error);
        return false;
      }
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
              .filter(pic => pic && typeof pic === 'string' && pic.trim() !== '')

            if (validPictures.length > 0) {
              try {
                // 如果有多个图片，合并它们（去重）
                const allPictures = validPictures.join(';').split(';')
                  .map(pic => typeof pic === 'string' ? pic.trim() : '')
                  .filter(pic => pic !== '')
                const uniquePictures = [...new Set(allPictures)]
                mergedRow[key] = uniquePictures.join(';')
              } catch (error) {
                console.warn('处理产品图片时出错:', error);
                mergedRow[key] = ''
              }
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
              const qty = row[key] || ''
              return qty
            }, 0)
            mergedRow[key] = totalQuantity
          } else if (key === 'local_fulfillment') {
            // 取第一个非空的本地履行价格
            const validFulfillment = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validFulfillment ? validFulfillment[key] : ''
          } else {
            mergedRow[key] = firstRow[key] || ''
          }
        } else {
          // 不需要合并的列，特殊处理图片字段
          if (key === 'more_details') {
            // more_details字段需要合并处理，即使不在mergeColumns中
            const validDetails = group
              .map(row => row[key])
              .filter(detail => detail && typeof detail === 'string' && detail.trim() !== '')

            if (validDetails.length > 0) {
              try {
                // 合并所有内容（去重）
                const allDetails = validDetails.join(';').split(';')
                  .map(detail => typeof detail === 'string' ? detail.trim() : '')
                  .filter(detail => detail !== '')
                const uniqueDetails = [...new Set(allDetails)]
                mergedRow[key] = uniqueDetails.join(';')
                console.log(`processMergedRows: ${key}合并后包含${uniqueDetails.length}个内容`)
              } catch (error) {
                console.warn(`处理${key}时出错:`, error);
                mergedRow[key] = ''
              }
            } else {
              mergedRow[key] = ''
            }
          } else {
            // 其他不需要合并的列，取第一个非空值
            const validValue = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validValue ? validValue[key] : ''
          }
        }
      })

      return mergedRow
    },

    // 处理海外仓合并的行数据
    processMergedRowsHwc(group) {
      if (group.length === 0) return {}

      const mergedRow = {}
      const firstRow = group[0]

      this.displayColumnsHYC.forEach(column => {
        const key = column.key
        if (this.mergeColumns.includes(key)) {
          // 需要合并的列
          if (key === 'number') {
            mergedRow[key] = firstRow[key]
          } else if (key === 'product_picture') {
            // 收集所有非空的图片URL，用分号连接
            const validPictures = group
              .map(row => row[key])
              .filter(pic => pic && typeof pic === 'string' && pic.trim() !== '')

            if (validPictures.length > 0) {
              try {
                // 如果有多个图片，合并它们（去重）
                const allPictures = validPictures.join(';').split(';')
                  .map(pic => typeof pic === 'string' ? pic.trim() : '')
                  .filter(pic => pic !== '')
                const uniquePictures = [...new Set(allPictures)]
                mergedRow[key] = uniquePictures.join(';')
              } catch (error) {
                console.warn('处理产品图片时出错:', error);
                mergedRow[key] = ''
              }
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
              const qty = row[key] || ''
              return qty
            }, 0)
            mergedRow[key] = totalQuantity
          } else if (key === 'local_fulfillment') {
            // 取第一个非空的本地履行价格
            const validFulfillment = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validFulfillment ? validFulfillment[key] : ''
          } else {
            mergedRow[key] = firstRow[key] || ''
          }
        } else {
          // 不需要合并的列，特殊处理图片字段
          if (key === 'more_details') {
            // more_details字段需要合并处理，即使不在mergeColumns中
            const validDetails = group
              .map(row => row[key])
              .filter(detail => detail && typeof detail === 'string' && detail.trim() !== '')

            if (validDetails.length > 0) {
              try {
                // 合并所有内容（去重）
                const allDetails = validDetails.join(';').split(';')
                  .map(detail => typeof detail === 'string' ? detail.trim() : '')
                  .filter(detail => detail !== '')
                const uniqueDetails = [...new Set(allDetails)]
                mergedRow[key] = uniqueDetails.join(';')
                console.log(`processMergedRows: ${key}合并后包含${uniqueDetails.length}个内容`)
              } catch (error) {
                console.warn(`处理${key}时出错:`, error);
                mergedRow[key] = ''
              }
            } else {
              mergedRow[key] = ''
            }
          } else {
            // 其他不需要合并的列，取第一个非空值
            const validValue = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validValue ? validValue[key] : ''
          }
        }
      })

      return mergedRow
    },

    // 处理大货合并的行数据
    processMergedRowsDH(group) {
      if (group.length === 0) return {}

      const mergedRow = {}
      const firstRow = group[0]

      this.displayColumnsDH.forEach(column => {
        const key = column.key
        if (this.mergeColumns.includes(key)) {
          // 需要合并的列
          if (key === 'number') {
            mergedRow[key] = firstRow[key]
          } else if (key === 'product_picture') {
            // 收集所有非空的图片URL，用分号连接
            const validPictures = group
              .map(row => row[key])
              .filter(pic => pic && typeof pic === 'string' && pic.trim() !== '')

            if (validPictures.length > 0) {
              try {
                // 如果有多个图片，合并它们（去重）
                const allPictures = validPictures.join(';').split(';')
                  .map(pic => typeof pic === 'string' ? pic.trim() : '')
                  .filter(pic => pic !== '')
                const uniquePictures = [...new Set(allPictures)]
                mergedRow[key] = uniquePictures.join(';')
              } catch (error) {
                console.warn('处理产品图片时出错:', error);
                mergedRow[key] = ''
              }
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
              const qty = row[key] || ''
              return qty
            }, 0)
            mergedRow[key] = totalQuantity
          } else if (key === 'local_fulfillment') {
            // 取第一个非空的本地履行价格
            const validFulfillment = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validFulfillment ? validFulfillment[key] : ''
          } else {
            mergedRow[key] = firstRow[key] || ''
          }
        } else {
          // 不需要合并的列，特殊处理图片字段
          if (key === 'more_details') {
            // more_details字段需要合并处理，即使不在mergeColumns中
            const validDetails = group
              .map(row => row[key])
              .filter(detail => detail && typeof detail === 'string' && detail.trim() !== '')

            if (validDetails.length > 0) {
              try {
                // 合并所有内容（去重）
                const allDetails = validDetails.join(';').split(';')
                  .map(detail => typeof detail === 'string' ? detail.trim() : '')
                  .filter(detail => detail !== '')
                const uniqueDetails = [...new Set(allDetails)]
                mergedRow[key] = uniqueDetails.join(';')
                console.log(`processMergedRows: ${key}合并后包含${uniqueDetails.length}个内容`)
              } catch (error) {
                console.warn(`处理${key}时出错:`, error);
                mergedRow[key] = ''
              }
            } else {
              mergedRow[key] = ''
            }
          } else {
            // 其他不需要合并的列，取第一个非空值
            const validValue = group.find(row => row[key] && row[key] !== '')
            mergedRow[key] = validValue ? validValue[key] : ''
          }
        }
      })

      return mergedRow
    },

    formatMoneyValue(value, rowItem) {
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

      return `${this.currencySymbol(rowItem)}${numericValue.toFixed(2)}`
    },

    // 处理多图片/文本字符串，按分号分割为数组
    parseMultipleItems(value) {
      if (!value) {
        return []
      }
      if (typeof value !== 'string') {
        // 如果不是字符串，尝试转换
        try {
          value = String(value)
        } catch (error) {
          console.warn('转换值为字符串时出错:', error)
          return []
        }
      }
      try {
        return value.split(';').filter(item => item && item.trim() !== '')
      } catch (error) {
        console.warn('解析多项数据时出错:', error);
        return []
      }
    },

    // 判断是否为图片URL
    isImageUrl(url) {
      if (!url || typeof url !== 'string') return false
      try {
        return url.includes('http://') || url.includes('https://') || this.isValidImageUrl(url)
      } catch (error) {
        console.warn('判断图片URL时出错:', error);
        return false;
      }
    },

    // 处理表格单元格样式的方法
    async applyTableCellStyles() {
      try {
        await this.$nextTick()

        return new Promise((resolve) => {
          // 同时查询国内直发和海外仓的表格
          const tables = document.querySelectorAll('.pdf-content .data-table, .pdf-content-hwc .data-table')

          if (tables.length === 0) {
            resolve()
            return
          }

          tables.forEach((table, tableIndex) => {
            const rows = table.querySelectorAll('tbody tr')
            // 分析每列的合并情况
            const columnMergedInfo = this.analyzeColumnMerging(table);

            rows.forEach((row, rowIndex) => {
              const cells = row.querySelectorAll('td');
              cells.forEach((cell, cellIndex) => {
                const keys = cell.getAttribute('coluKey');
                // 1. 合并列下的所有单元格添加CSS类
                if (columnMergedInfo[keys]) {
                  cell.classList.add('merged-column-cell');
                }
              })
            })
            const lastRowCells = this.getLastCellInEachColumn(table)
            lastRowCells.forEach(cell=>{
              // 根据表格类型选择对应的合并列配置
              const isHwcTable = table.closest('.pdf-content-hwc')
              const mergeColumnsConfig = isHwcTable ? (this.formData.location === 'US'?this.mergeColumnsHwc : this.mergeColumnsDH): this.mergeColumns

              mergeColumnsConfig.forEach(oos=>{
                if(oos === cell.columKey){
                  cell.element.classList.add('last-merged-cell');
                }
              })
            })



          })

          resolve()
        })

      } catch (error) {
        // 静默处理错误
      }
    },
    // 获取表格中每列的最后一个单元格
    getLastCellInEachColumn(table) {
      const rows = table.querySelectorAll('tbody tr')
      if (rows.length === 0) return []

      const columnLastCells = []
      const columnCellMap = {} // 记录每列的所有单元格

      // 遍历所有行，收集每列的单元格
      rows.forEach((row, rowIndex) => {
        const cells = row.querySelectorAll('td')
        let currentColumnIndex = 0

        cells.forEach((cell) => {

          // 跳过被合并占用的列位置
          while (columnCellMap[currentColumnIndex] &&
          columnCellMap[currentColumnIndex].some(cellInfo =>
            cellInfo.rowspan > rowIndex - cellInfo.startRow
          )) {
            currentColumnIndex++
          }

          // 获取单元格的rowspan和colspan
          const rowspan = parseInt(cell.getAttribute('rowspan') || '1')
          const colspan = parseInt(cell.getAttribute('colspan') || '1')

          // 为当前单元格占用的所有列位置记录信息
          for (let colOffset = 0; colOffset < colspan; colOffset++) {
            const columnIndex = currentColumnIndex + colOffset

            if (!columnCellMap[columnIndex]) {
              columnCellMap[columnIndex] = []
            }

            columnCellMap[columnIndex].push({
              element: cell,
              rowIndex: rowIndex,
              startRow: rowIndex,
              rowspan: rowspan,
              colspan: colspan,
              isMainCell: colOffset === 0 // 标记是否是合并单元格的主单元格
            })
          }

          currentColumnIndex += colspan
        })
      })

      // 找出每列的最后一个单元格
      Object.keys(columnCellMap).forEach(columnIndex => {
        const cellsInColumn = columnCellMap[columnIndex]

        if (cellsInColumn.length > 0) {
          // 找到该列中行索引最大的单元格
          const lastCell = cellsInColumn.reduce((latest, current) => {
            const latestEndRow = latest.rowIndex + latest.rowspan - 1
            const currentEndRow = current.rowIndex + current.rowspan - 1
            return currentEndRow > latestEndRow ? current : latest
          })

          columnLastCells[parseInt(columnIndex)] = {
            columKey:  lastCell.element.getAttribute('coluKey'),
            element: lastCell.element,
            columnIndex: parseInt(columnIndex),
            rowIndex: lastCell.rowIndex,
            endRowIndex: lastCell.rowIndex + lastCell.rowspan - 1,
            rowspan: lastCell.rowspan,
            colspan: lastCell.colspan,
            isMainCell: lastCell.isMainCell
          }
        }
      })

      return columnLastCells
    },
    // 分析每列的合并情况
    analyzeColumnMerging(table) {
      const columnInfo = {}

      // 获取表头，用于确定列的key
      const headerRow = table.querySelector('thead tr')
      const headerCells = headerRow ? headerRow.querySelectorAll('th') : [];

      // 根据表格类型选择对应的合并列配置
      const isHwcTable = table.closest('.pdf-content-hwc')
      const mergeColumnsConfig = isHwcTable ? (this.formData.location === 'US'?this.mergeColumnsHwc:this.mergeColumnsDH) : this.mergeColumns

      headerCells.forEach((cell, index) => {
        const keys = cell.getAttribute('columKey');
        columnInfo[keys] = false;
        for(let i = 0; i < mergeColumnsConfig.length; i++){
          const item = mergeColumnsConfig[i];
          if(item === keys){
            columnInfo[keys] = true;
          }
        }

      })
      return columnInfo
    },

    // 等待 iframe 内图片加载（参考 ApiToPdfTool，避免失败图片阻塞打印）
    waitIframeImagesWithTimeout(doc, perImageTimeout = 5000, globalTimeout = 8000) {
      const imgs = Array.from(doc.getElementsByTagName('img'))
      if (imgs.length === 0) return Promise.resolve()
      const tasks = imgs.map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve()
        return new Promise(resolve => {
          let done = false
          const finish = () => { if (done) return; done = true; resolve() }
          img.addEventListener('load', finish, { once: true })
          img.addEventListener('error', finish, { once: true })
          setTimeout(finish, perImageTimeout)
        })
      })
      return Promise.race([
        Promise.all(tasks),
        new Promise(resolve => setTimeout(resolve, globalTimeout))
      ])
    },

    // 预览区图片就绪后再导出（与 ApiToPdfTool 一致）
    waitForPdfImagesLoadedInRoot(root, timeout = 10000) {
      if (!root) return Promise.resolve()
      const imgs = Array.from(root.querySelectorAll('img'))
      const tasks = imgs.map(img => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve()
        return new Promise(resolve => {
          let done = false
          const finish = () => { if (done) return; done = true; resolve() }
          img.addEventListener('load', finish, { once: true })
          img.addEventListener('error', finish, { once: true })
          setTimeout(finish, timeout)
        })
      })
      return Promise.all(tasks)
    },

    /**
     * iframe 内测量报价根节点像素高度：综合 scrollHeight 与子元素最大下边距，
     * 避免绝对定位/负 margin 导致 scrollHeight 低估，进而 @page 过短出现分页。
     */
    measurePdfContentHeightPx(rootEl) {
      if (!rootEl) return 0
      try {
        const rootRect = rootEl.getBoundingClientRect()
        let maxBottom = rootRect.height
        const nodes = rootEl.querySelectorAll('*')
        for (let i = 0; i < nodes.length; i++) {
          const cr = nodes[i].getBoundingClientRect()
          const bottom = cr.bottom - rootRect.top
          if (bottom > maxBottom) maxBottom = bottom
        }
        const sh = rootEl.scrollHeight
        const oh = rootEl.offsetHeight
        return Math.ceil(Math.max(sh, oh, maxBottom, rootRect.height))
      } catch (e) {
        return Math.ceil(Math.max(rootEl.scrollHeight || 0, rootEl.offsetHeight || 0))
      }
    },

    // Chrome「另存为 PDF」时单页过高会被静默二次切分；分页算法按安全上限拆分，保证 console 页数与导出 PDF 一致。
    getMaxPageHeightMm() { return 3000 },
    // 分页预留安全边距（mm），防止打印引擎因测量偏差再次切分最后一组
    getPageSafetyMm() { return 50 },
    getA4HeightMm() { return 297 },
    /** 标准 A4 竖版纸张宽度（mm） */
    getA4PortraitWidthMm() { return 210 },
    /** 标准 A4 横版纸张宽度（mm） */
    getA4LandscapeWidthMm() { return 297 },
    /** 根据 isBigpage 返回 PDF 页面宽度：横版 297mm / 竖版 210mm */
    getPdfPageWidthMm() {
      return this.isBigpage ? this.getA4LandscapeWidthMm() : this.getA4PortraitWidthMm()
    },
    /** 根据 isBigpage 返回 PDF 页面最小高度：横版 210mm / 竖版 297mm */
    getPdfPageMinHeightMm() {
      return this.isBigpage ? this.getA4PortraitWidthMm() : this.getA4HeightMm()
    },
    /** 测量用隐藏 iframe 宽度（页面宽度 + 余量） */
    getPdfMeasureIframeWidthMm() {
      return this.getPdfPageWidthMm() + 50
    },

    /** 创建打印用 iframe（opacity:0 比 visibility:hidden 更利于部分浏览器唤起打印） */
    createPrintIframeElement() {
      const iframe = document.createElement('iframe')
      iframe.setAttribute('aria-hidden', 'true')
      iframe.style.cssText = [
        'position:fixed',
        'left:0',
        'top:0',
        `width:${this.getPdfMeasureIframeWidthMm()}mm`,
        'height:600px',
        'border:0',
        'opacity:0',
        'pointer-events:none',
        'z-index:-1',
      ].join(';')
      document.body.appendChild(iframe)
      return iframe
    },

    /**
     * 调用 iframe 内 print() 并检测是否真正唤起打印预览（beforeprint 事件）。
     * 长时间异步排版后用户手势会失效，浏览器可能静默拦截 print()。
     */
    invokeIframePrintDialog(win) {
      return new Promise((resolve) => {
        let printStarted = false
        let settled = false
        const settle = (ok) => {
          if (settled) return
          settled = true
          resolve(ok)
        }

        win.addEventListener('beforeprint', () => {
          printStarted = true
          console.log('【PDF调试】beforeprint 已触发，打印预览已唤起')
        }, { once: true })

        try {
          if (navigator.userActivation && !navigator.userActivation.isActive) {
            console.warn('【PDF调试】用户手势已失效，window.print() 可能被浏览器静默拦截')
          }
          win.focus()
          win.print()
          console.log('【PDF调试】已调用 win.print()')
        } catch (e) {
          console.error('【PDF调试】win.print() 抛出异常:', e)
          settle(false)
          return
        }

        setTimeout(() => {
          if (printStarted) {
            settle(true)
          } else {
            console.warn('【PDF调试】beforeprint 未触发，打印预览未唤起')
            settle(false)
          }
        }, 1200)
      })
    },

    /** 等待用户关闭打印对话框 */
    waitPrintDialogClosed(win) {
      return new Promise((resolve) => {
        let settled = false
        const settle = () => {
          if (settled) return
          settled = true
          resolve()
        }
        win.addEventListener('afterprint', () => settle(), { once: true })
        const onFocus = () => {
          setTimeout(() => settle(), 500)
          window.removeEventListener('focus', onFocus)
        }
        setTimeout(() => window.addEventListener('focus', onFocus), 800)
      })
    },

    /**
     * 自建 iframe 打印（与 ApiToPdfTool.printViaIframe 一致）：
     * 先用较大 @page 高度在 iframe 内测量真实内容高度，再写入最终 @page，避免底部多余留白。
     * 当内容高度超出浏览器最大纸张限制时，自动进入多页分页模式。
     */
    printViaIframe({ html, buildCss, title, contentSelector = '.pdf-content', onCleanup }) {
      return new Promise((resolve) => {
        let finished = false
        const finish = (result) => {
          if (finished) return
          finished = true
          resolve(result || { printOpened: false })
        }

        this.clearPreparedPrintSession()
        const iframe = this.createPrintIframeElement()

        const cleanup = () => {
          try { document.body.removeChild(iframe) } catch (e) { /* noop */ }
          if (typeof onCleanup === 'function') onCleanup()
        }

        const safeTitle = (title || '').replace(/[<>]/g, '')
        const pageWidthMm = this.getPdfPageWidthMm()
        const measureCss = buildCss(pageWidthMm, 4000)
        const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title><style id="__print_style__">${measureCss}</style></head><body>${html}</body></html>`

        iframe.onload = async () => {
          try {
            const win = iframe.contentWindow
            const doc = iframe.contentDocument || (win && win.document)
            if (!doc || !win) { cleanup(); finish({ printOpened: false }); return }

            await this.waitIframeImagesWithTimeout(doc, 5000, 8000)

            const target = doc.querySelector(contentSelector) || doc.body
            win.scrollTo(0, 0)
            // eslint-disable-next-line no-unused-expressions
            target.offsetHeight
            const PX_PER_MM = 96 / 25.4
            const A4_MIN_HEIGHT_MM = this.getPdfPageMinHeightMm()
            const MM_BUFFER = 8
            const MAX_PAGE_HEIGHT_MM = this.getMaxPageHeightMm()

            const realHeightPx = this.measurePdfContentHeightPx(target)
            let contentHeightMm = Math.ceil(realHeightPx / PX_PER_MM) + MM_BUFFER
            let finalHeightMm = Math.max(contentHeightMm, A4_MIN_HEIGHT_MM)

            console.log('【PDF调试】预设临时高度: 4000mm, 内容实际渲染高度:', realHeightPx, 'px =>', contentHeightMm, 'mm, 最终纸张高度:', finalHeightMm, 'mm, 纸张宽度:', pageWidthMm, 'mm')

            const styleEl = doc.getElementById('__print_style__')

            if (finalHeightMm > MAX_PAGE_HEIGHT_MM) {
              // ======= 多页分页模式 =======
              console.log('【PDF调试】内容高度超出最大限制(' + MAX_PAGE_HEIGHT_MM + 'mm)，启用多页分页')
              let pageHeightsMm = this.applyMultiPageLayout(doc, {
                maxPageHeightMm: MAX_PAGE_HEIGHT_MM,
                pxPerMm: PX_PER_MM,
                a4HeightMm: A4_MIN_HEIGHT_MM,
                mmBuffer: MM_BUFFER,
                buildCss,
                contentSelector
              })
              if (Array.isArray(pageHeightsMm) && pageHeightsMm.length > 0) {
                const multiPageCss = this.buildMultiPageCss(pageHeightsMm, buildCss, contentSelector)
                styleEl.textContent = multiPageCss
                await new Promise(r => setTimeout(r, 80))
                this.applySectionHeightsToDom(doc, pageHeightsMm)
                pageHeightsMm = await this.recalibrateMultiPageHeights(doc, {
                  initialHeightsMm: pageHeightsMm,
                  buildCss,
                  contentSelector,
                  styleEl,
                  pxPerMm: PX_PER_MM,
                  mmBuffer: MM_BUFFER,
                  minHeightMm: A4_MIN_HEIGHT_MM,
                })
                console.log('【PDF调试】最终各页高度(mm):', pageHeightsMm)
              }
            } else {
              // ======= 单页模式（原逻辑不变）=======
              if (styleEl) styleEl.textContent = buildCss(pageWidthMm, finalHeightMm)

              await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
              await new Promise(r => setTimeout(r, 80))

              win.scrollTo(0, 0)
              const realHeightPx2 = this.measurePdfContentHeightPx(target)
              const contentHeightMm2 = Math.ceil(realHeightPx2 / PX_PER_MM) + MM_BUFFER
              if (contentHeightMm2 > finalHeightMm) {
                finalHeightMm = Math.max(contentHeightMm2, A4_MIN_HEIGHT_MM)
                if (styleEl) styleEl.textContent = buildCss(pageWidthMm, finalHeightMm)
                await new Promise(r => setTimeout(r, 50))
              }
            }

            await new Promise(r => setTimeout(r, 50))

            const printOpened = await this.invokeIframePrintDialog(win)
            if (!printOpened) {
              this.preparedPrintSession = {
                ready: true,
                win,
                iframe,
                onCleanup,
              }
              this.$message.warning('排版已完成，请再次点击「生成PDF」唤起打印预览')
              finish({ printOpened: false, needsRetry: true })
              return
            }

            await this.waitPrintDialogClosed(win)
            cleanup()
            finish({ printOpened: true })
          } catch (e) {
            console.error('【PDF调试】iframe 打印流程异常:', e)
            cleanup()
            finish({ printOpened: false })
          }
        }

        iframe.srcdoc = fullHtml
      })
    },

    /** 测量底部区域（分割线 + otherboxs）总高度 */
    measureBottomBlockHeightPx(pdfContent, bottomEl, dividerEl) {
      let height = 0
      if (dividerEl) height += dividerEl.offsetHeight || dividerEl.getBoundingClientRect().height
      if (bottomEl) height += bottomEl.offsetHeight || bottomEl.getBoundingClientRect().height
      return Math.ceil(height)
    },

    /** 初始贪心分页：对齐 .individual-table 边界，预留安全边距与底部区域空间 */
    calculateInitialPageBoundaries(groupPositions, { maxPageHeightMm, pxPerMm, mmBuffer, safetyMm, headerHeightPx, bottomBlockHeightPx }) {
      const effectiveMaxPx = (maxPageHeightMm - mmBuffer - safetyMm) * pxPerMm
      const pages = []
      let currentPageStart = 0
      let pageTopOffsetPx = 0
      const total = groupPositions.length

      for (let g = 0; g < total; g++) {
        const groupBottom = groupPositions[g].bottom
        const pageContentHeight = groupBottom - pageTopOffsetPx
        const isFirstPage = currentPageStart === 0
        const groupsOnPage = g - currentPageStart + 1
        const isLastGroup = g === total - 1

        let limitPx = effectiveMaxPx
        if (isFirstPage) limitPx -= headerHeightPx
        if (isLastGroup) limitPx -= bottomBlockHeightPx

        const wouldOverflow = pageContentHeight > limitPx && groupsOnPage > 1

        if (wouldOverflow) {
          pages.push({ startIdx: currentPageStart, endIdx: g })
          pageTopOffsetPx = groupPositions[g].top
          currentPageStart = g
        }
      }
      pages.push({ startIdx: currentPageStart, endIdx: total })
      return pages
    },

    /** 将分页方案渲染为 DOM */
    rebuildMultiPageDom(doc, pdfContent, pages, groups, { headerHtml, bottomHtml, dividerHtml }) {
      pdfContent.innerHTML = ''
      pages.forEach((page, pageIdx) => {
        const section = doc.createElement('div')
        section.className = 'pdf-page-section pdf-page-section-' + pageIdx
        section.id = 'pdf-preview-page-' + pageIdx
        section.setAttribute('data-page-index', String(pageIdx))
        section.style.boxSizing = 'border-box'
        section.style.width = this.getPdfPageWidthMm() + 'mm'
        section.style.background = '#fff'
        section.style.position = 'relative'
        section.style.overflow = 'visible'

        if (pageIdx === 0 && headerHtml) {
          const headerWrap = doc.createElement('div')
          headerWrap.innerHTML = headerHtml
          while (headerWrap.firstChild) section.appendChild(headerWrap.firstChild)
        }

        const outbox = doc.createElement('div')
        outbox.className = pageIdx === 0
          ? 'table-section-outbox'
          : 'table-section-outbox table-section-outbox--continuation'

        const tSection = doc.createElement('div')
        tSection.className = 'table-section'

        for (let g = page.startIdx; g < page.endIdx; g++) {
          tSection.appendChild(groups[g].cloneNode(true))
        }

        outbox.appendChild(tSection)
        section.appendChild(outbox)

        if (pageIdx === pages.length - 1) {
          if (dividerHtml) {
            const dWrap = doc.createElement('div')
            dWrap.className = 'pdf-page-bottom-divider'
            dWrap.innerHTML = dividerHtml
            while (dWrap.firstChild) section.appendChild(dWrap.firstChild)
          }
          if (bottomHtml) {
            const bWrap = doc.createElement('div')
            bWrap.className = 'pdf-page-bottom-block'
            bWrap.innerHTML = bottomHtml
            while (bWrap.firstChild) section.appendChild(bWrap.firstChild)
          }
        }

        pdfContent.appendChild(section)
      })
    },

    /** 注入测量用临时样式 */
    injectTempMeasureStyles(doc, contentSelector) {
      let style = doc.getElementById('__temp_continuation_measure__')
      if (!style) {
        style = doc.createElement('style')
        style.id = '__temp_continuation_measure__'
        doc.head.appendChild(style)
      }
      style.textContent = `
        ${contentSelector} .pdf-page-section .table-section-outbox--continuation {
          top: 0 !important;
          border-top-left-radius: 0 !important;
          border-top-right-radius: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
          padding-top: 15px !important;
        }
        ${contentSelector} .pdf-page-section-0 > .table-section-outbox {
          top: 0 !important;
          margin-top: -105px !important;
        }
        ${contentSelector} .pdf-page-section .individual-table:last-child {
          margin-bottom: 30px !important;
        }
        ${contentSelector} .pdf-page-bottom-block,
        ${contentSelector} .pdf-page-bottom-divider {
          page-break-inside: avoid !important;
          break-inside: avoid-page !important;
        }
      `
    },

    /** 查找首个超出安全高度的页面索引，-1 表示全部合规 */
    findOverflowPageIndex(doc, maxPageHeightMm, pxPerMm, mmBuffer, safetyMm) {
      const limitPx = (maxPageHeightMm - safetyMm) * pxPerMm
      const sections = doc.querySelectorAll('.pdf-page-section')
      for (let i = 0; i < sections.length; i++) {
        const h = this.measurePdfContentHeightPx(sections[i])
        if (h > limitPx - mmBuffer * pxPerMm) return i
      }
      return -1
    },

    /** 将指定页最后一个分组移至下一页 */
    adjustPagesMoveLastGroup(pages, pageIdx) {
      const page = pages[pageIdx]
      if (!page || page.endIdx - page.startIdx <= 1) return null
      const newPages = pages.map(p => ({ startIdx: p.startIdx, endIdx: p.endIdx }))
      newPages[pageIdx].endIdx -= 1
      if (pageIdx + 1 < newPages.length) {
        newPages[pageIdx + 1].startIdx = newPages[pageIdx].endIdx
      } else {
        newPages.push({
          startIdx: newPages[pageIdx].endIdx,
          endIdx: page.endIdx
        })
      }
      return newPages
    },

    /**
     * 多页分页布局：将 iframe 内的 DOM 重构为多个页面段，每页不超过 maxPageHeightMm。
     * 分页点对齐到 .individual-table（合并组）边界；溢出时自动将末组移至下一页。
     */
    applyMultiPageLayout(doc, { maxPageHeightMm, pxPerMm, a4HeightMm, mmBuffer, buildCss, contentSelector }) {
      const pdfContent = doc.querySelector(contentSelector)
      if (!pdfContent) return null

      const safetyMm = this.getPageSafetyMm()
      const headerEl = pdfContent.querySelector('.pdf-header')
      const tableSectionOutbox = pdfContent.querySelector('.table-section-outbox')
      const tableSection = tableSectionOutbox ? tableSectionOutbox.querySelector('.table-section') : null
      const bottomEl = pdfContent.querySelector('.otherboxs')
      const dividerEl = pdfContent.querySelector('.tbdivider2')

      if (!tableSection) return null

      const groups = Array.from(tableSection.querySelectorAll(':scope > .individual-table'))
      if (groups.length === 0) return null

      const contentTop = pdfContent.getBoundingClientRect().top
      const groupPositions = groups.map(g => {
        const rect = g.getBoundingClientRect()
        return {
          el: g,
          top: rect.top - contentTop,
          bottom: rect.top + rect.height - contentTop
        }
      })

      const headerHeightPx = headerEl
        ? Math.ceil(headerEl.offsetHeight || headerEl.getBoundingClientRect().height)
        : 0
      const bottomBlockHeightPx = this.measureBottomBlockHeightPx(pdfContent, bottomEl, dividerEl)

      let pages = this.calculateInitialPageBoundaries(groupPositions, {
        maxPageHeightMm,
        pxPerMm,
        mmBuffer,
        safetyMm,
        headerHeightPx,
        bottomBlockHeightPx
      })

      const headerHtml = headerEl ? headerEl.outerHTML : ''
      const bottomHtml = bottomEl ? bottomEl.outerHTML : ''
      const dividerHtml = dividerEl ? dividerEl.outerHTML : ''
      const domPayload = { headerHtml, bottomHtml, dividerHtml }

      // 迭代校验：实测超高则将末组移至下一页，直至全部合规或无法继续调整
      let guard = groups.length + 5
      while (guard-- > 0) {
        this.rebuildMultiPageDom(doc, pdfContent, pages, groups, domPayload)
        this.injectTempMeasureStyles(doc, contentSelector)
        // eslint-disable-next-line no-unused-expressions
        pdfContent.offsetHeight

        const overflowIdx = this.findOverflowPageIndex(doc, maxPageHeightMm, pxPerMm, mmBuffer, safetyMm)
        if (overflowIdx < 0) break

        const adjusted = this.adjustPagesMoveLastGroup(pages, overflowIdx)
        if (!adjusted) {
          console.warn('【PDF调试】第', overflowIdx + 1, '页含超大分组，无法继续拆分')
          break
        }
        pages = adjusted
        console.log('【PDF调试】第', overflowIdx + 1, '页超高，末组移至下一页，当前边界:', pages.map(p => p.startIdx + '-' + p.endIdx))
      }

      console.log('【PDF调试】分页结果: 共', pages.length, '页, 分组边界:', pages.map(p => p.startIdx + '-' + p.endIdx))

      // 已进入多页模式但仅分出 1 页时，强制从中间拆开，避免退回单页超长纸
      if (pages.length <= 1 && groups.length > 1) {
        const mid = Math.ceil(groups.length / 2)
        pages = [
          { startIdx: 0, endIdx: mid },
          { startIdx: mid, endIdx: groups.length }
        ]
        this.rebuildMultiPageDom(doc, pdfContent, pages, groups, domPayload)
        this.injectTempMeasureStyles(doc, contentSelector)
        console.log('【PDF调试】强制拆分为 2 页, 分组边界:', pages.map(p => p.startIdx + '-' + p.endIdx))
      } else if (pages.length <= 1) {
        return null
      }

      // eslint-disable-next-line no-unused-expressions
      pdfContent.offsetHeight
      const pageHeightsMm = this.measurePageSectionHeightsMm(doc, pxPerMm, mmBuffer, a4HeightMm)
      console.log('【PDF调试】各页高度(mm):', pageHeightsMm)

      return pageHeightsMm
    },

    /** 移除 buildCss 中的默认 @page，避免与命名 @page 冲突导致打印引擎二次分页 */
    stripDefaultPageRule(css) {
      return String(css || '').replace(/@page\s*\{[^}]*\}/g, '')
    },

    /**
     * 测量各 pdf-page-section 内容高度（mm）。
     * 仅在自然高度（未锁定 @page）下调用，只加一次 mmBuffer，避免与打印预览高度不一致。
     */
    measurePageSectionHeightsMm(doc, pxPerMm, mmBuffer, a4HeightMm) {
      const sections = doc.querySelectorAll('.pdf-page-section')
      if (!sections.length) return []
      // eslint-disable-next-line no-unused-expressions
      sections[0].offsetHeight
      const heights = []
      sections.forEach((sec) => {
        const h = this.measurePdfContentHeightPx(sec)
        heights.push(Math.max(Math.ceil(h / pxPerMm) + mmBuffer, a4HeightMm))
      })
      return heights
    },

    /** 将各页实测高度写入 DOM 内联样式，与 @page / console 输出保持一致 */
    applySectionHeightsToDom(doc, pageHeightsMm) {
      const pageWidthMm = this.getPdfPageWidthMm()
      pageHeightsMm.forEach((hMm, idx) => {
        const sec = doc.querySelector('.pdf-page-section-' + idx)
        if (!sec) return
        sec.style.boxSizing = 'border-box'
        sec.style.width = pageWidthMm + 'mm'
        sec.style.height = hMm + 'mm'
        sec.style.maxHeight = hMm + 'mm'
        sec.style.minHeight = hMm + 'mm'
        sec.style.overflow = 'hidden'
        sec.setAttribute('data-page-height-mm', String(hMm))
      })
    },

    /**
     * 在打印 CSS 已写入、页面高度已锁定后，临时放开高度约束二次实测各页内容高度。
     * 与初次测量（自然流式布局）不同，此处在最终打印样式环境下测量，更贴近 win.print() 实际渲染。
     */
    measurePageSectionHeightsInPrintReadyState(doc, pxPerMm, mmBuffer, minHeightMm) {
      const sections = doc.querySelectorAll('.pdf-page-section')
      if (!sections.length) return []
      const heights = []
      sections.forEach((sec) => {
        const saved = {
          height: sec.style.height,
          minHeight: sec.style.minHeight,
          maxHeight: sec.style.maxHeight,
          overflow: sec.style.overflow,
        }
        sec.style.height = 'auto'
        sec.style.minHeight = 'auto'
        sec.style.maxHeight = 'none'
        sec.style.overflow = 'visible'
        // eslint-disable-next-line no-unused-expressions
        sec.offsetHeight
        const h = this.measurePdfContentHeightPx(sec)
        heights.push(Math.max(Math.ceil(h / pxPerMm) + mmBuffer, minHeightMm))
        sec.style.height = saved.height
        sec.style.minHeight = saved.minHeight
        sec.style.maxHeight = saved.maxHeight
        sec.style.overflow = saved.overflow
      })
      return heights
    },

    /**
     * 多页模式打印前二次实测校验：在打印 CSS 锁定后重新测量并修正各页高度，
     * 使 @page 尺寸与打印引擎实际排版更一致，减少页底留白不一致。
     */
    async recalibrateMultiPageHeights(doc, {
      initialHeightsMm,
      buildCss,
      contentSelector,
      styleEl,
      pxPerMm,
      mmBuffer,
      minHeightMm,
      maxPasses = 2,
    }) {
      let heights = initialHeightsMm.slice()
      for (let pass = 0; pass < maxPasses; pass++) {
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
        await new Promise(r => setTimeout(r, 80))

        const remeasured = this.measurePageSectionHeightsInPrintReadyState(doc, pxPerMm, mmBuffer, minHeightMm)
        if (!remeasured.length) break

        const changed = remeasured.some((h, i) => h !== heights[i])
        if (!changed) {
          console.log('【PDF调试】二次实测校验通过，第', pass + 1, '轮，各页高度(mm):', heights)
          break
        }

        console.log('【PDF调试】二次实测第', pass + 1, '轮高度调整:', heights, '->', remeasured)
        heights = remeasured
        if (styleEl) styleEl.textContent = this.buildMultiPageCss(heights, buildCss, contentSelector)
        await new Promise(r => setTimeout(r, 80))
        this.applySectionHeightsToDom(doc, heights)
      }
      return heights
    },

    /**
     * 生成多页打印 CSS：每页使用命名 @page 规则，精确控制纸张高度。
     * 基于原始 buildCss 生成基础样式，再叠加分页相关规则。
     */
    buildMultiPageCss(pageHeightsMm, buildCss, contentSelector) {
      const pageWidthMm = this.getPdfPageWidthMm()
      const maxHeight = Math.max(...pageHeightsMm)
      const baseCss = this.stripDefaultPageRule(buildCss(pageWidthMm, maxHeight))
      const lastIdx = pageHeightsMm.length - 1

      let namedPages = ''
      let sectionRules = ''
      pageHeightsMm.forEach((hMm, idx) => {
        namedPages += `@page pdf-page-${idx} { size: ${pageWidthMm}mm ${hMm}mm; margin: 0; }\n`
        sectionRules += `
        .pdf-page-section-${idx} {
          page: pdf-page-${idx};
          width: ${pageWidthMm}mm !important;
          height: ${hMm}mm !important;
          max-height: ${hMm}mm !important;
          min-height: ${hMm}mm !important;
          box-sizing: border-box !important;
          overflow: hidden !important;
          page-break-before: ${idx > 0 ? 'always' : 'auto'};
          page-break-after: ${idx < lastIdx ? 'always' : 'auto'};
          break-before: ${idx > 0 ? 'page' : 'auto'};
          break-after: ${idx < lastIdx ? 'page' : 'auto'};
          page-break-inside: avoid !important;
          break-inside: avoid-page !important;
        }\n`
      })

      const multiPageExtra = `
        /* === 多页分页规则 === */
        ${namedPages}
        @page { margin: 0; }
        ${sectionRules}

        .pdf-page-section {
          box-sizing: border-box;
          width: ${pageWidthMm}mm;
          background: #fff;
          position: relative;
        }

        ${contentSelector} {
          width: ${pageWidthMm}mm !important;
          min-width: ${pageWidthMm}mm !important;
          max-width: ${pageWidthMm}mm !important;
          height: auto !important;
          min-height: auto !important;
          padding: 0 !important;
          margin: 0 !important;
          overflow: visible !important;
        }

        ${contentSelector} .pdf-page-section .individual-table {
          page-break-inside: avoid !important;
          break-inside: avoid-page !important;
        }

        ${contentSelector} .pdf-page-section .individual-table:last-child {
          margin-bottom: 30px !important;
        }

        ${contentSelector} .pdf-page-bottom-block,
        ${contentSelector} .pdf-page-bottom-divider,
        ${contentSelector} .pdf-page-section .otherboxs,
        ${contentSelector} .pdf-page-section .tbdivider2 {
          page-break-inside: avoid !important;
          break-inside: avoid-page !important;
        }

        ${contentSelector} .pdf-page-section .table-section-outbox--continuation {
          top: 0 !important;
          border-top-left-radius: 0 !important;
          border-top-right-radius: 0 !important;
          box-shadow: none !important;
          background: transparent !important;
          padding-top: 15px !important;
        }

        ${contentSelector} .pdf-page-section-0 > .table-section-outbox {
          top: 0 !important;
          margin-top: -105px !important;
        }
      `

      return baseCss + '\n' + multiPageExtra
    },

    // 国内直发：iframe 内测量高度后打印（参考 ApiToPdfTool）
    async downloadPDFNative(originalTitle) {
      if (this.rawTableData.length === 0) {
        this.$message.error('请先上传Excel文件!')
        return
      }
      console.log('🖨️ 开始导出PDF')
      try {
        const pdfContent = this.$refs.pdfContent
        if (!pdfContent) throw new Error('未找到PDF内容容器')

        await this.applyTableCellStyles()
        await this.$nextTick()
        await new Promise(resolve => setTimeout(resolve, 100))

        pdfContent.style.display = 'block'
        pdfContent.style.visibility = 'visible'
        await new Promise(resolve => setTimeout(resolve, 50))

        await this.waitForPdfImagesLoadedInRoot(pdfContent)

        const hostUrl = window.location.origin
        const html = pdfContent.outerHTML
        const title = document.title || 'Quotation'

        const result = await this.printViaIframe({
          html,
          buildCss: (w, h) => this.getPrintStyles(w, h, hostUrl),
          title,
          contentSelector: '.pdf-content',
          onCleanup: () => { this.restoreTitle(originalTitle) }
        })

        if (result && result.printOpened) {
          console.log('📄 PDF导出完成（iframe 打印）')
        }
      } catch (error) {
        console.error('❌ PDF导出失败:', error)
        this.$message.error('PDF导出失败: ' + (error && error.message ? error.message : error))
        this.restoreTitle(originalTitle)
      }
    },

    // 海外仓：同上
    async downloadPDFNativeHwc(originalTitle) {
      if (this.rawTableData.length === 0) {
        this.$message.error('请先上传Excel文件!')
        return
      }
      console.log('🖨️ 开始导出海外仓PDF')
      try {
        const pdfContent = this.$refs.pdfContentHwc
        if (!pdfContent) throw new Error('未找到海外仓PDF内容容器')

        await this.applyTableCellStyles()
        await this.$nextTick()
        await new Promise(resolve => setTimeout(resolve, 100))

        pdfContent.style.display = 'block'
        pdfContent.style.visibility = 'visible'
        await new Promise(resolve => setTimeout(resolve, 50))

        await this.waitForPdfImagesLoadedInRoot(pdfContent)

        const hostUrl = window.location.origin
        const html = pdfContent.outerHTML
        const title = document.title || 'Quotation'

        const result = await this.printViaIframe({
          html,
          buildCss: (w, h) => this.getHwcPrintStyles(w, h, hostUrl),
          title,
          contentSelector: '.pdf-content-hwc',
          onCleanup: () => { this.restoreTitle(originalTitle) }
        })

        if (result && result.printOpened) {
          console.log('🖨️ 海外仓 PDF 导出完成（iframe 打印）')
        }
      } catch (error) {
        console.error('❌ 海外仓PDF导出失败:', error)
        this.restoreTitle(originalTitle)
        this.$message.error('海外仓PDF导出失败: ' + (error && error.message ? error.message : error))
      }
    },

    // 大货：同上
    async downloadPDFNativeDH(originalTitle) {
      if (this.rawTableData.length === 0) {
        this.$message.error('请先上传Excel文件!')
        return
      }
      console.log('🖨️ 开始导出大货PDF')
      try {
        const pdfContent = this.$refs.pdfContentDH
        if (!pdfContent) throw new Error('未找到大货PDF内容容器')

        await this.applyTableCellStyles()
        await this.$nextTick()
        await new Promise(resolve => setTimeout(resolve, 100))

        pdfContent.style.display = 'block'
        pdfContent.style.visibility = 'visible'
        await new Promise(resolve => setTimeout(resolve, 50))

        await this.waitForPdfImagesLoadedInRoot(pdfContent)

        const hostUrl = window.location.origin
        const html = pdfContent.outerHTML
        const title = document.title || 'Quotation'

        const result = await this.printViaIframe({
          html,
          buildCss: (w, h) => this.getHwcPrintStyles(w, h, hostUrl),
          title,
          contentSelector: '.pdf-content-hwc',
          onCleanup: () => { this.restoreTitle(originalTitle) }
        })

        if (result && result.printOpened) {
          console.log('🖨️ 大货 PDF 导出完成（iframe 打印）')
        }
      } catch (error) {
        console.error('❌ 大货PDF导出失败:', error)
        this.$message.error('大货PDF导出失败: ' + (error && error.message ? error.message : error))
        this.restoreTitle(originalTitle)
      }
    },

/********************
 pdf导出打印 重命名
 *****************************/
    generateFileName() {
      // Quotation-客户昵称（客户代码）-报价员缩写-最新日期.pdf
  const now = new Date()
      const dateStr = now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0')

      return `Quotation${this.formData.preparedFor?('-' + this.formData.preparedFor) : ''}${this.formData.quoterAbbr?('-' + this.formData.quoterAbbr) : ''}-${dateStr}`
    },
    setDocumentTitle(title) {
      // 多种方式设置标题，确保生效
      document.title = title
      document.querySelector('title').textContent = title

      // 如果存在meta标签，也更新
      let titleMeta = document.querySelector('meta[name="title"]')
      if (titleMeta) {
        titleMeta.setAttribute('content', title)
      } else {
        titleMeta = document.createElement('meta')
        titleMeta.setAttribute('name', 'title')
        titleMeta.setAttribute('content', title)
        document.head.appendChild(titleMeta)
      }
    },
    restoreTitle(originalTitle) {
      document.title = originalTitle
      document.querySelector('title').textContent = originalTitle

      // 移除临时添加的meta标签
      const titleMeta = document.querySelector('meta[name="title"]')
      if (titleMeta) {
        titleMeta.remove()
      }
    },
    /*************************************************/
    // 创建一个辅助方法来获取国内直发的打印样式
    getPrintStyles(a4WidthMm, pdfHeightMm, hostUrl) {
      return `
                  @page {
                    size: ${a4WidthMm}mm ${pdfHeightMm.toFixed(2)}mm;
                    margin: 0 !important;
                    padding: 0 !important;
                    -webkit-print-color-adjust: exact;
                    color-adjust: exact;
                    print-color-adjust: exact;
                  }

                  /* 与 ApiToPdfTool 一致：避免 html/body 固定高度导致测量/打印多出空白 */
                  html, body {
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #fff !important;
                    width: auto !important;
                    height: auto !important;
                  }

                  body > div {
                    margin: 0 !important;
                    padding: 0 !important;
                  }

                  /* 强制显示所有背景图片 */
                  * {
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  /* 高度由内容撑开，@page 尺寸由 iframe 二次测量写入，避免底部留白过大 */
                  .pdf-content {
                    width: ${a4WidthMm}mm !important;
                    min-width: ${a4WidthMm}mm !important;
                    max-width: ${a4WidthMm}mm !important;
                    min-height: auto !important;
                    height: auto !important;
                    background: white !important;

                    position: relative !important;
                    top: auto !important;
                    left: auto !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    box-sizing: border-box !important;
                    overflow: visible !important;
                  }

                  .pdf-content .pdf-page {
                    width: 100% !important;
                    padding: 0 !important;
                    margin: 0 !important;
                    min-height: auto !important;
                    position: relative !important;
                    overflow: visible !important;
                    box-sizing: border-box !important;
                  }

                  /* 顶部区域样式 */
                  .pdf-content .pdf-header {
                    padding: 0 !important;
                    position: relative !important;
                    z-index: 2 !important;
                    background: url("${quopg16}") no-repeat top center !important;
                    background-size: 100% 58% !important;
                  background-position-y: bottom !important;
                    height: 505px !important;
                    // -webkit-print-color-adjust: exact !important;
                    // color-adjust: exact !important;
                    // print-color-adjust: exact !important;
                  }

                  /* 联系信息行 */


                  .pdf-content .contact-info-top {
                    min-width: 200px !important;
                  }

                  .pdf-content .contact-item-top {
                    min-width: 200px !important;
                    font-size: 12px !important;
                    color: #666 !important;
                    display: flex !important;
                    align-items: center !important;
                    margin-bottom: 20px !important;
                  }

                  .pdf-content .contact-item-top .label {
                    font-weight: 600 !important;
                    color: #8A8A89 !important;
                    margin-right: 3px !important;
                    font-size: 14px !important;
                  }

                  .pdf-content .contact-item-top .value {
                    flex: 1 !important;
                    font-weight: 600 !important;
                    color: #8A8A89 !important;
                    font-size: 14px !important;
                    border-bottom: 1px solid #666 !important;
                    padding-bottom: 3px !important;
                    min-width: 35px !important;
                    display: inline-block !important;
                    height: stretch;
                    box-sizing: border-box;
                    padding-left: 3px;
                  }

                  /* 主标题区域 */
                  .pdf-content .main-header {
                    position: absolute !important;
                    top: 90px !important;
                    left: 40px !important;
                    right: 50px !important;
                    display: flex !important;
                    align-items: flex-start !important;
                    justify-content: space-between !important;
                  }

                  .pdf-content .header-left {
                    flex: 1 !important;
                    max-width: 400px !important;
                  }

                  .pdf-content .quotation-title {
                    font-size: 46px !important;
                    font-weight: 900 !important;
                    color: #2c3e50 !important;
                    margin: 0 0 30px 0 !important;
                    line-height: 0.9 !important;
                    text-transform: uppercase !important;
                    letter-spacing: -2px !important;
                  }

                  .pdf-content .quotation-info .info-row {
                    font-size: 18px !important;
                    display: flex !important;
                    align-items: center !important;
                  }

                  .pdf-content .quotation-info .info-row .label {
                    font-weight: 600 !important;
                    margin-right: 10px !important;
                    color: #2c3e50 !important;
                  }

                  .pdf-content .quotation-info .info-row .value {
                    font-weight: 700 !important;
                    color: #2c3e50 !important;
                    font-size: 20px !important;
                  }

                  .pdf-content .divline {
                    margin: 2px 0 !important;
                    width: 80% !important;
                    background-color: rgba(0,0,0,0.3) !important;
                  }

                  .pdf-content .validity-period {
                    margin: 0 0 13px !important;
                    font-size: 13px !important;
                  }

                  .pdf-content .validity-label {
                    color: #666 !important;
                    font-weight: 500 !important;
                  }

                  .pdf-content .validity-value {
                    color: #666 !important;
                    font-weight: 400 !important;
                    margin-left: 8px !important;
                  }

                  .pdf-content .client-id-row {
                    margin: 13px 0 0 !important;
                    font-size: 16px !important;
                    display: flex !important;
                    align-items: center !important;
                  }

                  .pdf-content .client-label {
                    font-weight: 700 !important;
                    color: #F3C31D !important;
                    margin-right: 10px !important;
                  }

                  .pdf-content .client-value {
                    font-weight: 700 !important;
                    color: #F3C31D !important;
                    font-size: 18px !important;
                  }

                  .pdf-content .quotation-date {
                    margin-top: 20px !important;
                    display: flex !important;
                    align-items: center !important;
                  }

                  .pdf-content .date-label {
                    font-size: 14px !important;
                    color: white !important;
                    font-weight: 600 !important;
                    background: url("${quopg4}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    padding: 4px 16px !important;
                    margin-right: 0px !important;
                    box-sizing: border-box !important;
                    border: none !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .date-value {
                    background: url("${quopg3}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    color: white !important;
                    padding: 6px 25px !important;
                    font-weight: 600 !important;
                    font-size: 16px !important;
                    box-sizing: border-box !important;
                    border: none !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .header-right {
                    flex: 0 0 auto !important;
                    margin-left: 30px !important;
                  }


                  /* 表格区域样式 */
                  .pdf-content .table-section-outbox {
                    position: relative !important;
                    top: -105px !important;
                    background: #FFFFFF !important;
                    z-index: 9 !important;
                    border-top-left-radius: 40px !important;
                    border-top-right-radius: 40px !important;
                    overflow: visible !important;
                    box-sizing: border-box !important;
                    padding-top: 30px !important;
                    width: 100% !important;
                    min-height: auto !important;
                    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1) !important;
                  }

                  .pdf-content .table-section {
                    margin: 0 0 15px !important;
                    padding: 0 !important;
                    width: 100% !important;
                    box-sizing: border-box !important;
                  }

                  .pdf-content .individual-table {
                    margin-bottom: 20px !important;
                    page-break-inside: avoid !important;
                    break-inside: avoid !important;
                    page-break-after: auto !important;
                  }

                  .pdf-content .individual-table:last-child {
                    margin-bottom: 0 !important;
                  }

                  .pdf-content .individual-table:not(:first-child) {
                    page-break-before: auto !important;
                  }

                  .pdf-content .table-header-wrapper {
                    background: white !important;
                    overflow: hidden !important;
                  }

                  .pdf-content .table-header {
                    background: white !important;
                    color: #2c3e50 !important;
                    padding: 10px 15px !important;
                    position: relative !important;
                  }

                  .pdf-content .header-content {
                    position: relative !important;
                    z-index: 2 !important;
                  }

                  .pdf-content .left-section .product-tag {
                    width: 86px !important;
                    background: url("${quopg6}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    color: white !important;
                    padding: 4px 8px 4px 16px !important;
                    font-size: 10px !important;
                    letter-spacing: 0.5px !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .left-section .product-tag .tag-text {
                    margin-left: 8px !important;
                  }

                  .pdf-content .left-section .header-text .table-title {
                    font-size: 18px !important;
                    font-weight: 800 !important;
                    margin-bottom: 2px !important;
                    color: #2c3e50 !important;
                    letter-spacing: -0.5px !important;
                    position: relative !important;
                  }
                  .table-title-p1{
                    width: calc(100% - 70px);
                  }
                  .pdf-content .left-section .header-text .right-section {
                    position: absolute !important;
                    right: 0 !important;
                    top: 0 !important;
                  }

                  .pdf-content .left-section .header-text .right-section .header-logo {
                    width: 65px !important;
                    height: auto !important;
                    opacity: 1 !important;
                  }

                  .pdf-content .left-section .header-text .tbdivider {
                    margin: 5px 0 12px !important;
                    background-color: #ffffff !important;
                    border-top: 1px dashed #D4D4D4 !important;
                  }


                  .pdf-content .left-section .header-text .table-subtitle {
                    font-size: 16px !important;
                    color: #2c3e50 !important;
                    font-weight: 700 !important;
                  }

                  .pdf-content .table-container {
                    background: white !important;
                    overflow: visible !important;
                    width: 100% !important;
                    box-sizing: border-box !important;
                    padding: 0 15px !important;
                  }

                  .pdf-content .data-table {
                    width: 100% !important;
                    min-width: 100% !important;
                    border-collapse: separate !important;
                    border-spacing: 0 !important;
                    font-size: 7px !important;
                    table-layout: fixed !important;
                    box-sizing: border-box !important;
                    border-bottom: 1px solid #B7D1E2 !important;
                    border-left: 1px solid #B7D1E2 !important;
                    -webkit-font-smoothing: antialiased !important;
                    -moz-osx-font-smoothing: grayscale !important;
                    text-rendering: optimizeLegibility !important;
                    font-feature-settings: "kern" 1 !important;
                  }

                  /* 单页长纸：避免 thead 以 table-header-group 参与多页排版导致额外分页 */
                  .pdf-content .data-table thead {
                    display: table-row-group !important;
                  }

                  .pdf-content .data-table th {
                    // background: linear-gradient(0, #084876, #27679B) !important;
                    background: #3C6EB4 !important;
                    font-weight: 700 !important;
                    color: white !important;
                    padding: 6px 2px !important;
                    box-sizing: border-box !important;
                    text-align: center !important;
                    font-size: 6px !important;
                    text-transform: uppercase !important;
                    letter-spacing: 0.1px !important;
                    line-height: 1.0 !important;
                    position: relative !important;
                    white-space: nowrap !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .data-table th::after {
                    content: '' !important;
                    position: absolute !important;
                    bottom: -3px !important;
                    left: 50% !important;
                    transform: translateX(-50%) !important;
                    width: 0 !important;
                    height: 0 !important;
                    border-left: 6px solid transparent !important;
                    border-right: 6px solid transparent !important;
                    border-top: 5px solid #3C6EB4 !important;
                    z-index: 10 !important;
                  }

                  .pdf-content .data-table th:first-child {
                    border-left: 1px solid #3C6EB4 !important;
                  }

                  .pdf-content .data-table th:last-child {
                    border-right: 1px solid #3C6EB4 !important;
                  }

                  /* 表格列宽设置 */
                  .pdf-content .data-table th.col-number { width: 8% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-picture { width: 6% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-price { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-size { width: 5% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-quantity { width: 6% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-shipping-country { width: 6% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-shipping-channel { width: 10% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-tax-fee { width: 6% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-packing-fee { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-customization-fee { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-oversize-fee { width: 6% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-misc-other-fee { width: 6% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-shipping-fee { width: 6% !important; border-right: 1px solid #B7D1E2 !important; }
                  .pdf-content .data-table th.col-total {
                    width: 7% !important;
                    background: #F4C41E !important;
                    color: white !important;
                    font-weight: 800 !important;
                    transform: scale(1.1) translateY(-2px) !important;
                    // box-shadow: 0 6px 12px rgba(0, 0, 0, 0.25), 0 3px 6px rgba(0, 0, 0, 0.15) !important;
                    // filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2)) !important;
                       border: 1px solid #f4c41e;
                       box-sizing: border-box;
                    z-index: 10 !important;
                    position: relative !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  .pdf-content .data-table th.col-total::after {
                    content: '' !important;
                    position: absolute !important;
                    bottom: -4px !important;
                    left: 50% !important;
                    transform: translateX(-50%) !important;
                    width: 0 !important;
                    height: 0 !important;
                    border-left: 6px solid transparent !important;
                    border-right: 6px solid transparent !important;
                    border-top: 5px solid #F4C41E !important;
                    z-index: 999 !important;
                    pointer-events: none !important;
                  }
                  .pdf-content .data-table th.col-local-fulfillment {
                    width: 10% !important;
                    background: linear-gradient(0, #2D986F, #86D3B0) !important;
                    color: white !important;
                    border-right: 1px solid #B7D1E2 !important;
                    font-weight: 800 !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }
                  .pdf-content .data-table th.col-local-fulfillment::after {
                    border-top: 5px solid #2D986F !important;
                    z-index: 15 !important;
                  }
                  .pdf-content .data-table th.col-more-details { width: 11% !important; }

                  /* 底部区域：禁止内部分页，保证小数据量时完整落在同一页 */
                  .pdf-content .otherboxs,
                  .pdf-content .tbdivider2 {
                    page-break-inside: avoid !important;
                    break-inside: avoid-page !important;
                  }

                  /* 表格单元格样式 */
                  .pdf-content .data-table td {
                    padding: 10px 4px !important;
                    text-align: center !important;
                    border-right: 1px solid #B7D1E2 !important;
                    border-bottom: 0 !important;
                    border-top: 0 !important;
                    border-top: none !important;
                    vertical-align: middle !important;
                    font-size: 7px !important;
                    position: relative !important;
                    word-break: break-all !important;
                    /* 支持换行显示 */
                    white-space: pre-wrap !important;
                    line-height: 1.2 !important;
                    min-height: 20px !important;
                    height: auto !important;
                  }

                  .pdf-content .data-table td.merged-cell {
                    vertical-align: middle !important;
                    background: #f8f9fa !important;
                    border-top: none !important;

                  }

                  /* 新增：合并列的单元格样式 */
                  .pdf-content .data-table tbody tr td.merged-column-cell {
                    background: #ffffff !important;
                    border-bottom: 1px solid #B7D1E2 !important;
                  }

                  /* 新增：合并列最后一行单元格样式 */
                  .pdf-content .data-table tbody tr td.last-merged-cell {
                    border-bottom: 0 !important;
                  }

                  /* 合并列单元格去掉底边框避免与分割线叠加 */
                  .pdf-content .data-table tbody td.merge-col-cell,
                  .pdf-content .data-table tbody td.merge-col-cell.merged-column-cell,
                  .pdf-content .data-table tbody td.merge-col-cell.last-merged-cell {
                    background: #ffffff !important;
                    border-bottom: none !important;
                  }

                  /* 非合并列的merged-column-cell保留原有边框 */
                  .pdf-content .data-table tbody tr:nth-child(odd) td.merged-column-cell:not(.merge-col-cell),
                  .pdf-content .data-table tbody tr:nth-child(even) td.merged-column-cell:not(.merge-col-cell) {
                    background: #ffffff !important;
                    border-bottom: 1px solid #B7D1E2 !important;
                  }

                  .pdf-content .data-table tbody tr:nth-child(odd) td.last-merged-cell:not(.merge-col-cell),
                  .pdf-content .data-table tbody tr:nth-child(even) td.last-merged-cell:not(.merge-col-cell) {
                    border-bottom: 0 !important;
                  }

                  .pdf-content .data-table td.merged-cell:first-child {

                  }

                  .pdf-content .data-table td.merged-cell:not(:first-child) {
                    border-left: none !important;
                  }

                  /* More Details 合并列：无内部分割线，白色背景，顶部对齐 */
                  .pdf-content .data-table td.col-more-details-merged {
                    vertical-align: top !important;
                    background: #ffffff !important;
                    border-top: none !important;
                    border-bottom: none !important;
                    padding-top: 6px !important;
                  }

                  .pdf-content .data-table td.total-cell {
                    font-weight: 700 !important;
                    color: #1D5488 !important;
                    border-left: 1px solid #f4c41e !important;
                    border-right: 1px solid #f4c41e !important;
                    border-top: none !important;
                    transform: scale(1.1) translateY(1px) !important;
                     box-sizing: border-box;

                    // box-shadow: 0 5px 8px rgba(0, 0, 0, 0.10), 0 1px 6px rgba(0, 0, 0, 0.1) !important;
                    z-index: 9 !important;
                    position: relative !important;
                  }

                  // .pdf-content .data-table td.total-cell:not(:first-child) {
                  //   border-left: none !important;
                  // }

                  .pdf-content .data-table td.fulfillment-cell {
                    background: #d1ecf1 !important;
                    font-weight: 700 !important;
                    color: #0c5460 !important;
                    border-left: 0 !important;
                    border-right: 1px solid #B7D1E2 !important;
                    border-top: none !important;
                  }

                  .pdf-content .data-table td.fulfillment-cell:not(:first-child) {
                    border-left: none !important;
                  }

                  .pdf-content .data-table td .product-image {
                    display: flex !important;
                    flex-direction: column !important;
                    justify-content: center !important;
                    align-items: center !important;
                    gap: 2px !important;
                  }

                  .pdf-content .data-table td .product-image img {
                    width: 90% !important;
                    image-rendering: high-quality !important;
                    image-rendering: -webkit-optimize-contrast !important;
                    image-rendering: crisp-edges !important;
                    -webkit-backface-visibility: hidden !important;
                    backface-visibility: hidden !important;
                    object-fit: contain !important;
                    max-width: 100% !important;
                    height: auto !important;
                  }

                  .pdf-content .data-table td .product-image .product-text {
                    font-size: 6px !important;
                    color: #495057 !important;
                    text-align: center !important;
                    line-height: 1.2 !important;
                    max-width: 90% !important;
                    word-break: break-word !important;
                  }

                  .pdf-content .data-table td .product-placeholder {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                  }

                  .pdf-content .data-table td .product-placeholder .placeholder-box {
                    width: 16px !important;
                    height: 16px !important;
                    background: #f8f9fa !important;
                    border: 1px dashed #ced4da !important;
                    border-radius: 3px !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    font-size: 10px !important;
                    color: #6c757d !important;
                  }

                  .pdf-content .data-table td .detail-container-pdf {
                    display: flex !important;
                    flex-direction: column !important;
                    justify-content: center !important;
                    align-items: center !important;
                    gap: 2px !important;
                  }

                  .pdf-content .data-table td .detail-container-pdf.detail-container-fill {
                    height: 100% !important;
                    justify-content: stretch !important;
                  }

                  .pdf-content .data-table td .detail-container-fill .detail-image-fill {
                    flex: 1 !important;
                    width: 100% !important;
                    min-height: 0 !important;
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                  }

                  .pdf-content .data-table td .detail-container-fill .detail-image-fill img {
                    width: 100% !important;
                    height: 100% !important;
                    max-width: 100% !important;
                    object-fit: contain !important;
                    image-rendering: high-quality !important;
                    image-rendering: -webkit-optimize-contrast !important;
                    image-rendering: crisp-edges !important;
                    -webkit-backface-visibility: hidden !important;
                    backface-visibility: hidden !important;
                  }

                  .pdf-content .data-table td .detail-image {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                  }

                  .pdf-content .data-table td .detail-image img {
                    max-width: 100% !important;
                    height: auto !important;
                    image-rendering: high-quality !important;
                    image-rendering: -webkit-optimize-contrast !important;
                    image-rendering: crisp-edges !important;
                    -webkit-backface-visibility: hidden !important;
                    backface-visibility: hidden !important;
                    object-fit: contain !important;
                  }

                  .pdf-content .data-table td .detail-text {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: center !important;
                  }
                  .paragraph-box{
                    white-space: pre-line;
                    flex-wrap: wrap !important;
                  }
                  .pdf-content .data-table td .detail-text img {
                    width: 70% !important;
                  }

                  .pdf-content .data-table td .detail-text {
                    font-size: 8px !important;
                    color: #495057 !important;
                    font-weight: 600 !important;
                    text-align: left !important;
                    line-height: 1.5 !important;
                    // word-break: keep-all !important;
                    word-break: break-word !important;
                    overflow-wrap: normal !important;
                  }

                  /* 默认斑马纹（不参与合并的列使用nth-child逐行交替） */
                  .pdf-content .data-table tbody tr:nth-child(odd) td {
                    background: #ffffff !important;
                  }

                  .pdf-content .data-table tbody tr:nth-child(even) td {
                    background: #DFEEF9 !important;
                    // z-index: 12 !important;
                  }

                  .pdf-content .data-table tbody tr:nth-child(even) .col-total {
                    background: #FDF4D7 !important;
                  }

                  /* 合并列单元格 - 统一白色背景，去掉底边框避免与分割线叠加 */
                  .pdf-content .data-table tbody td.merge-col-cell {
                    background: #ffffff !important;
                    border-bottom: none !important;
                  }

                  /* 合并列分组分割线 */
                  .pdf-content .data-table tbody td.merge-group-divider {
                    border-top: 1px solid #B7D1E2 !important;
                  }

                  /* 合并格子组分割线：shipping_country相同时，其他列子组之间的分割线 */
                  .pdf-content .data-table tbody td.merge-subgroup-divider {
                    border-top: 1px solid #B7D1E2 !important;
                  }

                  .pdf-content .data-table tbody tr:last-child td {
                    border-bottom: none !important;
                  }
                  .pdf-content .data-table tbody tr:last-child .total-cell {
                    border-bottom: 1px solid #f4c41e !important;
                  }

                  /* Terms & Conditions样式 */
                  .pdf-content .terms-section {
                    text-align: center;
                    background: linear-gradient(to top, #D5E3F0, #ffffff);
                  }

                  .pdf-content .terms-section h3 {
                    font-size: 48px !important;
                    margin-bottom: 8px !important;
                    font-weight: 700 !important;
                    color: #ECAA31 !important;
                  }
                .terms-section-span{
                   color: #184E7D !important;
                 }
                  .pdf-content .terms-section p {
                    padding: 0 !important;
                    margin-top: 0 !important;
                    font-size: 13px !important;
                    color: #1C5388 !important;
                    font-weight: 700 !important;
                    margin-bottom: 25px !important;
                  }

                  .terms-content {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: flex-start !important;
                    gap: 50px !important;
                    box-sizing: border-box !important;
                    padding-bottom: 80px !important;
                    }
                    .qr-code {
                      border: 6px solid #154978 !important;
                      border-radius: 8px !important;
                      box-sizing: border-box !important;
                      padding: 6px !important;
                     }
                  .pdf-content .qr-code .qr-placeholder {
                    width: 100px !important;
                    height: 100px !important;
                    background: white !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                  }

                  .pdf-content .qr-code .qr-placeholder .qr-inner {
                    color: #1e4d72 !important;
                    font-size: 12px !important;
                    font-weight: 600 !important;
                    text-align: center !important;
                    line-height: 1.2 !important;
                  }



                  /* Bottom Section样式 */
                  .pdf-content .bottom-section {
                          margin-top: 0 !important;
                          position: relative !important;
                          top: -30px !important;
                          clear: both !important;
                          width: 100% !important;
                          border-top-right-radius: 40px !important;
                          border-top-left-radius: 40px !important;
                          background: #FFFFFF !important;
                  }

                  .pdf-content .bottom-bg {
                    border-radius: 0 !important;
                    overflow: hidden !important;
                    position: relative !important;
                    height: 360px !important;
                  }

                  .pdf-content .bottom-content {
                    position: relative !important;
                    z-index: 2 !important;
                    color: #000000 !important;
                    box-sizing: border-box !important;
                  }

                  .pdf-content .bottom-content h2 {
                    margin-bottom: 10px !important;
                    color: #ECAA32 !important;
                    text-align: center !important;
                    font-size: 40px !important;
                    font-weight: 700 !important;
                    line-height: 56px !important;
                  }
                    .bottom-content-span2{
                      color: #194E7D !important;
                      text-align: center !important;
                      font-size: 40px !important;
                      font-weight: 700 !important;
                      line-height: 51px !important;
                    }
                  .pdf-content .bottom-content p {
                    text-align: center !important;
                    color: #194E7D !important;
                    font-size: 14px !important;
                    font-weight: 700 !important;
                    line-height: 17px !important;
                  }
                  .features {
                    margin-top: 35px !important;
                    width: 100% !important;
                    box-sizing: border-box !important;
                    padding: 0 150px !important;
                    display: flex !important;
                    justify-content: space-between !important;
                    flex-wrap: wrap !important;
                    }
                  .pdf-content .features .feature-item {
                      width: 45% !important;
                      height: 30px !important;
                      display: flex !important;
                      align-items: center !important;
                      margin-bottom: 15px !important;
                      font-size: 14px !important;
                       background-color: #DBEAF4 !important;
                      border-top-left-radius: 50px !important;
                      border-bottom-left-radius: 50px !important;
                      border-top-right-radius: 50px !important;
                       border-bottom-right-radius: 50px !important;
                  }

                  .pdf-content .features .feature-item:last-child {
                   width: 100% !important;
                    margin-bottom: 0 !important;
                  }

                  .pdf-content .features .feature-item .feature-icon {
                    font-size: 18px !important;
                    width: 28px !important;
                    height: 100% !important;
                    flex-shrink: 0 !important;

                  }

                  .pdf-content .features .feature-item .feaico1 {
                    background: url("${quopg11}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .features .feature-item .feaico2 {
                    background: url("${quopg12}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .features .feature-item .feaico3 {
                    background: url("${quopg13}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .features .feature-item .feaico4 {
                    background: url("${quopg14}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .pdf-content .features .feature-item .feaico5 {
                    background: url("${quopg15}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                   .feature-span {
                      width: 100%;
                      height: 30px;
                      white-space: nowrap;
                      font-weight: 600;
                      line-height: 30px;
                      box-sizing: border-box;

                      padding-left: 5px;
                    }

                  /* 图片高质量显示 */
                  .pdf-content img {
                    max-width: 100% !important;
                    height: auto !important;
                    -webkit-print-color-adjust: exact !important;
                    image-rendering: high-quality !important;
                    image-rendering: -webkit-optimize-contrast !important;
                    image-rendering: crisp-edges !important;
                  }
                `
    },
    // 获取海外仓 / 大货打印样式 - 修复版本
    getHwcPrintStyles(a4WidthMm, pdfHeightMm, hostUrl) {
      // // 获取国内直发的完整样式，然后替换选择器
      const domesticStyles = this.getPrintStyles(a4WidthMm, pdfHeightMm, hostUrl)
      // 将所有 .pdf-content 替换为 .pdf-content-hwc
      const hwcStyles = domesticStyles.replace(/\.pdf-content/g, '.pdf-content-hwc')

      // 添加海外仓特有的样式
      const hwcSpecificStyles = `
              /* 海外仓特殊样式 - From US To US Customer */
              .tbdivider2{
                position: relative !important;
                bottom: 55px !important;
                left: 0 !important;
                margin: 5px 0 12px !important;
                background-color: #ffffff !important;
                border-top: 1px dashed #D4D4D4 !important;
                z-index: 999 !important;
              }
              .pdf-content-hwc .table-title .us-customer-text {
                position: absolute !important;
                left: 0 !important;
                top: -16px !important;
                display: inline-block !important;
                font-size: 13px !important;
                color: #1B5389 !important;
                font-weight: 600 !important;
                text-align: center !important;
                padding: 2px 8px !important;
                width: 100% !important;
              }
              /* 海外仓表格列宽重新设置（11列） */
              .pdf-content-hwc .data-table th{ padding: 12px 2px !important; }
              .pdf-content-hwc .data-table th.col-number { width: 8% !important; }
              .pdf-content-hwc .data-table th.col-picture { width: 10% !important; }
               .pdf-content-hwc .data-table th.col-price { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-size { width: 6% !important; }
              .pdf-content-hwc .data-table th.col-shipping-channel { width: 12% !important; }
              .pdf-content-hwc .data-table th.col-quantity { width: 8% !important; }
              .pdf-content-hwc .data-table th.col-packing-fee { width: 8% !important; }
              .pdf-content-hwc .data-table th.col-customization-fee { width: 8% !important; border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-oversize-fee { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-misc-other-fee { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-processing-fee { width: 7% !important;border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-renewal-fee { width: 8% !important; border-right: 1px solid #B7D1E2 !important;}
               .pdf-content-hwc .data-table th.col-shipping-country { width: 8% !important; }
              .pdf-content-hwc .data-table th.col-shipping-fee { width: 9% !important; }
              .pdf-content-hwc .data-table th.col-total { width: 8% !important; }
              .pdf-content-hwc .data-table th.col-more-details { width: 12% !important; border-right: 1px solid #B7D1E2 !important;}

              .pdf-content-hwc .data-table th.col-note { width: 10% !important; }
              .pdf-content-hwc .data-table th.col-product-fee { width: 10% !important; border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-other-fee { width: 22% !important; border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-oversize-fee { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }
              .pdf-content-hwc .data-table th.col-misc-other-fee { width: 7% !important; border-right: 1px solid #B7D1E2 !important; }

              .pdf-content-hwc .data-table th.col-total::after {
                  content: '';
                  position: absolute;
                  bottom: -4px; // 向下移动更多，确保可见
                  left: 50%;
                  transform: translateX(-50%); // 放大箭头并居中
                  width: 0;
                  height: 0;
                  border-left: 6px solid transparent;
                  border-right: 6px solid transparent;
                  border-top: 5px solid #F4C41E; // 向下的箭头，使用金黄色，加大尺寸
                  z-index: 999; // 设置非常高的层级
                  pointer-events: none; // 确保不影响交互
              }
              .pdf-content-hwc .data-table th:last-child { border-right: 0 !important; }
                          /* 海外仓二维码URL输入框样式 */
              .pdf-content-hwc .terms-section{

                  text-align: center;
              }
              .pdf-content-hwc .terms-section h3{
                  margin: 0 !important;

              }
              .pdfother-relative{
                position: relative;
               }
              .terms-content-bghwdh {
                  height: 150px;
                  position: absolute;
                  width: 100%;
                  top: -150px;
                  background: linear-gradient(to top, #D5E3F0, #ffffff);
            }

           .terms-content {
                    display: flex !important;
                    justify-content: center !important;
                    align-items: flex-start !important;
                    gap: 50px !important;
                    box-sizing: border-box !important;
                    padding-bottom: 80px !important;
                    }
                    .qr-code {
                      border: 6px solid #154978 !important;
                      border-radius: 8px !important;
                      box-sizing: border-box !important;
                      padding: 6px !important;
                     }
                  .pdf-content .qr-code .qr-placeholder {
                    width: 100px !important;
                    height: 100px !important;
                    background: white !important;
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                  }

                  .pdf-content .qr-code .qr-placeholder .qr-inner {
                    color: #1e4d72 !important;
                    font-size: 12px !important;
                    font-weight: 600 !important;
                    text-align: center !important;
                    line-height: 1.2 !important;
                  }

              /* 海外仓底部区域样式 */
              .bottom-section {
                          margin-top: 0 !important;
                          position: relative !important;
                          top: -30px !important;
                          clear: both !important;
                          width: 100% !important;
                          border-top-right-radius: 40px !important;
                          border-top-left-radius: 40px !important;
                          background: #FFFFFF !important;
                  }

                   .bottom-bg {
                    border-radius: 0 !important;
                    overflow: hidden !important;
                    position: relative !important;
                    height: 360px !important;
                  }

                   .bottom-content {
                    position: relative !important;
                    z-index: 2 !important;
                    color: #000000 !important;
                    box-sizing: border-box !important;
                  }

                  .bottom-content h2 {
                    margin-bottom: 10px !important;
                    color: #ECAA32 !important;
                    text-align: center !important;
                    font-size: 40px !important;
                    font-weight: 700 !important;
                    line-height: 56px !important;
                  }
                    .bottom-content-span2{
                      color: #194E7D !important;
                      text-align: center !important;
                      font-size: 40px !important;
                      font-weight: 700 !important;
                      line-height: 51px !important;
                    }
                  .bottom-content p {
                    margin: 0 !important;
                    text-align: center !important;
                    color: #194E7D !important;
                    font-size: 14px !important;
                    font-weight: 700 !important;
                    line-height: 17px !important;
                  }
                  .features {
                    margin-top: 35px !important;
                    width: 100% !important;
                    box-sizing: border-box !important;
                    padding: 0 150px !important;
                    display: flex !important;
                    justify-content: space-between !important;
                    flex-wrap: wrap !important;
                    }
                   .features .feature-item {
                      width: 45% !important;
                      height: 30px !important;
                      display: flex !important;
                      align-items: center !important;
                      margin-bottom: 15px !important;
                      font-size: 14px !important;
                       background-color: #DBEAF4 !important;
                      border-top-left-radius: 50px !important;
                      border-bottom-left-radius: 50px !important;
                      border-top-right-radius: 50px !important;
                       border-bottom-right-radius: 50px !important;
                  }

                  .features .feature-item:last-child {
                   width: 100% !important;
                    margin-bottom: 0 !important;
                  }

                  .features .feature-item .feature-icon {
                    font-size: 18px !important;
                    width: 28px !important;
                    height: 100% !important;
                    flex-shrink: 0 !important;

                  }

                 .features .feature-item .feaico1 {
                    background: url("${quopg11}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                 .features .feature-item .feaico2 {
                    background: url("${quopg12}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                   .features .feature-item .feaico3 {
                    background: url("${quopg13}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                   .features .feature-item .feaico4 {
                    background: url("${quopg14}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                  .features .feature-item .feaico5 {
                    background: url("${quopg15}") no-repeat center / cover !important;
                    background-size: 100% 100% !important;
                    -webkit-print-color-adjust: exact !important;
                    color-adjust: exact !important;
                    print-color-adjust: exact !important;
                  }

                   .feature-span {
                      width: 100%;
                      height: 30px;
                      white-space: nowrap;
                      font-weight: 600;
                      line-height: 30px;
                      box-sizing: border-box;

                      padding-left: 5px;
                    }

                  /* 图片高质量显示 */
                  .pdf-content img {
                    max-width: 100% !important;
                    height: auto !important;
                    -webkit-print-color-adjust: exact !important;
                    image-rendering: high-quality !important;
                    image-rendering: -webkit-optimize-contrast !important;
                    image-rendering: crisp-edges !important;
                  }
                  .table-section-outbox{
                    padding-bottom: 10px !important;
                  }
            `

      // return hwcSpecificStyles
      return hwcStyles + hwcSpecificStyles
    },

    // 按中英文句号分割文本
    paragraphs(valTxt) {
      if (!valTxt.trim()) return []

      // 使用正则表达式匹配中文句号(。)或英文句号(.)
      // 但排除小数点的情况（如 3.14 不被分割）
      // 策略：匹配句号后跟空格或换行，或字符串结尾的情况
      const text = valTxt.trim()

      // 分割逻辑：按。或 . 分割，但保留分隔符
      // 使用正向肯定查找，保留标点
      const parts = text.split(/([。\.]+)/)
      const sentences = [];

      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if(part && !/[。\.]$/.test(part)){
          sentences.push(part)
        }
      }

      // 过滤空字符串并清理
      let strArray =  sentences
        .map(s => s.trim())
        .filter(s => s.length > 0);
      let str = ``
      strArray.forEach((item, index)=>{
        str += `<div style="width: 100%;${index < strArray.length?'margin-bottom:6px;':''}">${item}</div>`
      })
      return str;
    },
    /** 生成HTML - 将当前表格数据导出为独立 HTML 文件 **/
    async handleGenerateHtml() {
      if (this.rawTableData.length === 0) {
        this.$message.error('请先上传Excel文件或导入数据！')
        return
      }
      if (this.loading) {
        this.$message.warning('正在处理中，请稍候...')
        return
      }

      this.loading = true
      try {
        const hostUrl = window.location.origin

        // 根据 location 选择对应容器和样式
        let container, styles
        const pageWidthMm = this.getPdfPageWidthMm()
        if (this.formData.location === 'CN') {
          container = this.$refs.pdfContent
          styles = this.getPrintStyles(pageWidthMm, 800, hostUrl)
        } else if (this.formData.location === 'US') {
          container = this.$refs.pdfContentHwc
          styles = this.getHwcPrintStyles(pageWidthMm, 800, hostUrl)
        } else {
          container = this.$refs.pdfContentDH
          styles = this.getHwcPrintStyles(pageWidthMm, 800, hostUrl)
        }

        if (!container) {
          this.$message.error('无法获取内容容器')
          return
        }

        // 行高均分（与 PDF 生成保持一致）
        await this.$nextTick()
        this.equalizeGroupRowHeights(container)

        // 克隆节点，避免直接操作 DOM
        const cloned = container.cloneNode(true)
        // 确保克隆节点可见（去掉 v-show 添加的 display:none）
        cloned.style.display = 'block'

        const contentHtml = cloned.outerHTML
        const fileName = this.generateFileName()

        const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fileName}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; padding: 16px; background: #f5f5f5; }
    ${styles}
  </style>
</head>
<body>
${contentHtml}
</body>
</html>`

        // 触发文件下载
        const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = `${fileName}.html`
        document.body.appendChild(anchor)
        anchor.click()
        document.body.removeChild(anchor)
        URL.revokeObjectURL(url)

        this.$message.success('HTML 文件生成成功！')
      } catch (error) {
        console.error('HTML 生成失败:', error)
        this.$message.error('HTML 生成失败: ' + (error.message || '未知错误'))
      } finally {
        this.loading = false
      }
    },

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




}
// PDF样式 - 使用标准A4纸张宽度
.pdf-content {
  box-sizing: border-box;
  width: 210mm; // 标准A4竖版纸张宽度
  min-width: 210mm; // 确保最小宽度为A4宽度
  max-width: 210mm; // 限制最大宽度为A4宽度

  &--landscape {
    width: 297mm; // 标准A4横版纸张宽度
    min-width: 297mm;
    max-width: 297mm;
  }
  background: white;
  position: relative;
  margin: 0;
  padding: 0;
  overflow: visible; // 确保内容完全显示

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
    //background: url("./pdfimg/quotation-02.svg") no-repeat top center;
    background: url("./pdfimg/img66.svg") no-repeat top center;
    background-size: 100% 58% !important;
    background-position-y: bottom !important;
    height: 505px;

    // 联系信息行
    .contact-row {
      .contact-info-top {
        min-width: 200px;
        .contact-item-top {
          min-width: 200px;
          font-size: 12px; // 根据设计图调整字体大小
          color: #666;
          display: flex;
          align-items: center;
          margin-bottom: 20px;
          .label {
            font-weight: 600;
            color: #8A8A89;
            margin-right: 3px;
            font-size: 14px;
          }

          .value {
            flex: 1;
            font-weight: 600;
            color: #8A8A89;
            font-size: 14px;
            border-bottom: 1px solid #666;
            padding-bottom: 3px;
            box-sizing: border-box;
            padding-left: 3px;
            min-width: 35px;
            display: inline-block;
            height: stretch;
          }
        }
      }
    }

    // 主标题区域
    .main-header {
      position: absolute;
      top: 90px; // 根据设计图调整位置
      left: 40px;
      right: 50px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;

      .header-left {
        flex: 1;
        max-width: 400px; // 限制左侧内容宽度

        .quotation-title {
          font-size: 46px; // 根据设计图的大字体
          font-weight: 900;
          color: #2c3e50;
          margin: 0 0 30px 0;
          line-height: 0.9;
          text-transform: uppercase;
          letter-spacing: -2px;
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
              background: url("./pdfimg/quotation-04.svg") no-repeat center / cover;
              background-size: 100% 100%;
              padding: 4px 16px;
              margin-right: 0px;
              box-sizing: border-box;
              border: none;
            }

            .date-value {
              background: url("./pdfimg/quotation-03.svg") no-repeat center / cover;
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
      }
    }
  }


  // 表格区域样式
  .table-section-outbox{
    position: relative;
    top: -105px;
    background: #FFFFFF;
    z-index: 9;
    border-top-left-radius: 40px;
    border-top-right-radius: 40px;
    overflow: visible; // 改为visible确保内容完全显示
    box-sizing: border-box;
    padding-top: 30px;
    width: 100%;
    min-height: auto; // 确保高度自适应
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1); // 添加阴影增强浮动效果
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
            width: 106px;
            background: url("./pdfimg/quotation-06.svg") no-repeat center / cover;
            background-size: 100% 100%;
            color: white;
            padding: 4px 8px 4px 16px; // 进一步减少padding
            font-size: 10px; // 进一步减小字体
            //text-transform: uppercase;
            letter-spacing: 0.5px;

            .tag-text {
              margin-left: 8px;
              //text-transform: uppercase;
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
              .table-title-p1{
                width: calc(100% - 70px);
              }
            }
            .right-section {
              position: absolute;
              right: 0;
              top: 0;
              .header-logo {
                width: 65px; // 进一步减小logo尺寸
                height: auto;
                opacity: 1;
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
      border-left: 1px solid #B7D1E2;// 确保左边框
      // 表格高清晰度设置
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-feature-settings: "kern" 1;

      th {
        //background: linear-gradient(0, #084876, #27679B);
        background: #3C6EB4;
        font-weight: 700;
        color: white;
        padding: 6px 2px; // 进一步减少padding
        box-sizing: border-box;
        text-align: center;
        font-size: 6px; // 进一步减小字体
        text-transform: uppercase;
        letter-spacing: 0.1px; // 进一步减少字母间距
        line-height: 1.0; // 进一步减少行高
        position: relative;
        white-space: nowrap; // 防止文字换行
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
          border-top: 5px solid #3C6EB4;
          z-index: 10;
        }


        &:first-child {
          border-left: 1px solid #3C6EB4 !important;// 确保左边框
        }

        &:last-child {
          border-right: 1px solid #3C6EB4; // 确保右边框
        }

        // 使用百分比分配列宽，确保14列总和为100%
        &.col-number {
          width: 8%; // 较小的列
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
          width: 6%; // 国家列稍大
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-channel {
          width: 10%; // 渠道列稍大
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
          width: 7%; // 定制费列稍大
          border-right: 1px solid #B7D1E2;
        }
        &.col-oversize-fee {
          width: 6%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-misc-other-fee {
          width: 6%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-fee {
          width: 6%; // 运费列
          border-right: 1px solid #B7D1E2;
        }
        &.col-processing-fee {
          width: 10%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-renewal-fee {
          width: 10%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-total {
          width: 7%; // 总计列
          background: #F4C41E;
          color: white;
          font-weight: 800;
          // 强烈悬浮效果
          transform: scale(1.1) translateY(-2px); // 放大10%并向上移动
          box-sizing: border-box;
          border: 1px solid #f4c41e;
          //box-shadow: 0 6px 12px rgba(0, 0, 0, 0.25), 0 3px 6px rgba(0, 0, 0, 0.15); // 增强阴影效果
          //filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2)); // 添加滤镜阴影作为备选
          z-index: 10;
          position: relative;
          &::after {
            content: '';
            position: absolute;
            bottom: -4px; // 向下移动更多，确保可见
            left: 50%;
            transform: translateX(-50%); // 放大箭头并居中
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
        padding: 10px 4px; // 进一步减少padding
        text-align: center;
        border-right: 1px solid #B7D1E2; // 修复边框颜色，使用浅灰色
        border-bottom: 0;
        border-top: 0;
        border-top: none; // 移除顶部边框，避免与表头重叠
        vertical-align: middle;
        font-size: 7px; // 进一步减小字体
        //background: white;
        position: relative;
        word-break: break-all;
        // 支持换行显示
        white-space: pre-wrap; // 保留换行符和空格
        line-height: 1.2; // 设置行高
        min-height: 20px; // 设置最小高度
        height: auto; // 自动高度适应内容

        &.merged-cell {
          vertical-align: middle;
          background: #f8f9fa;
          box-sizing: border-box;
          //border-left: 1px solid #B7D1E2; // 合并单元格使用蓝色左边框
          //border-right: 1px solid #B7D1E2; // 合并单元格使用蓝色右边框
          //border-bottom: 1px solid #B7D1E2; // 合并单元格使用蓝色右边框
          //border-top: 1px solid #B7D1E2; // 合并单元格使用蓝色右边框
          border-top: none;

        }

        // More Details 合并单元格：无内部分割线，白色背景，顶部对齐
        &.col-more-details-merged {
          vertical-align: top !important;
          background: #ffffff !important;
          border-top: none !important;
          border-bottom: none !important;
          padding-top: 6px !important;
        }

        // 新增：合并列的单元格样式
        &.merged-column-cell {
          background: #ffffff !important;
          border-bottom: 1px solid #B7D1E2 !important;
        }

        // 新增：合并列最后一行单元格样式
        &.last-merged-cell {
          border-bottom: 0 !important;
        }
        &.merged-cell:first-child{
          // 保留用于未来扩展
          position: relative;
        }
        &.merged-cell:not(first-child){
          border-left: none;
        }

        &.total-cell {
          font-weight: 700;
          color: #1D5488;
          border-left: 1px solid #f4c41e !important;
          border-right: 1px solid #f4c41e !important;
          border-top: none;
          // 强烈悬浮效果
          transform: scale(1.1) translateY(1px); // 放大10%并向上移动
          box-sizing: border-box;
          //box-shadow: 0 5px 8px rgba(0, 0, 0, 0.10), 0 1px 6px rgba(0, 0, 0, 0.1);
          //filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2)); // 添加滤镜阴影作为备选
          z-index: 9;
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
            font-size: 6px;
            color: #495057;
            text-align: center;
            line-height: 1.2;
            max-width: 90%;
            word-break: break-word;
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

        .detail-container-pdf {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 2px;

          // 平分模式：撑满整个单元格高度，每个 item flex:1 均分
          &.detail-container-fill {
            height: 100%;
            justify-content: stretch;

            .detail-image-fill {
              flex: 1;
              width: 100%;
              min-height: 0; // 允许 flex 子项缩小

              img {
                width: 100%;
                height: 100%;
                max-width: 100%;
                object-fit: contain;
              }
            }
          }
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
        .paragraph-box{
          white-space: pre-line;
          flex-wrap: wrap !important;
        }
        .detail-text {
          font-size: 8px; // 进一步减小字体
          color: #495057;
          font-weight: 600;
          text-align: left;
          line-height: 1.5; // 进一步减少行高
          //word-break: keep-all !important;
          word-break: break-word !important;
          overflow-wrap: normal !important;
        }
      }

      tbody tr {
        // 默认斑马纹（不参与合并的列使用nth-child逐行交替）
        &:nth-child(odd) {
          td {
            background: #ffffff;
          }
        }

        &:nth-child(even) {
          td {
            background: #DFEEF9;
            //z-index: 12;
          }
          .col-total{
            background: #FDF4D7;
          }
        }

        // 合并列单元格 - 统一白色背景，去掉底边框避免与分割线叠加
        td.merge-col-cell {
          background: #ffffff !important;
          border-bottom: none !important;

          &.merged-column-cell {
            background: #ffffff !important;
            border-bottom: none !important;
          }

          &.last-merged-cell {
            border-bottom: none !important;
          }
        }

        // 合并列分组分割线（shipping_country分组间唯一的线条）
        td.merge-group-divider {
          border-top: 1px solid #B7D1E2 !important;
        }

        // 合并格子组分割线：当某列（如 product_price/quantity）在非首行开始新的合并子组时
        // 用于 shipping_country 全部相同时，其他列子组之间的分割线
        td.merge-subgroup-divider {
          border-top: 1px solid #B7D1E2 !important;
        }

        &:last-child td {
          border-bottom: none;
        }
        &:last-child .total-cell {
          border-bottom: 1px solid #f4c41e !important;
        }
      }
    }
  }

  .otherboxs{
  }
  // Terms & Conditions样式
  .terms-section {

    text-align: center;
    background: linear-gradient(to top, #D5E3F0, #ffffff);
    h3 {
      font-size: 48px;
      margin-bottom: 8px;
      font-weight: 700;
      color: #ECAA31;
      .terms-section-span{
        color: #184E7D;
      }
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
      box-sizing: border-box;
      padding-bottom: 80px;
      .qr-code {
        border: 6px solid #154978;
        border-radius: 8px;
        box-sizing: border-box;
        padding: 6px;
        .qr-placeholder {
          width: 100px;
          height: 100px;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;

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

  // Bottom Section样式
  .bottom-section {
    margin-top: 0;
    position: relative;
    top: -30px;
    clear: both; // 确保清除浮动
    width: 100%; // 确保占满全宽
    border-top-right-radius: 40px;
    border-top-left-radius: 40px;
    background: #FFFFFF;
    .bottom-bg {
      border-radius: 0;
      overflow: hidden;
      position: relative;
      height: 360px;

      .bottom-content {
        position: relative;
        z-index: 2;
        color: #000000;
        box-sizing: border-box;

        h2 {
          margin-bottom: 10px;
          color: #ECAA32;
          text-align: center;
          font-size: 40px;
          font-weight: 700;
          line-height: 56px;
        }
        .bottom-content-span2{
          color: #194E7D;
          text-align: center;
          font-size: 40px;
          font-weight: 700;
          line-height: 51px;
        }

        p {
          text-align: center;
          color: #194E7D;
          font-size: 14px;
          font-weight: 700;
          line-height: 17px;
        }

        .features {
          margin-top: 35px;
          width: 100%;
          box-sizing: border-box;
          padding: 0 150px;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          .feature-item {
            width: 45%;
            height: 30px;
            display: flex;
            align-items: center;
            margin-bottom: 15px;
            font-size: 14px;
            background-color: #DBEAF4 !important;
            border-top-left-radius: 50px;
            border-bottom-left-radius: 50px;
            border-top-right-radius: 50px;
            border-bottom-right-radius: 50px;
            &:last-child {
              width: 100%;
              margin-bottom: 0;
            }

            .feature-icon {
              font-size: 18px;
              width: 28px;
              height: 100%;
              flex-shrink: 0;

            }
            .feaico1{
              background: url("./pdfimg/quotation-11.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico2{
              background: url("./pdfimg/quotation-12.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico3{
              background: url("./pdfimg/quotation-13.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico4{
              background: url("./pdfimg/quotation-14.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico5{
              background: url("./pdfimg/quotation-15.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }

            .feature-span {
              width: 100%;
              height: 30px;
              white-space: nowrap;
              font-weight: 600;
              line-height: 30px;
              box-sizing: border-box;
              //padding-right: 20px;
              padding-left: 5px;

            }
          }
        }
      }
    }
  }
}
// 海外仓PDF样式 - 使用标准A4纸张宽度
.pdf-content-hwc {
  width: 210mm; // 标准A4竖版纸张宽度
  min-width: 210mm; // 确保最小宽度为A4宽度
  max-width: 210mm; // 限制最大宽度为A4宽度

  &--landscape {
    width: 297mm; // 标准A4横版纸张宽度
    min-width: 297mm;
    max-width: 297mm;
  }
  background: white;
  position: relative;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  overflow: visible; // 确保内容完全显示

  .pdf-page {
    width: 100%;
    padding: 0;
    margin: 0;
    min-height: auto; // 高度自适应内容
    position: relative;
    overflow: visible; // 确保内容完全显示
    box-sizing: border-box;
  }

  // 继承顶部区域样式
  .pdf-header {
    padding: 0; // 移除所有padding，让背景图完全覆盖
    position: relative;
    z-index: 2;
    //background: url("./pdfimg/quotation-02.svg") no-repeat top center;
    background: url("./pdfimg/img66.svg") no-repeat top center;
    background-size: 100% 58% !important;
    background-position-y: bottom !important;
    height: 505px;

    .contact-row {
      .contact-info-top {
        min-width: 200px;
        .contact-item-top {
          min-width: 200px;
          font-size: 12px; // 根据设计图调整字体大小
          color: #666;
          display: flex;
          align-items: center;
          margin-bottom: 20px;

          .label {
            font-weight: 600;
            color: #8A8A89;
            margin-right: 3px;
            font-size: 14px;
          }

          .value {
            flex: 1;
            font-weight: 600;
            color: #8A8A89;
            font-size: 14px;
            border-bottom: 1px solid #666;
            padding-bottom: 3px;
            min-width: 35px;
            box-sizing: border-box;
            padding-left: 3px;
            display: inline-block;
            height: stretch;
          }
        }
      }
    }

    .main-header {
      position: absolute;
      top: 90px; // 根据设计图调整位置
      left: 40px;
      right: 50px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;

      .header-left {
        flex: 1;
        max-width: 400px;

        .quotation-title {
          font-size: 46px;
          font-weight: 900;
          color: #2c3e50;
          margin: 0 0 30px 0;
          line-height: 0.9;
          text-transform: uppercase;
          letter-spacing: -2px;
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
              background: url("./pdfimg/quotation-04.svg") no-repeat center / cover;
              background-size: 100% 100%;
              padding: 4px 16px;
              margin-right: 0px;
              box-sizing: border-box;
              border: none;
            }

            .date-value {
              background: url("./pdfimg/quotation-03.svg") no-repeat center / cover;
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
      }
    }
  }

  // 表格区域样式
  .tbdivider2{
    position: relative;
    bottom: 55px;
    left: 0;
    margin: 5px 0 12px;
    background-color: #ffffff;
    border-top: 1px dashed #D4D4D4;
  }
  .table-section-outbox{
    position: relative;
    top: -105px;
    background: #FFFFFF;
    z-index: 9;
    border-top-left-radius: 40px;
    border-top-right-radius: 40px;
    overflow: visible;
    box-sizing: border-box;
    padding-top: 30px;
    width: 100%;
    min-height: auto;
    box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
    padding-bottom: 5px;

  }
  .table-section {
    margin: 0 0 15px;
    padding: 0;
    width: 100%;
    box-sizing: border-box;
  }

  .individual-table {
    margin-bottom: 20px;
    page-break-inside: avoid;
    page-break-after: auto;

    &:last-child {
      margin-bottom: 0;
    }

    &:not(:first-child) {
      page-break-before: auto;
    }

    .table-header-wrapper {
      background: white;
      overflow: hidden;
    }

    .table-header {
      background: white;
      color: #2c3e50;
      padding: 10px 15px;
      position: relative;

      .header-content {
        position: relative;
        z-index: 2;
        .left-section {
          .product-tag {
            width: 106px;
            background: url("./pdfimg/quotation-06.svg") no-repeat center / cover;
            background-size: 100% 100%;
            color: white;
            padding: 4px 8px 4px 16px;
            font-size: 10px;
            letter-spacing: 0.5px;

            .tag-text {
              margin-left: 8px;
            }
          }

          .header-text {
            .table-title {
              font-size: 18px;
              font-weight: 800;
              margin-bottom: 2px;
              color: #2c3e50;
              letter-spacing: -0.5px;
              position: relative;
              .table-title-p1{
                width: calc(100% - 70px);
              }
              // 海外仓特有的"From US To US Customer"文本
              .us-customer-text {
                position: absolute;
                left: 0;
                text-align: center;
                width: 100%;
                top: -16px;
                display: inline-block;
                font-size: 13px;
                color: #1B5389;
                font-weight: 600;
                padding: 2px 8px;
              }
            }
            .right-section {
              position: absolute;
              right: 0;
              top: 0;
              .header-logo {
                width: 65px;
                height: auto;
                opacity: 1;
              }
            }
            .tbdivider{
              margin: 5px 0 12px;
              background-color: #ffffff;
              border-top: 1px dashed #D4D4D4;
            }
            .table-subtitle {
              font-size: 16px;
              color: #2c3e50;
              font-weight: 700;
            }
          }
        }
      }
    }

    .table-container {
      background: white;
      overflow: visible;
      width: 100%;
      box-sizing: border-box;
      padding: 0 15px;
    }

    .data-table {
      width: 100%;
      min-width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: 7px;
      table-layout: fixed;
      box-sizing: border-box;
      border-bottom: 1px solid #B7D1E2;
      border-left: 1px solid #B7D1E2;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      text-rendering: optimizeLegibility;
      font-feature-settings: "kern" 1;

      th {
        //background: linear-gradient(0, #084876, #27679B);
        background: #3C6EB4;
        font-weight: 700;
        color: white;
        padding: 12px 2px;
        box-sizing: border-box;
        text-align: center;
        font-size: 6px;
        text-transform: uppercase;
        letter-spacing: 0.1px;
        line-height: 1.0;
        position: relative;
        white-space: nowrap;
        &::after {
          content: '';
          position: absolute;
          bottom: -3px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 5px solid #3C6EB4;
          z-index: 10;
        }

        &:first-child {
          border-left: 1px solid #3C6EB4 !important;
        }

        &:last-child {
          border-right: 0;
        }

        // 海外仓表格列宽设置（11列）
        &.col-number {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-picture {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-price {
          width: 7%; // 价格列
          border-right: 1px solid #B7D1E2;
        }
        &.col-size {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-quantity {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-packing-fee {
          width: 9%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-customization-fee {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-oversize-fee {
          width: 7%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-misc-other-fee {
          width: 7%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-fee {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-more-details {
          width: 12%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-country {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-processing-fee {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-renewal-fee {
          width: 8%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-shipping-channel {
          width: 12%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-total {
          width: 8%;
          background: #F4C41E;
          color: white;
          font-weight: 800;
          transform: scale(1.1) translateY(-2px);
          border: 1px solid #f4c41e;
          box-sizing: border-box;
          //box-shadow: 0 6px 12px rgba(0, 0, 0, 0.25), 0 3px 6px rgba(0, 0, 0, 0.15);
          //filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
          z-index: 10;
          position: relative;
          //&::after {
          //  display: none;
          //  content: '';
          //  position: absolute;
          //  bottom: 0;
          //  left: 50%;
          //  width: 0;
          //  height: 0;
          //  z-index: 0;
          //  pointer-events: none;
          //}
          &::after {
            content: '';
            position: absolute;
            bottom: -4px; // 向下移动更多，确保可见
            left: 50%;
            transform: translateX(-50%); // 放大箭头并居中
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 5px solid #F4C41E; // 向下的箭头，使用金黄色，加大尺寸
            z-index: 999; // 设置非常高的层级
            pointer-events: none; // 确保不影响交互
          }
        }

        &.col-other-fee {
          width: 22%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-oversize-fee {
          width: 7%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-misc-other-fee {
          width: 7%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-product-fee {
          width: 10%;
          border-right: 1px solid #B7D1E2;
        }
        &.col-note {
          width: 10%;
        }
      }

      // 继承所有表格单元格样式
      td {
        padding: 10px 4px;
        text-align: center;
        border-right: 1px solid #B7D1E2;
        border-bottom: 0;
        border-top: 0;
        border-top: none;
        vertical-align: middle;
        font-size: 7px;
        position: relative;
        word-break: break-all;
        white-space: pre-wrap;
        line-height: 1.2;
        min-height: 20px;
        height: auto;

        &.merged-cell {
          vertical-align: middle;
          background: #f8f9fa;
          border-top: none;
        }

        &.merged-column-cell {
          background: #ffffff !important;
          border-bottom: 1px solid #B7D1E2 !important;
        }

        &.last-merged-cell {
          border-bottom: 0 !important;
        }

        &.merged-cell:first-child{
          position: relative;
        }
        &.merged-cell:not(first-child){
          border-left: none;
        }

        &.total-cell {
          font-weight: 700;
          color: #1D5488;
          border-left: 1px solid #f4c41e !important;
          border-right: 1px solid #f4c41e !important;
          border-top: none;
          transform: scale(1.1) translateY(1px);
          //box-shadow: 0 5px 8px rgba(0, 0, 0, 0.10), 0 1px 6px rgba(0, 0, 0, 0.1);
          box-sizing: border-box;
          z-index: 9;
          position: relative;
        }
        &.total-cell:not(first-child){
          border-left: none;
        }

        // 继承所有产品相关样式
        .product-image {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 2px;

          img {
            width: 90%;
            image-rendering: high-quality;
            image-rendering: -webkit-optimize-contrast;
            image-rendering: crisp-edges;
            -webkit-backface-visibility: hidden;
            backface-visibility: hidden;
            object-fit: contain;
            max-width: 100%;
            height: auto;
          }

          .product-text {
            font-size: 6px;
            color: #495057;
            text-align: center;
            line-height: 1.2;
            max-width: 90%;
            word-break: break-word;
          }
        }

        .product-placeholder {
          display: flex;
          justify-content: center;
          align-items: center;

          .placeholder-box {
            width: 16px;
            height: 16px;
            background: #f8f9fa;
            border: 1px dashed #ced4da;
            border-radius: 3px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            color: #6c757d;
          }
        }

        .detail-container-pdf {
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
        .paragraph-box{
          white-space: pre-line;
          flex-wrap: wrap !important;
        }
        .detail-text {
          font-size: 8px;
          color: #495057;
          font-weight: 600;
          text-align: left;
          line-height: 1.5;
          //word-break: keep-all !important;
          word-break: break-word !important;
          overflow-wrap: normal !important;
        }
      }

      tbody tr {
        // 默认斑马纹（不参与合并的列使用nth-child逐行交替）
        &:nth-child(odd) {
          td {
            background: #ffffff;
          }
        }

        &:nth-child(even) {
          td {
            background: #DFEEF9;
            //z-index: 12;
          }
          .col-total{
            background: #FDF4D7;
          }
        }

        // 合并列单元格 - 统一白色背景，去掉底边框避免与分割线叠加
        td.merge-col-cell {
          background: #ffffff !important;
          border-bottom: none !important;

          &.merged-column-cell {
            background: #ffffff !important;
            border-bottom: none !important;
          }

          &.last-merged-cell {
            border-bottom: none !important;
          }
        }

        // 合并列分组分割线（分组间唯一的线条）
        td.merge-group-divider {
          border-top: 1px solid #B7D1E2 !important;
        }

        // 合并格子组分割线
        td.merge-subgroup-divider {
          border-top: 1px solid #B7D1E2 !important;
        }

        &:last-child td {
          border-bottom: none;
        }
        &:last-child .total-cell {
          border-bottom: 1px solid #f4c41e !important;
        }
      }
    }
  }

  // Terms & Conditions样式 - 海外仓版本
  .terms-section {

    text-align: center;
    background: linear-gradient(to top, #D5E3F0, #ffffff);
    h3 {
      font-size: 48px;
      margin-bottom: 8px;
      font-weight: 700;
      color: #ECAA31;
      .terms-section-span{
        color: #184E7D;
      }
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
      box-sizing: border-box;
      padding-bottom: 80px;
      .qr-code {
        border: 6px solid #154978;
        border-radius: 8px;
        box-sizing: border-box;
        padding: 6px;
        .qr-placeholder {
          width: 100px;
          height: 100px;
          background: white;
          display: flex;
          align-items: center;
          justify-content: center;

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

  // Bottom Section样式 - 海外仓版本
  .bottom-section {
    margin-top: 0;
    position: relative;
    top: -30px;
    clear: both; // 确保清除浮动
    width: 100%; // 确保占满全宽
    border-top-right-radius: 40px;
    border-top-left-radius: 40px;
    background: #FFFFFF;
    .bottom-bg {
      border-radius: 0;
      overflow: hidden;
      position: relative;
      height: 360px;

      .bottom-content {
        position: relative;
        z-index: 2;
        color: #000000;
        box-sizing: border-box;

        h2 {
          margin-bottom: 10px;
          color: #ECAA32;
          text-align: center;
          font-size: 47.6px;
          font-weight: 700;
          line-height: 56px;
          .bottom-content-span2{
            color: #194E7D;
            font-size: 42.6px;
            font-weight: 700;
            line-height: 51px;
          }
        }

        p {
          margin: 0;
          text-align: center;
          color: #194E7D;
          font-size: 14px;
          font-weight: 700;
          line-height: 17px;
        }

        .features {
          margin-top: 35px;
          width: 100%;
          box-sizing: border-box;
          padding: 0 150px;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          .feature-item {
            width: 45%;
            height: 30px;
            display: flex;
            align-items: center;
            margin-bottom: 15px;
            font-size: 14px;
            background-color: #DBEAF4 !important;
            border-top-left-radius: 50px;
            border-bottom-left-radius: 50px;
            border-top-right-radius: 50px;
            border-bottom-right-radius: 50px;

            &:last-child {
              width: 100%;
              margin-bottom: 0;
            }

            .feature-icon {
              font-size: 18px;
              width: 28px;
              height: 100%;
              flex-shrink: 0;
            }
            .feaico1{
              background: url("./pdfimg/quotation-11.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico2{
              background: url("./pdfimg/quotation-12.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico3{
              background: url("./pdfimg/quotation-13.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico4{
              background: url("./pdfimg/quotation-14.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }
            .feaico5{
              background: url("./pdfimg/quotation-15.svg") no-repeat center / cover;
              background-size: 100% 100%;
            }

            .feature-span {
              width: 100%;
              height: 30px;
              white-space: nowrap;
              font-weight: 600;
              line-height: 30px;
              box-sizing: border-box;
              //padding-right: 20px;
              padding-left: 5px;

            }
          }
        }
      }
    }
  }

  .pdfimgscbox{
    width: 15px;
    vertical-align: middle;
  }

}
.pdfother-relative{
  position: relative;
}
.terms-content-bghwdh {
  height: 150px;
  position: absolute;
  width: 100%;
  top: -150px;
  background: linear-gradient(to top, #D5E3F0, #ffffff);
}
// 响应式
@media print {
  .no-print, nav, footer, aside { display: none !important; }
  .pdf-content, .pdf-content-hwc {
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
.pdf-preview-dialog {
  .el-dialog__body {
    padding: 0;
    height: calc(100vh - 55px);
    overflow: hidden;
  }
  .el-dialog__header {
    padding: 12px 20px;
    border-bottom: 1px solid #ebeef5;
  }
}
.pdf-preview-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.pdf-preview-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 10px 16px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
}
.pdf-preview-page-indicator {
  min-width: 72px;
  text-align: center;
  font-size: 14px;
  color: #606266;
}
.pdf-preview-container {
  flex: 1;
  width: 100%;
  min-height: 0;
  background: #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pdf-preview-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #606266;
  font-size: 14px;
  i {
    font-size: 32px;
    color: #409eff;
  }
}
.pdf-preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
  display: block;
}
</style>


