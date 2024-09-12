<template>
  <el-dialog
    title="一键推送到马帮"
    :visible="show"
    append-to-body
    :before-close="close"
    width="600px"
  >
    <el-table :data="tableData" :loading="loading">
      <el-table-column
        label="sku编码"
        prop="localSku"
        show-overflow-tooltip
        min-width="120"
      />
      <el-table-column
        label="提示信息"
        align="left"
        prop="email"
        min-width="150"
        :show-overflow-tooltip="true"
      />
    </el-table>
    <div slot="footer">
      <el-button type="default" size="mini" @click="close">关闭</el-button>
      <el-button
        type="primary"
        size="mini"
        @click="save"
        :loading="saveLoading"
      >
        确认提交
      </el-button>
    </div>
  </el-dialog>
</template>
<script>
import _ from "lodash";
import {
  productPlatformQuickAdaptPage,
  productPlatformQuickAdaptConfirm
} from "@/api/productLib/index";
export default {
  name: "EditDialog",
  props: {
    show: Boolean,
    data: Array
  },
  data() {
    return {
      saveLoading: false,
      loading: false,
      tableData: []
    };
  },
  watch: {
    show(val) {
      if (val) {
        this.getData();
      } else {
      }
    }
  },
  mounted() {},
  methods: {
    getData() {
      const ids = this.data.map(v => v.id);
      this.loading = true;
      productPlatformQuickAdaptPage({ platformIds: ids })
        .then(res => {
          this.tableData = res.data.records || [];
        })
        .finally(() => {
          this.loading = false;
        });
    },
    save() {
      const params = {
        confirmCommands: [
          {
            localProductId: 0,
            platformId: 0
          }
        ]
      };
      this.saveLoading = true;
      productPlatformQuickAdaptConfirm(params)
        .then(res => {
          this.close();
          this.$emit("save");
        })
        .finally(() => {
          this.saveLoading = false;
        });
    },
    close() {
      this.$emit("update:show", false);
    }
  }
};
</script>
