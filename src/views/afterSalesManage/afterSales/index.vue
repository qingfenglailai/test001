<template>
  <div class="app-container">
    <!-- 搜索区域 -->
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      class="formbox-sty"
      label-width="80px"
    >
      <el-form-item label="客户" prop="cusIds">
        <el-select
          v-model="queryParams.cusIds"
          placeholder="请选择客户"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="店铺" prop="storeCodeName">
        <el-select
          v-model="queryParams.storeCodeName"
          placeholder="请选择店铺"
          clearable
          size="small"
          filterable
          multiple
          collapse-tags
          remote
          reserve-keyword
          :remote-method="remoteMethod"
          :loading="storeLoading"
          @change="handleQuery"
        >
          <el-option
            v-for="item in storeOptions"
            :key="item.id"
            :label="item.codeName"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="售后类型" prop="type" label-width="100px">
        <el-select
          v-model="queryParams.type"
          placeholder="请选择售后类型"
          clearable
          collapse-tags
          size="small"
          filterable
          multiple
          @change="handleQuery"
        >
          <el-option
            v-for="item in typeOptions"
            :key="item.dictValue"
            :label="item.dictLabel"
            :value="item.dictValue"
          />
        </el-select>
      </el-form-item>

      <el-form-item >
        <div class="display-flex">
          <div style="width: 130px; text-align: right">
            <el-dropdown @command="handleCommand">
              <span class="el-dropdown-link">
                {{ selectNumLabel
                }}<i class="el-icon-arrow-down el-icon--right"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in selectNumTypes"
                  :key="item.command"
                  :command="item.command"
                >
                  {{ item.label }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
          <div style="margin-left: 3px">
            <el-input
              v-model.trim="queryParams.codeValue"
              placeholder="回车Enter批量搜索"
              clearable
              size="small"
              @keyup.enter.native="mulHandleQuery(queryParams.codeValue)"
            />
          </div>
        </div>
      </el-form-item>
      <el-form-item label="操作" prop="operatorUserIdList" label-with="70px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.operatorUserIdList"
          placeholder="请选择操作"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="item in operatorOptions"
            :key="item.userId"
            :label="item.nickName"
            :value="item.userId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="财务" prop="financeUserIdList" label-width="70px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.financeUserIdList"
          placeholder="请选择财务"
          :loading="!financeOperatorLoaded"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index) in financeSelectOptions"
            :key="'finance-opt-' + index"
            :label="item.nickName"
            :value="item.userId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="BS" prop="bsUserIdList" label-width="70px" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.bsUserIdList"
          placeholder="请选择BS"
          :loading="!bsOperatorLoaded"
          clearable
          collapse-tags
          multiple
          filterable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index) in bsSelectOptions"
            :key="'bs-opt-' + index"
            :label="item.nickName"
            :value="item.userId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="审核时间" label-width="100px" v-if="isSeniorFlg">
        <el-date-picker
          v-model="dateRange2"
          size="small"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleQuery"
        ></el-date-picker>
      </el-form-item>
      <el-form-item
        label-width="160px"
        label="新物流单号是否存在"
        prop="hasNewTrack"
        v-if="isSeniorFlg"
      >
        <el-select
          v-model="queryParams.hasNewTrack"
          placeholder="请选择"
          clearable
          size="small"
          @change="handleQuery"
        >
          <el-option label="全部" value=""></el-option>
          <el-option label="是" value="1"></el-option>
          <el-option label="否" value="0"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="审核备注" prop="reviewNote" v-if="isSeniorFlg">
        <el-input
          v-model.trim="queryParams.reviewNote"
          placeholder="请输入审核备注"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="标发状态" prop="fulfillStatus" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.fulfillStatus"
          placeholder="请选择标发状态"
          clearable
          size="small"
          @change="handleQuery"
        >
          <el-option
            v-for="(item, index) in fulfillStatusOptions"
            :key="index"
            :label="item.dictLabel"
            :value="item.dictValue"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="售后原因" prop="reason" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.reason"
          placeholder="请选择售后原因"
          clearable
          size="small"
          filterable
          multiple
          @change="handleQuery"
        >
          <el-option
            v-for="item in reasonOptions"
            :key="item.id"
            :label="item.reason"
            :value="item.reason"
          />
        </el-select>
        <i
          style="line-height: 40px; cursor: pointer; padding-left: 6px"
          class="el-icon-setting"
          @click="afterSalesReaSetting"
        ></i>
      </el-form-item>
      <el-form-item label="责任部门" prop="deptTo" v-if="isSeniorFlg">
        <el-select
          v-model="queryParams.deptTo"
          placeholder="请选择责任部门"
          clearable
          size="small"
          multiple
          collapse-tags
          filterable
          @change="handleQuery"
        >
          <el-option
            v-for="item in departmentOptions"
            :key="item.value"
            :label="item.label"
            :value="item.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="登记时间" v-if="isSeniorFlg">
        <el-date-picker
          v-model="dateRange1"
          size="small"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleQuery"
        ></el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
        <el-button type="primary" size="mini" @click="handleToggleSenior">{{
          isSeniorFlg ? "收起高级检索" : "展开高级搜索"
        }}</el-button>
      </el-form-item>
    </el-form>
    <div ref="boxCeilingRef">
      <!-- 操作按钮 -->
      <div style="margin: 10px 0 10px 0" ref="FunButtonConter">
        <el-button
          type="primary"
          plain
          size="mini"
          @click="addAfterSalesOrders()"
          >新增售后单</el-button
        >
        <!-- <el-button type="primary" plain  size="mini" @click="mulConfirm()">批量确认</el-button> -->
        <el-button type="primary" plain size="mini" @click="mulExamine()"
          >批量审核</el-button
        >
        <el-button type="primary" plain size="mini" @click="mulCancel()"
          >批量作废</el-button
        >
        <el-button type="primary" plain size="mini" @click="exportExcel()"
          >导出</el-button
        >
        <!-- <el-button type="primary" plain size="mini" @click="importExcel()"
          >导入</el-button
        > -->
        <el-button type="primary" plain size="mini" @click="importNewPollExcel"
          >导入新单号</el-button
        >
        <!-- <el-button type="primary" plain size="mini" @click="afterSalesImport"
          >易仓售后导入</el-button
        > -->

        <el-button
          type="primary"
          plain
          size="mini"
          @click="afterSalesImportByJST"
          >聚水潭售后导入</el-button
        >

        <el-button type="primary" plain size="mini" @click="handMovement"
          >手动标发</el-button
        >
      </div>
      <!--切换表格区 -->
      <el-tabs v-model="activeName" @tab-click="handleClick">
        <el-tab-pane label="全部" name="all"></el-tab-pane>
        <el-tab-pane label="待确认" name="1"></el-tab-pane>
        <el-tab-pane label="待审核" name="2"></el-tab-pane>
        <el-tab-pane label="已完成" name="3"> </el-tab-pane>
        <el-tab-pane label="已作废" name="4"></el-tab-pane>
      </el-tabs>
    </div>
    <!-- 列表区域 -->
    <!-- <el-table
      v-loading="loading"
      :data="afterSalesList"
      highlight-selection-row
      ref="mainTableRef"
      @selection-change="handleSelectionChange"
      @copy.native="handleCopy"
      @mousedown.native="mousedownTable"
      @row-click="row_click"
      @cell-mouse-enter="cell_mouse_enter"
      @cell-mouse-leave="cell_mouse_leave"
      @mouseup.native="mouseupTable"
      @mouseleave.native="mouseupTable"
    > -->
    <el-table
      v-loading="loading"
      :data="afterSalesList"
      :height="tableHeight"
      highlight-selection-row
      ref="mainTableRef"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        fixed="left"
        width="55"
      ></el-table-column>
      <el-table-column
        label="订单号 | 平台交易号"
        fixed="left"
        align="center"
        width="220"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <div style="cursor: pointer">
            <span>{{ scope.row.orderNo }}</span
            ><br />
            <span>{{ scope.row.outerOrderNo }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="客户 | 店铺"
        align="center"
        prop="whatsapp"
        width="160"
      >
        <template slot-scope="scope">
          <div style="cursor: pointer" @click="toDetail(scope.row)">
            <span>{{ scope.row.merchantCode }}</span
            ><br />
            <span>{{ scope.row.storeCodeName }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="售后类型" align="center" prop="type" width="120">
        <template slot-scope="{ row }">
          <div style="cursor: pointer" @click="toDetail(row)">
            <p
              :style="{
                backgroundColor: getTypeColor(row.type,row.typeSec),
                borderRadius: '4px',
                marginBottom: '4px'
              }"
            >
             <span v-if="row.typeSec && row.typeSec === 'Redo_Replace_Track'">只替换单号</span>
             <span v-else-if="row.typeSec && row.typeSec === 'Redo_Express_Forward'">快递转发</span>
             <span v-else>
              {{
                getDictLabel(row.type, typeOptions, "dictValue", "dictLabel")
              }}
             </span>
            </p>
            <p
              style="padding: 0; margin: 0"
              :style="{
                color: [1, 3].includes(row.resendType) ? 'indianred' : 'unset'
              }"
              v-if="row.type === 'Resend'"
            >
              {{ [1, 3].includes(row.resendType) ? "免费" : "收费" }}
            </p>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="退款类型/退库存"
        align="center"
        prop="note"
        width="180"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <div style="cursor: pointer" @click="toDetail(scope.row)">
            <div v-if="scope.row.type === 'Refund'">
              <p class="marginp-3">
                {{
                  getDictLabel(
                    scope.row.refundType,
                    afterRefundTypeList,
                    "dictValue",
                    "dictLabel"
                  )
                }}
              </p>
              <p class="marginp-3">
                {{
                  getDictLabel(
                    scope.row.deductInventory,
                    afterSaleInvenList,
                    "dictValue",
                    "dictLabel"
                  )
                }}
              </p>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        label="旧物流单号"
        align="center"
        prop="address"
        width="200"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <span
            style="color: #409eff; cursor: pointer; text-decoration: underline"
            @click="toTrack(scope.row.originalTrackNo)"
            >{{ scope.row.originalTrackNo }}</span
          >
        </template>
      </el-table-column>
      <el-table-column
        label="新物流单号"
        align="center"
        width="240"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <div
            v-if="!scope.row.isEditing"
            style="color: #409eff; cursor: pointer"
          >
            <span
              style="text-decoration: underline"
              :style="getTrackNoStyle(scope.row.trackNo)"
              @click="toTrack(scope.row.trackNo)"
              >{{ scope.row.trackNo }}</span
            >
            <i
              v-show="scope.row.status == '1' || scope.row.status == '2'"
              style="margin-left: 6px"
              class="el-icon-edit-outline"
              @click="toggleEditMode(scope.row)"
            ></i>
            <img
              :src="fulFillImgObj[scope.row.fulfillStatus]"
              alt=""
              v-if="
                ['Redo','Resend'].includes(scope.row.type) &&
                ['FS', 'FF', 'DF'].includes(scope.row.fulfillStatus)
              "
              :title="
                scope.row.fulfillStatus === 'FF'
                  ? scope.row.fulfillFailedReason
                  : ''
              "
              class="imgfulfillbox"
            />
          </div>
          <el-input
            v-else
            size="mini"
            clearable
            v-model="scope.row.trackNo"
            @blur="saveTrackNo(scope.row)"
            @keyup.enter="saveTrackNo(scope.row)"
          ></el-input>
        </template>
      </el-table-column>
      <el-table-column
        label="售后原因"
        align="center"
        prop="reason"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column
        label="售后备注"
        align="center"
        prop="note"
        width="180"
        show-overflow-tooltip
      >
        <template slot-scope="scope">
          <div
            style="height: 23px; cursor: pointer"
            v-if="editableRow !== scope.$index"
            @dblclick="noteDbhandle(scope.$index)"
          >
            {{ scope.row.note }}
          </div>
          <el-input
            v-else
            type="textarea"
            autosize
            ref="noteInput"
            class="noteInput"
            autofocus
            readonly
            v-model="scope.row.note"
            @blur="noteInputBlur"
          >
          </el-input>
        </template>
      </el-table-column>

      <el-table-column label="状态" align="center" prop="status" width="100">
        <template slot-scope="scope">
          <div style="cursor: pointer" @click="toDetail(scope.row)">
            <span v-if="scope.row.status == '1'" style="color: #409eff"
              >待确认</span
            >
            <span v-if="scope.row.status == '2'" style="color: #67c23a"
              >待审核</span
            >
            <span v-if="scope.row.status == '3'">已完成</span>
            <span v-if="scope.row.status == '4'" style="color: #f56c6c"
              >已作废</span
            >
          </div>
        </template>
      </el-table-column>

      <el-table-column
        label="财务审核备注"
        align="center"
        prop="reviewNote"
        show-overflow-tooltip
        width="180"
      >
        <template slot-scope="scope">
          <editableCell
            :inputValue="scope.row.reviewNote"
            @hdBlur="handleChBlur($event, scope.row)"
          ></editableCell>
        </template>
      </el-table-column>
      <el-table-column
        label="责任部门"
        align="center"
        prop="deptTo"
        width="150"
      >
        <template slot-scope="scope">
          {{
            scope.row.deptTo.includes("[")
              ? JSON.parse(scope.row.deptTo).join(",")
              : scope.row.deptTo
          }}
        </template>
      </el-table-column>
      <el-table-column
        label="售后单号"
        align="center"
        prop="afterSaleOrderNo"
        width="220"
        :show-overflow-tooltip="true"
      >
        <template slot-scope="scope">
          <div style="cursor: pointer" @click="toDetail(scope.row)">
            {{ scope.row.afterSaleOrderNo }}
          </div>
        </template>
      </el-table-column>

      <el-table-column label="登记人|登记时间" align="center" width="180">
        <template slot-scope="scope">
          <span>{{ scope.row.createBy }}</span
          ><br />
          <span>{{ scope.row.gmtCreate }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改人|修改时间" align="center" width="180">
        <template slot-scope="scope">
          <span>{{ scope.row.updateBy }}</span
          ><br />
          <span>{{ scope.row.gmtModified }}</span>
        </template>
      </el-table-column>
      <el-table-column label="来源" align="center" prop="from" width="160" />
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="200"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button size="mini" type="text" @click="toDetail(scope.row)"
            >详情</el-button
          >
          <el-button
            v-show="scope.row.status == '1' || scope.row.status == '2'"
            size="mini"
            type="text"
            @click="singleCancel(scope.row.id)"
            >作废</el-button
          >
          <el-button
            v-show="scope.row.status == '1'"
            size="mini"
            type="text"
            @click="singleConfirm(scope.row)"
            >确认</el-button
          >
          <el-button
            v-show="scope.row.status == '2'"
            size="mini"
            type="text"
            @click="singleExamine(scope.row)"
            >审核</el-button
          >

          <el-button
            v-if="
              ['Redo', 'Resend'].includes(scope.row.type) &&
              ['FF'].includes(scope.row.fulfillStatus)
            "
            size="mini"
            type="text"
            @click="manualLabeling(scope.row)"
            >手动标发</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <!-- <div style="background-color: #fff;width:100%;height:80px;position: fixed;bottom: -16px;right: 0; margin: 10px;z-index: 1000;"> -->
    <div class="width100 fixpagenation">
      <pagination
        v-show="total > 0"
        :total="total"
        :page.sync="queryParams.current"
        :page-sizes="pageSizes"
        :limit.sync="queryParams.size"
        @pagination="getList"
      />
    </div>
    <!-- </div> -->

    <!-- 批量确认弹窗 -->
    <!-- <el-dialog
      :visible.sync="mulConfirmVisible"
      width="60%"
      :close-on-click-modal="false">
      <template slot="title">
        <span style="font-size: 16px;">批量确认</span>
      </template>
      <div>
        <el-table
          :data="mulConfirmTableData"
          style="width: 100%">
          <el-table-column prop="date" label="平台交易号" width="280"></el-table-column>
          <el-table-column prop="date" label="日期"  ></el-table-column>
        </el-table>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="mulConfirmVisible = false" size="small">取 消</el-button>
        <el-button type="primary" @click="mulConfirmConfirm" size="small">确 定</el-button>
      </span>
    </el-dialog> -->

    <!-- 作废弹窗 -->
    <el-dialog
      :visible.sync="mulCancelVisible"
      width="25%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">退款单-作废</span>
      </template>
      <span style="font-size: 14px; text-align: center">
        <i
          style="
            margin-right: 10px;
            color: #e6a23c;
            font-size: 24px;
            vertical-align: middle;
          "
          class="el-icon-warning"
        ></i>
        确认要作废么
      </span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="mulCancelVisible = false" size="small"
          >取 消</el-button
        >
        <el-button type="primary" @click="cancelConfirm()" size="small"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 批量审核弹窗 -->
    <el-dialog
      :visible.sync="examineVisible"
      width="30%"
      class="mulExamineDialog"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">售后审核</span>
      </template>
      <div class="examineCon">
        <el-form :model="reviewRemarkForm" label-width="80px">
          <el-form-item label="备注内容:" prop="reviewNote">
            <el-select
              v-model="reviewRemarkForm.bznr"
              clearable
              placeholder="请选择备注内容"
              class="width100"
            >
              <el-option
                v-for="(item, index) in remarksList"
                :key="index"
                :label="item.dictLabel"
                :value="item.dictValue"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="审核备注:" prop="reviewNote">
            <el-input
              type="textarea"
              placeholder="请输入审核备注"
              :autosize="{ minRows: 6 }"
              class="width100"
              v-model="reviewRemarkForm.reviewNote"
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="examineVisible = false" size="small"
          >取 消</el-button
        >
        <el-button type="primary" @click="examineConfirm" size="small"
          >确认</el-button
        >
      </span>
    </el-dialog>
    <!-- 新增 详情 弹窗 -->
    <el-dialog
      :visible.sync="addAfterSalesVisible"
      width="70%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">新建售后</span>
      </template>
      <el-steps
        v-show="visibleType !== 'canceled'"
        :active="active"
        finish-status="success"
        style="width: 80%; margin: 0 auto"
      >
        <el-step title="新建售后"></el-step>
        <!-- <el-step title="确认售后" :status="active === 1 ? 'wait' : ''"></el-step> -->
        <el-step title="确认售后"></el-step>
        <el-step title="财务审核"></el-step>
      </el-steps>
      <el-steps
        v-show="visibleType == 'canceled'"
        :active="2"
        finish-status="success"
        style="width: 80%; margin: 0 auto"
      >
        <el-step title="新建售后"></el-step>
        <el-step title="售后作废"></el-step>
      </el-steps>
      <!-- 内容区 -->
      <div class="formCon">
        <!-- 基础信息 -->
        <div class="baseDataCon">
          <p class="dividerTitClass">
            <span class="blueIcon"></span>
            基础信息
          </p>
          <el-form
            :inline="true"
            :model="addBaseForm"
            label-width="115px"
            :rules="baseInfoRules"
            ref="baseInfoRuleFormRef"
            v-loading="formLoading"
          >
            <el-row v-show="visibleType !== 'add'">
              <el-col :span="10">
                <el-form-item label="售后单号:" prop="type">
                  {{ addBaseForm.afterSaleOrderNo }}
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="状态:" prop="type">
                  <span>{{ statusText }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="10">
                <el-form-item label="售后类型:" prop="type">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                  >
                    {{
                      getDictLabel(
                        addBaseForm.type,
                        typeOptions,
                        "dictValue",
                        "dictLabel"
                      )
                    }}
                  </span>
                  <el-select
                    v-else
                    v-model="addBaseForm.type"
                    placeholder="请选择售后类型"
                    clearable
                    size="small"
                    filterable
                    style="width: 230px"
                    @change="handleTypeChange"
                  >
                    <el-option
                      v-for="item in typeOptions"
                      :key="item.dictValue"
                      :label="item.dictLabel"
                      :value="item.dictValue"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="店铺:" prop="storeId">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{ addBaseForm.storeCodeName }}
                  </span>
                  <el-select
                    v-else
                    v-model="addBaseForm.storeId"
                    placeholder="请选择店铺"
                    clearable
                    size="small"
                    filterable
                    remote
                    reserve-keyword
                    :remote-method="remoteMethod"
                    style="width: 250px"
                    :loading="storeLoading"
                    @change="storeSelect($event, storeOptions)"
                  >
                    <el-option
                      v-for="item in storeOptions"
                      :key="item.id"
                      :label="item.codeName"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="10">
                <el-form-item label="客户:" prop="merchantCode">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{ addBaseForm.merchantCode }}
                  </span>
                  <el-input
                    v-else
                    v-model.trim="addBaseForm.merchantCode"
                    disabled
                    placeholder="请输入客户名"
                    size="small"
                    style="width: 230px"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="14">
                <el-form-item label="平台交易号:" prop="outerOrderNo">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{ addBaseForm.outerOrderNo }}</span
                  >
                  <el-input
                    v-else
                    v-model.trim="addBaseForm.outerOrderNo"
                    size="small"
                    placeholder="请输入平台交易号"
                    style="width: 250px"
                    clearable
                    @blur="outerOrderNoBlur"
                  ></el-input>
                </el-form-item>
                <span
                  v-show="hasAfterSaleDoc && visibleType == 'add'"
                  style="line-height: 40px"
                >
                  该订单已有售后单，点击可
                  <a
                    style="cursor: pointer; color: #409eff"
                    @click="lookHasAfterSale"
                    >查看</a
                  ></span
                >
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="10">
                <el-form-item label="订单号:" prop="orderNo">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{ addBaseForm.orderNo }}</span
                  >
                  <el-input
                    v-else
                    v-model.trim="addBaseForm.orderNo"
                    size="small"
                    clearable
                    placeholder="请输入订单号"
                    style="width: 230px"
                    @blur="orderNoBlur"
                  ></el-input>
                </el-form-item>
                <span
                  style="line-height: 37px"
                  v-show="
                    (visibleType == 'add' || visibleType == 'toBeConfirmed') &&
                    addBaseForm.orderNo
                  "
                  ><a style="font-weight: 700">状态：</a>{{ orderStatus }}</span
                >
              </el-col>
              <el-col :span="10">
                <el-form-item label="物流单号:" prop="originalTrackNo">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{ addBaseForm.originalTrackNo }}</span
                  >
                  <el-input
                    v-else
                    v-model="addBaseForm.originalTrackNo"
                    size="small"
                    clearable
                    placeholder="请输入物流单号"
                    style="width: 250px"
                  ></el-input>
                </el-form-item>
                <span
                  v-if="visibleType == 'add' || visibleType == 'toBeConfirmed'"
                  class="iconbg-box"
                >
                  <i
                    style="line-height: 40px; cursor: pointer"
                    class="el-icon-search"
                    @click="originalTrackNoBlur"
                  ></i>
                </span>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="10">
                <el-form-item label="售后原因:" prop="reason">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{ addBaseForm.reason }}</span
                  >
                  <el-select
                    v-else
                    v-model="addBaseForm.reason"
                    placeholder="请选择售后原因"
                    clearable
                    size="small"
                    filterable
                    style="width: 230px"
                  >
                    <el-option
                      v-for="item in reasonOptions"
                      :key="item.id"
                      :label="item.reason"
                      :value="item.reason"
                    />
                  </el-select>
                </el-form-item>
                <i
                  v-show="
                    visibleType == 'add' || visibleType == 'toBeConfirmed'
                  "
                  style="line-height: 40px; cursor: pointer"
                  class="el-icon-setting"
                  @click="afterSalesReaSetting"
                ></i>
              </el-col>
              <el-col :span="10">
                <el-form-item label="责任部门:" prop="deptTo">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                  >
                    {{
                      addBaseForm.deptTo
                        ? addBaseForm.deptTo.join(",")
                        : addBaseForm.deptTo
                    }}
                  </span>
                  <el-select
                    v-else
                    v-model="addBaseForm.deptTo"
                    placeholder="请选择责任部门"
                    clearable
                    size="small"
                    filterable
                    multiple
                    style="width: 250px"
                  >
                    <el-option
                      v-for="item in departmentOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.label"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row v-show="addBaseForm.type == 'Redelivery'">
              <el-col :span="12">
                <el-form-item label="额外费用:" prop="redeliveryFee">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{addBaseForm.redeliveryFeeName}} &nbsp;&nbsp; {{ addBaseForm.redeliveryFee }} USD</span
                  >
                  <div v-else>
                    <el-select
                      v-model="addBaseForm.redeliveryFeeName"
                      placeholder="请选择"
                      size="small"
                      style="width: 90px;">
                      <el-option
                        v-for="item in afterRedeliveryList"
                        :key="item.dictValue"
                        :label="item.dictLabel"
                        :value="item.dictValue">
                      </el-option>
                    </el-select>
                    <el-input
                      v-model="addBaseForm.redeliveryFee"
                      size="small"
                      placeholder="请输入额外费用"
                      style="width: 230px;margin: 0 6px;"
                    ></el-input>
                    <span>USD</span>
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row
              v-show="
                addBaseForm.type == 'Resend' &&
                (visibleType == 'add' || visibleType == 'toBeConfirmed')
              "
            >
              <el-col :span="20">
                <el-form-item label="补发类型:" prop="resendType">
                  <el-radio v-model="addBaseForm.resendType" :label="1"
                    >免费补发（扣客户库存）</el-radio
                  >
                  <el-radio v-model="addBaseForm.resendType" :label="2"
                    >收费补发（全部费用）</el-radio
                  >
                  <el-radio v-model="addBaseForm.resendType" :label="3"
                    >客户自购产品免费补发（扣客户库存）</el-radio
                  >
                  <el-radio v-model="addBaseForm.resendType" :label="4"
                    >收费补发(部分收费)</el-radio
                  >
                </el-form-item>
              </el-col>
            </el-row>
            <!-- resend/收费补发（部分收费）/新增和待确认 -->
            <el-row
              v-show="
                addBaseForm.type == 'Resend' &&
                addBaseForm.resendType == 4 &&
                (visibleType == 'add' || visibleType == 'toBeConfirmed')
              "
            >
              <el-col :span="20">
                <el-form-item label="补发费用:" prop="resendFeeType">
                  <el-radio v-model="addBaseForm.resendFeeType" :label="1"
                    >只收产品费</el-radio
                  >
                  <el-radio v-model="addBaseForm.resendFeeType" :label="2"
                    >产品费+运费</el-radio
                  >
                  <el-radio v-model="addBaseForm.resendFeeType" :label="3"
                    >只收运费</el-radio
                  >
                  <el-radio v-model="addBaseForm.resendFeeType" :label="4"
                    >自定义费用</el-radio
                  >
                  <el-input
                    v-show="addBaseForm.resendFeeType == 4"
                    v-model="addBaseForm.resendFee"
                    size="small"
                    clearable
                    placeholder="请输入补发费用"
                    style="width: 140px"
                  ></el-input>
                  <span v-show="addBaseForm.resendFeeType == 4">{{
                    addBaseForm.resendFeeCurrency
                  }}</span>
                </el-form-item>
              </el-col>
            </el-row>
             <!-- resend/收费补发（部分收费）/待审核、已确认，已作废 -->
            <el-row
              v-if="
                visibleType !== 'add' &&
                visibleType !== 'toBeConfirmed' &&
                addBaseForm.type == 'Resend'
              "
            >
              <el-col :span="10">
                <el-form-item label="补发类型:" prop="resendType">
                  <span>{{ resendTypeText }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="10" v-if="addBaseForm.resendType == 4">
                <el-form-item label="补发费用:" prop="resendType">
                  <span style="margin-right: 20px">{{
                    resendFeeTypeText
                  }}</span>
                </el-form-item>
                <el-form-item v-if="addBaseForm.resendFeeType == 4">
                  <el-input
                    style="
                      display: inline-block;
                      width: 100px;
                      margin-right: 4px;
                    "
                    size="small"
                    :disabled="true"
                    v-model="addBaseForm.resendFee"
                  ></el-input>
                  <span>{{ addBaseForm.resendFeeCurrency }}</span>
                </el-form-item>
              </el-col>


               <!-- resend/客户自购产品免费补发(扣客户库存)/待审核、已确认，已作废 -->
              <el-col :span="10" v-if="addBaseForm.resendType == 3">
                <el-form-item label="是否退产品费:" prop="resendType">
                  <span style="margin-right: 10px">{{
                    addBaseForm.resendFeeType == 6 ? '退': '不退'
                  }}</span>
                </el-form-item>
                <el-form-item v-if="addBaseForm.resendFeeType == 6">
                  <el-input
                    style="
                      display: inline-block;
                      width: 100px;
                      margin-right: 4px;
                    "
                    size="small"
                    :disabled="true"
                    v-model="addBaseForm.resendProductFee"
                  ></el-input>
                  <span>{{ addBaseForm.resendFeeCurrency }}</span>
                </el-form-item>
              </el-col>


            </el-row>
            <!-- resend/客户自购产品免费补发(扣客户库存)/新增和待确认 -->
            <el-row
              v-show="
                addBaseForm.type == 'Resend' &&
                addBaseForm.resendType == 3 &&
                (visibleType == 'add' || visibleType == 'toBeConfirmed')
              "
            >
              <el-col :span="20">
                <el-form-item label="退产品费:" prop="resendFeeType">
                  <el-radio
                      v-for="(item, index) in afterSaleResendProFeeList"
                      :key="index"
                      v-model="addBaseForm.resendFeeType"
                      :label="item.dictValue"
                      >{{ item.dictLabel }}</el-radio
                    >
                    <el-input
                      v-show="addBaseForm.resendFeeType == 6"
                      v-model="addBaseForm.resendProductFee"
                      size="small"
                      clearable
                      placeholder="请输入费用"
                      style="width: 140px"
                    ></el-input>
                    <span v-show="addBaseForm.resendFeeType == 6">{{
                      addBaseForm.resendFeeCurrency
                    }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row v-show="addBaseForm.type == 'Refund'">
              <el-col :span="20">
                <el-form-item label="退款类型:" prop="refundType">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{
                      getDictLabel(
                        addBaseForm.refundType,
                        afterRefundTypeList,
                        "dictValue",
                        "dictLabel"
                      )
                    }}</span
                  >
                  <div v-else>
                    <el-radio
                      v-for="(item, index) in afterRefundTypeList"
                      :key="index"
                      v-model="addBaseForm.refundType"
                      :label="Number(item.dictValue)"
                      >{{ item.dictLabel }}</el-radio
                    >
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row v-show="addBaseForm.type == 'Refund'">
              <el-col :span="20">
                <el-form-item label="退库存:" prop="deductInventory">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{
                      getDictLabel(
                        addBaseForm.deductInventory,
                        afterSaleInvenList,
                        "dictValue",
                        "dictLabel"
                      )
                    }}</span
                  >
                  <div v-else>
                    <el-radio
                      v-for="(item, index) in afterSaleInvenList"
                      :key="index"
                      v-model="addBaseForm.deductInventory"
                      :label="item.dictValue"
                      >{{ item.dictLabel }}</el-radio
                    >
                  </div>
                </el-form-item>
              </el-col>
            </el-row>

            <!-- return 新增可设置是否退产品费 -->
            <el-row v-show="addBaseForm.type == 'Return'">
              <el-col :span="20">
                <el-form-item label="退产品费:" prop="returnType">
                  <span
                    v-if="
                      visibleType !== 'add' && visibleType !== 'toBeConfirmed'
                    "
                    >{{addBaseForm.returnType == 1? '不退产品费' : '退产品费'}}</span
                  >
                  <div v-else>
                    <el-radio
                      v-for="(item, index) in afterSaleReturnProFeeList"
                      :key="index"
                      v-model="addBaseForm.returnType"
                      :label="item.dictValue"
                      >{{ item.dictLabel }}</el-radio
                    >
                  </div>
                </el-form-item>
              </el-col>
            </el-row>



            <el-row class="noteStyle">
              <el-col :span="24">
                <el-form-item label="售后备注:" prop="desc">
                  <span
                    v-if="
                      visibleType == 'review' ||
                      visibleType == 'completed' ||
                      visibleType == 'canceled'
                    "
                    >{{ addBaseForm.note }}</span
                  >
                  <el-input
                    v-else
                    type="textarea"
                    v-model="addBaseForm.note"
                    :rows="3"
                    placeholder="请输入售后备注"
                  >
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row
              class="noteStyle"
              v-show="visibleType == 'review' || visibleType == 'completed'"
            >
              <el-col :span="24">
                <el-form-item label="审核备注:" prop="desc">
                  <span v-if="visibleType == 'completed'">{{
                    addBaseForm.reviewNote
                  }}</span>
                  <el-input
                    v-else
                    type="textarea"
                    v-model="addBaseForm.reviewNote"
                    :rows="3"
                    placeholder="请输入审核备注"
                  >
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
        <!-- 产品信息 -->
        <div
          class="proInfoCon"
          v-show="addBaseForm.type !== 'Redo' && addBaseForm.type !== 'Redo_Replace_Track' && addBaseForm.type !== 'Redo_Express_Forward' && addBaseForm.type !== 'Resend'"
        >
          <p class="dividerTitClass">
            <span class="blueIcon"></span>
            产品信息
          </p>
          <!-- <el-table :data="proInfoTableData"  style="width: 100%" show-summary> -->
          <el-table
            :data="addBaseForm.items"
            style="width: 100%"
            show-summary
            :summary-method="getSummaries"
          >
            <el-table-column
              label="仓库SKU"
              align="center"
              prop="stockSku"
              width="180"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              label="平台SKU"
              align="center"
              prop="platformSku"
              min-width="200"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              label="产品名称"
              align="center"
              prop="title"
              min-width="220"
              :show-overflow-tooltip="true"
            />
            <el-table-column
              label="数量"
              align="center"
              prop="quantity"
              width="120"
            >
              <template slot-scope="scope">
                <el-input
                  :disabled="
                    visibleType == 'review' ||
                    visibleType == 'canceled' ||
                    visibleType == 'completed'
                  "
                  size="small"
                  v-model="scope.row.quantity"
                ></el-input>
              </template>
            </el-table-column>
            <!-- 产品信息--return--是否退产品费 -->
            <el-table-column
              label="是否退产品费"
              v-if="addBaseForm.type == 'Return' && addBaseForm.returnType == 2"
              align="center"
              prop="returnType"
              width="140"
            >
              <template slot="header" slot-scope="scope">
                <span style="margin-right: 4px;">是否退产品费</span>
                <el-button type="text" size="small" @click="handleCheckAll">全选</el-button>
              </template>
              <template slot-scope="scope">
                  <el-checkbox
                      v-model="scope.row.needRefund"
                      :disabled="
                      visibleType == 'review' ||
                      visibleType == 'canceled' ||
                      visibleType == 'completed'
                    "
                  ></el-checkbox>
              </template>
            </el-table-column>
            <el-table-column
              label="退款数量"
              v-if="addBaseForm.type == 'Refund' && addBaseForm.refundType == 5"
              align="center"
              prop="refundQuantity"
              width="120"
            >
              <template slot-scope="scope">
                <el-input
                  :disabled="
                    visibleType == 'review' ||
                    visibleType == 'canceled' ||
                    visibleType == 'completed'
                  "
                  size="small"
                  v-model="scope.row.refundQuantity"
                ></el-input>
              </template>
            </el-table-column>
            <el-table-column
              label="是否退运费"
              v-if="addBaseForm.type == 'Refund' && addBaseForm.refundType == 5"
              align="center"
              prop="needRefundFreight"
              width="100"
            >
              <template slot-scope="scope">
                <el-checkbox
                  :disabled="
                    visibleType == 'review' ||
                    visibleType == 'canceled' ||
                    visibleType == 'completed' ||
                    !scope.row.refundQuantity ||
                    Number(scope.row.refundQuantity) == 0
                  "
                  v-model="scope.row.needRefundFreight"
                ></el-checkbox>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <!-- 订单信息变更 -->
        <div v-show="addBaseForm.type == 'Redo' || addBaseForm.type == 'Redo_Replace_Track' || addBaseForm.type == 'Redo_Express_Forward'">
          <p class="dividerTitClass">
            <span class="blueIcon"></span>
            产品信息
          </p>
          <div style="padding: 4px 20px 20px 50px">
            <!-- <el-button
              v-show="visibleType == 'add' || visibleType == 'toBeConfirmed'"
              type="primary"
              plain
              size="mini"
              style="margin: 0 0 15px 0"
              @click="addPro"
              >添加商品</el-button
            >
            <el-table
              :data="updateProTableData"
              style="width: 100%; margin-bottom: 30px"
              show-summary
              :summary-method="getSummaries"
            >
              <el-table-column
                label="仓库SKU"
                align="center"
                prop="stockSku"
                min-width="200"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="平台SKU"
                align="center"
                prop="platformSku"
                width="220px"
                :show-overflow-tooltip="true"
              />
              <el-table-column
                label="产品名称"
                align="center"
                prop="productName"
                min-width="220"
                :show-overflow-tooltip="true"
              />
              <el-table-column label="数量" align="center" prop="quantity">
                <template slot-scope="scope">
                  <el-input
                    :disabled="
                      visibleType == 'review' ||
                      visibleType == 'canceled' ||
                      visibleType == 'completed'
                    "
                    size="small"
                    v-model="scope.row.quantity"
                  ></el-input>
                </template>
              </el-table-column>
              <el-table-column
                label="操作"
                align="center"
                min-width="100"
                v-if="visibleType == 'add' || visibleType == 'toBeConfirmed'"
              >
                <template slot-scope="scope">
                  <el-button
                    type="text"
                    size="mini"
                    @click="handleCancelNowPro(scope.$index, scope.row)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table> -->
            <p
              style="display: flex; align-items: center; margin: 20px 0 30px 0"
              v-show="addBaseForm.type == 'Redo' || addBaseForm.type == 'Redo_Replace_Track' || addBaseForm.type == 'Redo_Express_Forward'"
            >
              <span style="width: 60px; margin-right: 10px">地址信息</span>
              <el-input
                :disabled="
                  visibleType == 'review' ||
                  visibleType == 'canceled' ||
                  visibleType == 'completed'
                "
                size="small"
                v-model="addBaseForm.address"
                placeholder="填写需要更换的地址"
              ></el-input>
            </p>
            <p
              style="display: flex; align-items: center; margin: 20px 0 30px 0"
              v-show="addBaseForm.type == 'Redo' || addBaseForm.type == 'Redo_Replace_Track' || addBaseForm.type == 'Redo_Express_Forward'"
            >
              <span style="width: 60px; margin-right: 10px">渠道提示</span>
              <el-input
                :disabled="
                  visibleType == 'review' ||
                  visibleType == 'canceled' ||
                  visibleType == 'completed'
                "
                size="small"
                v-model="addBaseForm.shippingMethod"
                placeholder="填写需要更换的渠道"
              ></el-input>
            </p>
          </div>
        </div>
        <!-- 操作日志/相关单据 -->
        <div v-show="visibleType !== 'add'">
          <p class="dividerTitClass1" style="position: relative">
            <span class="blueIcon" style="margin-bottom: 13px"></span>
            <span class="tabspan" @click="changeTab(1)">操作日志</span>
            <span
              class="tabspan"
              @click="changeTab(2)"
              v-show="visibleType == 'review' || visibleType == 'completed'"
              >相关单据</span
            >
            <span
              class="blueBottom"
              :class="{ moveL: moveLCondition, moveR: moveRCondition }"
            ></span>
          </p>
          <el-table :data="operationLogList" v-if="tabId == 1">
            <el-table-column label="操作人" prop="operateBy" align="center" />
            <el-table-column
              label="操作内容"
              prop="content"
              align="center"
              min-width="220"
              :show-overflow-tooltip="true"
            />
            <el-table-column label="操作时间" prop="gmtCreate" align="center" />
          </el-table>
          <el-table :data="relatedDocumentsList" v-if="tabId == 2">
            <el-table-column label="单据类型" prop="type" align="center" />
            <el-table-column label="单据号" prop="number" align="center" />
            <el-table-column label="单据信息" prop="detail" align="center" />
            <el-table-column label="状态" prop="statusDesc" align="center" />
          </el-table>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="addAfterSalesVisible = false">返回列表</el-button>
        <el-button
          type="primary"
          v-show="visibleType == 'toBeConfirmed'"
          @click="singleCancel(addBaseForm.id)"
          >作废</el-button
        >
        <el-button
          type="primary"
          v-show="visibleType == 'add'"
          @click="creatAfterSales('baseInfoRuleFormRef')"
          >创建售后单</el-button
        >
        <el-button
          type="primary"
          v-show="visibleType == 'toBeConfirmed' || visibleType == 'add'"
          @click="confirmAfterSales()"
          >确认售后单</el-button
        >
        <el-button
          type="primary"
          v-show="visibleType == 'review'"
          @click="reviewHandle()"
          >财务审核</el-button
        >
      </span>
    </el-dialog>
    <!-- 选择产品弹窗 -->
    <el-dialog
      :visible.sync="selectProVisible"
      width="60%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">选择产品</span>
      </template>
      <div>
        <el-form
          :inline="true"
          label-width="98px"
          ref="selectProFormRef"
          :model="selectProForm"
        >
          <el-form-item label="产品名称" prop="productName">
            <el-input
              v-model="selectProForm.productName"
              placeholder="请输入产品名称"
              clearable
              size="small"
              @keyup.enter.native="selectProQuery"
            />
          </el-form-item>
          <!-- <el-form-item label="虚拟SKU" prop="platformSku">
          <el-input v-model="selectProForm.platformSku" placeholder="请输入虚拟SKU编码" clearable size="small" @keyup.enter.native="selectProQuery"/>
        </el-form-item> -->
          <el-form-item label="仓库SKU" prop="stockSku">
            <el-input
              v-model="selectProForm.stockSku"
              placeholder="请输入库存SKU"
              clearable
              size="small"
              @keyup.enter.native="selectProQuery"
            />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              icon="el-icon-search"
              size="mini"
              @click="selectProQuery"
              >搜索</el-button
            >
          </el-form-item>
        </el-form>
        <el-table
          :data="selectProTableData"
          style="width: 100%"
          @selection-change="handleSelectionPro"
          ref="tableRef"
        >
          <el-table-column type="selection" width="55"></el-table-column>
          <el-table-column
            label="仓库SKU"
            align="left"
            prop="stockSku"
            width="300"
            :show-overflow-tooltip="true"
          />
          <!-- <el-table-column label="虚拟SKU/平台SKU" align="center" prop="platformSku" min-width="150" :show-overflow-tooltip="true"/> -->
          <el-table-column
            label="产品名称"
            align="left"
            prop="productName"
            min-width="150"
            :show-overflow-tooltip="true"
          />
          <!-- <el-table-column label="数量" align="center" prop="quantity"/> -->
        </el-table>
        <!-- 分页 -->
        <pagination
          v-show="selectProTotal > 0"
          :total="selectProTotal"
          :page.sync="selectProForm.current"
          :limit.sync="selectProForm.size"
          @pagination="selectProQuery"
        />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="selectProVisible = false"
          >取 消</el-button
        >
        <el-button type="primary" size="small" @click="moveSelectedToTarget"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 售后原因设置弹窗 -->
    <el-dialog
      :visible.sync="afterSalesReaVisible"
      width="30%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">售后原因设置</span>
      </template>
      <div>
        <el-input
          type="textarea"
          placeholder="请输入售后原因"
          :rows="4"
          v-model="reasons"
        ></el-input>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="afterSalesReaVisible = false" size="small"
          >取 消</el-button
        >
        <el-button type="primary" @click="updateReason()" size="small"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 订单号确认弹窗 -->
    <el-dialog
      :visible.sync="orderConfirmVisible"
      width="26%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">售后订单确认</span>
      </template>
      <div style="margin-left: 20px">
        <p>该平台交易号关联多个订单号，请选择对应的售后订单</p>
        <el-radio-group
          v-model="selectedOrderId"
          @change="orderIdSelectedChange"
        >
          <el-radio
            v-for="(option, index) in orderOptions"
            :key="index"
            :label="option.id"
            class="vertical-radio"
          >
            {{ option.orderNo }}
          </el-radio>
        </el-radio-group>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="orderConfirmVisible = false" size="small"
          >取 消</el-button
        >
        <el-button type="primary" size="small" @click="orderNoConfirm()"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 自动创建单据提示确认弹窗 -->
    <el-dialog
      :visible.sync="createDocVisible"
      width="30%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">自动创建单据提示</span>
      </template>
      <div>
        <p v-show="modalTypeSelect == '入库任务'">
          {{
            afterSaleType
          }}类型售后单可在马帮TMS自动创建入库任务，请确认是否要创建？
        </p>
        <div v-show="modalTypeSelect == '退货单'">
          <p>
            {{ afterSaleType }}类型售后单可在马帮TMS自动创建退货单,
            请确认是否要创建？
          </p>
          <div style="margin: 20px 0 15px 0">
            <p>退包类型：</p>
            <el-radio v-model="confirmParams.returnTypeId" label="1"
              >物流退包</el-radio
            >
            <el-radio v-model="confirmParams.returnTypeId" label="2"
              >买家退货</el-radio
            >
          </div>
          <div>
            <p>商品处理建议：</p>
            <el-radio-group v-model="confirmParams.itemStatus">
              <el-radio
                v-for="item in proAdviseOptions"
                :key="item.value"
                :label="item.value"
                style="margin-bottom: 15px"
              >
                {{ item.label }}
              </el-radio>
            </el-radio-group>
          </div>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelCreateSelect()" size="small">不创建</el-button>
        <el-button @click="confirmCreateSelect()" type="primary" size="small"
          >创 建</el-button
        >
      </span>
    </el-dialog>
    <!-- 操作订单提示弹窗（拦截补发重发） -->
    <el-dialog
      :visible.sync="operateOrderVisible"
      width="30%"
      :close-on-click-modal="false"
    >
      <template slot="title">
        <span style="font-size: 16px">操作订单提示</span>
      </template>
      <p>{{ modalText }}</p>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancelInfoType()" size="small">取 消</el-button>
        <el-button type="primary" size="small" @click="confirmInfoType()"
          >确 定</el-button
        >
      </span>
    </el-dialog>
    <!-- 导入售后弹窗 -->
    <el-dialog
      title="导入售后"
      :visible.sync="importAfterSalesVisible"
      width="40%"
      custom-class="import-dialog"
    >
      <div>
        <el-form label-width="86px" :model="importForm">
          <el-form-item label="注意：">
            请下载指定excel模板
            <span
              style="
                color: #409eff;
                cursor: pointer;
                margin-left: 12px;
                font-size: 14px;
              "
              @click="downloadTemplate"
              >《下载导入模板》</span
            >
            导入
          </el-form-item>
          <el-form-item label="客户：" prop="merchantCode">
            <el-select
              v-model="importForm.merchantId"
              placeholder="请选择客户"
              clearable
              filterable
              size="small"
            >
              <el-option
                v-for="item in merchantOptions"
                :key="item.id"
                :label="item.cusCode"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="上传文件：">
            <el-upload
              :auto-upload="false"
              :limit="1"
              accept=".xls, .xlsx"
              ref="uploadRef"
              :headers="headers"
              :file-list="fileList"
              :on-change="handleChange"
              :http-request="uploadFileRequest"
              :show-file-list="false"
              :action="uploadFileUrl"
              :multiple="false"
            >
              <i class="el-icon-upload"></i>
              <div class="el-upload__text"><em>点击上传</em></div>
              <!-- <div class="el-upload__tip" slot="tip">只能上传xls/xlsx文件</div> -->
            </el-upload>
          </el-form-item>
          <div v-show="importAns.successNum >= 0">
            <span class="blueIcon" style="margin-bottom: 13px"></span>
            <p style="display: inline-block; vertical-align: top">
              <span style="display: inline-block; font-weight: 700"
                >上传结果：</span
              >
              ( 成功导入：
              <strong style="color: #67c23a">
                {{ importAns.successNum }}</strong
              >
              条; 失败导入：
              <strong style="color: #f56c6c"> {{ importAns.failedNum }}</strong>
              条 )
            </p>
          </div>
          <div v-show="importAns.failedNum > 0">
            <span class="blueIcon" style="margin-bottom: 13px"></span>
            <p
              style="
                display: inline-block;
                font-weight: 700;
                vertical-align: top;
              "
            >
              失败明细：
            </p>
            <div class="failedDetail">
              <div v-for="item in importAns.failedDetails">
                <p style="color: #f56c6c; padding-left: 20px">{{ item }}</p>
              </div>
            </div>
          </div>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="importAfterSalesVisible = false"
          >关闭</el-button
        >
        <el-button
          v-show="isShowImportBtn"
          type="primary"
          size="small"
          @click="confirmImport"
          >确认导入</el-button
        >
      </span>
    </el-dialog>
    <!-- 导入新单号 -->
    <updateNewFollInfo
      :show.sync="updateNewFollInfoObj.show"
    ></updateNewFollInfo>
    <!-- 易仓导入售后-->
    <uploadAfterSales :show.sync="uploadAfterSalesObj.show"></uploadAfterSales>
    <!-- 聚水潭导入售后-->
    <uploadAfterSalesJST
      :show.sync="uploadAfterSalesObjJST.show"
      :afterRedeliveryList="afterRedeliveryList"
    ></uploadAfterSalesJST>
    <!--标发状态-->
    <el-dialog
      :visible.sync="fulFillModelInfo.show"
      :width="fulFillModelInfo.width"
      :title="fulFillModelInfo.title"
      :close-on-click-modal="false"
      @close="handleManualLabelingSubmit(false)"
    >
      <el-form ref="form" :model="fulFillModelInfo.formData" label-width="80px">
        <el-form-item>
          <el-radio-group
            v-model="fulFillModelInfo.formData.changedFulfillStatus"
          >
            <el-radio :label="'DF'">暂不处理</el-radio>
            <el-radio :label="'FS'">标发成功</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div class="fulfillbox-footer">
        <el-button
          type="primary"
          size="mini"
          @click="handleManualLabelingSubmit(true)"
          >确 定</el-button
        >
        <el-button size="mini" @click="handleManualLabelingSubmit(false)"
          >取 消</el-button
        >
      </div>
    </el-dialog>
    <!--    批量查询订单号-->
    <mulAfterSearchDialog
      mulTitle="批量查询"
      :show.sync="mulSearchDialogData.show"
      @save="saveMulSearch"
    ></mulAfterSearchDialog>
  </div>
