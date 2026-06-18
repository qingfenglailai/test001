<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
    >
      <el-form-item label="客户昵称" class="custom-form-item" prop="nickName">
        <el-input
          v-model="queryParams.nickName"
          placeholder="请输入客户昵称"
          clearable
          size="small"
        />
      </el-form-item>
      <el-form-item label="客户代码" class="custom-form-item" prop="cusCode">
        <el-select
          v-model="queryParams.cusCode"
          placeholder="请选择客户代码"
          clearable
          collapse-tags
          filterable
          size="small"
        >
          <el-option
            v-for="item in merchantOptions"
            :key="item.id"
            :label="item.cusCode"
            :value="item.cusCode"
          />
        </el-select>
<!--        <el-input-->
<!--          v-model="queryParams.cusCode"-->
<!--          class="custom-form-item"-->
<!--          placeholder="请输入客户代码"-->
<!--          clearable-->
<!--          size="small"-->
<!--        />-->
      </el-form-item>
      <el-form-item label="来源" class="custom-form-item" prop="source">
        <el-input
          v-model="queryParams.source"
          placeholder="请输入来源"
          clearable
          size="small"
        />
      </el-form-item>
      <el-form-item label="等级" class="custom-form-item" prop="level">
        <el-select
          style="width: 230px"
          v-model="queryParams.level"
          placeholder="请选择等级"
          size="small"
          clearable
        >
          <el-option
            v-for="item in levelList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态" class="custom-form-item" prop="status">
        <el-select
          style="width: 230px"
          v-model="queryParams.status"
          placeholder="请选择状态"
          size="small"
          clearable
        >
          <el-option
            v-for="item in statusList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="标签" class="custom-form-item" prop="tagName">
        <el-input
          v-model="queryParams.tagName"
          placeholder="请输入标签"
          clearable
          size="small"
        />
      </el-form-item>
      <el-form-item
        label="关联商户状态"
        class="custom-form-item"
        prop="merchantActive"
      >
        <el-select
          style="width: 230px"
          v-model="queryParams.merchantActive"
          placeholder="请选择关联商户状态"
          size="small"
          clearable
        >
          <el-option
            v-for="item in activeList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="账单情况" class="custom-form-item" prop="billSituation">
        <el-select
          style="width: 230px"
          v-model="queryParams.billSituation"
          placeholder="请选择账单情况"
          size="small"
          clearable
        >
          <el-option
            v-for="item in billSituationList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="转介绍客户" class="custom-form-item" prop="hasReferredClients">
        <el-select
          style="width: 230px"
          v-model="queryParams.hasReferredClients"
          placeholder="请选择"
          size="small"
          clearable
        >
          <el-option :value="true" label="是" />
          <el-option :value="false" label="否" />
        </el-select>
      </el-form-item>

      <template v-if="isSeniorFlg">
        <el-form-item label="财务" class="custom-form-item" prop="financeUserIds">
          <el-select
            v-model="queryParams.financeUserIds"
            multiple
            collapse-tags
            clearable
            filterable
            placeholder="请选择（可多选）"
            size="small"
            style="width: 230px"
          >
            <el-option label="无财务" :value="0" />
            <el-option
              v-for="item in financeUserOptions"
              :key="'f-' + item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="采购" class="custom-form-item" prop="procurementUserIds">
          <el-select
            v-model="queryParams.procurementUserIds"
            multiple
            collapse-tags
            clearable
            filterable
            placeholder="请选择（可多选）"
            size="small"
            style="width: 230px"
          >
            <el-option label="无采购" :value="0" />
            <el-option
              v-for="item in procurementUserOptions"
              :key="'p-' + item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="BS" class="custom-form-item" prop="bsUserIds">
          <el-select
            v-model="queryParams.bsUserIds"
            multiple
            collapse-tags
            clearable
            filterable
            placeholder="请选择（可多选）"
            size="small"
            style="width: 230px"
          >
            <el-option label="无BS" :value="0" />
            <el-option
              v-for="item in bsUserOptions"
              :key="'b-' + item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="订单" class="custom-form-item" prop="orderUserIds">
          <el-select
            v-model="queryParams.orderUserIds"
            multiple
            collapse-tags
            clearable
            filterable
            placeholder="请选择（可多选）"
            size="small"
            style="width: 230px"
          >
            <el-option label="无订单人员" :value="0" />
            <el-option
              v-for="item in orderUserOptions"
              :key="'o-' + item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="业务开发" class="custom-form-item" prop="developmentUserIds">
          <el-select
            v-model="queryParams.developmentUserIds"
            multiple
            collapse-tags
            clearable
            filterable
            placeholder="请选择（可多选）"
            size="small"
            style="width: 230px"
          >
            <el-option label="无业务开发" :value="0" />
            <el-option
              v-for="item in developmentUserOptions"
              :key="'d-' + item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="质检" class="custom-form-item" prop="qualityUserIds">
          <el-select
            v-model="queryParams.qualityUserIds"
            multiple
            collapse-tags
            clearable
            filterable
            placeholder="请选择（可多选）"
            size="small"
            style="width: 230px"
          >
            <el-option label="无质检" :value="0" />
            <el-option
              v-for="item in qualityUserOptions"
              :key="'q-' + item.userId"
              :label="item.nickName"
              :value="item.userId"
            />
          </el-select>
        </el-form-item>
      </template>

      <el-form-item style="margin-right: 0;">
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

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="addRate"
          >新增客户</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-edit"
          size="mini"
          @click="openBatchBillSituationDialog"
          >批量设置账单情况</el-button
        >
      </el-col>
    </el-row>

    <el-table
      v-loading="loading"
      :data="customerList"
      show-overflow-tooltip
      :row-class-name="rowActive"
      @selection-change="handleSelectionChange"
      ref="customerTable"
    >
      <el-table-column type="selection" width="50" align="center" />
      <el-table-column
        label="序号"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column
        label="客户昵称"
        align="center"
        prop="cusNickName"
        :show-overflow-tooltip="true"
        min-width="100"
      />
      <el-table-column
        label="客户代码"
        align="center"
        prop="cusCode"
        min-width="200"
      />
      <el-table-column
        label="状态"
        align="center"
        prop="status"
        min-width="200"
      >
        <template slot-scope="scope">
          <!-- <span>{{ parseDict(statusList, scope.row.status) }}</span> -->
          <span style="color: green" v-if="scope.row.status == 0">
            跟进中
          </span>
          <span style="color: orange" v-if="scope.row.status == 1">
            合作中
          </span>
          <span style="color: gray" v-if="scope.row.status == 2">
            合作终止
          </span>
        </template>
      </el-table-column>
      <el-table-column label="客户等级" align="center" prop="level" width="150">
        <template slot-scope="scope">
          <!-- <span>{{ parseDict(levelList, scope.row.level) }}</span> -->
          <span v-if="scope.row.level == 0"> 新客户 </span>
          <span v-if="scope.row.level == 1">
            <i style="color: #f39a35" class="el-icon-star-on"></i>
          </span>
          <span v-if="scope.row.level == 2">
            <i style="color: #f39a35" class="el-icon-star-on"></i>
            <i style="color: #f39a35" class="el-icon-star-on"></i>
          </span>
          <span v-if="scope.row.level == 3">
            <i style="color: #f39a35" class="el-icon-star-on"></i>
            <i style="color: #f39a35" class="el-icon-star-on"></i>
            <i style="color: #f39a35" class="el-icon-star-on"></i>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="来源" align="center" prop="source" width="150" />
      <el-table-column label="标签" align="center" prop="tag" width="240">
        <template slot-scope="scope">
          <span
            @click="showTagDetail(scope.row)"
            :style="{
              cursor: 'pointer',
              width: '100%',
              display: 'block',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }"
          >
            <el-tag
              v-for="item in scope.row.tags"
              :key="item.id"
              type="primary"
              size="mini"
              >{{ item.tagName }}</el-tag
            >
          </span>
        </template>
      </el-table-column>
      <el-table-column
        label="关联商户状态"
        align="center"
        prop="merchantActive"
        min-width="200"
      >
        <template slot-scope="scope">
          <span v-if="scope.row.merchantIds.length > 0">已关联</span>
          <span v-else>未关联</span>
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        fixed="right"
        align="center"
        class-name="small-padding fixed-width"
        min-width="260"
      >
        <template slot-scope="scope">
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            @click="viewContactInfo(scope.row)"
            v-hasPermi="['customer:list:lookCustomerInfo']"
            >查看联系方式
          </el-button>
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            @click="editRate(scope)"
            >编辑</el-button
          >
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            @click="connMerchant(scope)"
            >关联商户</el-button
          >
          <el-button
            v-if="scope.row.merchantIds.length > 0"
            class="confirmBtn"
            size="mini"
            type="text"
            @click="choiseStore(scope.row)"
            >商铺列表</el-button
          >
          <el-button
            class="confirmBtn"
            size="mini"
            type="text"
            v-hasPermi="['customer:list:termLink']"
            @click="handleCopyTermLink(scope.row)"
          >账期申请</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.current"
      :limit.sync="queryParams.size"
      @pagination="getList"
    />

    <el-dialog
      :title="title"
      :visible.sync="open"
      width="65%"
      append-to-body
      @close="handleClose"
      :close-on-click-modal="false"
      class="dilogmodel-box"
    >
      <p class="dividerTitClass">
        <span class="blueIcon"></span>
        基础信息
      </p>
      <el-form
        :rules="addRules"
        :model="formDate"
        ref="addForm"
        label-width="100px"
      >
        <el-row :gutter="0">
          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              label="客户昵称"
              prop="cusNickName"
            >
              <el-input
                v-model="formDate.cusNickName"
                maxlength="50"
                placeholder="请输入客户昵称"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              label="客户代码"
              prop="cusCode"
            >
              <el-input
                v-model="formDate.cusCode"
                maxlength="50"
                placeholder="请输入客户代码"
                :disabled="title === '修改客户'"
                @blur="handleCusCodeBlurLastQuotationBuyer"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="0">
          <el-col :span="12">
            <el-form-item class="custom-form-item" label="来源" prop="source">
              <el-input
                v-model="formDate.source"
                maxlength="50"
                placeholder="请输入来源"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item class="custom-form-item" label="状态" prop="status">
              <el-select
                style=""
                v-model="formDate.status"
                placeholder="请选择状态"
                size="small"
                clearable
              >
                <el-option
                  v-for="item in statusList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="0">
          <el-col :span="12">
            <el-form-item class="custom-form-item" label="等级" prop="level">
              <el-select
                style=""
                v-model="formDate.level"
                placeholder="请选择等级"
                size="small"
                clearable
              >
                <el-option
                  v-for="item in editLevelList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <!-- <el-form-item class="custom-form-item" label="业务员" prop="busUserId">
              <el-select style="" v-model="formDate.busUserId" placeholder="请选择状态" size="small" clearable>
                <el-option v-for="item in userList" :key="item.userId" :label="item.userName" :value="item.userId">
                </el-option>
              </el-select>
            </el-form-item> -->
          </el-col>
        </el-row>
        <el-row :gutter="0">
          <el-col :span="24">
            <el-form-item
              class="custom-form-item"
              label="备注:"
              prop="remark"
              :rows="5"
              :autosize="{ minRows: 5, maxRows: 10 }"
            >
              <div class="itemValue">
                <el-input
                  v-model="formDate.remark"
                  style=""
                  type="textarea"
                  placeholder="请输入内容"
                />
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="客户标签:" prop="tags">
              <div class="itemValue">
                <el-tag
                  :key="tag.id"
                  v-for="tag in myTagList"
                  closable
                  :disable-transitions="false"
                  @close="handleRemove(tag)"
                >
                  {{ tag.tagName }}
                </el-tag>
                <el-button
                  class="button-new-tag"
                  size="small"
                  @click="showTagDialog"
                  >+ 新增标签</el-button
                >
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <p class="dividerTitClass">
          <span class="blueIcon"></span>
          人员信息
        </p>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item
              label="业务开发"
              class="custom-form-item"
              prop="manBusId"
            >
              <el-select
                style=""
                v-model="manBusId"
                placeholder="请选择"
                size="small"
                clearable
                filterable
                multiple
              >
                <el-option
                  v-for="item in businessDeveloperList"
                  :key="item.userId"
                  :label="item.nickName"
                  :value="item.userId"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item
              label="业务维护"
              class="custom-form-item"
              prop="manBusAssistantId"
            >
              <el-select
                style=""
                v-model="manBusAssistantId"
                placeholder="请选择"
                size="small"
                clearable
                filterable
                multiple
              >
                <el-option
                  v-for="item in allUserList"
                  :key="item.userId"
                  :label="item.nickName"
                  :value="item.userId"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item
              label="采购"
              class="custom-form-item"
              prop="manBuyerId"
            >
              <el-select
                style=""
                v-model="manBuyerId"
                placeholder="请选择"
                size="small"
                clearable
                filterable
                multiple
              >
                <el-option
                  v-for="item in buyerPersonnelSelectOptions"
                  :key="item.userId"
                  :label="item.nickName"
                  :value="item.userId"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item
              label="订单"
              class="custom-form-item"
              prop="manOrderId"
            >
              <el-select
                style=""
                v-model="manOrderId"
                placeholder="请选择"
                size="small"
                clearable
                filterable
                multiple
              >
                <el-option
                  v-for="item in allUserList"
                  :key="item.userId"
                  :label="item.nickName"
                  :value="item.userId"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="财务" class="custom-form-item" prop="manCwId">
              <el-select
                style=""
                v-model="manCwId"
                placeholder="请选择"
                size="small"
                clearable
                filterable
                multiple
              >
                <el-option
                  v-for="item in allUserList"
                  :key="item.userId"
                  :label="item.nickName"
                  :value="item.userId"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item
              label="质检"
              class="custom-form-item"
              prop="manQualityId"
            >
              <el-select
                style=""
                v-model="manQualityId"
                placeholder="请选择"
                size="small"
                clearable
                filterable
                multiple
              >
                <el-option
                  v-for="item in allUserList"
                  :key="item.userId"
                  :label="item.nickName"
                  :value="item.userId"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <p class="dividerTitClass">
          <span class="blueIcon"></span>
          账单信息
        </p>
        <el-row :gutter="20">

          <el-col :span="12"></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              label="币种"
              prop="currency"
              label-width="144px"
            >
              <el-select
                style=""
                v-model="formDate.currency"
                @change="selectCurrencySetModel(formDate.currency)"
                placeholder="请选择币种"
                size="small"
                clearable
              >
                <el-option
                  v-for="item in currencyList"
                  :key="item"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="增加重量区间" prop="weightRegion" label-width="194px">
              <el-radio-group v-model="formDate.weightRegion">
                <el-radio label="1">是</el-radio>
                <el-radio label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <!-- <el-col :span="12"> -->
          <!-- <el-form-item
              class="custom-form-item"
              label="运费模板"
              prop="tplIds"
            >
              <el-select
                v-model="formDate.tplIds"
                clearable
                filterable
                multiple
                collapse-tags
                placeholder="请选择模板"
              >
                <el-option
                  v-for="item in importTplList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                </el-option>
              </el-select>
            </el-form-item> -->
          <!-- </el-col> -->

          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              label="运费利润率"
              prop="rate"
              label-width="144px"
            >
              <el-input
                type="number"
                v-model="formDate.rate"
                size="small"
                placeholder="请输入利率"
              >
                <template slot="append">%</template>
              </el-input>
            </el-form-item>
          </el-col>
          <!-- <el-col :span="12">
            <el-form-item
              label="缺货订单是否加入账单"
              prop="lessAddBill"
              label-width="194px"
            >
              <el-radio-group v-model="formDate.lessAddBill">
                <el-radio label="1">是</el-radio>
                <el-radio label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col> -->
          <el-col :span="12">
            <el-form-item
              label="是否过滤包材后再匹配一口价"
              prop="packingExclude"
              label-width="194px"
            >
              <el-radio-group v-model="formDate.packingExclude">
                <el-radio :label="true">是</el-radio>
                <el-radio :label="false">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">

          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              label="订单申报金额算法"
              label-width="144px"
              prop="declaredPriceCalcMethod"
            >
              <el-select
                v-model="formDate.declaredPriceCalcMethod"
                clearable
                filterable
                collapse-tags
                size="small"
                placeholder="订单申报金额算法"
              >
                <el-option :value="3" label="按照商品重量申报"></el-option>
                <el-option :value="2" label="按照商品数量申报"></el-option>
                <el-option :value="1" label="ERP设置的申报金额"></el-option>
                <el-option :value="4" label="申报金额为0（不收税）"></el-option>

              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="打包费算法" prop="packMethod" label-width="194px">
              <el-radio-group v-model="formDate.packMethod">
                <el-radio label="0">取最大值</el-radio>
                <el-radio label="1">累计</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              label="海外仓操作费"
              prop="foreignOpFee"
              label-width="144px"
            >
              <el-input
                type="number"
                v-model="formDate.foreignOpFee"
                size="small"
                placeholder="请输入海外仓操作费"
              >
                <template slot="append">USD</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="海外仓运费算法"
              prop="foreignShipMethod"
              label-width="194px"
            >
              <el-radio-group v-model="formDate.foreignShipMethod">
                <el-radio v-for="(item,index) in warhouseFreightAlgList" :key="index"
                  :label="item.dictValue">{{ item.dictLabel }}</el-radio>
              </el-radio-group>
            </el-form-item>

          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              prop="foreignStepFunc"
              label-width="144px"
            >
              <template #label>
                <span>海外仓续件费算法
                  <el-tooltip class="item" effect="dark" content="提示：N为剔除包材后的订单商品SKU数量，算法表达式需要包含标准的加减乘除符号，否则会计算错误，如N-1、N+3、N*2、10\N">
                     <i class="el-icon-question tficon"></i>
                  </el-tooltip>
                </span>
              </template>
              <el-input
                v-model="formDate.foreignStepFunc"
                size="small"
                placeholder="请输入海外仓续件费算法"
              >
              <template slot="prepend">0.3*</template>
              <template slot="append">USD</template>
              </el-input>
            </el-form-item>
          </el-col>




          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              prop="billSituation"
              label="账单情况"
              label-width="144px"
            >
              <el-select
                v-model="formDate.billSituation"
                placeholder="请选择账单情况"
                size="small"
              >
                <el-option
                  v-for="item in billSituationList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>












          <el-col :span="12">
            <el-form-item
              class="custom-form-item"
              label="账单信用金"
              prop="billCreditDeposit"
              label-width="144px"
            >
              <el-input
                type="number"
                v-model="formDate.billCreditDeposit"
                clearable
                size="small"
                placeholder="账单信用金"
                @blur="handleBlurZdxyj"
                step="0.01"
              >
              </el-input>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item
              label="不收税设置"
              class="custom-form-item"
              label-width="144px"
            >
              <el-button type="primary" plain size="small" @click="openTaxExemptDialog">
                不收税设置
              </el-button>
              <span class="tax-exempt-summary">{{ taxExemptRuleSummaryText }}</span>
            </el-form-item>
          </el-col>
        </el-row>


        <!--        <el-row :gutter="20">-->

        <!--          <el-col :span="12">-->
        <!--            <el-form-item label="备货商品订单结算显示产品费" label-width="300" prop="isProductCostShowInBillOrder">-->
        <!--              <el-radio-group v-model="formDate.isProductCostShowInBillOrder">-->
        <!--                <el-radio :label="true">是</el-radio>-->
        <!--                <el-radio :label="false">否</el-radio>-->
        <!--              </el-radio-group>-->
        <!--            </el-form-item>-->
        <!--          </el-col>-->
        <!--        </el-row>-->
        <el-row v-if="this.title == '修改客户'">
          <el-col :span="24">
            <el-form-item label="平均利润率" label-width="144px">
              <div style="width: 100%;">
                <!-- <el-tag style="margin: 0 15px 0 2px"
                  >综合: {{ formDate.perProfit }}%</el-tag
                >
                <p
                  v-for="(item, i) in countryRateList"
                  :key="i"
                  style="display: inline-block; margin: 0"
                >
                  <el-tag style="margin: 0 15px 0 2px"
                    >{{ item.countryCn }}: {{ item.profit }}%
                  </el-tag>
                </p> -->
                <el-collapse v-model="activeCollapseNames" accordion class="profit-collapse">
                  <el-collapse-item title="展开查看" name="profitRate">
                    <template slot="title">
                      <span class="collapse-title">
                        展开查看
                        <i :class="activeCollapseNames.includes('profitRate') ? 'el-icon-arrow-down' : 'el-icon-arrow-right'" class="collapse-icon"></i>
                      </span>
                    </template>
                    <el-table
                      :data="countryRateList"
                      style="width: 100%"
                      :header-cell-style="headerCellClassName">
                      <el-table-column
                        label="国家"
                        align="center"
                        prop=""
                        width="180"
                        :show-overflow-tooltip="true"
                      >
                      <template slot-scope="scope">
                        <span v-if="scope.row.countryCode == 'ALL'">综合</span>
                        <span v-else>{{scope.row.countryCode }} - {{scope.row.countryCn}}</span>
                      </template>
                      </el-table-column>
                      <el-table-column
                        label="Location"
                        align="center"
                        prop=""
                        :show-overflow-tooltip="true"
                      >
                      <template slot-scope="scope">
                        {{scope.row.location == "CN" ? '国内直发': '海外仓' }}
                      </template>
                      </el-table-column>
                      <el-table-column
                        label="平均利润率"
                        align="center"
                        prop="profit"
                        :show-overflow-tooltip="true"
                      />
                    </el-table>
                    <!-- 底部收起按钮 -->
                    <!-- <div class="collapse-footer">
                      <span class="collapse-close-btn" @click="handleCollapseClose">
                        收起
                        <i class="el-icon-arrow-up"></i>
                      </span>
                    </div> -->
                  </el-collapse-item>
                </el-collapse>

              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item class="custom-form-item" label="财务计费渠道">
              <el-table
                ref="elTable"
                :header-cell-style="headerCellClassName"
                :cell-class-style="cellClassName"
                highlight-current-row
                :data="formDate.shippingConfigs"
              >
                <el-table-column label="国家" align="center" width="230">
                  <template slot-scope="scope">
                    <el-select
                      style=""
                      v-model="scope.row.countries"
                      filterable
                      multiple
                      collapse-tags
                      class="width100"
                      placeholder="请选择国家"
                      value-key="countryCode"
                      size="small"
                      clearable
                      @clear="handleClearCountry(scope.row)"
                    >
                      <div class="width100 contryallbox">
                        <el-checkbox
                          v-model="scope.row.isAllCountry"
                          @change="handleChekAllCountry($event, scope.row)"
                          >全选</el-checkbox
                        >
                        <el-divider></el-divider>
                      </div>
                      <el-option
                        v-for="(item, index) in countryList"
                        :key="index"
                        :label="item.countryNameCN"
                        :value="item"
                      >
                      </el-option>
                    </el-select>
                  </template>
                </el-table-column>
                <el-table-column label="订单发货渠道" align="center">
                  <template slot-scope="scope">
                    <el-cascader
                      v-model="scope.row.smCodesSource"
                      class="width100"
                      :options="channelOptions"
                      :props="channelProps"
                      filterable
                      clearable
                      collapse-tags
                    ></el-cascader>
                  </template>
                </el-table-column>
                <el-table-column label="财务计费渠道" align="center">
                  <template slot-scope="scope">
                    <el-cascader
                      v-model="scope.row.smCodeTarget"
                      class="width100"
                      :options="financialBillingOptions"
                      :props="financialBillingProps"
                      clearable
                      filterable
                    ></el-cascader>
                  </template>
                </el-table-column>
                <el-table-column
                  width="100"
                  label="操作 "
                  align="center"
                  show-overflow-tooltip
                >
                  <template slot-scope="scope">
                    <el-button
                      type="text"
                      size="mini"
                      @click="addFinancialBillingList(scope.row, scope.$index)"
                      >添加</el-button
                    >
                    <el-button
                      class="danger-color"
                      type="text"
                      size="mini"
                      @click="
                        removeFinancialBillingList(scope.row, scope.$index)
                      "
                      >删除</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
              <div class="imgplus-icon" @click="addFinancialBillingList">
                <i class="el-icon-plus"></i>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item
              class="custom-form-item"
              prop="billRemark"
              label="客户账单备注"
            >
              <el-input
                v-model="formDate.billRemark"
                size="small"  type="textarea"
                maxlength="500"
                :rows="5"
                show-word-limit
                placeholder="请输入客户账单备注"
              >
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <p class="dividerTitClass">
          <span class="blueIcon"></span>
          转介绍客户
        </p>
        <div>
          <el-button
            type="primary"
            plain
            icon="el-icon-plus"
            size="mini"
            style="margin-bottom: 10px"
            @click="choiseCus"
            >选择客户</el-button
          >
          <div>
            <el-table v-loading="loading" :data="myCusList">
              <el-table-column
                label="客户昵称"
                align="center"
                prop="cusNickName"
                min-width="100"
              />
              <el-table-column
                label="客户代码"
                align="center"
                prop="cusCode"
                min-width="100"
              />
              <!-- <el-table-column label="商户邮箱" align="center" prop="merchantEmail" min-width="100" /> -->
              <el-table-column
                label="佣金算法"
                align="center"
                prop="belongMethod"
                min-width="100"
              >
                <template slot-scope="scope">
                  <el-select
                    style=""
                    v-model="scope.row.belongMethod"
                    placeholder="请选择佣金算法"
                    size="small"
                  >
                    <el-option
                      v-for="item in belongMethodList"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                    >
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column
                label="佣金比例"
                align="center"
                prop="belongRate"
                min-width="200"
              >
                <template slot-scope="scope">
                  <el-input
                    type="number"
                    v-model="scope.row.belongRate"
                    size="small"
                    placeholder="请输入比例"
                  >
                    <template slot="append">
                      <span v-if="scope.row.belongMethod == 0">%</span>
                      <span v-else>{{ scope.row.belongCurrency }}</span>
                    </template>
                  </el-input>
                </template>
              </el-table-column>
              <el-table-column
                label="操作"
                fixed="right"
                align="center"
                class-name="small-padding fixed-width"
                min-width="120"
              >
                <template slot-scope="scope">
                  <el-button
                    class="confirmBtn"
                    size="mini"
                    type="text"
                    @click="delCusRow(scope)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
        <!-- <el-divider content-position="left">操作日志</el-divider> -->
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submitForm" :loading="loadingBtn"
          >确认</el-button
        >
      </span>
    </el-dialog>
    <el-dialog
      :title="titleStore"
      :visible.sync="openStoreDialog"
      append-to-body
      width="85%"
      :close-on-click-modal="false"
    >
      <div>
        <el-table height="450" v-loading="loading" :data="storeList">
          <el-table-column label="邮箱" align="center" prop="email" />
          <el-table-column
            label="店铺名称/来源"
            align="center"
            prop="name"
            width="130"
          >
            <template slot-scope="scope">
              <p style="padding: 0; margin: 0">{{ scope.row.name }}</p>
              <p style="padding: 0; margin: 0">{{ scope.row.source }}</p>
            </template>
          </el-table-column>
          <el-table-column
            label="店铺地址"
            align="center"
            prop="url"
            show-overflow-tooltip
          >
            <template slot-scope="scope">
              <el-link
                :href="scope.row.url"
                target="_blank"
                class="ellinkbox-text"
                >{{ scope.row.url }}</el-link
              >
            </template>
          </el-table-column>
          <el-table-column label="JST店铺编号/名称" align="center" width="180">
            <template slot-scope="scope">
              <EditableCell
                :inputValue="scope.row.shopId"
                :default-txt="'/'"
                isClear
                @hdBlur="handleDpBlur($event, scope.row)"
              ></EditableCell>
              <p style="padding: 0; margin: 0">{{ scope.row.codeName }}</p>
            </template>
          </el-table-column>
          <el-table-column label="运单推送设置" align="center" prop="pushSet">
            <template slot-scope="scope">
              <el-select
                ref="pushSet"
                size="mini"
                v-model="scope.row.pushSet"
                @change="selectOne(scope.$index, scope.row)"
                v-hasPermi="['customer:list:TrackingNumberPush']"
              >
                <el-option
                  key="0"
                  :value="0"
                  label="自动标记头程单号"
                ></el-option>
                <el-option
                  key="1"
                  :value="1"
                  label="自动标记尾程单号"
                ></el-option>
                <el-option key="2" :value="2" label="不标记发货"></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="标发邮件设置" align="center" prop="emailSet">
            <template slot-scope="scope">
              <el-select
                ref="emailSet"
                size="mini"
                v-model="scope.row.emailSet"
                clearable
                @change="selectEmailSet(scope.row)"
                v-hasPermi="['customer:list:SendEmail']"
              >
                <el-option
                  key="0"
                  :value="0"
                  label="标发订单时不发送邮件"
                ></el-option>
                <el-option
                  key="1"
                  :value="1"
                  label="标发订单时发送邮件"
                ></el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column
            label="币种"
            align="center"
            prop="currency"
            width="120"
          >
            <template slot-scope="scope">
              <el-select
                v-model="scope.row.currency"
                @change="selectCurrencySet(scope.row)"
                placeholder="请选择币种"
                size="small"
                clearable
              >
                <el-option
                  v-for="item in currencyList"
                  :key="item"
                  :label="item"
                  :value="item"
                >
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column
            label="排除提交订单"
            align="center"
            prop="currency"
            width="180"
          >
            <template slot="header">
              <span>排除提交订单</span>
              <el-tooltip placement="top">
                <div slot="content">
                  该设置仅限订单组操作，设置后，该店铺对应国家的订单不提交到聚水潭
                </div>
                <i
                class="el-icon-question"
                style="cursor: pointer;color: #909399;margin-left: 5px;"
                ></i>
              </el-tooltip>
            </template>
            <template slot-scope="scope">
              <el-select
                v-model="scope.row.excludedCountries"
                ref="selectCountries"
                placeholder="请选择国家"
                size="small"
                :filter-method="countryDataFilter"
                clearable
                multiple
                collapse-tags
                filterable
                popper-append-to-body
                :popper-class="'custom-select-popper'"
                @change="selectExcCountriseSet(scope.row)"
                v-hasPermi="['customer:list:ExcludeOrderSubmission']"
              >
                <el-option
                  v-for="item in bindCountryList"
                  :key="item.countryCode"
                  :label="item.countryCode"
                  :value="item.countryCode"
                >
                  <span style="float: right; color: #8492a6; font-size: 13px">{{
                    item.countryNameCN
                  }}</span>
                  <span style="float: left">{{ item.countryCode }}</span>
                </el-option>
                 <!-- 自定义确定按钮 -->
                <div class="select-footer">
                  <el-button type="primary" size="mini" @click="sureExcCountriseSet(scope.row)">确定</el-button>
                </div>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column
            label="入驻时间"
            align="center"
            prop="activeTime"
            width="180"
          >
            <template slot-scope="scope">
              <span>{{
                parseTime(scope.row.gmtCreate, "{y}-{m}-{d} {h}:{i}:{s}")
              }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="账单主账户"
            align="center"
            prop="masterAccount"
            width="120"
          >
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.masterAccount" @change="handleChangeIsMain($event, scope.row)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column
            label="无效店铺"
            align="center"
            prop="performanceDisable"
            width="120"
          >
            <template slot-scope="scope">
              <el-checkbox v-model="scope.row.performanceDisable" @change="handleInvalidStore($event, scope.row)"></el-checkbox>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            width="120">
            <template slot-scope="scope">
              <el-button type="text" size="small" @click="handleCopyUrl(scope.row)">复制退货登记链接</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
    <merchant-dialog
      v-if="isShowM"
      :merchantDialogVisible="isShowM"
      :merchantId="merchantId"
      :customerId="currentId"
      v-on:listenMerchantDialog="receiveFromMerchantDialog"
      @closeDialog="isShowM = false"
    />
    <tag-choise
      :visible="isShowTag"
      v-if="isShowTag"
      :type="0"
      :sels="myTagList"
      v-on:listenTagChoise="receiveFromTagChoise"
      @closeDialog="isShowTag = false"
    />
    <sel-customer-dialog
      v-if="isShowCus"
      :visible="isShowCus"
      :type="0"
      :currentId="currentId"
      :sels="myCusList"
      v-on:listenCustomerChoise="receiveFromSelCustomerDialog"
      @closeDialog="isShowCus = false"
    />
    <el-dialog
      title="当前所有标签"
      :visible.sync="tagDialogVisible"
      width="200px;"
    >
      <el-tag
        v-for="item in tagDetailList"
        :key="item.id"
        type="primary"
        size="mini"
        >{{ item.tagName }}</el-tag
      >
    </el-dialog>
    <!-- 客户联系方式弹窗 -->
    <contact-info-dialog
      :show.sync="contactDialogData.show"
      :contactData="contactDialogData.currentContactData"
      @save="handleContactSave"
    />
    <el-dialog
      title="批量设置账单情况"
      :visible.sync="batchBillSituationDialog.show"
      width="420px"
      append-to-body
      :close-on-click-modal="false"
    >
      <el-form label-width="90px">
        <el-form-item label="账单情况" required>
          <el-radio-group v-model="batchBillSituationDialog.billSituation">
            <el-radio :label="1">一般</el-radio>
            <el-radio :label="2">稍难</el-radio>
            <el-radio :label="3">复杂</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div style="color: #909399; font-size: 12px;">
        优先按勾选客户更新；未勾选时按当前筛选条件更新。
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="batchBillSituationDialog.show = false">取 消</el-button>
        <el-button type="primary" :loading="batchBillSituationDialog.loading" @click="submitBatchBillSituation">确 定</el-button>
      </span>
    </el-dialog>

    <!-- 客户不收税规则：国家 OR 渠道命中即不收税 -->
    <el-dialog
      title="客户管理—不收税设置"
      :visible.sync="taxExemptDialogVisible"
      width="560px"
      append-to-body
      :close-on-click-modal="false"
      @opened="onTaxExemptDialogOpened"
    >
      <p class="tax-exempt-dialog-tip">请选择国家、发货渠道；支持仅国家、仅渠道或组合。国家命中与渠道命中为「或」关系。</p>
      <el-form label-width="120px" size="small">
        <el-form-item label="国家">
          <div class="tax-exempt-tooltip-select-wrap">
            <el-select
              ref="taxExemptCountrySelect"
              v-model="taxExemptDialog.countryCodes"
              multiple
              filterable
              collapse-tags
              placeholder="请选择国家（多选）"
              class="tax-exempt-dialog-select"
            >
              <el-option
                v-for="item in countryList"
                :key="item.countryCode"
                :label="item.countryNameCN + ' (' + item.countryCode + ')'"
                :value="item.countryCode"
              />
            </el-select>
          </div>
        </el-form-item>
        <el-form-item label="发货渠道">
          <div class="tax-exempt-tooltip-select-wrap">
            <el-select
              ref="taxExemptChannelSelect"
              v-model="taxExemptDialog.shippingMethodCodes"
              multiple
              filterable
              collapse-tags
              placeholder="请选择发货渠道（多选）"
              class="tax-exempt-dialog-select"
            >
              <el-option
                v-for="item in taxExemptChannelSelectOptions"
                :key="item.smCode"
                :label="item.label"
                :value="item.smCode"
              />
            </el-select>
          </div>
        </el-form-item>
      </el-form>
      <!-- 仅悬停「+N」折叠标签时展示（fixed，避免再包裹整框触发） -->
      <div
        v-show="taxExemptCollapseTip.country.show"
        ref="taxExemptFloatCountry"
        class="tax-exempt-collapse-float-panel"
        :style="{
          top: taxExemptCollapseTip.country.top + 'px',
          left: taxExemptCollapseTip.country.left + 'px'
        }"
        @mouseenter="onTaxExemptCollapseFloatEnter('country')"
        @mouseleave="onTaxExemptCollapseFloatLeave('country')"
      >
        <div class="tax-exempt-tooltip-tags">
          <span
            v-for="(text, idx) in taxExemptCountryTooltipLabels"
            :key="'tax-exempt-float-country-' + idx"
            class="tax-exempt-tooltip-chip"
          >{{ text }}</span>
        </div>
      </div>
      <div
        v-show="taxExemptCollapseTip.channel.show"
        ref="taxExemptFloatChannel"
        class="tax-exempt-collapse-float-panel"
        :style="{
          top: taxExemptCollapseTip.channel.top + 'px',
          left: taxExemptCollapseTip.channel.left + 'px'
        }"
        @mouseenter="onTaxExemptCollapseFloatEnter('channel')"
        @mouseleave="onTaxExemptCollapseFloatLeave('channel')"
      >
        <div class="tax-exempt-tooltip-tags">
          <span
            v-for="(text, idx) in taxExemptChannelTooltipLabels"
            :key="'tax-exempt-float-ch-' + idx"
            class="tax-exempt-tooltip-chip"
          >{{ text }}</span>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button
          v-if="modelType === 'edit' && formDate.id"
          type="warning"
          plain
          @click="applyClearSavedTaxExemptRule"
        >清空已保存规则</el-button>
        <el-button v-else type="warning" plain @click="clearTaxExemptDialogDraft">清空当前选择</el-button>
        <el-button @click="taxExemptDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmTaxExemptDialog">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import MerchantDialog from "@/views/cw/customer/MerchantDialog";
