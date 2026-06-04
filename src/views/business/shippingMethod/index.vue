<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
      @submit.native.prevent
    >
      <el-form-item label="关键字" prop="key">
        <el-input
          v-model="queryParams.key"
          placeholder="请输入代码/名称"
          clearable
          size="small"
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
      <el-col :span="2">
        <el-button
          type="text"
          icon="el-icon-refresh"
          size="mini"
          @click="handleSync"
          >更新服务商基础信息</el-button
        >
      </el-col>
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>
    <el-table
      v-loading="loading"
      :data="noticeList"
      :row-class-name="rowActive"
    >
      <el-table-column
        label="序号"
        fixed="left"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column label="服务商名称" align="center" prop="spName" />
      <el-table-column label="服务商代码" align="center" prop="spCode" />
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="100"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-search"
            @click="detail(scope.row)"
            >详情</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
    <!-- 详情弹窗 -->
    <el-dialog :title="title" :visible.sync="open" append-to-body width="65%">
      <el-form
        :model="dialogParams"
        ref="dialogFormRef"
        :inline="true"
        label-width="68px"
      >
        <el-form-item label="渠道代码" prop="">
          <el-input
            v-model="dialogParams.spCode"
            placeholder="请输入渠道代码"
            clearable
            size="small"
            @keyup.enter.native="searchShipCode"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="mini" @click="searchShipCode"
            >搜索</el-button
          >
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="mini" @click="mulSetLevel"
            >批量设置等级</el-button
          >
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="mini" @click="mulSetCoef"
            >批量设置抛比系数</el-button
          >
        </el-form-item>
      </el-form>
      <el-table
        v-loading="loadingDe"
        :data="secondList"
        :row-class-name="rowActive"
        @selection-change="handleSelectionChange"
        max-height="500"
      >
        <el-table-column type="selection" width="55"> </el-table-column>
        <el-table-column
          label="序号"
          type="index"
          align="center"
          show-overflow-tooltip
        />
        <!-- <el-table-column label="运输方式英文名" align="center" prop="smName" width="200"/> -->
        <!-- <el-table-column label="运输方式中文名" align="center" prop="smNameCn" width="200"/> -->
        <el-table-column
          label="渠道代码"
          align="center"
          prop="scCode"
          width="180"
        />
        <!-- <el-table-column label="AP服务代码" align="center" prop="asCode" width="100"/> -->
        <!-- <el-table-column label="承运商英文名" align="center" prop="smCarrierName" width="100"/> -->
        <!-- <el-table-column label="承运商中文名" align="center" prop="smCarrierNameCn" width="100"/> -->
        <el-table-column label="轨迹地址" align="center" prop="url" />
        <el-table-column label="抛比系数" align="center" min-width="100" show-overflow-tooltip>
          <template slot="header" slot-scope="scope">
            <span>抛比系数</span>
            <el-tooltip placement="top">
              <div slot="content">
                格式要求为：DEFAULT:8000;GB:6000;AU:5000，<br/>
                其中DEFAULT为默认值，未设置国家的都按照该值，<br/>
                无抛重系数的可不设置
              </div>
              <i
              class="el-icon-question"
              style="cursor: pointer;color: #909399;margin-left: 5px;"
              ></i>
            </el-tooltip>
          </template>
          <template slot-scope="scope">
            <editableCell
            :inputValue="scope.row.volumeRateCoef"
            :isClear ="true"
            @hdBlur="handleChBlur($event, scope.row)"
            @addDefault="defaultHandle(scope.row)"
          ></editableCell>
          </template>
        </el-table-column>
        <el-table-column label="设置渠道等级" align="center" width="150" prop="scCode">
          <template slot-scope="scope">
            <el-select
              size="mini"
              v-model="scope.row.shippingLevel"
              @change="selectOne(scope.row)"
              clearable
            >
              <el-option
                v-for="(item, index) in shippingLevelOptions"
                :key="index"
                :label="item.dictLabel"
                :value="item.dictValue"
              >
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column
          label="标发方式"
          align="center"
          width="150"
        >
          <template slot="header" slot-scope="scope">
            <span>标发方式</span>
            <el-tooltip placement="top">
              <div slot="content">
                仅限订单组设置，该渠道勾选后聚水潭所有客户发该<br />渠道的订单都会按照指定方式标发，未设置的会按照商户<br />管理里面的配置标发
              </div>
              <i
                class="el-icon-question"
                style="cursor: pointer; color: #909399; margin-left: 5px"
              ></i>
            </el-tooltip>
          </template>
          <template slot-scope="scope">
            <!-- <el-checkbox
              v-model="scope.row.headFulfillFlag"
              @change="checkHandle(scope.row)"
              >头程标发</el-checkbox
            > -->
            <el-select
              size="mini"
              v-model="scope.row.fulfillWay"
              @change="selectOneWay(scope.row)"
              clearable
            >
              <el-option
                v-for="(item, index) in fulfillWayOptions"
                :key="index"
                :label="item.dictLabel"
                :value="item.dictValue"
              >
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column
          fixed="right"
          label="操作"
          align="center"
          width="100"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click="edit(scope.row)"
              >编辑</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
    <!-- 详情弹窗里面的编辑弹窗 -->
    <el-dialog :title="titleForm" :visible.sync="openForm" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="渠道代码" label-width="200">
              <span>{{ form.scCode }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="自定义轨迹地址" label-width="200">
              <!-- <span>{{form.url}}</span> -->
              <el-input
                v-model="form.url"
                @input="onInput($event)"
                clearable
                maxlength="150"
                placeholder="地址必需包括“http://”,并且不可以添加“?”、“%”等特殊字符  例如：http://www.17track.net/"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="报价别称" label-width="200">
              <div class="quote-alias-field">
                <el-input
                  v-model="form.quoteAlias"
                  class="quote-alias-dialog-input"
                  clearable
                  maxlength="150"
                  placeholder="请输入报价别称，最多150字"
                />
                <div class="quote-alias-count">
                  {{ (form.quoteAlias || "").length }}/150
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 详情弹窗里面的批量设置等级弹窗 -->
    <el-dialog
      title="批量设置渠道等级"
      :visible.sync="openlevel"
      width="500px"
      append-to-body
    >
      <el-form ref="levelFormRef" :model="levelForm" label-width="80px">
        <el-form-item label="渠道等级" prop="">
          <el-select clearable v-model="levelForm.shippingLevel">
            <el-option
              v-for="(item, index) in shippingLevelOptions"
              :key="index"
              :label="item.dictLabel"
              :value="item.dictValue"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="cancel1">取 消</el-button>
        <el-button size="small" type="primary" @click="submitForm1"
          >确 定</el-button
        >
      </div>
    </el-dialog>
    <!--详情弹窗里面的批量设置抛比系数  -->
    <el-dialog
      title="批量设置抛比系数"
      :visible.sync="openCoef"
      width="500px"
      append-to-body
    >
      <el-form ref="CoefFormRef" :model="coefForm" >
        <el-form-item>
          <el-input size="mini" clearable v-model="coefForm.volumeRateCoef"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="cancel2">取 消</el-button>
        <el-button size="small" type="primary" @click="submitForm2"
          >确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  listShippingMethod,
  detailShippingMethod,
  updateShippingMethod,
  syncShippingMethod,
  updateShippingLevel,
  setFulfillWayApi,
  updateVolumeRateCoef
} from "@/api/business/shippingMethod";
import editableCell from "@/components/PageComponents/editableCell.vue";
import { Checkbox } from "element-ui";

