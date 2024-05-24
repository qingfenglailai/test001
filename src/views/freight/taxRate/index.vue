<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
    >
      <el-form-item label="国家：" prop="countryCode">
        <!-- <el-input
          v-model="queryParams.countryCode"
          placeholder="请输入国家编码"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        /> -->

        <el-select
          style="width: 230px"
          v-model="queryParams.countryCode"
          placeholder="请选择国家"
          size="small"
          clearable
          filterable
          @change="handleQuery"
        >
          <el-option
            v-for="item in countryList"
            :key="item.countryCode"
            :label="item.countryCode"
            :value="item.countryCode"
          >
            <span style="float: right; color: #8492a6; font-size: 13px">{{
              item.countryNameCN
            }}</span>
            <span style="float: left">{{ item.countryCode }}</span>
          </el-option>
        </el-select>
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
          @click="addRate"
          >新增税率</el-button
        >
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button type="primary" plain size="mini" @click="initRate"
          >初始化汇率表</el-button
        >
      </el-col> -->
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="rateList" :row-class-name="rowActive">
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column
        label="国家(Code)"
        align="center"
        prop="countryCode"
        min-width="100"
      />
      <el-table-column
        label="国家(Cn)"
        align="center"
        prop="countryNameCn"
        min-width="200"
      />
      <el-table-column
        label="国家(En)"
        align="center"
        prop="countryNameEn"
        min-width="200"
      />
      <!-- <el-table-column
        label="地区（洲/省级）"
        align="center"
        prop="region"
        width="200"
        >/</el-table-column
      > -->
      <!-- <el-table-column label="税率" align="center" prop="tax" width="200">
        <template slot-scope="scope">
          <div v-if="!scope.row.edit">
            {{ scope.row.tax }}
          </div>
          <el-input
            v-else
            size="mini"
            :ref="`editInput_${scope.$index}`"
            style="height:28px;width:70px"
            v-model="scope.row.tax"
            @focus="getInputFocus($event)"
            @blur="handleInputBlur(scope)"
            @keyup.enter.native="handleInputBlur(scope)"
            @input="e => formatValue(e, scope.row, 'tax')"
          >
          </el-input>
        </template>
      </el-table-column> -->
      <el-table-column
        label="增值税税率(%)"
        align="center"
        prop="vat"
        width="150"
      />
      <el-table-column
        label="额外税率(%)"
        align="center"
        prop="extraTax"
        width="150"
      />
      <el-table-column
        label="最终税率(%)"
        align="center"
        prop="tax"
        width="160"
      />
      <!-- <el-table-column
        label="最后修改时间"
        align="center"
        prop="gmtModified"
        width="200"
      >
        <template slot-scope="scope">
          <span>{{
            parseTime(scope.row.gmtModified, "{y}-{m}-{d} {h}:{i}:{s}")
          }}</span>
        </template>
      </el-table-column> -->

      <!-- <el-table-column label="操作员" align="center" prop="people" width="100">
        123</el-table-column
      > -->
      <el-table-column
        label="备注"
        align="center"
        prop="remark"
        min-width="200"
      />
      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width"
        min-width="200"
      >
        <template slot-scope="scope">
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            @click="editRate(scope)"
            >修改税率</el-button
          >
          <el-popconfirm
            confirm-button-text="确定"
            cancel-button-text="取消"
            icon="el-icon-info"
            @confirm="deleteRate(scope)"
            title="此操作将删除该条数据，是否继续？"
          >
            <el-button
              class="deleteBtn"
              size="mini"
              type="text"
              slot="reference"
              >删除</el-button
            >
          </el-popconfirm>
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

    <el-dialog
      :title="title"
      :visible.sync="open"
      width="420px"
      append-to-body
      @close="handleClose"
      :close-on-click-modal="false"
    >
      <!-- :before-close="handleClose" -->
      <el-form
        :rules="addRules"
        :model="formDate"
        ref="form"
        label-width="100px"
      >
        <el-form-item label="国家:" prop="countryCode">
          <el-select
            style="width: 230px"
            v-model="formDate.countryCode"
            placeholder="请选择国家"
            clearable
            filterable
            :disabled="formDate.id ? true : false"
          >
            <el-option
              v-for="item in countryList"
              :key="item.countryCode"
              :label="item.countryCode"
              :value="item.countryCode"
            >
              <span style="float: right; color: #8492a6; font-size: 13px">{{
                item.countryNameCN
              }}</span>
              <span style="float: left">{{ item.countryCode }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <!-- <el-form-item label="地区:" prop="region">
          <div class="itemValue balance">
            <el-select
              style="width:230px"
              v-model="formDate.region"
              placeholder="请选择地区"
              clearable
            >
              <el-option label="/" value="/"></el-option>
            </el-select>
          </div>
        </el-form-item> -->
        <el-form-item label="增值税税率:" prop="vat">
          <div class="itemValue">
            <el-input
              placeholder="增值税税率"
              style="width: 230px"
              v-model="formDate.vat"
              @input="(e) => formatValue(e, formDate, 'vat')"
            />
          </div>
        </el-form-item>
        <el-form-item label="额外税率:" prop="extraTax">
          <div class="itemValue">
            <el-input
              placeholder="额外税率"
              style="width: 230px"
              v-model="formDate.extraTax"
              @input="(e) => formatValue(e, formDate, 'extraTax')"
            />
          </div>
        </el-form-item>
        <el-form-item label="最终税率:" prop="tax">
          <div class="itemValue">
            <el-input
              placeholder="最终税率"
              style="width: 230px"
              v-model="formDate.tax"
              disabled
              @input="(e) => formatValue(e, formDate, 'tax')"
            />
          </div>
        </el-form-item>
        <el-form-item label="备注:" prop="remark">
          <div class="itemValue">
            <el-input
              v-model="formDate.remark"
              style="width: 230px"
              type="textarea"
              placeholder="请输入内容"
            />
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  taxRateGetList,
  taxRateAdd,
  taxRateEdit,
  taxRateDelete
} from "@/api/freight/taxRate.js";
import { listCountry } from "@/api/product/country";

