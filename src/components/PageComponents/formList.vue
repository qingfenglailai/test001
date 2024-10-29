<!--
  // 生成表单数组对应参数 （编辑formList的列表参数）
  [{
  max: 20, // 最大长度（校验）
  min: null, // 最小长度（校验）
  maxLength: 20, // 最大可输入
  span: 12, // 宽度（总长24，12为一半）
  name: 'name', // 字段名字（英文名字）
  label: '名称', // 中文名字
  default: '', // 默认值
  labelType: 1, // heni
  rules: 'string', // string：字符串类型（普通） ，int：数字类型，phone：手机号，cellPhone：座机，iden：身份证，email：邮箱
  required: true, // 是否可以为空
  editAble: false, // 是否不可编辑，默认false
  valueFormat: 'yyyy-MM-dd HH:mm:ss', // 日期返回格式，默认yyyy-MM-dd（labelType：7、10 生效）
  dateType: 'date', // 日期类型，可不设置默认date（labelType：7、10 生效）
  startTime: true, //是否是开始时间（labelType：7、10 生效）
  endTime: true, //是否是开始时间（labelType：10 生效）
  editorHeight: 富文本高度
  minEditorHeight //富文本高度最小
  maxEditorHeight //富文本高度最大
  editorFileSize: // 富文本附件大小
  editorFileType: // 富文本附件类型 url/base64
  timeObj:{
  maxTime:"2021-12-23", || '10:00:00'   //时间可选
  minTime:"2021-12-20", || '12:00:00',
}
 getData: {
    url: "",
    prams: {},
  } // input 检索联动
  rows: 2, // 文本框行数（labelType：5 生效）
  limit: 1, // 最大上传文件（labelType：6、9 生效）
  // 标签类型为选择类型（labelType：2、8）,需要
  selectObj: {
  key: 'userId', // 特殊键值对的key，默认enumCode
  lable: 'userName',// 特殊键值对的value，默认dictLabel
  type: 1, // 1 字典项、 2 url查询（labelType：8，type必须为2）
  code: '', // 宏名（1字典查询时候必填）
  url: '', // 请求地址（2url查询时候必传）
  data: {} // 其他参数
  list: [] // 选项可不传
  isCustom: Bool 是否开启select 的option 自定义选项 仅针对type 2
  leble_custom  自定义右侧显示内容
  isGetItemVal: 当类型为下拉勾选时候 是否获取当前下拉项所在对象
  getItemVal: 当类型为下拉勾选时候 获取当前下拉项所在对象
  },
  // 上传资源参数
  uploadData: {
      enumSign: 'DELIVER_PROJECT_FILEPATH_A',// 上传资源类型
      url: process.env.VUE_APP_BASE_FILE_URL // 固定写死（上传资源地址）
  },
  }],
