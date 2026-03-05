<template>
  <div class="">
    <!-- 搜索表单 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox"
      label-width="80px"
    >
      <!-- 采购单号 -->
      <el-form-item label="采购单号" prop="purchaseOrderNo">
        <el-input
          v-model.trim="queryParams.purchaseOrderNo"
          placeholder="请输入采购单号"
          clearable
          style="width: 220px"
          size="small"
        />
      </el-form-item>
      <!-- 搜索按钮 -->
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleSearch"
          :loading="searchLoading"
        >
          搜索
        </el-button>
      </el-form-item>
      <!-- 客户 -->
      <el-form-item label="客户" label-width="60px">
        <el-select
          v-model="selectedCustomer"
          placeholder="请选择客户"
          clearable
          filterable
          size="small"
          style="width: 220px"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.cusCode"
          />
        </el-select>
      </el-form-item>
    </el-form>


    <!-- 商品搜索条件 -->
    <div style="margin-top: 30px;">
      <el-form
        :model="itemQueryParams"
        ref="itemQueryForm"
        :inline="true"
        class="formbox"
        label-width="80px"
      >
        <!-- SKU -->
        <el-form-item label="SKU">
          <el-input
            v-model.trim="itemQueryParams.skus"
            placeholder="回车Enter批量搜索"
            clearable
            style="width: 220px"
            size="small"
            @keyup.enter.native="mulHandleQuery(itemQueryParams.skus, 'sku')"
            @clear="handleItemQuery"
          />
        </el-form-item>

        <!-- 款式编码 -->
        <el-form-item label="款式编码">
          <el-input
            v-model.trim="itemQueryParams.styleCodes"
            placeholder="回车Enter批量搜索"
            clearable
            style="width: 220px"
            size="small"
            @keyup.enter.native="mulHandleQuery(itemQueryParams.styleCodes, 'styleCode')"
            @clear="handleItemQuery"
          />
        </el-form-item>

        <!-- 商品名称 -->
        <el-form-item label="商品名称">
          <el-input
            v-model.trim="itemQueryParams.productNames"
            placeholder="请输入商品名称"
            clearable
            style="width: 220px"
            size="small"
            @blur="handleItemQuery"
            @clear="handleItemQuery"
          />
        </el-form-item>
      </el-form>
    </div>
  
    <!-- 采购商品列表标题和搜索条件 -->
    <div v-if="tableData.length > 0" style="margin-top: 20px;">
      <div style="margin-bottom: 15px; display: flex; align-items: center;">
        <span style="font-weight: bold; font-size: 16px; color: #515a6e;">采购商品列表</span>
        <el-button
          type="primary"
          v-hasPermi="['purchase:abnormal:mulRegistration']"
          size="mini"
          style="margin-left: 15px;"
          @click="batchAddDialogShow = true"
        >批量添加</el-button>
      </div>
      <!-- 商品列表表格 -->
      <el-table
        ref="mainTableRef"
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        border
        :height="tableHeight"
        class="tableClass"
      >
        <el-table-column
          prop="sku"
          label="SKU"
          align="center"
          width="180"
          show-overflow-tooltip
        >
        <template slot-scope="scope">
          <div>{{scope.row.styleCode}}</div>
          <div>{{scope.row.sku}}</div>
        </template>
        </el-table-column>

        <el-table-column
          prop="productName"
          label="商品名称"
          align="center"
          width="250"
          show-overflow-tooltip
        />
        <el-table-column
          prop="purchaseQty"
          label="采购数量"
          align="center"
          width="160"
        />

        <el-table-column
          label="异常数量"
          align="center"
        >
          <template slot-scope="scope">
            <div style="display: flex; align-items: center; justify-content: center;">
              <el-input
                v-model="scope.row.abnormalQty"
                type="number"
                placeholder="请输入异常数量"
                size="small"
                style="width: 150px;"
              />
              <el-button
                v-if="showCopyButton(scope.$index)"
                type="text"
                icon="el-icon-document-copy"
                @click="handleCopy('abnormalQty', scope.row.abnormalQty)"
                title="复制到所有行"
                style="margin-left: 5px;"
              />
              <el-button
                v-if="showCopyButton(scope.$index)"
                type="text"
                icon="el-icon-folder-checked"
                @click="handleCopy1('purchaseQty', scope.row.purchaseQty)"
                title="复制采购数量到异常数量"
                style="margin-left: 5px;"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column
          label="异常原因"
          align="center"
        >
          <template slot-scope="scope">
            <div style="display: flex; align-items: center; justify-content: center;">
              <el-input
                v-model="scope.row.abnormalReason"
                placeholder="请输入异常原因"
                size="small"
                style="width: 150px;"
              />
              <el-button
                v-if="showCopyButton(scope.$index)"
                type="text"
                icon="el-icon-document-copy"
                @click="handleCopy('abnormalReason', scope.row.abnormalReason)"
                title="复制到所有行"
                style="margin-left: 5px;"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column
          label="异常类型"
          align="center"
        >
          <template slot-scope="scope">
            <div style="display: flex; align-items: center; justify-content: center;">
              <el-select
                v-model="scope.row.abnormalType"
                placeholder="请选择异常类型"
                size="small"
                style="width: 150px;"
              >
                <el-option
                  v-for="item in abnormalTypeOptions"
                  :key="item.dictValue"
                  :label="item.dictLabel"
                  :value="item.dictValue"
                />
              </el-select>
              <el-button
                v-if="showCopyButton(scope.$index)"
                type="text"
                icon="el-icon-document-copy"
                @click="handleCopy('abnormalType', scope.row.abnormalType)"
                title="复制到所有行"
                style="margin-left: 5px;"
              />
            </div>
          </template>
        </el-table-column>

        <el-table-column
          label="备注"
          align="center"
        >
          <template slot-scope="scope">
            <div style="display: flex; align-items: center; justify-content: center;">
              <el-input
                v-model="scope.row.remark"
                placeholder="请输入备注"
                size="small"
                style="width: 150px;"
              />
              <el-button
                v-if="showCopyButton(scope.$index)"
                type="text"
                icon="el-icon-document-copy"
                @click="handleCopy('remark', scope.row.remark)"
                title="复制到所有行"
                style="margin-left: 5px;"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>
      <!-- 提交按钮 -->
      <div style="margin-top: 10px; text-align: center;">
        <el-button
          v-hasPermi="['purchase:abnormal:submit']"
          type="primary"
          size="small"
          :loading="submitLoading"
          :disabled="submitLoading"
          @click="handleSubmit"
        >
          提交异常采购单
        </el-button>
        <!-- <el-button
          size="small"
          @click="handleCancel"
        >
          取消
        </el-button> -->
      </div>
      <!-- 分页 -->
      <div style="margin-top: 20px;">
        <pagination
          :total="total"
          :page.sync="queryParams.current"
          :limit.sync="queryParams.size"
          @pagination="handleItemQuery"
        />
      </div>

      
    </div>

    <!-- 批量搜索弹窗 -->
    <MulSearchDialog
      :mulTitle="mulSearchDialogData.title"
      :show.sync="mulSearchDialogData.show"
      labelText="请输入对应查询内容"
      tipText="提示：每行一个查询内容,换行输入或者逗号分隔多个内容"
      @save="saveMulSearch"
    ></MulSearchDialog>

    <!-- 批量添加异常登记弹窗 -->
    <BatchAddDialog
      :show.sync="batchAddDialogShow"
      :purchaseOrderNo="queryParams.purchaseOrderNo"
      :abnormalTypeOptions="abnormalTypeOptions"
      @success="handleItemQuery"
    />
  </div>
