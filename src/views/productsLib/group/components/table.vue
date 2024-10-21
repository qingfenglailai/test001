<template>
  <div>
    <div class="actions">
      <el-button type="primary" size="mini" @click="edit('add')"
        >新增</el-button
      >
    </div>
    <el-table
      v-loading="tableLoading"
      :data="tableData"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column
        label="产品组编码"
        align="center"
        prop="groupCode"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="产品组名称"
        align="center"
        prop="groupName"
        min-width="120"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="捆绑明细"
        align="center"
        prop="productDetail"
        min-width="200"
        :show-overflow-tooltip="true"
      />

      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        min-width="150"
      >
      </el-table-column>

      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="160px"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="edit('edit', scope.row)"
            >编辑</el-button
          >
          <el-button
            size="mini"
            type="text"
            icon="el-icon-unlink"
            @click="unlink(scope.row.id)"
            >解除组关系</el-button
          >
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
      :type="editDialogData.type"
      :data="editDialogData.data"
      @save="search"
    ></EditDialog>
  </div>
</template>
<script>
import EditDialog from "./editDialog.vue";
import {
  productLocalGroupPage,
  productLocalGroupDelete
} from "@/api/productLib/index";
export default {
  name: "Table",
  components: { EditDialog },
  data() {
    return {
      paginationData: {
        current: 1,
        size: 10,
        total: 0
      },
      searchParams: {},
      tableLoading: false,
      tableData: [],
      statusOptions: [],
      editDialogData: {
        show: false,
        data: null,
        type: "add"
      }
    };
  },
  methods: {
    unlink(id) {
      this.$confirm("是否确认解除组关系?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          productLocalGroupDelete({ id }).then(() => {
            this.$message({
              type: "success",
              message: "解除成功!"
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
    search(params) {
      if (params) {
        this.paginationData.current  =1
        this.searchParams = params;
      }
      const { current, size } = this.paginationData;
      this.tableLoading = true;
      productLocalGroupPage({
        ...this.searchParams,
        current,
        size
      })
        .then(res => {
          console.log(res);
          this.tableData = res.data.records;
          this.paginationData.total = res.data.total * 1;
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },
    handleSelectionChange() {},
    edit(type = "edit", row) {
      this.editDialogData = {
        show: true,
        type,
        data: type === "edit" ? row : null
      };
    },
    paginationChange() {
      this.search();
    }
  }
};
</script>
<style lang="scss" scoped>
.actions {
  margin-bottom: 10px;
  text-align: left;
}
</style>