</template>

<script>
import {
  listAfterSalesApi,
  listAfterSalesReasonApi,
  updateAfterSalesReasonApi,
  afterSalesReasonConApi,
  cancelAfterSalesApi,
  reviewAfterSalesApi,
  exportAfterSalesApi,
  createOrUpdateAfterSalesApi,
  getCustomerByStoreId,
  getOrderListByTradeNoApi,
  getOrderDetailApi,
  getInventoryApi,
  getAfterSalesDetailApi,
  getModalTypeApi,
  confirmAfterSalesApi,
  importExcelApi,
  downloadExcelApi,
  updateTrackNoApi,
  updateFulfillStatus,
  updateFinancialComment,
  getDeptToList,
  reFulfillByIdsByhandle,
  selectByUserDeptNameApi,
  calcProductFeeApi,
} from "@/api/afterSalesManage/afterSales";
import {
  listMerchantApi,
  listStoreApi,
  getListStoreApiByKey,
  listCurrencyApi
} from "@/api/pub/pubApi";
import editableCell from "@/components/PageComponents/editableCell.vue";
import { getToken } from "@/utils/auth";
import updateNewFollInfo from "@/views/afterSalesManage/components/updateNewFollInfo.vue";
import uploadAfterSales from "@/views/afterSalesManage/components/uploadAfterSales.vue";
import uploadAfterSalesJST from "@/views/afterSalesManage/components/uploadAfterSalesJST.vue";
import mulAfterSearchDialog from "@/views/afterSalesManage/components/mulAfterSearchDialog.vue";

