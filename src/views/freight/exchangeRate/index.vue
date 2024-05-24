<template>
  <div class="app-container">
    <el-table v-loading="loading" :data="rateList">
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column
        label="货币种类"
        align="center"
        prop="currencyName"
        min-width="200"
      />
      <el-table-column
        label="货币种类（code）"
        align="center"
        prop="currencyCode"
        width="200"
      />
      <el-table-column
        label="基础汇率(币种 : CNY)"
        align="center"
        prop="exchangeRate"
        width="200"
      >
        <template slot-scope="scope">
          <div v-if="!scope.row.edit">
            {{ scope.row.exchangeRate }}
          </div>
          <el-input
            v-else
            size="mini"
            :ref="`editInput_${scope.$index}`"
            style="height:28px;width:80px"
            v-model="scope.row.exchangeRate"
            @blur="handleInputBlur(scope)"
            @keyup.enter.native="handleInputBlur(scope)"
          >
          </el-input>
        </template>
      </el-table-column>
      <el-table-column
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
      </el-table-column>

      <el-table-column
        label="操作"
        align="center"
        class-name="small-padding fixed-width"
        min-width="400"
      >
        <template slot-scope="scope">
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            @click="editRate(scope)"
            >修改汇率</el-button
          >
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import {
  exchangeRateList,
  exchangeRateEdit
} from "@/api/freight/exchangeRate.js";
export default {
  name: "saleOrder",
  components: {},
  data() {
    return {
      // 遮罩层
      loading: true,
      // 总条数
      total: 0,
      addRules: {
        country: [{ required: true, message: "国家不能为空", trigger: "blur" }],
        region: [{ required: true, message: "地区不能为空", trigger: "blur" }],
        rate: [{ required: true, message: "基础汇率不能为空", trigger: "blur" }]
      },
      // 表格数据
      rateList: [],
      formDate: {
        country: "",
        region: "",
        rate: ""
      },
      // 表单参数
      form: {},
      isShow: false,
      open: false,
      lastRate: ""
    };
  },
  created() {
    this.getList();
  },
  methods: {
    async handleInputBlur(scope) {
      const index = scope.$index;
      console.log(scope.row);
      const { exchangeRate, id } = scope.row;

      if (this.lastRate !== exchangeRate) {
        const data = await exchangeRateEdit({
          exchangeRate,
          id
        });
        console.log(data);
      this.getList();
      }
      this.rateList[index].edit = false;
    },
    editRate(scope) {
      const index = scope.$index;
      this.lastRate = scope.row.exchangeRate;
      const ipt = "editInput_" + index;
      this.rateList[index].edit = true;
      this.$nextTick(() => {
        this.$refs[ipt].focus();
      });
    },
    initRate() {},
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await exchangeRateList();
      this.rateList = data.map(item => {
        item.edit = false;
        return item;
      });
      this.loading = false;
    }
  }
};
</script>
<style lang="scss" scoped>
.btn {
  margin: 0 10px;
}
</style>