export default {
  name: "saleOrder",
  components: {},
  data() {
    return {
      title: "",
      // 遮罩层
      loading: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      addRules: {
        countryCode: [
          { required: true, message: "国家不能为空", trigger: "blur" }
        ],
        // region: [{ required: true, message: "地区不能为空", trigger: "blur" }],
        tax: [{ required: true, message: "最终税率不能为空", trigger: "blur" }],
        vat: [
          { required: true, message: "增值税税率不能为空", trigger: "blur" }
        ],
        extraTax: [
          { required: true, message: "额外税率不能为空", trigger: "blur" }
        ]
      },
      // 表格数据
      rateList: [],
      // 查询参数
      queryParams: {
        current: 1,
        size: 10
      },
      formDate: {
        country: "",
        // region: "",
        tax: "",
        remark: "",
        vat: "",
        extraTax: ""
      },
      countryList: [],
      // 表单参数
      form: {},
      isShow: false,
      open: false,
      editInput: ""
    };
  },

  watch: {
    formDate: {
      immediate: false,
      deep: true,
      handler() {
        const num =
          (this.formDate.vat * 10000 + this.formDate.extraTax * 10000) / 10000;
        console.log(num);
        this.formDate.tax = num || 0;
      }
    }
  },
  created() {
    this.getCountry();
    this.getList();
  },
  methods: {
    getInputFocus(event) {
      event.currentTarget.select();
    },
    formatValue(value, row, item) {
      let val = (value && value.split("")) || [];
      let sNum = val.toString(); //先转换成字符串类型
      if (sNum.indexOf(".") === 0) {
        //第一位就是 .
        sNum = "0" + sNum;
      }
      sNum = sNum.replace(/[^\d.]/g, ""); //清除“数字”和“.”以外的字符
      sNum = sNum.replace(/\.{2,}/g, "."); //只保留第一个. 清除多余的
      sNum = sNum.replace(".", "$#$").replace(/\./g, "").replace("$#$", ".");
      sNum = sNum.replace(/^(-)*(\d+)\.(\d\d).*$/, "$1$2.$3"); //只能输入两个小数
      //以上已经过滤，此处控制的是如果没有小数点，首位不能为类似于 01、02的金额
      if (sNum.indexOf(".") < 0 && sNum !== "") {
        sNum = parseFloat(sNum);
      }
      this.$set(row, item, sNum);
    },
    // 获取国家
    async getCountry() {
      const resp = await listCountry();
      this.countryList = resp.data;
    },
    // 新增
    async submitForm() {
      try {
        await this.$refs.queryForm.validate();
        const { id, countryCode, remark, tax, vat, extraTax } = this.formDate;
        if (!id) {
          const obj = {
            countryCode,
            remark,
            tax,
            vat,
            extraTax
          };
          await taxRateAdd(obj);
          this.$message.success("添加成功");
        } else {
          const obj = { tax, id, remark, countryCode, vat, extraTax };
          await taxRateEdit(obj);
          this.$message.success("编辑成功");
        }

        this.getList();
        this.handleClose();
      } catch (error) {
        console.log(error);
      }
    },
    // 捕获关闭弹窗
    handleClose() {
      this.open = false;
      this.$nextTick(() => {
        this.reset();
        this.$refs.queryForm.clearValidate();
      });
    },
    // 删除汇率
    async deleteRate({ row }) {
      try {
        await taxRateDelete({ id: row.id });
        this.$message.success("删除成功");
        this.getList();
      } catch (error) {
        console.log(error);
      }
    },
    // 点击编辑
    // async handleInputBlur(scope) {
    //   const index = scope.$index;
    //   if (this.editInput === scope.row.tax || scope.row.tax === "") {
    //     this.$set(scope.row, "tax", this.editInput);
    //     this.rateList[index].edit = false;
    //     return;
    //   } else {
    //     const { tax, id, remark, countryCode } = scope.row;
    //     await taxRateEdit({
    //       tax,
    //       id,
    //       remark,
    //       countryCode
    //     });
    //     this.$message.success("编辑成功");
    //     this.getList();
    //     this.rateList[index].edit = false;
    //   }
    // },
    // 获取焦点
    // editRate(scope) {
    //   this.editInput = scope.row.tax;
    //   const index = scope.$index;
    //   const ipt = "editInput_" + index;
    //   this.rateList[index].edit = true;
    //   this.$nextTick(() => {
    //     this.$refs[ipt].focus();
    //   });
    // },
    // 编辑弹窗
    editRate(scope) {
      const { tax, id, remark, countryCode, vat, extraTax } = scope.row;
      this.reset();
      this.title = "修改税率";
      this.formDate = { tax, id, remark, countryCode, vat, extraTax };
      this.open = true;
    },

    // todo 初始化汇率表
    initRate() {},
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await taxRateGetList(this.queryParams);
      this.rateList = data.records.map((item) => {
        item.edit = false;
        return item;
      });
      this.total = parseInt(data.total);
      this.loading = false;
    },
    // 新增按钮
    addRate() {
      this.reset();
      this.title = "添加税率";
      this.formDate.id = "";
      this.open = true;
    },
    // 表单重置
    reset() {
      this.formDate = {
        country: "",
        // region: "/",
        tax: "",
        remark: ""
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

    rowActive({ row }) {
      if (!row.active) {
        return "warning-row";
      }
      return "";
    }
  }
};
</script>
<style lang="scss" scoped>
.btn {
  margin: 0 10px;
}
.deleteBtn {
  margin-left: 10px;
}
</style>
