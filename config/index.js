const config = {
  projectName: 'xhs-miniapp',
  date: '2023-7-5',
  // designWidth(input) {
  //   if (input.file.replace(/\+/g, '/').indexOf('@antmjs/vantui') > -1) {
  //     return 750
  //   }
  //   return 375
  // },
  // deviceRatio: {
  //   640: 2.34 / 2,
  //   750: 1,
  //   828: 1.81 / 2,
  //   375: 2 / 1,
  // },
  // designWidth (input) {
  //   // 配置 NutUI 375 尺寸
  //   if (input?.file?.replace(/\\+/g, '/').indexOf('@nutui') > -1) {
  //     return 375
  //   }
  //   // 全局使用 Taro 默认的 750 尺寸
  //   return 750
  // },
  sass: {
    // data: `@import "@nutui/nutui-react-taro/dist/styles/variables.scss";`,
  },
  // deviceRatio: {
  //   640: 2.34 / 2,
  //   750: 1,
  //   828: 1.81 / 2,
  //   375: 2 / 1
  // },
  sourceRoot: 'src',
  outputRoot: 'dist',
  plugins: [
    '@tarojs/plugin-platform-xhs',
    '@tarojs/plugin-html'
  ],
  defineConstants: {
  },
  copy: {
    patterns: [
      { from: 'src/assets', to: 'dist/assets' },
    ],
    options: {
    }
  },
  framework: 'react',
  compiler:  'webpack5',
  prebundle: false,
  cache: {
    enable: false // Webpack 持久化缓存配置，建议开启。默认配置请参考：https://docs.taro.zone/docs/config-detail#cache
  },
  mini: {
    enableExtract:true,
    miniCssExtractPluginOption: {
        //忽略css文件引入顺序
        ignoreOrder: true
    },
    postcss: {
      pxtransform: {
        enable: true,
        config: {
          selectorBlackList: [/van-/],
        }
      },
      url: {
        enable: true,
        config: {
          limit: 1024 // 设定转换尺寸上限
        }
      },
      cssModules: {
        enable: true, // 默认为 false，如需使用 css modules 功能，则设为 true
        config: {
          namingPattern: 'module', // 转换模式，取值为 global/module
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    }
  },
  h5: {
    publicPath: '/',
    staticDirectory: 'static',
    postcss: {
      autoprefixer: {
        enable: true,
        config: {
        }
      },
      cssModules: {
        enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
        config: {
          namingPattern: 'module', // 转换模式，取值为 global/module
          generateScopedName: '[name]__[local]___[hash:base64:5]'
        }
      }
    }
  },
  rn: {
    appName: 'taroDemo',
    postcss: {
      cssModules: {
        enable: false, // 默认为 false，如需使用 css modules 功能，则设为 true
      }
    }
  }
}

module.exports = function (merge) {
  if (process.env.NODE_ENV === 'development') {
    return merge({}, config, require('./dev'))
  }
  return merge({}, config, require('./prod'))
}
