import { post,get } from "../utils/request";
import { formatTime,queryString } from '../utils/util'
import { USERINFO_EXPIRE_TIME } from "../constants";
import Taro from "@tarojs/taro";


export const loginXHS = (data) => {
    const url = `/user/get_open_id`;
    return new Promise((resolve,reject)=>{
        post(url, data)
        .then((res) => {
            if (res.statusCode == 200) {
                if (res.data.success) {
                    Taro.setStorageSync('openId', res.data.data.openid);
                    Taro.setStorageSync('session_key', res.data.data.session_key);
                    console.log(formatTime(new Date()) + ' ' + '>>>>>>>>登陆成功>>>>>>>>');
                    // let userInfo = formatUserInfo(Taro.getStorageSync('userInfo'));
                    // updateUserInfo(userInfo)
                    //     .then(res => console.log(formatTime(new Date()) + ' ' + '>>>>>>>>更新用户信息成功>>>>>>>>',res))
                    //     .catch(err => console.log(formatTime(new Date()) + ' ' + '<<<<<<<<更新用户信息失败<<<<<<<<', err));
                }
                else {
                    reportLoginFailed();
                }
                resolve(res.data.data);
            }
            else {
                console.log(res);
                reject(res);
            }
            //检查用户信息是否过期
            checkUserInfo();

        })
        .catch((error) => {reportLoginFailed(error); reject(error); })
    })
}

export const updateUserInfo = (data) => {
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

export const checkUserInfo = ()=>{
    let userInfo = Taro.getStorageSync('userInfo');
    if(userInfo && userInfo.expireTime)
    {
        let now = new Date().valueOf();
        if(now - userInfo.expireTime > USERINFO_EXPIRE_TIME)
        {
            console.log(formatTime(new Date()) + ' ' + '<<<<<<<<用户信息已过期<<<<<<<<');
            Taro.removeStorageSync('userInfo');
            return false;
        }
        return true;
    }
    else{
        return false;
    }
}

export const getAppInfo = (app_id='')=>{
    const url = '/authapp/detail';
    return new Promise((resolve,reject)=>{
    if(!app_id){ reject(new Error('empty app_id'));return;}
      get(url+queryString({app_id})).then((res)=>{
        const { data } = res;
        if(data.code === 0)
        {
          let info = data.data
          resolve(info);
        }
        reject(data);
      }).catch((error)=>{reject(error)})
    })
  }

const reportLoginFailed = (errorMsg)=>{
    Taro.removeStorageSync('openId');
    Taro.removeStorageSync('session_key');
    console.log(formatTime(new Date()) + ' ' + '<<<<<<<<登陆失败<<<<<<<<');
    console.log(errorMsg||'')
}

const formatUserInfo = (user_info) => {
    let data = {
        app_id: Taro.getStorageSync('appId'),
        open_id: Taro.getStorageSync('openId'),
    };
    if (!user_info) return data;
    let { nickName, avatarUrl, gender } = user_info;
    if (nickName) {
        data.nick_name = nickName;
    }
    if (avatarUrl) {
        data.avatar_url = avatarUrl;
    }
    if (gender) {
        data.gender = gender;
    }
    console.log('update user info', data)
    return data;
}

