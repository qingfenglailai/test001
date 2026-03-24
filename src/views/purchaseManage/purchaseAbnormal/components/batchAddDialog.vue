<template>
    <el-dialog
      title="批量添加异常登记"
      :visible="show"
      append-to-body
      :before-close="handleClose"
      width="920px"
    >
      <p style="color: #909399; font-size: 13px; margin: 0 0 12px 0;">
        提示：输入 SKU 后按回车即可新增记录，也可从 Excel 批量粘贴
      </p>
  
      <el-table
        :data="rows"
        border
        size="small"
        style="width: 100%"
        max-height="420"
        v-loading="saveLoading"
      >
        <!-- SKU -->
        <el-table-column label="SKU" align="center">
          <template slot-scope="scope">
            <el-input
              :ref="`skuInput_${scope.$index}`"
              v-model="scope.row.sku"
              size="small"
              placeholder="请输入SKU"
              @keyup.enter.native="handleSkuEnter(scope.$index)"
              @paste.native.prevent="handlePaste($event, scope.$index)"
            />
          </template>
        </el-table-column>
  
        <!-- 异常数量 -->
        <el-table-column align="center" width="150">
          <template slot="header">
            <span>异常数量</span>
            <el-button
              type="text"
              icon="el-icon-document-copy"
              title="应用到全部"
              style="margin-left: 4px; padding: 0; font-size: 14px;"
              @click="applyToAll('abnormalQty')"
            />
          </template>
          <template slot-scope="scope" >
            <el-input
              v-model="scope.row.abnormalQty"
              size="small"
              type="number"
              placeholder="请输入正整数"
              :class="{ 'input-error': scope.row.qtyError }"
              @input="scope.row.qtyError = false"
            />
          </template>
        </el-table-column>
  
        <!-- 异常原因 -->
        <el-table-column align="center" width="160">
          <template slot="header">
            <span>异常原因</span>
            <el-button
              type="text"
              icon="el-icon-document-copy"
              title="应用到全部"
              style="margin-left: 4px; padding: 0; font-size: 14px;"
              @click="applyToAll('abnormalReason')"
            />
          </template>
          <template slot-scope="scope">
            <el-input
              v-model="scope.row.abnormalReason"
              size="small"
              placeholder="请输入异常原因"
            />
          </template>
        </el-table-column>
  
        <!-- 异常类型 -->
        <el-table-column align="center" width="160">
          <template slot="header">
            <span>异常类型</span>
            <el-button
              type="text"
              icon="el-icon-document-copy"
              title="应用到全部"
              style="margin-left: 4px; padding: 0; font-size: 14px;"
              @click="applyToAll('abnormalType')"
            />
          </template>
          <template slot-scope="scope">
            <el-select
              v-model="scope.row.abnormalType"
              size="small"
              placeholder="请选择"
              style="width: 100%"
              :class="{ 'input-error': scope.row.typeError }"
              @change="scope.row.typeError = false"
            >
              <el-option
                v-for="item in abnormalTypeOptions"
                :key="item.dictValue"
                :label="item.dictLabel"
                :value="item.dictValue"
              />
            </el-select>
          </template>
        </el-table-column>
  
        <!-- 备注 -->
        <el-table-column align="center" width="160">
          <template slot="header">
            <span>备注</span>
            <el-button
              type="text"
              icon="el-icon-document-copy"
              title="应用到全部"
              style="margin-left: 4px; padding: 0; font-size: 14px;"
              @click="applyToAll('remark')"
            />
          </template>
          <template slot-scope="scope">
            <el-input
              v-model="scope.row.remark"
              size="small"
              placeholder="请输入备注"
            />
          </template>
        </el-table-column>
  
        <!-- 操作 -->
        <el-table-column label="操作" align="center" width="70">
          <template slot-scope="scope">
            <el-button
              type="text"
              style="color: #f56c6c;"
              @click="handleDeleteRow(scope.$index)"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
  
      <div slot="footer">
        <el-button type="default" size="mini" @click="handleClose">取消</el-button>
        <el-button type="primary" size="mini" :loading="sureLoading" :disabled="sureLoading" @click="handleSave">保存</el-button>
      </div>
    </el-dialog>
  </template>
  
  <script>
  import { batchAddAbnormalApi } from "@/api/purchaseManage/purchaseAbnormal";
  
  export default {
    name: "BatchAddDialog",
    props: {
      show: {
        type: Boolean,
        default: false
      },
      purchaseOrderNo: {
        type: String,
        default: ""
      },
      abnormalTypeOptions: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return {
        sureLoading: false,
        saveLoading: false,
        rows: []
      };
    },
    watch: {
        show(val) {
            if (val) {
                this.rows = [this.createEmptyRow()];
            }
        }
    },
    methods: {
      // 创建空行
      createEmptyRow() {
        return { 
            sku: "", 
            abnormalQty: "", 
            abnormalReason: "", 
            abnormalType: "", 
            remark: "", 
            qtyError: false, 
            typeError: false, // 异常类型错误标记
         };
      },
  
      // SKU 回车新增行并聚焦
      handleSkuEnter(index) {
        this.rows.push(this.createEmptyRow());
        const newIndex = this.rows.length - 1;
        this.$nextTick(() => {
            const ref = this.$refs[`skuInput_${newIndex}`];
            if (ref) ref.focus();
        });
    },
  
      // 删除行（不需要确认）
      handleDeleteRow(index) {
        if (this.rows.length === 1) {
          this.rows.splice(0, 1, this.createEmptyRow());
          return;
        }
        this.rows.splice(index, 1);
      },
  
      // 首行应用到全部
      applyToAll(field) {
        const firstValue = this.rows[0][field];
        if (firstValue === "" || firstValue === null || firstValue === undefined) {
            this.$message.warning("首行内容为空，无法应用");
            return;
        }
        if (field === 'abnormalType') {
          const isValid = this.abnormalTypeOptions.some(opt => opt.dictValue === firstValue);
          if (!isValid) {
            this.$message.warning("首行异常类型无效，无法应用");
            return;
          }
        }

        // 整体替换数组，可靠检测到变化并重新渲染
        // this.rows = this.rows.map(row => ({ ...row, [field]: firstValue }));


        this.rows = this.rows.map(row => ({
          ...row,
          [field]: firstValue,
          ...(field === 'abnormalType' ? { typeError: false } : {}),
          ...(field === 'abnormalQty' ? { qtyError: false } : {})
        }));


        this.$message.success("已应用到全部行");
      },
  
      // Excel 粘贴处理（支持 100+ 行）
      handlePaste(event, startIndex) {
        const text = (event.clipboardData || window.clipboardData).getData("text");
        if (!text) return;
  
        const lines = text.split(/\r?\n/).filter(line => line.trim() !== "");
        if (lines.length === 0) return; 
        // if (lines.length <= 1) {
        //   this.rows[startIndex].sku = lines[0] ? lines[0].split("\t")[0].trim() : "";
        //   return;
        // }

        const pastedRows = lines.map(line => {
        const cols = line.split("\t");
        const typeText = (cols[3] || "").trim();
        const matched = this.abnormalTypeOptions.find(opt => opt.dictLabel === typeText);
        
        return {
            sku: (cols[0] || "").trim(),
            abnormalQty: (cols[1] || "").trim(),
            abnormalReason: (cols[2] || "").trim(),
            abnormalType: matched ? matched.dictValue : typeText,  // 匹配上用 dictValue，匹配不上用原始文案
            remark: (cols[4] || "").trim(),
            qtyError: false,
            typeError: typeText && !matched  // 有值但匹配不上 → 标记错误
        };
        });
        // 覆盖所有行
        this.rows = pastedRows;


        // this.rows.splice(startIndex, this.rows.length - startIndex, ...pastedRows);
        // 末尾保留一个空行
        // const lastRow = this.rows[this.rows.length - 1];
        // if (lastRow.sku) {
        //   this.rows.push(this.createEmptyRow());
        // }
      },
  
      // 保存
      handleSave() {
        // 过滤完全空行
        const validRows = this.rows.filter(row => row.sku && row.sku.trim());
  
        if (validRows.length === 0) {
          this.$message.warning("SKU不能为空");
          return;
        }
  
        // 校验有内容但 SKU 为空的行
        const hasEmptySku = this.rows.some(row => {
          const hasValue = row.abnormalQty || row.abnormalReason || row.abnormalType || row.remark;
          return hasValue && !row.sku.trim();
        });
        if (hasEmptySku) {
          this.$message.warning("SKU不能为空");
          return;
        }
  
        //  校验异常数量为正整数
        let hasInvalidQty = false;
        this.rows = this.rows.map(row => {
        if (!row.sku) return { ...row, qtyError: false };
            const qty = row.abnormalQty;
        // 空值跳过，不标红（单独处理）
        if (qty === "" || qty === null || qty === undefined) return { ...row, qtyError: false };
            const qtyNum = Number(qty);
            const invalid = !Number.isInteger(qtyNum) || qtyNum < 1;
        if (invalid) hasInvalidQty = true;
            return { ...row, qtyError: invalid };
        });
        if (hasInvalidQty) {
            this.$message.warning("异常数量格式错误，请输入正整数");
            return;
        }

        const hasMissingQty = validRows.some(row => {
             return row.abnormalQty === "" || row.abnormalQty === null || row.abnormalQty === undefined;
        });
        if (hasMissingQty) {
            this.$message.warning("异常数量不能为空");
            return;
        }

        const hasInvalidType = this.rows.some(row => row.typeError);
        if (hasInvalidType) {
            this.$message.warning("异常类型不存在");
            return;
        }
  
        // 校验重复 SKU
        const skuList = validRows.map(r => r.sku.trim());
        if (skuList.length !== new Set(skuList).size) {
          this.$message.warning("存在重复SKU，请检查");
          return;
        }
  
        // 提交
        this.sureLoading = true;
        const params = {
          purchaseOrderNo: this.purchaseOrderNo,
          itemList: validRows.map(row => ({
            sku: row.sku.trim(),
            abnormalQty: Number(row.abnormalQty),
            ...(row.abnormalReason && { abnormalReason: row.abnormalReason }),
            ...(row.abnormalType && { abnormalType: row.abnormalType }),
            ...(row.remark && { remark: row.remark })
          }))
        };
  
        batchAddAbnormalApi(params).then(() => {
          this.$message.success("保存成功");
          this.$emit("success");
          this.handleClose();
        }).catch(() => {
          // 失败不关闭弹窗
        }).finally(() => {
          this.sureLoading = false;
        });
      },
  
      handleClose() {
        this.rows = [];
        this.$emit("update:show", false);
      }
    }
  };
  </script>
  
  <style scoped lang="scss">
  .formbox {
    width: 90%;
  }

  .input-error {
    ::v-deep .el-input__inner {
        border-color: #f56c6c;
        background-color: #fff5f5;
    }
    }
  </style>