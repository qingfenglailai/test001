<template>
  <div class="app-container">
    <Search
      @search="search"
      :customerList="customerList"
      :storeOptions="storeOptions"
    />
    <Table
      ref="table"
      :customerList="customerList"
      :storeOptions="storeOptions"
    ></Table>
  </div>
</template>

<script>
import Search from "./components/search";
import Table from "./components/table";
import { listStoreApi } from "@/api/pub/pubApi";
import { getCustomerList } from "@/api/system/customer";
export default {
  name: "Online",
  components: {
    Search,
    Table
  },
  data() {
    return {
      customerList: [],
      storeOptions: [] // 店铺列表下拉数据
    };
  },
  created() {
    this.getMerchantList();
    this.getStoreOptions();
  },
  mounted() {
    this.search();
  },
  methods: {
    // 获取店铺列表
    getStoreOptions() {
      listStoreApi().then(res => {
        this.storeOptions = res.data || [];
      });
    },
    getMerchantList() {
      getCustomerList().then(res => {
        this.customerList = res.data;
      });
    },
    search(searchParams = {}) {
      this.$refs.table.search(searchParams);
    }
  }
};
</script>

<style scoped="scoped"></style>