// import NProgress from 'nprogress'
// import 'nprogress/nprogress.css'

// NProgress.configure({ showSpinner: false })

export default {
  name: "AfterSales",
  data() {
    return {
      afterSaleInvenList: [], // 退库存字典
      fulFillModelInfo: {
        show: false,
        title: "手动处理标发",
        width: "30%",
        formData: {
          changedFulfillStatus: ""
        },
        rowItem: null
      }, // 标发处理弹框信息
      fulfillStatusOptions: [], // 标发状态下拉列表
      fulFillImgObj: {
        // WF: require("../../../assets/images/afterSalesManageStatus/afiocn_wait.png"), //等待标发
        FS: require("../../../assets/images/afterSalesManageStatus/aficon_success.png"), //标发成功
        FF: require("../../../assets/images/afterSalesManageStatus/aficon_err.png"), //标发失败
        DF: require("../../../assets/images/afterSalesManageStatus/aficon_nyet.png") //不处理
      },
      remarksList: [], // 备注列表下拉项
      tableHeight: 100,
      isSeniorFlg: true, // 是否展开高级搜索
      formLoading: false, // 表单加载
      _isFillingDetail: false, // 详情数据回填中，跳过 watch 自动计算
      storeLoading: false, // 店铺下拉加载
      loading: false, // 加载
      total: 0, // 总条数
      pageSizes: [100, 200, 300, 500],
      queryParams: {
        // 查询参数
        current: 1,
        size: 100,
        ids: "",
        cusIds: "",
        deptTo: "",
        gmtCreateAfter: "",
        gmtCreateBefore: "",
        reason: "",
        reviewAtAfter: "",
        reviewAtBefore: "",
        reviewNote: "",
        storeCodeName: "",
        type: "",
        codeType: "outerOrderNo", // 搜索选择单号类型传值字段
        codeValue: "",
        status: "", // 列表状态
        fulfillStatus: "", //标发状态
        operatorUserIdList: "", // 操作人
        financeUserIdList: "", // 财务操作人（与列表/导出请求体字段名一致）
        bsUserIdList: "" // BS操作人（与列表/导出请求体字段名一致）
      },
      cloneQueryParams: {},
      selectNumLabel: "平台交易单号", // 搜索选择单号label值
      // 搜索选择客户下拉数据
      merchantOptions: [],
      selectNumTypes: [
        { label: "平台交易单号", command: "outerOrderNo" },
        { label: "订单号", command: "orderNo" },
        { label: "售后单号", command: "afterSaleOrderNo" },
        { label: "旧物流单号", command: "origionalTrackNo" },
        { label: "新物流单号", command: "trackNo" }
      ], // 搜索选择单号类型下拉数据
      typeOptions: [
        // { value: "Refund", label: "Refund" },
        // { value: "Redelivery", label: "Redelivery" },
        // { value: "Return", label: "Return" },
        // { value: "Resend", label: "Resend" },
        // { value: "Redo", label: "Redo" }
      ], // 售后类型
      afterRefundTypeList: [], // 售后退款类型
      storeOptions: [], // 店铺列表下拉数据
      storeOptionsByOrigin: [], // 店铺列表源
      departmentOptions: getDeptToList(), // 责任部门列表下拉数据
      reasonOptions: [], // 售后原因列表下拉数据
      dateRange1: [], // 登记时间
      dateRange2: [], // 确认时间
      activeName: "all", // tab切换
      afterSalesList: [], // 售后列表数据
      multipleSelection: [], // 多选数据

      multipleSelecRows: [], // 多选数据
      multipleSelecNos: [], // 选中单号
      isMousedownTable: false, //是否按下表格
      currentEnterRow: null, //当前移入的行数据

      mulCancelVisible: false, // 作废弹窗
      examineVisible: false, // 审核弹窗
      mulConfirmVisible: false, // 批量确认弹窗
      addAfterSalesVisible: false, // 新增 详情 弹窗
      orderConfirmVisible: false, // 订单确认弹窗
      selectProVisible: false, // 选择产品弹窗
      createDocVisible: false, // 自动创建单据提示弹窗
      operateOrderVisible: false, // 操作订单提示弹窗
      importAfterSalesVisible: false, // 导入售后单弹窗
      afterSalesReaVisible: false, // 售后原因设置
      mulConfirmTableData: [], // 批量确认弹窗表格数据
      active: 0, // 步骤条当前步骤
      addBaseForm: {
        address: "", // 地址备注
        afterSaleOrderNo: "", // 售后单号
        deptTo: [],
        id: "", //售后单id
        items: [], //产品明细
        merchantCode: "",
        merchantId: "",
        note: "",
        orderNo: "",
        outerOrderNo: "", // 平台交易号
        reason: "",
        shippingMethod: "", // 物流渠道
        storeCodeName: "",
        storeId: "",
        trackNo: "",
        type: "", // 售后类型
        status: "",
        reviewNote: "",
        redeliveryFee: 7.5,
        refundType: 1, //退款类型
        deductInventory: false, // 退库存
        // needRefundFreight: '', // 是否需要退款运费
        resendFeeType: 1, // resend补发费用类型/客户自购的是否退产品费
        resendType: 1, // 补发类型
        resendFee: 0, // 补发费用
        resendFeeCurrency: "USD", // 补发费用币种
        hasOriginalTrack: false,
        originalTrackNo: "",
        returnType: 1, // return 是否退产品费
        resendProductFee: 0, // resend退的产品费
        redeliveryFeeName:'重派费', // 额外收费 费用类型
      }, // 新增基础信息表单数据
      baseInfoRules: {
        type: [{ required: true, message: "请选择售后类型", trigger: "blur" }],
        deptTo: [
          { required: true, message: "请选择责任部门", trigger: "blur" }
        ],
        reason: [
          { required: true, message: "请选择售后原因", trigger: "blur" }
        ],
        outerOrderNo: [
          { required: true, message: "请填写交易单号", trigger: "blur" }
        ],
        orderNo: [{ required: true, message: "请填写订单号", trigger: "blur" }],
        storeId: [{ required: true, message: "请选择店铺", trigger: "blur" }],
        redeliveryFee: [
          { required: false, message: "请输入额外费用", trigger: "blur" }
        ],
        refundType: [
          { required: false, message: "请选择退款类型", trigger: "blur" }
        ],
        resendFeeType: [
          { required: false, message: "请选择补发费用类型", trigger: "blur" }
        ],
        resendType: [
          { required: false, message: "请选择补发类型", trigger: "blur" }
        ],
        deductInventory: [
          { required: true, message: "请选择是否退库存", trigger: "change" }
        ]
      }, // 新增基础信息表单验证规则
      proInfoTableData: [], // 产品信息表格数据
      updateProTableData: [], // 更新产品信息表格数据
      selectProForm: {
        current: 1,
        size: 10,
        platformSku: "",
        stockSku: "",
        productName: "",
        merchantId: "" // 商户ID
      }, // 选择产品表单数据
      selectProTotal: 2, // 选择产品表格数据总条数
      selectProTableData: [], // 选择产品表格数据
      reasons: "", // 售后原因更新字段
      operationLogList: [], // 操作日志列表
      relatedDocumentsList: [], // 相关单据列表
      moveLCondition: false,
      moveRCondition: false,
      tabId: 1, // 操作日志和相关单据的自定义ID
      selectedOrderId: "", // 平台交易号关联的多订单中选中的订单
      orderOptions: [], // 通过平台交易号获取的多订单下拉选择数据
      proAdviseOptions: [
        { value: "1", label: "丢弃" },
        { value: "2", label: "重新上架" },
        { value: "3", label: "设置残次品" },
        { value: "0", label: "待定" },
        { value: "4", label: "待检验" }
      ],
      modalText: "", // 提示内容
      afterSaleType: "", // 提示弹窗类型字段
      modalType: "", // 弹窗类型  选择还是提示
      modalTypeSelect: "", // 退货单还是入库任务
      ids: "", // 作废id
      reviewRemarkForm: {
        ids: "",
        reviewNote: "",
        bznr: "" // 备注内容
      },
      visibleType: "", // 弹窗类型add/toBeConfirmed/review
      numberParams: {
        orderNo: "",
        outerOrderNo: "",
        storeId: "",
        trackNo: "",
        originalTrackNo: ""
      }, // 根据交易单号或者订单号查询订单号物流单号或者交易单号物流单号
      orderStatus: "", // 订单状态
      hasAfterSaleDoc: false, // 是否有售后单
      createAndUpdate: {
        afterSaleOrderNo: "",
        status: "",
        address: "",
        deptTo: "",
        id: "",
        items: [],
        merchantCode: "",
        merchantId: "",
        note: "",
        orderNo: "",
        outerOrderNo: "",
        reason: "",
        shippingMethod: "",
        storeCodeName: "",
        storeId: "",
        trackNo: "",
        type: ""
      }, // 创建更新售后单提交对象
      selectedRows: [],
      confirmParams: {
        id: "",
        itemStatus: "", // 自动创建退货单商品处理建议
        returnTypeId: "", // 退包类型
        needToCreateDoc: "" // 是否创建单据
      }, // 确认售后单参数
      madolNum: "", // 类型弹窗个数
      isVerify: "", // 是否需要验证
      scrollPosition: 0,
      uploadFileUrl: process.env.VUE_APP_BASE_API + "/admin/afterSale/import", // 上传服务器地址
      headers: {
        Token: getToken()
      },
      importForm: {
        merchantId: ""
      },
      importAns: {
        successNum: -1,
        failedNum: -1,
        failedDetails: []
      },
      fileList: [],
      isShowImportBtn: true, //导入按钮是否显示
      updateNewFollInfoObj: {
        show: false
      }, // 导入新单号弹框
      uploadAfterSalesObj: {
        show: false
      }, // 易仓售后导入-横板
      uploadAfterSalesObjJST: {
        show: false
      }, // 聚水潭售后导入-横板

      editableRow: null,
      typeColor: {
        Refund: "#ff8ba0",
        Redelivery: "blue",
        Return: "green",
        Resend: "green",
        Redo: "green"
      },
      clearFlag: 0,
      mulSearchDialogData: {
        show: false
      },
      operatorOptions: [], // 操作人员列表（部门：操作）
      operatorOptionsFinance: [], // 财务部门人员
      operatorOptionsBs: [], // BS 下拉：业务维护1组 + 业务维护2组 接口结果合并
      financeOperatorLoaded: false, // 财务人员接口是否已返回（返回后才展示含「无财务」的选项）
      bsOperatorLoaded: false, // BS 人员接口是否已返回
      afterSaleReturnProFeeList: [
        { dictValue: 1, dictLabel: "不退产品费" },
        { dictValue: 2, dictLabel: "退产品费" }
      ], // return退产品费选项
      afterSaleResendProFeeList: [
        { dictValue: 5, dictLabel: "不退产品费" },
        { dictValue: 6, dictLabel: "退产品费" }
      ], // Resend退产品费选项
      afterRedeliveryList: [] // 额外收费项目下拉List
    };
  },
  components: {
    editableCell,
    updateNewFollInfo,
    uploadAfterSales,
    uploadAfterSalesJST,
    mulAfterSearchDialog
  },
  computed: {
    statusText() {
      switch (this.addBaseForm.status) {
        case "1":
          return "待确认";
        case "2":
          return "待审核";
        case "3":
          return "已完成";
        case "4":
          return "已作废";
      }
    },
    // 补发类型
    resendTypeText() {
      switch (this.addBaseForm.resendType) {
        case 1:
          return "免费补发（扣客户库存）";
        case 2:
          return "收费补发（全部费用）";
        case 3:
          return "客户自购产品免费补发（扣客户库存）";
        case 4:
          return "收费补发(部分收费)";
      }
    },
    resendFeeTypeText() {
      switch (this.addBaseForm.resendFeeType) {
        case 1:
          return "只收产品费";
        case 2:
          return "产品费+运费";
        case 3:
          return "只收运费";
        case 4:
          return "自定义费用";
        default:
          return;
      }
    },
    /** 财务下拉：接口返回后才渲染选项；第一项固定「无财务」userId=0 */
    financeSelectOptions() {
      if (!this.financeOperatorLoaded) return [];
      return [
        { userId: 0, nickName: "无财务" },
        ...(this.operatorOptionsFinance || [])
      ];
    },
    /** BS 下拉：接口返回后才渲染选项；第一项固定「无BS」userId=0 */
    bsSelectOptions() {
      if (!this.bsOperatorLoaded) return [];
      return [
        { userId: 0, nickName: "无BS" },
        ...(this.operatorOptionsBs || [])
      ];
    }
  },

  watch: {
    activeName(val) {
      this.queryParams.status = val === "all" ? "" : val;
    },
    "addBaseForm.resendType": function (newVal) {
      if (newVal == 4) {
        this.baseInfoRules.resendFeeType[0].required = true;
      } else {
        this.baseInfoRules.resendFeeType[0].required = false;
      };

      if (this.visibleType === 'add') {
        // 根据 resendType 设置默认的 resendFeeType
        if (newVal === 3) {
          this.addBaseForm.resendFeeType = 5;
        } else if (newVal === 4) {
          this.addBaseForm.resendFeeType = 1;
        };
      };


    },
    "reviewRemarkForm.bznr": function (newVal, oldVal) {
      let str = "";
      if (newVal) {
        this.remarksList.forEach(e => {
          if (e.dictValue === newVal) {
            str = e.dictLabel;
          }
        });
        this.reviewRemarkForm.reviewNote = str;
      } else {
        this.reviewRemarkForm.reviewNote = "";
      }
    },
    orderStatus: {
      handler(newVal, oldVal) {
        // 当售后类型选择Refund，未发货订单，默认选择【退库存】，已发货订单，默认选择【不退库存】
        if (
          this.addBaseForm.type === "Refund" &&
          newVal &&
          newVal === "已发货"
        ) {
          this.addBaseForm.deductInventory = false;
        }
        if (
          this.addBaseForm.type === "Refund" &&
          newVal &&
          !["已发货"].includes(newVal)
        ) {
          this.addBaseForm.deductInventory = true;
        }
      },
      deep: true,
      immediate: true
    },

    "addBaseForm.resendFeeType": function(newVal, oldVal) {
      // 详情回填过程中不触发重新计算，只有用户手动切换时才调用
      if (this._isFillingDetail) return;
      if (
        (this.visibleType === 'add' || this.visibleType === 'toBeConfirmed') &&
        this.addBaseForm.resendType === 3 &&
        newVal == 6
      ) {
        this.calculateResendProductFee();
      }
    },
  },
  activated() {
    let params = this.$route.query;
    console.log('售后请求参数:', params)
    if (params.cusId) {
      this.queryParams.cusIds = [params.cusId];
      this.queryParams.hasNewTrack = '1'
      this.isSeniorFlg = false;
      this.handleClick({name: params.status})
      this.$nextTick(() => {
        this.$router.replace({
          query: {}
        });
      })
    } else if (params.orderNos) {
      this.queryParams.codeType = "orderNo";
      this.selectNumLabel = "订单号";
      this.queryParams.codeValue = params.orderNos;
      if (params.afterSaleTypes) {
        this.queryParams.type = params.afterSaleTypes.split(",");
      }
      this.handleQuery();
      this.$nextTick(() => {
        this.$router.replace({
          query: {}
        });
      })
    }
  },
  methods: {
    // 回车批量（订单号，平台交易号支持多选）
    mulHandleQuery(val) {
      if (!val) {
        this.mulSearchDialogData.show = true;
      } else {
        this.handleQuery();
      }
    },
    saveMulSearch(data) {
      this.queryParams.codeValue = data.replace(/[，\n]/g, ",");
      this.handleQuery();
      this.mulSearchDialogData.show = false;
    },

    getTrackNoStyle(trackNo) {
      return trackNo
        ? {
            display: "inline-block",
            width: "160px",
            overflow: "hidden",
            textOverflow: "ellipsis",
            verticalAlign: "bottom"
          }
        : {};
    },
    // arraysToStrings(obj) {
    //   debugger
    //     const result = {}
    //     Object.keys(obj).forEach(key => {
    //       if (Array.isArray(obj[key])) {
    //         result[key] = obj[key].join(',')
    //       } else {
    //         result[key] = obj[key]
    //       }
    //     })
    //     return result
    //   },
    // arraysToStrings(obj) {
    //   debugger
    //     const result = {}
    //     Object.keys(obj).forEach(key => {
    //       if (Array.isArray(obj[key])) {
    //         result[key] = obj[key].join(',')
    //       } else {
    //         result[key] = obj[key]
    //       }
    //     })
    //     return result
    //   },
    // 查询售后列表
    getList() {
      if (!this.dateRange1) {
        this.queryParams.gmtCreateBefore = "";
        this.queryParams.gmtCreateAfter = "";
        this.dateRange1 = [];
      } else if (!this.dateRange2) {
        this.queryParams.reviewAtBefore = "";
        this.queryParams.reviewAtAfter = "";
        this.dateRange2 = [];
      } else {
        this.queryParams.gmtCreateBefore = this.dateRange1[0];
        this.queryParams.gmtCreateAfter = this.dateRange1[1];
        this.queryParams.reviewAtBefore = this.dateRange2[0];
        this.queryParams.reviewAtAfter = this.dateRange2[1];
      }
      this.loading = true;
      listAfterSalesApi(this.buildAfterSalesListParams()).then(res => {
        this.afterSalesList = res.data.records;
        this.afterSalesList.forEach(item => {
          this.$set(item, "isEditing", false);
        });
        this.total = parseInt(res.data.total);
        this.loading = false;
      });
    },
    // 店铺远程检索
    remoteMethod(query) {
      if (query !== "") {
        if (this.storeOptionsByOrigin.length > 0) {
          this.storeOptions = this.storeOptionsByOrigin.filter(item =>
            item.codeName.toLowerCase().includes(query.toLowerCase())
          );
        } else {
          this.storeOptions = [];
        }
      } else {
        this.storeOptions = [];
      }
    },
    // 获取店铺列表
    getStoreOptions() {
      listStoreApi().then(res => {
        this.storeOptionsByOrigin = res.data;
      });
    },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 获取货币
    getCurrencyOptions(id) {
      listCurrencyApi(id).then(res => {
        this.addBaseForm.resendFeeCurrency = res.data;
      });
    },
    // 获取售后原因下拉列表
    getReasonOptions() {
      listAfterSalesReasonApi().then(res => {
        this.reasonOptions = res.data;
      });
    },
    // 更新售后原因
    updateReason() {
      updateAfterSalesReasonApi({ reasons: this.reasons }).then(res => {
        this.$message({
          message: "售后原因更新成功",
          type: "success"
        });
        this.afterSalesReaVisible = false;
        this.getReasonOptions();
      });
    },
    // 获取售后原因详情
    getAfterSalesReasonCon() {
      afterSalesReasonConApi().then(res => {
        this.reasons = res.data.reasons;
      });
    },
    afterSalesReaSetting() {
      this.afterSalesReaVisible = true;
      this.getAfterSalesReasonCon();
    },
    // 搜索选择单号类型
    handleCommand(command) {
      const selectedItem = this.selectNumTypes.find(
        item => item.command === command
      );
      if (selectedItem) {
        this.selectNumLabel = selectedItem.label;
      }
      this.queryParams.codeType = command;
    },
    // 搜索按钮操作
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
      this.layoutTableHeight();
    },
    // 重置
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange1 = [];
      this.dateRange2 = [];
      this.queryParams.gmtCreateBefore = "";
      this.queryParams.gmtCreateAfter = "";
      this.queryParams.reviewAtBefore = "";
      this.queryParams.reviewAtAfter = "";
      this.queryParams.hasNewTrack = "";
      this.queryParams.codeType = "outerOrderNo";
      this.selectNumLabel = "平台交易单号";
      this.queryParams = this._.cloneDeep(this.cloneQueryParams);
      this.queryParams.codeValue = "";
      this.handleQuery();
      this.layoutTableHeight();
    },
    // tab切换表格
    handleClick(tab) {
      this.queryParams.status = tab.name === "all" ? "" : tab.name;
      this.activeName = tab.name;
      this.handleQuery();
    },
    // 多选
    handleSelectionChange(selection) {
      this.multipleSelection = selection.map(item => item.id);
      this.multipleSelecRows = selection;
    },

    // 表格按下
    mousedownTable() {
      // if(this.multipleSelecRows.length > 0){
      //   this.multipleSelecRows.forEach(row => {
      //     this.$refs.mainTableRef.toggleRowSelection(row, false)
      //   })
      // }
      this.currentEnterRow &&
        this.$refs.mainTableRef.toggleRowSelection(this.currentEnterRow);
      this.isMousedownTable = true;
    },
    // 单击表格行
    row_click(row) {
      this.currentEnterRow || this.$refs.mainTableRef.toggleRowSelection(row);
    },
    // 进入单元格
    cell_mouse_enter(row, column, cell, event) {
      if (column.label === "订单号 | 平台交易号") {
        this.isMousedownTable &&
          this.$refs.mainTableRef.toggleRowSelection(row);
        this.currentEnterRow = row;
      }
    },
    // 离开单元格
    cell_mouse_leave() {
      this.currentEnterRow = null;
    },
    // 鼠标弹起或者离开表格
    mouseupTable(d) {
      this.isMousedownTable = false;
    },
    // 复制
    handleCopy(event) {
      // console.log(this.multipleSelecRows ,'dggdg');
      if (this.multipleSelecRows.length === 0) {
        return;
      }
      // 提取选中的订单号
      const orderNos = this.multipleSelecRows
        .map(item => item.orderNo)
        .join("\n");
      console.log(orderNos, "复制");

      event.clipboardData.setData("text/plain", orderNos);
      event.preventDefault();
    },

    // 新增售后单
    addAfterSalesOrders() {
      this.resetForm("baseInfoRuleFormRef");
      Object.assign(this.addBaseForm, {
        address: "",
        afterSaleOrderNo: "",
        deptTo: [],
        id: "",
        items: [],
        merchantCode: "",
        merchantId: "",
        note: "",
        orderNo: "",
        outerOrderNo: "",
        reason: "",
        shippingMethod: "",
        storeCodeName: "",
        storeId: "",
        trackNo: "",
        type: "",
        status: "",
        reviewNote: "",
        redeliveryFee: 7.5,
        refundType: 1,
        // needRefundFreight: '', // 是否需要退款运费
        resendFeeType: 1,
        resendType: 1,
        resendFee: 0,
        resendFeeCurrency: "USD",
        hasOriginalTrack: false,
        originalTrackNo: "",
        deductInventory: false,
        resendProductFee: 0,
        redeliveryFeeName:'重派费',
      });

      // this.addBaseForm.note = "";
      // this.addBaseForm.address = "";
      // this.addBaseForm.shippingMethod = "";
      // this.addBaseForm.originalTrackNo = "";
      // this.addBaseForm.trackNo = "";
      // this.addBaseForm.merchantId = "";
      // this.addBaseForm.afterSaleOrderNo = "";
      // this.addBaseForm.id = "";
      // this.addBaseForm.storeCodeName = "";
      // this.addBaseForm.merchantCode = "";
      // this.addBaseForm.resendFee = "";
      // this.addBaseForm.items = [];
      // this.addBaseForm.status = "";
      this.orderStatus = "";
      this.isVerify = "";
      this.updateProTableData = []; // 清空redo类型商品信息列表
      this.selectProTableData = []; // 清空redo类型商品库存列表
      this.hasAfterSaleDoc = "";
      this.visibleType = "add";
      this.active = 0;
      this.addAfterSalesVisible = true;
      this.$nextTick(() => {
        this.resetForm("baseInfoRuleFormRef");

        this.$refs["baseInfoRuleFormRef"].resetFields();
        // this.addBaseForm.deptTo = [];
      });
    },
    //批量确认
    // mulConfirm(){
    //   if (this.multipleSelection.length == 0) {
    //     this.$message({
    //       message: '请选择要确认的售后单',
    //       type: 'warning'
    //     });
    //   } else {
    //     this.mulConfirmVisible = true
    //   }
    // },
    // 批量确认确认
    // mulConfirmConfirm(){},

    // 获取售后单的弹窗类型
    getModalType(id) {
      getModalTypeApi(id).then(res => {
        if (res.data.length == 0) {
          if (this.isVerify == 1) {
            this.confirmAfterSalesHandle1(this.confirmParams);
          } else {
            this.creatAfterSales("baseInfoRuleFormRef", "update");
            // this.confirmAfterSalesHandle(this.confirmParams)
          }
        }
        if (res.data.length == 1) {
          this.madolNum = 1;
          this.modalType = res.data[0].modalType;
          this.afterSaleType = res.data[0].afterSaleType;
          this.modalTypeSelect = res.data[0].modalTypeSelect;
          this.modalText = res.data[0].modalText;
          if (this.modalType == "选择") {
            this.createDocVisible = true;
          }
          if (this.modalType == "提示") {
            this.operateOrderVisible = true;
          }
        }
        if (res.data.length == 2) {
          this.madolNum = 2;
          this.operateOrderVisible = true;
          this.modalText = res.data[0].modalText;
          this.afterSaleType = res.data[1].afterSaleType;
          this.modalTypeSelect = res.data[1].modalTypeSelect;
        }
      });
    },
    // 提示型弹窗取消确认功能
    cancelInfoType() {
      this.operateOrderVisible = false;
      this.addAfterSalesVisible = false;
      this.handleQuery();
    },
    confirmInfoType() {
      if (this.madolNum == 1) {
        this.operateOrderVisible = false;
        if (this.isVerify == 1) {
          this.confirmAfterSalesHandle1(this.confirmParams);
        } else {
          this.creatAfterSales("baseInfoRuleFormRef", "update");
          // this.confirmAfterSalesHandle(this.confirmParams)
        }
      }
      if (this.madolNum == 2) {
        this.operateOrderVisible = false;
        this.createDocVisible = true;
      }
    },
    // 选择型弹窗创建不创建
    cancelCreateSelect() {
      this.createDocVisible = false;
      this.confirmParams.needToCreateDoc = false;
      if (this.isVerify == 1) {
        this.confirmAfterSalesHandle1(this.confirmParams);
      } else {
        this.creatAfterSales("baseInfoRuleFormRef", "update");
        // this.confirmAfterSalesHandle(this.confirmParams)
      }
    },
    confirmCreateSelect() {
      this.confirmParams.needToCreateDoc = true;
      if (this.modalTypeSelect == "入库任务") {
        if (this.isVerify == 1) {
          this.confirmAfterSalesHandle1(this.confirmParams);
        } else {
          this.creatAfterSales("baseInfoRuleFormRef", "update");
          // this.confirmAfterSalesHandle(this.confirmParams)
        }
        this.createDocVisible = false;
      }
      if (this.modalTypeSelect == "退货单") {
        if (
          this.confirmParams.itemStatus == "" ||
          this.confirmParams.returnTypeId == ""
        ) {
          this.$message.warning("请选择退包类型，处理建议");
        } else {
          if (this.isVerify == 1) {
            this.confirmAfterSalesHandle1(this.confirmParams);
          } else {
            this.creatAfterSales("baseInfoRuleFormRef", "update");
            // this.confirmAfterSalesHandle(this.confirmParams)
          }
          this.createDocVisible = false;
        }
      }
    },
    // 调用确认接口(验证版)
    confirmAfterSalesHandle(data) {
      this.$refs["baseInfoRuleFormRef"].validate(valid => {
        if (valid) {
          confirmAfterSalesApi(data).then(res => {
            this.$message.success("售后单确认成功");
            this.handleQuery();
            this.addAfterSalesVisible = false;
          });
        }
      });
    },
    // 调用确认接口（不验证版本）
    confirmAfterSalesHandle1(data) {
      confirmAfterSalesApi(data).then(res => {
        this.$message.success("售后单确认成功");
        this.handleQuery();
        this.addAfterSalesVisible = false;
      });
    },
    // 列表中确认售后单
    singleConfirm(row) {
      this.isVerify = "";
      this.confirmParams.itemStatus = "";
      this.confirmParams.returnTypeId = "";
      this.confirmParams.needToCreateDoc = "";
      this.confirmParams.id = row.id;
      if (row.type == "Redelivery") {
        this.confirmAfterSalesHandle1(this.confirmParams);
      } else {
        this.isVerify = 1;
        this.getModalType(this.confirmParams.id);
      }
    },
    // 确认售后单
    confirmAfterSales() {
      this.confirmParams.itemStatus = "";
      this.confirmParams.returnTypeId = "";
      this.confirmParams.needToCreateDoc = "";
      if (!this.addBaseForm.id) {
        console.log("这是创建进来的");
        if (this.addBaseForm.type == "") {
          this.$message.warning("请选择填写相关信息");
        } else if (this.addBaseForm.type == "Redelivery") {
          this.creatAfterSales("baseInfoRuleFormRef", "confirmAfterSalesFunc");
          //this.confirmAfterSalesHandle(this.confirmParams)
        } else {
          this.creatAfterSales("baseInfoRuleFormRef", "getModalTypeFunc");
          //this.getModalType(this.confirmParams.id)
        }
      } else {
        this.confirmParams.id = this.addBaseForm.id;
        console.log(this.confirmParams.id, "这是详情进来的");
        if (this.addBaseForm.type == "Redelivery") {
          this.creatAfterSales("baseInfoRuleFormRef", "update");
          // this.confirmAfterSalesHandle(this.confirmParams)
        } else {
          this.$refs["baseInfoRuleFormRef"].validate(valid => {
            if (valid) {
              this.getModalType(this.confirmParams.id);
            }
          });
        }
      }
    },
    // 单个审核
    singleExamine(row) {
      if (!row.trackNo || row.trackNo.trim() == "") {
        return this.$message.warning("操作组还未处理订单，请稍后审核");
      }
      this.reviewRemarkForm.reviewNote = "";
      this.reviewRemarkForm.ids = row.id;
      this.examineVisible = true;
      this.reviewRemarkForm.bznr = "";
    },
    hasEmptyField(arr, key) {
      return arr.some(item => !item[key] || item[key].trim() === "");
    },
    //批量审核
    mulExamine() {
      this.reviewRemarkForm.reviewNote = "";
      if (this.multipleSelection.length == 0) {
        this.$message({
          message: "请选择要审核的售后单",
          type: "warning"
        });
      } else if (this.hasEmptyField(this.multipleSelecRows, "trackNo")) {
        this.$message({
          message: "操作组还未处理订单，请稍后审核",
          type: "warning"
        });
      } else {
        this.reviewRemarkForm.ids = this.multipleSelection.join(",");
        this.examineVisible = true;
        this.reviewRemarkForm.bznr = "";
      }
    },
    // 详情入口财务审核
    reviewHandle() {
      this.reviewRemarkForm.ids = this.addBaseForm.id;
      this.reviewRemarkForm.reviewNote = this.addBaseForm.reviewNote;
      reviewAfterSalesApi(this.reviewRemarkForm).then(res => {
        this.$message({
          message: "审核成功",
          type: "success"
        });
        this.handleQuery();
        this.addAfterSalesVisible = false;
      });
    },
    // 审核确认
    examineConfirm() {
      reviewAfterSalesApi(this.reviewRemarkForm).then(res => {
        this.$message({
          message: "审核成功",
          type: "success"
        });
        this.handleQuery();
        this.examineVisible = false;
      });
    },
    //批量作废
    mulCancel() {
      if (this.multipleSelection.length == 0) {
        this.$message({
          message: "请选择要作废的售后单",
          type: "warning"
        });
      } else {
        this.ids = this.multipleSelection.join(",");
        this.mulCancelVisible = true;
      }
    },
    // 单个作废
    singleCancel(id) {
      this.ids = id;
      this.mulCancelVisible = true;
    },
    // 作废确认
    cancelConfirm() {
      cancelAfterSalesApi(this.ids).then(res => {
        this.$message({
          message: "作废成功",
          type: "success"
        });
        this.mulCancelVisible = false;
        this.addAfterSalesVisible = false;
        this.handleQuery();
      });
    },
    //导出
    exportExcel() {
      var that = this;
      if(that.dateRange1 && Array.isArray(that.dateRange1) && that.dateRange1.length > 0){
        that.queryParams.gmtCreateBefore = that.dateRange1[0];
        that.queryParams.gmtCreateAfter = that.dateRange1[1];
      }
      if(that.dateRange2 && Array.isArray(that.dateRange2) && that.dateRange2.length > 0){
        that.queryParams.reviewAtBefore = that.dateRange2[0];
        that.queryParams.reviewAtAfter = that.dateRange2[1];
      }
      that.queryParams.ids = that.multipleSelection;

      const params = Object.assign({}, that.buildAfterSalesListParams());
      params.size = that.total;
      params.current = 1;
      const excludeFields = ["current", "size", "codeType"];
      const result = this.checkRequiredFields(params, excludeFields);
      if (params.ids.length == 0 && !result) {
        this.$message.warning("请选择要导出的售后");
      } else {
        that
          .$confirm("是否确认导出相关售后单?", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
          .then(function () {
            exportAfterSalesApi(params)
              .then(res => {
                that.exportFile(
                  res,
                  "售后单导出.xlsx",
                  "application/vnd.ms-excel"
                );
                that.queryParams.ids = [];
              })
              .catch(() => {
                this.$message({
                  type: "info",
                  message: "已取消操作"
                });
                that.queryParams.ids = [];
              });
          });
      }
    },
    // 导入
    importExcel() {
      this.importForm.merchantId = "";
      this.fileList = [];
      this.importAns = {
        successNum: -1,
        failedNum: -1,
        failedDetails: []
      };
      this.isShowImportBtn = true;
      this.importAfterSalesVisible = true;
    },
    // 文件上传自定义
    uploadFileRequest(param) {
      if (param.file == null) {
        this.$message.error("请选择文件");
        return;
      }
      const formData = new FormData();
      formData.append("file", param.file);
      importExcelApi(formData, this.importForm.merchantId).then(res => {
        ({ ...res.data }) && Object.assign(this.importAns, res.data);
        if (this.importAns.successNum > 0 && this.importAns.failedNum == 0) {
          this.$message.success("导入成功");
          this.importAfterSalesVisible = false;
          this.handleQuery();
        } else {
          this.isShowImportBtn = false;
        }
      });
    },
    handleChange(file, fileList) {
      this.fileList = fileList;
    },
    // 确认导出
    confirmImport() {
      if (this.importForm.merchantId == "") {
        this.$message.error("请选择客户");
        return;
      }
      if (this.fileList.length == 0) {
        this.$message.error("请选择文件");
      }
      this.$refs.uploadRef.submit();
    },
    // 下载导出模板
    downloadTemplate() {
      // downloadExcelApi().then(res => {
      //   this.exportFile(res, '售后单导入模板.xlsx', 'application/vnd.ms-excel;charset=utf-8')
      // })
      // window.open(process.env.VUE_APP_BASE_API + '/admin/afterSale/tempDownload','_blank')
      const a = document.createElement("a");
      a.href = process.env.VUE_APP_BASE_API + "/admin/afterSale/tempDownload";
      a.download = "售后单导入模板.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },
    // 售后单详情
    toDetail(row) {
      setTimeout(() => {
        this.$refs.baseInfoRuleFormRef.clearValidate();
      }, 0);
      this.changeTab(1);
      this.isVerify = "";
      this._isFillingDetail = true;

      // 先重置表单，避免显示上一条旧数据闪烁
      Object.assign(this.addBaseForm, {
        address: "",
        afterSaleOrderNo: "",
        deptTo: [],
        id: "",
        items: [],
        merchantCode: "",
        merchantId: "",
        note: "",
        orderNo: "",
        outerOrderNo: "",
        reason: "",
        shippingMethod: "",
        storeCodeName: "",
        storeId: "",
        trackNo: "",
        type: "",
        status: "",
        reviewNote: "",
        redeliveryFee: 7.5,
        refundType: 1,
        resendFeeType: 1,
        resendType: 1,
        resendFee: 0,
        resendFeeCurrency: "USD",
        hasOriginalTrack: false,
        originalTrackNo: "",
        deductInventory: false,
        resendProductFee: 0,
        redeliveryFeeName: '重派费',
      });
      this.updateProTableData = [];
      this.operationLogList = [];
      this.relatedDocumentsList = [];

      if (row.status == 1) {
        this.visibleType = "toBeConfirmed";
        this.active = 1;
      }
      if (row.status == 2) {
        this.active = 2;
        this.visibleType = "review";
      }
      if (row.status == 3) {
        this.active = 3;
        this.visibleType = "completed";
      }
      if (row.status == 4) {
        this.visibleType = "canceled";
      }

      this.addAfterSalesVisible = true;
      getAfterSalesDetailApi(row.id).then(res => {
        this.mergeObjects(this.addBaseForm, res.data);
        this.addBaseForm.deptTo = res.data.deptTo.includes("[")
          ? JSON.parse(res.data.deptTo)
          : [res.data.deptTo];
        if(res.data.typeSec && res.data.typeSec === 'Redo_Replace_Track'){
          this.addBaseForm.type = 'Redo_Replace_Track'
        }
        if(res.data.typeSec && res.data.typeSec === 'Redo_Express_Forward'){
          this.addBaseForm.type = 'Redo_Express_Forward'
        }
        this.addBaseForm.items = res.data.orderAfterSaleItemDTOS;
        this.updateProTableData = res.data.orderAfterSaleItemDTOS;
        this.operationLogList = res.data.orderAfterSaleLogDTOS;
        this.relatedDocumentsList = res.data.orderAfterSaleAboutDTOS;
        if (res.data.storeId) {
          if (!this.storeOptions.some(obj => obj.id === res.data.storeId)) {
            this.storeOptions.push({
              id: res.data.storeId,
              codeName: res.data.storeCodeName
            });
          }
        }
      }).finally(() => {
        this.$nextTick(() => {
          this._isFillingDetail = false;
        });
      });
    },
    //
    mergeObjects(targetObj, sourceObj) {
      _.mergeWith(targetObj, sourceObj, (objValue, srcValue) => {
        if (_.isArray(objValue)) {
          return objValue.concat(srcValue);
        }
      });
    },
    // 列表单号跳转到17track
    toTrack(trackNum) {
      window.open(`https://www.17track.net/zh-cn/track?nums=${trackNum}`);
    },
    // redo 删除增加商品操作
    addPro() {
      if (!this.addBaseForm.merchantId) {
        return this.$message.warning("请先选择店铺");
      }
      if (!this.addBaseForm.orderNo) {
        return this.$message.warning("请先填写相关单号");
      }
      this.resetForm("selectProFormRef");
      this.selectProVisible = true;
      this.selectProQuery();
    },
    // 多选表格中选中的商品
    handleSelectionPro(val) {
      this.selectedRows = val;
    },
    // 选中的商品添加到之前原有的商品信息表格里面
    moveSelectedToTarget() {
      if (this.selectedRows.length === 0) {
        this.$message.warning("选择需要添加的商品");
        return;
      }
      const uniqueRows = this.selectedRows.filter(
        row => !this.updateProTableData.includes(row)
      );
      this.updateProTableData.push(...uniqueRows);
      this.selectProVisible = false;
      this.$refs.tableRef.clearSelection();
    },
    handleCancelNowPro(index, row) {
      this.updateProTableData.splice(index, 1);
    },
    // 商品库商品查询
    selectProQuery() {
      this.loading = true;
      this.selectProForm.merchantId = this.addBaseForm.merchantId;
      getInventoryApi(this.selectProForm).then(res => {
        this.selectProTableData = res.data.records;
        this.selectProTotal = parseInt(res.data.total);
        this.loading = false;
      });
    },
    getSelectProList() {},
    // 切换单据/日志
    switchTab(tab) {
      console.log(tab);
    },
    changeTab(id) {
      this.tabId = id;
      if (this.tabId == 2) {
        this.moveRCondition = true;
        this.moveLCondition = false;
      }
      if (this.tabId == 1) {
        this.moveLCondition = true;
        this.moveRCondition = false;
      }
    },
    // 选择店铺获取对应的客户名
    storeSelect(storeId, dataList) {
      if (!storeId) return;
      dataList.forEach(item => {
        if (item.id == storeId) {
          this.addBaseForm.storeCodeName = item.codeName;
        }
      });
      getCustomerByStoreId(storeId).then(res => {
        if (res.data == null) {
          this.addBaseForm.merchantCode = "";
          this.addBaseForm.merchantId = "";
        } else {
          this.addBaseForm.merchantCode = res.data.cusCode;
          this.addBaseForm.merchantId = res.data.id;
        }
      });
      this.getCurrencyOptions(storeId);
    },
    // 平台交易号和订单号联动
    outerOrderNoBlur() {
      if (this.addBaseForm.outerOrderNo.trim() == "") {
        return;
      }
      this.formLoading = true;
      this.addBaseForm.orderNo = "";
      this.addBaseForm.trackNo = "";
      this.addBaseForm.originalTrackNo = "";
      this.selectedOrderId = "";
      this.orderStatus = "";
      this.hasAfterSaleDoc = "";
      this.numberParams.orderNo = this.addBaseForm.orderNo.trim();
      this.numberParams.outerOrderNo = this.addBaseForm.outerOrderNo.trim();
      this.numberParams.storeId = this.addBaseForm.storeId;
      this.numberParams.trackNo = this.addBaseForm.trackNo;
      this.numberParams.originalTrackNo = this.addBaseForm.originalTrackNo;
      getOrderListByTradeNoApi(this.numberParams)
        .then(res => {
          this.formLoading = false;
          if (res.data.length == 0) {
            this.$message.warning("订单号不存在");
          } else if (res.data.length == 1) {
            this.orderStatus = res.data[0].status;
            this.hasAfterSaleDoc = res.data[0].hasAfterSale;
            // this.addBaseForm.trackNo = res.data[0].trackNo
            this.addBaseForm.originalTrackNo = res.data[0].originalTrackNo;
            this.addBaseForm.orderNo = res.data[0].orderNo;
            this.addBaseForm.items = res.data[0].items;
            // if(this.addBaseForm.type == 'Redo'){
            this.updateProTableData = res.data[0].items;
            // const orderId = res.data[0].id;
            // getOrderDetailApi(orderId).then(res => {
            //   this.addBaseForm.items = res.data;
            //   // if(this.addBaseForm.type == 'Redo'){
            //   this.updateProTableData = res.data;
            //   // }
            // });
          } else {
            console.log("该交易号不止一个订单号，等待处理");
            this.orderOptions = res.data.map(item => ({
              id: item.id,
              orderNo: item.orderNo,
              status: item.status,
              info: item
            }));
            this.orderConfirmVisible = true;
          }
        })
        .catch(err => {
          this.formLoading = false;
        });
    },
    // 根据物流单号联动查询订单号
    originalTrackNoBlur() {
      if (this.addBaseForm.originalTrackNo.trim() == "") {
        this.$message.warning("请输入物流单号");
        return;
      }
      this.formLoading = true;
      // this.addBaseForm.outerOrderNo = "";
      // this.addBaseForm.trackNo = "";
      // this.addBaseForm.originalTrackNo = "";
      // this.selectedOrderId = "";
      // this.orderStatus = "";
      // this.hasAfterSaleDoc = "";
      this.numberParams.orderNo = this.addBaseForm.orderNo.trim();
      this.numberParams.outerOrderNo = this.addBaseForm.outerOrderNo.trim();
      this.numberParams.storeId = this.addBaseForm.storeId;
      // this.numberParams.trackNo = this.addBaseForm.trackNo.trim()
      this.numberParams.originalTrackNo =
        this.addBaseForm.originalTrackNo.trim();
      getOrderListByTradeNoApi(this.numberParams)
        .then(res => {
          this.formLoading = false;
          if (res.data.length == 0) {
            this.$message.warning("订单号不存在");
            this.addBaseForm.outerOrderNo = "";
            this.addBaseForm.trackNo = "";
            this.selectedOrderId = "";
            this.orderStatus = "";
            this.hasAfterSaleDoc = "";
          } else {
            this.orderStatus = res.data[0].status;
            this.hasAfterSaleDoc = res.data[0].hasAfterSale;
            // this.addBaseForm.trackNo = res.data[0].trackNo;
            this.addBaseForm.originalTrackNo = res.data[0].originalTrackNo;
            this.addBaseForm.outerOrderNo = res.data[0].outerOrderNo;
            this.addBaseForm.orderNo = res.data[0].orderNo;


            // 物流单号反推店铺和客户
            this.addBaseForm.storeId = res.data[0].storeId;
            this.addBaseForm.storeCodeName = res.data[0].storeCodeName;
            this.addOrUpdateStoreOption(res.data[0].storeId, res.data[0].storeCodeName);
            this.storeSelect(this.addBaseForm.storeId,this.storeOptions);

            this.addBaseForm.items = res.data[0].items;
            this.updateProTableData = res.data[0].items;
            this.orderConfirmVisible = false;

            // const orderId = res.data[0].id;
            // getOrderDetailApi(orderId).then(res => {
            //   this.addBaseForm.items = res.data;
            //   this.updateProTableData = res.data;
            //   this.orderConfirmVisible = false;
            // });
          }
        })
        .catch(err => {
          this.formLoading = false;
          // this.addBaseForm.outerOrderNo = "";
          // this.addBaseForm.orderNo = "";
          // this.orderStatus = "";
          // this.hasAfterSaleDoc = "";
        });
    },
    // 根据订单号联动查询物流单号等
    orderNoBlur() {
      if (this.addBaseForm.orderNo.trim() == "") {
        return;
      }
      this.formLoading = true;
      this.addBaseForm.outerOrderNo = "";
      this.addBaseForm.trackNo = "";
      this.addBaseForm.originalTrackNo = "";
      this.selectedOrderId = "";
      this.orderStatus = "";
      this.hasAfterSaleDoc = "";
      this.numberParams.orderNo = this.addBaseForm.orderNo.trim();
      this.numberParams.outerOrderNo = this.addBaseForm.outerOrderNo.trim();
      this.numberParams.storeId = this.addBaseForm.storeId;
      // this.numberParams.trackNo = this.addBaseForm.trackNo.trim()
      this.numberParams.originalTrackNo =
        this.addBaseForm.originalTrackNo.trim();
      getOrderListByTradeNoApi(this.numberParams)
        .then(res => {
          this.formLoading = false;
          if (res.data.length == 0) {
            this.$message.warning("订单号不存在");
          } else {
            this.orderStatus = res.data[0].status;
            this.hasAfterSaleDoc = res.data[0].hasAfterSale;
            // this.addBaseForm.trackNo = res.data[0].trackNo
            this.addBaseForm.originalTrackNo = res.data[0].originalTrackNo;
            this.addBaseForm.outerOrderNo = res.data[0].outerOrderNo;

            // 订单号反推店铺
            // this.addBaseForm.storeId = res.data[0].storeId;
            // if(this.storeOptions.length === 0){
            //   let obj = {id: res.data[0].storeId, codeName: res.data[0].storeCodeName};
            //   this.storeOptions.push(obj);
            // }else{
            //   for(let i = 0; i < this.storeOptions.length; i++){
            //     let md = this.storeOptions[i];
            //     let isExit = false;
            //     if(md.id !== res.data[0].storeId){
            //       isExit = true;
            //     }
            //   }
            //   if(isExit){
            //     let obj = {id: res.data[0].storeId, codeName: res.data[0].storeCodeName};
            //     this.storeOptions.push(obj);
            //   }
            // }
            this.addBaseForm.storeId = res.data[0].storeId;
            this.addBaseForm.storeCodeName = res.data[0].storeCodeName;
            this.addOrUpdateStoreOption(res.data[0].storeId, res.data[0].storeCodeName);
            this.storeSelect(this.addBaseForm.storeId,this.storeOptions);

            this.addBaseForm.items = res.data[0].items;
            this.updateProTableData = res.data[0].items;
            this.orderConfirmVisible = false;
            // const orderId = res.data[0].id;
            // getOrderDetailApi(orderId).then(res => {
            //   this.addBaseForm.items = res.data;
            //   this.updateProTableData = res.data;
            //   this.orderConfirmVisible = false;
            // });
          }
        })
        .catch(err => {
          this.formLoading = false;
        });
    },
    // 多订单号弹框确认
    orderIdSelectedChange(val) {
      this.addBaseForm.orderNo = this.orderOptions.find(
        item => item.id === val
      ).orderNo;
      this.orderStatus = this.orderOptions.find(item => item.id === val).status;
    },
    // 交易订单号关联的多订单号确认
    orderNoConfirm() {
      if (this.selectedOrderId == "" || this.selectedOrderId == undefined) {
        this.$message.warning("请选择订单号");
      } else {
        // console.log(this.selectedOrderId, this.orderOptions)
        if (this.selectedOrderId) {
          this.numberParams.orderNo = this.selectedOrderId;
          this.orderOptions.forEach(item => {
            if (item.orderNo === this.selectedOrderId) {
              this.addBaseForm.originalTrackNo = item.info.originalTrackNo;
              this.hasAfterSaleDoc = item.info.hasAfterSale;

              this.addBaseForm.items = item.info.items;
              this.updateProTableData = item.info.items;
            }
          });
          this.orderConfirmVisible = false;
        }

        // if (this.selectedOrderId) {
        //   this.numberParams.orderNo = this.selectedOrderId;
        //   getOrderListByTradeNoApi(this.numberParams).then(res => {
        //     this.addBaseForm.originalTrackNo = res.data[0].originalTrackNo;
        //     this.hasAfterSaleDoc = res.data[0].hasAfterSale;
        //   });
        // }
        // getOrderDetailApi(this.selectedOrderId).then(res => {
        //   this.addBaseForm.items = res.data;
        //   this.updateProTableData = res.data;
        //   this.orderConfirmVisible = false;
        // });
      }
    },
    // 查看已经售后单
    lookHasAfterSale() {
      // this.queryParams.orderNo = this.addBaseForm.orderNo;
      this.handleCommand("orderNo");
      this.queryParams.codeValue = this.addBaseForm.orderNo;
      this.addAfterSalesVisible = false;
      this.handleQuery();
      this.queryParams.orderNo = "";
    },
    // 创建售后单
    creatAfterSales(formName, funcName) {
      this.$refs[formName].validate(valid => {
        if (valid) {
          if (this.addBaseForm.type == "Redo" || this.addBaseForm.type == "Redo_Replace_Track" || this.addBaseForm.type == "Redo_Express_Forward") {
            this.addBaseForm.items = this.updateProTableData;
          }
          this.addBaseForm.items.map(item => {
            item.refundQuantity = Number(item.refundQuantity);
          });
          console.log(this.addBaseForm, "创建参数");
          createOrUpdateAfterSalesApi(this.addBaseForm).then(res => {
            if (funcName != "update") {
              this.$message.success("创建售后单成功");
              this.confirmParams.id = res.data.id;
              this.addBaseForm.id = res.data.id; // 测试
            }
            this.addAfterSalesVisible = false;
            this.handleQuery();
            if (funcName == "getModalTypeFunc") {
              this.getModalType(this.confirmParams.id);
            }
            if (funcName == "confirmAfterSalesFunc") {
              this.confirmAfterSalesHandle(this.confirmParams);
            }
            if (funcName == "update") {
              this.confirmAfterSalesHandle(this.confirmParams);
            }
          });
        }
      });
    },
    // 表格合计
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        if (index === 0) {
          sums[index] = "合计";
          return;
        }
        if (column.property === "quantity") {
          // 对 "数量" 列进行合计
          const values = data.map(item => Number(item.quantity));
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
        } else {
          // 对其他列不进行合计
          sums[index] = "";
        }
      });
      return sums;
    },
    handleTypeChange(val) {
      if (val == "Redelivery") {
        this.baseInfoRules.redeliveryFee[0].required = true;
      } else {
        this.baseInfoRules.redeliveryFee[0].required = false;
      }
      if (val == "Refund") {
        this.baseInfoRules.refundType[0].required = true;
      } else {
        this.baseInfoRules.refundType[0].required = false;
      }
      if (val == "Resend") {
        this.baseInfoRules.resendType[0].required = true;
      } else {
        this.baseInfoRules.resendType[0].required = false;
      }
    },
    // 新物流单号编辑
    toggleEditMode(row) {
      row.isEditing = !row.isEditing;
    },
    // 售后备注双击可复制可编辑可展示全部
    noteDbhandle(i) {
      this.editableRow = i;
      this.$nextTick(() => {
        document.querySelector(".noteInput").children[0].select();
      });
    },
    noteInputBlur() {
      this.editableRow = null;
    },
    saveTrackNo(row) {
      row.isEditing = false;
      const updateTrackNoParams = {
        id: row.id,
        trackNo: row.trackNo
      };
      updateTrackNoApi(updateTrackNoParams).then(res => {
        this.$message.success("新物流单号修改成功");
        this.handleQuery();
      });
    },
    // 高级检索按钮展开/收起
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm.$el.offsetHeight;
        this.tableHeight = `calc(100vh - ${266 + hnum}px)`;
        this.$refs.mainTableRef.doLayout();
      });
    },
    // 导入新单号
    importNewPollExcel() {
      this.updateNewFollInfoObj.show = true;
    },
    // 易仓售后导入
    afterSalesImport() {
      this.uploadAfterSalesObj.show = true;
    },
    // 聚水潭售后导入
    afterSalesImportByJST() {
      this.uploadAfterSalesObjJST.show = true;
    },
    // 财务审核备注修改
    handleChBlur(info, rowItem) {
      let params = {
        financialComment: info,
        id: rowItem.id
      };
      updateFinancialComment(params)
        .then(res => {
          this.$message.success("财务审核备注修改成功");
          this.getList();
        })
        .catch(err => {
          this.$message.error(JSON.stringify(err));
        });
    },
    // 手动标发
    manualLabeling(row) {
      this.fulFillModelInfo.show = true;
      this.fulFillModelInfo.rowItem = row;
    },
    // 手动标发按钮批量
    handMovement() {
      if (this.multipleSelecRows.length === 0) {
        this.$message.warning("请选择售后单");
        return;
      }
      let ids = this.multipleSelecRows
        .map(item => {
          if (["Redo", "Resend"].includes(item.type)) {
            return item.id;
          }
        })
        .filter(item => item != undefined);
      // 只有售后类型为 'Redo', 'Resend'
      const h = this.$createElement;
      this.$msgbox({
        title: "消息",
        message: h("p", null, [
          h("i", {
            class: "el-icon-warning",
            style: "color: #e6a23c;font-size: 22px;margin-right: 5px"
          }),
          h(
            "span",
            null,
            "手动标发仅支持redo和resend类型系统已经自动过滤不满足条件的售后单，请确定要手动标发这 "
          ),
          h(
            "span",
            { style: "color: #66b1ff;font-size: 18px" },
            `${ids.length}`
          ),
          h("span", null, ` 单; 是否继续?`)
        ]),
        showCancelButton: true,
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      })
        .then(action => {
          if (ids.length === 0) {
            this.$message.warning("没有符合条件的售后单");
            return;
          }
          reFulfillByIdsByhandle({ ids: ids }).then(res => {
            this.$message.success("手动标发成功");
            this.getList();
          });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消操作"
          });
        });
    },
    handleManualLabelingSubmit(flag) {
      if (flag) {
        if (!this.fulFillModelInfo.formData.changedFulfillStatus) {
          this.$message.warning("请选择标发状态");
          return;
        }
        let params = {
          ids: [this.fulFillModelInfo.rowItem.id],
          ...this.fulFillModelInfo.formData
        };
        updateFulfillStatus(params)
          .then(res => {
            this.$message.success("手动标发成功");
            this.handleManualLabelingSubmit(false);
            this.getList();
          })
          .catch(err => {
            this.$message.error(JSON.stringify(err));
            this.handleManualLabelingSubmit(false);
          });
      } else {
        this.fulFillModelInfo.rowItem = null;
        this.fulFillModelInfo.formData.changedFulfillStatus = "";
        this.fulFillModelInfo.show = false;
      }
    },
    // 字典数据获取
    getDictData() {
      // 备注内容
      this.getDicts("after_sales_audit").then(res => {
        this.remarksList = res.data;
      });
      // 标发状态
      this.getDicts("fulfill_status").then(res => {
        this.fulfillStatusOptions = res.data;
      });
      // 售后类型
      this.getDicts("after_sales_type").then(res => {
        this.typeOptions = res.data;
      });
      // 退款类型
      this.getDicts("after_refund_type").then(res => {
        this.afterRefundTypeList = res.data;
      });
      // 退库存类型
      this.getDicts("after_salesreturn_inventory").then(res => {
        res.data.forEach(e => {
          e.dictValue = e.dictValue === "false" ? false : true;
        });
        this.afterSaleInvenList = res.data;
      });
      // 额外收费redelivery 收费下拉’
      this.getDicts("redelivery-charged-items").then(res => {
        this.afterRedeliveryList = res.data;
      });
    },
    getTypeColor(type,typeSec) {
      switch (type) {
        case "Refund":
          return "#ade4ff";
        case "Redelivery":
          return "#ffb3dc";
        case "Return":
          return "#ffea99";
        case "Resend":
          return "#a6c4f6";
        case "Redo":
          if (typeSec === "Redo_Replace_Track") {
            return "#e7b4ff";
          }
          if (typeSec === "Redo_Express_Forward") {
            return "#FFB5B3";
          }
          return "#ace2c5";
        case "FreeResend":
          return "#ffcea3";
        default:
          return "#ffcea3";
      }
    },
    //检索条件触发表格高度计算
    layoutTableHeight() {
      let _this = this;
      let t = setTimeout(() => {
        clearTimeout(t);
        let hnum = _this.$refs.queryForm.$el.offsetHeight;
        _this.tableHeight = `calc(100vh - ${266 + hnum}px)`;
        _this.$refs.mainTableRef.doLayout();
      }, 400);
    },
    // 列表/导出请求体：与 queryParams 一致，含 financeUserIdList、bsUserIdList
    buildAfterSalesListParams() {
      const params = { ...this.queryParams };
      if (params.status === "all") params.status = "";
      return params;
    },
    // 合并 BS 两组人员，按 userId 去重
    mergeBsOperatorLists(list1, list2) {
      const map = new Map();
      [...(list1 || []), ...(list2 || [])].forEach(item => {
        if (item != null && item.userId != null && !map.has(item.userId)) {
          map.set(item.userId, item);
        }
      });
      return Array.from(map.values());
    },
    // 获取操作人员列表（操作 / 财务 / BS；BS 为「业务维护1组」+「业务维护2组」合并）
    getOperatorOptions() {
      this.financeOperatorLoaded = false;
      this.bsOperatorLoaded = false;
      selectByUserDeptNameApi({ deptName: "操作" }).then(res => {
        this.operatorOptions = res.data || [];
      });
      selectByUserDeptNameApi({ deptName: "财务部" })
        .then(res => {
          this.operatorOptionsFinance = res.data || [];
        })
        .catch(() => {
          this.operatorOptionsFinance = [];
        })
        .finally(() => {
          this.financeOperatorLoaded = true;
        });
      Promise.all([
        selectByUserDeptNameApi({ deptName: "业务维护1组" }),
        selectByUserDeptNameApi({ deptName: "业务维护2组" })
      ])
        .then(([res1, res2]) => {
          this.operatorOptionsBs = this.mergeBsOperatorLists(
            res1.data,
            res2.data
          );
        })
        .catch(() => {
          this.operatorOptionsBs = [];
        })
        .finally(() => {
          this.bsOperatorLoaded = true;
        });
    },
    // 是否退产品费，全选
    // 计算所需要退的产品费
    calculateResendProductFee(){
      if (!this.addBaseForm.items || this.addBaseForm.items.length === 0) {
        this.$message.warning("请先获取单号信息");
        return;
      };
      const calcResendFeeParams = this.addBaseForm.items;
      calcProductFeeApi(calcResendFeeParams).then(res => {
        this.addBaseForm.resendProductFee = res.data;
      });
    },
    // 添加或更新店铺选项
    addOrUpdateStoreOption(storeId, storeCodeName) {
      // 检查是否已存在该店铺ID
      const exists = this.storeOptions.some(option => option.id === storeId);
      // 如果不存在，则添加到 storeOptions 中
      if (!exists) {
        this.storeOptions.push({
          id: storeId,
          codeName: storeCodeName
        });
      }
    },
    // return 是否退产品费 全选
    handleCheckAll(){
      const allChecked = this.updateProTableData.every(item => item.needRefund);
      const newCheckedState = !allChecked;
      this.updateProTableData.forEach(item => {
      if (!(this.visibleType == 'review' ||
              this.visibleType == 'canceled' ||
              this.visibleType == 'completed')) {
          this.$set(item, 'needRefund', newCheckedState);
        }
      });



    },
  },

  created() {
    this.getMerchantOptions();
    this.getStoreOptions();
    this.getReasonOptions();
    this.getOperatorOptions();
    // 带路由参数时由 activated 统一处理列表查询，避免与默认 getList 竞态覆盖
    const { orderNos, cusId } = this.$route.query;
    if (!orderNos && !cusId) {
      this.getList();
    }
    this.handleToggleSenior();
    this.getDictData();
  },
  mounted() {
    this.cloneQueryParams = this._.cloneDeep(this.queryParams);
    // 动态根据当前屏幕大小计算表格
    window.onresize = () => {
      this.$nextTick(() => {
        let hnum = this.$refs.queryForm.$el.offsetHeight;
        this.tableHeight = `calc(100vh - ${266 + hnum}px)`;
        this.$refs.mainTableRef.doLayout();
      });
    };
  }
};
</script>

