
import Taro, { useLaunch } from '@tarojs/taro'
import { loginXHS,getAppInfo } from './services/user'
import { getCityList } from './services/hotel'
import './app.scss'
const ext = require('./ext.json')

function App({ children }) {

  useLaunch(() => {
    setNavBarInfo();
    beforeLogin();
    login();
    loadAppInfo();
  })

  const beforeLogin = () => {
    const platform = Taro.getSystemInfoSync().platform;
    let {miniProgram:{appId}} = Taro.getAccountInfoSync();
    //开发环境下使用ext.json中的appId
    if(platform === 'devtools')
    {
      appId = ext.extAppid;
    }
    Taro.setStorageSync('appId',appId);
  }

  const login = ()=>{
    // const session_key = Taro.getStorageSync('session_key');
    // if(!session_key)
    // {
    //   console.log('checkSession login -1');
    //   login();
    // }
    // else{
    //   Taro.checkSession(
    //     {
    //       success:function(){
    //         //session_key 未过期
    //       },
    //       fail:function(){
    //         //session_key 已过期
    //         console.log('checkSession login -3');
    //         login();
    //       }
    //     }
    //   )
    // }
    Taro.login({
      timeout: 2000,
      success:function(res){
        const appId = Taro.getStorageSync('appId');
        loginXHS({code:res.code, app_id:appId}).catch((error)=>{console.log(error)});
        getCityList();
      },
      fail:function(res){
        console.log('login failed', res)
      }
    })
  }

  const setNavBarInfo= ()=>{
    const systemInfo = Taro.getSystemInfoSync();
    // 胶囊按钮位置信息
    const menuButtonInfo = Taro.getMenuButtonBoundingClientRect();
    // 导航栏高度 = 状态栏到胶囊的间距（胶囊距上距离-状态栏高度） * 2 + 胶囊高度 + 状态栏高度
    let navBarHeight;
    // 胶囊距底部间距
    let safeBottom;
    // navbar顶部padding
    let safeTop;
    if(menuButtonInfo.top > systemInfo.statusBarHeight)
    {
      navBarHeight = (menuButtonInfo.top-systemInfo.statusBarHeight)/2 + (menuButtonInfo.top-systemInfo.statusBarHeight) + menuButtonInfo.height + systemInfo.statusBarHeight;
      safeTop = menuButtonInfo.top-systemInfo.statusBarHeight + systemInfo.statusBarHeight;
      safeBottom = (menuButtonInfo.top-systemInfo.statusBarHeight)/2;
    }
    else
    {
      navBarHeight = systemInfo.statusBarHeight*2;
      // navBarHeight = menuButtonInfo.top + menuButtonInfo.top/2 + menuButtonInfo.height;
      safeTop = systemInfo.statusBarHeight +(44-menuButtonInfo.height)/2;
      safeBottom = (44-menuButtonInfo.height)/2;
    }
    // const navBarHeight = menuButtonInfo.height+ menuButtonInfo.top;
    //胶囊宽度
    const menuWith = menuButtonInfo.right-menuButtonInfo.left;
     // 胶囊距右边间距
    const menuRight = systemInfo.screenWidth - menuButtonInfo.right;
    // 胶囊高度
    const menuHeight = menuButtonInfo.height;
    //底部安全区域
    const bottomArea = systemInfo.screenHeight - systemInfo.safeArea.bottom;
    //是否是半屏显示
    const displayHalf= systemInfo.displayMode && systemInfo.displayMode==='half'?true:false;
    if(displayHalf)
    {
      Taro.setStorage({
        key:'first_show',
        value:true,
      })
    }
    //半屏显示下Navbar的高度
    const navBarHeight_Half = '48px';
    const menuWith_Half = '100px';

    // 挂载Navbar信息
    Taro.navBarInfo = {
      navBarHeight,
      menuRight,
      menuHeight,
      menuWith,
      safeTop,
      safeBottom,
      navBarHeight_Half,
      menuWith_Half
    }
    Taro.displayHalf = displayHalf;
    // 挂载底部安全区域信息
    Taro.removeStorageSync('first_show');
    Taro.safeBottomArea = bottomArea;
    // 挂载platform信息
    Taro.platform = systemInfo.platform;
    console.log('初始化信息',{systemInfo,menuButtonInfo,navBarInfo:Taro.navBarInfo,bottomArea});
  }

  const loadAppInfo = async ()=>{
    try {
      let app_id = Taro.getStorageSync('appId');
      let info = await getAppInfo(app_id);
      Taro.setStorageSync('appInfo',info);
    } catch (error) {
      if(Taro.getStorageSync('appInfo'))
      {
        Taro.removeStorageSync('appInfo');
      }
      console.log(error)
    }
  }
  // children 是将要会渲染的页面
  return children
}

export default App
