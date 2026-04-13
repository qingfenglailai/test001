<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch">
      <el-form-item label="模板名称"  class="custom-form-itemSearch" prop="name">
        <el-input v-model="queryParams.name" placeholder="请输入模板名称" clearable size="small" />
      </el-form-item>

      <el-form-item label="渠道" prop="channel">
        <div class="block">
          <el-cascader size="small" v-model="queryParams.channelCodes" style="width:300px;" ref="searchChannelRef"  :show-all-levels="false"
            :options="channelList" :props="props" filterable  collapse-tags clearable></el-cascader>
      </div>
        <!-- <el-input v-model="queryParams.channels" @click="connMerchant(null, true)" placeholder="请输入渠道编码" clearable size="small" /> -->
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus"
                   v-hasPermi="['shiptplv3:page:create']"
                   size="mini" @click="addRate">新增运费模板</el-button>
        <el-button type="primary" plain icon="el-icon-upload2"
                   v-hasPermi="['shiptplv3:page:import']"
                   size="mini" @click="importTpl">导入</el-button>
        <el-button type="primary" plain icon="el-icon-upload2"
                   v-hasPermi="['shiptplv3:page:zipimport']"
                   size="mini" @click="importTplZip">Zip导入</el-button>
      </el-col>
    </el-row>

    <el-table v-loading="loading" :data="customerList"  show-overflow-tooltip :row-class-name="rowActive">
      <el-table-column label="序号" type="index" show-overflow-tooltip width="50" />
      <el-table-column label="运费模板名称" align="center" prop="name" min-width="100" :show-overflow-tooltip="true">
      </el-table-column>
      <el-table-column label="计费方式" align="center" prop="tplType" width="200">
        <template slot-scope="scope">
          <span>{{ parseDict(typeList, scope.row.tplType) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="物流商渠道" align="center" prop="channels" width="260">
        <template slot-scope="scope">
          <span @click="showTagDetail(scope.row)"
            :style="{ cursor: 'pointer', width: '100%', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }">
            <el-tag v-for="(item,index) in scope.row.channels" :key="index" type="primary" size="mini">{{ item }}</el-tag>
          </span>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" align="center" prop="gmtCreate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate, "{y}-{m}-{d} {h}:{i}:{s}") }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改时间" align="center" prop="gmtModified" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtModified, "{y}-{m}-{d} {h}:{i}:{s}") }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width" width="350">
        <template slot-scope="scope">
          <el-button class="confirmBtn" size="mini" type="text"
                     v-hasPermi="['shiptplv3:page:detail']"
                     @click="clkDetailRate(scope.row.id)">查看</el-button>
          <el-button class="confirmBtn" size="mini" type="text"
                     v-hasPermi="['shiptplv3:page:update']"
                     @click="clkEditRate(scope.row.id)">编辑</el-button>
          <el-button class="confirmBtn" size="mini" type="text"
                     v-hasPermi="['shiptplv3:page:channel']"
                     @click="connMerchant(scope, false)">选择物流商渠道</el-button>
          <el-button class="confirmBtn" size="mini" type="text"
                     v-hasPermi="['shiptplv3:page:calculation']"
                     @click="showCalcWork(scope)">运费试算</el-button>
          <el-button class="confirmBtn" size="mini" type="text"
                     v-hasPermi="['shiptplv3:page:copy']"
                     @click="copyShip(scope)">复制</el-button>
          <el-button
            size="mini"
            class="confirmBtn"
            type="text"
            v-hasPermi="['shiptplv3:page:output']"
            icon="el-icon-download"
            @click="detailExport(scope.row, scope.row.validTplId)"
            >导出</el-button
          >
          <el-popconfirm confirm-button-text="确定" cancel-button-text="取消" icon="el-icon-info"
            @confirm="deleteRow(scope)" title="此操作将删除该运费模板，是否继续？">
            <el-button style="margin-left:7px;" class="confirmBtn"
                       v-hasPermi="['shiptplv3:page:delete']"
                       size="mini" type="text" slot="reference">删除</el-button>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.current" :limit.sync="queryParams.size"
      @pagination="getList" />

    <el-dialog :title="title" :visible.sync="open" width="85%" append-to-body @close="handleClose"
      :close-on-click-modal="false">
      <el-tabs v-model="activeName">
        <el-tab-pane label="当前模板" name="first">
          <el-form :rules="addRules" :model="formDate" ref="addForm" label-width="120px">
            <el-row :gutter="0">
              <el-col :span="8">
                <el-form-item class="custom-form-item" label="运费模板名称" prop="name">
                  <el-input v-model="formDate.name" maxlength="50"
                            :readonly="tableRowType === 'detail'"
                            placeholder="请输入运费模板名称" />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item class="custom-form-item" label="生效开始日期" prop="dtBegin">
                  <el-date-picker v-model="formDate.dtBegin" type="date"
                                  :disabled="tableRowType === 'detail'"
                                  placeholder="开始日期">
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item class="custom-form-item" label="生效截止日期" prop="dtEnd">
                  <el-date-picker v-model="formDate.dtEnd" type="date"
                                  :disabled="tableRowType === 'detail'"
                                  placeholder="截止日期">
                  </el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="0">
              <el-col :span="8">
                <el-form-item label="计费方式" prop="tplType">
                  <el-radio-group v-model="formDate.tplType" :disabled="tableRowType === 'detail'">
                    <el-radio @click.native="changeTpl" v-for="item in typeList" :disabled="formDate.id != 0"
                      :key="item.id" :label="item.id">{{ item.name }}</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  class="custom-form-item"
                  label="币种"
                  prop="currency"
                >
                  <el-select
                    v-model="formDate.currency"
                    placeholder="请选择币种"
                    size="small"
                    clearable
                    :disabled="tableRowType === 'detail'"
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
              <el-col :span="8"></el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="备注:" prop="remark" :rows="5" :autosize="{ minRows: 5, maxRows: 10 }">
                  <div class="itemValue">
                    <el-input v-model="formDate.remark"
                              :disabled="tableRowType === 'detail'"
                              style="" type="textarea" placeholder="请输入内容" />
                  </div>
                </el-form-item>
              </el-col>
            </el-row>

            <div>
              <div class="desc">
                <span v-if="formDate.tplType == 0">
                条件设置 运费=(首重费用+ (包裹重量-首重) / 续重单位重量 * 单价 + 挂号费) * 折扣 + 其他费用
              </span>
              <span v-else>
                条件设置 运费= (费用({{formDate.currency}}/KG)*重量 + 挂号费) * 折扣 + 其他费用
              </span>
              </div>
              <el-button type="primary" plain
                         v-if="tableRowType !== 'detail'"
                         icon="el-icon-plus" size="mini" style="margin-bottom:10px;"
                @click="choiseCountry">添加国家</el-button>
              <div>
                <el-table v-loading="loading" :data="myWeightList" height="300">
                  <el-table-column key="-1"
                    label="行号"
                    width="60"
                  >
                    <template #default="scope">
                      {{ scope.$index + 1 }}
                    </template>
                  </el-table-column>
                  <el-table-column key="0" label="国家" align="center" prop="countryCode" min-width="100">
                    <template slot-scope="scope">
                      {{ scope.row.countryCode }}({{ scope.row.countryCn }})
                    </template>
                  </el-table-column>
                  <el-table-column key="1" label="省市州" align="center" prop="regionArea" min-width="200" />
                  <el-table-column key="2" label="邮编" align="center" prop="zipArea" min-width="100" />
                  <el-table-column key="3" label="重量范围kg" align="center" prop="weightBegin" min-width="100">
                    <template slot-scope="scope">
                      {{ scope.row.weightBegin }} - {{ scope.row.weightEnd }}
                    </template>
                  </el-table-column>
                  <el-table-column key="carryBit" label="进位制(KG)" align="center" prop="carryBit" min-width="100" />
                  <el-table-column key="minWeight" label="最低计费重(KG)" align="center" prop="minWeight" min-width="120" />
                  <el-table-column key="4" v-if="formDate.tplType == 0" label="首重/首重费用" align="center"
                    prop="firstWeight" min-width="200">
                    <template slot-scope="scope">
                      {{ scope.row.firstWeight }} / {{ scope.row.firstWeightFee }}
                    </template>
                  </el-table-column>
                  <el-table-column key="5" v-if="formDate.tplType == 0" label="续重/续重单位费用" align="center" prop="stepWeight"
                    min-width="200">
                    <template slot-scope="scope">
                      {{ scope.row.stepWeight }} / {{ scope.row.stepWeightFee }}
                    </template>
                  </el-table-column>
                  <el-table-column key="6" v-if="formDate.tplType == 1" :label="feeLabel" align="center" prop="totalAreaFee"
                    min-width="100">
                    <template slot-scope="scope">
                      {{ scope.row.totalAreaFee }}
                    </template>
                  </el-table-column>
                  <el-table-column key="7" label="挂号费" align="center" prop="registerFee" min-width="100" />
                  <el-table-column key="8" label="折扣(%)" align="center" prop="discount" min-width="100" />
                  <el-table-column key="9" label="其他费用" align="center" prop="otherFee" min-width="100" />
                  <el-table-column key="10" label="操作" fixed="right" align="center"
                                   v-if="tableRowType !== 'detail'"
                    class-name="small-padding fixed-width" min-width="150">
                    <template slot-scope="scope">
                      <el-button class="Btn" size="mini" type="text" @click="editCusRow(scope)"

                        slot="reference">编辑</el-button>
                      <el-button class="Btn" size="mini" type="text" @click="addCusRow(scope)"

                        slot="reference">添加分区</el-button>
                      <el-popconfirm confirm-button-text="确定" cancel-button-text="取消" icon="el-icon-info"
                        @confirm="delCusRow(scope)" title="确定删除吗？">
                        <el-button class="Btn"

                                   style="margin-left:7px;" size="mini" type="text" slot="reference">删除</el-button>
                      </el-popconfirm>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </div>
            <div style="float: right;margin-top: 20px;">
              <div v-if="tableRowType !== 'detail'">
                <el-button @click="handleClose">取 消</el-button>
                <el-button type="primary" @click="submitForm" :loading="loadingBtn">确认</el-button>
              </div>

              <el-button v-if="tableRowType === 'detail'" @click="handleClose">关 闭</el-button>
            </div>
          </el-form>
        </el-tab-pane>
        <el-tab-pane label="维护将来模板" name="second">
          <el-button type="primary" plain icon="el-icon-delete" size="mini" style="margin-bottom:10px;"
                     v-if="tableRowType !== 'detail'"
            @click="batchSubDel">批量删除</el-button>
          <el-table v-loading="loading" ref="subTplTable" :data="subTplList" :row-class-name="rowActive">
            <!-- <el-table-column label="序号" type="index" show-overflow-tooltip width="50" /> -->
            <el-table-column type="selection" width="55">
            </el-table-column>
            <el-table-column label="运费模板名称" align="center" prop="name" min-width="200">
              <template #default="{ row }">
                <span class="custom-tooltip" :title="row.name">{{ row.name }}</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" align="center" prop="inUsed" min-width="100">
              <template #default="{ row }">
                <span v-if="row.useStatus == 0">已失效</span>
                <span v-if="row.useStatus == 1" style="color:green;">已生效</span>
                <span v-if="row.useStatus == 2">未生效</span>
              </template>
            </el-table-column>
            <el-table-column label="币种" width="100" prop="currency"></el-table-column>
            <el-table-column label="开始日期" align="center" prop="dtBegin" width="180">
              <template slot-scope="scope">
                <span>{{ parseTime(scope.row.dtBegin, "{y}-{m}-{d} {h}:{i}:{s}") }}</span>
              </template>
            </el-table-column>
            <el-table-column label="截止日期" align="center" prop="dtEnd" width="180">
              <template slot-scope="scope">
                <span>{{ parseTime(scope.row.dtEnd, "{y}-{m}-{d} {h}:{i}:{s}") }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" align="center" class-name="small-padding fixed-width"
                             v-if="tableRowType !== 'detail'"
              min-width="200">
              <template slot-scope="scope">
                  <el-button class="confirmBtn" size="mini" type="text"
                             v-hasPermi="['shiptplv3:edit:impupdate']"
                             @click="ImpUpdates(scope.row)">导入更新</el-button>
                  <el-button class="confirmBtn" size="mini" type="text" @click="editSubRate(scope)">编辑</el-button>
                  <el-button class="confirmBtn" size="mini" type="text" @click="showCalc(scope.row.id)">运费试算</el-button>
                  <el-button class="confirmBtn" size="mini" type="text" @click="copyShip(scope, true)">复制</el-button>
                  <el-button
                    size="mini"
                    class="confirmBtn"
                    type="text"
                    icon="el-icon-download"
                    @click="detailExport(scope.row)"
                  >导出</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-dialog>

    <el-dialog title="当前所有渠道" :visible.sync="tagDialogVisible" width="200px;">
      <el-tag v-for="(item,index) in detailChannel" :key="index" type="primary" size="mini"
        style="margin-right:12px;margin-bottom: 10px;">{{ item }}</el-tag>
    </el-dialog>
    <!-- 弹窗选择国家 -->
    <sel-country :visible.sync="isShowCountry" @closeDialog="isShowCountry = false" :currentId="currentId"
      :addType="addType" :tplType="formDate.tplType" :editRow="editRow" :currentDetailId="currentDetailId"
      :createList="createList" :allWeightList="myWeightList" v-on:listenGetCountry="receiveGetCountry" />

    <el-dialog title="选择物流商渠道" :visible.sync="isShowChannel">
      <div class="block"  style="height:400px;">
        <!-- <el-input
      placeholder="请输入搜索内容"
      v-model="channelSearchText"
      clearable
      @clear="handleClear"
      @input="handleInput"
    >
    </el-input> -->
        <!-- <el-cascader-panel v-model="channelValue" ref="channelRef"  style="width: 100%;height:400px;"
        :options="channelList" :props="props" filterable :filter-method="channelFilterMethod" clearable></el-cascader-panel> -->
        <el-cascader v-model="channelValue" ref="channelRef"  style="width: 100%;"
        :options="channelList" :props="props" filterable :filter-method="channelFilterMethod" collapse-tags clearable></el-cascader>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseChannel">取 消</el-button>
        <el-button type="primary" @click="saveChannel" :loading="loadingChannelBtn">确认</el-button>
      </span>
    </el-dialog>

    <el-dialog title="运费试算" :visible.sync="isShowCalc" width="500px;">
      <div class="block">
        <el-form label-width="120px">
          <el-form-item class="custom-form-item" label="选择国家">
            <el-select v-model="calc.countryCode" placeholder="请选择国家" @change="calcChangeCountry" filterable clearable>
              <el-option v-for="item in calcList" :key="item.countryCode"
                :label="item.countryCn + '-' + item.countryCode + ')'" :value="item.countryCode">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="custom-form-item" label="选择地区">
            <el-select v-model="calc.region" clearable placeholder="请选择地区">
              <el-option v-for="item in regionList" :key="item.region" :label="item.region" :value="item.region">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="custom-form-item" label="邮编">
            <el-input v-model="calc.zip" placeholder="请输入邮编" maxlength="20" />
          </el-form-item>
          <el-form-item class="custom-form-item" label="计算重量(kg)">
            <el-input type="number" v-model="calc.weight" placeholder="请输入重量(kg)" maxlength="8" />
          </el-form-item>
          <el-form-item class="custom-form-item" label="运费">
            <span>{{ calc.result }}</span>
          </el-form-item>
        </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseCalc">取 消</el-button>
        <el-button type="primary" @click="tryCalc" :loading="loadingCalcBtn">确认</el-button>
      </span>
    </el-dialog>

    <el-dialog title="复制" :visible.sync="isShowCopy" width="500px;">
      <div class="block">
        <el-input v-model="copyName" placeholder="" maxlength="50" />
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseCopy">取 消</el-button>
        <el-button type="primary" @click="saveCopy" :loading="loadingCopyBtn">确认</el-button>
      </span>
    </el-dialog>
    <Sub-Edit-Dialog :visible.sync="isShowSubEdit" :currentId="currentId" v-on:listenSaveSub="receiveSaveSub" />

    <el-dialog title="填写截止日期" :visible.sync="isShowEndDate" width="300px;">
      <div class="block">
        <el-date-picker v-model="subFormDate.dtEnd" type="date" placeholder="截止日期">
        </el-date-picker>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseEndDate">取 消</el-button>
        <el-button type="primary" @click="saveEndDate" :loading="loadingEndDateBtn">确认</el-button>
      </span>
    </el-dialog>

    <el-dialog title="当前会解绑以下关系" :visible.sync="isShowBindConfirm" width="400px;">
      <div class="block" style="min-height:100px;max-height:300px;overflow-y:auto;text-align:left;">
        <div v-html="bindInfo.msg"></div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseBindConfirm">取 消</el-button>
        <el-button type="primary" @click="saveBindConfirm" :loading="loadingBindBtn">确认</el-button>
      </span>
    </el-dialog>

    <el-dialog title="导入" :visible.sync="isShowImport" width="50%">
      <div class="block">
        <el-tabs v-model="activeImportName" @tab-click="handleClickImportTab">
          <el-tab-pane label="新增" name="add">
            <el-form label-width="120px">
              <el-form-item class="custom-form-item" label="运费模板名称" prop="name">
                <el-input v-model="importDate.name" maxlength="50" placeholder="请输入运费模板名称" />
              </el-form-item>
              <el-form-item label="计费方式" prop="tplType">
                <el-radio-group v-model="importDate.tplType">
                  <el-radio v-for="item in typeList" :key="item.id" :label="item.id">{{ item.name }}</el-radio>
                </el-radio-group>
              </el-form-item>
              <el-form-item
                  class="custom-form-item"
                  label="币种"
                  prop="currency"
                  label-width="120px"
                >
                  <el-select
                    style=""
                    v-model="importDate.currency"
                    placeholder="请选择币种"
                    size="small"
                    clearable
                  >
                    <el-option
                      v-for="item in importCurrencyList"
                      :key="item"
                      :label="item"
                      :value="item"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              <el-form-item label="模板下载">
                <el-link type="primary" :underline="false" @click="templateExport(0)">首重和续重模板</el-link>
                <el-link type="primary" :underline="false" @click="templateExport(1)" style="margin-left: 20px;">重量区间模板</el-link>
              </el-form-item>
              <el-form-item class="custom-form-item" label="上传文件">
                <el-upload class="upload-demo" :auto-upload="false" :limit="1"
                  accept=".xls, .xlsx"
                  ref="uploadRefAdd"
                  :headers="headers"
                  :http-request="customUploadRequest"
                  :file-list="fileList1"
                  :on-change="handleChange1"
                  :action="uploadFileUrl" :multiple="false">
                  <i class="el-icon-upload"></i>
                  <div class="el-upload__text"><em>点击上传</em></div>
                  <div class="el-upload__tip" slot="tip">只能上传xls/xlsx文件</div>
                </el-upload>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="更新" name="update">
            <el-form label-width="120px">
              <el-form-item class="custom-form-item" label="选择模板" prop="name">
                <el-select v-model="importDate.id" placeholder="请选择模板" filterable clearable>
                  <el-option v-for="item in importTplList" :key="item.id"
                    :label="item.name" :value="item.id">
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item
                  class="custom-form-item"
                  label="币种"
                  prop="currency"
                  label-width="120px"
                >
                  <el-select
                    style=""
                    v-model="importDate.currency"
                    placeholder="请选择币种"
                    size="small"
                    clearable
                  >
                    <el-option
                      v-for="item in importCurrencyList"
                      :key="item"
                      :label="item"
                      :value="item"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              <el-form-item class="custom-form-item" label="上传文件">
                <el-upload class="upload-demo" :auto-upload="false" :limit="1"
                  accept=".xls, .xlsx"
                  ref="uploadRefUpdate"
                  :headers="headers"
                  :file-list="fileList2"
                  :on-change="handleChange2"
                  :http-request="customUploadRequest"
                  :action="uploadZipFileUrl" :multiple="false">
                  <i class="el-icon-upload"></i>
                  <div class="el-upload__text"><em>点击上传</em></div>
                  <div class="el-upload__tip" slot="tip">只能上传xls/xlsx文件</div>
                </el-upload>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseImport">取 消</el-button>
        <el-button type="primary" @click="saveImport" :loading="loadingImportBtn">确认</el-button>
      </span>
    </el-dialog>

    <el-dialog title="Zip导入" :visible.sync="isShowImportZip" width="50%">
      <div class="block">
        <el-form label-width="120px">
          <el-form-item
                  class="custom-form-item"
                  label="币种"
                  prop="currency"
                  label-width="120px"
                >
                  <el-select
                    style=""
                    v-model="importDate.currency"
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
              <el-form-item class="custom-form-item" label="上传文件">
                <el-upload class="upload-demo" :auto-upload="false" :limit="1"
                  accept=".zip, .rar"
                  ref="uploadRefAddZip"
                  :headers="headers"
                  :http-request="customUploadZipRequest"
                  :file-list="fileList1"
                  :on-change="handleChange1"
                  :action="uploadFileUrl" :multiple="false">
                  <i class="el-icon-upload"></i>
                  <div class="el-upload__text"><em>点击上传</em></div>
                  <div class="el-upload__tip" slot="tip">只能上传zip/rar文件</div>
                </el-upload>
              </el-form-item>
            </el-form>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseImport">取 消</el-button>
        <el-button type="primary" @click="saveImportZip" :loading="loadingImportBtn">确认</el-button>
      </span>
    </el-dialog>
     <!-- 将来模板 导入更新-->
    <el-dialog title="导入更新" :visible.sync="tempImpUpTheFutureModal.show" :width="tempImpUpTheFutureModal.width">
      <div class="block">
        <div class="tips">
          注意：请通过下载指定excel模板《<el-link type="primary" @click="handleExcelOutEx">导入更新模板</el-link>》导入
        </div>
        <el-form label-width="120px" ref="form" :model="tempImpUpTheFutureModal.formData">
          <el-form-item
            class="custom-form-item"
            label="币种"
            prop="currency"
            label-width="120px"
          >
            <el-select
              style=""
              v-model="tempImpUpTheFutureModal.formData.currency"
              placeholder="请选择币种"
              size="small"
              clearable
            >
              <el-option
                v-for="item in importCurrencyList"
                :key="item"
                :label="item"
                :value="item"
              >
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="custom-form-item" label="上传文件">
            <el-upload class="upload-demo" :auto-upload="false" :limit="1"
                       accept=".xls, .xlsx"
                       ref="uploadRefUpdateFuture"
                       :headers="headers"
                       :file-list="tempImpUpTheFutureModal.fileList"
                       :on-change="handleChangeFutureModal"
                       :http-request="customUploadRequestFutureModal"
                       :action="uploadZipFileUrl" :multiple="false">
              <i class="el-icon-upload"></i>
              <div class="el-upload__text"><em>点击上传</em></div>
              <div class="el-upload__tip" slot="tip">只能上传xls/xlsx文件</div>
            </el-upload>
          </el-form-item>
        </el-form>

        <!-- 隐藏的 a 标签，专门负责下载 -->
        <a
          ref="downlink"
          href="https://dropshipchinapro.oss-us-east-1.aliyuncs.com/%E6%9C%AA%E6%9D%A5%E8%BF%90%E8%B4%B9%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF-%E9%87%8D%E9%87%8F%E5%8C%BA%E9%97%B4.xls"
          download="导入更新模板.xls"
          style="display: none"
        ></a>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleCloseImportByFuture">取 消</el-button>
        <el-button type="primary" @click="saveImportByFuture" :loading="tempImpUpTheFutureModal.loadingImportBtn">确认</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  shipTplV3GetAll,
  shipTplV3GetList,
  getshipTplV3,
  shipTplV3Add,
  shipTplV3Edit,
  shipTplV3Delete,
  bind, preBindCheck, copy, getshipRuleTplV3, shipTplV3Calc,shipTplV3CalcWithCurrency,copyPreChk,saveEndDt,subCopy,
  batchSubDelete,exportTpl, exportTemplateTpl, shipTplV3GetWorkCalcId, importUpdate
} from "@/api/freight/shippingv3.js";
import { pageShippingMethod } from "@/api/business/shippingMethod";
import { listDistinctCodeByOrder } from "@/api/freight/exchangeRate.js";

