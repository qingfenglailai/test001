<template>
  <div class="app-container">
    <el-dialog ref="tagRef" title="选择标签" :visible.sync="visible" :before-close="handleClose" width="750px"
      @opened="openDialog">
      <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
        <el-form-item label="标签" prop="tagName">
          <el-input v-model="queryParams.tagName" placeholder="请输入标签" clearable size="small"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item style="margin-bottom:0;display:none;">
          <el-input></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        </el-form-item>
        <br/>
        <el-form-item v-if="List.length>0">
          <div v-loading="loading" style="margin-left:68px;max-height:300px;min-height:100px;overflow-y:auto;">
            <span v-for="(item, index) in List" :key="index" class="chk">
              <el-checkbox v-model="item.checked">
              </el-checkbox>
              <el-tag style="margin-left:5px;" class="cusTag" type="plain" size="mini" closable
                  :disable-transitions="false"
                  @click="handleClk(item)"
                  @close.stop="handleRemove(item,$event)">{{ item.tagName }}</el-tag>
            </span>
          </div>
        </el-form-item>
        <el-form-item v-else>
          <!-- <span style="color:red;">暂无可选标签</span> -->
        </el-form-item>
      </el-form>

      <div style="margin-top: 10px;margin-left:34px;">
        <el-row :gutter="10" class="mb8">
          <el-col :span="1.5">
            <el-input type="text" clearable size="small" maxlength="10" show-word-limit
              v-model="form.tagName"></el-input>
          </el-col>
          <el-col :span="1.5">
            <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="addTag">新增标签</el-button>
          </el-col>
        </el-row>
      </div>
      <div style="clear: both;"></div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="getSel">确 定</el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>

    </el-dialog>
  </div>
</template>

<script>
import { baseTagGetList, baseTagAdd, baseTagEdit,baseTagDel } from "@/api/cw/tag";

export default {
  name: "TagChoise",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    type: {
      type: Number,
      default: 0
    },

    sels: {
      type: Array,
      default: []
    }
  },
  components: {
  },
  data() {
    return {
      isShow: this.visible,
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
      // 表格数据
      List: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        tagName: ''
      },
      // 表单参数
      form: { tagName: '' }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    handleRemove(tag,event){
      console.log(tag)
      this.$confirm('是否确认删除标签为"' + tag.tagName + '"的数据项?', "警告", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(function () {
          return baseTagDel(tag.id);
        })
        .then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        });
    },
    handleClk(item){
      item.checked = !item.checked;
    },
    handleSelectionChange(val) {
      this.$emit('listenTagChoise', val)
      this.handleClose()


    },
    onSelectAll() {
      this.$refs.tb.clearSelection()
    },
    getSel() {
      var arr = [];
      this.List.forEach(el => {
        if (el.checked) {
          arr.push(el);
        }
      });
      if (arr.length == 0) {
        this.$notify.info('请选择标签')
        return false;
      }
      this.$emit('listenTagChoise', arr)
    },
    openDialog() {
      this.getList()
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      this.List = [];
      baseTagGetList(0, this.queryParams.tagName).then(response => {
        response.data.forEach(m => {
          m.checked = false;
          this.sels.forEach(n => {
            if (m.tagName == n.tagName) {
              m.checked = true;
            }
          })
        })
        this.List = response.data;
        this.loading = false;
      });
    },
    addTag() {
      if (this.form.tagName == '' || this.form.tagName == null) {
        this.$message.error('请输入标签')
        return false;
      }
      if(this.form.tagName.trim() == ''){
        this.$message.error('标签不能为空')
        return false;
      }
      this.form.tagName = this.form.tagName.trim()
      baseTagAdd(this.form).then(response => {
        this.getList()
      })
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      console.log(123)
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    // handleSelectionChange(selection) {
    //   this.ids = selection.map(item => item.noticeId)
    //   this.single = selection.length!=1
    //   this.multiple = !selection.length
    // },
    handleClose() {
      this.$emit('closeDialog')
    },
  }
};
</script>

<style scoped="scoped">
::v-deep .el-table tbody tr:hover>td {
  background-color: #eef3fd !important;
  /* color: #FFFFFF; */
  cursor: pointer;
}

.more_btn thead .el-table-column--selection .cell {
  display: none;
}

.el-table .warning-row {
  background: oldlace;
}

.el-table .success-row {
  background: #f0f9eb;
}

.chk {
  display: block;
  width: 200px;
  float: left;
}
.cusTag{
    background-color: white;
    border-color: white;
    color: black;
  }
  ::v-deep .cusTag .el-icon-close{
    color: black;
  }
  ::v-deep .cusTag .el-icon-close:hover{
    background-color: white;
  }
</style>