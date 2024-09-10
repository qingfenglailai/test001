<template>
  <div>
    <div class="action-bar">
      <el-button type="primary" size="mini" @click="edit('add')"
        >新增不开单费用</el-button
      >
    </div>
    <el-tabs v-model="costStatus" @tab-click="costStatusChange">
      <el-tab-pane label="全部" name="-1"></el-tab-pane>
      <el-tab-pane label="待入账" name="0"></el-tab-pane>
      <el-tab-pane label="已入账" name="1"></el-tab-pane>
    </el-tabs>
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      :max-height="maxHeight"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" />

      <el-table-column
        label="费用号"
        prop="code"
        min-width="160px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="客户"
        prop="cusName"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="费用类型"
        prop="costTypeText"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="费用名称"
        prop="costName"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="币种"
        prop="costCurrency"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column label="收款金额" prop="costFee" min-width="140px">
        <template slot-scope="{ row }">
          <div>{{ row.costFee }}</div>
          <el-popover
            placement="bottom"
            width="520"
            trigger="click"
            v-if="row.costType === 1"
          >
            <el-table :data="row.detail" size="mini">
              <el-table-column
                label="样品名称"
                prop="demoName"
                min-width="120"
                :show-overflow-tooltip="true"
              >
              </el-table-column>

              <el-table-column
                label="单价"
                align="center"
                prop="demoPrice"
                min-width="120"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="数量"
                prop="demoNum"
                min-width="120"
                :show-overflow-tooltip="true"
              >
              </el-table-column>
              <el-table-column
                label="总金额"
                prop="amount"
                min-width="120"
                :show-overflow-tooltip="true"
              >
                <template slot-scope="{ row }">
                  {{ (row.demoNum * row.demoPrice).toFixed(2) }}
                </template>
              </el-table-column>
            </el-table>
            <el-button slot="reference" type="text" size="mini"
              >查看明细</el-button
            >
          </el-popover>
        </template>
      </el-table-column>
      <el-table-column
        label="备注"
        prop="remark"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="创建人"
        prop="gmtCreateName"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="创建时间"
        prop="gmtCreate"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="状态"
        prop="costStatusText"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="对账财务"
        prop="gmtBalanceName"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>
      <el-table-column
        label="账单时间"
        prop="gmtBalance"
        min-width="140px"
        show-overflow-tooltip
      >
      </el-table-column>

      <el-table-column label="操作" prop="title" width="140px" fixed="right">
        <template slot-scope="{ row }">
          <template v-if="row.costStatus === 0">
            <div>
              <el-button type="text" @click="edit('edit', row)">编辑</el-button>
              <el-button type="text" @click="remove(row.id)">删除</el-button>
            </div>
          </template>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-if="paginationData.total > 0"
      :total="paginationData.total"
      :page.sync="paginationData.current"
      :limit.sync="paginationData.size"
      @pagination="paginationChange"
    />
    <EditDialog
      :show.sync="editDialogData.show"
      :data="editDialogData.data"
      :type="editDialogData.type"
      :customerList="customerList"
      @save="search"
    ></EditDialog>
  </div>
</template>
<script>
import EditDialog from "./editDialog.vue";

import { systemBkdPage, systemBkdDelete } from "@/api/billManage/noBillingFee";
import _ from "lodash";
export default {
  name: "Table",
  components: {
    EditDialog
  },
  data() {
    return {
      paginationData: {
        page: 1,
        size: 20,
        total: 0
      },
      searchParams: {},
      costStatus: "-1",
      tableLoading: false,
      maxHeight: window.innerHeight - 200,
      tableData: [{}],

      editDialogData: {
        show: false,
        data: null
      },
      selected: [],
      gridData: [
        {
          date: "2016-05-02",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-04",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-01",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        },
        {
          date: "2016-05-03",
          name: "王小虎",
          address: "上海市普陀区金沙江路 1518 弄"
        }
      ]
    };
  },
  props: {
    customerList: Array
  },
  methods: {
    remove(id) {
      this.$confirm("是否确认删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          systemBkdDelete({ id }).then(() => {
            this.$message({
              type: "success",
              message: "已删除!"
            });
            this.search();
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消"
          });
        });
    },
    costStatusChange() {
      this.search();
    },
    search(params) {
      if (params) {
        this.searchParams = params;
      }
      const { page, size } = this.paginationData;
      const data = {
        ...this.searchParams,
        current: page,
        size
      };
      if (this.costStatus !== "-1") {
        data.costStatus = this.costStatus;
      }
      this.tableLoading = true;
      systemBkdPage(data)
        .then(res => {
          const costStatusMap = { 0: "待入账", 1: "已入账" };
          const costTypeMap = { 0: "其他费用", 1: "样品" };
          this.tableData = res.data.records.map(v => {
            return {
              ...v,
              costStatusText: costStatusMap[v.costStatus] || "",
              costTypeText: costTypeMap[v.costType] || ""
            };
          });
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    handleSelectionChange(selection) {
      this.selected = selection;
    },
    edit(type = "edit", data) {
      this.editDialogData = {
        show: true,
        type,
        data: type === "edit" ? data : null
      };
    },

    paginationChange() {
      this.search();
    }
  }
};
</script>
<style lang="scss" scoped>
.action-bar {
  margin-bottom: 10px;
}
.item {
  display: flex;
  font-size: 14px;
  margin: 2px 0;
  .label {
    margin-right: 6px;
  }
}
.sku {
  display: flex;
  align-items: flex-start;
  margin: 20px 0;
  .sku-img {
    margin-right: 10px;
    .img {
      display: block;
      width: 100px;
      height: 100px;
    }
  }
  .platform-sku-info {
    width: 200px;
  }
  .local-sku-info {
    width: 200px;
    position: relative;
    padding-right: 20px;
    margin-right: 20px;
    &.unlink {
      .value {
        color: red;
      }
    }
  }
  .status {
    align-self: center;
    width: 100px;
    text-align: right;
  }
  .edit-btn {
    position: absolute;
    right: 0;
    top: 8px;
    color: #409eff;
  }
}
.show-more {
  display: block;
  margin: -20px auto 0;
}
</style>
