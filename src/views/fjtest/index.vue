<template>
  <div>
    <titleSearch :dataList="filterList" @search="handleSearch">
      <div slot="timeSelect">
        这是一个插槽
      </div>
    </titleSearch>

    <div class="width100">
      <p><strong>props 参数</strong><br />
        <em>resetButton</em>: 是否展示重置按钮<br />
        <em>searchButton</em>: 是否展示查询按钮<br />
        <em>dataList</em>： 表单项list<br />
        <em>labelWidth</em>： 表单label宽度</p>
      <p><mark>dateType类型对应组件  <br /></mark><br />
        <mark>-1 插槽； 1 input输入； 2 select下拉 3 单日期  4单时间  5 日期选择  6 省市区选择  7 特殊下拉</mark> <br /></p>
      <pre><code class="lang-language">
      max: 20, // 最大长度（校验）
      min: null, // 最小长度（校验）
      maxLength: 20, // 最大可输入
      span: 12, // 宽度（总长24，12为一半）
      name: 'name', // 字段名字（英文名字）
      label: '名称', // 中文名字
      default: '', // 默认值
      labelType: 1, // 组件类型
      labelType2: 1, // 组件类型 （当labelType = 7 特殊组件时，label为下拉样式时使用）

      /*当labelType = 7 label 为下拉选项时 对下拉项的配置 */
      labelObj： {
          orderNoType： 当前下拉选项
          list 下拉选项data
      }
      editAble: false, // 是否不可编辑，默认false
      valueFormat: 'yyyy-MM-dd HH:mm:ss', // 日期返回格式，默认yyyy-MM-dd
      dateType: 'date', 日期组件类型（是否为日期+时间全格式）
      timeObj:{ // 时间区间
         maxTime:&quot;2021-12-23&quot;, || '10:00:00'   //时间可选
         minTime:&quot;2021-12-20&quot;, || '12:00:00',
      }

</code></pre>
      <pre><code>  // 标签类型为选择类型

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
  }, </code></pre>

    </div>
  </div>
</template>

<script>
import titleSearch
  from "@/components/PageComponents/titleSearch.vue";
export default {
  name: "index",
  components:{titleSearch},
  data(){
    return {
      filterList: [
        {
          name: "eventName",
          default: '',
          label: "1普通输入",
          labelType: 1,
        },
        {
          name: "eventList",
          default: '',
          label: "2普通下拉",
          labelType: 2,
          selectObj: {
            type: 4, // 1 字典项、 2 url查询, 3 字典联动 4 自定义
            code: "", // 宏名
            data: {}, // 接口参数（如类型）
            list: [
              {
                enumCode: '1',
                dictLabel: '双皮奶'
              },
              {
                enumCode: '2',
                dictLabel: '双皮奶22'
              }
            ],
          },
        },
        {
          name: "eventDate",
          default: '',
          label: "3日期",
          labelType: 3,
        },
        {
          name: "eventTime",
          default: '',
          label: "4单时间",
          labelType: 4,
        },
        {
          name: "eventTime222",
          default: '',
          impKey1: 'starTime',
          impKey2: 'endTime',
          label: "5日期区间",
          labelType: 5,
        },
        {
          name: "eventInfo",
          default: '',
          label: "6省市区联动",
          labelType: 6,
          selectObj: {
            type: 4, // 1 字典项、 2 url查询, 3 字典联动 4 自定义
            code: "", // 宏名
            data: {}, // 接口参数（如类型）
            list: [
              {
                nodeId: 1,
                nodeName: '一级',
                childList: [
                  {
                    nodeId: 2,
                    nodeName: '1-1级',
                    childList: [
                      {
                        nodeId: 3,
                        nodeName: '1-1-1级',
                      }
                    ]
                  }
                ]
              }
            ],
          },
        },
        {
          slotName: "timeSelect", // 插槽字段名字
          labelType: -1,
        },
        {
          name: "orderNoType",
          default: '',
          label: "7特殊类型",
          labelType: 7,
          name2: 'inputvalue',
          impKey1: 'starTime',
          impKey2: 'endTime',
          labelType2: 3,
          labelObj:{
            orderNoType: 1, //当前drop默认项
            list: [
              {
                label: '订单',
                value: '1'
              },
              {
                label: '单号',
                value: '2'
              }
            ]
          }, // 下拉类型
          selectObj: {
            type: 4, // 1 字典项、 2 url查询, 3 字典联动 4 自定义
            code: "", // 宏名
            data: {}, // 接口参数（如类型）
            list: []
          },
        },
      ]
    }
  },
  mounted() {
  },
  methods:{
    handleSearch(info){
      console.log(info, 'pppp');
    },
  }
};
</script>

<style scoped lang="scss">

</style>
