import Vue from 'vue'
import Lodash from 'lodash'

import Cookies from 'js-cookie'
// import '/service-worker' // 注册 Service Worker

// if ('serviceWorker' in navigator) {
//   window.addEventListener('load', () => {
//     navigator.serviceWorker.register('/service-worker.js').then(registration => {
//       console.log('Service Worker registered:', registration);
//     }).catch(error => {
//       console.error('Service Worker registration failed:', error);
//     });
//   });
// }

import Element from 'element-ui'
import './assets/styles/element-variables.scss'
import "element-ui/lib/theme-chalk/index.css";

import '@/assets/styles/index.scss' // global css
import '@/assets/styles/rice.scss' // rice css
import ElTableFixedFix from '@/utils/el-table-fixed-fix' // 修复 el-table 固定列问题
import App from './App'
import store from './store'
import router from './router'
import permission from './directive/permission'
import * as filters from './utils/filter'
import plugins from './plugins' // plugins

import './assets/icons' // icon
import './permission' // permission control
import { getDicts } from "@/api/system/dict/data";
import { getConfigKey } from "@/api/system/config";
import { parseTime, resetForm, addDateRange, selectDictLabel, selectDictLabels, download,downloadNew,
  exportFile,checkRequiredFields,convertArraysToStrings,updateDateRange, handleTree, getDictLabel, isQueryParamEmpty } from "@/utils/rice";

import Pagination from "@/components/Pagination";
// 自定义表格工具扩展
import RightToolbar from "@/components/RightToolbar"
import hevueImgPreview from 'hevue-img-preview' // 图片预览插件

import directiveTrim from '@/directive/trim'

Vue.use(directiveTrim)
Vue.use(hevueImgPreview)
// 全局方法挂载
Vue.prototype.getDicts = getDicts
Vue.prototype.getConfigKey = getConfigKey
Vue.prototype.parseTime = parseTime
Vue.prototype.resetForm = resetForm
Vue.prototype.addDateRange = addDateRange
Vue.prototype.selectDictLabel = selectDictLabel
Vue.prototype.selectDictLabels = selectDictLabels
Vue.prototype.download = download
Vue.prototype.downloadNew = downloadNew
Vue.prototype.exportFile = exportFile
Vue.prototype.checkRequiredFields = checkRequiredFields
Vue.prototype.convertArraysToStrings = convertArraysToStrings
Vue.prototype.updateDateRange = updateDateRange
Vue.prototype.handleTree = handleTree
Vue.prototype.getDictLabel = getDictLabel
Vue.prototype.isQueryParamEmpty = isQueryParamEmpty
Vue.prototype._ = Lodash // Lodash 全局

// 挂载 filters
Object.keys(filters).forEach(key =>{
  Vue.filter(key,filters[key] )
})

Vue.prototype.msgSuccess = function (msg) {
  this.$message({ showClose: true, message: msg, type: "success" });
}

Vue.prototype.msgError = function (msg) {
  this.$message({ showClose: true, message: msg, type: "error" });
}

Vue.prototype.msgInfo = function (msg) {
  this.$message.info(msg);
}

// 全局组件挂载
Vue.component('Pagination', Pagination)
Vue.component('RightToolbar', RightToolbar)

Vue.use(permission)
Vue.use(plugins)
Vue.use(ElTableFixedFix) // 全局修复 el-table 固定列层级问题

/**
 * If you don't want to use mock-server
 * you want to use MockJs for mock api
 * you can execute: mockXHR()
 *
 * Currently MockJs will be used in the production environment,
 * please remove it before going online! ! !
 */

Vue.use(Element, {
  size: Cookies.get('size') || 'medium' // set element-ui default size
})

Vue.config.productionTip = false

import VueQuillEditor from 'vue-quill-editor'  //引入富文本编译器
import 'quill/dist/quill.core.css'
import 'quill/dist/quill.snow.css'
import 'quill/dist/quill.bubble.css'
Vue.use(VueQuillEditor);

new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
