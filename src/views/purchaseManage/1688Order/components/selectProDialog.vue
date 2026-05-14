<template>
  <el-dialog
    title="选择商品"
    :visible.sync="dialogVisible"
    width="1000px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <!-- 搜索表单 -->
    <el-form :model="queryParams" :inline="true" size="small">
      <el-form-item label="SKU编码">
        <el-input
          v-model="queryParams.sku"
          placeholder="请输入SKU编码"
          clearable
          style="width: 200px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-select
          v-model="queryParams.type"
          placeholder="请选择类型"
          style="width: 120px"
        >
          <el-option label="款式编码" :value="1"></el-option>
          <el-option label="商品名称" :value="2"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="queryParams.keyWord"
          placeholder="请输入关键词"
          clearable
          style="width: 200px"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" @click="handleQuery">搜索</el-button>
      </el-form-item>
    </el-form>

    <!-- 表格 -->
    <el-table
      :data="tableData"
      v-loading="loading"
      height="400px"
      highlight-current-row
      @current-change="handleCurrentChange"
    >
      <el-table-column width="55" align="center">
        <template slot-scope="scope">
          <el-radio v-model="selectedId" :label="scope.row.id">&nbsp;</el-radio>
        </template>
      </el-table-column>
      <el-table-column label="图片" align="center" width="120">
        <template slot-scope="scope">
          <el-popover
            placement="right"
            trigger="hover"
            popper-class="image-popover"
            :offset="5"
            :disabled="!scope.row.image"
          >
            <div class="popover-image-container">
              <el-image
                  v-if="scope.row.image"
                  :src="scope.row.image"
                  referrerpolicy="no-referrer"
                  style="width: 120px; height: 120px; border-radius: 4px;"
                  fit="cover"
                  
                >
                  <!-- 放大图加载失败显示 -->
                  <div slot="error" style="width: 120px; height: 120px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f5f7fa; color: #909399;">
                    <i class="el-icon-picture-outline" style="font-size: 30px; margin-bottom: 8px;"></i>
                    <span style="font-size: 12px;">图片加载失败</span>
                  </div>
              </el-image>
            </div>
            <div slot="reference" style="width: 50px; height: 50px; cursor: pointer;">
              <el-image
                v-if="scope.row.image"
                :src="scope.row.image"
                :preview-src-list="[scope.row.image]"
                fit="cover"
                alt=""
                referrer-policy="no-referrer"
                style="border-radius: 6px;"
              >
                <!-- 自定义加载失败时的显示内容 -->
                <!-- <div slot="error" style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; background: #f5f7fa; color: #909399; font-size: 12px;">
                  <i class="el-icon-picture-outline" style="font-size: 20px;"></i>
                </div> -->
             </el-image> 
            </div>
          </el-popover>

          <!-- <div  style="width: 50px; height: 50px; cursor: pointer">
            <el-image
              v-if="scope.row.image"
              :src="scope.row.image"
              :preview-src-list="[scope.row.image]"
              fit="cover"
              style="width: 100%; height: 100%;"
            > -->
              <!-- 自定义加载失败时的显示内容 -->
              <!-- <div slot="error" style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; background: #f5f7fa; color: #909399; font-size: 12px;">
                <i class="el-icon-picture-outline" style="font-size: 20px;"></i>
              </div> -->
            <!-- </el-image>
          </div> -->
        </template>
      </el-table-column>
      <el-table-column
        prop="styleCode"
        label="款式编码"
        align="center"
        show-overflow-tooltip
      ></el-table-column>
      <el-table-column
        prop="platformProductSku"
        label="商品编码"
        align="center"
        show-overflow-tooltip
      ></el-table-column>
      <el-table-column
        prop="localProductName"
        label="商品名称"
        align="center"
        show-overflow-tooltip
      ></el-table-column>
    </el-table>

    <!-- 分页 -->
    <pagination
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />

    <!-- 底部按钮 -->
    <span slot="footer" class="dialog-footer">
      <el-button size="mini" @click="handleClose">取 消</el-button>
      <el-button size="mini" type="primary" @click="handleConfirm(1)">仅确定</el-button>
      <el-button size="mini" type="primary" @click="handleConfirm(2)">确定并保存为映射</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { queryLocalProductApi, saveProductRelationApi } from "@/api/purchaseManage/1688Order";
import Pagination from "@/components/Pagination";

export default {
  name: "SelectProDialog",
  components: { Pagination },
  props: {
    show: {
      type: Boolean,
      default: false
    },
    order1688ItemId: {
      type: [String, Number],
      default: ""
    }
  },
  data() {
    return {
      loading: false,
      saveLoading: false,
      tableData: [],
      total: 0,
      selectedId: "",
      selectedRow: null,
      queryParams: {
        current: 1,
        size: 20,
        sku: "",
        type: 1,
        keyWord: ""
      }
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.show;
      },
      set(val) {
        this.$emit("update:show", val);
      }
    }
  },
  watch: {
    show(val) {
      if (val) {
        this.resetForm();
        this.getList();
      }
    }
  },
  methods: {
    // 查询列表
    getList() {
      this.loading = true;
      queryLocalProductApi(this.queryParams)
        .then(res => {
          this.tableData = res.data.records || [];
          this.total = parseInt(res.data.total) || 0;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    
    // 搜索
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    
    // 选中行
    handleCurrentChange(row) {
      if (row) {
        this.selectedId = row.id;
        this.selectedRow = row;
      }
    },
    
    // 确认
    handleConfirm(type) {
      if (!this.selectedId) {
        this.$message.warning("请选择商品");
        return;
      }
      
      const params = {
        type: type,
        order1688ItemId: this.order1688ItemId,
        localProductId: this.selectedId
      };
      
      // const loading = this.$loading({ lock: true, text: "保存中..." });
      this.saveLoading = true;
      saveProductRelationApi(params)
        .then(res => {
          this.saveLoading = false;
          this.$message.success(type === 2 ? "保存映射成功" : "确定成功");
          this.$emit("success", this.selectedRow);
          this.handleClose();
        })
        .catch(err => {
          this.saveLoading = false;
        });
    },
    
    // 关闭
    handleClose() {
      this.dialogVisible = false;
    },
    
    // 重置
    resetForm() {
      this.selectedId = "";
      this.selectedRow = null;
      this.queryParams = {
        current: 1,
        size: 20,
        sku: "",
        type: 1,
        keyWord: ""
      };
    },
  }
};
</script>

<style scoped>
::v-deep .el-dialog__body {
  padding: 15px 20px;
}
::v-deep .el-table .el-radio__label {
  display: none;
}
</style>