<template>
  <div class="app-container">
    <Search
      @search="search"
      :merchantList="merchantList"
      :storeOptions="storeOptions"
    />
    <Table
      ref="table"
      :merchantList="merchantList"
      :storeOptions="storeOptions"
    ></Table>
  </div>
</template>

<script>
import Search from "./components/search";
import Table from "./components/table";
import { listMerchantApi, listStoreApi } from "@/api/pub/pubApi";
export default {
  name: "Online",
  components: {
    Search,
    Table
  },
  data() {
    return {
      merchantList: [],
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
      listMerchantApi().then(res => {
        this.merchantList = res.data;
      });
    },
    search(searchParams = {}) {
      this.$refs.table.search(searchParams);
    }
  }
};
</script>

<style scoped="scoped"></style>
