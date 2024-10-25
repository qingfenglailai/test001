<!--
resetButton: 是否展示重置按钮
searchButton: 是否展示查询按钮

dateType类型对应组件
-1 插槽； 1 input输入； 2 select下拉 3 单日期  4单时间  5 日期选择  6 省市区选择  7 特殊下拉

  max: 20, // 最大长度（校验）
  min: null, // 最小长度（校验）
  maxLength: 20, // 最大可输入
  span: 12, // 宽度（总长24，12为一半）
  name: 'name', // 字段名字（英文名字）
  label: '名称', // 中文名字
  default: '', // 默认值
  labelType: 1, // 组件类型
  labelType2: 1, // 组件类型 （当labelType = 7 特殊组件时，label为下拉样式时使用）
  labelObj： { 当labelType = 7 label 为下拉选项时 对下拉项的配置
    orderNoType： 当前下拉选项
    list 下拉选项data
  }
  editAble: false, // 是否不可编辑，默认false
  valueFormat: 'yyyy-MM-dd HH:mm:ss', // 日期返回格式，默认yyyy-MM-dd
  dateType: 'date', 日期组件类型（是否为日期+时间全格式）
  timeObj:{ // 时间区间
    maxTime:"2021-12-23", || '10:00:00'   //时间可选
    minTime:"2021-12-20", || '12:00:00',
}

  // 标签类型为选择类型
  selectObj: {
    key: 'userId', // 特殊键值对的key，默认enumCode
    lable: 'userName',// 特殊键值对的value，默认dictLabel
    type: 1, // 1 字典项、 2 url查询  3 字典联动（待确定） 4 自定义
    code: '', // 宏名（1字典查询时候必填）
    url: '', // 请求地址（2url查询时候必传）
    data: {} // 其他参数
    list: [] // 选项可不传
    isCustom: Bool 是否开启select 的option 自定义选项 仅针对type 2
    leble_custom  自定义右侧显示内容
    isGetItemVal: 当类型为下拉勾选时候 是否获取当前下拉项所在对象
    getItemVal: 当类型为下拉勾选时候 获取当前下拉项所在对象
  },