import TagChoise from "@/views/cw/tag/TagChoise";
import SelCustomerDialog from "@/views/cw/customer/SelCustomerDialog";
import { systemCustomerCountryProfitList } from "@/api/billManage/fixedPrice";
import {
  customerGetList,
  getCustomer,
  customerAdd,
  customerEdit,
  bindMerchant,
  cancelBindMerchant,
  getBelong,
  getCodeNameByShopId,
  bindJuShop,
  masterAccountSet,
  performanceDisableSetApi,
  batchBillSituationApi,
} from "@/api/cw/customer.js";
import {
  exchangeRateList,
  listDistinctCode
} from "@/api/freight/exchangeRate.js";
import EditableCell from "@/components/PageComponents/editableCell.vue";
import { listUser, getManageUsersByTypeApi } from "@/api/system/user";
import {
  getMerchantDetail,
  activeMerchantNew,
  forbidMerchant,
  pushSet,
  emailSet
} from "@/api/business/merchant";
import { listByMerchantIds, currencySet,excCountriseSet } from "@/api/business/store";
import { shipTplV3GetAll } from "@/api/freight/shippingv3.js";
import { deepClone } from "@/utils/index.js";
import { listCountry } from "@/api/product/country";
import { getListByScCode } from "@/api/business/shippingMethod";
import {
  listMerchantApi
} from "@/api/pub/pubApi";
import { debounce } from "@/utils/index.js";
import ContactInfoDialog from "@/views/cw/customer/components/ContactInfoDialog";
import { lastQuotationQuoterByCusCode } from "@/api/productLib/quotation.js";
export default {
  name: "Customer",
  components: { MerchantDialog, TagChoise, SelCustomerDialog, EditableCell,ContactInfoDialog },
  data() {
    return {
      selectedCustomerIds: [], // 勾选客户ID
      batchBillSituationDialog: {
        show: false,
        loading: false,
        billSituation: 1
      },
      modelType: 'add',// 弹框类型默认是新增 / 编辑
      countryList: [], //国家列表
      bindCountryList: [], //商户列表那边的绑定国家列表
      channelOptions: [], // 渠道列表
      channelProps: {
        multiple: true,
        emitPath: false,
        value: "smCode",
        label: "smNameCn",
        children: "shippingMethodDOList"
      }, //渠道属性
      financialBillingOptions: [], // 财务计费渠道列表
      financialBillingProps: {
        emitPath: false,
        value: "smCode",
        label: "smNameCn",
        children: "shippingMethodDOList"
      }, // 财务计费渠道属性

      tagDialogVisible: false,
      isShowTag: false,
      isShowM: false,
      isShowCus: false,
      title: "",
      titleStore: "",
      // 遮罩层
      loading: true,
      loadingBtn: false,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      addRules: {
        cusNickName: [
          { required: true, message: "昵称不能为空", trigger: "blur" },
          { min: 1, max: 50, message: "长度在 1 到 50 个字符", trigger: "blur" }
        ],
        cusCode: [
          { required: true, message: "代码不能为空", trigger: "blur" },
          { min: 1, max: 50, message: "长度在 1 到 50 个字符", trigger: "blur" },
          // 增加一条正则匹配校验 末尾字符必须是数字
          { pattern:  /\d$/, message: "客户代码必须是字母或数字且末尾字符必须是数字", trigger: "blur" }
        ],
        // source: [
        //   { required: true, message: "来源不能为空", trigger: "blur" },
        //   { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
        // ],
        rate: [
          { required: true, message: "利率不能为空", trigger: "blur" },
          { min: 1, max: 5, message: "长度在 1 到 7 个字符", trigger: "blur" },
          { validator: this.validateNumber, trigger: "blur" }
        ]
      },
      // 表格数据
      customerList: [],
      // 查询参数
      isSeniorFlg: false, // 是否展开高级搜索（与报价中心一致）
      queryParams: {
        current: 1,
        size: 10,
        hasReferredClients: undefined,
        billSituation: undefined,
        financeUserIds: [],
        procurementUserIds: [],
        bsUserIds: [],
        orderUserIds: [],
        developmentUserIds: [],
        qualityUserIds: []
      },
      formDate: {
        weightRegion: "1",
        lessAddBill: "1",
        packMethod: "0",
        declaredPriceCalcMethod: 3,
        shippingConfigs: [], // 财务计费渠道list
        perProfit: "", //综合利润率
        isProductCostShowInBillOrder: false,
        packingExclude: true,

        foreignOpFee: 0.41, //海外仓储费
        foreignStepFunc: 'N-1', //海外仓储费
        foreignShipMethod: '0',
        billSituation: 1,
        billRemark:''
      },
      levelList: [
        { id: 0, name: "新客户" },
        { id: 1, name: "一星" },
        { id: 2, name: "二星" },
        { id: 3, name: "三星" }
      ],
      belongMethodList: [
        { id: 0, name: "账单消费金额" },
        { id: 1, name: "每单固定金额" }
      ],
      editLevelList: [
        { id: 1, name: "一星" },
        { id: 2, name: "二星" },
        { id: 3, name: "三星" }
      ],
      statusList: [
        { id: 0, name: "跟进中" },
        { id: 1, name: "合作中" },
        { id: 2, name: "合作终止" }
      ],
      activeList: [
        { id: 0, name: "未关联" },
        { id: 1, name: "已关联" }
      ],
      billSituationList: [
        { id: 1, name: "一般" },
        { id: 2, name: "稍难" },
        { id: 3, name: "复杂" }
      ],
      // 表单参数
      form: {},
      isShow: false,
      open: false,
      openStoreDialog: false,
      currencyList: [],
      userList: [],
      allUserList: [],
      /** 最近报价单报价员：若不在全量用户列表中则并入采购下拉选项 */
      lastQuotationBuyerExtra: [],
      businessDeveloperList: [], // 业务员
      // 高级搜索-人员下拉（按类型获取）
      financeUserOptions: [],
      procurementUserOptions: [],
      bsUserOptions: [],
      orderUserOptions: [],
      developmentUserOptions: [],
      qualityUserOptions: [],
      myTagList: [],
      sel: {
        id: "",
        mId: ""
      },
      merchantInfo: {},
      storeList: [],
      myCusList: [],
      currentId: "0",
      tagDetailList: [],
      merchantId: 0,
      importTplList: [],
      manBusId: [],
      manBusAssistantId: [],
      manBuyerId: [],
      manOrderId: [],
      manCwId: [],
      manQualityId: [],
      countryRateList: [], // 国家利润率

      warhouseFreightAlgList: [], // 仓库运费算法option
      parentTableItem: null, //
      merchantOptions: [],
      excCountriseSetRow: {}, // 排除国家提交订单参数
      activeCollapseNames: [], // 平均利润率默认不展开
      contactDialogData:{
        show: false,
        currentContactData: {},
      }, // 客户联系方式弹窗数据
      taxExemptDialogVisible: false,
      taxExemptDialog: {
        countryCodes: [],
        shippingMethodCodes: []
      },
      /** 是否在保存时提交 taxExemptRule（编辑且未改规则时不传，避免覆盖后端） */
      taxExemptRuleDirty: false,
      /** 编辑客户：为 true 时提交 clearTaxExemptRule */
      clearTaxExemptRuleOnSubmit: false,
      /** 「+N」折叠标签悬浮层（仅绑定 .el-select__tags-text，不用整框 el-tooltip） */
      taxExemptCollapseTip: {
        country: { show: false, top: 0, left: 0 },
        channel: { show: false, top: 0, left: 0 }
      }
    };
  },
  computed: {
    taxExemptChannelSelectOptions() {
      const map = new Map();
      (this.channelOptions || []).forEach(sp => {
        (sp.shippingMethodDOList || []).forEach(sm => {
          if (sm && sm.smCode && !map.has(sm.smCode)) {
            map.set(sm.smCode, {
              smCode: sm.smCode,
              label: (sm.smNameCn || sm.smCode)
            });
          }
        });
      });
      return Array.from(map.values());
    },
    taxExemptCountryTooltipLabels() {
      const codes = this.taxExemptDialog.countryCodes || [];
      return codes.map(code => {
        const row = (this.countryList || []).find(
          c => c.countryCode === code
        );
        return row
          ? `${row.countryNameCN} (${row.countryCode})`
          : String(code);
      });
    },
    taxExemptChannelTooltipLabels() {
      const codes = this.taxExemptDialog.shippingMethodCodes || [];
      const opts = this.taxExemptChannelSelectOptions || [];
      return codes.map(smCode => {
        const row = opts.find(o => o.smCode === smCode);
        return row ? row.label : String(smCode);
      });
    },
    taxExemptRuleSummaryText() {
      if (this.clearTaxExemptRuleOnSubmit) {
        return "（保存后将清空不收税规则）";
      }
      const r = this.formDate && this.formDate.taxExemptRule;
      if (!this.hasTaxExemptRuleContent(r)) {
        return "未配置";
      }
      const parts = [];
      if ((r.countryCodes || []).length) {
        parts.push(`${r.countryCodes.length}个国家`);
      }
      if ((r.shippingMethodCodes || []).length) {
        parts.push(`${r.shippingMethodCodes.length}个渠道`);
      }
      return "已配置：" + parts.join("，");
    },
    buyerPersonnelSelectOptions() {
      const map = new Map();
      (this.allUserList || []).forEach(u => {
        if (u != null && u.userId != null) {
          map.set(String(u.userId), u);
        }
      });
      (this.lastQuotationBuyerExtra || []).forEach(u => {
        if (u != null && u.userId != null && !map.has(String(u.userId))) {
          map.set(String(u.userId), {
            userId: u.userId,
            nickName: u.nickName || ""
          });
        }
      });
      return Array.from(map.values());
    }
  },
  watch: {
    taxExemptDialogVisible(val) {
      if (!val) {
        this.unbindAllTaxExemptCollapseListeners();
        this.taxExemptCollapseTip.country.show = false;
        this.taxExemptCollapseTip.channel.show = false;
      } else {
        this.$nextTick(() => this.bindTaxExemptCollapseTagListeners());
      }
    },
    taxExemptDialog: {
      deep: true,
      handler() {
        if (this.taxExemptDialogVisible) {
          this.$nextTick(() => this.bindTaxExemptCollapseTagListeners());
        }
      }
    }
  },
  created() {
    this.getList();
    this.getMerchantOptions();
    this.getListCountry(); // 获取国家列表
    this.listShippingMethod(); // 获取国家列表
    this.getDictData();
    // this.debounceHandleInputZdxyj = debounce((value) => {
    //   console.log(value,'防抖函数执行');
    // }, 150);
  },
  mounted() {
    this.getAllTpl();
    this._taxExemptHideTimers = { country: null, channel: null };
    this._taxExemptWindowScroll = () => {
      if (
        this.taxExemptCollapseTip.country.show ||
        this.taxExemptCollapseTip.channel.show
      ) {
        this.taxExemptCollapseTip.country.show = false;
        this.taxExemptCollapseTip.channel.show = false;
      }
    };
    window.addEventListener("scroll", this._taxExemptWindowScroll, true);
  },
  beforeDestroy() {
    if (this._taxExemptWindowScroll) {
      window.removeEventListener("scroll", this._taxExemptWindowScroll, true);
    }
    this.unbindAllTaxExemptCollapseListeners();
    if (this._taxExemptHideTimers) {
      clearTimeout(this._taxExemptHideTimers.country);
      clearTimeout(this._taxExemptHideTimers.channel);
    }
  },
  methods: {
    // 国家全选
    handleChekAllCountry(val, item) {
      // item.countries ;
      if (val) {
        item.countries = this.countryList;
      } else {
        item.countries = [];
      }
    },
    // 计费渠道国家清空
    handleClearCountry(item) {
      item.isAllCountry = false;
    },

    // 财务计费渠道表格行的新增/删除
    addFinancialBillingList() {
      this.formDate.shippingConfigs.push({
        countries: [],
        smCodesSource: [],
        smCodeTarget: ""
      });
      this.formDate.shippingConfigs.forEach((e, ids) => {
        e.index = ids;
      });
    },
    removeFinancialBillingList(item, index) {
      this.formDate.shippingConfigs.splice(index, 1);
      this.formDate.shippingConfigs.forEach((e, ids) => {
        e.index = ids;
      });
    },

    showTagDetail(row) {
      this.tagDetailList = row.tags;
      this.tagDialogVisible = true;
    },
    choiseCus() {
      this.isShowCus = true;
    },
    selectCurrencySetModel(currency) {
      for (let i = 0; i < this.myCusList.length; i++) {
        // var m = this.myCusList[i];
        this.myCusList[i].belongCurrency = currency;
        // this.$set(this.myCusList, i, m);
      }
      this.myCusList = JSON.parse(JSON.stringify(this.myCusList));
      // this.myCusList.forEach(m=>{
      //   m.belongCurrency = currency;
      // })
    },
    selectOne(index, row) {
      pushSet({ id: row.id, pushSet: row.pushSet }).then(dt => {
        if (dt.code === 200) {
          this.$message({
            type: "success",
            message: "设置成功!"
          });
        } else {
          this.$message({
            type: "error",
            message: dt.msg
          });
        }
      });
    },
    selectEmailSet(row) {
      emailSet({ emailSet: row.emailSet, id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message({
            type: "success",
            message: "设置成功!"
          });
        } else {
          this.$message({
            type: "error",
            message: res.msg
          });
        }
      });
    },
    selectCurrencySet(row) {
      currencySet({ currency: row.currency, id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message({
            type: "success",
            message: "设置成功!"
          });
        } else {
          this.$message({
            type: "error",
            message: res.msg
          });
        }
      });
    },
    async choiseStore(row) {
      this.parentTableItem = row;
      this.openStoreDialog = true;
      this.titleStore = `所有店铺`;
      this.storeList = [];
      await this.getCurrencyList();
      listByMerchantIds(row.merchantIds).then(dt => {
        this.storeList = dt.data;
      });
    },
    handleRemove(tag) {
      this.myTagList = this.myTagList.filter(m => m.tagName != tag.tagName);
    },
    connMerchant(scope) {
      this.isShowM = true;
      this.currentId = scope.row.id;
      console.log(this.currentId);
      this.merchantId = scope.row.merchantId;
      this.sel.id = scope.row.id;
    },
    cancelMerchant(scope) {
      cancelBindMerchant(scope.row.id).then(response => {
        this.$message.success("取消绑定成功");
        this.getList();
      });
    },
    receiveFromMerchantDialog(query) {
      if (query == "cancel") {
        this.isShowM = false;
        this.getList();
      } else {
        var merchantId = query.id;
        bindMerchant(this.sel.id, merchantId).then(response => {
          this.$message.success("绑定成功");
          this.isShowM = false;
          this.getList();
        });
      }
    },
    receiveFromTagChoise(query) {
      // query.forEach(m=>{
      //   if(!this.myTagList.find(n=>n.tagName == m.tagName)){
      //     m.tagId = m.id;
      //     this.myTagList.push(m);
      //   }
      // });
      this.myTagList = query;
      this.isShowTag = false;
    },
    receiveFromSelCustomerDialog(query) {
      query.forEach(m => {
        if (!this.myCusList.find(n => n.cusCode == m.cusCode)) {
          m.belongRate = 0;
          m.belongMethod = 0;
          m.belongCurrency = this.formDate.currency;
          this.myCusList.push(m);
        }
      });
      this.isShowCus = false;
    },
    delCusRow(scope) {
      this.$confirm("请确认是否要删除？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.myCusList = this.myCusList.filter(
          m => m.cusCode != scope.row.cusCode
        );
      }).catch(() => {});
    },
    showTagDialog() {
      this.isShowTag = true;
    },
    validateNumber(rule, value, callback) {
      if (!value) {
        callback(new Error("请输入数字"));
      } else if (value < 0 || value > 100) {
        callback(new Error("应在0到100个之间"));
      } else {
        callback();
      }
    },
    parseDict(dict, value, defaultVale) {
      for (let i = 0; i < dict.length; i++) {
        const el = dict[i];
        if (el.id == value) {
          return el.name;
        }
      }
      return defaultVale;
    },
    async getCurrencyList() {
      const { data } = await listDistinctCode();
      this.currencyList = data.map(item => {
        // item.edit = false;
        return item;
      });
    },
    getUserList() {
      // listUser({deptId:60, pageSize: 100000}).then(response => {
      //     this.userList = response.rows;
      //   }
      // );
    },
    getAllUserList() {
      listUser({ pageSize: 10000000 }).then(response => {
        this.allUserList = response.rows;
        // 业务开发 部分ID 204
        this.businessDeveloperList = response.rows.filter(m => m.deptId == 204);
      });
    },
    /** 添加客户：客户代码失焦后拉取最近报价单报价员，写入采购下拉并选中 */
    handleCusCodeBlurLastQuotationBuyer() {
      if (this.modelType !== "add" || !this.open) {
        return;
      }
      const code = (this.formDate.cusCode || "").trim();
      if (!code) {
        this.lastQuotationBuyerExtra = [];
        return;
      }
      lastQuotationQuoterByCusCode(code)
        .then(res => {
          const dto = res && res.data;
          if (dto && dto.userId != null && dto.userId !== "") {
            const uid = dto.userId;
            const inList = (this.allUserList || []).some(
              u => String(u.userId) === String(uid)
            );
            if (!inList) {
              this.lastQuotationBuyerExtra = [
                { userId: uid, nickName: dto.nickName || "" }
              ];
            } else {
              this.lastQuotationBuyerExtra = [];
            }
            this.manBuyerId = [uid];
          } else {
            this.lastQuotationBuyerExtra = [];
            this.manBuyerId = [];
          }
        })
        .catch(() => {
          this.lastQuotationBuyerExtra = [];
        });
    },
    hasTaxExemptRuleContent(r) {
      if (!r) {
        return false;
      }
      if ((r.countryCodes || []).length > 0) {
        return true;
      }
      if ((r.shippingMethodCodes || []).length > 0) {
        return true;
      }
      return false;
    },
    normalizeTaxExemptRuleFromApi(tr) {
      if (!tr) {
        return {
          countryCodes: [],
          shippingMethodCodes: []
        };
      }
      return {
        countryCodes: (tr.countryCodes || []).map(c =>
          String(c)
            .trim()
            .toUpperCase()
        ),
        shippingMethodCodes: (tr.shippingMethodCodes || []).map(c =>
          String(c).trim()
        )
      };
    },
    normalizeTaxExemptRuleForPayload(r) {
      const countryCodes = (r.countryCodes || [])
        .map(c => String(c).trim().toUpperCase())
        .filter(Boolean);
      const shippingMethodCodes = (r.shippingMethodCodes || [])
        .map(c => String(c).trim())
        .filter(Boolean);
      return {
        countryCodes,
        shippingMethodCodes
      };
    },
    openTaxExemptDialog() {
      const r = this.formDate.taxExemptRule;
      this.taxExemptDialog = {
        countryCodes: r && r.countryCodes ? [...r.countryCodes] : [],
        shippingMethodCodes:
          r && r.shippingMethodCodes ? [...r.shippingMethodCodes] : []
      };
      this.taxExemptDialogVisible = true;
    },
    /** 动画结束后再绑定「+N」节点（refs/DOM 才稳定） */
    onTaxExemptDialogOpened() {
      this.$nextTick(() => this.bindTaxExemptCollapseTagListeners());
    },
    /**
     * collapse-tags 时第一个 .el-select__tags-text 是第一个选项文案，
     * 「+N」在后面的同名节点里，不能用 querySelector 只取第一个。
     */
    findTaxExemptCollapseCountEl(selectRootEl) {
      if (!selectRootEl) {
        return null;
      }
      const texts = selectRootEl.querySelectorAll(".el-select__tags-text");
      for (let i = 0; i < texts.length; i++) {
        const el = texts[i];
        const t = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (/^\+\s*\d+$/.test(t) || /^\+\d+$/.test(t)) {
          return el;
        }
      }
      const tagNodes = selectRootEl.querySelectorAll(".el-select__tags .el-tag");
      if (tagNodes.length >= 2) {
        const lastTag = tagNodes[tagNodes.length - 1];
        const inner = lastTag.querySelector(".el-select__tags-text");
        if (inner) {
          return inner;
        }
        return lastTag;
      }
      return null;
    },
    unbindAllTaxExemptCollapseListeners() {
      this.clearTaxExemptCollapseListener("country");
      this.clearTaxExemptCollapseListener("channel");
    },
    clearTaxExemptCollapseListener(which) {
      if (!this._taxExemptCollapseListeners) {
        return;
      }
      const h = this._taxExemptCollapseListeners[which];
      if (h && h.span) {
        h.span.removeEventListener("mouseenter", h.enter);
        h.span.removeEventListener("mouseleave", h.leave);
      }
      this._taxExemptCollapseListeners[which] = null;
    },
    cancelHideTaxExemptCollapseTip(which) {
      if (this._taxExemptHideTimers && this._taxExemptHideTimers[which]) {
        clearTimeout(this._taxExemptHideTimers[which]);
        this._taxExemptHideTimers[which] = null;
      }
    },
    scheduleHideTaxExemptCollapseTip(which) {
      this.cancelHideTaxExemptCollapseTip(which);
      this._taxExemptHideTimers[which] = setTimeout(() => {
        this.taxExemptCollapseTip[which].show = false;
        this._taxExemptHideTimers[which] = null;
      }, 180);
    },
    onTaxExemptCollapseFloatEnter(which) {
      this.cancelHideTaxExemptCollapseTip(which);
    },
    onTaxExemptCollapseFloatLeave(which) {
      this.scheduleHideTaxExemptCollapseTip(which);
    },
    bindTaxExemptCollapseTagListeners(retryAttempt) {
      if (!this.taxExemptDialogVisible) {
        return;
      }
      const attempt =
        retryAttempt === undefined || retryAttempt === null ? 0 : retryAttempt;
      if (!this._taxExemptCollapseListeners) {
        this._taxExemptCollapseListeners = { country: null, channel: null };
      }
      let needRetry = false;
      ["country", "channel"].forEach(which => {
        this.clearTaxExemptCollapseListener(which);
        const refName =
          which === "country"
            ? "taxExemptCountrySelect"
            : "taxExemptChannelSelect";
        const sel = this.$refs[refName];
        const labelsLen =
          which === "country"
            ? (this.taxExemptCountryTooltipLabels || []).length
            : (this.taxExemptChannelTooltipLabels || []).length;
        if (labelsLen <= 1) {
          return;
        }
        if (!sel || !sel.$el) {
          needRetry = true;
          return;
        }
        const span = this.findTaxExemptCollapseCountEl(sel.$el);
        if (!span) {
          needRetry = true;
          return;
        }
        const enter = () => {
          if (
            which === "country" &&
            this.taxExemptCountryTooltipLabels.length <= 1
          ) {
            return;
          }
          if (
            which === "channel" &&
            this.taxExemptChannelTooltipLabels.length <= 1
          ) {
            return;
          }
          this.cancelHideTaxExemptCollapseTip(which);
          const rect = span.getBoundingClientRect();
          const tip = this.taxExemptCollapseTip[which];
          tip.show = true;
          tip.top = rect.bottom + 6;
          tip.left = rect.left;
          this.$nextTick(() => {
            const refKey =
              which === "country"
                ? "taxExemptFloatCountry"
                : "taxExemptFloatChannel";
            const panel = this.$refs[refKey];
            if (!panel || !tip.show) {
              return;
            }
            const pw = panel.offsetWidth;
            const vw = window.innerWidth || document.documentElement.clientWidth;
            let left = tip.left;
            if (left + pw > vw - 12) {
              left = Math.max(12, vw - pw - 12);
            }
            tip.left = left;
          });
        };
        const leave = () => {
          this.scheduleHideTaxExemptCollapseTip(which);
        };
        span.addEventListener("mouseenter", enter);
        span.addEventListener("mouseleave", leave);
        this._taxExemptCollapseListeners[which] = { span, enter, leave };
      });
      if (needRetry && attempt < 8) {
        setTimeout(() => {
          this.bindTaxExemptCollapseTagListeners(attempt + 1);
        }, 50);
      }
    },
    confirmTaxExemptDialog() {
      const d = this.taxExemptDialog;
      const hasCountry = (d.countryCodes || []).length > 0;
      const hasChannel = (d.shippingMethodCodes || []).length > 0;
      if (!hasCountry && !hasChannel) {
        this.$message.warning("请至少选择国家或发货渠道中的一项");
        return;
      }
      this.$set(this.formDate, "taxExemptRule", {
        countryCodes: (d.countryCodes || [])
          .map(c => String(c).trim().toUpperCase())
          .filter(Boolean),
        shippingMethodCodes: (d.shippingMethodCodes || [])
          .map(c => String(c).trim())
          .filter(Boolean)
      });
      this.taxExemptRuleDirty = true;
      this.clearTaxExemptRuleOnSubmit = false;
      this.taxExemptDialogVisible = false;
    },
    clearTaxExemptDialogDraft() {
      this.taxExemptDialog = {
        countryCodes: [],
        shippingMethodCodes: []
      };
    },
    applyClearSavedTaxExemptRule() {
      this.clearTaxExemptRuleOnSubmit = true;
      this.taxExemptRuleDirty = true;
      this.$set(this.formDate, "taxExemptRule", {
        countryCodes: [],
        shippingMethodCodes: []
      });
      this.taxExemptDialogVisible = false;
      this.$message.success("已标记清空不收税规则，保存客户后生效");
    },
    applyTaxExemptRuleToSubmitPayload(subForm) {
      if (this.modelType === "add") {
        delete subForm.clearTaxExemptRule;
        if (this.hasTaxExemptRuleContent(this.formDate.taxExemptRule)) {
          subForm.taxExemptRule = this.normalizeTaxExemptRuleForPayload(
            this.formDate.taxExemptRule
          );
        } else {
          delete subForm.taxExemptRule;
        }
        return;
      }
      if (this.clearTaxExemptRuleOnSubmit) {
        subForm.clearTaxExemptRule = true;
        delete subForm.taxExemptRule;
      } else if (this.taxExemptRuleDirty) {
        subForm.taxExemptRule = this.normalizeTaxExemptRuleForPayload(
          this.formDate.taxExemptRule
        );
        delete subForm.clearTaxExemptRule;
      } else {
        delete subForm.taxExemptRule;
        delete subForm.clearTaxExemptRule;
      }
    },
    chkSubCus() {
      for (let i = 0; i < this.myCusList.length; i++) {
        const el = this.myCusList[i];
        if (el.belongMethod == 0) {
          if (
            parseFloat(el.belongRate) > 100 ||
            parseFloat(el.belongRate) < 0
          ) {
            this.$message.error("请输入客户正确的比例");
            return false;
          }
        }
      }
      return true;
    },
    buildSubCus() {
      var arr = [];
      this.myCusList.forEach(el => {
        if (parseFloat(el.belongRate) >= 0) {
          arr.push({
            id: el.id,
            belongRate: el.belongRate,
            belongMethod: el.belongMethod,
            belongCurrency: el.belongCurrency
          });
        }
      });
      return arr;
    },
    buildMans(target, arr, type) {
      arr.forEach(el => {
        if (el != "") {
          target.push({
            manBusId: el,
            manType: type
          });
        }
      });
    },
    // 新增
    async submitForm() {
      try {
        var subForm = deepClone(this.formDate);
        if (this.formDate.cusNickName != null) {
          this.formDate.cusNickName = this.formDate.cusNickName.trim();
          subForm.cusNickName = this.formDate.cusNickName;
        }
        if (this.formDate.cusCode != null) {
          this.formDate.cusCode = this.formDate.cusCode.trim();
          subForm.cusCode = this.formDate.cusCode;
        }
        if (this.formDate.source != null) {
          this.formDate.source = this.formDate.source.trim();
          subForm.source = this.formDate.source;
        }
        await this.$refs.addForm.validate();
        if (!this.chkSubCus()) {
          return false;
        }

        subForm.mans = [];
        this.buildMans(subForm.mans, this.manBusId, 0);
        this.buildMans(subForm.mans, this.manBusAssistantId, 1);
        this.buildMans(subForm.mans, this.manBuyerId, 2);
        this.buildMans(subForm.mans, this.manOrderId, 3);
        this.buildMans(subForm.mans, this.manCwId, 4);
        this.buildMans(subForm.mans, this.manQualityId, 5);
        subForm.customers = this.buildSubCus();
        const id = this.formDate.id;
        if (this.formDate.busUserId > 0) {
          this.userList.forEach(item => {
            if (item.userId == subForm.busUserId) {
              subForm.busUserName = item.userName;
            }
          });
        }
        subForm.tags = this.myTagList;
        subForm.tplIds = this.formDate.tplIds;

        if (subForm.taxExemptRuleJson !== undefined) {
          delete subForm.taxExemptRuleJson;
        }
        this.applyTaxExemptRuleToSubmitPayload(subForm);

        // 当formDate.shippingConfigs 财务计费渠道新增渠道但是未选值时提示并中止
        if (this.formDate.shippingConfigs.length > 0) {
          try {
            this.formDate.shippingConfigs.forEach(item => {
              if (
                item.countries.length === 0 ||
                item.smCodesSource.length === 0 ||
                !item.smCodeTarget
              ) {
                throw new Error("国家/渠道不可为空");
              }
            });
          } catch (e) {
            this.$message.warning("财务计费渠道中国家/渠道不可为空...");
            return;
          }
        }

        if (!id) {
          this.loadingBtn = true;
          await customerAdd(subForm);
          this.$message.success("添加成功");
          this.loadingBtn = false;
        } else {
          this.loadingBtn = true;
          await customerEdit(subForm);
          this.$message.success("编辑成功");
          this.loadingBtn = false;
        }

        this.getList();
        this.handleClose();
      } catch (error) {
        console.log(error);
        this.loadingBtn = false;
      }
    },
    // 捕获关闭弹窗
    handleClose() {
      this.open = false;
      this.$nextTick(() => {
        this.reset();
        this.$refs.addForm.clearValidate();
      });
    },
    // 启用、禁用客户
    async activeRate({ row }) {
      try {
        activeMerchantNew(row.merchantId).then(() => {
          this.$message({
            type: "success",
            message: "激活成功!"
          });
          this.getList();
          this.confirmEnabel = false;
        });
      } catch (error) {
        console.log(error);
      }
    },
    async forbidRate({ row }) {
      try {
        forbidMerchant(row.merchantId).then(() => {
          this.$message({
            type: "success",
            message: "禁用成功!"
          });
          this.getList();
          this.confirmEnabel = false;
        });
      } catch (error) {
        console.log(error);
      }
    },
     getAllTpl() {
      shipTplV3GetAll().then(response => {
        this.importTplList = response.data;
      });
    },
    getManByType(mans, type) {
      var target = [];
      for (let i = 0; i < mans.length; i++) {
        const el = mans[i];
        if (el.manType == type) {
          target.push(el.manBusId);
        }
      }
      return target;
    },
    // 编辑弹窗
    async editRate(scope) {
      this.reset();
      this.modelType = 'edit';
      this.title = "修改客户";
      this.addRules.cusCode = [
        { required: true, message: "代码不能为空", trigger: "blur" },
        { min: 1, max: 50, message: "长度在 1 到 50 个字符", trigger: "blur" },
      ];
      this.currentId = scope.row.id;
      await systemCustomerCountryProfitList(scope.row.id).then(res => {
        this.countryRateList = res.data;

      });
      await getCustomer(scope.row.id).then(response => {
        this.formDate = response.data;
        this.formDate.weightRegion = this.formDate.weightRegion + "";
        this.formDate.lessAddBill = this.formDate.lessAddBill + "";
        this.formDate.packMethod = this.formDate.packMethod + "";
        this.formDate.shippingConfigs = this.formDate.shippingConfigs || [];
        this.formDate.foreignShipMethod = this.formDate.foreignShipMethod + '';
        this.formDate.billSituation = this.formDate.billSituation || 1;
        if (this.formDate.level == 0) {
          this.formDate.level = "";
        }
        this.manBusId = this.getManByType(this.formDate.mans, 0);
        this.manBusAssistantId = this.getManByType(this.formDate.mans, 1);
        this.manBuyerId = this.getManByType(this.formDate.mans, 2);
        this.manOrderId = this.getManByType(this.formDate.mans, 3);
        this.manCwId = this.getManByType(this.formDate.mans, 4);
        this.manQualityId = this.getManByType(this.formDate.mans, 5);
        this.myTagList = response.data.tags;
        this.$set(
          this.formDate,
          "taxExemptRule",
          this.normalizeTaxExemptRuleFromApi(this.formDate.taxExemptRule)
        );
        this.taxExemptRuleDirty = false;
        this.clearTaxExemptRuleOnSubmit = false;
      });
      await this.getCurrencyList();
      this.getUserList();
      this.getAllUserList();
      if (this.formDate.merchantId > 0) {
        await getMerchantDetail(this.formDate.merchantId).then(response => {
          this.merchantInfo = response.data;
        });
      }
      getBelong(scope.row.id).then(response => {
        this.myCusList = response.data;
      });
      this.open = true;
    },
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await customerGetList(this.queryParams);
      this.customerList = data.records.map(item => {
        item.edit = false;
        return item;
      });
      this.total = parseInt(data.total);
      this.loading = false;
    },
    // 新增按钮
    async addRate() {
      this.reset();
      this.modelType = 'add';
      this.title = "添加客户";
      this.addRules.cusCode = [
        { required: true, message: "代码不能为空", trigger: "blur" },
        { min: 1, max: 50, message: "长度在 1 到 50 个字符", trigger: "blur" },
        // 增加一条正则匹配校验 末尾字符必须是数字
        { pattern:  /\d$/, message: "客户代码必须是字母或数字且末尾字符必须是数字", trigger: "blur" }
      ];
      this.formDate = {
        id: "",
        weightRegion: "1",
        lessAddBill: "1",
        packMethod: "0",
        declaredPriceCalcMethod: 3,
        shippingConfigs: [],
        perProfit: "",
        isProductCostShowInBillOrder: false,
        packingExclude: true,

        foreignOpFee: 0.41, //海外仓储费
        foreignStepFunc: 'N-1', //海外仓储费
        foreignShipMethod: '0',
        billSituation: 1,
        billRemark: '', // 客户账单备注
        taxExemptRule: {
          countryCodes: [],
          shippingMethodCodes: []
        }
      };
      this.taxExemptRuleDirty = false;
      this.clearTaxExemptRuleOnSubmit = false;
      this.manBusId = [];
      this.manBusAssistantId = [];
      this.manBuyerId = [];
      this.manOrderId = [];
      this.manCwId = [];
      this.manQualityId = [];
      this.lastQuotationBuyerExtra = [];
      this.myTagList = [];
      this.myCusList = [];
      this.merchantInfo = {};
      await this.getCurrencyList();
      this.getUserList();
      this.getAllUserList();
      this.open = true;
    },
    // 表单重置
    reset() {
      this.lastQuotationBuyerExtra = [];
      this.taxExemptRuleDirty = false;
      this.clearTaxExemptRuleOnSubmit = false;
      this.taxExemptDialogVisible = false;
      this.formDate = {
        weightRegion: "1",
        lessAddBill: "1",
        packMethod: "0",
        shippingConfigs: [],
        isProductCostShowInBillOrder: false,
        packingExclude: true,
        billSituation: 1,
      };
      this.resetForm("addForm");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.queryParams.financeUserIds = [];
      this.queryParams.procurementUserIds = [];
      this.queryParams.bsUserIds = [];
      this.queryParams.orderUserIds = [];
      this.queryParams.developmentUserIds = [];
      this.queryParams.qualityUserIds = [];
      this.handleQuery();
    },
    /** 展开/收起高级搜索（与报价中心一致：按钮始终在搜索区最后） */
    handleToggleSenior() {
      this.isSeniorFlg = !this.isSeniorFlg;
      if (
        this.isSeniorFlg &&
        (!this.financeUserOptions || this.financeUserOptions.length === 0)
      ) {
        this.loadAdvancedSearchUserOptions();
      }
    },

    // 高级搜索-人员下拉：按类型复用统一接口 getManageUsersByType
    loadAdvancedSearchUserOptions() {
      // 0：业务开发, 1：业务维护(BS), 2：采购, 3：订单, 4：财务, 5：质检
      getManageUsersByTypeApi({ manType: "4" }).then(res => {
        this.financeUserOptions = res.data || [];
      });
      getManageUsersByTypeApi({ manType: "2" }).then(res => {
        this.procurementUserOptions = res.data || [];
      });
      getManageUsersByTypeApi({ manType: "1" }).then(res => {
        this.bsUserOptions = res.data || [];
      });
      getManageUsersByTypeApi({ manType: "3" }).then(res => {
        this.orderUserOptions = res.data || [];
      });
      getManageUsersByTypeApi({ manType: "0" }).then(res => {
        this.developmentUserOptions = res.data || [];
      });
      getManageUsersByTypeApi({ manType: "5" }).then(res => {
        this.qualityUserOptions = res.data || [];
      });
    },

    rowActive({ row }) {
      if (!row.active) {
        return "warning-row";
      }
      return "";
    },
    // 获取国家列表
    getListCountry() {
      listCountry().then(res => {
        this.countryList = res.data;
        this.bindCountryList = res.data;
      });
    },
    // 过滤国家列表
    countryDataFilter(val) {
      this.value = val;
      if (val) {
        this.bindCountryList = this.countryList.filter(item => {
          if (
            item.countryNameCN.indexOf(val) > -1 ||
            item.countryCode.toUpperCase().indexOf(val.toUpperCase()) > -1
          ) {
            return true;
          }
        });
      } else {
        this.bindCountryList = this.countryList;
      }
    },
    // 设置排除提交订单的国家
    selectExcCountriseSet(val) {
      this.excCountriseSetRow = val;
    },
    sureExcCountriseSet() {
      let params = {
        id:this.excCountriseSetRow.id,
        excludedCountries:this.excCountriseSetRow.excludedCountries
      }
      excCountriseSet(params).then(res => {
        this.$message.success('排除提交订单成功');
        this.$refs.selectCountries.blur();
        // listByMerchantIds([this.excCountriseSetRow.merchantId]).then(dt => {
        //   this.storeList = dt.data;
        // });
      })
    },
    /**
     * 获取发货渠道列表
     * **/
    // 获取发货渠道列表 并组合为tree
    listShippingMethod() {
      getListByScCode().then(response => {
        this.channelOptions = response.data || [];
        this.financialBillingOptions = response.data || [];
      });
    },
    // 获取字典项
    getDictData(){
      // 海外仓算法
      this.getDicts("warhouse_freight_alg").then(response => {
        this.warhouseFreightAlgList = response.data || [];
      })

    },
    // 表格头部和单元格样式
    headerCellClassName({ row, column, rowIndex, columnIndex }) {
      return { padding: "0" };
    },
    cellClassName({ row, column, rowIndex, columnIndex }) {
      return { padding: "0" };
    },

    // 所有店铺列表中根据JST编号查询名称 解除绑定单号 17391535
    handleDpBlur(info, rowItem) {
      if(info && info !== '/'){
        this.loading = true;
        getCodeNameByShopId({ shopId: info }).then(res => {
          rowItem.codeName = res.data;
          rowItem.shopId = info;
          this.loading = false;
          this.isEditBout = false;
          // 绑定单号
          let params = {
            codeName: rowItem.codeName,
            id: rowItem.id,
            shopId: rowItem.shopId
          };
          bindJuShop(params).then(res => {
            this.$message.success("绑定成功");
            this.choiseStore(this.parentTableItem);
          }).catch(err=>{
            rowItem.shopId = '';
          });

        }).catch(err=>{
          this.loading = false;
          rowItem.shopId = '/';
        });

      }else {
        if(info === '' || info === '/'){
          if (rowItem.shopId && rowItem.shopId !== '/') {
            // 解除绑定单号
            let params = {
              codeName: rowItem.codeName,
              id: rowItem.id,
              shopId: ''
            };
            bindJuShop(params).then(res => {
              rowItem.shopId = '';
              this.$message.success("解除绑定成功");
              this.choiseStore(this.parentTableItem);
            })
          }
        }
      }
    },
    // handleDpConfirm(info, rowItem) {
    //   let params = {
    //     codeName: rowItem.codeName,
    //     id: rowItem.id,
    //     shopId: rowItem.shopId
    //   };
    //   bindJuShop(params).then(res => {
    //     this.$message.success("绑定成功");
    //     this.choiseStore(this.parentTableItem);
    //   }).catch(err=>{
    //     rowItem.shopId = '/';
    //   });
    // },
    // 获取商户列表
    getMerchantOptions() {
      listMerchantApi().then(res => {
        this.merchantOptions = res.data;
      });
    },
    // 客户表格勾选
    handleSelectionChange(selection) {
      this.selectedCustomerIds = (selection || []).map(item => item.id);
    },
    // 打开批量设置账单情况弹窗
    openBatchBillSituationDialog() {
      this.batchBillSituationDialog.billSituation = 1;
      this.batchBillSituationDialog.show = true;
    },
    // 组装当前页面筛选条件（与/system/customer/page保持一致）
    buildBatchListQuery() {
      const listQuery = {
        nickName: this.queryParams.nickName,
        cusCode: this.queryParams.cusCode,
        source: this.queryParams.source,
        status: this.queryParams.status,
        level: this.queryParams.level,
        merchantActive: this.queryParams.merchantActive,
        tagName: this.queryParams.tagName,
        billSituation: this.queryParams.billSituation,
        hasReferredClients: this.queryParams.hasReferredClients,
        financeUserIds: this.queryParams.financeUserIds,
        procurementUserIds: this.queryParams.procurementUserIds,
        bsUserIds: this.queryParams.bsUserIds,
        orderUserIds: this.queryParams.orderUserIds,
        developmentUserIds: this.queryParams.developmentUserIds,
        qualityUserIds: this.queryParams.qualityUserIds
      };
      Object.keys(listQuery).forEach(key => {
        const val = listQuery[key];
        if (Array.isArray(val)) {
          if (val.length === 0) {
            delete listQuery[key];
          }
        } else if (val === "" || val === undefined || val === null) {
          delete listQuery[key];
        }
      });
      return listQuery;
    },
    // 批量设置账单情况
    async submitBatchBillSituation() {
      const cmd = {
        billSituation: this.batchBillSituationDialog.billSituation,
        confirmAll: true
      };
      if (this.selectedCustomerIds.length > 0) {
        cmd.customerIds = this.selectedCustomerIds;
      } else {
        const listQuery = this.buildBatchListQuery();
        const hasAnyFilter = Object.keys(listQuery).length > 0;
        if (!hasAnyFilter) {
          this.$alert("请先勾选客户或设置查询条件后再进行批量设置。", "提示", {
            confirmButtonText: "确定",
            type: "warning"
          }).then(() => {
            this.batchBillSituationDialog.show = false;
          });
          return;
        }
        cmd.listQuery = listQuery;
      }
      this.batchBillSituationDialog.loading = true;
      batchBillSituationApi(cmd).then(() => {
        this.$message.success("批量设置成功");
        this.batchBillSituationDialog.show = false;
        this.getList();
      }).finally(() => {
        this.batchBillSituationDialog.loading = false;
      });
    },

    // 复制退货地址链接
    handleCopyUrl(row) {
      const text  = `${process.env.VUE_APP_RETURN_URL}registrationreturn?storeName=${row.name}`;
      // 1. 优先用现代API
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
          this.$message ? this.$message.success('已复制！') : alert('已复制！');
        }, () => {
          this.fallbackCopyTextToClipboard(text);
        });
      } else {
        // 2. 兼容老浏览器
        this.fallbackCopyTextToClipboard(text);
      }
    },
    fallbackCopyTextToClipboard(text) {
      const input = document.createElement('input');
      input.value = text;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand('copy');
        this.$message ? this.$message.success('已复制！') : alert('已复制！');
      } catch (err) {
        this.$message ? this.$message.error('复制失败！') : alert('复制失败！');
      }
      document.body.removeChild(input);
    },
    // 设置客户主账单
    handleChangeIsMain(flg, row){
      this.storeList.forEach(items=>{
        this.$set(items,'masterAccount',false)
      })
      row.masterAccount = true;
      if(row.id){
        masterAccountSet({
          id: row.id,
          masterAccount: true
        }).then(res=>{
            this.$message.success('设置成功');
        })
      }
    },
    // 账单信用金限制处理
    // handleInputZdxyj(value){
    //   console.log(value,'zhentyazheng');
    //   // this.debounceHandleInputZdxyj(value);
    //   // if (value == null || value === '') return;
    //   //   const strValue = String(value);
    //   //   const dotIndex = strValue.indexOf('.');
    //   //   if (dotIndex !== -1 && strValue.length - dotIndex > 3) {
    //   //     this.formDate.billCreditDeposit = strValue.slice(0, dotIndex + 3);
    //   //   }
    // },
     // 账单信用金失焦处理
     handleBlurZdxyj(value){
      if (this.formDate.billCreditDeposit && !isNaN(this.formDate.billCreditDeposit)) {
        this.formDate.billCreditDeposit = parseFloat(this.formDate.billCreditDeposit).toFixed(2);
      }
    },
    // 收起平均利润率折叠面板
    handleCollapseClose() {
      this.activeCollapseNames = [];
    },
    // 查看联系方式
    viewContactInfo(row){
      // 将表格行数据赋值给弹窗数据
      this.contactDialogData.currentContactData = {
        id: row.id,
        email: row.email || '',
        whatsApp: row.whatsApp || '',
        slack: row.slack || '',
        discord: row.discord || ''
      };
      this.contactDialogData.show = true;
    },
    //
    handleContactSave(){
      this.getList();
    },
    // 设置无效店铺
    handleInvalidStore(e,row){
      console.log(e,row,'看看');
      const params = {
        id: row.id,
        performanceDisable: e
      };
      performanceDisableSetApi(params).then(res=>{
        this.$message.success('设置无效店铺成功!');
      });
    },
    /**
     * 复制账期申请链接
     * **/
    handleCopyTermLink(row){
      // 获取当前API 末尾内容
      // let systypeBz = process.env.VUE_APP_BASE_API.split('/').pop();
      let strImportStr = '';
      const  {origin} = window.location;
      strImportStr = `${origin}/member/#/`

      const text  = `${strImportStr}termApplicationForm?cusCode=${row.cusCode}`;
      // 1. 优先用现代API
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
          this.$message ? this.$message.success('已复制！') : alert('已复制！');
        }, () => {
          this.fallbackCopyTextToClipboard(text);
        });
      } else {
        // 2. 兼容老浏览器
        this.fallbackCopyTextToClipboard(text);
      }
    },

  }
};
</script>
<style lang="scss" scoped>
.btn {
  margin: 0 10px;
}

