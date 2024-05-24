<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="合作伙伴" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入合作伙伴名称"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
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
          v-hasPermi="['system:tpl:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:tpl:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-setting"
          size="mini"
          @click="handleCfg"
        >配置</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="tplList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="合作商名称" align="center" prop="name" />
      <el-table-column label="图片" align="image" prop="image">
        <template slot-scope="scope">
          <el-image :src="scope.row.image" :style="`width:120px;height:120px;`"></el-image>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="gmtCreate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:tpl:edit']"
          >修改</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改运费合作伙伴对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="80%" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="合作伙伴" prop="name">
          <el-input v-model="form.name" placeholder="请输入合作伙伴名称" />
        </el-form-item>
        <el-form-item label="图片" prop="image">
          <el-upload
                :name="'myFileName'"
                :action="upload.postImgUrl"
                :headers="upload.headers"
                list-type="picture-card"
                :show-file-list="false"
                :on-success="imgMainSuccess">
                <img v-if="dialogVisible" :src="form.image" class="avatar" width="160" height="160">
                <i v-else class="el-icon-plus avatar-uploader-icon"></i>
              </el-upload>
        </el-form-item>
        <el-form-item label="合作伙伴" prop="remark">
          <editor v-model="form.remark" :min-height="192" :height="350"/>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <!-- cfg -->
    <el-dialog :title="titleCfg" :visible.sync="openCfg" width="40%" append-to-body>
      <el-form ref="formCfg" :model="formCfg" :rules="rulesCfg" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="左侧展位" prop="left">
              <el-select v-model="formCfg.left" filterable placeholder="请选择">
                <el-option
                  v-for="item in options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-switch
            v-model="formCfg.leftShow"
              active-text="显示"
              inactive-text="隐藏">
            </el-switch>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="右侧展位" prop="right">
              <el-select v-model="formCfg.right" filterable placeholder="请选择">
                <el-option
                  v-for="item in options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-switch
            v-model="formCfg.rightShow"
              active-text="显示"
              inactive-text="隐藏">
            </el-switch>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitCfgForm">确 定</el-button>
        <el-button @click="cancelCfg">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listAd, getAd, addAd, updateAd, getAdActive, activeInfo } from "@/api/product/ad";
import { getToken } from "@/utils/auth";
import Editor from '@/components/Editor';
export default {
  name: "Ad",
  components: {
    Editor
  },
  data() {
    return {
      options: [],
      upload: {
        headers: {
          Token: getToken(),
        },
        postImgUrl: process.env.VUE_APP_BASE_API + '/system/images/saveImg'
      },
      dialogVisible: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      //国家列表
      countryList:[],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 运费合作伙伴表格数据
      tplList: [],
      list: [],
      // 弹出层标题
      title: "",
      titleCfg: "",
      // 是否显示弹出层
      open: false,
      openCfg: false,
      // 查询参数
      queryParams: {
        current: 1,
        pageSize: 10,
        name: null,
        isDelete: null,
        gmtCreate: null,
        gmtModified: null
      },

      listTitle: {},
      // 表单参数
      form: {
        tplType: 0,
      },
      // 表单校验
      rules: {
        name: [
          { required: true, message: "合作伙伴名称不能为空", trigger: "blur" }
        ],
      },
      rulesCfg: {
        left: [
          { required: true, message: "不能为空", trigger: "blur" }
        ],
        right: [
          { required: true, message: "不能为空", trigger: "blur" }
        ],
      },
      submitMsg: '',
      formCfg: {
        left: '',
        right: '',
        leftShow: true,
        rightShow: true
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    imgMainSuccess(response, file){
      this.form.image = response.data[0];
      this.dialogVisible = true;
    },
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex;
    },
    /** 查询运费合作伙伴列表 */
    getList() {
      this.loading = true;
      listAd(this.queryParams).then(response => {
        this.tplList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    getAll() {
      var q = {size: 1000}
      listAd(q).then(response => {
        var qq = response.data.records;
        var t = [];
        qq.forEach(el => {
          t.push({label: el.name, value: el.id})
        });
        this.options = t;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    cancelCfg() {
      this.openCfg = false;
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        name: '',
        image: ''
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    changeTpl(val){
      console.log(val);
      if (val == 0) {
        this.listTitle = this.weight;
      }else{
        this.listTitle = this.size;
      }
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1;
      this.multiple = !selection.length
    },
    getCfg(){
      getAdActive().then(resp=>{
        if (resp.data.length>0) {
          for (let i = 0; i < resp.data.length; i++) {
            const el = resp.data[i];
            if (el.position == 0) {
              this.formCfg.leftId = el.id
              this.formCfg.left = el.adId
              this.formCfg.leftShow = el.isShow
            }
            if (el.position == 1) {
              this.formCfg.rightId = el.id
              this.formCfg.right = el.adId
              this.formCfg.rightShow = el.isShow
            }
          }
        }
      })
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加合作伙伴";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getAd(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改合作伙伴";
      });
    },
    handleCfg(){
      this.getAll();
      this.getCfg();
      this.openCfg = true;
      this.titleCfg = "配置";
    },
    submitCfgForm(){
      this.$refs["formCfg"].validate(valid => {
        if (valid) {
          var data = [];
          data.push({id:this.formCfg.leftId, isShow: this.formCfg.leftShow, adId: this.formCfg.left,position:0});
          data.push({id:this.formCfg.rightId, isShow: this.formCfg.rightShow, adId: this.formCfg.right,position:1});
          activeInfo(data).then(resp=>{
            this.msgSuccess("修改成功");
            this.openCfg = false;
          })
        }
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.submitMsg = '';
      this.$refs["form"].validate(valid => {
        if (valid) {
          console.log(this.form)
          if(this.form.image == ''){
            this.msgError('图片不能为空')
            return;
          }
          if (this.form.id != null) {
            updateAd(this.form).then(response => {
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addAd(this.form).then(response => {
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm('是否确认删除运费合作伙伴编号为"' + ids + '"的数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return delTpl(ids);
        }).then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        })
    },
    /** 导出按钮操作 */
    handleExport() {
      const queryParams = this.queryParams;
      this.$confirm('是否确认导出所有运费合作伙伴数据项?', "警告", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(function() {
          return exportTpl(queryParams);
        }).then(response => {
          this.download(response.msg);
        })
    }
  }
};
</script>
