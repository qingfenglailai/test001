<template>
  <div class="app-container">
    <!-- form -->
    <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="70px">
      <el-form-item label="功能模块">
        <el-select style="width: 160px;" v-model="queryParams.modelCode" clearable size="small"
                   placeholder="请选择功能模块" @change="handleQuery">
          <el-option
            v-for="item in funcModelOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="动作">
        <el-input
          size="small"
          style="width: 180px;"
          v-model="queryParams.actionNameKeyword"
          placeholder="请输入动作关键字"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="操作内容">
        <el-input
          size="small"
          style="width: 180px;"
          v-model="queryParams.contentKeyword"
          placeholder="请输入操作内容关键字"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="客户" label-width="50px">
        <el-select
          style="width: 220px;"
          size="small"
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          multiple
          clearable
          collapse-tags
          filterable
          reserve-keyword
          @change="handleQuery">
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="业务ID">
        <el-input
          size="small"
          style="width: 180px;"
          v-model="queryParams.bizId"
          placeholder="请输入业务ID"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="业务编号">
        <el-input
          size="small"
          style="width: 180px;"
          v-model="queryParams.bizNo"
          placeholder="支持模糊查询"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="操作时间">
        <div class="display-flex" style="margin-left: 3px;">
          <el-date-picker
            style="width: 180px;"
            v-model="queryParams.createTimeStart"
            size="small"
            placeholder="开始时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            type="datetime"
            @change="handleStartTimeChange"
          ></el-date-picker>
          <span style="box-sizing: border-box;margin: 0 6px;">-</span>
          <el-date-picker
            style="width: 180px;"
            v-model="queryParams.createTimeEnd"
            size="small" placeholder="结束时间"
            value-format="yyyy-MM-dd HH:mm:ss"
            type="datetime"
            @change="handleQuery"
          ></el-date-picker>
        </div>
      </el-form-item>
      <el-form-item label="操作人">
        <el-select
          style="width: 220px;"
          v-model="queryParams.operators"
          size="small"
          placeholder="请选择操作人"
          multiple
          clearable
          collapse-tags
          filterable
          reserve-keyword
          @change="handleQuery">
          <el-option
            v-for="item in cwListOption"
            :key="item.userId"
            :value="item.userId"
            :label="item.nickName"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" size="mini" @click="handleQuery">搜索</el-button>
        <el-button size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- table -->
    <el-table
      ref="mainTableRef"
      :data="tableData"
      style="width: 100%"
      v-loading="loading"
      :height="tableHeight"
    >
      <el-table-column
        prop="operator"
        label="操作人"
        align="center"
        width="160"
      />
      <el-table-column
        prop="cusCode"
        label="客户"
        align="center"
        width="90"
      />

      <el-table-column
        prop="bizNo"
        label="业务编号"
        align="center"
        width="200"
      />
      <el-table-column
        prop="bizTable"
        label="功能模块"
        align="center"
        width="120"
      >
        <template slot-scope="scope">
          <span>{{ getFuncModelLabel(scope.row.bizTable) }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="action"
        label="动作"
        align="center"
        width="180"
      >
        <template slot-scope="scope">
          <el-tooltip
            class="item"
            effect="dark"
            placement="top"
            popper-class="toolbox-sp func-log-action-tooltip"
            :content="getRowParamTooltip(scope.row)"
            :disabled="!getRowParamTooltip(scope.row)"
          >
            <div
              class="action-cell-text"
              :class="{ 'action-cell-text-multiline': hasLineBreak(getRowActionLabel(scope.row)) }"
            >
              {{ getRowActionLabel(scope.row) }}
            </div>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column
        prop="operateTime"
        label="操作时间"
        align="center"
        width="200"
      />
      <el-table-column
        prop="content"
        label="操作内容"
        align="center"
      >
        <template slot-scope="scope">
          <el-tooltip class="item" effect="dark"
                      popper-class="toolbox-sp"
                      placement="top"
                      :content="scope.row.content">
            <div class="tableline-3row">{{ scope.row.content }}</div>
          </el-tooltip>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :page-sizes="pageSizes"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />
  </div>
</template>

<script>
import { funcLogPageApi } from "@/api/monitor/funcOprateLog";
import { listMerchantApi } from "@/api/pub/pubApi";
import { listUser } from "@/api/system/user";

export default {
  name: "FuncOperateLog",
  props: {},
  data() {
    return {
      total: 0,
      loading: false,
      pageSizes: [30, 50, 100],
      tableData: [],
      tableHeight: 600,
      queryParams: {
        current: 1,
        size: 30,
        modelCode: "",
        bizTable: "",
        actionNameKeyword: "",
        bizId: "",
        bizNo: "",
        contentKeyword: "",
        createTimeStart: "",
        createTimeEnd: "",
        cusIds: [],
        operators: []
      },
      cloneQueryParams: {},
      funcModelOptions: [],
      cwListOption: [],
      merchantOptions: []
    };
  },
  mounted() {
    this.getDictData();
    this.getMerchantOptions();
    this.getOperatorOptions();
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    this.handleQuery();
    window.onresize = () => {
      this.layoutTableHeight();
    };
  },
  computed: {
    // endDatePickerOptions() {
    //   const _this = this;
    //   return {
    //     disabledDate(date) {
    //       if (_this.queryParams.createTimeStart) {
    //         // return date.getTime() <= new Date(_this.queryParams.createTimeStart).getTime();
    //         const startDate = new Date(_this.queryParams.createTimeStart);
    //         const startDay = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    //         const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    //         return dateDay < startDay;
    //       }
    //       return false;
    //     },

    //   };
    // }
  },
  methods: {
    getRowActionLabel(row) {
      if (!row) return "";
      if (row.action != null && String(row.action).trim() !== "") {
        return String(row.action);
      }
      return row.actionName != null ? String(row.actionName) : "";
    },
    getRowParamTooltip(row) {
      if (!row || row.param == null) return "";
      const p = row.param;
      if (typeof p === "string") return p;
      try {
        return JSON.stringify(p, null, 2);
      } catch (e) {
        return String(p);
      }
    },
    hasLineBreak(text) {
      return typeof text === "string" && text.includes("\n");
    },
    getFuncModelLabel(val) {
      if (val === "") return "";
      const hit = (this.funcModelOptions || []).find(d => {
        // 精准匹配：包括null/undefined/普通值的全等对比
        if (val === null && d.dictValue === null) return true;
        if (val === undefined && d.dictValue === undefined) return true;
        // 非空值再转字符串对比（兼容数字/字符串等类型不一致的情况）
        return (val !== null && val !== undefined)
          && (d.dictValue !== null && d.dictValue !== undefined)
          && String(d.dictValue) === String(val);
      });

      return hit ? hit.dictLabel : (val === undefined || val === null ? "" : val);
    },
    getList() {
      const params = { ...this.queryParams };
      for (const key in params) {
        if (params[key] === "") delete params[key];
      }
      this.loading = true;
      funcLogPageApi(params).then(res => {
        this.tableData = res.data.records;
        this.total = Number(res.data.total);
        this.loading = false;
        this.layoutTableHeight();
      });
    },
    // 搜索
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    // 重置
    resetQuery() {
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.handleQuery();
    },
    // 获取字典数据
    getDictData() {
      this.getDicts("log_func_model").then(res => {
        this.funcModelOptions = res.data;
      });
    },
    // 获取客户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取操作人列表
    getOperatorOptions() {
      listUser({}).then(res => {
        this.cwListOption = res.rows || []; // 操作人
      });
    },
    // 表格高度自适应
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryFormRef.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${200 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    },

    handleStartTimeChange(val) {
      // if (this.queryParams.createTimeEnd && val && new Date(val) > new Date(this.queryParams.createTimeEnd)) {
      //   this.queryParams.createTimeEnd = '';
      // }
      // this.handleQuery();
    }
  }
};
</script>

<style lang="scss" scoped>
.tableline-3row {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3; /* 限制3行 */
  overflow: hidden;
  text-overflow: ellipsis;
}

.action-cell-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.action-cell-text-multiline {
  white-space: pre-line;
  overflow: visible;
}
</style>
<style lang="scss">
.toolbox-sp {
  max-width: 80vw !important;
}

.func-log-action-tooltip {
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