.deleteBtn {
  margin-left: 10px;
}
.el-tag + .el-tag {
  margin-left: 10px;
}
.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}
.input-new-tag {
  width: 90px;
  margin-left: 10px;
  vertical-align: bottom;
}
.dividerTitClass {
  padding: 2px 15px 15px 15px;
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
.custom-form-item .el-input,
.custom-form-item .el-select {
  width: 100%;
}
.imgplus-icon {
  width: 100%;
  height: 35px;
  text-align: center;
  box-sizing: border-box;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
  //border-left: 1px solid #EBEEF5;
  //border-right: 1px solid #EBEEF5;
}
.dilogmodel-box {
  ::v-deep .el-dialog__body {
    padding: 20px 40px;
    box-sizing: border-box;
  }
}
::v-deep .el-radio {
  margin-right: 20px;
}

.ellinkbox-text {
  color: #409eff;
  ::v-deep .el-link--inner {
    width: 90%;
    display: inline-block;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
  }
}
.contryallbox {
  box-sizing: border-box;
  padding-left: 20px;
  ::v-deep .el-divider {
    margin: 8px 0 !important;
  }
}
.tficon{
  font-size: 13px;
}

/* 排除国家提交订单固定底部按钮 */
.custom-select-popper .select-footer {
  position: sticky;
  bottom: 0;
  background-color: #fff;
  z-index: 1;
  padding: 8px;
  text-align: center;
  border-top: 1px solid #eee;
}

::v-deep .el-collapse {
  border-top: none;
  border-bottom: none;
  .el-collapse-item__header {
    border: none;
    background-color: transparent;
  }
  .el-collapse-item__arrow {
      display: none;
    }
  .el-collapse-item__wrap {
    border: none;
    background-color: transparent;
  }
}

// 自定义标题样式
.collapse-title {
  color: #409EFF;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  margin-top: -12px;

  .collapse-icon {
    margin-left: 5px; // 箭头图标距离文字5px
    font-size: 12px;
    transition: transform 0.3s;
  }
}

.collapse-footer {
  margin-top: 15px;
  padding-top: 15px;
  text-align: left;

  .collapse-close-btn {
    color: #409EFF;
    font-weight: 500;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    font-size: 14px;
    transition: all 0.3s;

    &:hover {
      color: #66B1FF;
    }

    i {
      margin-left: 5px;
      font-size: 12px;
    }
  }
}

.tax-exempt-summary {
  margin-left: 12px;
  color: #909399;
  font-size: 12px;
  vertical-align: middle;
}
.tax-exempt-dialog-tip {
  margin: 0 0 16px;
  color: #909399;
  font-size: 12px;
  line-height: 1.5;
}
.tax-exempt-dialog-select {
  width: 100%;
}
.tax-exempt-tooltip-select-wrap {
  display: block;
  width: 100%;
}

</style>

<style lang="scss">
/* 不收税弹窗：仅「+N」触发，fixed 浮层（非 el-tooltip 包裹整框） */
.tax-exempt-collapse-float-panel {
  position: fixed;
  z-index: 5000;
  max-width: 420px;
  padding: 8px 10px;
  border-radius: 4px;
  background: #303133;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.15);
  pointer-events: auto;
  .tax-exempt-tooltip-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    line-height: 1.5;
  }
  .tax-exempt-tooltip-chip {
    display: inline-block;
    padding: 2px 8px;
    border: 1px solid rgba(255, 255, 255, 0.4);
    border-radius: 4px;
    font-size: 12px;
    color: #fff;
  }
}
</style>
