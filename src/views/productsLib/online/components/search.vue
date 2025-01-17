<template>
  <div>
    <el-form :model="searchParams" ref="queryForm" :inline="true">
      <el-form-item label="客户">
        <el-select
          size="small"
          v-model="searchParams.merchantId"
          filterable
          multiple
          reserve-keyword
          clearable
          collapse-tags
        >
          <el-option
            :value="item.id"
            :label="item.cusCode"
            v-for="item in customerList"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="">
        <el-input
          v-model="searchParams[keywordsType]"
          placeholder="回车批量搜索"
          clearable
          size="small"
          @keyup.enter.native="handleMoreSearch(searchParams[keywordsType])"
        >
          <el-select
            v-model="keywordsType"
            slot="prepend"
            placeholder="请选择"
            style="width: 120px"
          >
            <el-option label="平台SKU" value="platformSku"></el-option>
            <el-option label="本地SKU" value="localSku"></el-option>
            <el-option label="产品标题" value="productName"></el-option> </el-select
        ></el-input>
      </el-form-item>

      <el-form-item label="店铺">
        <el-select
          size="small"
          v-model="searchParams.storeId"
          placeholder="请选择店铺"
          filterable
          multiple
          reserve-keyword
          clearable
          collapse-tags
        >
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="是否配对">
        <el-select
          size="small"
          v-model="searchParams.hasRelationFlag"
          clearable
        >
          <el-option
            v-for="item in boolOptions"
            :label="item.label"
            :value="item.value"
            :key="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="创建日期">
        <el-date-picker
          v-model="rangDate"
          type="daterange"
          align="right"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          size="small"
          @change="dateRangeChange"
          clearable
        >
        </el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="search"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="reset"
          >重置</el-button
        >
      </el-form-item>
    </el-form>

    <el-dialog
      :title="modelDilogObject.title"
      :visible.sync="modelDilogObject.dialogVisible"
      :width="modelDilogObject.width"
      :before-close="handleModelDilogClose">
      <div class="batchbox-cont">
        <p class="batchbox-cont-p">请输入：</p>
        <el-input
          type="textarea" class="width100" ref="modelTextAreaRef"
          :autosize="{ minRows: 4, maxRows: 8}"
          placeholder="请输入内容"
          v-model="modelDilogObject.textareaValue">
        </el-input>
        <p class="batchbox-cont-p1">注意：每行一个SKU编码,换行输入或者逗号分隔多个SKU编码</p>
      </div>
        <span slot="footer" class="dialog-footer">
          <el-button size="small" @click="handleModelSubmit(false)">取 消</el-button>
          <el-button size="small" @click="handleModelSubmit(true)" type="primary" >确 定</el-button>
        </span>
    </el-dialog>

  </div>
</template>
<script>
import _ from "lodash";

import dayjs from "dayjs";
export default {
  name: "Search",
  data() {
    return {
      modelDilogObject:{
        dialogVisible: false,
        width: '30%',
        title: '提示',
        textareaValue: ''
      },
      searchParams: {
        merchantId: [],
        platformSku: "",
        localSku: "",
        productName: "",
        storeId: [],
        createTimeAfter: "",
        createTimeBefore: "",
        hasRelationFlag: ""
      },
      rangDate: [],
      cloneSearchParams: {},
      keywordsType: "platformSku",

      boolOptions: [
        {
          label: "是",
          value: true
        },
        {
          label: "否",
          value: false
        }
      ]
    };
  },
  props: {
    customerList: Array,
    storeOptions: Array
  },
  created() {
    this.cloneSearchParams = _.cloneDeep(this.searchParams);
  },
  watch:{
    searchParams:{
      handler(ne){
        sessionStorage.setItem('zxProductSearchParams',JSON.stringify(ne));
      },
      deep: true,
      immediate: true
    },
  },
  deactivated(){
    sessionStorage.removeItem('zxProductSearchParams');
  },
  methods: {
    // 平台SKU等 初始为空时回车开启批量检索 否则正常检索
    handleMoreSearch(val){
     if(val){
       this.search();
     }else{
      this.modelDilogObject.dialogVisible = true;
       this.modelDilogObject.textareaValue = '';
       this.$nextTick(()=>{
         this.$refs.modelTextAreaRef.focus();
       })
     }
    },
    // 批量检索弹框关闭
    handleModelDilogClose(){
      this.handleModelSubmit(false);
    },
    handleModelSubmit(flag){
      if(flag){
        if(!this.modelDilogObject.textareaValue){
          this.$message.warning('请输入内容...');
          return
        }
       let str = this.modelDilogObject.textareaValue.replace(/[，\n]/g, ',');
       this.searchParams[this.keywordsType] = str;
        this.modelDilogObject.dialogVisible = false;
      }else {
        this.modelDilogObject.dialogVisible = false;
        this.modelDilogObject.textareaValue = '';
      }
    },


    dateRangeChange(res) {
      if (!res) {
        this.searchParams.createTimeBefore = "";
        this.searchParams.createTimeAfter = "";
        return;
      }
      const [startDate, endDate] = res;

      this.searchParams.createTimeBefore =
        dayjs(startDate).format("YYYY-MM-DD");
      this.searchParams.createTimeAfter = dayjs(endDate).format("YYYY-MM-DD");
    },

    filterSearchParams(searchParams) {
      let result = {};
      Object.keys(searchParams).forEach(key => {
        let value = searchParams[key];
        // 过滤值为空或null的参数
        if (
          !(
            value === "" ||
            value === null ||
            (Array.isArray(value) && value.length === 0)
          )
        ) {
          result[key] = value;
        }
      });
      return result;
    },
    search() {
      const searchParams = this.filterSearchParams(this.searchParams);
      const keywordsType = this.keywordsType;
      ["platformSku", "localSku", "productName"].forEach(key => {
        if (key !== keywordsType && searchParams[key]) {
          delete searchParams[key];
        }
      });
      if(searchParams[this.keywordsType]){
        searchParams[this.keywordsType] = searchParams[this.keywordsType].replace(/[，\s]/g, ",")
      }
      this.$emit("search", searchParams);
    },
    reset() {
      this.searchParams = _.cloneDeep(this.cloneSearchParams);
      this.rangDate = [];
      this.search();
    }
  }
};
</script>

<style lang="scss" scoped>
.el-form-item__content .el-input-group {
  vertical-align: middle;
}
.el-form-item {
  margin-bottom: 15px;
}
.batchbox-cont{
  .batchbox-cont-p{
    margin: 0 0 8px;
    padding: 0;
  }
  .batchbox-cont-p1{
    color: #f56c6c;
    margin: 5px 0;
    padding: 0;
  }
}
</style>
