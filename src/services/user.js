import { post } from "../utils/request";
import { formatTime } from '../utils/util'
import { USERINFO_EXPIRE_TIME } from "../constants";
import Taro from "@tarojs/taro";


export const loginXHS = async (data = {}) => {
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
                    Taro.removeStorageSync('openId');
                    Taro.removeStorageSync('session_key');
                    console.log(formatTime(new Date()) + ' ' + '<<<<<<<<登陆失败<<<<<<<<');
                    console.log(res.data.error_msg)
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
        .catch((error) => { reject(error); })
    })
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
