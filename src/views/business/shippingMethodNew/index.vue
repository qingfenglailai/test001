<!--运输方式管理new-->
<template>
  <div class="app-container">
    <el-form
      :model="queryParams"
      ref="queryForm"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
      @submit.native.prevent
    >
      <el-form-item label="关键字" prop="key">
        <el-input
          v-model="queryParams.key"
          placeholder="请输入代码/名称"
          clearable
          size="small"
          @keyup.enter.native="handleQuery"
        />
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
      </el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-col :span="2">
        <el-button
          type="text"
          icon="el-icon-refresh"
          size="mini"
          @click="handleSync"
          >更新服务商基础信息</el-button
        >
      </el-col>
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>
    <el-table
      v-loading="loading"
      :data="noticeList"
      :row-class-name="rowActive"
    >
      <el-table-column
        label="序号"
        fixed="left"
        type="index"
        show-overflow-tooltip
        width="50"
      />
      <el-table-column label="服务商名称" align="center" prop="spName" />
      <el-table-column label="服务商代码" align="center" prop="spCode" />
      <el-table-column
        fixed="right"
        label="操作"
        align="center"
        width="100"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-search"
            @click="detail(scope.row)"
            >详情</el-button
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
    <!-- 详情弹窗 渠道 -->
    <el-drawer :title="title" :visible.sync="open" append-to-body size="75%">
      <div class="drawbox-detail">
        <el-form
          :model="dialogParams"
          ref="dialogFormRef"
          :inline="true"
          label-width="68px"
          @submit.native.prevent
        >
          <el-form-item label="渠道代码">
            <el-input
              v-model="dialogParams.key"
              placeholder="请输入渠道代码"
              clearable
              size="small"
              @keyup.enter.native="searchShipCode"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" size="mini" @click="searchShipCode"
            >搜索</el-button
            >
          </el-form-item>
          <el-form-item>
            <el-button type="primary" size="mini" @click="mulSetLevel"
            >批量设置等级</el-button
            >
          </el-form-item>
          <el-form-item>
            <el-button type="primary" size="mini" @click="mulSetCoef"
            >批量设置抛比系数</el-button
            >
          </el-form-item>
          <el-form-item>
            <el-button type="primary" size="mini" @click="mulSetShipTime"
            >批量设置时效</el-button
            >
          </el-form-item>
        </el-form>
        <el-table
          v-loading="loadingDe"
          :data="secondList"
          :row-class-name="rowActive"
          @selection-change="handleSelectionChange"
          :height="secondListHeight"
        >
          <el-table-column type="selection" fixed width="55"> </el-table-column>
          <el-table-column
            label="序号"
            type="index"
            align="center"
            show-overflow-tooltip
          />
          <!-- <el-table-column label="运输方式英文名" align="center" prop="smName" width="200"/> -->
          <!-- <el-table-column label="运输方式中文名" align="center" prop="smNameCn" width="200"/> -->
          <el-table-column
            label="渠道代码"
            align="center"
            prop="scCode"
            width="180"
          />
          <!-- <el-table-column label="AP服务代码" align="center" prop="asCode" width="100"/> -->
          <!-- <el-table-column label="承运商英文名" align="center" prop="smCarrierName" width="100"/> -->
           <el-table-column label="渠道中文名" align="center" prop="smNameCn" width="150" show-overflow-tooltip/>
          <el-table-column label="报价别称" align="center" min-width="140" show-overflow-tooltip>
            <template slot-scope="scope">
              <quote-alias-cell :row="scope.row" @save="handleQuoteAliasSave" />
            </template>
          </el-table-column>
          <el-table-column label="轨迹地址" align="center" prop="url" min-width="200" show-overflow-tooltip />
          <el-table-column label="抛比系数" align="center" min-width="100" show-overflow-tooltip>
            <template slot="header" slot-scope="scope">
              <span>抛比系数</span>
              <el-tooltip placement="top">
                <div slot="content">
                  格式要求为：DEFAULT:8000;GB:6000;AU:5000，<br/>
                  其中DEFAULT为默认值，未设置国家的都按照该值，<br/>
                  无抛重系数的可不设置
                </div>
                <i
                  class="el-icon-question"
                  style="cursor: pointer;color: #909399;margin-left: 5px;"
                ></i>
              </el-tooltip>
            </template>
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.volumeRateCoef"
                :isClear ="true"
                @hdBlur="handleChBlur($event, scope.row)"
                @addDefault="defaultHandle(scope.row)"
              ></editableCell>
            </template>
          </el-table-column>
          <el-table-column label="设置渠道等级" align="center" width="150" prop="scCode">
            <template slot-scope="scope">
              <el-select
                size="mini"
                v-model="scope.row.shippingLevel"
                @change="selectOne(scope.row)"
                clearable
              >
                <el-option
                  v-for="(item, index) in shippingLevelOptions"
                  :key="index"
                  :label="item.dictLabel"
                  :value="item.dictValue"
                >
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column
            label="标发方式"
            align="center"
            width="150"
          >
            <template slot="header" slot-scope="scope">
              <span>标发方式</span>
              <el-tooltip placement="top">
                <div slot="content">
                  仅限订单组设置，该渠道勾选后聚水潭所有客户发该<br />渠道的订单都会按照指定方式标发，未设置的会按照商户<br />管理里面的配置标发
                </div>
                <i
                  class="el-icon-question"
                  style="cursor: pointer; color: #909399; margin-left: 5px"
                ></i>
              </el-tooltip>
            </template>
            <template slot-scope="scope">
              <!-- <el-checkbox
                v-model="scope.row.headFulfillFlag"
                @change="checkHandle(scope.row)"
                >头程标发</el-checkbox
              > -->
              <el-select
                size="mini"
                v-model="scope.row.fulfillWay"
                @change="selectOneWay(scope.row)"
                clearable
              >
                <el-option
                  v-for="(item, index) in fulfillWayOptions"
                  :key="index"
                  :label="item.dictLabel"
                  :value="item.dictValue"
                >
                </el-option>
              </el-select>
            </template>
          </el-table-column>

          <el-table-column
            label="属性"
            align="center"
            width="160"
            prop="attrList"
          >
            <template slot-scope="scope">
              <el-select
                size="mini"
                v-model="scope.row.attrList"
                multiple
                clearable
                collapse-tags
                @change="setChannelProperties(scope.row)"
              >
                <el-option
                  v-for="(item, index) in attrOptions"
                  :key="index"
                  :label="item.dictLabel"
                  :value="item.dictValue"
                >
                </el-option>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column
            align="center"
            width="160"
            prop="shippingTimeliness"
          >
            <template #header>
              <span>时效</span><br/><span>workdays</span>
            </template>
            <template slot-scope="scope">
              <editableCell
                :inputValue="scope.row.shippingTimeliness"
                :isEditBout="!scope.row.shippingTimeliness ? true : false"
                @hdBlur="handleChBlurShippingTimeliness($event, scope.row, 'shippingTimeliness')"
              ></editableCell>
            </template>
          </el-table-column>

          <el-table-column
            fixed="right"
            label="操作"
            align="center"
            width="200"
            class-name="small-padding fixed-width"
          >
            <template slot-scope="scope">
              <el-button
                size="mini"
                type="text"
                icon="el-icon-edit"
                @click="edit(scope.row)"
              >轨迹</el-button
              >
              <el-button
                size="mini"
                type="text"
                icon="el-icon-view"
                @click="getDetailByAscode(scope.row)"
              >更多渠道</el-button
              >
              <el-button
                v-if="showShippingMethodDeleteBtn"
                size="mini"
                type="text"
                class="btn-delete-danger"
                @click="handleDeleteChannel(scope.row, 'second')"
              >删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-drawer>
    <!-- 详情弹窗 衍生层 -->
    <el-dialog :title="modelAsCodeObj.title"
               :visible.sync="modelAsCodeObj.open"
               :width="modelAsCodeObj.width"
    :before-close="closeModelAsCodeObj"
    >
      <el-form
        :model="modelAsCodeObj.dialogParams"
        ref="dialogFormRef"
        :inline="true"
        label-width="68px"
        @submit.native.prevent
      >
        <el-form-item label="渠道代码" prop="">
          <el-input
            v-model="modelAsCodeObj.dialogParams.key"
            placeholder="请输入渠道代码"
            clearable
            size="small"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="mini" @click="searchShipCode2"
          >搜索</el-button
          >
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="mini" @click="mulSetLevel"
          >批量设置等级</el-button
          >
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="mini" @click="mulSetCoef"
          >批量设置抛比系数</el-button
          >
        </el-form-item>