export default {
  name: "ShippingMethod",
  components: {
    editableCell
  },
  data() {
    return {
      loadingDe: false, // 详情弹窗加载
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
      noticeList: [],
      secondList: [],
      // 弹出层标题
      title: "",
      titleForm: "",
      // 是否显示弹出层
      open: false,
      openForm: false,
      openlevel: false,
      openCoef: false,
      // 查询参数
      queryParams: {
        current: 1,
        size: 10,
        key: undefined
      },
      // 表单参数（须预先声明字段，否则 Vue2 对后续动态添加的属性不是响应式）
      form: {
        id: null,
        spCode: "",
        scCode: "",
        url: "",
        quoteAlias: ""
      },
      rules: {
        url: [
          { required: true, message: "自定义轨迹地址不能为空", trigger: "blur" }
        ]
      },
      shippingLevelOptions: [], // 渠道等级
      fulfillWayOptions: [], // 标发方式
      dialogParams: {
        shipMethod: "", // 运输方式
        spCode: "" // 渠道代码
      },
      levelForm: {
        shippingLevel: ""
      },
      coefForm:{
        volumeRateCoef: 'DEFAULT:'
      },
      mulselectionIds: ""
    };
  },
  created() {
    this.getList();
    this.getDictData();
  },
  methods: {
    onInput(e) {
      this.$forceUpdate();
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      listShippingMethod(this.queryParams).then(response => {
        this.noticeList = response.data;
        // this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    handleSync() {
      this.$confirm("确认同步服务商基础信息吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        syncShippingMethod().then(() => {
          this.$message({
            type: "success",
            message: "同步操作执行中!"
          });
          this.getList();
        });
      });
    },
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          updateShippingMethod({
            id: this.form.id,
            url: this.form.url,
            quoteAlias: (this.form.quoteAlias || "").slice(0, 150)
          }).then(response => {
            this.msgSuccess("修改成功");
            this.openForm = false;
            this.loadingDe = true;
            detailShippingMethod({
              key: this.dialogParams.shipMethod,
              spCode: this.dialogParams.spCode
            }).then(dt => {
              this.secondList = dt.data;
              this.loadingDe = false;
            });
          });
        }
      });
    },
    // 取消按钮
    cancel() {
      this.openForm = false;
      this.reset();
    },
    // 表单重置
    reset() {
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
    detail(row) {
      this.dialogParams.spCode = "";
      this.open = true;
      this.title = `运输方式-${row.spName}`;
      this.secondList = [];
      this.loadingDe = true;
      this.dialogParams.spCode = this.queryParams.key;
      detailShippingMethod({
        key: row.spName,
        spCode: this.dialogParams.spCode
      }).then(dt => {
        this.loadingDe = false;
        this.secondList = dt.data;
        this.dialogParams.shipMethod = row.spName;
      });
    },
    edit(row) {
      this.openForm = true;
      this.titleForm = row.spName;
      this.form.id = row.id;
      this.form.spCode = row.spCode;
      this.form.scCode = row.scCode;
      this.form.url = row.url;
      this.form.quoteAlias = row.quoteAlias != null ? row.quoteAlias : "";
    },
    rowActive({ row, rowIndex }) {
      if (!row.active) {
        return "warning-row";
      }
      return "";
    },
    // 获取字典数据
    getDictData() {
      this.getDicts("shipping-level-type").then(res => {
        this.shippingLevelOptions = res.data;
      });
      this.getDicts("fullfill_way").then(res => {
        this.fulfillWayOptions = res.data;
      });
    },
    // 渠道等级设置
    selectOne(row) {
      updateShippingLevel({
        ids: [row.id],
        shippingLevel: row.shippingLevel
      }).then(res => {
        this.$message.success("设置等级成功");
      });
    },
    // 查询渠道代码
    searchShipCode() {
      this.loadingDe = true;
      detailShippingMethod({
        key: this.dialogParams.shipMethod,
        spCode: this.dialogParams.spCode
      }).then(res => {
        this.loadingDe = false;
        this.secondList = res.data;
      });
    },
    // 验证勾选
    isValidField(val){
      if(Array.isArray(val)){
        return val.length > 0
      }
      return val !== null && val !== undefined && val !== '';
    },
    // 批量設置等級
    mulSetLevel() {
      if (!this.isValidField(this.mulselectionIds)) {
        return this.$message({
          type: "warning",
          message: "请选择渠道"
        });
      }
      this.openlevel = true;
    },
    // 获取多选
    handleSelectionChange(selection) {
      this.mulselectionIds = selection.map(item => item.id);
    },
    cancel1() {
      this.openlevel = false;
      this.levelForm.shippingLevel = "";
    },
    submitForm1() {
      updateShippingLevel({
        ids: this.mulselectionIds,
        shippingLevel: this.levelForm.shippingLevel
      }).then(res => {
        this.$message.success("批量设置等级成功");
        this.openlevel = false;
        this.loadingDe = true;
        detailShippingMethod({
            key: this.dialogParams.shipMethod,
            spCode: this.dialogParams.spCode
          }).then(dt => {
          this.secondList = dt.data;
          this.loadingDe = false;
        });
      });
    },
    // 头程标发
    // checkHandle(row) {
    //   updateHeadSendFlag({
    //     id: row.id,
    //     headFulfillFlag: row.headFulfillFlag
    //   }).then(res => {
    //     this.$message.success("设置标发方式成功");
    //   });
    // },

    // 头程标发
    selectOneWay(row) {
      setFulfillWayApi({
        id: row.id,
        fulfillWay: row.fulfillWay ==  '' ? 0 : row.fulfillWay,
      }).then(res => {
        this.$message.success("设置标发方式成功");
      });
    },


    // 抛比系数设置
    handleChBlur(info, rowItem) {
      if(rowItem.volumeRateCoef ===  "DEFAULT:" || info ===  "DEFAULT:"){
         rowItem.volumeRateCoef = ''
      }
      if(info !==  "DEFAULT:"){
        rowItem.volumeRateCoef = info
      }
      // 用户输入中文冒号和分号转化英文冒号和分号，小写转大写
      const formattedInfo = info ? info.replace(/：/g, ':').replace(/；/g, ';').toUpperCase() : info;
      let params = {
        ids: [rowItem.id],
        volumeRateCoef: formattedInfo
      };
      if(params.volumeRateCoef === "DEFAULT:"){
        params.volumeRateCoef = ""
        return
      }
      updateVolumeRateCoef(params)
        .then(res => {
          this.$message.success("设置抛比系数成功");
        })
    },
    // 设置默认值
    defaultHandle(row){
      row.volumeRateCoef === "" ?  row.volumeRateCoef ='DEFAULT:': row.volumeRateCoef = row.volumeRateCoef
    },
    // 批量设置抛比系数
    mulSetCoef(){
      this.coefForm.volumeRateCoef = "DEFAULT:"
      if (!this.isValidField(this.mulselectionIds)) {
        return this.$message({
          type: "warning",
          message: "请选择渠道"
        });
      }
      this.openCoef = true;
    },
    cancel2() {
      this.openCoef = false;
      this.coefForm.volumeRateCoef = "DEFAULT:";
    },
    submitForm2() {
      if(this.coefForm.volumeRateCoef === "DEFAULT:"){
        return this.$message.warning("请输入抛比系数")
      }
        const formattedInfo = this.coefForm.volumeRateCoef.replace(/：/g, ':').replace(/；/g, ';').toUpperCase();
        let params = {
          ids: this.mulselectionIds,
          volumeRateCoef: formattedInfo
        }
        updateVolumeRateCoef(params).then(res => {
          this.$message.success("设置抛比系数成功");
          this.openCoef = false;
          this.loadingDe = true;
          detailShippingMethod({
            key: this.dialogParams.shipMethod,
            spCode: this.dialogParams.spCode
          }).then(dt => {
            this.secondList = dt.data;
            this.loadingDe = false;
          });
        })
    },
  }
};
</script>

<style lang="scss">
.quote-alias-field {
  width: 100%;
}
.quote-alias-dialog-input.el-input {
  width: 100%;
  .el-input__inner {
    padding-right: 30px;
  }
}
.quote-alias-count {
  margin-top: 4px;
  text-align: right;
  font-size: 12px;
  line-height: 1;
  color: #909399;
}
</style>