-->
<template>
  <div class="search-content-page">
    <el-form
      ref="formEl"
      :model="formData"
      :label-width="labelWidth"
    >
      <el-row :gutter="10">
        <template v-for="(obj, index) in dataList">
          <!-- 插槽 -->
          <el-col
            v-if="obj.labelType === -1 && !obj.hidden"
            :key="index"
            :span="obj.span || defaultSpan"
          >
            <slot :name="obj.slotName"></slot>
          </el-col>

          <!-- 1普通输入 -->
          <el-col
            v-if="obj.labelType === 1 && !obj.hidden"
            :key="index"
            :span="obj.span || defaultSpan"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <!-- :type="obj.rules == 'number'?'number':''" -->
              <!-- native   -->
              <el-input
                v-model="formData[obj.name]"
                :maxlength="obj.max"
                :size="defaultSize"
                :disabled="obj.editAble"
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
          <!-- 2select勾选 -->
          <el-col
            v-if="obj.labelType === 2 && !obj.hidden"
            :key="index"
            :span="obj.span || defaultSpan"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-select
                v-model="formData[obj.name]"
                :disabled="obj.editAble"
                filterable class="width100"
                clearable  :size="defaultSize"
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
          <!-- 3单日期 -->
          <el-col
            v-if="obj.labelType === 3 && !obj.hidden"
            :key="index"
            :span="obj.span || defaultSpan"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-date-picker class="width100"
                :popper-class="obj.class"
                v-model="formData[obj.name]"
                :type="obj.dateType || 'date'"
                :size="defaultSize"
                :placeholder="`请输入${obj.label}`"
                :disabled="obj.editAble"
                :value-format="obj.valueFormat || 'yyyy-MM-dd'"
                :picker-options="
                  (obj.startTime && startDatePicker()) ||
                  (obj.endTime && processDate()) ||
                  {}
                "
              />
            </el-form-item>
          </el-col>
          <!-- 4单时间 -->
          <el-col
            v-if="obj.labelType === 4 && !obj.hidden"
            :key="index"
            :span="obj.span || defaultSpan"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-time-picker
                v-model="formData[obj.name]"
                :placeholder="`请输入${obj.label}`"
                :disabled="obj.editAble"
                class="width100"
                :size="defaultSize"
                :value-format="obj.valueFormat || 'HH-mm-ss'"
                :picker-options="{
                  selectableRange: `${obj.timeObj && obj.timeObj.minTime?obj.timeObj.minTime:'00:00:00'}-${obj.timeObj && obj.timeObj.maxTime?obj.timeObj.maxTime: '23:59:59'}`,

                }"
              />
            </el-form-item>
          </el-col>
          <!-- 5日期选择 -->
          <el-col
            v-if="obj.labelType === 5 && !obj.hidden"
            :key="index"
            :span="obj.span || defaultSpan"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <el-date-picker
                v-model="formData[obj.name]"
                :disabled="obj.editAble"
                :size="defaultSize"
                class="width100"
                :value-format="obj.valueFormat || 'yyyy-MM-dd'"
                :type="obj.dateType || 'daterange'"
                :range-separator="obj.separator || '-'"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                @change="handleTimeRangeChange($event, obj)"
              />
            </el-form-item>
          </el-col>
          <!-- 6省市区选择 -->
          <el-col
            v-if="obj.labelType === 6 && !obj.hidden"
            :key="index"
            :span="obj.span || defaultSpan"
          >
            <el-form-item :label="obj.label" :prop="obj.name">
              <!--默认关闭懒加载 根据obj.closeLoadOption控制  -->
              <treeselect
                v-if="!obj.selectObj.isLoadOption"
                :ref="obj.name"
                v-model="formData[obj.name]"
                :disabled="obj.editAble"
                :size="defaultSize"
                :options="obj.selectObj.list"
                :normalizer="obj.normalizer || normalizer"
                :placeholder="obj.placeHolder || `请选择${obj.label}`"
                :style="{ height: obj.height || '36px' }"
                @select="selectChange($event, obj)"
              />
              <!--开启懒加载-->
              <treeselect
                v-else
                :ref="obj.name"
                v-model="formData[obj.name]"
                :disabled="obj.editAble"
                :options="obj.selectObj.list"
                :size="defaultSize"
                :load-options="loadOptions"
                :placeholder="obj.placeHolder || `请选择${obj.label}`"
                :style="{ height: obj.height || '36px' }"
                @select="selectChange($event, obj)"
              />

            </el-form-item>
          </el-col>

          <!-- 7特色项 label下拉，内容输入或下拉 -->
          <el-col v-if="obj.labelType === 7 && !obj.hidden" :key="index" :span="obj.span || defaultSpan">
            <el-form-item   :prop="obj.name2" >
              <template #label>
                <el-dropdown @command="(cmd,...args) => handleCommand(cmd,obj )">
                  <span class="el-dropdown-link">
                   {{ obj.label }}<i class="el-icon-arrow-down el-icon--right"></i>
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item, index) in obj.labelObj.list"
                      :key="index"
                      :command="item">
                      {{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>

              <!--普通输入-->
              <el-input
                v-if="obj.labelType2 === 1"
                v-model="formData[obj.name2]"
                :maxlength="obj.max"
                :size="defaultSize"
                :disabled="obj.editAble"
                :placeholder="`请输入${obj.label}`"
              />

              <!-- 下拉-->
              <el-select
                v-if="obj.labelType2 === 2"
                v-model="formData[obj.name2]"
                :disabled="obj.editAble"
                filterable class="width100"
                clearable  :size="defaultSize"
                :popper-append-to-body="obj.popper ? !obj.popper :  true"
                :placeholder="`请选择${obj.label}`"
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

              <!--日期区间-->
              <el-date-picker
                v-if="obj.labelType2 === 3"
                v-model="formData[obj.name2]"
                :disabled="obj.editAble"
                :size="defaultSize"
                class="width100"
                :value-format="obj.valueFormat || 'yyyy-MM-dd'"
                :type="obj.dateType || 'daterange'"
                :range-separator="obj.separator || '-'"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                @change="handleTimeRangeChange($event, obj)"
              />
            </el-form-item>
          </el-col>

        </template>
        <el-col
          v-if="isButtonShow" :span="defaultSpan"
        >
          <el-form-item>
            <el-button type="primary" icon="el-icon-search" @click="submitForm('ruleForm')" :size="defaultSize">确认</el-button>
            <el-button icon="el-icon-refresh" @click="resetForm('ruleForm')" :size="defaultSize">重置</el-button>
          </el-form-item>
        </el-col>
      </el-row>

    </el-form>
  </div>
</template>

<script>
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import request from "@/utils/request";

export default {
  name: "TitleSearch",
  components: {
    Treeselect
  },
  filters: {},
  props: {
    dataList: {
      type: Array,
      default: () => [],
    },
    isShow: {
      type: Boolean,
      default: false
    },
    labelWidth: {
      type: String,
      default: '120px'
    },
    // 是否展示按钮
    isButtonShow: {
      type: Boolean,
      default: true
    },
    // 是否展示搜索按钮
    searchButton: {
      type: Boolean,
      default: true
    },
    // 是否展示清空按钮
    resetButton: {
      type: Boolean,
      default: true
    },
    // 是否需要默认内置的重置事件 如果不开启 则返回重置事件
    isResetFlg:{
      type: Boolean,
      default: true
    }

  },
  data() {
    return {
      defaultSpan: 8, // 默认表单item分割数列
      defaultSize: 'small', // 默认表单item分割数列
      formData: {}, // 表单配置数组循环生成表单-返回组件参数
      formDataStore:{}, // 表单配置需要
      thisKey: "",
      thisNameKey: "",
    };
  },
  created() {
    this.init();
  },
  methods: {
    // 初始化数据
    init(newData) {
      const formData = {};
      const formDataRules = {};
      const defaulValObj = { ...(newData || this.defaultData) };
      this.dataList.forEach((obj) => {
        const key = obj.name;
        if (key) {
          // treeSelect 默认为null
          if(obj.labelType == 6 && !obj.hidden) {
            formData[key] = obj.default || null;
          }else {
            formData[key] = obj.default || "";
          }
          this.formDataStore[key] = obj;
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
    // 表单确认/ 重置
    submitForm(){
      const data = this.formData;
      this.$emit("search", data);
    },
    resetForm(){
      this.$refs['formEl'].resetFields();
      this.init();
    },

    // 下拉change事件
    selectChange(val, obj) {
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
    // 获取下拉list数据
    getSelectData(obj) {
      obj = obj || {};
      // 当是字典查询时
      if (obj.labelType == 2 && obj.selectObj.type == 1) {
        obj.selectObj.list = [];
        this.getDicts(obj.selectObj.code).then((response) => {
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
    },
    // 联动懒加载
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
    // 时间区间change事件
    handleTimeRangeChange(timeInfo, formItem){
      this.formData[formItem.impKey1] = timeInfo[0];
      this.formData[formItem.impKey2] = timeInfo[1];
    },
    // 下拉label
    handleCommand(item, obj){
      obj.label = item.label;
      this.formData[obj.name] = item.value;
    },

  },
};
</script>

<style scoped lang="scss">
.search-content-page {
  padding-bottom: 15px;

  .min-w-100 {
    min-width: 80px;
  }

  .el-form-item {
    margin-bottom: 15px;
  }

  .w-time {
    display: flex;
    width: 400px;
    align-items: center;

    .time-pack {
      flex: 1;
    }

    .middle-pack {
      text-align: center;
      width: 18px;
      line-height: 28px;
    }
  }

  .w-range {
    display: flex;
    width: 300px;
    align-items: center;

    .time-pack {
      flex: 1;
    }

    .middle-pack {
      text-align: center;
      width: 18px;
      line-height: 28px;
    }
  }

  .title-search {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;

    .right-search-pack {
      display: flex;

      .search-filter {
        padding-right: 20px;

        // width: 200px;
        .el-select,
        .el-input {
          width: 100%;
        }

        &.w-150 {
          width: 150px;
        }

        &.w-200 {
          width: 200px;
        }
      }
    }
  }
 .left-button-pack {
  margin-left: 15px;
 }
  .detail-title-search {
    // margin-top: 5px;
    padding-top: 10px;
    padding-bottom: 1px;
    // background-color: #eef3ff;
    // border: 1px solid #c5d9ff;
  }
}
.none-button {
  background-color: transparent !important;
  border-radius: 2px 2px 2px 2px;
  border: 1px solid #176EA7;
  color: #176EA7;
  &:hover {
     background-color: transparent;
  }
}
.reset-button {
  cursor: pointer;
  font-size: 20px;
  color: #149AFF;
  margin-left: 25px;
}
</style>
