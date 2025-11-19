!<template>
 <el-dialog
    :title="title"
    :visible="show"
    append-to-body
    :before-close="handleClose"
  >
  <el-table :data="profitTableData" max-height="400" style="width: 100%">
      <el-table-column label="国家" prop="" align="center" width="140">
        <template slot-scope="scope">
           <span v-if="scope.row.countryCode == 'ALL'">综合</span>
           <span v-else>{{ scope.row.countryCode }}-{{ scope.row.countryCn }}</span>
        </template>
      </el-table-column>
      <el-table-column label="Location" align="center" prop="location" width="140">
        <template slot-scope="scope">
          {{ scope.row.location == 'US'? '海外仓' : '国内直发' }}
        </template>
      </el-table-column>
      <el-table-column label="系统建议" align="center" prop="profitSystem" width="140"></el-table-column>
      <el-table-column label="各国平均" align="center">
        <template slot-scope="scope">
          <div class="flex-align-center">
            <el-checkbox
                :value="scope.row.modifyFlg === 1"
                @input="val => scope.row.modifyFlg = val ? 1 : 0">
                自定义
            </el-checkbox>
            <el-input
                :disabled="scope.row.modifyFlg !== 1"
                v-model="scope.row.profitCus"
                size="mini"
                style="width: 120px;text-align: center!important;margin:0 8px 0 10px;"
                type="number"
                clearable>
            </el-input>
            <el-button type="primary" size="mini" @click="updateCountryProfit(scope.row)" v-hasPermi="['quotation:manage:saveProfit']">保存</el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>
</template>

<script>
import { updateCountryProfitApi } from "@/api/billManage/fixedPrice";
export default {
  name: '',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: "客户各国平均利润率"
    },
    profitTableData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      
    };
  },
  watch: {
    show(val) {
      if (!val) {
      } else {
      }
    }
  },
  methods: {
    handleClose() {
      this.$emit("update:show", false);
    },
    updateCountryProfit(row) {
      updateCountryProfitApi(row).then(resp => {
        this.$message.success("更新成功！");
      }).finally(() => {
        // this.batchUpdateTplLoading = false;
      });
    }

  }
};
</script>
<style lang="scss" scoped>

</style>