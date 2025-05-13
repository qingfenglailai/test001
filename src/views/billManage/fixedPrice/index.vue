<template>
  <div class="app-container">
    <Search ref="searchComponent" @search="search" :customerList="customerList" @searchHeight="searchHeight" />
    <Table ref="table" :customerList="customerList" :handleSearchBox="handleSearchBox"></Table>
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
      handleSearchBox:false, // 高级检索是否展开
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
    // 检索高度变化
    searchHeight(val){
      this.handleSearchBox = val;
    },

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
  }
};
</script>

<style scoped="scoped"></style>