<!--        <el-form-item>-->
<!--          <el-button type="primary" size="mini" @click="mulSetShipTime"-->
<!--          >批量设置时效</el-button-->
<!--          >-->
<!--        </el-form-item>-->
      </el-form>
      <el-table
        v-loading="modelAsCodeObj.loadingDe"
        :data="modelAsCodeObj.dataList"
        :row-class-name="rowActive"
        @selection-change="handleSelectionChange"
        max-height="500"
      >
        <el-table-column type="selection"   fixed width="55"> </el-table-column>
        <el-table-column
          label="序号"
          type="index"
          align="center"
          show-overflow-tooltip
        />
        <!-- <el-table-column label="运输方式英文名" align="center" prop="smName" width="200"/> -->
        <!-- <el-table-column label="运输方式中文名" align="center" prop="smNameCn" width="200"/> -->
        <el-table-column
          label="渠道代码"
          align="center"
          prop="scCode"
          width="180"
        />
        <el-table-column label="渠道中文名" align="center" prop="smNameCn" width="150" show-overflow-tooltip />
        <!-- <el-table-column label="AP服务代码" align="center" prop="asCode" width="100"/> -->
        <!-- <el-table-column label="承运商英文名" align="center" prop="smCarrierName" width="100"/> -->
        <!-- <el-table-column label="承运商中文名" align="center" prop="smCarrierNameCn" width="100"/> -->
        <el-table-column label="报价别称" align="center" min-width="140" show-overflow-tooltip>
          <template slot-scope="scope">
            <quote-alias-cell :row="scope.row" @save="handleQuoteAliasSave" />
          </template>
        </el-table-column>
        <el-table-column label="轨迹地址" align="center" prop="url" min-width="200" show-overflow-tooltip />
        <el-table-column label="抛比系数" align="center" min-width="100" show-overflow-tooltip>
          <template slot="header" slot-scope="scope">
            <span>抛比系数</span>
            <el-tooltip placement="top">
              <div slot="content">
                格式要求为：DEFAULT:8000;GB:6000;AU:5000，<br/>
                其中DEFAULT为默认值，未设置国家的都按照该值，<br/>
                无抛重系数的可不设置
              </div>
              <i
                class="el-icon-question"
                style="cursor: pointer;color: #909399;margin-left: 5px;"
              ></i>
            </el-tooltip>
          </template>
          <template slot-scope="scope">
            <editableCell
              :inputValue="scope.row.volumeRateCoef"
              :isClear ="true"
              @hdBlur="handleChBlur($event, scope.row)"
              @addDefault="defaultHandle(scope.row)"
            ></editableCell>
          </template>
        </el-table-column>
        <el-table-column label="设置渠道等级" align="center" width="150" prop="scCode">
          <template slot-scope="scope">
            <el-select
              size="mini"
              v-model="scope.row.shippingLevel"
              @change="selectOne(scope.row)"
              clearable
            >
              <el-option
                v-for="(item, index) in shippingLevelOptions"
                :key="index"
                :label="item.dictLabel"
                :value="item.dictValue"
              >
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column
          label="标发方式"
          align="center"
          width="150"
        >
          <template slot="header" slot-scope="scope">
            <span>标发方式</span>
            <el-tooltip placement="top">
              <div slot="content">
                仅限订单组设置，该渠道勾选后聚水潭所有客户发该<br />渠道的订单都会按照指定方式标发，未设置的会按照商户<br />管理里面的配置标发
              </div>
              <i
                class="el-icon-question"
                style="cursor: pointer; color: #909399; margin-left: 5px"
              ></i>
            </el-tooltip>
          </template>
          <template slot-scope="scope">
            <!-- <el-checkbox
              v-model="scope.row.headFulfillFlag"
              @change="checkHandle(scope.row)"
              >头程标发</el-checkbox
            > -->
            <el-select
              size="mini"
              v-model="scope.row.fulfillWay"
              @change="selectOneWay(scope.row)"
              clearable
            >
              <el-option
                v-for="(item, index) in fulfillWayOptions"
                :key="index"
                :label="item.dictLabel"
                :value="item.dictValue"
              >
              </el-option>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column
          label="属性"
          align="center"
          width="160"
          prop="attrList"
        >
          <template slot-scope="scope">
            <el-select
              size="mini"
              v-model="scope.row.attrList"
              multiple
              clearable
              collapse-tags
              @change="setChannelProperties(scope.row)"
            >
              <el-option
                v-for="(item, index) in attrOptions"
                :key="index"
                :label="item.dictLabel"
                :value="item.dictValue"
              >
              </el-option>
            </el-select>
          </template>
        </el-table-column>