-->
<template>
  <div class="form-content">
    <el-form
      ref="formEl"
      :model="formData"
      :rules="formDataRules"
      :label-width="labelWidth"
    >
      <el-row :gutter="10">
        <template v-for="(obj, index) in dataList">
          <!-- 插槽 -->
          <el-col
            v-if="obj.labelType == -1 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <slot :name="obj.slotName"></slot>
          </el-col>

          <!-- 普通输入 -->
          <el-col
            v-if="obj.labelType == 1 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <!-- :type="obj.rules == 'number'?'number':''" -->
              <!-- native   -->
              <el-input
                v-model="formData[obj.name]"
                :maxlength="obj.max"
                :disabled="isEdit || obj.editAble"
                :placeholder="`请输入${obj.label}`"
                @input="
                  inputChange({
                    e: $event,
                    data: formData,
                    key: obj.name,
                    rules: obj.rules,
                    getData: obj.getData,
                  })
                "
              />
            </el-form-item>
            <!-- @paste.native.capture.prevent -->
          </el-col>
          <!-- 单选 -->
          <el-col
            v-if="obj.labelType == 2 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-select
                v-model="formData[obj.name]"
                :disabled="isEdit || obj.editAble"
                filterable
                clearable
                :popper-append-to-body="obj.popper ? !obj.popper :  true"
                :placeholder="`请选择${obj.label}`"
                @change="selectChange($event, obj)"
              >
                <el-option
                  v-for="(item, index) in obj.selectObj.list"
                  :key="index"
                  :label="item.dictLabel"
                  :value="item.enumCode + ''"
                >
                  <span style="float: left" v-if="obj.selectObj.isCustom">{{ item.dictLabel }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px"
                        v-if="obj.selectObj.isCustom && obj.selectObj.leble_custom">
                    {{ famtSelOp(item, obj.selectObj.leble_custom) }}
                  </span>
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 开关 -->
          <el-col
            v-if="obj.labelType == 4 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-switch
                v-model="formData[obj.name]"
                :disabled="isEdit || obj.editAble"
                :active-value="1"
                :inactive-value="2"
              />
            </el-form-item>
          </el-col>
          <!-- 文本框 -->
          <el-col
            v-if="obj.labelType == 5 && !obj.hidden"
            :key="index"
            :span="obj.span || 24"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-input
                v-model="formData[obj.name]"
                :disabled="isEdit || obj.editAble"
                :rows="obj.rows || '3'"
                :maxlength="obj.maxLength || 1024"
                :placeholder="obj.placeHolder || `请输入${obj.label}`"
                type="textarea"
              />
              <!-- :placeholder="`请输入${obj.label}`" -->
            </el-form-item>
          </el-col>
          <!-- 数字输入 计数器 -->
          <el-col
              v-if="obj.labelType == 15 && !obj.hidden"
              :key="index"
              :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-input-number
                  class="width100"
                  v-model="formData[obj.name]"
                  :disabled="isEdit || obj.editAble"
                  :controls-position="obj.control_position || 'right'"
                  :precision="obj.control_precision || null"
                  :step="obj.control_step || 1"
                  :min="obj.control_min || 0"
                  :max="obj.control_max || Infinity"></el-input-number>
              <!-- :placeholder="`请输入${obj.label}`" -->
            </el-form-item>
          </el-col>
          <!-- 图片上传 -->
          <el-col
            v-if="obj.labelType == 6 && !obj.hidden"
            :key="index"
            :span="obj.span || 24"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <imgUpload
                :disabled="isEdit || obj.editAble"
                :is-show-tip="false"
                :limit="obj.limit || 1"
                :uploadData="obj.uploadData || {}"
                :value="formData[obj.name]"
                :value-obj="obj.name"
                :isDisabled="isEdit || obj.editAble"
                @input="handleAvatarSuccess"
              />
            </el-form-item>
          </el-col>
          <!-- 日期选择 -->
          <el-col
            v-if="obj.labelType == 7 && !obj.hidden"
            :key="index"
            :span="obj.span || 24"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-date-picker
                v-model="formData[obj.name]"
                :disabled="isEdit || obj.editAble"
                :value-format="obj.valueFormat || 'yyyy-MM-dd'"
                :type="obj.dateType || 'daterange'"
                :range-separator="obj.separator || '-'"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              />
            </el-form-item>
          </el-col>
          <!-- 省市区选择 -->
          <el-col
            v-if="obj.labelType == 8 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <!--默认开启懒加载 根据obj.closeLoadOption控制  -->
              <treeselect
                v-if="!obj.closeLoadOption"
                :ref="obj.name"
                v-model="formData[obj.name]"
                :disabled="isEdit || obj.editAble"
                :options="obj.selectObj.list"
                :load-options="loadOptions"
                :placeholder="obj.placeHolder || `请选择${obj.label}`"
                :style="{ height: obj.height || '36px' }"
                @select="selectChange($event, obj)"
              />
              <!--关闭懒加载-->
              <treeselect
                v-else
                :ref="obj.name"
                v-model="formData[obj.name]"
                :disabled="isEdit || obj.editAble"
                :options="obj.selectObj.list"
                :normalizer="obj.normalizer || normalizer"
                :placeholder="obj.placeHolder || `请选择${obj.label}`"
                :style="{ height: obj.height || '36px' }"
                @select="selectChange($event, obj)"
              />
            </el-form-item>
          </el-col>
          <!-- 附件上传 -->
          <el-col
            v-if="obj.labelType == 9 && !obj.hidden"
            :key="index"
            :span="obj.span || 24"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <newUpload
                :upload-data="obj.uploadData"
                :disabled="isEdit || obj.editAble"
                :is-show-tip="false"
                :limit="obj.limit || 1"
                :value="formData[obj.name]"
                :value-obj="obj.name"
                @input="handleFileSuccess"
              />
            </el-form-item>
          </el-col>
          <!-- 单日期 -->
          <el-col
            v-if="obj.labelType == 10 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-date-picker
                :popper-class="obj.class"
                v-model="formData[obj.name]"
                :type="obj.dateType || 'date'"
                :placeholder="`请输入${obj.label}`"
                :disabled="isEdit || obj.editAble"
                :value-format="obj.valueFormat || 'yyyy-MM-dd'"
                :picker-options="
                  (obj.startTime && startDatePicker()) ||
                  (obj.endTime && processDate()) ||
                  {}
                "
              />
            </el-form-item>
          </el-col>
          <!-- 单时间 -->
          <el-col
            v-if="obj.labelType == 11 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-time-picker
                v-model="formData[obj.name]"
                :placeholder="`请输入${obj.label}`"
                :disabled="isEdit || obj.editAble"
                :value-format="obj.valueFormat || 'HH-mm-ss'"
                :picker-options="{
                  selectableRange: `${obj.timeObj.minTime}-${obj.timeObj.maxTime}`,
                }"
              />
            </el-form-item>
          </el-col>
          <!-- 地图坐标 -->
          <el-col
            v-if="obj.labelType == 12 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-input
                v-model="formData[obj.name]"
                placeholder="请输入地理坐标"
                disabled
              >
                <el-button
                  slot="append"
                  class="form_btn"
                  size="small"
                  @click="
                    (getLocationFlag = true),
                      (thisKey = obj.name),
                      (mapLocaPoint = formData[obj.name]),
                      (thisClearOthers = obj.clearOthers)
                  "
                  >获取坐标</el-button
                >
              </el-input>
            </el-form-item>
          </el-col>
          <!-- 颜色选择 -->
          <el-col
            v-if="obj.labelType == 14 && !obj.hidden"
            :key="index"
            :span="obj.span || 8"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-color-picker
                v-model="formData[obj.name]"
                :disabled="isEdit || obj.editAble"
                :placeholder="`请选择${obj.label}`"
              ></el-color-picker>
            </el-form-item>
          </el-col>
          <!--单选按钮-->
          <el-col
              v-if="obj.labelType == 16 && !obj.hidden"
              :key="index"
              :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-radio-group v-model="formData[obj.name]"  :disabled="isEdit || obj.editAble">
                <el-radio :label="'1'">是</el-radio>
                <el-radio :label="'0'">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <!--富文本-->
          <el-col
            v-if="obj.labelType == 17 && !obj.hidden"
            :key="index"
            :span="obj.span || 24"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <Editor
                v-model="formData[obj.name]"
                :height="obj.editorHeight || 200"
                :minHeight="obj.minEditorHeight || null"
                :maxHeight="obj.maxEditorHeight || null"
                :readOnlys="isEdit || obj.editAble"
                :fileSize="obj.editorFileSize || 5"
                :type="obj.editorFileType || 'url'"
              />
            </el-form-item>
          </el-col>

          <!-- 选择地点 -->
          <!-- <el-col
            v-if="obj.labelType == 13 && !obj.hidden"
            :key="index"
            :span="obj.span || 12"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-input
                v-model="formData[obj.name]"
                placeholder="请输入地理名称"
                disabled
              >
                <el-button
                  slot="append"
                  class="form_btn"
                  size="small"
                  @click="
                    (getLocationNameFlag = true), (thisNameKey = obj.name)
                  "
                  >获取坐标</el-button
                >
              </el-input>
            </el-form-item>
          </el-col> -->
          <!-- // 上面
    //下面
    getPoint(obj.name) -->
        </template>
      </el-row>
    </el-form>
