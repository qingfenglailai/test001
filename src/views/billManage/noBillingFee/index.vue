<template>
  <div class="app-container">
    <Search ref="searchbox" @search="search" @toggleSenior="handleToggleSenior" :customerList="customerList" />
    <Table ref="table" :customerList="customerList"
    :warehouseList="warehouseList"
    :queryForm="queryForm"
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
      queryForm: null
    };
  },
  created() {
    this.getCustomerList();
    this.getWarehouseList();
  },

  watch:{
    "$route.query":{
      handler(newVal,oldVal){
        this.$nextTick(()=>{
          const paramArrayList = Object.getOwnPropertyNames(newVal).filter(e=>{
            return e !== '__ob__';
          })
          if(newVal && paramArrayList.length > 0){
            this.$refs.searchbox.searchParams.cusIds = [newVal.cusId];
            this.$refs.table.paginationData.page = 1;
            const urlParams = this.$refs.searchbox.searchParams;
            urlParams.costStatus = newVal.costStatus;
            this.queryForm = urlParams;
          }
        })

      },
      deep:true,
      immediate:true
    }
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
  }
};
</script>

<style scoped="scoped"></style>
