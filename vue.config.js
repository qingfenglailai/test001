'use strict'
const path = require('path')
const crypto = require('crypto')
const { execSync } = require('child_process')
const defaultSettings = require('./src/settings.js')
// const WorkboxPlugin = require('workbox-webpack-plugin')
const CompressionWebpackPlugin = require('compression-webpack-plugin'); // 添加压缩

// 兼容 Node.js 17+ OpenSSL 3.0 废弃 MD4 导致 webpack4 构建报错
const origCreateHash = crypto.createHash
crypto.createHash = algorithm => origCreateHash(algorithm === 'md4' ? 'md5' : algorithm)

function resolve(dir) {
  return path.join(__dirname, dir)
}
var webpack = require('webpack')
const name = defaultSettings.title || '民光管理系统' // 标题
const timeStamp= new Date().getTime() // 给打包文件增加的时间戳

/**
 * 获取当前 git commit hash（短格式，7位）
 * 用 hash 作为版本号：只有真正提交了新代码才会变化，
 * 重复构建（如每日 CI）不会改变 hash，避免误弹更新通知
 */
function getGitCommitHash() {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['pipe', 'pipe', 'pipe'] })
      .toString()
      .trim()
  } catch (_) {
    // git 不可用时（如某些 CI 环境未 checkout 完整仓库），回退到时间戳
    return String(timeStamp)
  }
}

/**
 * 打包时自动生成 version.json 的 webpack 插件
 * 版本号使用 git commit hash：代码有变更才会变，纯重新构建不会触发更新通知
 */
class GenerateVersionPlugin {
  apply(compiler) {
    compiler.hooks.emit.tapAsync('GenerateVersionPlugin', (compilation, callback) => {
      const version = getGitCommitHash()
      const versionData = JSON.stringify({ version })
      compilation.assets['version.json'] = {
        source: () => versionData,
        size: () => versionData.length
      }
      callback()
    })
  }
}
const port = process.env.port || process.env.npm_config_port || 1024 // 端口

