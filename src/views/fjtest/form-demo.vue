<!--表单组件demo-->
<script>
import formList from '@/components/PageComponents/formList.vue'
export default {
  name: "form-demo",
  components:{
    formList
  },
  data(){
    return {
      formDataList: [
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventName", // 字段名字
          label: "事件名称", // 中文名字
          default: "", // 默认值
          labelType: 1, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventLevel", // 字段名字
          label: "select选择", // 中文名字
          default: "", // 默认值
          labelType: 2, // 标签类型
          rules: null,
          // editAble:true,
          required: "true",
          selectObj: {
            type: 4, // 1 字典项、 2 url查询 3字典联动 4自定义
            code: "", // 宏名
            data: {}, // 接口参数（如类型）
            list: [
              {dictLabel: '张三', enumCode: 1},
              {dictLabel: '李四', enumCode: 2},
              {dictLabel: '赵武', enumCode: 3},
            ],
          },
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventTime", // 字段名字
          label: "单时间", // 中文名字
          dateType: 'datetime',
          valueFormat: 'yyyy-MM-dd HH:mm:ss',
          default: "", // 默认值
          labelType: 10, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventSwitch", // 字段名字
          label: "开关", // 中文名字
          default: "", // 默认值
          labelType: 4, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventTextarea", // 字段名字
          label: "文本框", // 中文名字
          default: "", // 默认值
          labelType: 5, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventImg", // 字段名字
          label: "图片上传", // 中文名字
          default: "", // 默认值
          labelType: 6, // 标签类型
          rules: null,
          required: "true"
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "daterange", // 字段名字
          label: "日期选择", // 中文名字
          default: "", // 默认值
          labelType: 7, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "carseOption", // 字段名字
          label: "省市区选择", // 中文名字
          default: "", // 默认值
          labelType: 8, // 标签类型
          rules: null,
          required: "true",
          selectObj: {
            type: 4, // 1 字典项、 2 url查询
            code: "", // 宏名
            data:{nodeTeam: 1, nodeStep: 1},
            url: '', // 请求地址
            list: [
              {
                id: 1,
                label : '一级',
                children: [
                  {
                    id: 2,
                    label : '1-1级',
                    children: [
                      {
                        id: 3,
                        label : '1-1-1级',
                      }
                    ]
                  }
                ]
              }
            ],
          },
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "newUpload", // 字段名字
          label: "附件上传", // 中文名字
          default: "", // 默认值
          labelType: 9, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "oneDate", // 字段名字
          label: "单日期", // 中文名字
          default: "", // 默认值
          labelType: 10, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "oneTime", // 字段名字
          label: "单时间", // 中文名字
          default: "", // 默认值
          labelType: 11, // 标签类型
          rules: null,
          required: "true",
          timeObj:{
            maxTime: '10:00:00',
            minTime: '12:00:00',
          }
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "color", // 字段名字
          label: "颜色选择", // 中文名字
          default: "", // 默认值
          labelType: 14, // 标签类型
          rules: null,
          required: false,
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventInputNum", // 字段名字
          label: "计数器", // 中文名字
          default: "", // 默认值
          labelType: 15, // 标签类型
          rules: null,
          required: "true",
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "eventradio", // 字段名字
          label: "单选按钮", // 中文名字
          default: "", // 默认值
          labelType: 16, // 标签类型
          rules: null,
          required: false,
        },
        {
          max: null, // 最大长度
          min: null, // 最小长度
          name: "messageContent", // 字段名字
          label: "信息内容", // 中文名字
          default: "", // 默认值
          labelType: 17, // 标签类型
          rules: null,
          required: "true",
          editorHeight: 200
        },
        {
          labelType: -1,
          slotName: 'form2',
          span: 24,
        },
        {
          labelType: -1,
          slotName: 'footer',
          span: 24,
        }
      ]
    }
  },
  mounted() {
  },
  methods:{
    submitForm(){
     let result123 =  this.$refs.formBottn.getData();
      console.log(result123);
    },
    resetButton(){
      this.$refs.formBottn.resetFormList();
    },
  }
};
</script>

