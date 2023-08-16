import React, { useState } from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro"
import { View, Image, ScrollView, Text, Swiper, SwiperItem, Button } from '@tarojs/components'
import { debounce, queryString } from '../../utils/util'
import { updateUserInfo, checkUserInfo } from '../../services/user'
import Card from '../../components/Card/Card'
import orderIcon from '../../assets/images/order.svg'
import timeIcon from '../../assets/images/time-line.svg'
import walletIcon from '../../assets/images/wallet.svg'
import avatarPng from '../../assets/images/avatar.png'
import arrowIcon from '../../assets/images/arrow-right.svg'
import Divider from '../../components/Divider/Divider'
import customService from '../../assets/images/customer_service.svg'
import phone from '../../assets/images/phone.svg'
import './index.scss'

export default function index() {
  const [loginStatus, setLoginStatus] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  useLoad(() => {
    if (Taro.getStorageSync('userInfo')) {
      setUserInfo(Taro.getStorageSync('userInfo'));
      setLoginStatus(true);
    }
  })

  useDidShow(() => {
    // console.log(userInfo)
    if (checkUserInfo()) {
      if (!loginStatus) {
        setLoginStatus(true);
        setUserInfo(Taro.getStorageSync('userInfo'));
      }
    }
    else {
      if (loginStatus) {
        setUserInfo(null);
        setLoginStatus(false);
      }
    }
  })

  // const getUserInfo = (res) => {
  //   if (!loginStatus) {
  //     if (res.detail?.userInfo) {
  //       Taro.setStorage({
  //         key: 'userInfo',
  //         data: { ...res.detail.userInfo, expireTime: new Date().valueOf() },
  //         success: () => {
  //           let data = formatUserInfo(res.detail.userInfo);
  //           updateUserInfo(data)
  //             .catch(err => console.log(err))
  //             .finally(res => {
  //               setTimeout(() => {
  //                 let pages = Taro.getCurrentPages();
  //                 let currPage = pages[pages.length - 1]; // 获取当前页面
  //                 currPage.onLoad();
  //               }, 200)
  //             })
  //         }
  //       })
  //     }
  //   }
  // }

  const toLogOut = () => {
    if (loginStatus) {
      Taro.removeStorageSync('userInfo');
      setUserInfo(null);
      setLoginStatus(false);
      setTimeout(() => {
        let pages = Taro.getCurrentPages();
        let currPage = pages[pages.length - 1]; // 获取当前页面
        currPage.onLoad();
      }, 200)
    }
  }

  // const formatUserInfo = (user_info) => {
  //   console.log('user_info', user_info)
  //   let data = {
  //     app_id: Taro.getStorageSync('appId'),
  //     open_id: Taro.getStorageSync('openId'),
  //   };
  //   let { nickName, avatarUrl, gender } = user_info;
  //   if (nickName) {
  //     data.nick_name = nickName;
  //   }
  //   if (avatarUrl) {
  //     data.avatar_url = avatarUrl;
  //   }
  //   if (gender) {
  //     data.gender = gender;
  //   }
  //   console.log('update user info', data)
  //   return data;
  // }

  const goToOrders = (tabCurr) => {
    Taro.setStorageSync('refresh_orders', true);
    Taro.setStorage({
      key: 'tabCurr',
      data: tabCurr,
      success: () => {
        Taro.switchTab({
          url: '/pages/orders/index'
        })
      }
    });
  }

  const showToast = () => {
    return debounce(() => {
      Taro.showToast({
        title: '暂未开放',
        duration: 1000
      })
    }, 200)
  }

  const makePhoneCall = (event) => {
    let phoneNumber = event.currentTarget.dataset.phone;
    Taro.makePhoneCall({
      phoneNumber,
      success: () => { console.log(phoneNumber + '拨打成功') },
      fail: () => { console.log(phoneNumber + '拨打成功') }
    })
  }


  const goToSettings = () => {
    Taro.openSetting({
      success: (res) => {
        // console.log(res);
      },
      fail: (res) => {
        console.log(res);
      }
    })
  }

  const goToLogin = ()=>{
    if(!loginStatus)
    Taro.navigateTo({url:'/pages/login/index'});
  }

  const goToPolicy = () => {
    Taro.navigateTo({
      url: '/pages/my/policy/index'
    })
  }


  return (
    <View className='my-container'>
      <ScrollView className='my-content' scrollY={true}>
        <View className='my-content-inner'>
          <View className='my-top-area'>
            <View className='my-top-bg'></View>
            <View className='my-top-inner'>
              <View className='my-top-info'>
                <Image src={userInfo ? userInfo.avatarUrl : avatarPng} className='avatar' mode='scaleToFill'></Image>
                {/* <Button className='my-top-info-right' openType='getUserInfo' onTap={debounce(getUserInfo, 500)}> */}
                <Button className='my-top-info-right' onTap={debounce(goToLogin, 500)}>
                  <Text className='username'>{userInfo ? userInfo.nickName : '立即登录'}</Text>
                </Button>
              </View>
              <Card className='my-top-personal' onTap={showToast()}>
                <View className='little-card'>
                  <Text className='number'>0.00</Text>
                  <Text>余额</Text>
                </View>
                <View className='little-card'>
                  <Text className='number'>0.00</Text>
                  <Text>积分</Text>
                </View>
                <View className='little-card'>
                  <Text className='number'>0</Text>
                  <Text>优惠券</Text>
                </View>
              </Card>
            </View>
          </View>
          <Card className='my-order-card'>
            <View className='little-card' onTap={() => { goToOrders('0') }}>
              <Image src={orderIcon} mode='scallToFill' className='icon'></Image>
              <Text>全部订单</Text>
            </View>
            <View className='little-card' onTap={() => { goToOrders('1') }}>
              <Image src={walletIcon} mode='scallToFill' className='icon'></Image>
              <Text>待付款</Text>
            </View>
            <View className='little-card' onTap={() => { goToOrders('2') }}>
              <Image src={timeIcon} mode='scallToFill' className='icon'></Image>
              <Text>已预订</Text>
            </View>
          </Card>
          {/* <Card className='my-advertise-card'>
            <Swiper key={'my-action-swiper'} className='my-action-swiper' autoplay={true} circular interval={5000}>
              <SwiperItem key={1}>
                <View className='my-action-swipper-item' style={{ backgroundColor: 'black' }}></View>
              </SwiperItem>
              <SwiperItem key={2}>
                <View className='my-action-swipper-item' style={{ backgroundColor: 'white' }}></View>
              </SwiperItem>
              <SwiperItem key={3}>
                <View className='my-action-swipper-item' style={{ backgroundColor: 'red' }}></View>
              </SwiperItem>
            </Swiper>
          </Card> */}
          <Card className='my-action-card'>
            <View className='row' onTap={showToast()}>
              <Text>会员中心</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View>
            <Divider />
            <View className='row' onTap={debounce(goToSettings,300)}>
              <Text>设置</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View>
            <Divider />
            <View className='row' onTap={debounce(goToPolicy,300)}>
              <Text>酒店政策</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View>
            {loginStatus ? <View className='row' onTap={debounce(toLogOut, 500)}>
              <Text>退出登录</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View> : <></>}
            {/* <View className='row' onTap={(params) => {
              Taro.openCustomerServiceChat();
            }
            }>
              <Text>联系客服</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View> */}
          </Card>
        </View>
      </ScrollView>
      <View
        className='contact1'
        data-phone='020-85187727'
        onTap={makePhoneCall}>
        <Image className='pic' src={phone} />
      </View>
      <button
        className='contact2'
        type="primary"
        open-type="contact"
        bindcontact="handleContact"
        show-message-card="{{true}}"
        send-message-title="临时会话">
        <Image className='pic' src={customService} />
      </button>
    </View>
  )
}