<!--        <el-table-column-->
<!--          align="center"-->
<!--          width="160"-->
<!--          prop="shippingTimeliness"-->
<!--        >-->
<!--          <template #header>-->
<!--            <span>时效</span><br/><span>workdays</span>-->
<!--          </template>-->
<!--          <template slot-scope="scope">-->
<!--            <editableCell-->
<!--              :inputValue="scope.row.shippingTimeliness"-->
<!--              @hdBlur="handleChBlurShippingTimeliness2($event, scope.row, 'shippingTimeliness')"-->
<!--            ></editableCell>-->
<!--          </template>-->
<!--        </el-table-column>-->

        <el-table-column
          fixed="right"
          label="操作"
          align="center"
          width="220"
          class-name="small-padding fixed-width"
        >
          <template slot-scope="scope">
            <el-checkbox
              disabled
              v-if="scope.row.defaultChannel"
              style="margin-right: 10px;"
              v-model="scope.row.defaultChannel">默认</el-checkbox>
            <el-button
              v-if="!scope.row.defaultChannel"
              size="mini"
              type="text"
              @click="setAsDefault(scope.row)"
            >设为默认</el-button>
            <el-button
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click="setTheTrackAddress(scope.row)"
            >轨迹</el-button
            >
            <el-button
              v-if="showShippingMethodDeleteBtn"
              size="mini"
              type="text"
              class="btn-delete-danger"
              @click="handleDeleteChannel(scope.row, 'ascode')"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
    <!-- 详情弹窗里面的编辑弹窗 -->
    <el-dialog :title="titleForm" :visible.sync="openForm" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="24">
            <el-form-item label="渠道代码" label-width="200">
              <span>{{ form.scCode }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="自定义轨迹地址" label-width="200">
              <!-- <span>{{form.url}}</span> -->
              <el-input
                v-model="form.url"
                @input="onInput($event)"
                clearable
                maxlength="150"
                placeholder="地址必需包括“http://”,并且不可以添加“?”、“%”等特殊字符  例如：http://www.17track.net/"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="报价别称" label-width="200">
              <div class="quote-alias-field">
                <el-input
                  v-model="form.quoteAlias"
                  class="quote-alias-dialog-input"
                  clearable
                  maxlength="150"
                  placeholder="请输入报价别称，最多150字"
                />
                <div class="quote-alias-count">
                  {{ (form.quoteAlias || "").length }}/150
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 详情弹窗里面的批量设置等级弹窗 -->
    <el-dialog
      title="批量设置渠道等级"
      :visible.sync="openlevel"
      width="500px"
      append-to-body
    >
      <el-form ref="levelFormRef" :model="levelForm" label-width="80px">
        <el-form-item label="渠道等级" prop="">
          <el-select clearable v-model="levelForm.shippingLevel">
            <el-option
              v-for="(item, index) in shippingLevelOptions"
              :key="index"
              :label="item.dictLabel"
              :value="item.dictValue"
            >
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="cancel1">取 消</el-button>
        <el-button size="small" type="primary" @click="submitForm1"
          >确 定</el-button
        >
      </div>
    </el-dialog>
    <!--详情弹窗里面的批量设置抛比系数  -->
    <el-dialog
      title="批量设置抛比系数"
      :visible.sync="openCoef"
      width="500px"
      append-to-body
    >
      <el-form ref="CoefFormRef" :model="coefForm" >
        <el-form-item>
          <el-input size="mini" clearable v-model="coefForm.volumeRateCoef"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="cancel2">取 消</el-button>
        <el-button size="small" type="primary" @click="submitForm2"
          >确 定</el-button
        >
      </div>
    </el-dialog>
    <!-- 详情弹窗里面的批量设置时效弹窗 -->
    <el-dialog
      title="批量设置时效弹窗"
      :visible.sync="openShipTime"
      width="500px"
      append-to-body
    >
      <el-form ref="shipTimeForm" :model="shipTimeForm" label-width="80px">
        <el-form-item label="设置时效" prop="">
          <el-input size="small" clearable v-model="shipTimeForm.shippingTimeliness"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button size="small" @click="cancelShipTime">取 消</el-button>
        <el-button size="small" type="primary" @click="submitFormShipTime"
        >确 定</el-button
        >
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  listProvider,
  listDefaultChannelBySpCode,
  updateShippingMethod,
  deleteShippingMethodChannel,
  syncShippingMethod,
  updateShippingLevel,
  setFulfillWayApi,
  updateVolumeRateCoef,
  listByAsCode,
  updateTimeliness
} from "@/api/business/shippingMethod";
import editableCell from "@/components/PageComponents/editableCell.vue";
import QuoteAliasCell from "./components/QuoteAliasCell.vue";
import { Checkbox } from "element-ui";

