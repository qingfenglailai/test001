<template>
  <div class="app-container" @paste="handlePaste">
    <el-form :model="queryParams" ref="queryForm" :inline="true" v-show="showSearch" label-width="68px">
      <div style="position:relative;float:left;">
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="queryParams.name" placeholder="请输入商品名称" clearable size="small" style="width:280px;vertical-align: baseline;"
             @keyup.enter.native="handleQuery">
             <template slot="append">
              <el-tooltip popper-class="changetooltip" effect="light" content="Ctrl+V 粘贴图片，可快速传图到搜索"
          placement="bottom-end">
              <i class="el-icon-camera-solid" @click="handleSuffixClick" style="font-size:20px;"></i>
            </el-tooltip>
             </template>
          </el-input>
        </el-form-item>
        <div class="picShow" ref="picShow" :style="{left: picLeft, top : picTop + 'px'}" v-show="showPicDiv">
          <div class="up-arrow"></div>
          <div class="up-arrow  up-arrow1"></div>
          <div class="picInner">
            <div style="width: 200px; float:left;margin-left:36px;margin-bottom: 10px;">
              <el-image style="width: 170px; height: auto;margin-top:10px;" :src="imageUrl" :fit="contain"></el-image>
            </div>
            <i class="el-icon-circle-close" ref="searchImgIcon" style="font-size:24px;cursor:pointer;color:#409eff;"
              @click="btnClosImg()"></i>
            <el-button type="primary" style="width:182px" size="small" @click="btnSearchImg()">Search By
              Image</el-button>
          </div>
        </div>
      </div>

      <el-form-item label="SPU" prop="name">
        <el-input v-model="queryParams.sku" placeholder="请输入商品SPU" clearable size="small"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="商品状态" prop="isShow">
        <el-select v-model="queryParams.isShow" placeholder="" clearable size="small">
          <el-option label="全部" value=""></el-option>
          <el-option label="未上架" value="0"></el-option>
          <el-option label="已上架" value="1"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="1688链接" prop="urlExpiredFlag" label-width="78px" >
        <el-select v-model="queryParams.urlExpiredFlag" placeholder="" clearable size="small">
          <el-option label="全部" value=""></el-option>
          <el-option label="未失效" value="0"></el-option>
          <el-option label="已失效" value="1"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label=""  prop="sourceUrl">
        <el-input v-model="queryParams.sourceUrl" placeholder="请输入1688产品链接" clearable size="small"
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>

    </el-form>
    <el-row :gutter="10" class="mb8">
      <el-image v-show="picSearchResultShow" style="width: 100px;height:auto;border-radius: 4px;margin: 6px;" :src="imageUrl" :fit="contain"></el-image>
    </el-row>
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="success" :disabled='multiple' plain icon="el-icon-edit" size="mini"
          @click="clickmustStatus(1)">批量上架</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" :disabled='multiple' plain icon="el-icon-edit" size="mini"
          @click="clickmustStatus(2)">批量下架</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="danger" :disabled='multiple' plain icon="el-icon-delete" size="mini"
          @click="clickmustStatus(3)">批量删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['system:tpl:add']">新增商品</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd1688"
          v-hasPermi="['system:tpl:add']">速卖通商品解析</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-top" size="mini" @click="toTop"
          v-hasPermi="['system:tpl:add']">置顶</el-button>
      </el-col>
      <div class="ship_value">
        <div class="label">
          运费毛利率：{{shipValue}}%
        </div>
        <el-button type="primary" plain size="mini" @click="openEditShipDialog">修改</el-button>
      </div>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="productList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="首图" align="center" prop="image">
        <template slot-scope="scope">
          <el-image :src="scope.row.image +'?x-oss-process=image/resize,m_pad,w_400,h_400'" fit="contain"
            :style="`width:120px;height:120px;`"></el-image>
        </template>
      </el-table-column>
      <el-table-column label="商品名称" align="center" prop="name" />
      <el-table-column label="SPU" align="center" prop="sku" />
      <el-table-column label="是否上架" align="center" prop="isShow">
        <template slot-scope="scope">
          <el-tag :type="scope.row.isShow ? 'success':'warning'">{{ scope.row.isShow == 0 ? "未上架" : "已上架" }}</el-tag>
          <!-- <span>{{ scope.row.isShow == 0 ? "未上架" : "已上架" }}</span> -->
        </template>
      </el-table-column>
      <el-table-column label="来源" align="center" prop="addMethod">
        <template slot-scope="scope">
          <span>{{ scope.row.addMethod == 0 ? "平台录入" : "速卖通抓取" }}</span>
        </template>
      </el-table-column>
      <!-- <el-table-column label="供应商" align="center" prop="remark" /> -->
      <el-table-column label="创建时间" align="center" prop="gmtCreate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.gmtCreate, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="280px">
        <template slot-scope="scope">
          <el-link type="success" v-show="scope.row.sourceUrl!=''" :href="scope.row.sourceUrl"
            target="_blank">原链</el-link>
          <span v-show="scope.row.urlExpiredFlag" style="color: rgb(245, 108, 108);"> (链接已失效) </span>
          <!-- <el-button
            style="margin-left:10px"
            size="mini"
            type="text"
            icon="el-icon-detail"
            v-show="scope.row.isShow"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:tpl:edit']"
            >查看</el-button
          > -->
          <el-button style="margin-left:10px" v-show="!scope.row.isShow" size="mini" type="text" icon="el-icon-edit"
            @click="handleUpdate(scope.row)" v-hasPermi="['system:tpl:edit']">修改</el-button>
          <el-button v-show="!scope.row.isShow" size="mini" type="text" icon="el-icon-edit"
            @click="handleShow(scope.row, true)" v-hasPermi="['system:tpl:edit']">上架</el-button>

          <el-button v-show="scope.row.isShow" size="mini" type="text" icon="el-icon-edit"
            @click="handleShow(scope.row, false)" v-hasPermi="['system:tpl:edit']">下架</el-button>
          <!-- v-show="scope.row.isShow" -->
          <el-button size="mini" type="text" icon="el-icon-detail" @click="handlePreview(scope.row)"
            v-hasPermi="['system:tpl:edit']">预览</el-button>
          <el-button v-show="!scope.row.isShow" size="mini" type="text" icon="el-icon-delete"
            @click="handelDel(scope.row)">删除</el-button>
          <el-button v-show="!scope.row.isShow" size="mini" type="text" icon="el-icon-top"
            @click="handelTop(scope.row)">置顶</el-button>

        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.current" :limit.sync="queryParams.size"
      @pagination="getList" />

    <!-- 添加或修改运费商品对话框 -->
    <el-dialog :close-on-click-modal="false" :title="title" :visible.sync="open" width="60%" append-to-body>
      <el-form ref="aliForm" v-show="isAli" :model="aliForm" :rules="aliRules" label-width="100px">
        <el-form-item label="速卖通URL" prop="url">
          <el-input v-model.trim="aliForm.url" placeholder="请输入速卖通商品URL" clearable size="small"
            @keyup.enter.native="handleQuery" />
        </el-form-item>
        <el-form-item>
          <div class="url_content">
            <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryExpress">解析</el-button>
            <div style="margin:0 auto;width: 80%;">请确保当前浏览器为chrome，并已经成功安装 <a
                href="https://app.dropshipchinapro.com/admin/DropshopChina.zip?v=20231011"
                style="color:blue;">DropshipChina</a> 浏览器插件，插件会自动抓取完数据并展示到数据框中，如有基础验证码验证，请协助手工完成验证码，以完成后续抓取任务</div>
          </div>
        </el-form-item>
        <el-form-item label="供应商" prop="provider">
          <el-input v-model="form.provider" placeholder="供应商" />
        </el-form-item>
        <el-divider></el-divider>
      </el-form>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item v-show="!isAli" label="来源" prop="sourceUrl">
          <el-input v-model="form.sourceUrl" placeholder="请输入来源链接" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类" prop="cateId">
              <treeselect v-model="form.cateId" :options="cateOptions" :normalizer="normalizer" placeholder="选择商品分类"
                width="120" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品SPU" prop="sku">
              <el-input v-model="form.sku" placeholder="请输入商品SPU" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入商品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="运费模板" prop="shipId">
              <el-select v-model="form.shipId" filterable clearable placeholder="请选择运费模板">
                <el-option v-for="item in shipList" :key="item.id" :label="item.name" :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>

        </el-row>
        <!-- 带电 tag -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="是否带电" prop="containsBattery">
              <el-checkbox size="large" v-model="containsBattery"></el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="标签" prop="containsBattery">
              <el-select v-model="selectTags" style="width:500px" multiple placeholder="请选择" clearable>
                <el-option v-for="item in tagOption" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
              <!-- <el-tag
                v-for="item in tagList"
                :key="item.id"
                class="custom_tag"
                :type="item.isSelect ? '' : 'info'"
                :effect="item.isSelect ? 'dark' : 'plain'"
                size="medium"
                @click="handleSelect(item.id)"
              >
                {{ item.tagName }}
              </el-tag>

              <el-input
                class="input-new-tag-product"
                v-if="tagEdit"
                v-model="tagEditName"
                size="mini"
                ref="tagInput"
                @keyup.enter.native="openAddTag"
                @blur="openAddTag"
              />
              <el-button
                v-else
                style="height: 28px;"
                class="button-new-tag"
                size="mini"
                @click="showAddTag"
                >+ New Tag</el-button
              > -->
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 描述 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="商品描述">
              <editor v-model="form.remark" :min-height="192" :height="350" />
            </el-form-item>
            <!-- <el-form-item label="商品描述" prop="remark">
              <el-input
                v-model="form.remark"
                type="textarea"
                placeholder="请输入内容"
              />
            </el-form-item> -->
          </el-col>
        </el-row>
        <!-- 主图 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="主图" prop="image">
              <el-upload :name="'myFileName'" :action="upload.postImgUrl" :headers="upload.headers"
                list-type="picture-card" :show-file-list="false" :http-request="handleUploadMain"
                accept=".jpg,.jpeg,.png,.webp,gif,JPG,JPEG,PNG,GIF">
                <img v-if="dialogVisible" :src="form.image+'?x-oss-process=image/resize,m_pad,w_400,h_400'"
                  class="avatar" width="150" height="150">
                <i v-else class="el-icon-plus avatar-uploader-icon"></i>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 轮播 -->
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="轮播图" prop="slideImageList">
              <el-upload :name="'myFileName'" :action="upload.postImgUrl" :headers="upload.headers"
                list-type="picture-card" :file-list="form.slideImageList" :http-request="handleUploadSlide"
                :show-file-list="true" multiple :limit='10' :on-remove="handleRemove"
                accept=".jpg,.jpeg,.png,.webp,gif,JPG,JPEG,PNG,GIF">
                <!-- <div v-if="form.slideImageList.length>0">
                  <img v-for="(item, index) in form.slideImageList" :key="index" :src="item" class="avatar"/>
                </div> -->
                <i class="el-icon-plus avatar-uploader-icon"></i>
              </el-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="重量(kg)" prop="weight">
              <el-input v-model="form.weight" placeholder="请输入商品重量" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="尺寸(体积)" prop="size">
              <el-input v-model="form.size" placeholder="请输入商品尺寸" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装尺寸">
              <el-row :gutter="0">
                <el-col :span='6'>
                  <el-input v-model="form.sizeLength" placeholder="长">
                  </el-input>
                </el-col>
                <el-col :span='2'>
                  <div class="unit">(cm) * </div>
                </el-col>
                <el-col :span='6'>
                  <el-input v-model="form.sizeWidth" placeholder="宽">
                  </el-input>
                </el-col>
                <el-col :span='2'>
                  <div class="unit">(cm) * </div>
                </el-col>
                <el-col :span='6'>
                  <el-input v-model="form.sizeHeight" placeholder="高">
                  </el-input>
                </el-col>
                <el-col :span='2'>
                  <div class="unit">(cm)</div>
                </el-col>
              </el-row>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装方式" prop="packingMethod">
              <el-input v-model="form.packingMethod" placeholder="请输入包装方式" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装信息" prop="packaging">
              <el-input v-model="form.packaging" placeholder="请输入包装信息" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包装重量" prop="pkgWeight">
              <el-input v-model="form.pkgWeight" placeholder="请输入包装重量" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="价格" prop="price">
              <el-input v-model="form.price" placeholder="请输入商品价格" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="" prop="isTax">
              <el-checkbox v-model="form.isTax">是否收税</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="" prop="isPriceMulti">
              <el-checkbox v-model="form.isPriceMulti" @change="changePrice">启用多价格</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <!-- 多价格begin -->
          <el-col :span="24">
            <el-table :data="mulPrice" :row-class-name="tableRowClassName" v-show="mulPriceVisible">
              <el-table-column label="折扣(小数形式)" align="center" prop="index" width="150">
                <template slot-scope="scope">
                  <el-input :inline="true" v-model="scope.row.discount" placeholder="例如:0.85" />
                </template>
              </el-table-column>
              <el-table-column label="商户" align="center" prop="index">
                <template slot-scope="scope">
                  <el-select v-model="scope.row.merchants" filterable multiple remote reserve-keyword
                    :remote-method="(query)=>{remoteMethod(query,scope.row.index)}" placeholder="请输入邮箱检索商户">
                    <el-option v-for="item in scope.row.options" :key="item.id" :label="item.email"
                      :value="item.id+'####'+item.email">
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" prop="index" width="220">
                <template slot-scope="scope">
                  <el-col :span="1.5">
                    <el-button type="primary" icon="el-icon-plus" size="mini"
                      @click="handleAddMulPrice(scope.row.index)">添加</el-button>
                    <el-button v-show="scope.row.index>0" type="danger" icon="el-icon-delete" size="mini"
                      @click="handleDelMulPrice">删除</el-button>
                  </el-col>
                </template>
              </el-table-column>
            </el-table>
          </el-col>
          <!-- 多价格end -->
        </el-row>

        <div style="margin-top:30px;">
          <el-row :gutter="20">
            <el-col :span=12>
              <el-form-item label="商品规格" prop="">
                <el-select v-model="selRuleIds" filterable clearable placeholder="请选择商品规格" size="mini">
                  <el-option v-for="item in selrules" :key="item.id" :label="item.name" :value="item.id">
                  </el-option>
                </el-select>
                <el-button style="margin-left:10px" type="primary" icon="el-icon-plus" size="mini"
                  @click="handleAddRule">添加所选规格</el-button>
              </el-form-item>
            </el-col>
            <el-col :span=12>
              <el-button style="margin-top:4px" icon="el-icon-plus" size="mini"
                @click="handleAddDetail">添加自定义规格</el-button>
            </el-col>
          </el-row>
        </div>
        <!-- 规格 -->
        <div style="margin-bottom:20px" v-for="(item, index) in proRules" :key="index">
          <el-divider content-position="left">
            <div class="tag_name">
              <div>{{ item.name }}</div>
              <el-radio v-model="mainTag" :label="item.name">设为主规格</el-radio>
            </div>
          </el-divider>
          <div :class="{'main_tag_panel':item.name == mainTag}">
            <el-tag :class="{'main_tag':item.name == mainTag}" v-for="(tag,i) in item.dynamicTags" :key="tag"
              :disable-transitions="true" closable @close="handleClose(index, i)">
              {{ tag }}
              <!-- :on-success="imgTagSuccess.bind(null, {'index': i})" -->
              <el-upload v-if="item.name == mainTag" class="main_tag_img" :name="'myFileName'"
                :action="upload.postImgUrl" :headers="upload.headers" list-type="picture-card" :show-file-list="false"
                :http-request="handleUploadTagImage.bind(null, {'index': i})"
                accept=".jpg,.jpeg,.png,.webp,gif,JPG,JPEG,PNG,GIF">
                <img v-if="mainTagImgs[i]" class=" main_tag_img-img"
                  :src="mainTagImgs[i]+'?x-oss-process=image/resize,m_pad,w_400,h_400'">
                <i v-else class="el-icon-plus main_tag_img-icon"></i>
              </el-upload>
            </el-tag>
            <el-input class="input-new-tag-product" v-if="item.inputVisible" v-model="item.inputValue"
              :ref="`saveTagInput_${index}`" size="mini" @keyup.enter.native="handleInputConfirm(item, index)"
              @blur="handleInputConfirm(item, index)">
            </el-input>
            <el-button v-else style="height: 28px;
              vertical-align: baseline;" class="button-new-tag" size="mini" @click="showInput(item, index)">+ New
              Tag</el-button>
            <el-button style="float: right" type="danger" icon="el-icon-delete" size="mini"
              @click="handleDelDetail(index)">删除规格</el-button>
          </div>
        </div>
        <el-divider content-position="left">规格明细</el-divider>
        <div>
          <el-table :data="skus" :row-class-name="tableRowClassName">
            <el-table-column label="SKU" align="center" prop="index" width="250">
              <!-- <template #header>
                <div class="header_label">
                  <span>SKU</span>
                  <el-button @click="changeSKUS(0)" size="mini" plain type="primary">使用SPU名称前缀</el-button>
                </div>
              </template> -->
              <template slot-scope="scope">
                <div class="skus_sku">
                  <div>
                    {{form.sku}}_{{scope.row.sku}}
                  </div>
                  <!-- <el-input
                    :inline="true"
                    v-model="scope.row.sku"
                    placeholder=""
                  /> -->
                </div>
              </template>
            </el-table-column>
            <el-table-column label="价格" align="center" prop="index" width="150">
              <template #header>
                <div class="header_label">
                  <span>价格</span>
                  <el-button @click="changeSKUS(1)" size="mini" plain type="primary">使用SPU价格</el-button>
                </div>
              </template>
              <template slot-scope="scope">
                <el-input type="number" :min="0" v-model="scope.row.price" placeholder="" />
              </template>
            </el-table-column>
            <el-table-column label="重量(kg)" align="center" prop="index" width="150">
              <template #header>
                <div class="header_label">
                  <span>重量</span>
                  <el-button @click="changeSKUS(2)" size="mini" plain type="primary">使用SPU重量</el-button>
                </div>
              </template>
              <template slot-scope="scope">
                <el-input type="number" :min="1" v-model="scope.row.weight" placeholder="" />
              </template>
            </el-table-column>
            <el-table-column label="尺寸" align="center" prop="index" width="150">
              <template #header>
                <div class="header_label">
                  <span>尺寸</span>
                  <el-button @click="changeSKUS(3)" size="mini" plain type="primary">使用SPU尺寸</el-button>
                </div>
              </template>
              <template slot-scope="scope">
                <el-input type="number" :min="1" v-model="scope.row.size" placeholder="" />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button v-show="(!form.isShow)&&ShowSubValue" type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
    <SkuDetail ref="SkuDetail" :tagList="tagList"></SkuDetail>
    <EditShipDialog ref="EditShipDialog" @initShipValue="initShipValue"></EditShipDialog>
  </div>
