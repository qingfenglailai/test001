<template>
  <div class="app-container">
    <Search ref="searchComponent" @search="search" :customerList="customerList" :searchFlg="searchFlg" />
    <Table ref="table" :customerList="customerList" @handleSearchBox="handleSearchBox"></Table>
  </div>
</template>

<script>
import Search from "./components/search";
import Table from "./components/table";

import { getCustomerList } from "@/api/system/customer";
import store
  from "@/store";
export default {
  name: "FixedPrice",
  components: {
    Search,
    Table
  },
  data() {
    return {
      searchFlg: false,
      customerList: [],
      userInfo: store.state.user.userInfo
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
      // 获取用户前判断下当前用户角色 是否包含 ywzhuli 如果包含传递阐述belongFlag = true
  let params = {};
  if(this.userInfo && this.userInfo.roles) {
    this.userInfo.roles.forEach(item => {
      if (item.roleKey === "ywzhuli") {
        params.belongFlag = true;
      }
    })
  }
      getCustomerList(params).then(res => {
        this.customerList = res.data;
      });
    },
    search(searchParams = {}) {
      this.$refs.table.search(searchParams);
      this.$refs.table.resizeTableHeight();
    },
    handleSearchBox(val){
      this.searchFlg = val;
    },
  }
};
</script>

<style scoped="scoped"></style>
