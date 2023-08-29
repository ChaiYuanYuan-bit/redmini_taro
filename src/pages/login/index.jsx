import React, { useState } from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro"
import { View, Text, Button, Image } from '@tarojs/components'
import { debounce, throttle } from '../../utils/util'
import { updateUserInfo, loginXHS } from '../../services/user'
import Loading from '../../components/ICON/Loading/Loading'
import Container from '../../components/Layout/Container/Container'
import Navbar from '../../components/Layout/Navbar/Navbar'
import Content from '../../components/Layout/Content/Content'
import avatarPng from '../../assets/images/avatar.png'
import './index.scss'
import { REQUEST_STATUS } from '../../constants'

export default function index() {

    const [errorInfo,setErrorInfo] = useState('');
    const [loadingStatus,setLoadingStatus] = useState(REQUEST_STATUS.INIT)

    const goToHome = ()=>{
        // Taro.switchTab({
        //     url:'/pages/index/index'
        //   })
        Taro.navigateBack({
            delta:1
        })
    }     

    const getUserInfo = (res) => {
        if(loadingStatus === REQUEST_STATUS.LOADING){
            Taro.showToast({title:'请勿重复操作',icon:'none'})
            return;
        };
        setLoadingStatus(REQUEST_STATUS.LOADING);
        if (res.detail?.userInfo) {
            Taro.setStorage({
                key: 'userInfo',
                data: { ...res.detail.userInfo, expireTime: new Date().valueOf() },
                success: () => {
                    setTimeout(()=>{setLoadingStatus(REQUEST_STATUS.OK);},300)
                    formatUserInfo(res.detail.userInfo)
                        .then((data) => {
                            updateUserInfo(data)
                                .then(() => {
                                    setTimeout(() => {
                                        Taro.navigateBack({
                                            delta: 1
                                        })
                                    }, 600)
                                });
                        })
                        .catch((error) => console.log(error))
                }
            })
        }
        else{
            setErrorInfo('获取个人用户信息失败，请稍后尝试');
            setLoadingStatus(REQUEST_STATUS.ERROR);
        }
    }

    const formatUserInfo = (user_info) => {
        return new Promise((resolve, reject) => {
            let data = {
                app_id: Taro.getStorageSync('appId'),
            };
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
            let open_id = Taro.getStorageSync('openId');
            if (!open_id) {
                const appId = Taro.getStorageSync('appId');
                Taro.login({
                    timeout: 2000,
                    success(res) {
                        loginXHS({ code: res.code, app_id: appId })
                            .then(res => {
                                open_id = res.openid;
                                resolve({ ...data, open_id });
                            })
                            .catch((error) => {
                                setErrorInfo('小红书登录失败，请稍后尝试');
                                reject(error);
                                // Taro.showToast({
                                //     title: '获取OPENID失败'
                                // })
                            });
                    }
                })

            }
            else {
                resolve({ ...data, open_id })
            }
        })

    }
    return (
        <Container>
            <Navbar><Text>登录确认</Text></Navbar>
            <View className='login-container'>
                <View className='pic-area'>
                <Image src={Taro.getStorageSync('appInfo')?.icon?Taro.getStorageSync('appInfo')?.icon:avatarPng} className='avatar' mode='scaleToFill'></Image>
                <View className='text'><Text>即将使用您的头像、昵称等信息</Text></View>
                {errorInfo? <View className='err-text'><Text>{'* '}{errorInfo}</Text></View>:<></>}
                </View>
                <View className='btn-area'>
                    <Button className={loadingStatus===REQUEST_STATUS.LOADING?'login-btn login-btn-hover':'login-btn'} openType='getUserInfo' onGetUserInfo={debounce(getUserInfo, 300)}>
                       {loadingStatus===REQUEST_STATUS.LOADING? <Loading/>:<Text>{loadingStatus===REQUEST_STATUS.OK?'登录成功':'请登录'}</Text>} 
                    </Button>
                    <View className='cancel-btn' hoverClass='cancel-btn-hover' hoverStayTime={500} onTap={debounce(goToHome,300)}>
                        <Text>取消登录</Text>
                    </View>
                </View>
            </View>
        </Container>
    )
}
