<template>
  <div>
    <div class="action-bar">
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
        label="标签名称"
        align="center"
        prop="labelType"
        min-width="200"
        :show-overflow-tooltip="true"
      />
      <el-table-column
        label="标签内容"
        align="center"
        prop="labelType"
        min-width="200"
      >
        <template slot-scope="{ row }">
          <el-tag
            class="tag"
            v-for="item in row.labelName.split(',')"
            :key="item"
            >{{ item }}</el-tag
          >
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="gmtCreate"
        min-width="200"
      >
      </el-table-column>

      <el-table-column
        fixed="right"
        label="操作"
        align="center"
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
          <!-- <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="remove(scope.row.id)"
            >删除</el-button
          > -->
        </template>
      </el-table-column>
    </el-table>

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
  productLocalLabelrelationDelete,
  productLocalLabelTypeList
} from "@/api/productLib/index";
export default {
  name: "Table",
  components: { EditDialog },
  data() {
    return {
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
    search(params) {
      if (params) {
        this.searchParams = params;
      }

      this.tableLoading = true;
      productLocalLabelTypeList({
        ...this.searchParams
      })
        .then(res => {
          this.tableData = res.data || [];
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
    remove(id) {
      this.$confirm("此操作将永久删除该标签, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          productLocalLabelrelationDelete({ id }).then(() => {
            this.$message({
              type: "success",
              message: "删除成功!"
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
    }
  }
};
</script>
<style lang="scss" scoped>
.action-bar {
  margin-bottom: 10px;
  text-align: left;
}
.tag {
  margin: 4px;
}
</style>