<style lang="scss" scoped>
.el-dropdown-link {
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  font-weight: 700;
  width: 131px;
  display: inline-block;
  text-align: right;
}
.mulExamineDialog ::v-deep.el-dialog__body {
  padding-bottom: 0;
}
.mulExamineDialog ::v-deep .el-color-picker__icon,
.el-input,
.el-textarea {
  width: 95%;
}
.dividerTitClass {
  padding: 20px 15px 15px 15px;
  border-bottom: 1px solid #e5e6eb;
  font-size: 16px;
}
.blueIcon {
  display: inline-block;
  background-color: #409eff;
  width: 4px;
  height: 18px;
  vertical-align: bottom;
  margin-right: 10px;
}
.dividerTitClass1 {
  padding: 20px 15px 0 15px;
  border-bottom: 1px solid #e5e6eb;
  font-size: 16px;
}
.tabspan {
  display: inline-block;
  margin: 0 26px 0 10px;
  line-height: 46px;
  cursor: pointer;
}
.blueBottom {
  display: inline-block;
  height: 2px;
  width: 80px;
  background-color: #409eff;
  position: absolute;
  bottom: 0;
  left: 32px;
  transition: transform 0.2s ease;
}
.moveR {
  transform: translateX(100px);
}
.moveL {
  transform: translateX(0);
}

