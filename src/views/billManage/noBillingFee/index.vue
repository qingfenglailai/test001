<template>
  <div class="app-container">
    <Search ref="searchboxBycus" @search="search" @toggleSenior="handleToggleSenior" :customerList="customerList" />
    <Table ref="table" :customerList="customerList"
    :warehouseList="warehouseList"
    :queryForm="queryForm2"
    ></Table>
  </div>
</template>

<script>
import Search from "./components/search";
import Table from "./components/table";

import { getCustomerList } from "@/api/system/customer";
import { getWarehouseListApi } from "@/api/billManage/noBillingFee";
export default {
  name: "NoBillingFee",
  components: {
    Search,
    Table
  },
  data() {
    return {
      customerList: [],
      warehouseList:[],
      queryForm2: null
    };
  },
  created() {
    this.getCustomerList();
    this.getWarehouseList();
  },

  watch:{

  },
  methods: {
    getCustomerList() {
      getCustomerList().then(res => {
        this.customerList = res.data;
      });
    },
    // 获取仓库列表
    getWarehouseList() {
      getWarehouseListApi().then(res => {
        this.warehouseList = res.data;
      });
    },
    search(searchParams = {}) {
      this.$refs.table.paginationData.page = 1;
      this.$refs.table.search(searchParams);
    },
    // 通知表格组件重新计算高度
    handleToggleSenior(searchHeight) {
    if (this.$refs.table) {
      this.$refs.table.updateTableHeight(searchHeight);
    }
  },
  },
  activated() {
     const paramsByURL = this.$route.query;
     let _this = this;
     if (paramsByURL && paramsByURL.cusId) {
       console.log(paramsByURL, 'paramsByURL', this.$refs.searchboxBycus)
       let t = setTimeout(() => {
         clearTimeout(t);
         _this.$refs.searchboxBycus &&  (_this.$refs.searchboxBycus.setParamsByURL(paramsByURL));
         _this.$refs.table.paginationData.page = 1;
         paramsByURL.cusIds = [paramsByURL.cusId];
         _this.queryForm2 = paramsByURL;
       }, 200)

     }
  }
};
</script>

<style scoped="scoped"></style>
