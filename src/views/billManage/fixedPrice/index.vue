<template>
  <div class="app-container">
    <Search ref="searchComponent" @search="search" :customerList="customerList" />
    <Table ref="table" :customerList="customerList"></Table>
  </div>
</template>

<script>
import Search from "./components/search";
import Table from "./components/table";

import { getCustomerList } from "@/api/system/customer";
export default {
  name: "FixedPrice",
  components: {
    Search,
    Table
  },
  data() {
    return {
      customerList: []
    };
  },
  created() {
    this.getCustomerList();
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
    search(searchParams = {}) {
      this.$refs.table.search(searchParams);
      this.$refs.table.resizeTableHeight();
    }
  }
};
</script>

<style scoped="scoped"></style>
