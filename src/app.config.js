export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/my/index',
    'pages/my/policy/index',
    'pages/orders/index',
    'pages/orders/detail/index',
    'pages/orders/refound/index',
    'pages/hotels/index',
    'pages/hotels/detail/index',
    'pages/search/index',
    'pages/areaPicker/index',
    'pages/datePicker/index',
    'pages/roomPicker/index',
    'pages/commit/index',
    'pages/map/index',
    'pages/login/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: 'XHS',
    navigationBarTextStyle: 'black',
    enablePullDownRefresh:false,
  },
  tabBar:{
    "color": "#515151",
    "selectedColor": "#ff2442",
    "backgroundColor": "#ffffff",
    "borderStyle": "#ffffff",
    "position": "bottom",
    "list":[
      {
        "selectedIconPath": "./assets/images/home_1_selected.png",
        "iconPath": "./assets/images/home_1.png",
         "pagePath": "pages/index/index",
        "text": "预订"
      },
      {
        "selectedIconPath": "./assets/images/order_selected.png",
        "iconPath": "./assets/images/order.png",
        "pagePath": "pages/orders/index",
        "text": "订单"
      },
      {
        "selectedIconPath": "./assets/images/mine_selected.png",
        "iconPath": "./assets/images/mine.png",
        "pagePath": "pages/my/index",
        "text": "我的"
      }
    ]
  },
})