import SelCountry from "@/views/freight/shiptplv3/SelCountry.vue";
import SubEditDialog from "@/views/freight/shiptplv3/SubEditDialog.vue";

import axios from "axios";
import { getToken } from "@/utils/auth";
import moment from 'moment';
import { curry } from "lodash";

export default {
  name: "Freight",
  components: { SelCountry, SubEditDialog },
  data() {
    return {
      tableRowType: '', // 表格按钮操作类型 详情需要隐藏所有按钮
      activeName: 'first',
      activeImportName: 'add',
      tagDialogVisible: false,
      isShowCountry: false,
      isShowChannel: false,
      isShowCopy: false,
      isShowCalc: false,
      isShowSubEdit: false,
      isShowEndDate: false,
      isShowImport: false,
      isShowImportZip: false,
      isShowBindConfirm: false,
      title: "",
      titleStore: '',
      // 遮罩层
      loading: true,
      loadingBtn: false,
      loadingChannelBtn: false,
      loadingCalcBtn: false,
      loadingCopyBtn: false,
      loadingEndDateBtn: false,
      loadingImportBtn: false,
      loadingBindBtn: false,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      addRules: {
        name: [
          { required: true, message: "名称不能为空", trigger: "blur" },
          { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
        ],
        currency:[
          { required: true, message: "币种不能为空", trigger: "blur" },
        ]
      },
      // 表格数据
      customerList: [],
      // 查询参数
      queryParams: {
        name: '',
        current: 1,
        size: 10,
        channelCodes: []
      },
      formDate: {
        id: '0',
        tplType: 0,
        dt: []
      },
      typeList: [
        { 'id': 0, 'name': '首重和续重' },
        { 'id': 1, 'name': '重量区间' },
      ],
      // 表单参数
      isShow: false,
      open: false,
      openStoreDialog: false,
      currencyList: [],
      importCurrencyList: [],
      sel: {
        id: '',
        mId: ''
      },
      storeList: [],
      myWeightList: [],
      subTplList: [],//未来模板列表
      currentId: '0',
      currentDetailId: '0',
      addType: 0,
      createList: [],
      props: {
        multiple: true,
        emitPath: false,
        // checkStrictly: true
      },
      channelList: [],
      detailChannel: [],
      copyName: '',
      calcList: [],
      regionList: [],
      calc: { region: '', zip: '', tplId: '', weight: '', countryCode: '', result: '' },
      editRow: null,
      channelValue: [],
      channelSearchText: '',
      subFormDate: {dtEnd: ''},
      //当前点击的未来模板数据
      subCopyRow: null,
      importDate: {
        id: '',
        name: '',
        tplType: 0,
        currency: ''
      },
      importTplList: [],
      uploadFileUrl: process.env.VUE_APP_BASE_API + "/system/shipTplV3/uploadImport", // 上传服务器地址
      uploadZipFileUrl: process.env.VUE_APP_BASE_API + "/system/shipTplV3/uploadImportZip", // 上传服务器地址
      headers: {
        Token: getToken(),
      },
      bindInfo: {
        msg: '',
        sels: []
      },
      fileList1: [],
      fileList2: [],

      // 将来模板导入更新
      uploadFileUrlFuture: process.env.VUE_APP_BASE_API + "/system/shipTplV3/importUpdate", // 上传服务器地址
      tempImpUpTheFutureModal:{
        show: false,
        width: '45%',
        formData: {},
        fileList: [],
        loadingImportBtn: false,
      },

    };
  },
  created() {
    this.getList();
    this.initChannelList();
    this.getCurrencyList();
  },
  computed: {
    feeLabel() {
      return '费用(' + this.formDate.currency + '/KG)'
    }
  },
  methods: {
    async getCurrencyList() {
      const { data } = await listDistinctCodeByOrder();
      this.currencyList = data.map(item => {
        // item.edit = false;
        return item;
      });
    },
    handleChange1(file, fileList) {
      this.fileList1 = fileList;
    },
    handleChange2(file, fileList) {
      this.fileList2 = fileList;
    },
    async detailExport(item, validTplId){
      // console.log(item)
      let id = item.id;
      if (validTplId) {
        id = validTplId;
      }
      const data = await exportTpl(id)
      console.log(data)
      let blob = new Blob([data], {
        type: 'application/vnd.ms-excel'
      }); // 构造一个blob对象来处理数据，并设置文件类型
      let a = document.createElement('a'); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = item.name + '.xls'//指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    async templateExport(type){
      const data = await exportTemplateTpl(type)
      var name = type == 0? "运费模板-首重和续重" : "运费模板-重量区间";
      let blob = new Blob([data], {
        type: 'application/vnd.ms-excel'
      }); // 构造一个blob对象来处理数据，并设置文件类型
      let a = document.createElement('a'); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = name + '.xls'//指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    handleClear() {
      this.channelValue = [];
      this.$refs.channelRef.dropDownVisible = false;
    },
    handleInput(value) {
      if (!value) {
        this.handleClear();
      }
    },
    channelFilterMethod(node, keyword) {
      return node.text.toLowerCase().indexOf(keyword.toLowerCase()) !== -1;
    },
    changeTpl() {
      if (this.formDate.id > 0) {
        return;
      }
      this.myWeightList = [];
    },
    showTagDetail(row) {
      this.detailChannel = row.channels;
      this.tagDialogVisible = true;
    },
    choiseCountry() {
      this.isShowCountry = true;
      this.currentId = this.formDate.id;
      this.createList = [];
      this.currentId = '0';
      this.currentDetailId = '0';
      this.addType = 0;
      this.editRow = null;
    },
    async receiveGetCountry(query) {
      console.log(query, this.currentId);
      this.myWeightList = query;
      this.isShowCountry = false;
    },
    async receiveSaveSub(data){
      var id = this.currentId;
      debugger;
      if (this.subCopyRow!=null) {
        id = this.subCopyRow.pId;
      }
      this.editRate(id);
      this.isShowSubEdit = false;
    },
    selectCurrencySet(row) {
      console.log(row)
      currencySet({ currency: row.currency, id: row.id }).then(res => {
        if (res.code === 200) {
          this.$message({
            type: 'success',
            message: '设置成功!'
          })
        } else {
          this.$message({
            type: 'error',
            message: res.msg
          })
        }
      })
    },
    async connMerchant(scope, isSearch) {
      // this.sel.id = scope.row.id;
      // if (this.$refs.channelRef != null && this.$refs.channelRef != undefined) {
      //   this.$refs.channelRef.panel.clearCheckedNodes();
      // }
      await this.initChannelList();
      if (scope !=null) {
        this.currentId = scope.row.id;
        this.channelValue = scope.row.channels;
      }
      if (isSearch) {
        this.channelValue = [];
      }
      this.isShowChannel = true;
      if(this.$refs.channelRef !=null && this.$refs.channelRef != undefined){
        this.$refs.channelRef.dropDownVisible = true;
      }
    },
    reduceCalc(el) {
      for (let i = 0; i < this.calcList.length; i++) {
        if (this.calcList[i].countryCode == el.countryCode) {
          var exist = false;
          for (let j = 0; j < this.calcList[i].regionList.length; j++) {
            if (this.calcList[i].regionList[j].region == el.region) {
              exist = true;
              continue;
            }
          }
          if (!exist) {
            if (el.region != '') {
              this.calcList[i].regionList.push({ region: el.region, zip: el.zip });
            }
          }
          return;
        }
      }
      this.calcList.push({ countryCode: el.countryCode, regionType: el.regionType, countryCn: el.countryCn,
        regionList: [{ region: el.region, zip: el.zip }] });
    },
    calcChangeCountry(val){
      this.regionList = [];
      this.calc.region = '';
      for (let i = 0; i < this.calcList.length; i++) {
        if (this.calcList[i].countryCode == val) {
          this.regionList = this.calcList[i].regionList;
        }
      }
    },
    showCalcWork(scope){
      shipTplV3GetWorkCalcId(scope.row.id).then(response => {
        this.showCalc(response.data);
      })
    },
    showCalc(id) {
      this.calcList = [];
      this.regionList = [];
      this.calc = { region: '', zip: '', tplId: '', weight: '', countryCode: '' };
      this.currentId = id;
      getshipRuleTplV3(id).then(response => {
        var ls = response.data;
        for (let i = 0; i < ls.length; i++) {
          const el = ls[i];
          this.reduceCalc(el);
        }
        console.log(this.calcList);
      });
      this.loadingCalcBtn = false;
      this.isShowCalc = true;
    },
    copyShip(scope, sub) {
      this.subCopyRow = sub? scope.row: null;
      this.currentId = scope.row.id;
      this.copyName = scope.row.name + '-' + moment().format('YYYYMMDD');
      if(sub){
        copyPreChk(scope.row.pId).then(res => {
          if (parseFloat(res.data) > 0) {
            this.$confirm('存在模板截止日期为空，请先填写', '提示', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              this.isShowEndDate = true;
              });
            return;
          } else {
            this.isShowCopy = true;
          }
        });
      }else{
        this.currentId = scope.row.id;
        this.copyName = scope.row.name + '-' + moment().format('YYYYMMDD');
        this.isShowCopy = true;
      }
    },
    tryCalc() {
      if (this.calc.countryCode=='') {
        this.$message.error("请选择国家");
        return;
      }
      if (this.calc.weight=='') {
        this.$message.error("请输入重量");
        return;
      }
      if (parseFloat(this.calc.weight) <= 0) {
        this.$message.error("重量不能小于0");
        return;
      }
      this.loadingCalcBtn = true;
      this.calc.result = '计算中'
      shipTplV3CalcWithCurrency({
        countryCode: this.calc.countryCode,
        region: this.calc.region,
        zip: this.calc.zip,
        weight: this.calc.weight,
        tplId: this.currentId
      }).then(response => {
        this.calc.result = response.data;
        this.loadingCalcBtn = false;
      });
    },
    saveCopy() {
      if (this.copyName.trim() == '') {
        this.$message.error("请输入模板名称");
        return;
      }
      this.loadingCopyBtn = true;
      var that = this;
      if(this.subCopyRow == null){
        copy(this.currentId, this.copyName).then(response => {
          this.loadingCopyBtn = false;
          console.log(response)
          this.isShowCopy = false;
          this.getList();
        }).catch(function () {
          that.loadingCopyBtn = false;
        });
      }else{
        subCopy(this.subCopyRow.pId, this.currentId, this.copyName).then(response => {
          this.loadingCopyBtn = false;
          console.log(response)
          this.isShowCopy = false;
          this.editRate(this.subCopyRow.pId);
          this.getList();
        }).catch(function () {
          that.loadingCopyBtn = false;
        })
      }
    },
    //弹窗的保存截止日期
    saveEndDate(){
      if (this.subFormDate.dtEnd == '' || this.subFormDate.dtEnd == null) {
        this.$message.error("请选择截止日期");
        return;
      }
      const format = 'YYYY-MM-DD';
      var end = `${moment(this.subFormDate.dtEnd).format(format)} 23:59:59`;
      saveEndDt(this.currentId, end).then(res=>{
        if (res.code == 200) {
          this.$message({
            type: 'success',
            message: '设置成功!'
          })
          var id = this.currentId;
          if(this.subcopyRow != null){
            id = this.subCopyRow.pId;
          }
          this.editRate(id);
          this.isShowEndDate = false;
          this.isShowCopy = true;
        } else {
          this.$message({
            type: 'error',
            message: res.msg
          })
        }
      });
    },
    saveBindConfirm() {
      this.loadingBindBtn = true;
      bind(this.currentId, this.bindInfo.sels).then(() => {
        this.loadingBindBtn = false;
        this.isShowBindConfirm = false;
        this.isShowChannel = false;
        this.getList();
      });
    },
    saveImport(){
      var addFlg = this.activeImportName == 'add' ? true : false;
      debugger
      console.log(this.importDate)
      if (addFlg) {
        if (this.importDate.name.trim() == '') {
          this.$message.error("请输入模板名称");
          return;
        }
        if (this.importDate.currency==undefined || this.importDate.currency == '') {
          this.$message.error("请选择币种");
          return;
        }
        if (this.fileList1.length == 0) {
          this.$message.error("请选择文件");
          return;
        }
        this.importDate.id = 0;
        this.$refs.uploadRefAdd.submit();
      } else {
        if (this.importDate.id == '') {
          this.$message.error("请选择模板");
          return;
        }
        if (this.importDate.currency==undefined || this.importDate.currency == '') {
          this.$message.error("请选择币种");
          return;
        }
        if (this.fileList2.length == 0) {
          this.$message.error("请选择文件");
          return;
        }
        this.importTplList.find(item => {
          if (item.id == this.importDate.id) {
            this.importDate.name = item.name;
          }
        });
        this.$refs.uploadRefUpdate.submit();
      }
    },
    saveImportZip(){
      if (this.importDate.currency == '') {
          this.$message.error("请选择币种");
          return;
        }
      if (this.fileList1.length == 0) {
        this.$message.error("请选择文件");
        return;
      }
      this.$refs.uploadRefAddZip.submit();
    },
    cancelMerchant(scope) {
      cancelBindMerchant(scope.row.id).then(response => {
        this.$message.success("取消绑定成功");
        this.getList();
      });
    },
    delCusRow(scope) {
      this.myWeightList.splice(this.myWeightList.indexOf(scope.row), 1);
    },
    editCusRow(scope) {
      this.editRow = scope.row;
      this.subCopyRow = null;
      this.isShowCountry = true;
      this.addType = 2;
    },
    addCusRow(scope) {
      this.editRow = scope.row;
      this.isShowCountry = true;
      this.addType = 1;
    },
    validateNumber(rule, value, callback) {
      if (!value) {
        callback(new Error('请输入数字'));
      } else if (value < 0 || value > 100) {
        callback(new Error('应在0到100个之间'));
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

    // 新增
    async submitForm() {
      try {
        const format = 'YYYY-MM-DD';
        if (!!this.formDate.dtBegin) {
          this.formDate.dtBegin = `${moment(this.formDate.dtBegin).format(format)} 00:00:00`
        }else{
          this.formDate.dtBegin = null;
        }
        if (!!this.formDate.dtEnd) {
          this.formDate.dtEnd = `${moment(this.formDate.dtEnd).format(format)} 23:59:59`;
        }else{
          this.formDate.dtEnd = null;
        }
        console.log(this.formDate);
        if (this.formDate.name != null) {
          this.formDate.name = this.formDate.name.trim();
        }
        await this.$refs.addForm.validate();
        if (this.myWeightList.length == 0) {
          this.$message.error("请添加国家");
          return;
        }
        this.formDate.detail = this.myWeightList;
        const id = this.formDate.id;
        if (id == '0' || id == '') {
          this.loadingBtn = true;
          await shipTplV3Add(this.formDate);
          this.$message.success("添加成功");
          this.loadingBtn = false;
        } else {
          this.loadingBtn = true;
          await shipTplV3Edit(this.formDate);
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
    handleCloseChannel() {
      this.isShowChannel = false;
    },
    handleCloseCalc() {
      this.isShowCalc = false;
    },
    handleCloseCopy() {
      this.isShowCopy = false;
    },
    handleCloseEndDate(){
      this.isShowEndDate = false;
    },
    handleCloseBindConfirm(){
      this.isShowBindConfirm = false;
    },
    handleCloseImport(){
      this.isShowImport = false;
      this.isShowImportZip = false;
    },
    async deleteRow({ row }) {
      try {
        shipTplV3Delete(row.id).then(() => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.getList()
        })
      } catch (error) {
        console.log(error);
      }
    },
    batchSubDel(){
      const rows = this.$refs.subTplTable.selection;
      console.log('Selected rows:', rows);
      var ids = [];
      for (let i = 0; i < rows.length; i++) {
        const el = rows[i];
        if (el.id == el.pId) {
          this.$message.error("不能删除父节点:" + el.name);
          return;
        }
        ids.push(el.id);
      }
      if (ids.length ==0) {
        this.$message.error("请选择要删除的项");
        return;
      }
      this.$confirm('确认删除选中项么？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        //批量删除
        batchSubDelete(this.currentId, ids).then(() => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.editRate(this.currentId)
        });
      });
    },
    editSubRate(scope){
      this.subCopyRow = scope.row;
      this.currentId = scope.row.id;
      this.isShowSubEdit = true;
    },
    clkEditRate(id){
      this.editRate(id);
      this.activeName = 'first';
    },
    // 查看
    async clkDetailRate(id){
      this.currentId = id;
      this.reset();
      this.title = "查看运费模板";
      // this.currentId = scope.row.id;
      await getshipTplV3(id).then(response => {
        this.subTplList = response.data.subTpl;
        var t = this.subTplList.filter(m=>m.useStatus==1);
        if (t.length>0) {
          this.activeSubEdit(t[0].id)
        }else{
          this.formDate = response.data;
          if (!!this.formDate.dtBegin) {
            this.formDate.dtBegin = moment(this.formDate.dtBegin, 'YYYY-MM-DD');
          }
          if (!!this.formDate.dtEnd) {
            this.formDate.dtEnd =  moment(this.formDate.dtEnd, 'YYYY-MM-DD');
          }
          this.myWeightList = this.formDate.details;
        }
      });
      this.tableRowType = 'detail';
      this.open = true;
      this.activeName = 'first';
    },
    // 编辑弹窗
    async editRate(id) {
      this.currentId = id;
      this.reset();
      this.title = "修改运费模板";
      // this.currentId = scope.row.id;
      await getshipTplV3(id).then(response => {
        this.subTplList = response.data.subTpl;
        var t = this.subTplList.filter(m=>m.useStatus==1);
        if (t.length>0) {
          this.activeSubEdit(t[0].id)
        }else{
          this.formDate = response.data;
          if (!!this.formDate.dtBegin) {
            this.formDate.dtBegin = moment(this.formDate.dtBegin, 'YYYY-MM-DD');
          }
          if (!!this.formDate.dtEnd) {
            this.formDate.dtEnd =  moment(this.formDate.dtEnd, 'YYYY-MM-DD');
          }
          this.myWeightList = this.formDate.details;
        }
      });
      this.tableRowType = 'edit';
      this.open = true;
    },
    async activeSubEdit(id){
      await getshipTplV3(id).then(response => {
        this.formDate = response.data;
        if (!!this.formDate.dtBegin) {
          this.formDate.dtBegin = moment(this.formDate.dtBegin, 'YYYY-MM-DD');
        }
        if (!!this.formDate.dtEnd) {
          this.formDate.dtEnd =  moment(this.formDate.dtEnd, 'YYYY-MM-DD');
        }
        this.myWeightList = this.formDate.details;
        // this.subTplList = this.formDate.subTpl;
      });
    },
    /** 查询列表 */
    async getList() {
      this.loading = true;
      const { data } = await shipTplV3GetList(this.queryParams);
      this.customerList = data.records;
      this.total = parseInt(data.total);
      this.loading = false;
    },
    // 新增按钮
    async addRate() {
      this.reset();
      this.activeName = 'first';
      this.title = "添加运费模板";
      this.tableRowType =  `add`;
      this.formDate = {
        id: "",
        dt: [],
        tplType: 0
      };
      this.myWeightList = [];
      this.merchantInfo = {};
      this.subTplList = [];
      this.open = true;
    },
    importTpl(){
      this.loadingImportBtn = false;
      this.activeImportName = 'add';
      this.fileList1 = [];
      this.fileList2 = [];
      this.importDate = {
        id: '',
        name: '',
        tplType: 0,
      };
      shipTplV3GetAll().then(response => {
        this.importTplList = response.data;
      });
      listDistinctCodeByOrder().then(res => {
        const { data } = res;
        this.importCurrencyList = (data || []).map(item => item);
      }).catch(() => {
        this.importCurrencyList = [];
      });
      this.isShowImport = true;
    },
    importTplZip(){
      this.loadingImportBtn = false;
      this.fileList1 = [];
      this.isShowImportZip = true;
    },
    // 表单重置
    reset() {
      this.formDate = {
        id: "",
        dt: [],
        tplType: 0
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
      this.queryParams.channelCodes = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },

    rowActive({ row }) {
      if (!row.active) {
        return "warning-row";
      }
      return "";
    },
    existChannelGroup(el) {
      for (let i = 0; i < this.channelList.length; i++) {
        if (this.channelList[i].value == el.spName && el.spName != '') {
          this.channelList[i].children.push({ value: el.smCode, label: el.smCode });
          return;
        }
      }
      if(el.spName != ''){
        this.channelList.push({ value: el.spName, label: el.spName, children: [{ value: el.smCode, label: el.smCode }] });
      }
    },
    async initChannelList() {
      if (this.channelList.length > 0) {
        return;
      }
      await pageShippingMethod({ size: 100000 }).then(response => {
        var dt = response.data.records;
        for (let i = 0; i < dt.length; i++) {
          const el = dt[i];
          this.existChannelGroup(el)
        }
      });
    },
    saveChannel() {
      this.bindInfo.msg = '';
      this.bindInfo.sels = [];
      this.loadingChannelBtn = true;
      var chks = this.$refs.channelRef.getCheckedNodes();
      console.log(chks)
      var sels = [];
      chks.forEach(el => {
        if (el.children.length == 0) {
          sels.push(el.value);
        }
      });
      preBindCheck(this.currentId, sels).then(resp => {
      this.loadingChannelBtn = false;
        if(resp.data != ''){
          this.bindInfo.msg = resp.data;
          this.isShowBindConfirm = true;
          this.bindInfo.sels = sels;
        }else{
          this.isShowChannel = false;
          this.getList();
        }
      })
    },
    handleClickImportTab(){
      this.importDate.name = '';
    },
    customUploadRequest(param) {
      if(param.file == null) {
        this.$message.error("请选择文件");
        return;
      }
      this.loadingImportBtn = true;
      const headers = {
        ...this.headers,
        'Content-Type': 'multipart/form-data'
      };
      const formData = new FormData();
      formData.append('file', param.file);
      Object.keys(this.importDate).forEach(key => {
        formData.append(key, this.importDate[key]);
      });

      // 发送自定义上传请求
      axios.post(this.uploadFileUrl, formData, {headers, timeout: 0})
        .then(response => {
          console.log(response);
          // debugger;
          this.loadingImportBtn = false;
          if(response.data.code == 200){
            this.$message.success("导入成功");
            this.isShowImport = false;
            this.isShowImportZip = false;
            this.getList();
          }else{
            var mt = ''
            var msg = response.data.msg;
            msg.split('##').forEach(el => {
              mt += el + '</br>';
            });
            this.$alert('<div style="color:red;max-height: 500px;overflow-y:auto;">' + mt + '</div>', '上传失败,请修正后重新上传', {
              dangerouslyUseHTMLString: true
            });
            this.fileList1 = [];
            this.fileList2 = [];
          }
        })
        .catch(error => {
          this.$message.error("导入失败");
          this.loadingImportBtn = false;
          this.fileList1 = [];
          this.fileList2 = [];
        });
    },
    customUploadZipRequest(param) {
      if(param.file == null) {
        this.$message.error("请选择文件");
        return;
      }
      this.loadingImportBtn = true;
      const headers = {
        ...this.headers,
        'Content-Type': 'multipart/form-data'
      };
      const formData = new FormData();
      formData.append('file', param.file);
      Object.keys(this.importDate).forEach(key => {
        formData.append(key, this.importDate[key]);
      });

      // 发送自定义上传请求
      axios.post(this.uploadZipFileUrl, formData, {headers, timeout: 0})
        .then(response => {
          console.log(response);
          // debugger;
          this.loadingImportBtn = false;
          if(response.data.code == 200){
            this.$message.success("导入成功");
            this.isShowImport = false;
            this.isShowImportZip = false;
            this.getList();
          }else{
            var mt = ''
            var msg = response.data.msg;
            msg.split('##').forEach(el => {
              mt += el + '</br>';
            });
            this.$alert('<div style="color:red;max-height: 500px;overflow-y:auto;">' + mt + '</div>', '上传失败,请修正后重新上传', {
              dangerouslyUseHTMLString: true
            });
            this.fileList1 = [];
            this.fileList2 = [];
          }
        })
        .catch(error => {
          this.$message.error("导入失败");
          this.loadingImportBtn = false;
          this.fileList1 = [];
          this.fileList2 = [];
        });
    },
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      var flg = this.formDate.tplType == 1 ? 8 : 9;
      if (columnIndex === 0 || columnIndex === 1 || columnIndex === 2 || columnIndex === flg) {
        if (rowIndex % 3 === 0) {
          return {
            rowspan: 3,
            colspan: 1
          };
        } else {
          return {
            rowspan: 0,
            colspan: 0
          };
        }
      }
    },
    async excelDown() {
      const data = await getUpdateExcel();
      let blob = new Blob([data], {
        // type: 'application/actet-stream;charset=utf-8'
        type: "application/vnd.ms-excel"
      }); // 构造一个blob对象来处理数据，并设置文件类型
      console.log(blob);
      let a = document.createElement("a"); // 生成一个a标签
      let href = window.URL.createObjectURL(blob); //创建下载的链接
      a.href = href; //指定下载链接
      a.download = "mch_sku.xls"; //指定下载文件名
      // a.setAttribute('download', 'fileName')
      document.body.appendChild(a); //把a标签加到页面中
      a.click(); //触发a标签下载
      document.body.removeChild(a); //下载完成移除元素
      window.URL.revokeObjectURL(href); //释放掉blob对象
    },
    /**
     * 更新导入 弹框打开
     * **/
    ImpUpdates(row){
      listDistinctCodeByOrder().then(res => {
        const { data } = res;
        this.importCurrencyList = (data || []).map(item => item);
      }).catch(() => {
        this.importCurrencyList = [];
      });
      this.tempImpUpTheFutureModal.show = true;
      this.tempImpUpTheFutureModal.formData = {};
      this.tempImpUpTheFutureModal.formData.subTplId = row.id;
      this.tempImpUpTheFutureModal.fileList = [];
    },
    handleChangeFutureModal(file, fileList) {
      this.tempImpUpTheFutureModal.fileList = fileList;
    },
    customUploadRequestFutureModal(param) {
      if(param.file == null) {
        this.$message.error("请选择文件");
        return;
      }
      this.tempImpUpTheFutureModal.loadingImportBtn = true;
      const headers = {
        ...this.headers,
        'Content-Type': 'multipart/form-data'
      };
      const formData = new FormData();
      formData.append('file', param.file);
      Object.keys(this.tempImpUpTheFutureModal.formData).forEach(key => {
        formData.append(key, this.tempImpUpTheFutureModal.formData[key]);
      });
      // 发送自定义上传请求
      axios.post(this.uploadFileUrlFuture, formData, {headers, timeout: 0})
        .then(response => {
          console.log(response);
          this.tempImpUpTheFutureModal.loadingImportBtn = false;
          if(response.data.code == 200){
            this.$message.success("导入成功");
             this.tempImpUpTheFutureModal.show = false;
             // todo 刷新列表
             getshipTplV3(this.currentId).then(response => {
              this.subTplList = response.data.subTpl;
            })
          }else{
            var mt = ''
            var msg = response.data.msg;
            msg.split('##').forEach(el => {
              mt += el + '</br>';
            });
            this.$alert('<div style="color:red;max-height: 500px;overflow-y:auto;">' + mt + '</div>', '上传失败,请修正后重新上传', {
              dangerouslyUseHTMLString: true
            });
            this.tempImpUpTheFutureModal.fileList = [];
          }
        })
        .catch(error => {
          this.$message.error("导入失败");
          this.tempImpUpTheFutureModal.loadingImportBtn = false;
          this.tempImpUpTheFutureModal.fileList = [];
        });
    },
    /**
     * 更新导入弹框关闭 确认
     * **/
    handleCloseImportByFuture(){
      this.tempImpUpTheFutureModal.show = false;
    },
    saveImportByFuture(){
      if(!this.tempImpUpTheFutureModal.formData.currency){
        this.$message.error("请选择币种");
        return
      }
      if(this.tempImpUpTheFutureModal.fileList.length === 0){
        this.$message.error("请选择文件");
        return
      }
      this.$refs.uploadRefUpdateFuture.submit();
    },
    /**
     * 下载模板
     * **/
    handleExcelOutEx(){
      this.$refs.downlink.click();
    }

  }
};
</script>
<style lang="scss" scoped>
.tips {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.desc{
  background-color: #fcfcfc;
    height: 30px;
    line-height: 30px;
    margin: 10px auto;
    border: 1px solid #eee;
    text-indent: 10px;
}
.custom-form-itemSearch .el-input {
    width: 300px;
  }
.custom-form-item .el-input,
  .custom-form-item .el-select {
    width: 260px;
  }
  .el-upload-dragger{
    width: 240px;
  }
  .custom-tooltip {
  white-space: nowrap; /* 保持文本不换行 */
  overflow: hidden; /* 隐藏超出部分 */
  text-overflow: ellipsis; /* 显示省略号 */
  max-width: 100%; /* 设置最大宽度 */
}
::v-deep .el-scrollbar .el-cascader-menu {
  width: 330px; /* 设置每个面板的宽度 */
}
::v-deep .el-cascader-menu__wrap{
  height: 380px;
}
::v-deep .el-cascader-menu__list{
  width: 400px;
}
::v-deep .el-cascader-menu__wrap{
  height: 380px;
}

</style>
