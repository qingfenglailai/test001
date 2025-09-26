<template>
  <div class="app-container">
    <Search @search="search" />
    <Table ref="table" :quereParams="quereParams"></Table>
  </div>
</template>

<script>
import Search from "./components/search";
import Table from "./components/table";
export default {
  name: "Local",
  components: {
    Search,
    Table
  },
  data() {
    return {
      quereParams: {}
    };
  },
  mounted() {
    // this.search();
  },
  methods: {
    search(searchParams = {}) {
      this.$refs.table.search(searchParams);
      this.quereParams = searchParams;
    }
  }
};
</script>

<style scoped="scoped"></style>
