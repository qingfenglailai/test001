<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      size="small"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
    >
      <el-form-item label="标签名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入标签名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          >新增</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDeleteAll"
          v-hasPermi="['shop:tag:remove']"
          >删除</el-button
        >
      </el-col>
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="tagList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="标签名称" align="center" prop="tagName" />
      <el-table-column label="创建时间" align="center" prop="gmtCreate" />
      <el-table-column label="修改时间" align="center" prop="gmtModified" />
      <el-table-column label="在商场首页显示" align="center" prop="payStatus">
        <template slot-scope="scope">
          <el-tag :type="scope.row.isShow ? 'success' : 'warning'">{{
            scope.row.isShow ? "显示" : "隐藏"
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            >修改</el-button
          >
          <!-- <el-button
            v-if="!scope.row.isShow"
            size="mini"
            type="text"
            @click="handleShowTrue(scope.row)"
            >显示</el-button
          >
          <el-button
            v-else
            size="mini"
            type="text"
            @click="handleShowFalse(scope.row)"
            >隐藏</el-button
          > -->

          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改旅游产品tag对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="标签名称" prop="tagName">
          <el-input v-model="form.tagName" placeholder="请输入标签名称" />
        </el-form-item>
        <el-form-item label="在商城首页显示" prop="delFlag">
          <el-checkbox v-model="form.isShow" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  listTag,
  delTag,
  addTag,
  updateTag,
  delTagAll
} from "@/api/product/tag.js";

export default {
  name: "Tag",
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 旅游产品tag表格数据
      tagList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        name: null
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        tagName: [
          { required: true, message: "标签名称不能为空", trigger: "blur" }
        ]
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询旅游产品tag列表 */
    getList() {
      this.loading = true;
      listTag(this.queryParams).then(response => {
        const { data } = response;
        this.tagList = data.records;
        this.total = parseInt(data.total);
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        tagName: null,
        isShow: null,
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => {
        return {
          id: item.id,
          tagName: item.tagName
        };
      });
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加商品tag";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      // const id = row.id || this.ids;
      const { id, tagName, isShow } = row;
      this.form.id = id;
      this.form.tagName = tagName;
      this.form.isShow = isShow;
      this.open = true;
      this.title = "修改商品tag";
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateTag(this.form).then(response => {
              console.log(this.form);

              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addTag(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    handleShowTrue(row) {
      const name = row.tagName;
      this.$modal
        .confirm('是否确认显示tag编号为"' + name + '"的数据项？')
        .then(function () {
          return updateTag({
            id: row.id,
            isShow: true
          });
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess("显示成功");
        })
        .catch(() => {});
    },
    handleShowFalse(row) {
      const name = row.tagName;
      this.$modal
        .confirm('是否确认隐藏tag编号为"' + name + '"的数据项？')
        .then(function () {
          return updateTag({
            id: row.id,
            isShow: false
          });
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess("隐藏成功");
        })
        .catch(() => {});
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      // const ids = row.id;
      const ids = row.id || this.ids;

      const name = row.tagName || "";
      console.log(ids);

      this.$modal
        .confirm('是否确认删除tag编号为"' + name + '"的数据项？')
        .then(function () {
          return delTag({
            id: ids
          });
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess("删除成功");
        })
        .catch(() => {});
    },
    handleDeleteAll() {
      // const ids = row.id;
      let showname = "",
        arr = [];

      this.ids.forEach(item => {
        showname += `"${item.tagName}",`;
        arr.push(item.id);
      });
      console.log(arr);

      this.$modal
        .confirm('是否确认删除tag编号为"' + showname + '"的数据项？')
        .then(function () {
          return delTagAll({
            idList: arr
          });
        })
        .then(() => {
          this.getList();
          this.$modal.msgSuccess("删除成功");
        })
        .catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download(
        "shop/tag/export",
        {
          ...this.queryParams
        },
        `tag_${new Date().getTime()}.xlsx`
      );
    }
  }
};
</script>