console.log('启动环境:', process.env.VUE_APP_BASE_API)
// vue.config.js 配置说明
//官方vue.config.js 参考文档 https://cli.vuejs.org/zh/config/#css-loaderoptions
// 这里只列一部分，具体配置参考文档
const pageVType = process.env.VUE_APP_BASE_API.split('/').pop();
let apiUrl = '';
if(pageVType === 'apidevv1'){
  apiUrl = 'v1'
}else if(pageVType === 'apidevv2'){
  apiUrl = 'v2'
}else {
  apiUrl = ''
}
module.exports = {
  // 让 Babel 转译 pdfjs-dist（该包含有 ES2020 可选链等新语法，Webpack 4 默认不处理 node_modules）
  transpileDependencies: ['pdfjs-dist'],

  // 部署生产环境和开发环境下的URL。
  // 默认情况下，Vue CLI 会假设你的应用是被部署在一个域名的根路径上
  // 如果应用被部署在一个子路径上，你就需要用这个选项指定这个子路径。例如，如果你的应用被部署在 https://domain/admin/，则设置 baseUrl 为 /admin/。
  publicPath: process.env.NODE_ENV === "production" ? "./" : "./",
  // 在npm run build 或 yarn build 时 ，生成文件的目录名称（要和baseUrl的生产环境路径一致）（默认dist）
  outputDir:  apiUrl?`rice-admin-${apiUrl}${(new Date().getMonth() + 1) > 9?(new Date().getMonth() + 1):'0' + (new Date().getMonth() + 1)}${(new Date().getDate()) > 9?new Date().getDate():'0' + new Date().getDate()}`:'dist',
  // 用于放置生成的静态资源 (js、css、img、fonts) 的；（项目打包之后，静态资源会放在这个文件夹下）
  assetsDir: 'static',
  // 是否开启eslint保存检测，有效值：ture | false | 'error'
  // lintOnSave: process.env.NODE_ENV === 'development',
  lintOnSave: false,
  // 如果你不需要生产环境的 source map，可以将其设置为 false 以加速生产环境构建。
  productionSourceMap: false,
  // webpack-dev-server 相关配置
  devServer: {
    host: '0.0.0.0',
    port: port,
    open: true,
    proxy: {
      // detail: https://cli.vuejs.org/config/#devserver-proxy
      [process.env.VUE_APP_BASE_API]: {
        // target: `http://localhost:8081`,
        target: `https://app.dropshipchinapro.com/api`,
        // target: `http://1.116.185.223:8091`,
        // target: `http://ms.chenlinbaby.com`,
        changeOrigin: true,
        pathRewrite: {
          ['^' + process.env.VUE_APP_BASE_API]: ''
        }
      }
    },
    disableHostCheck: true
  },
  // 输出 添加时间戳到打包编译后的css文件名称
  css: {
    extract: {
      filename: `assert/css/[name].${timeStamp}.css`,
      chunkFilename: `assert/css/css[name].${timeStamp}.css`
    },
  },
  configureWebpack: config => {
    config.output = config.output || {};
    config.output.filename = `assert/js/js[name].${timeStamp}.js`;
    config.output.chunkFilename = `assert/js/js[name].${timeStamp}.js`;

    // 其它配置
    config.name = name;
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      '@': resolve('src')
    };
    config.plugins = [
      ...(config.plugins || []),
      new webpack.ProvidePlugin({
        'window.Quill': 'quill/dist/quill.js',
        'Quill': 'quill/dist/quill.js'
      }),
      // 每次打包生成 version.json，用于前端检测是否需要强制刷新
      new GenerateVersionPlugin()
    ];

    if (process.env.NODE_ENV === 'production') {
      config.plugins.push(
        new CompressionWebpackPlugin({
          test: /\.(js|css|html|svg|vue)$/,
          threshold: 5120,
          deleteOriginalAssets: false
        })
      );
    }
  },

  chainWebpack(config) {
    config.plugins.delete('preload') // TODO: need test
    config.plugins.delete('prefetch') // TODO: need test


     // 确保 service-worker.js 不被打包
    //  config.entry('service-worker').add('./service-worker.js').end()
    //  config.module.rule('service-worker').test(/service-worker\.js$/).use('null-loader').loader('null-loader')

    // set svg-sprite-loader
    config.module
      .rule('svg')
      .exclude.add(resolve('src/assets/icons'))
      .end()
    config.module
      .rule('icons')
      .test(/\.svg$/)
      .include.add(resolve('src/assets/icons'))
      .end()
      .use('svg-sprite-loader')
      .loader('svg-sprite-loader')
      .options({
        symbolId: 'icon-[name]'
      })
      .end()

    config
      .when(process.env.NODE_ENV !== 'development',
        config => {
          config
            .plugin('ScriptExtHtmlWebpackPlugin')
            .after('html')
            .use('script-ext-html-webpack-plugin', [{
            // `runtime` must same as runtimeChunk name. default is `runtime`
              inline: /runtime\..*\.js$/
            }])
            .end()
          config
            .optimization.splitChunks({
              chunks: 'all',
              cacheGroups: {
                libs: {
                  name: 'chunk-libs',
                  test: /[\\/]node_modules[\\/]/,
                  priority: 10,
                  chunks: 'initial' // only package third parties that are initially dependent
                },
                elementUI: {
                  name: 'chunk-elementUI', // split elementUI into a single package
                  priority: 20, // the weight needs to be larger than libs and app or it will be packaged into libs or app
                  test: /[\\/]node_modules[\\/]_?element-ui(.*)/ // in order to adapt to cnpm
                },
                commons: {
                  name: 'chunk-commons',
                  test: resolve('src/components'), // can customize your rules
                  minChunks: 3, //  minimum common number
                  priority: 5,
                  reuseExistingChunk: true
                }
              }
            })
          config.optimization.runtimeChunk('single'),

          // 添加版本号配置
          // config.output.filename('[name].[contenthash].js');
          // config.output.chunkFilename('[name].[contenthash].js');
          // config.output.assetModuleFilename('[name].[contenthash][ext]');

          // 更新 HTML 文件中的引用
          // config.plugin('html').tap(args => {
          //   return [{
          //     ...args[0],
          //     templateParameters: {
          //       ...args[0].templateParameters,
          //       version: process.env.VUE_APP_VERSION || Date.now()
          //     }
          //   }]
          // }),

          {
             from: path.resolve(__dirname, './public/robots.txt'), //防爬虫文件
             to: './', //到根目录下
          }
        }
      )
  }
}
