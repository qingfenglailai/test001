<template>
  <div class="app-container">
    <el-dialog ref="tagRef" title="选择渠道" :visible.sync="visible" :before-close="handleClose" width="70%"
      @opened="openDialog">
     <div>
      <el-select
          style="width: 230px"
          v-model="selCountryArr"
          placeholder="请选择国家"
          size="small"
          clearable
          multiple
          filterable
        >
          <el-option
            v-for="item in selCountryList"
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
     </div>
      <div style="clear: both;"></div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="getSel">试算</el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>

    </el-dialog>
  </div>
</template>

<script>

import {
  getshipTplV3Detail,
} from "@/api/freight/shippingv3.js";
export default {
  name: "SelShipMethodDialog",
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    currentId: {
      type: String,
      default: '0'
    },
    currentDetailId: {
      type: String,
      default: '0'
    }
  },
  components: {
  },
  data() {
    return {
      selCountryArr: [],
      selCountryList: [],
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
      countryList: [],
      weightList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 表单参数
      form: { tagName: '' },
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getSel() {
      if (this.selCountryArr.length == 0) {
        this.$notify.info('请选择国家')
        return false;
      }
      if (this.countryList.length == 0) {
        this.$notify.info('请选择国家')
        return false;
      }
      var arr = [];
      this.$emit('listenGetCountry', arr)
    },
    openDialog() {
      this.getList()
    },
    parseDict(dict, value, defaultVale) {
      for (let i = 0; i < dict.length; i++) {
        const el = dict[i];
        if (el.id == value) {
          return el.name;
        }
      }
      return defaultVale;
    },
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await getshipTplV3Detail(this.currentDetailId);
      this.loading = false;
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
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    handleClose() {
      this.$emit('closeDialog')
    },
  }
};
</script>

<style scoped="scoped">
</style>