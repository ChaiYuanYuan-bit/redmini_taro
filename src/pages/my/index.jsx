import React, { useState } from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro"
import { View, Image, ScrollView, Text, Swiper, SwiperItem, Button } from '@tarojs/components'
import { Popup } from '@taroify/core'
import { debounce } from '../../utils/util'
import { checkUserInfo, getAppInfo } from '../../services/user'
import Card from '../../components/Card/Card'
import orderIcon from '../../assets/images/order.svg'
import timeIcon from '../../assets/images/time-line.svg'
import walletIcon from '../../assets/images/wallet.svg'
import avatarPng from '../../assets/images/avatar.png'
import arrowIcon from '../../assets/images/arrow-right.svg'
import Divider from '../../components/Divider/Divider'
import customService from '../../assets/images/chat.svg'
import phone from '../../assets/images/phone-line.svg'
import './index.scss'

export default function index() {
  const [loginStatus, setLoginStatus] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [phoneDetail, setPhoneDetail] = useState(false);
  const [appInfo, setAppInfo] = useState(null)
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
    if(!appInfo)
    {
      if (Taro.getStorageSync('AppInfo')) {
        setAppInfo(Taro.getStorageSync('AppInfo'));
      }
      else {
        loadAppInfo();
      }
    }
  })

  const loadAppInfo = async () => {
    try {
      let app_id = Taro.getStorageSync('appId');
      let info = await getAppInfo(app_id);
      Taro.setStorageSync('appInfo', info);
      setAppInfo(info);
    } catch (error) {
      console.log(error)
    }
  }

  const toLogOut = () => {
      Taro.showModal({
        title:'确定退出登录',
        success:(res)=>{
          if(res.confirm)
          {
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
      })
    }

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
        icon:'none',
        duration: 1000
      })
    }, 200)
  }

  const makePhoneCall = (phoneNumber) => {
    setPhoneDetail(false);
    Taro.makePhoneCall({
      phoneNumber,
      success: () => { console.log(phoneNumber + '拨打成功') },
      fail: () => { console.log(phoneNumber + '拨打成功') }
    })
  }

  const clicpOrder = (phoneNumber) => {
    
    Taro.setClipboardData({
      data: phoneNumber,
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

  const goToLogin = () => {
    if (!loginStatus)
      Taro.navigateTo({ url: '/pages/login/index' });
  }

  const goToPolicy = () => {
    Taro.navigateTo({
      url: '/pages/my/policy/index'
    })
  }


  return (
    <View className='my-container'>
      <ScrollView className='my-content' scrollY={true} enhanced={true} bounces={false}>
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
            <View className='row' onTap={debounce(goToSettings, 300)}>
              <Text>设置</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View>
            <Divider />
            <View className='row' onTap={debounce(goToPolicy, 300)}>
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
      <Popup
        placement={'bottom'}
        style={{ height: "200rpx", padding: '20rpx 0 40rpx 0' }}
        open={phoneDetail}
        closeable={true}
        onClose={() => { setPhoneDetail(false) }}>
        <View className="phone-area">

          {appInfo?.phone1 ? 
          <View 
          className='phone' 
          hoverClass='phone-hover' 
          hoverStayTime={500} 
          onTap={() => { makePhoneCall(appInfo.phone1) }}>
            <Text>日常客服电话（<Text className='number' onTap={(e)=>{e.stopPropagation();clicpOrder(appInfo.phone1)}}>{appInfo.phone1}</Text>）</Text>
            </View> : <View className='phone'>这里什么都没有哦🤐</View>}

          {appInfo?.phone2 ? 
          <View className='phone' 
          hoverClass='phone-hover' 
          hoverStayTime={200} 
          onTap={() => { makePhoneCall(appInfo.phone2) }}>
            <Text>紧急联系人电话（<Text className='number' onTap={(e)=>{e.stopPropagation();clicpOrder(appInfo.phone2)}}>{appInfo.phone2}</Text>）</Text>
            </View> : <></>}
        </View>
      </Popup>
      <View
        className='contact1'
        hoverClass='contact1-hover'
        hoverStayTime={300}
        data-phone='020-85187727'
        onTap={() => { setPhoneDetail(true) }}>
        <Image className='pic' src={phone} />
      </View>
      <button
        className='contact2'
        hoverClass='contact2-hover'
        hoverStayTime={300}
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