</template>

<script>
// 接口
import { getCustomerList } from "@/api/system/customer";
import { 
  pullByPurchaseOrderNoApi,
  selectPageItemsApi,
  copyUpdateInfoApi,
  submitAbnormalApi,
  syncAbnormalQtyApi,
} from "@/api/purchaseManage/purchaseAbnormal";

// 组件
import MulSearchDialog from "../../../billManage/billDetails/components/mulSearchDialog.vue";
import BatchAddDialog from "./batchAddDialog.vue";

export default {
  name: 'abnormalRegistration',
  components: {
    MulSearchDialog,
    BatchAddDialog,
  },
  data() {
    return {
      // 采购单查询参数
      queryParams: {
        current: 1,
        size: 10,
        purchaseOrderNo: ''
      },
      // 商品搜索条件
      itemQueryParams: {
        skus: '',
        styleCodes: '',
        productNames: ''
      },
      selectedCustomer: '', // 选中的客户
      merchantOptions: [], // 客户列表
      tableData: [], // 表格数据
      originalTableData: [], // 原始表格数据副本（用于对比变化）
      total: 0,
      loading: false,
      searchLoading: false,
      submitLoading: false,
      tableHeight: 300,
      abnormalTypeOptions: [], // 异常类型字典
      // 批量搜索弹窗数据
      mulSearchDialogData: {
        show: false,
        type: '', // 'sku' 或 'styleCode'
        title: ''
      },
      copy1loading: false,
      batchAddDialogShow: false, // 批量添加异常登记弹窗
    };
  },
  mounted() {
    this.getMerchantList();
    this.getDictData();
    this.calculateTableHeight();
    window.onresize = () => {
      this.calculateTableHeight();
    };
  },
  computed: {
    showCopyButton() {
      return (index) => this.queryParams.current === 1 && index === 0;
    }
  },

  methods: {
    // 获取客户列表
    getMerchantList() {
      getCustomerList().then(res => {
        this.merchantOptions = res.data;
      });
    },

    // 获取字典数据
    getDictData() {
      this.getDicts("purchase_abnormal_type").then(res => {
        this.abnormalTypeOptions = res.data;
      });
    },

    // 点击搜索按钮
    handleSearch() {
      if (!this.queryParams.purchaseOrderNo.trim()) {
        this.$message.warning('请先输入采购单号');
        return  Promise.reject('采购单号为空');
      }

      this.searchLoading = true;
      this.queryParams.current = 1;
      
      return  pullByPurchaseOrderNoApi({
        purchaseOrderNo: this.queryParams.purchaseOrderNo,
        current: this.queryParams.current,
        size: this.queryParams.size
      }).then(res => {
        this.searchLoading = false;
        
        if (res.data && res.data.records) {
          this.tableData = res.data.records.map(item => ({
            ...item,
            abnormalQty: item.abnormalQty,
            abnormalReason: item.abnormalReason || '',
            abnormalType: item.abnormalType || '',
            remark: item.remark || ''
          }));

          this.originalTableData = this._.cloneDeep(this.tableData);
          this.total = parseInt(res.data.total);

          // 自动匹配客户
          if (this.tableData.length > 0 && this.tableData[0].cusCode) {
            this.selectedCustomer = this.tableData[0].cusCode;
          } else {
            // 匹配不到客户，让用户选择
            if (!this.selectedCustomer) {
              this.$message.warning('未匹配到客户，请手动选择');
            }
          };

          // ✨ 新增：检查是否有商品筛选条件
          const hasItemSearchCondition = 
                this.itemQueryParams.skus || 
                this.itemQueryParams.styleCodes || 
                this.itemQueryParams.productNames;
              
              // 如果有筛选条件，自动应用
              if (hasItemSearchCondition) {
                this.handleItemQuery();
              }
        } else {
          this.tableData = [];
          this.originalTableData = [];  // 清空副本
          this.total = 0;
          this.$message.info('未查询到采购商品');
        }
      }).catch(() => {
        this.searchLoading = false;
      });
    },

    // 批量查询处理
    mulHandleQuery(data, type) {
      if (!data) {
        // 如果没有值，打开批量搜索弹窗
        this.mulSearchDialogData.type = type;
        this.mulSearchDialogData.title = type === 'sku' ? '批量搜索SKU' : '批量搜索款式编码';
        this.mulSearchDialogData.show = true;
      } else {
        // 如果有值，直接搜索
        this.handleItemQuery();
      }
    },

    // 批量弹窗保存
    saveMulSearch(data) {
      // 将换行符和中文逗号替换为英文逗号
      const processedValue = data.replace(/[，\n]/g, ",");
      
      if (this.mulSearchDialogData.type === 'sku') {
        this.itemQueryParams.skus = processedValue;
      } else if (this.mulSearchDialogData.type === 'styleCode') {
        this.itemQueryParams.styleCodes = processedValue;
      }
      
      this.handleItemQuery();
      this.mulSearchDialogData.show = false;
    },

    // 商品搜索
    handleItemQuery() {
      if (!this.queryParams.purchaseOrderNo.trim()) {
        this.$message.warning('请先输入采购单号');
        return;
      }
      this.loading = true;
      const params = {
        ...this.queryParams,
        ...this.itemQueryParams
      };

      selectPageItemsApi(params).then(res => {
        this.loading = false;
        
        if (res.data && res.data.records) {
          this.tableData = res.data.records.map(item => ({
            ...item,
            abnormalQty: item.abnormalQty,
            abnormalReason: item.abnormalReason || '',
            abnormalType: item.abnormalType || '',
            remark: item.remark || ''
          }));
          this.originalTableData = this._.cloneDeep(this.tableData);
          this.total = parseInt(res.data.total);
        } else {
          this.tableData = [];
          this.originalTableData = [];// 清空副本
          this.total = 0;
        }
      }).catch(() => {
        this.loading = false;
      });
    },

    // 复制功能
    handleCopy(fieldType, value) {
      // 验证是否有值
      if (value === undefined || value === null || value === '') {
        this.$message.warning('请先输入值');
        return;
      }

      // 确认操作
      this.$confirm('确认将此值复制到所有行吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // 映射字段类型
        const typeMap = {
          'abnormalQty': 1,    // 异常数量
          'abnormalReason': 2, // 异常原因
          'abnormalType': 3,   // 异常类型
          'remark': 4          // 备注
        };

        const params = {
          purchaseOrderNo: this.queryParams.purchaseOrderNo,
          type: typeMap[fieldType],
          value: String(value)
        };

        this.loading = true;
        copyUpdateInfoApi(params).then(() => {
          this.$message.success('复制成功');
          
          // 更新本地数据
          this.tableData.forEach(item => {
            item[fieldType] = value;
          });
          
          this.loading = false;
        }).catch(() => {
          this.loading = false;
        });
      }).catch(() => {});
    },

    // 提交异常采购单
    // handleSubmit() {
    //   if (!this.selectedCustomer) {
    //     this.$message.warning('请选择客户');
    //     return;
    //   }

    //   if (this.tableData.length === 0) {
    //     this.$message.warning('请先搜索采购商品');
    //     return;
    //   }

    //   // 验证数据
    //   const invalidItems = this.tableData.filter(item => {
    //     const hasAbnormalQty = item.abnormalQty !== undefined && item.abnormalQty !== null && item.abnormalQty !== '';
    //     const hasAbnormalReason = item.abnormalReason && item.abnormalReason.trim() !== '';
    //     const hasAbnormalType = item.abnormalType && item.abnormalType.trim() !== '';
    //     const hasRemark = item.remark && item.remark.trim() !== '';
        
    //     // 如果四项都没填，则为无效项
    //     return !hasAbnormalQty && !hasAbnormalReason && !hasAbnormalType && !hasRemark;
    //   });

    //   if (invalidItems.length > 0) {
    //     this.$message.warning('请完善异常类型和异常数量');
    //     return;
    //   }

    //   this.$confirm('确认提交异常采购单吗？', '提示', {
    //     confirmButtonText: '确定',
    //     cancelButtonText: '取消',
    //     type: 'warning'
    //   }).then(() => {
    //     this.submitLoading = true;
        
    //     const params = {
    //       purchaseOrderNo: this.queryParams.purchaseOrderNo,
    //       cusCode: this.selectedCustomer,
    //       items: this.tableData.map(item => ({
    //         sku: item.sku,
    //         styleCode: item.styleCode,
    //         productName: item.productName,
    //         purchaseQty: item.purchaseQty,
    //         abnormalQty: item.abnormalQty,
    //         abnormalReason: item.abnormalReason,
    //         abnormalType: item.abnormalType,
    //         remark: item.remark,
    //         purchaseTime: item.purchaseTime
    //       }))
    //     };

    //     submitAbnormalApi(params).then(() => {
    //       this.$message.success('提交成功');
    //       this.handleCancel();
    //     }).finally(() => {
    //       this.submitLoading = false;
    //     });
    //   }).catch(() => {});
    // },


    handleSubmit() {
      if (!this.selectedCustomer) {
        this.$message.warning('请选择客户');
        return;
      }

      if (this.tableData.length === 0) {
        this.$message.warning('请先搜索采购商品');
        return;
      }

      // 找出有修改的数据
      const modifiedItems = this.tableData.filter((item, index) => {
        const original = this.originalTableData[index];
        if (!original) return false;
        
        return item.abnormalQty !== original.abnormalQty ||
              item.abnormalReason !== original.abnormalReason ||
              item.abnormalType !== original.abnormalType ||
              item.remark !== original.remark;
      });

      // 验证：没有任何修改
      if (modifiedItems.length === 0) {
        // this.$message.warning('没有检测到任何修改，请至少修改一条商品的异常信息');
        this.$message.warning('请输入异常数量');
        return;
      }

      // 验证：有修改但没填异常数量 过滤出异常数量大于0的有效数据
      // const hasItemWithoutQty = modifiedItems.some(item => {
      //   const qty = item.abnormalQty;
      //   return qty === undefined || qty === null || qty === '' || Number(qty) <= 0;
      // });

      // if (hasItemWithoutQty) {
      //   this.$message.warning('请输入异常数量');
      //   return;
      // };
      const validItems = modifiedItems.filter(item => {
        const qty = item.abnormalQty;
        return qty !== undefined && qty !== null && qty !== '' && Number(qty) > 0;
      });

      // 如果没有任何有效数据，提示用户
      if (validItems.length === 0) {
        this.$message.warning('请输入异常数量');
        return;
      }

      // 如果过滤掉了一些数据，给用户提示
      // const filteredCount = modifiedItems.length - validItems.length;
      // let confirmMessage = '确认提交吗？';
      // if (filteredCount > 0) {
      //   confirmMessage = `检测到 ${filteredCount} 条数据异常数量无效（为0或未填写），将只提交 ${validItems.length} 条有效数据，确认提交吗？`;
      // }

      this.$confirm('确认提交吗？', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.submitLoading = true;
        
        const params = {
          purchaseOrderNo: this.queryParams.purchaseOrderNo,
          cusCode: this.selectedCustomer,
          items: validItems.map(item => ({
            sku: item.sku,
            styleCode: item.styleCode,
            productName: item.productName,
            purchaseQty: item.purchaseQty,
            purchaseTime: item.purchaseTime,  // 添加采购时间
            abnormalQty: item.abnormalQty,
            abnormalReason: item.abnormalReason,
            abnormalType: item.abnormalType,
            remark: item.remark
          }))
        };

        submitAbnormalApi(params).then(async() => {
          // this.$message.success(`成功提交 ${modifiedItems.length} 条异常采购记录`);
          this.$message.success("提交成功！");
            this.handleItemQuery();

            // const hasItemSearchCondition = 
            //   this.itemQueryParams.skus || 
            //   this.itemQueryParams.styleCodes || 
            //   this.itemQueryParams.productNames;
            
            // if (hasItemSearchCondition) {
            //   // 有筛选条件：开启 loading 避免闪烁
            //   this.loading = true;
            //   try {
            //     await this.handleSearch();
            //     this.handleItemQuery();  // handleItemQuery 自己会管理 loading
            //   } catch (err) {
            //     this.loading = false;
            //   }
            //   // 注意：不要在这里关闭 loading，让 handleItemQuery 自己关闭
            // } else {
            //   // 没有筛选条件
            //   await this.handleSearch();
            // }



        }).finally(() => {
          this.submitLoading = false;
        });
      }).catch(() => {});
    },

    // 取消/重置
    handleCancel() {
      this.queryParams.purchaseOrderNo = '';
      this.selectedCustomer = '';
      this.itemQueryParams = {
        skus: '',
        styleCodes: '',
        productNames: ''
      };
      this.tableData = [];
      this.originalTableData = []; 
      this.total = 0;
      this.queryParams.current = 1;
    },

    // 计算表格高度
    calculateTableHeight(){
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm.$el.offsetHeight;
        this.tableHeight = `calc(100vh - ${430 + hnum}px)`;
        if (this.$refs.mainTableRef) {
          this.$refs.mainTableRef.doLayout();
        }
      });
    },

    // 复制采购数量到异常数量
    handleCopy1(fieldType, value){
      if (!this.queryParams.purchaseOrderNo) {
        this.$message.warning('请先搜索采购单');
        return;
      };
      if (!this.tableData || this.tableData.length === 0) {
        this.$message.warning('暂无数据');
        return;
      }
      this.$confirm('确认将所有采购数量复制到异常数量吗？', '批量复制采购单号', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const params = {
          purchaseOrderNo: this.queryParams.purchaseOrderNo,
        };

        this.copy1loading = true;
        syncAbnormalQtyApi(params).then(() => {
          // this.handleItemQuery();
          // console.log(this.tableData,'怎么办呢，没办法的');
          this.copy1loading = false;
          this.tableData.forEach(row => {
          const purchaseQty = row.purchaseQty;
          
          if (purchaseQty === null || purchaseQty === undefined || purchaseQty === '') {
            row.abnormalQty = 0;
          } else {
            row.abnormalQty = Number(purchaseQty);
          }
        });
        this.$message.success('同步成功！已将所有商品的采购数量复制到异常数量');
        }).catch(() => {
          this.copy1loading = false;
        });
      }).catch(() => {});
      
    },
  }
};
</script>

<style scoped lang="scss">
.formbox {
  ::v-deep .el-form-item {
    margin-bottom: 10px;
  }
}

.tableClass {
  ::v-deep .el-input-number {
    .el-input__inner {
      text-align: left;
    }
  }
}
</style>