</template>

<script>
import EditShipDialog from './EditShipDialog'
import SkuDetail from './SkuPreview.vue'
import { errorFieldFind } from '@/utils/errorFieldFind';
import Editor from '@/components/Editor';
import { listTpl, allTpl } from "@/api/product/shiptpl";
import { listProduct, getProduct, addProduct,updateProduct
 ,showProduct,getAli, getDesc,tagList,tagAdd , shipProfitGet
 ,tagDel,delProduct,delProductArray,showProductArrayOff,showProductArrayOn,toTopApi, searchImg} from "@/api/product/cusproduct";
import { listMerchant } from "@/api/business/merchant";
import { listCate } from "@/api/system/cate";
import { allRule } from "@/api/product/rule";
import { getToken } from "@/utils/auth";

import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";

import { getPolicy } from "@/api/system/image.js";
import axios from "axios";

export default {
  name: "Product",
  components: {
    EditShipDialog,
    SkuDetail, Editor, Treeselect
  },
  computed: {
    skus() {
      var list = [];
      var len = this.proRules.length;
      if (len > 0) {
        list = this.proRules[0].dynamicTags;
      }
      if (len >= 1) {
        for (let i = 1; i < len; i++) {
          list = this.multiArr(list, this.proRules[i].dynamicTags);
        }
      }
      var rest = [];
      list.forEach((m) => {
        var sku = this.filterSku(m)
        if (sku!=null) {
          rest.push({
            sku: m,
            price: sku.price,
            weight: sku.weight,
            size: sku.size,
            image: sku.image
          })
        } else {
          rest.push({
            sku: m,
            price: 0,
            weight: 0,
            size: 0,
            image: ''
          });
        }
      });
      return rest;
    },
  },
  data() {
    return {
      picSearchResultShow: false,
      picLeft:'',
      picTop: '',
      showPicDiv: false,
      imageUrl: '',
      ShowSubValue:true,
      mainTag:'Color',
      mainTagImgs:[],
      // 电
      containsBattery:false,
      // 运费毛利率
      shipValue:'',
      // tags
      tagOption:'',
      skusDetail:[],
      selectTags:[],
      tagEdit:false,
      tagEditName:'',
      tagList: [],
      // 上传
      upload: {
        headers: {
          Token: getToken()
        },
        postImgUrl: process.env.VUE_APP_BASE_API + '/system/images/saveImg'
      },
      mulPrice: [],
      mulPriceVisible: false,
      dialogVisible: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      topIds: [], //置顶数据id集合
      //国家列表
      shipList: [],
      // 商品分类树选项
      cateOptions: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 运费商品表格数据
      productList: [],
      proRules: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        size: 10,
        name: null,
        isShow:'',
        urlExpiredFlag:''
      },
      // 表单参数
      form: {
      },
      // 表单校验
      rules: {
        name: [
          { required: true, message: "商品名称不能为空", trigger: "blur" },
        ],
        sku: [{ required: true, message: "sku不能为空", trigger: "blur" }],
        weight: [{ required: true, message: "重量不能为空", trigger: "blur" }],
        cateId: [
          { required: true, message: "商品分类不能为空", trigger: "blur" },
        ],
        shipId: [
          { required: true, message: "运费模板不能为空", trigger: "blur" },
        ],
        price: [{ required: true, message: "价格不能为空", trigger: "blur" }],
      },
      submitMsg: "",
      //最新的skus
      lastSkus: [],
      selrules: [],
      selRuleIds: '',
      updateMerchants: {},
      //1688form
      aliForm: {},
      openAli: false,
      aliSkuList: [],
      aliRules: {
        url: [
          { required: true, message: "url不能为空", trigger: "blur" },
        ],
      },
      isAli: false,
      offerId: '',
      winportUrl: ''
    };
  },
  created() {
    this.getList();
    this.getTagsList()
    this.getTagsOptions()
    this.initShipValue()
    window['$Update1688Data'] = (data)=>{
      return (this.update1688Data(data));
    };
  },
  methods: {
    handleSuffixClick(){
      var that = this;
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            this.imageUrl = e.target.result;
            // this.showPicDiv = true;
            // var el = that.$refs.searchImgIcon;
            // this.picLeft = '174px'
            // this.picTop = 45;
            this.btnSearchImg()
          };
          reader.readAsDataURL(file);
        }
      });
      input.click();
    },
    btnClosImg(){
      this.showPicDiv = false;
    },
    btnSearchImg(){
      this.loading = true;
      this.showPicDiv = false;
      this.picSearchResultShow = true;
      searchImg({file:this.imageUrl}).then(res=>{
        if (res.data == null) {
                // this.list = []
                this.productList = [];
                this.total = 0;
            }else{
              this.productList = res.data.records;
              this.total = parseInt(res.data.total);
            }
            this.showPicDiv = false;
            this.loading = false;
      })
    },
    handlePaste(event) {
      // 获取剪贴板数据
      const items = event.clipboardData.items;
      if (items && items.length > 0) {
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          if (item.type && item.type.startsWith('image/')) {
            // 处理图片粘贴
            console.log('图片粘贴事件触发');
            // this.processPastedImage(item.getAsFile());
            const file = item.getAsFile();
            const reader = new FileReader();
            reader.onload = (e) => {
              this.imageUrl = e.target.result;
              this.showPicDiv = true
              this.picLeft = '194px'
              this.picTop = 45;
            };
            reader.readAsDataURL(file);
            break; // 处理完第一张图片后停止循环
          }
        }
      }
    },
    random_string(len) {
      len = len || 32;
      var chars = "ABCDEFGHJKMNPQRSTWXYZabcdefhijkmnprstwxyz2345678";
      var maxPos = chars.length;
      var pwd = "";
      for (let i = 0; i < len; i++) {
        pwd += chars.charAt(Math.floor(Math.random() * maxPos));
      }
      return pwd;
    },
    async handleUploadMain(file) {
      const data = await getPolicy();
      data.data.key = data.data.dir + this.random_string(16) + ".jpg";
      data.data.file = file.file;
      const url = data.data.host + "/" + data.data.key;
      const param = new FormData();
      for (var k in data.data) {
        param.append(k, data.data[k]);
      }
      await axios.post(data.data.host, param).then(() => {
        this.form.image = url
        this.dialogVisible = true
      });
    },
    async handleUploadSlide(file) {
      const data = await getPolicy();
      const key = this.random_string(16)
      data.data.key = data.data.dir + key + ".jpg";
      data.data.file = file.file;
      const url = data.data.host + "/" + data.data.key;
      const param = new FormData();
      for (var k in data.data) {
        param.append(k, data.data[k]);
      }
      await axios.post(data.data.host, param).then(() => {
        this.form.slideImageList.push({
          key: key,
          uid: key,
          url: url,
          value: url,
        });
      });
    },
    async handleUploadTagImage ({index},file) {
      const data = await getPolicy();
      data.data.key = data.data.dir + this.random_string(16) + ".jpg";
      data.data.file = file.file;
      const url = data.data.host + "/" + data.data.key;
      const param = new FormData();
      for (var k in data.data) {
        param.append(k, data.data[k]);
      }

      await axios.post(data.data.host, param).then(() => {
        this.mainTagImgs[index] = url
        this.$forceUpdate()
      });
    },
    clickmustStatus(status) {
      let showname = "",
        arr = [];
        // console.log()

      this.ids.forEach((item) => {
          showname += `"${item.sku}",`;
          arr.push(item.id);
      });
      if (status === 3) {
          this.$confirm(
            `删除SPU<span style="color: red;">${showname.substring(
              0,
              showname.length - 1
            )}</span>的商品是否继续?`,
            "提示",
            {
              confirmButtonText: "确定",
              dangerouslyUseHTMLString: true,
              cancelButtonText: "取消",
              type: "warning",
            }
          ).then(async() => {
            await delProductArray(arr);
            this.$message({
              type: 'success',
              message: '删除成功!'
            });
            this.getList()
          });
      } else {
          //批量上下架
        this.$confirm(
          `${
            status == 1 ? "上架" : "下架"
          }SPU<span style="color: red;">${showname.substring(
            0,
            showname.length - 1
          )}</span>的商品是否继续?`,
          "提示",
          {
            confirmButtonText: "确定",
            dangerouslyUseHTMLString: true,
            cancelButtonText: "取消",
            type: "warning",
          }
        ).then(async() => {
            if (status === 1) {
            await showProductArrayOn(arr);
              this.$message({
                type: 'success',
                message: '上架成功!'
              });
            } else {
              await showProductArrayOff(arr);
              this.$message({
                  type: 'success',
                  message: '下架成功!'
                });
            }
            this.getList()
          });
      }
    },
    // ship
    async initShipValue () {
      const data = await shipProfitGet()
      this.shipValue = data.data
    },
    openEditShipDialog(){
      this.$refs.EditShipDialog.open(this.shipValue)
    },
    async getTagsOptions () {
      const data = await tagList({})
      this.tagOption = data.data.map((item)=>{
        return {
            value: item.id,
            label: item.tagName
          }
      })
      console.log(this.tagOption)

    },
    // tag
    // handleSelect(id) {
    //   const currentTag = this.tagList.find(item => item.id === id)
    //   currentTag.isSelect = !currentTag.isSelect
    //   this.getSelectTagArr()
    // },
    // showAddTag(){
    //   this.tagEdit = true
    //   this.$nextTick(() => {
    //     this.$refs.tagInput.focus();
    //   });
    // },
    // openAddTag () {
    //   // const data = await tagAdd({tagName:name})
    //   // console.log(data)
    //   // this.tagList.push({

    //   // })
    //   let str = this.tagEditName
    //   let tagNameTrim = str.replace(/^\s+|\s+$/g, '');
    //   if (tagNameTrim === '') {
    //     this.tagEditName = ''
    //     this.tagEdit = false
    //     return
    //   }
    //   if (tagNameTrim.length>=32) {
    //     this.msgError("tag名过长,请删减");
    //     return
    //   }
    //   this.$confirm(`是否添加此标签（${tagNameTrim}）?`, '提示', {
    //       confirmButtonText: '确定',
    //       cancelButtonText: '取消',
    //       type: 'warning'
    //     }).then(async () => {
    //         const data = await tagAdd({tagName:tagNameTrim})
    //         // console.log(data)
    //         this.$message({
    //           type: 'success',
    //           message: '添加成功!'
    //         });
    //         await this.getTagsList()

    //     }).catch(() => {
    //       this.$message({
    //         type: 'info',
    //         message: '已取消'
    //       });

    //     }).finally(()=>{
    //         this.tagEditName = ''
    //         this.tagEdit = false
    //     })
    // },
    async getTagsList () {
      const data = await tagList({"isShow": true})
      this.tagList = data.data.map((item)=>{
        return {...item,isSelect:this.selectTags.includes(item.id)}
      })
    },
    // getSelectTagArr(){
    //   const arr = []
    //   this.tagList.forEach((item)=>{
    //     if (item.isSelect) {
    //       arr.push(item.id)
    //     }
    //   })
    //   this.selectTags = arr
    // },
    // setSelectTagArr(){
    //   this.tagList.forEach((item)=>{
    //     if (this.selectTags.includes(item.id)) {
    //       item.isSelect = true
    //     }else{
    //       item.isSelect = false
    //     }
    //   })
    // },
    // async closeTag({id,tagName}){
    //   // const data = await tagDel()

    //   this.$confirm(`是否删除此标签（${tagName}）?`, '提示', {
    //       confirmButtonText: '确定',
    //       cancelButtonText: '取消',
    //       type: 'warning'
    //     }).then(async () => {
    //         const data = await tagDel({id:id})
    //         // console.log(data)
    //         this.$message({
    //           type: 'success',
    //           message: '删除成功!'
    //         });
    //         await this.getTagsList()
    //     }).catch(() => {
    //       this.$message({
    //         type: 'info',
    //         message: '已取消'
    //       });
    //     });
    // },
    // tag end
    changeSKUS(type){
      switch (type) {
        // case 0:
        //   this.skus.forEach(item => {
        //     item.sku = this.form.sku + '_' + item.sku
        //   });
        //   break;
        case 1:
          this.skus.forEach(item => {
            item.price = this.form.price
          });
          break;
        case 2:
          this.skus.forEach(item => {
            item.weight = this.form.weight
          });
          break;
        case 3:
          this.skus.forEach(item => {
            item.size = this.form.size
          });
          break;
        default:
          break;
      }
    },
    update1688Data(dt){
      console.log('1688-enter');
      var f = {sku: dt.sku, name: dt.name, remark: dt.html};
      this.form = f;
      return true;
    },
    filterSku(m){
      if (this.isAli) {
        // m = m.replace('_', '&gt;')
      }
      for (let i = 0; i < this.lastSkus.length; i++) {
        const el = this.lastSkus[i];
         if (el.sku == m) {
            return el;
          }
      }
      return null;
    },
    //启用多价格
    changePrice(val){
      if (val) {
        if (this.mulPrice.length == 0) {
          this.mulPrice.push({
            discount: '',
            merchants: [],
            options: []
          });
        }
      }
      this.mulPriceVisible = val;
    },
     remoteMethod(query, index) {
      listMerchant({size: 500, current:1,active:1, email:query}).then(resp=>{
        if (resp.code == 200) {
          this.mulPrice[index].options = resp.data.records;
        }
      })
     },
     handleAddMulPrice(index){
      this.mulPrice.push({
            discount: '',
            merchants: [],
            options: []
          });
     },
     handleDelMulPrice(index){
      this.mulPrice.splice(index,1)
     },
    handleRemove(file, fileList) {

      for (const i in this.form.slideImageList) {
        // debugger;

        if (this.form.slideImageList[i].uid === file.uid) {
          this.form.slideImageList.splice(i, 1)
        }
      }
    },
    // imgSlideSuccess(response, file ,fileList){
    //   // this.fileList.push({ name: res.fileName, url: res.url });  //old

    //   if(fileList.every(it => it.status == 'success')) { //等待所有文件都上传完成，这里注意fileList是所有的文件（包含已上传的）
    //     fileList.map(item => {
    //       item.response && this.form.slideImageList.push({
    //           key: item.uid,
    //           uid: item.uid,
    //           url: item.response.data[0],
    //           value: item.response.data[0],
    //        }); //只push新上传的 （带有response）
    //     })
    //     console.log('res',this.form.slideImageList)
    //   }
    //   // this.form.slideImageList.push({
    //   //   key: file.uid,
    //   //   uid: file.uid,
    //   //   url: response.data[0],
    //   //   value: response.data[0],
    //   // })
    // },
    // 获取对应下标 上传sku对应图片
    imgTagSuccess({index},response){
      // console.log(index,response)
      this.mainTagImgs[index] = response.data[0]
      this.$forceUpdate()
    },
    handleClose(index, i) {
      this.proRules[index].dynamicTags.splice(i, 1);
      if (this.proRules[index].name == this.mainTag) {
        this.mainTagImgs.splice(i, 1)
      }
    },
    handelDel(row){
      // delProduct(id)
      this.$confirm('确认删除此商品吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          delProduct(row.id).then(()=>{
            this.$message({
            type: 'success',
            message: '删除成功!'
          });
          this.getList();
          })
        })
    },
    handleShow(row, show){
      var msg = show?'上架':'下架';
      this.$confirm('确认'+msg+'当前商品吗?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          showProduct(row.id,show).then(()=>{
            this.$message({
            type: 'success',
            message: msg + '成功!'
          });
          this.getList();
          })
        })
    },
    //计算具体规格乘积结果
    multiArr(a1, a2) {
      var rest = [];
      if (a2.length == 0) {
        return a1;
      }
      for (let i = 0; i < a1.length; i++) {
        const e1 = a1[i];
        for (let j = 0; j < a2.length; j++) {
          const e2 = a2[j];
          rest.push(e1 + "_" + e2);
        }
      }
      return rest;
    },
    multiExpressArr(a1, a2) {
      var rest = [];
      if (a2.length == 0) {
        return a1;
      }
      for (let i = 0; i < a1.length; i++) {
        const e1 = a1[i];
        for (let j = 0; j < a2.length; j++) {
          const e2 = a2[j];
          // id 拼接对应 skuPropIds
          rest.push({
            id:e1.id + "," + e2.id,
            name: e1.name + "_" + e2.name,
            image:e1.image || e2.image
          });
        }
      }
      return rest;
    },

    showInput(item, index) {
      item.inputVisible = true;

      this.$nextTick(() => {
        const ipt = 'saveTagInput_' + index;
        this.$refs[ipt][0].focus();
      });
    },

    handleInputConfirm(item, index) {
      let inputValue = item.inputValue;
      if (inputValue) {
        if (this.proRules[index].dynamicTags.indexOf(inputValue) > -1) {
          this.msgError("当前规格项已存在");
          return;
        }
        if (inputValue.includes('_')) {
          this.msgError("规格名不能带'_'");
          return
        }
        if (inputValue.length>=32) {
          this.msgError("规格名过长,请删减");
          return
        }
        this.proRules[index].dynamicTags.push(inputValue);
      }
      item.inputVisible = false;
      item.inputValue = "";
    },

    /** 转换商品分类数据结构 */
    normalizer(node) {
      // debugger;
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children,
      };
    },
    getallTpl() {
      allTpl().then((resp) => {
        this.shipList = resp.data;
      });
    },
    getallRule() {
      allRule().then((resp) => {
        this.selrules = resp.data;
      });
    },
    getTreeselect() {
      listCate().then((response) => {
        this.cateOptions = [];
        const data = { id: "0", name: "顶级节点", children: [] };
        data.children = this.handleTree(response.data, "id");
        // console.log(data)
        this.cateOptions.push(data);
      });
    },
    countryChange(val, index, item) {
      this.$set(this.proRules, index, item);
      var temp = JSON.stringify(this.proRules);
      this.proRules = JSON.parse(temp);
      this.$forceUpdate();
    },
    tableRowClassName({ row, rowIndex }) {
      row.index = rowIndex;
    },
    /** 查询运费商品列表 */
    getList() {
      this.loading = true;
      listProduct(this.queryParams).then((response) => {
        this.productList = response.data.records;
        this.total = parseInt(response.data.total);
        this.loading = false;
      });
    },
    handleAddRule(){
      if (this.selRuleIds == '') {
        return;
      }
      if (this.proRules.length >= 3) {
        this.msgError('规格类别个数不能超过3')
          return;
      }
      var current = {};
      for (let i = 0; i < this.selrules.length; i++) {
        const el = this.selrules[i];
        if (this.selRuleIds == el.id) {
          current = el;
          break;
        }
      }
      for (let i = 0; i < this.proRules.length; i++) {
        const el = this.proRules[i];
        if(el.name == current.name){
          this.msgError('已选择过当前规格')
          return;
        }
      }

      this.proRules.push({
        name: current.name,
        dynamicTags: current.rule.split(','),
        inputVisible: false,
        inputValue: "",
      })
    },
    handleAddDetail() {
      if (this.proRules.length >= 3) {
        this.msgError('规格类别个数不能超过3')
          return;
      }
      this.$prompt("请输入规格名称", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
      })
        .then(({ value }) => {
          for (let i = 0; i < this.proRules.length; i++) {
            if (this.proRules[i].name == value) {
              this.msgError("规格名已选择");
              return;
            }
          }
          this.proRules.push({
            name: value,
            dynamicTags: [],
            inputVisible: false,
            inputValue: "",
          });
        })
        .catch(() => {});
    },
    handleDelDetail(index) {
      this.proRules.splice(index, 1);
    },
    handleAddRegion() {
      this.proRules.push({
        name: "",
      });
    },
    handleDelRegion(index) {
      delete this.proRules.splice(index, 1);
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        cateId: "",
        name: "",
        sku: "",
        isPriceMulti: false,
        isTax: false,
        shipId: '',
        remark: "",
        image: '',
        price: '',
        slideImageList: [],
        weight: '',
        size: '',
      };
      this.proRules = [];
      this.mulPrice = [];
      this.dialogVisible = false;
      this.updateMerchants = {};
      this.lastSkus = []
      this.selrules = []
      this.selRuleIds = ''
      this.selectTags = []
      this.mainTag = 'Color'
      this.mainTagImgs = []
      // this.setSelectTagArr()
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.current = 1;
      this.picSearchResultShow = false;
      this.getList();
    },
    // handleQuery1688() {
    //   // this.queryParams.current = 1;
    //   // this.getList();
    //   this.$refs["aliForm"].validate((valid) => {
    //     if (valid) {
    //       var url = this.aliForm.url;
    //       if(url.indexOf('1688.com') == -1){
    //         this.msgError('请确保是1688的网址');
    //         return;
    //       }
    //       // var flag = document.getElementById("aliInstallFlag")
    //       // if (flag.value == "") {
    //       //   this.msgError('当前检测到插件未安装成功，请重新安装插件！');
    //       //   return;
    //       // }
    //       url.indexOf("?")!==-1 ? url += "&close=1" : url += "?close=1"
    //       // this.msgSuccess('接口功能开发中');
    //       // window.open(url, '_blank', '1688抓取页面', "height=580, width=auto, top=100, left=150, resizable=no, location=no", false);
    //       document.getElementById('aliTxtResp').value = '';
    //       document.getElementById('aliBeginPull').value = '1';
    //       window.open(url, '_blank');
    //       var target = this;
    //       var count = 0;
    //       var st = setInterval(function(){
    //         count++;
    //         if (count>11) {
    //           clearInterval(st);
    //           document.getElementById('aliBeginPull').value = '0';
    //         }
    //         var val = document.getElementById('aliTxtResp').value;
    //         if(val == null || val == ''){
    //           console.log(val)
    //           // return;
    //         }else{
    //           var dt = JSON.parse(val);
    //           var sc = eval(dt.sc)
    //           console.log(sc)
    //           target.form.name = dt.title;
    //           debugger;
    //           if(dt.desc!=''){
    //             dt.desc = dt.desc.replaceAll('src="//cbu01.alicdn.com/cms/upload/other/lazyload.png" data-lazyload-src=', 'src=')
    //           }
    //           target.form.remark = dt.desc;
    //           // debugger;
    //           var skus = [];
    //           dt.skuList.forEach(m=>{
    //             skus.push({
    //               sku: m.name,
    //               price: m.price
    //             })
    //           })
    //           target.lastSkus = skus;
    //           if (window.__INIT_DATA) {
    //             // debugger;
    //             try {
    //               var dt_global = window.__INIT_DATA.globalData;
    //               var companyName = dt_global.tempModel.companyName;
    //               target.form.provider = companyName;
    //               target.offerId = dt_global.tempModel.offerId;
    //               target.winportUrl = dt_global.offerBaseInfo.sellerWinportUrl;
    //               // alert(target.winportUrl)
    //               var imgs = [];
    //               var imgTemp = [];
    //               var i = 0;
    //               var ofId = target.offerId;
    //               for (let i = 0; i < dt.imgList.length; i++) {
    //                 const m = dt.imgList[i];
    //                 if (imgTemp.indexOf(m)>-1) {
    //                   continue;
    //                 }
    //                 imgTemp.push(m)
    //                 imgs.push({
    //                   key: ofId + i,
    //                   value: m,
    //                   url: m,
    //                   uid: i,
    //                   status: "success"
    //                 })
    //               }
    //               if(imgs.length > 0) {
    //                 target.form.image = imgs[0].value;
    //                 target.dialogVisible = true;
    //               }
    //               target.form.slideImage = imgs;
    //               target.form.slideImageList = imgs;
    //               //
    //               var props = dt_global.skuModel.skuProps;
    //               var selAttr = [];
    //               for (let i = 0; i < props.length; i++) {
    //                 const el = props[i];
    //                 var val = [];
    //                 el.value.forEach(m => {
    //                   val.push(m.name)
    //                 });
    //                 selAttr.push({
    //                   inputVisible: false,
    //                   name: el.prop,
    //                   inputValue: '',
    //                   dynamicTags: val
    //                 })
    //               }
    //               var skuMap = dt_global.skuModel.skuInfoMap;
    //               if (skuMap == null || skuMap==undefined) {
    //                 skuMap = []
    //               }
    //               var skus2 = [];
    //               for (const key in skuMap) {
    //                 skus2.push({
    //                   sku: skuMap[key].specAttrs,
    //                   price: skuMap[key].price != undefined ? parseFloat(skuMap[key].price) : parseFloat(skus[0].price)
    //                 })
    //               }
    //               target.lastSkus = skus2;
    //               target.proRules = selAttr;
    //             } catch (error) {
    //               target.msgError('当前页面解析有误，请联系开发人员进行解析优化')
    //               clearInterval(st);
    //               document.getElementById('aliBeginPull').value = '0';
    //               console.log(error)
    //             }
    //           }
    //           clearInterval(st);
    //           document.getElementById('aliTxtResp').value = '';
    //           document.getElementById('aliBeginPull').value = '0';
    //         }
    //       }, 2000);
    //     }
    //   });
    // },
    // 抓取
    handleQueryExpress() {
      this.$refs["aliForm"].validate((valid) => {
        if (valid) {
          var url = this.aliForm.url;
          if(url.indexOf('aliexpress.') == -1){
            this.msgError('请确保是速卖通网址');
            return;
          }
          url.indexOf("?")!==-1 ? url += "&close=1" : url += "?close=1"
          document.getElementById('aliTxtResp').value = '';
          document.getElementById('aliBeginPull').value = '1';
          const newUrl = url.replace(/\/item/, '//item')
          window.open(newUrl, '_blank');
          var target = this;
          var count = 0;
          var st = setInterval(function(){
            count++;
            if (count>11) {
              clearInterval(st);
              document.getElementById('aliBeginPull').value = '0';
            }
            var val = document.getElementById('aliTxtResp').value;
            if(val == null || val == ''){
              // console.log(val)
              // return;
            }else{
              var dt = JSON.parse(val);
              var sc = eval(dt.sc);
              console.dir(sc)
              if (window.runParams) {
                sc = window.runParams;
                // console.log('win runparams',sc)
                // debugger;
                try {
                  var descUrl = sc.data.productDescComponent.descriptionUrl
                  getDesc(descUrl).then(resp=>{
                      const regex = /<script>[^<]*<\/script>\s*$/
                      const data = resp.data
                      const htmlElement = data.replace(regex, '')
                      // console.log('descUrlResp:', htmlElement)
                      target.form.remark = htmlElement
                  })
                  target.form.name = sc.data.productInfoComponent.subject;
                  // target.form.remark = dt.desc;
                  // debugger;
                  var skus = [];
                  // var skuList = sc.data.skuComponent.productSKUPropertyList;
                  // 获取商品供应商 等信息
                  const { packageComponent,sellerComponent } = sc.data
                  // 抓取重量
                  target.form.provider = sellerComponent.storeName;
                  target.form.sizeLength = packageComponent.length;
                  target.form.sizeWidth = packageComponent.width;
                  target.form.sizeHeight = packageComponent.height;
                  target.form.pkgWeight = packageComponent.weight;
                  target.form.packingMethod = packageComponent.packageType;
                  target.offerId = sc.data.productInfoComponent.id;
                  target.winportUrl = sc.data.sellerComponent.storeURL;
                  var imgs = [];
                  var imgTemp = [];
                  var ofId = target.offerId;
                  var imgList = sc.data.imageComponent.imagePathList;
                  for (let i = 0; i < imgList.length; i++) {
                    const m = imgList[i];
                    if (imgTemp.indexOf(m)>-1) {
                      continue;
                    }
                    imgTemp.push(m)
                    imgs.push({
                      key: ofId + i,
                      value: m,
                      url: m,
                      uid: i,
                      status: "success"
                    })
                  }
                  if(imgs.length > 0) {
                    target.form.image = imgs[0].value;
                    target.dialogVisible = true;
                  }
                  target.form.slideImage = imgs;
                  target.form.slideImageList = imgs;
                  // 产品规格目录 比如 颜色和尺寸
                  var props = sc.data.skuComponent.productSKUPropertyList;
                  var selAttr = [];
                  var tempSkuMap = [];
                  for (let i = 0; i < props.length; i++) {
                    const el = props[i];
                    var val = [];
                    var valObj = []
                    // 规格大类 skuPropertyValues
                    // console.log(el.skuPropertyValues)

                    el.skuPropertyValues.forEach(m => {
                      // val.push(m.propertyValueName.replace("_", ""))
                      val.push(m.skuPropertyTips.replace("_", ""))
                      valObj.push({
                        id: m.propertyValueId,
                        // name:m.propertyValueName,
                        name:m.skuPropertyTips,
                        // tip:m.skuPropertyTips,
                        tip:m.propertyValueName,
                        image:m.skuPropertyImagePath || ''
                      })
                    });
                    // 只有名字的规格数组
                    selAttr.push({
                      inputVisible: false,
                      name: el.skuPropertyName,
                      inputValue: '',
                      dynamicTags: val
                    })
                    // 带很多属性的规格数组
                    tempSkuMap.push({
                      id: el.skuPropertyId,
                      name: el.skuPropertyName,
                      order: el.order,
                      props: valObj
                    })
                  }
                  // sel的attrids json
                  target.proRules = selAttr;
                  // 获取主标签以及对应sku图片
                  tempSkuMap.forEach((item)=>{
                    if (item.props[0].image) {
                      target.mainTag = item.name
                      target.mainTagImgs = item.props.map((item)=>{
                        return item.image
                      })

                    }
                  })
                  // console.log('proRules',selAttr)
                  // console.log('tempSkuMap',tempSkuMap)
                  var tempResult = [];
                  //
                  if (tempSkuMap.length > 0) {
                    tempResult = tempSkuMap[0].props;
                  }
                  // 将sku摊开
                  if (tempSkuMap.length >= 1) {
                    for (let i = 1; i < tempSkuMap.length; i++) {
                      tempResult = target.multiExpressArr(tempResult, tempSkuMap[i].props);
                    }
                  }
                  //匹配价格
                  var priceMap = sc.data.priceComponent.skuPriceList;
                  tempResult.forEach(m=>{
                    priceMap.forEach(n=>{
                      // 相等的话
                      if(n.skuPropIds == m.id){
                        if (n.skuVal!=null && n.skuVal.skuActivityAmount!=null) {
                          m.price = n.skuVal.skuActivityAmount.value;
                        }else{
                          // 直接免费
                          m.price = 0;
                        }
                      }
                    })
                  })
                  // console.log('tempResult',tempResult)
                  var skus2 = [];
                  tempResult.forEach(m=>{
                    skus2.push({
                      sku: m.name,
                      price: m.price,
                      image:m.image
                    })
                  })
                  target.lastSkus = skus2;
                } catch (error) {
                  target.msgError('当前页面解析有误，请联系开发人员进行解析优化')
                  clearInterval(st);
                  document.getElementById('aliBeginPull').value = '0';
                  console.log(error)
                }
              }
              clearInterval(st);
              document.getElementById('aliTxtResp').value = '';
              document.getElementById('aliBeginPull').value = '0';
            }
          }, 2000);
        }
      });
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
      this.picSearchResultShow = false;
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map((item) => {
        return {
          id:item.id,
          isShow:item.isShow,
          sku:item.sku
        }
      });
      this.topIds =  selection.map(item => item.id).join(',');
      console.log('给点反应',this.topIds)
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.isAli = false;
      this.reset();
      this.open = true;
      this.title = "添加商品";
      this.getTreeselect();
      this.getallTpl();
      this.getallRule();
      this.form.slideImageList = []
      this.containsBattery = false
    },
    handleAdd1688() {
      this.isAli = true;
      this.aliForm = {};
      this.reset();
      this.title = "添加速卖通商品解析";
      this.open = true;
      this.getTreeselect();
      this.getallTpl();
      this.getallRule();
    },
    // 置顶
    toTop(){
      console.log('多个置顶')
      // toTopApi(this.topIds).then(()=>{
      //   this.getList();
      //   this.msgSuccess("置顶成功");
      // })
    },
    // 单个置顶
    handelTop(row) {
      console.log('单个置顶',row.id)
      // toTopApi(row.id).then(()=>{
      //   this.getList();
      //   this.msgSuccess("置顶成功");
      // })

    },
    handlePreview(row){
      const id = row.id || this.ids;
      this.$refs.SkuDetail.open(id)
    },
    /** 修改按钮操作 */
    handleUpdate(row,type) {
      // if (type) {
      //   this.ShowSubValue = false
      // }else{
      //   this.ShowSubValue = true
      // }
      this.isAli = false;
      this.reset();
      this.getTreeselect();
      this.getallTpl();
      this.getallRule();
      const id = row.id || this.ids;
      getProduct(id).then((response) => {
        this.skusDetail = response.data.skus
        this.form = response.data.product;
        this.selectTags = response.data.tagIds
        this.containsBattery = response.data.product.containsBattery
        // this.setSelectTagArr()
        if (this.form.image.length > 0) {
          this.dialogVisible = true;
        }
        this.form.slideImageList = []
        if (this.form.slideImage!='' && this.form.slideImage!='[]') {
          this.form.slideImageList = JSON.parse(this.form.slideImage)
          this.form.slideImageList.forEach(m=>{
            m.url = m.value;
          })
        }
        // debugger;
        this.lastSkus = response.data.skus;
        // this.proRules = JSON.parse(response.data.sel.attrIds);
        this.proRules = response.data.clientRuleList.map(({name,dynamicTags})=>{
          return {
            inputVisible:false,
            inputValue:'',
            name,
            dynamicTags
          }
        });
        response.data.clientRuleList.forEach((item)=>{
          if (item.isMain) {
            this.mainTag = item.name
            this.mainTagImgs = item.imgs
          }
        })
        var mul = [];
        response.data.mulPrice.forEach(m=>{
          this.updateMerchants[m.merchantName] = {
            merchantId: m.merchantId,
            merchantName: m.merchantName
          };
          // debugger;
          m.merchants = [];
          var exist = false;
          for (let i = 0; i < mul.length; i++) {
            const el = mul[i];
            if (el.discount == m.discount) {
              el.merchants.push(m.merchantName)
              el.options.push({
                id: m.merchantId,
                email: m.merchantName
              })
              exist = true;
            }
          }
          if (!exist) {
            m.merchants = []
            m.merchants.push(m.merchantName)
            m.options = []
            m.options.push({
              id: m.merchantId,
              email: m.merchantName
            })
            mul.push(m)
          }
        })
        this.mulPrice = mul;
        if (response.data.mulPrice.length>0) {
          this.mulPriceVisible = true;
          this.form.isPriceMulti = true;
        }
        if (!type) {
          this.open = true;
        }else{
          // 打开预览
          // this.$refs.SkuDetail.open()
          // console.log(this.form)

        }
        this.title = "修改商品信息";
      });
    },
    //组装提交数据
    preCheck() {
      var arr = [];
      this.mulPrice.forEach(m=>{
        arr = arr.concat(m.merchants);
        if (m.discount>1) {
          this.submitMsg = "多价格中,折扣需为小于1的数字";
          return;
        }
      })
      var newArr = [...new Set(arr)];
      if (arr.length != newArr.length) {
        this.submitMsg = "多价格中商户不互斥,请检查多价格中的商户是否重复";
        return;
      }
      // var b = this.chkSkuRepeat()
      var count = this.skus.length;
      var arr = [];
      for (let i = 0; i < this.skus.length; i++) {
        const el = this.skus[i];
        if (el.sku == '') {
          this.submitMsg =  'sku不能为空'
          return;
        }
        if (el.price<= 0) {
          this.submitMsg =  'sku [ '+ el.sku+ ' ] 价格不能为0';
          return;
        }
        if (arr.indexOf(el.sku) == -1) {
          arr.push(el.sku);
        } else {
          this.submitMsg =  'sku: ' + el.sku + ' 重复'
          return;
        }
      }
      if(count != arr.length){
        this.submitMsg = "规格明细中sku不能重复，请检查";
        return;
      }
    },
    chkSkuRepeat(){
    },
    /** 提交按钮 */
    submitForm() {
      this.submitMsg = "";
      this.$refs["form"].validate((valid, object) => {
        if (valid) {
          if(this.form.image == ''){
            this.msgError('主图不能为空')
            return;
          }
          if(this.skus.length == 0){
            this.msgError('至少选择一个规格!')
            return;
          }
          const loading = this.$loading({
            lock: true,
            text: 'Loading',
            spinner: 'el-icon-loading',
            background: 'rgba(0, 0, 0, 0.7)'
          });
          // debugger
          this.preCheck();
          if (this.submitMsg != '') {
            this.msgError(this.submitMsg)
            loading.close();
            return;
          }
          var dt = {};
          this.form.slideImage = JSON.stringify(this.form.slideImageList);

          dt.product = this.form;
          // 速卖通抓取
          if (this.isAli && dt.product.id == undefined) {
            dt.product.sourceUrl = this.aliForm.url;
            dt.product.addMethod = 1;
            dt.product.offerId = this.offerId;
            dt.providerUrl = this.winportUrl;
            dt.provider = this.form.provider;
          }
          dt.skus = this.skus;
          // dt.sel = {attrIds: this.proRules};
          dt.clientRuleList = this.proRules.map((item)=>{
            const flag = this.mainTag === item.name
            return {
              dynamicTags: item.dynamicTags,
              imgs: flag ? item.dynamicTags.map((iitem2,index2)=>{
                if (this.mainTagImgs[index2]) {
                  return this.mainTagImgs[index2]
                }else{
                  return ''
                }
              }) : null,
              isMain: flag,
              name: item.name
            }
          })
          if (this.form.isPriceMulti) {
            if (this.mulPrice.length == 0) {
              this.msgError('启用多价格至少需要一条多价格明细记录')
              loading.close();
              return;
            }
          }
          var mul = [];
          this.mulPrice.forEach(m=>{
            m.merchants.forEach(n=>{
              var tmp = n.split('####')
              if (tmp.length==2) {
                mul.push({
                  discount: m.discount,
                  merchantId: tmp[0],
                  merchantName: tmp[1]
                })
              } else {
                var tt = this.updateMerchants[tmp[0]]
                mul.push({
                  discount: m.discount,
                  merchantId: tt.merchantId,
                  merchantName: tt.merchantName
                })
              }
            })
          });
          dt.mulPrice = mul;

          if (this.submitMsg != "") {
            this.msgError(this.submitMsg);
            return;
          }
          delete dt.product.slideImageList
          // this.getSelectTagArr()
          dt.tagIds = this.selectTags
          dt.product.containsBattery = this.containsBattery
          if (this.form.id != null) {
            updateProduct(dt).then((response) => {
              loading.close();
              this.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addProduct(dt).then((response) => {
              loading.close();
              this.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
          setTimeout(() => {
            loading.close();
          }, 3000);
        }else {
            // 获取报错验证信息
            const { message } = Object.values(object)[0][0]
            errorFieldFind(message)
          }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$confirm(
        '是否确认删除运费商品编号为"' + ids + '"的数据项?',
        "警告",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }
      )
        .then(function () {
          return delTpl(ids);
        })
        .then(() => {
          this.getList();
          this.msgSuccess("删除成功");
        });
    }
  },
};
</script>

<style lang='scss'>
.el-input-group__append{
  background-color: #fff;
}
.picShow{
  position: absolute;
    // left: 35%;
    // top: 157px;
    z-index: 100000;
    width: 280px;
    height: 300px;
    text-align:center;
    // background-color: #fff;

}
.picInner{
  background-color: #fff;
  padding: 10px 5px 14px 0;
  border: 1px solid #409eff;
  border-radius: 8px;
}
.up-arrow {
    position: absolute;
    top: -9px;
    left: 35px;
    width: 0;
    height: 0;
    margin-left: 100px;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-bottom: 10px solid #409eff;
}
.up-arrow1{
 top: -7px;
 border-bottom: 10px solid #fff; /* 箭头颜色 */
}

.main_tag_panel{
  margin: 0 0 40px 0;

}
.main_tag{
  position: relative;
  margin-bottom:70px;
}
.main_tag_img{
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  position: absolute;
  width: 60px;
  height: 60px;
  top: 30px;
  left: 50%;
  transform: translateX(-50%);
}
.main_tag_img .el-upload {
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  position: absolute;
  width: 60px;
  height: 60px;
  top: 0;
  left: 0;
}
.main_tag_img-icon{
  font-size: 24px;
  color: #8c939d;
  width: 60px;
  height: 60px;
  line-height: 60px;
  text-align: center;
  position: absolute;
  left: 0;
}
.main_tag_img-img{
  width: 60px;
  height: 60px;
  position: absolute;
  left: 0;
}
.tag_name{
  display: flex;
  justify-content: space-between;
  width: 180px;
}
.ship_value{
  display: flex;
  float: right;
  width: 250px;
  justify-content: space-between;
}
.ship_value .label{
  color: #666;
  line-height: 32px;
  font-weight: 700;
  margin: 0 10px 0 30px;
  white-space: nowrap;
}
.skus_sku{
  display: flex;
  white-space:nowrap;
  line-height: 36px;
}
.header_label{
  display: flex;
  flex-direction: column;
  align-items: center;
}
.url_content{
  display: flex;
  align-items: center;

}
.unit{
  text-align: center;
  white-space:nowrap
}
.el-tag + .el-tag {
  margin-left: 10px;
}
.button-new-tag {
  margin-left: 10px;
  height: 28px;
  line-height: 28px;
  padding-top: 0;
  padding-bottom: 0;
}
.input-new-tag-product {
  width: 90px;
  margin-left: 10px;
  vertical-align: baseline;
}
.custom_tag{
  cursor: pointer;
}
.changetooltip{
  padding: 6px;
  border-color:  #DCDFE6!important;
}
.el-tooltip__popper[x-placement^=bottom-end] .popper__arrow{
  border-bottom-color:  #DCDFE6!important;
  left: 190px!important;
}
.el-tooltip__popper[x-placement^=bottom-end] .popper__arrow:after{
  border-top-color: #DCDFE6!important;
}
</style>