.formCon .el-col-24 ::v-deep .el-form-item {
  width: 100%;
}
.noteStyle ::v-deep .el-form-item__content {
  width: 68%;
}
.vertical-radio {
  display: block;
  margin: 10px 0;
}
.import-dialog ::v-deep .el-dialog__body {
  padding-bottom: 0 !important;
}
.failedDetail {
  /* border: 1px solid  #DCDFE6; */
  max-height: 300px;
  overflow-y: scroll;
}
.failedDetail::-webkit-scrollbar {
  width: 4px;
  height: 5px;
}
/* 定义滚动条轨道的颜色和背景 */
.failedDetail::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}
/* 定义滚动条滑块的颜色和背景 */
.failedDetail::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 4px;
}
</style>
<style lang="scss">
.tbls-box {
  p {
    padding: 0 !important;
    margin: 0 !important;
  }
  .el-table__cell {
    padding: 3px 0 !important;
  }
}
.formbox-sty {
  .el-form-item {
    margin-bottom: 5px !important;
  }
}
.imgfulfillbox {
  width: 12px;
  height: 12px;
  margin-left: 5px;
}
.fulfillbox-footer {
  width: 100%;
  box-sizing: border-box;
  padding: 0 10px;
  float: right;
  text-align: right;
}
.iconbg-box {
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #409eff;
  border-radius: 50%;
  margin-top: 10px;
  .el-icon-search {
    color: #fff;
  }
}
.marginp-3 {
  margin: 3px 0;
}
</style>
