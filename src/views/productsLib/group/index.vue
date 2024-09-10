<template>
  <div class="app-container">
    <Search @search="search" />
    <Table ref="table"></Table>
  </div>
</template>

<script>
import Search from "./components/search";
import Table from "./components/table";
export default {
  name: "Group",
  components: {
    Search,
    Table
  },
  data() {
    return {};
  },
  mounted() {
    this.search();
  },
  methods: {
    search(searchParams = {}) {
      this.$refs.table.search(searchParams);
    }
  }
};
</script>

<style scoped="scoped"></style>
