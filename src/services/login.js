import {post} from "../utils/request";
import {formatTime} from '../utils/util'
import Taro from "@tarojs/taro";

export const loginXHS = async(data={})=>{
    const url = `/user/get_open_id`;
    post(url,data)
    .then((res)=>{
        console.log('login',data)
        if(res.statusCode==200)
        {
            Taro.setStorageSync('openId', res.data.openid);
            console.log(formatTime(new Date())+' '+'登陆成功');
        }
        else{
            console.log(res)
        }
        
      })
    .catch((error)=>{console.log(error)})
}