<!--    <getLocation-->
<!--      :getPositionFlag="getLocationFlag"-->
<!--      :mapLocaPoint="mapLocaPoint"-->
<!--      @close="closePosition"-->
<!--      @getLocation="getLocation"-->
<!--    />-->
    <!-- <get-location
      :getPositionFlag="getLocationNameFlag"
      @close="closePosition"
      @getLocation="getLocationName"
    /> -->
  </div>
</template>

<script>
import newUpload from "./newUpload.vue";
import imgUpload from "@/components/ImgUpload/index.vue";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import request from "@/utils/request";
import { rulesType } from "./rulesType";
import { rulesInputType } from "./rulesInputType";
// import getLocation from "./getLocation/index";
import Editor from '@/components/Editor/index'
export default {
  name: "FormSubmit",
  components: {
    Treeselect,
    newUpload,
    imgUpload,
    // getLocation,
    Editor
  },
  filters: {},
  props: {
    isEdit: {
      type: Boolean,
      default: false,
    },
    dataList: {
      type: Array,
      default: () => [],
    },
    defaultData: {
      type: Object,
      default: () => {},
    },
    labelWidth:{
      type: String,
      default: '120px'
    },
  },
  data() {
    return {
      // 声明表单值(可以默认值) formData_表名
      formData: {},
      formDataStore: {},
      // 所属区域
      areaOptions: [],
      // 校验参数
      formDataRules: {},
      getLocationFlag: false,
      // getLocationNameFlag: false,
      thisClearOthers: false,
      thisKey: "",
      thisNameKey: "",
      mapLocaPoint: '', // 表单返回点位信息
    };
  },
  watch: {
    formData: {
      handler(val) {
        this.$emit("change", val);

      },
      deep: true,
    },
  },
  created() {
    this.init();
  },
  methods: {
    //todo 获取位置赋值
    // getPoint(key){
    //   this.formData[key] =this.pointData  //zhi
    // },
    /** 返回地理坐标数据 **/
    getLocation(data) {
      this.formData[this.thisKey] =
        data.location.lng + "/" + data.location.lat; //zhi
      // 坐标 对应地址 映射到指定字段 data.name 文字详细地址
      this.dataList.forEach(e=>{
        if(e.name == this.thisKey){
          if(e.map_address_name){
            this.formData[e.map_address_name] = data.name;
          }
        }
      })

      //todo 选择坐标位置，详细地址自动清除
      if (this.thisClearOthers) {
        this.dataList.forEach((item) => {
          if (item.clearAble) {
            this.formData[item.name] = "";
          }
        });
      }
    },
    /** 返回地理位置数据 **/
    // getLocationName(data) {
    //   this.formData[this.thisNameKey] = data.name;
    // },

    closePosition() {
      this.getLocationFlag = false;
      // this.getLocationNameFlag = false;
    },

    // 改变数组
    changeData(arr) {
      arr = arr || [];
      arr.forEach((obj) => {
        if (obj.name) {
          obj.data = obj.data || {};
          let thisObj = this.formDataStore[obj.name];
          // 编辑值
          if (obj.hasOwnProperty("value")) {
            this.formData[obj.name] = obj.value;
          }
          for (let key in obj.data) {
            thisObj[key] = obj.data[key];
            // 其他特殊参数设置
          }
        }
      });
    },
    // 初始化数据
    init(newData) {
      const formData = {};
      const formDataRules = {};
      const defaulValObj = { ...(newData || this.defaultData) };
      this.dataList.forEach((obj) => {
        const key = obj.name;
        if (key) {
          formData[key] = obj.default || "";
          this.formDataStore[key] = obj;
          formDataRules[key] = this.filterRules({
            required: obj.required,
            rules: obj.rules,
            max: obj.max,
            min: obj.min,
          });
          if(obj.labelType == 8 && !obj.hidden) {
            formData[key] = obj.default || null;
          }
          if (obj.labelType == 2) {
            this.$nextTick(() => {
              this.getSelectData(obj);
            });
          }
          // todo 级联选择
          if (obj.labelType == 8 && obj.selectObj.type == 2) {
            formData[key] = obj.default || null;
            obj.selectObj.list = [];
            this.getTreeAll(obj, obj.selectObj.data || {});
            // / 默认显示文本
            const key_defaultVal = `${key}_val`;
            this.$nextTick(() => {
              this.$refs[
                obj.name
              ][0].$el.childNodes[1].childNodes[0].childNodes[0].childNodes[0].nodeValue = `${
                defaulValObj[key_defaultVal] || ""
              }`;
            });
          }
          // todo 时间
          if (obj.labelType == 10 && (obj.endTime || obj.startTime)) {
            if (obj.startTime) {
              this.startTime = key;
              this.startTimeObj = obj.timeObj;
            }
            if (obj.endTime) {
              this.endTime = key;
              this.endTimeObj = obj.timeObj;
            }
          }
        }
      });
      // 加上默认值
      this.formDataRules = formDataRules;
      this.formData = { ...formData, ...defaulValObj };
      this.$nextTick(() => {
        this.$refs.formEl && this.$refs.formEl.clearValidate();
      });
    },
    selectChange(val, obj, target) {
      if (obj.isPrevName) {
        // 重新加载列表
        this.getSelectData(this.formDataStore[obj.childrenName]);
        //todo 重置掉解决类型
        this.formData[obj.childrenName] = "";
      }
      //todo 选择特定值展示
      if (obj.prevHidden ) {
        if(obj.hiddenValue == val){
          this.dataList.forEach((item) => {
            if (item.name == obj.prevHidden) {
              item.hidden = false;
          }
        });
            }
            else{
              this.dataList.forEach((item) => {
            if (item.name == obj.prevHidden) {
              item.hidden = true;
          }
        });
            }
      }
      // 如果当前勾选配置selectObj 下包含 isGetItemVal 表示需要获取完整的当前val 所在对象值 保存在 getItemVal 中 (  当前适用于 词典查询 )
      if(obj.selectObj.isGetItemVal && [1,3].includes(obj.selectObj.type)){
        obj.selectObj.list.forEach(item=>{
          if(item.enumCode == val){
            obj.selectObj.getItemVal = item;
          }
        })
      }

    },
    getSelectData(obj) {
      obj = obj || {};
      // 当是字典查询时
      if (obj.labelType == 2 && obj.selectObj.type == 1) {
        obj.selectObj.list = [];
        this.getEnumTree(obj.selectObj.code).then((response) => {
          obj.selectObj.list = response.data;
        });
      }
      // 当是接口查询时
      if (obj.labelType == 2 && obj.selectObj.type == 2) {
        obj.selectObj.list = [];
        // 如果是子列表（需要获取父级唯一标识）
        // this.formData[obj.prevName]
        this.$nextTick(() => {
          if (this.formData[obj.prevName]) {
            obj.selectObj.data[obj.prevKey || "enumCode"] =
              this.formData[obj.prevName];
          }

          request({
            url: obj.selectObj.url,
            method: "get",
            params: obj.selectObj.data || {},
          }).then((response) => {
            let data = response.data || [];
            (data.dtoList || response.rows || data  || []).forEach((item) => {
              obj.selectObj.lable &&
                (item.dictLabel = item[obj.selectObj.lable]);
              obj.selectObj.key && (item.enumCode = item[obj.selectObj.key]);
            });

            obj.selectObj.list = data.dtoList || response.rows || data;
          });
        });
      }
      // 当是字典联动时
      if (obj.labelType == 2 && obj.selectObj.type == 3) {
        obj.selectObj.list = [];
        // 如果是子列表（需要获取父级唯一标识）
        // this.formData[obj.prevName]
        this.$nextTick(() => {
          if (this.formData[obj.prevName]) {
            obj.selectObj.data[obj.prevKey || "enumCode"] =
              this.formData[obj.prevName];
          }

          request({
            url: obj.selectObj.url,
            method: "get",
            params: {
              dictType: obj.selectObj.code,
              enumRoot:  this.formData[obj.prevName],
              pageNo: 1,
              pageSize: 999
            },
          }).then((response) => {
            let data = response.data || [];
            (data.dtoList || response.rows || data  || []).forEach((item) => {
              obj.selectObj.lable &&
              (item.dictLabel = item[obj.selectObj.lable]);
              obj.selectObj.key && (item.enumCode = item[obj.selectObj.key]);
            });

            obj.selectObj.list = data.dtoList || response.rows || data;
          });
        });
      }
      // 当是自定义下拉list
      if (obj.labelType == 2 && obj.selectObj.type == 4) {

      }
    },
    // 匹配规则
    filterRules(obj = { required, rules, max, min }) {
      const rules = [...((obj.rules && rulesType[obj.rules]) || [])] || [];
      obj.required &&
        rules.push({ required: true, message: "不能为空", trigger: ["blur"] });
      obj.max &&
        rules.push({
          max: obj.max,
          message: `最大输入不能超过${obj.max}位`,
          trigger: ["blur"],
        });
      obj.min &&
        rules.push({
          min: obj.min,
          message: `最小输入不能低于${obj.min}位`,
          trigger: ["blur"],
        });
      return rules;
    },
    // 校验拿取数据
    getData() {
      const data = {
        isPass: false,
        formData: this.formData,
      };
      this.$refs.formEl.validate((valid) => {
        if (valid) {
          data.isPass = valid;
          return false;
        }
      });
      return data;
    },
    // 表单重置
    resetFormList(){
      this.$refs.formEl.resetFields()
    },

    validateField(val) {
      val && this.$refs.formEl.validateField([val]);
    },
    // 图片上传数据
    handleAvatarSuccess(res, val) {
      if (val) {
        this.formData[val] = res;
        this.validateField(val);
      }
    },
    // 文件上传数据
    handleFileSuccess(res, val) {
      if (val) {
        this.formData[val] = res;
        this.validateField(val);
      }
    },
    /** 获取所属区域 **/
    getTreeAll(treeObj, data) {
      // todo 地区
      this.$nextTick(() => {
        const str =
          this.$refs[treeObj.name][0].$el.childNodes[1].childNodes[0]
            .childNodes[0].childNodes;
        str[0].nodeValue = `${this.defaultData.projectAreaName}` || null;
      });
      const params = {
        ...(treeObj.selectObj.rootData || { nodeRoot: 1, hasChild: true }),
        ...(data || {}),
      };
      request({
        url: treeObj.selectObj.url,
        method: "get",
        params: params,
      })
        .then((response) => {
          if (treeObj.closeLoadOption) {
            treeObj.selectObj.list = response.data;
            return;
          }
          response.data.forEach((e) => {
            const obj = {};
            obj.id = e[treeObj.selectObj.key] || e.nodeId;
            obj.label = e[treeObj.selectObj.label] || e.nodeName;
            obj.treeSelectUrl = treeObj.selectObj.url;
            obj.paramsData = { ...(data || {}) };
            obj.children = null;
            obj.parentinfo = e;
            obj.newLabel = treeObj.selectObj.label;
            obj.newKey = treeObj.selectObj.key;
            if (!e.hasChild) {
              delete obj.children;
            }
            treeObj.selectObj.list.push(obj);
          });
        })
        .catch((res) => {
          console.log(res);
        });
    },
    normalizer(node) {
      //去掉children=[]的children属性
      if (node.childList && !node.childList.length) {
        delete node.childList;
      }
      return {
        id: node.nodeId,
        //将name转换成必填的label键
        label: node.nodeName,
        children: node.childList,
      };
    },
    loadOptions({ action, parentNode, callback, instanceId }) {
      let rootData = {};
      if (parentNode.newKey) {
        rootData = {
          nodeName: parentNode.id,
        };
      } else {
        rootData = {
          nodeRoot: parentNode.id,
        };
      }
      const params = {
        ...rootData,
        hasChild: true,
        ...(parentNode.paramsData || {}),
      };
      request({
        url: parentNode.treeSelectUrl,
        method: "get",
        params: params,
      }).then((response) => {
        const arr = [];
        if (response.data.length > 0) {
          response.data.forEach((e) => {
            const obj = {};
            obj.id = e[parentNode.newKey] || e.nodeId;
            obj.label = e[parentNode.newLabel] || e.nodeName;
            obj.treeSelectUrl = parentNode.treeSelectUrl;
            obj.children = null;
            obj.parentinfo = e;

            obj.newLabel = parentNode.newLabel;
            obj.newKey = parentNode.newKey;
            if (e.hasChild != 1) {
              delete obj.children;
            }
            arr.push(obj);
          });
          parentNode.children = arr;
        }
        callback();
      });
    },
    // 开始时间
    startDatePicker() {
      const self = this;
      return {
        disabledDate(time) {
          let isShow = false;
          // 开始时间、结束时间判断
          if (self.endTime && self.formData[self.endTime]) {
            // todo 如果结束时间不为空，则小于开始时间
            new Date(self.formData[self.endTime]).getTime() <= time.getTime() &&
              (isShow = true);
          }
          // self.startTimeObj 参数（大于的时间、小于的时间） minTime,maxTime
          // todo 小于范围开始时间禁选
          if (self.startTimeObj && self.startTimeObj.minTime) {
            time.getTime() <=
              new Date(self.startTimeObj.minTime).getTime() -
                1000 * 60 * 60 * 24 && (isShow = true);
          }
          if (self.startTimeObj && self.startTimeObj.maxTime) {
            // todo 大于范围最大时间禁选
            time.getTime() >= new Date(self.startTimeObj.maxTime).getTime() &&
              (isShow = true);
          }
          return isShow;
        },
      };
    },
    // 结束时间
    processDate() {
      const self = this;
      return {
        disabledDate(time) {
          let isShow = false;

          // 开始时间、结束时间判断
          if (self.startTime && self.formData[self.startTime]) {
            // 如果开始时间不为空，则结束时间大于开始时间
            new Date(self.formData[self.startTime]).getTime() >=
              time.getTime() + 1000 * 60 * 60 * 24 && (isShow = true);
          }

          if (self.endTimeObj && self.endTimeObj.minTime) {
            time.getTime() <= new Date(self.endTimeObj.minTime).getTime() &&
              (isShow = true);
          }
          if (self.endTimeObj && self.endTimeObj.maxTime) {
            // todo 大于范围最大时间禁选
            time.getTime() >= new Date(self.endTimeObj.maxTime).getTime() &&
              (isShow = true);
          }
          return isShow;
        },
      };
    },
    // 输入框改变
    inputChange(obj) {
      // e: $event,
      // data: formData,
      // key: obj.name,
      // rules: obj.rules,

      // let val = obj.e.target.value;
      let val = obj.e;
      if (obj.rules) {
        (rulesInputType[obj.rules] || []).forEach((reg) => {
          val = val.replace(reg, "");
        });
        obj.data[obj.key] = val;
      }
      if (obj.getData) {
        // 如果是子列表（需要获取父级唯一标识）
        this.$nextTick(() => {
          let params = {
            [obj.key]: this.formData[obj.key],
            ...obj.getData.prams
          };
          request({
            url: obj.getData.url,
            method: "get",
            params: params,
          }).then((response) => {
            this.$emit('inputChange', response);
            const newDataList = this.arrRemoveJson(
              this.dataList,
              "name",
              obj.key
            );
            newDataList.forEach((item) => {
              if (response.data && response.data[item.name]) {
                this.formData[item.name] =
                  response.data[item.name] + "" || null;
                // this.formData.sourceId_val=11
              } else {
                this.formData[item.name] = "";
              }
            });

          });
        });
      }
    },
    // 自定义select option 数据映射
    famtSelOp(obj,val){
      return eval('obj.' + val);
    }
  },
};
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
.form-content {
  .el-select,
  .el-cascader {
    width: 100%;
  }
  .el-date-editor.el-input,
  .el-date-editor.el-input__inner {
    width: 100%;
  }
}
</style>

<style lang="scss">
 .el-picker-panel.no-atTheMoment {
    .el-button--text.el-picker-panel__link-btn {
        display: none;
    }
}
</style>
