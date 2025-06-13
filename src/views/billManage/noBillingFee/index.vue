<template>
  <div class="app-container">
    <Search @search="search" :customerList="customerList" />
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
  mounted() {
    this.search();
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
