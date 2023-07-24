
import Taro, { useLaunch } from '@tarojs/taro'
import { baseUrl,subUrl } from './constants'
import { queryString } from './utils/util'
import { loginXHS } from './services/login'
import './app.scss'

function App({ children }) {

  useLaunch(() => {
    Taro.checkSession(
      {
        success:function(){
          //session_key 未过期
          // login();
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
        loginXHS({code:res.code});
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