<template>
<div class="width100">
  <el-row :gutter="12">
    <el-col :span="12">
      <h3>参数</h3>

      <p><strong><em>isEdit</em> : 是否可编辑</strong><br />
        <strong><em>dataList</em> : 表单生成数据<br />
          <em>defaultData</em> : 数据默认值<br />
          <em>labelWidth</em> : 表单宽度</strong></p>
      <h2><a id="options_5"></a>options</h2>
      <pre><div class="hljs"><code class="lang-js">  <span class="hljs-attr">max</span>: <span class="hljs-number">20</span>, <span class="hljs-comment">// 最大长度（校验）</span>
  <span class="hljs-attr">min</span>: <span class="hljs-literal">null</span>, <span class="hljs-comment">// 最小长度（校验）</span>
  <span class="hljs-attr">maxLength</span>: <span class="hljs-number">20</span>, <span class="hljs-comment">// 最大可输入</span>
  <span class="hljs-attr">span</span>: <span class="hljs-number">12</span>, <span class="hljs-comment">// 宽度（总长24，12为一半）</span>
  <span class="hljs-attr">name</span>: <span class="hljs-string">&#x27;name&#x27;</span>, <span class="hljs-comment">// 字段名字（英文名字）</span>
  <span class="hljs-attr">label</span>: <span class="hljs-string">&#x27;名称&#x27;</span>, <span class="hljs-comment">// 中文名字</span>
  <span class="hljs-attr">default</span>: <span class="hljs-string">&#x27;&#x27;</span>, <span class="hljs-comment">// 默认值</span>
  <span class="hljs-attr">labelType</span>: <span class="hljs-number">1</span>, <span class="hljs-comment">// 表单组件类型</span>
  ==++
        <span class="hljs-number">1</span>: input  <span class="hljs-number">2</span>: select  <span class="hljs-number">10</span>: 日期时间  <span class="hljs-number">4</span>:开关  <span class="hljs-number">5</span>: 文本框  <span class="hljs-number">6</span>:图片上传
        <span class="hljs-number">7</span>:日期选择  <span class="hljs-number">8</span>:省市区联动  <span class="hljs-number">9</span>:附件上传  <span class="hljs-number">10</span>:单日期  <span class="hljs-number">11</span>: 单时间
        <span class="hljs-number">14</span>: 颜色选择  <span class="hljs-number">15</span>:计数器 <span class="hljs-number">16</span>: 单选按钮  <span class="hljs-number">17</span>:富文本
   ++==

  <span class="hljs-attr">rules</span>: <span class="hljs-string">&#x27;string&#x27;</span>, <span class="hljs-comment">// string：字符串类型（普通） ，int：数字类型，phone：手机号，cellPhone：座机，iden：身份证，email：邮箱</span>
  <span class="hljs-attr">required</span>: <span class="hljs-literal">true</span>, <span class="hljs-comment">// 是否可以为空</span>
  <span class="hljs-attr">editAble</span>: <span class="hljs-literal">false</span>, <span class="hljs-comment">// 是否不可编辑，默认false</span>
  <span class="hljs-attr">valueFormat</span>: <span class="hljs-string">&#x27;yyyy-MM-dd HH:mm:ss&#x27;</span>, <span class="hljs-comment">// 日期返回格式，默认yyyy-MM-dd（labelType：7、10 生效）</span>
  <span class="hljs-attr">dateType</span>: <span class="hljs-string">&#x27;date&#x27;</span>, <span class="hljs-comment">// 日期类型，可不设置默认date（labelType：7、10 生效）</span>
  <span class="hljs-attr">startTime</span>: <span class="hljs-literal">true</span>, <span class="hljs-comment">//是否是开始时间（labelType：7、10 生效）</span>
  <span class="hljs-attr">endTime</span>: <span class="hljs-literal">true</span>, <span class="hljs-comment">//是否是开始时间（labelType：10 生效）</span>
  <span class="hljs-attr">editorHeight</span>: <span class="hljs-number">200</span> <span class="hljs-comment">// 富文本高度</span>
  minEditorHeight <span class="hljs-comment">//富文本高度最小</span>
  maxEditorHeight <span class="hljs-comment">//富文本高度最大</span>
  <span class="hljs-attr">editorFileSize</span>: <span class="hljs-comment">// 富文本附件大小</span>
  <span class="hljs-attr">editorFileType</span>: <span class="hljs-comment">// 富文本附件类型 url/base64</span>
  <span class="hljs-attr">timeObj</span>:{
     <span class="hljs-attr">maxTime</span>:<span class="hljs-string">&quot;2021-12-23&quot;</span>, || <span class="hljs-string">&#x27;10:00:00&#x27;</span>   <span class="hljs-comment">//时间可选</span>
     <span class="hljs-attr">minTime</span>:<span class="hljs-string">&quot;2021-12-20&quot;</span>, || <span class="hljs-string">&#x27;12:00:00&#x27;</span>,
  }

 <span class="hljs-attr">getData</span>: {
    <span class="hljs-attr">url</span>: <span class="hljs-string">&quot;&quot;</span>,
    <span class="hljs-attr">prams</span>: {},
  } <span class="hljs-comment">// input 检索联动</span>
  <span class="hljs-attr">rows</span>: <span class="hljs-number">2</span>, <span class="hljs-comment">// 文本框行数（labelType：5 生效）</span>
  <span class="hljs-attr">limit</span>: <span class="hljs-number">1</span>, <span class="hljs-comment">// 最大上传文件（labelType：6、9 生效）</span>
  <span class="hljs-comment">// 标签类型为选择类型（labelType：2、8）,需要</span>
  <span class="hljs-attr">selectObj</span>: {
       <span class="hljs-attr">key</span>: <span class="hljs-string">&#x27;userId&#x27;</span>, <span class="hljs-comment">// 特殊键值对的key，默认enumCode</span>
       <span class="hljs-attr">lable</span>: <span class="hljs-string">&#x27;userName&#x27;</span>,<span class="hljs-comment">// 特殊键值对的value，默认dictLabel</span>
       <span class="hljs-attr">type</span>: <span class="hljs-number">1</span>, <span class="hljs-comment">// 1 字典项、 2 url查询（labelType：8，type必须为2）</span>
       <span class="hljs-attr">code</span>: <span class="hljs-string">&#x27;&#x27;</span>, <span class="hljs-comment">// 宏名（1字典查询时候必填）</span>
       <span class="hljs-attr">url</span>: <span class="hljs-string">&#x27;&#x27;</span>, <span class="hljs-comment">// 请求地址（2url查询时候必传）</span>
       <span class="hljs-attr">data</span>: {} <span class="hljs-comment">// 其他参数</span>
       <span class="hljs-attr">list</span>: [] <span class="hljs-comment">// 选项可不传</span>
       <span class="hljs-attr">isCustom</span>: <span class="hljs-title class_">Bool</span> 是否开启select 的option 自定义选项 仅针对type <span class="hljs-number">2</span>
       leble_custom  自定义右侧显示内容
       <span class="hljs-attr">isGetItemVal</span>: 当类型为下拉勾选时候 是否获取当前下拉项所在对象
       <span class="hljs-attr">getItemVal</span>: 当类型为下拉勾选时候 获取当前下拉项所在对象
  },
  <span class="hljs-comment">// 上传资源参数</span>
  <span class="hljs-attr">uploadData</span>: {
      <span class="hljs-attr">enumSign</span>: <span class="hljs-string">&#x27;DELIVER_PROJECT_FILEPATH_A&#x27;</span>,<span class="hljs-comment">// 上传资源类型</span>
      <span class="hljs-attr">url</span>: process.<span class="hljs-property">env</span>.<span class="hljs-property">VUE_APP_BASE_FILE_URL</span> <span class="hljs-comment">// 固定写死（上传资源地址）</span><span>
       name: 'img',
       lableName:'pictureName', //自定义键名
       urlKey:'pictureUrl', // 自定义url 键
        </span>
  },

</code></div></pre>

    </el-col>
    <el-col :span="12">
      <formList :dataList="formDataList" ref="formBottn">
        <div slot="form2">这是一个插槽</div>
        <div slot="footer" class="dialog-footer">
          <el-button
            type="primary"
            @click="submitForm"
          >确 定</el-button
          >

          <el-button @click="resetButton">重置</el-button>
        </div>
      </formList>
    </el-col>

  </el-row>

</div>
</template>

<style scoped lang="scss">
.doms{
  position: fixed;

}

</style>