export default {
  name: "ShippingMethod",
  components: {
    editableCell,
    QuoteAliasCell
  },
  data() {
    return {
      modelAsCodeObj:{
        title:'衍生渠道',
        open: false,
        width: '75%',
        dialogParams: {
          key: ''
        },
        loadingDe:false,
        dataList:[],
        item: null,
      }, //渠道衍生弹框
      loadingDe: false, // 详情弹窗加载
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 表格数据
      noticeList: [],
      secondList: [],
      secondListHeight: 500,
      // 弹出层标题
      title: "",
      titleForm: "",
      // 是否显示弹出层
      open: false,
      openForm: false,
      openlevel: false,
      openCoef: false,
      openShipTime: false,
      // 查询参数
      queryParams: {
        // current: 1,
        // size: 10,
        key: ''
      },
      // 表单参数（须预先声明字段，否则 Vue2 对后续动态添加的属性不是响应式，报价别称无 @input 强刷时会无法输入）
      form: {
        id: null,
        spCode: "",
        scCode: "",
        url: "",
        quoteAlias: ""
      },
      rules: {
        url: [
          { required: true, message: "自定义轨迹地址不能为空", trigger: "blur" }
        ]
      },
      shippingLevelOptions: [], // 渠道等级
      fulfillWayOptions: [], // 标发方式
      dialogParams: {
        shipMethod: "", // 运输方式
        spCode: "", // 渠道代码
        key: '',
        items: null
      },
      levelForm: {
        shippingLevel: ""
      },
      shipTimeForm: {
        shippingTimeliness: ""
      },
      coefForm:{
        volumeRateCoef: 'DEFAULT:'
      },
      mulselectionIds: "",
      attrOptions: [], // 属性option
      trackType: 'drawbox' // 轨迹页面类型 drawbox 抽屉, model 弹框
    };
  },
  created() {
    this.getList();
    this.getDictData();
  },
  computed: {
    /** 仅登录用户名为 admin 时展示删除（与后端超级管理员校验一致） */
    showShippingMethodDeleteBtn() {
      const loginName = (
        this.$store.getters.name ||
        (this.$store.state.user.userInfo &&
          this.$store.state.user.userInfo.userName) ||
        ""
      ).trim();
      return loginName === "admin";
    }
  },
  methods: {
    onInput(e) {
      this.$forceUpdate();
    },
    /** 查询列表 */
    getList() {
      this.loading = true;
      listProvider(this.queryParams).then(response => {
        this.noticeList = response.data;
        // this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    handleSync() {
      this.$confirm("确认同步服务商基础信息吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        syncShippingMethod().then(() => {
          this.$message({
            type: "success",
            message: "同步操作执行中!"
          });
          this.getList();
        });
      });
    },
    /**
     * 轨迹弹框确认修改
     * **/
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          updateShippingMethod({
            id: this.form.id,
            url: this.form.url,
            quoteAlias: (this.form.quoteAlias || "").slice(0, 150)
          }).then(response => {
            this.msgSuccess("修改成功");
            this.openForm = false;
            this.loadingDe = true;
            if(this.trackType === 'drawbox'){
              listDefaultChannelBySpCode({
                spCode: this.dialogParams.spCode
              }).then(dt => {
                this.secondList = dt.data;
                this.loadingDe = false;
              });
            }
            if(this.trackType === 'model'){
              listByAsCode({asCode: this.modelAsCodeObj.item.asCode}).then(res=>{
                this.modelAsCodeObj.loadingDe = false;
                this.modelAsCodeObj.dataList = res.data;
                this.loadingDe = false;
              })
            }
          });
        }
      });
    },
    // 取消按钮
    cancel() {
      this.openForm = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 服务商 详情
    detail(row) {
      this.dialogParams.spCode = "";
      this.dialogParams.key= "";
      this.open = true;
      this.title = `运输方式-${row.spName}`;
      this.secondList = [];
      this.loadingDe = true;
       this.dialogParams.spCode = row.spCode;
       this.dialogParams.items = row;
       this.trackType = 'drawbox';
      listDefaultChannelBySpCode({
        spCode: row.spCode
      }).then(dt => {
        this.loadingDe = false;
        this.secondList = dt.data;
        this.dialogParams.shipMethod = row.spName;
        this.$nextTick(()=>{
          this.secondListHeight = `calc(100vh - 175px)`
        })
      });
    },
    // 轨迹弹框
    edit(row) {
      this.openForm = true;
      this.titleForm = row.spName;
      this.form.id = row.id;
      this.form.spCode = row.spCode;
      this.form.scCode = row.scCode;
      this.form.url = row.url;
      this.form.quoteAlias = row.quoteAlias != null ? row.quoteAlias : "";
    },
    /** 报价别称：双击编辑后失焦保存 */
    handleQuoteAliasSave({ row, value, prev }) {
      const t = (value || "").slice(0, 150);
      if (t === prev) {
        return;
      }
      updateShippingMethod({ id: row.id, quoteAlias: t })
        .then(() => {
          this.$message.success("报价别称已保存");
          row.quoteAlias = t;
        })
        .catch(() => {});
    },
    /** listType: second=抽屉列表，ascode=衍生渠道弹窗列表 */
    handleDeleteChannel(row, listType) {
      this.$confirm(
        "删除后该运输方式将无法使用，且可能影响报价或订单。是否确认删除？",
        "警告",
        {
          type: "warning",
          dangerouslyUseHTMLString: true,
          customClass: "shipping-method-delete-confirm",
          confirmButtonText: "确认删除",
          cancelButtonText: "取消"
        }
      )
        .then(() => {
          deleteShippingMethodChannel(row.id).then(() => {
            this.$message.success("删除成功");
            if (listType === "second") {
              this.searchShipCode();
            } else {
              this.searchShipCode2();
            }
          });
        })
        .catch(() => {});
    },
    rowActive({ row, rowIndex }) {
      if (!row.active) {
        return "warning-row";
      }
      return "";
    },
    // 获取字典数据
    getDictData() {
      this.getDicts("shipping-level-type").then(res => {
        this.shippingLevelOptions = res.data;
      });
      this.getDicts("fullfill_way").then(res => {
        this.fulfillWayOptions = res.data;
      });

      this.getDicts("product_attribute").then(res => {
        this.attrOptions = res.data;
      });

    },
    // 渠道等级设置
    selectOne(row) {
      updateShippingLevel({
        ids: [row.id],
        shippingLevel: row.shippingLevel
      }).then(res => {
        this.$message.success("设置等级成功");
      });
    },
    // 查询渠道代码
    searchShipCode() {
      this.loadingDe = true;
      listDefaultChannelBySpCode({
        key: this.dialogParams.key,
        spCode: this.dialogParams.spCode
      }).then(res => {
        this.loadingDe = false;
        this.secondList = res.data;
      });
    },
    // 查询渠道代码
    searchShipCode2() {
      this.modelAsCodeObj.loadingDe = true;
      listByAsCode({
        key: this.modelAsCodeObj.dialogParams.key,
        asCode: this.modelAsCodeObj.item.asCode
      }).then(res => {
        this.modelAsCodeObj.loadingDe = false;
        this.modelAsCodeObj.dataList = res.data;
      });
    },
    // 验证勾选
    isValidField(val){
      if(Array.isArray(val)){
        return val.length > 0
      }
      return val !== null && val !== undefined && val !== '';
    },
    // 批量設置等級
    mulSetLevel() {
      if (!this.isValidField(this.mulselectionIds)) {
        return this.$message({
          type: "warning",
          message: "请选择渠道"
        });
      }
      this.openlevel = true;
    },
    // 获取多选
    handleSelectionChange(selection) {
      this.mulselectionIds = selection.map(item => item.id);
    },
    cancel1() {
      this.openlevel = false;
      this.levelForm.shippingLevel = "";
    },
    submitForm1() {
      updateShippingLevel({
        ids: this.mulselectionIds,
        shippingLevel: this.levelForm.shippingLevel
      }).then(res => {
        this.$message.success("批量设置等级成功");
        this.openlevel = false;
        this.loadingDe = true;
        listDefaultChannelBySpCode({
            key: this.dialogParams.shipMethod,
            spCode: this.dialogParams.spCode
          }).then(dt => {
          this.secondList = dt.data;
          this.loadingDe = false;
        });
      });
    },
    // 头程标发
    // checkHandle(row) {
    //   updateHeadSendFlag({
    //     id: row.id,
    //     headFulfillFlag: row.headFulfillFlag
    //   }).then(res => {
    //     this.$message.success("设置标发方式成功");
    //   });
    // },

    // 头程标发
    selectOneWay(row) {
      setFulfillWayApi({
        id: row.id,
        fulfillWay: row.fulfillWay ==  '' ? 0 : row.fulfillWay,
      }).then(res => {
        this.$message.success("设置标发方式成功");
      });
    },


    // 抛比系数设置
    handleChBlur(info, rowItem) {
      if(rowItem.volumeRateCoef ===  "DEFAULT:" || info ===  "DEFAULT:"){
         rowItem.volumeRateCoef = ''
      }
      if(info !==  "DEFAULT:"){
        rowItem.volumeRateCoef = info
      }
      // 用户输入中文冒号和分号转化英文冒号和分号，小写转大写
      const formattedInfo = info ? info.replace(/：/g, ':').replace(/；/g, ';').toUpperCase() : info;
      let params = {
        ids: [rowItem.id],
        volumeRateCoef: formattedInfo
      };
      if(params.volumeRateCoef === "DEFAULT:"){
        params.volumeRateCoef = ""
        return
      }
      updateVolumeRateCoef(params)
        .then(res => {
          this.$message.success("设置抛比系数成功");
        })
    },
    // 设置默认值
    defaultHandle(row){
      row.volumeRateCoef === "" ?  row.volumeRateCoef ='DEFAULT:': row.volumeRateCoef = row.volumeRateCoef
    },
    // 批量设置抛比系数
    mulSetCoef(){
      this.coefForm.volumeRateCoef = "DEFAULT:"
      if (!this.isValidField(this.mulselectionIds)) {
        return this.$message({
          type: "warning",
          message: "请选择渠道"
        });
      }
      this.openCoef = true;
    },
    cancel2() {
      this.openCoef = false;
      this.coefForm.volumeRateCoef = "DEFAULT:";
    },
    submitForm2() {
      if(this.coefForm.volumeRateCoef === "DEFAULT:"){
        return this.$message.warning("请输入抛比系数")
      }
        const formattedInfo = this.coefForm.volumeRateCoef.replace(/：/g, ':').replace(/；/g, ';').toUpperCase();
        let params = {
          ids: this.mulselectionIds,
          volumeRateCoef: formattedInfo
        }
        updateVolumeRateCoef(params).then(res => {
          this.$message.success("设置抛比系数成功");
          this.openCoef = false;
          this.loadingDe = true;
          listDefaultChannelBySpCode({
            key: this.dialogParams.shipMethod,
            spCode: this.dialogParams.spCode
          }).then(dt => {
            this.secondList = dt.data;
            this.loadingDe = false;
          });
        })
    },
    /**
     * 批量设置时效 层级1
     * **/
    mulSetShipTime(){
      if (!this.isValidField(this.mulselectionIds)) {
        return this.$message({
          type: "warning",
          message: "请选择渠道"
        });
      }
      this.openShipTime = true;
    },

    /**
     * 更多渠道 渠道查看详情 通过asCode
     * **/
    getDetailByAscode(row){
      this.modelAsCodeObj.dialogParams.key = '';
      this.modelAsCodeObj.item = row;
      this.modelAsCodeObj.open = true;
      this.modelAsCodeObj.title = `${row.smNameCn} -- ${row.asCode}`;
      this.modelAsCodeObj.loadingDe = true;
      this.trackType = 'model';
      listByAsCode({asCode: row.asCode}).then(res=>{
        this.modelAsCodeObj.loadingDe = false;
        this.modelAsCodeObj.dataList = res.data;
      })
    },
    /**
     * 设为默认渠道
     * **/
    setAsDefault(row){
      updateShippingMethod({ id: row.id, defaultChannel: true }).then(res=>{
        this.modelAsCodeObj.loadingDe = true;
        this.$message.success("设置默认渠道成功");
        listByAsCode({asCode: this.modelAsCodeObj.item.asCode}).then(res=>{
          this.modelAsCodeObj.loadingDe = false;
          this.modelAsCodeObj.dataList = res.data;
        })
      })
    },
    /**
     * 设置衍生层 渠道 轨迹
     * **/
    setTheTrackAddress(row){
      this.openForm = true;
      this.titleForm = row.spName;
      this.form.id = row.id;
      this.form.spCode = row.spCode;
      this.form.scCode = row.scCode;
      this.form.url = row.url;
      this.form.quoteAlias = row.quoteAlias != null ? row.quoteAlias : "";
    },

    /**
     * 设置渠道属性
     * **/
    setChannelProperties(row){
      updateShippingLevel({
        ids: [row.id],
        attrList: row.attrList
      }).then(res => {
        this.$message.success("设置渠道属性成功");
      });
    },
    /**
     * 衍生层渠道弹框关闭
     * **/
    closeModelAsCodeObj(){
      this.modelAsCodeObj.open = false;
      this.trackType = 'drawbox';
    },

    /**
     * 时效失去焦点保存 层级1
     * **/
    handleChBlurShippingTimeliness(info, row, key){
      if(!info)return
      if(info === row[key])return;
      row[key] = info;
      row.ids = [row.id];
      updateTimeliness(row).then(res=>{
        this.$message.success("设置时效成功");
        this.searchShipCode();
      })
    },
    /**
     * 时效失去焦点保存 层级2
     * **/
    handleChBlurShippingTimeliness2(info, row, key){
      if(!info)return
      if(info === row[key])return;
      row[key] = info;
      row.ids = [row.id];
      updateTimeliness(row).then(res=>{
        this.$message.success("设置时效成功");
        this.searchShipCode2();
      })
    },
    /**
     * 批量设置时效弹框确认 和取消
     * **/
    submitFormShipTime(){
      updateTimeliness({
        ids: this.mulselectionIds,
        shippingTimeliness: this.shipTimeForm.shippingTimeliness
      }).then(res => {
        this.$message.success("批量设置时效成功");
        this.openShipTime = false;
        this.loadingDe = true;
        listDefaultChannelBySpCode({
          key: this.dialogParams.shipMethod,
          spCode: this.dialogParams.spCode
        }).then(dt => {
          this.secondList = dt.data;
          this.loadingDe = false;
        });
      });
    },
    cancelShipTime(){
      this.openShipTime = false;
      this.shipTimeForm.shippingTimeliness = "";
    },

  }
};
</script>

<style lang="scss">
.drawbox-detail{
  box-sizing: border-box;
  padding: 20px;
}
.text-overflow2{
  width: 100%;
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
/* 文字按钮删除：Element text 类型 danger 类不一定生效，强制红色 */
.btn-delete-danger {
  color: #f56c6c !important;
}
.btn-delete-danger:hover,
.btn-delete-danger:focus {
  color: #f78989 !important;
}

/* 报价别称：仅预留清空按钮区域；字数统计放在输入框下方，避免破坏边框 */
.quote-alias-field {
  width: 100%;
}
.quote-alias-dialog-input.el-input {
  width: 100%;
  .el-input__inner {
    padding-right: 30px;
  }
}
.quote-alias-count {
  margin-top: 4px;
  text-align: right;
  font-size: 12px;
  line-height: 1;
  color: #909399;
}

/* 删除二次确认弹窗略加宽，避免文案挤成多行 */
.shipping-method-delete-confirm {
  width: 480px !important;
  max-width: 90vw;
}
.shipping-method-delete-confirm .el-message-box__message {
  line-height: 1.6;
}
</style>
