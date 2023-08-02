import {post} from "../utils/request";
import {formatTime} from '../utils/util'
import Taro from "@tarojs/taro";

export const loginXHS = async(data={})=>{
    const url = `/user/get_open_id`;
    post(url,data)
    .then((res)=>{
        console.log('login',data)
        console.log('res',res)
        if(res.statusCode==200)
        {
            if(res.data.success)
            {
                Taro.setStorageSync('openId', res.data.data.openid);
                Taro.setStorageSync('session_key',res.data.data.session_key);
                console.log(formatTime(new Date())+' '+'>>>>>>>>登陆成功>>>>>>>>');
            }
            else{
                console.log(formatTime(new Date())+' '+'>>>>>>>>登陆失败>>>>>>>>');
                console.log(res.data.error_msg)
            }
        }
        else{
            console.log(res)
        }
        
      })
    .catch((error)=>{console.log(error)})
}

export const updateUserInfo = async (data = {}) => {
    const url = '/user/update';
    return new Promise((resolve, reject) => {
        post(url, data).then((res) => {
            const { data } = res;
            if (data.code === 0) {
                let order = data.data;
                resolve(order);
            }
            else {
                // console.log(data.message)
                reject(data);
            }
        }).catch((error) => { reject(error) })
    })
}

