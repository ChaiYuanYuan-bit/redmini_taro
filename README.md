# 出个远门——酒店预订小红书小程序

## Project Description
本项目是出个远门的酒店预定小红书小程序，可以快速进行酒店预订。

## Frontend Frame
Taro + React + taroify（ui框架） + 小红书开发平台

## Installation
### Quick Start
1、install [Node.js](https://nodejs.org/en) [v18.16.1](https://nodejs.org/dist/v18.17.1/node-v18.17.1-x64.msi) ( [NVM](https://github.com/nvm-sh/nvm) is recommended )

2、clone code
   ```
   $ git clone https://github.com/ChaiYuanYuan-bit/redmini_taro.git
   ```
3、install [Microsoft Visual C++ Redistributable packages](https://learn.microsoft.com/zh-CN/cpp/windows/latest-supported-vc-redist?view=msvc-170)( It can help you fix the problem '@tarojs\cli\dist\presets\index.js 加载失败' when installing taro/cli )

4、install taro v3.6.8
   ```
   $ npm install -g @tarojs/cli@3.6.8
   ```
5、install packages
   ```
   $ cd redmini_taro
   $ npm install --legacy-peer-deps
   ``` 
6、modify 'node_modules\@tarojs\plugin-platform-xhs\dist\index.js' like this:
![解决办法](./README/Images/1.png)
   
**It can help you fix the "css style lost" problem！**

7、 [build xhs-app](https://miniapp.xiaohongshu.com/docs/ide/frameworkdevelop)
```
$ npm run dev:xhs
```

8、 use RedMini-IDE to open 'dist'(you'd better use compile version v3.54.3 or v3.60.1)

## Directory

``` 
│  package-lock.json
│  package.json
│  project.config.json
│  project.xhs.json
│  README.md          
│  src
      │  app.config.js
      │  app.js
      │  app.scss
      │  ext.json
      │  index.html
      │  
      ├─assets
      │  └─images
      │          
      ├─components
      │  ├─Card
      │  │      Card.jsx
      │  │      Card.scss
      │  │      
      │  ├─Divider
      │  │      Divider.jsx
      │  │      Divider.scss
      │  │      
      │  ├─Drawer
      │  │      Drawer.jsx
      │  │      Drawer.scss
      │  │      
      │  ├─EmptyPage
      │  │      EmptyPage.jsx
      │  │      EmptyPage.scss
      │  │      
      │  ├─HotelCard
      │  │      HotelCard.jsx
      │  │      HotelCard.scss
      │  │      
      │  ├─ICON
      │  │  ├─Days
      │  │  │      Days.jsx
      │  │  │      Days.scss
      │  │  │      
      │  │  └─Loading
      │  │          Loading.jsx
      │  │          Loading.scss
      │  │          
      │  ├─Layout
      │  │  ├─Container
      │  │  │      Container.jsx
      │  │  │      Container.scss
      │  │  │      
      │  │  ├─Content
      │  │  │      Content.jsx
      │  │  │      Content.scss
      │  │  │      
      │  │  ├─Footer
      │  │  │      Footer.jsx
      │  │  │      Footer.scss
      │  │  │      
      │  │  └─Navbar
      │  │          Navbar.jsx
      │  │          Navbar.scss
      │  │          
      │  ├─LoadingPage
      │  │      LoadingPage.jsx
      │  │      LoadingPage.scss
      │  │      
      │  ├─OrderCard
      │  │      OrderCard.jsx
      │  │      OrderCard.scss
      │  │      
      │  ├─PolicyCard
      │  │      PolicyCard.jsx
      │  │      PolicyCard.scss
      │  │      
      │  ├─Rate
      │  │      Rate.jsx
      │  │      Rate.scss
      │  │      
      │  ├─RoomCard
      │  │      RoomCard.jsx
      │  │      RoomCard.scss
      │  │      
      │  ├─SearchMenu
      │  │      SearchMenu.jsx
      │  │      SearchMenu.scss
      │  │      
      │  └─Timer
      │          Timer.jsx
      │          Timer.scss
      │          
      ├─constants
      │      global_data.js
      │      index.js
      │      
      ├─pages
      │  ├─areaPicker
      │  │      
      │  ├─commit
      │  │      
      │  ├─datePicker
      │  │      
      │  ├─hotels
      │  │  └─detail
      │  │          
      │  ├─index
      │  │      
      │  ├─license
      |  |
      │  ├─map
      │  │      
      │  ├─my
      │  │  │  
      │  │  ├─helper
      │  │  └─policy
      │  │          
      │  ├─orders
      │  │  │  
      │  │  ├─detail
      │  │  └─refound
      │  │          
      │  └─roomPicker
      │          
      ├─services
      │      
      ├─theme
      │      theme.scss
      │      
      └─utils
         │  alert.js
         │  format.wxs
         │  lodash.fix.js
         │  lodash.min.js
         │  request.js
         │  util.js
         │  validate.js
         │  
         └─validate
                  rules.js
                  validator.js
                  we-validator.js
```

## Technical Difficulties
- [x] 解决Taro转小红书小程序时样式丢失问题
- [x] 解决小红书使用 swatchTab 到tab页面时会导致页面顶到顶部Navbar上面：实现自定义Navbar
- [x] 解决不同机型（入iphone10与iphone7/8）胶囊高度计算方式不同：针对不同计算高度方式重新计算Navbar高度
- [x] 解决scrollView的下拉与原生下拉刷新冲突：实现自定义下拉刷新
- [x] 实现自定义上拉加载
- [x] 实现酒店详情页Navbar的透明度与下拉高度联动
- [x] 实现首页和酒店列表页搜索框的模糊搜索
- [x] 优化整个小程序的请求逻辑，减少前端发送请求次数
- [x] iphone实机下拉时会导致整个页面拖动：ios独有的的页面边界控制
- [x] iphone实机使用自定义下拉刷新时需要页面停止在最上方才可以下拉刷新：ScrollView开启增强特性，并设置bounces为false，关闭ios在ScrollView上的边界控制
- [ ] 使用下拉刷新时，当ScrollView停靠在最上方，下拉刷新动画流畅。当从底部滑动到上方且继续下拉时，下拉刷新动画卡顿：

## ToDoList
- [x] 首页推荐页
- [x] 酒店列表页
- [x] 房间列表页  
- [x] 房间详情页
- [x] 酒店政策页
- [x] 订单填写页
- [x] 订单列表页
- [x] 我的页面
- [x] 日期选择页
- [x] 城市选择页
- [x] 地图页
- [x] 酒店模糊搜索
- [x] 酒店列表页下拉刷新，上拉加载更多
- [x] 订单列表页下拉刷新，上拉加载更多
- [ ] 酒店详情页小地图组件

## Preview

![首页](./README/Images/2.png)

![酒店列表页](./README/Images/3.png)

![酒店详情页](./README/Images/4.png)

![图片预览](./README/Images/5.png)

![酒店介绍](./README/Images/6.png)

![酒店地图](./README/Images/7.png)

![城市选择](./README/Images/8.png)

![入离日期选择](./README/Images/9.png)

![订单填写](./README/Images/10.png)

![订单列表页](./README/Images/12.png)

![订单详情](./README/Images/11.png)

![明细](./README/Images/14.png)

![我的](./README/Images/13.png)
