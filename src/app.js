
import Taro, { useLaunch } from '@tarojs/taro'
import { baseUrl,subUrl } from './constants'
import { queryString } from './utils/util'
import { loginXHS } from './services/user'
import './app.scss'
const ext = require('./ext.json')

function App({ children }) {

  useLaunch(() => {
    Taro.checkSession(
      {
        success:function(){
          //session_key 未过期
          login();
        },
        fail:function(){
          //session_key 已过期
          login();
        }
      }
    )
  })
  const login = ()=>{
    Taro.login({
      timeout: 2000,
      success(res) {
        const {miniProgram:{appId}} = Taro.getAccountInfoSync();
        Taro.setStorageSync('appId',appId);
        loginXHS({code:res.code,
        app_id:appId});
      },
      fail(res) {
        console.log('login failed', res)
      }
    })
  }
  // children 是将要会渲染的页面
  return children
}

export default App
