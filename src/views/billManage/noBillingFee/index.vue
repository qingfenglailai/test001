<template>
  <div class="app-container">
    <Search ref="searchbox" @search="search" :customerList="customerList" />
    <Table ref="table" :customerList="customerList" :warehouseList="warehouseList"></Table>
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
      warehouseList:[]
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
            this.$refs.table.costStatus =  '0';
            this.$refs.table.paginationData.page = 1;
            this.$refs.table.search(this.$refs.searchbox.searchParams);
          }else {
            this.$refs.searchbox.searchParams.cusIds = [];
            this.$refs.table.costStatus =  '-1';
            this.search();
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
    }
  }
};
</script>

<style scoped="scoped"></style>
