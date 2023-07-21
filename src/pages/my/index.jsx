import React from 'react'
import Taro from '@taroify/core'
import { View, Image, ScrollView, Text, Swiper, SwiperItem } from '@tarojs/components'
import Card from '../../components/Card/Card'
import orderIcon from '../../assets/images/order.svg'
import timeIcon from '../../assets/images/time-line.svg'
import walletIcon from '../../assets/images/wallet.svg'
import avatarPng from '../../assets/images/avatar.png'
import arrowIcon from '../../assets/images/arrow-right.svg'
import Divider from '../../components/Divider/Divider'
import './index.scss'

export default function index() {
  return (
    <View className='my-container'>
      <ScrollView className='my-content' scrollY={true}>
        <View className='my-content-inner'>
          <View className='my-top-area'>
            <View className='my-top-bg'></View>
            <View className='my-top-inner'>
              <View className='my-top-info'>
                <Image src={avatarPng} className='avatar' mode='scaleToFill'></Image>
                <View className='my-top-info-right'>
                  <Text className='username'>立即登录</Text>
                </View>
              </View>
              <Card className='my-top-personal'>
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
            <View className='little-card'>
              <Image src={orderIcon} mode='scallToFill' className='icon'></Image>
              <Text>全部订单</Text>
            </View>
            <View className='little-card'>
              <Image src={walletIcon} mode='scallToFill' className='icon'></Image>
              <Text>待付款</Text>
            </View>
            <View className='little-card'>
              <Image src={timeIcon} mode='scallToFill' className='icon'></Image>
              <Text>已预定</Text>
            </View>
          </Card>
          <Card className='my-advertise-card'>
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
          </Card>
          <Card className='my-action-card'>
            <View className='row'>
              <Text>会员中心</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View>
            <Divider/>
            <View className='row'>
              <Text>设置</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View>
            <Divider/>
            <View className='row'>
              <Text>联系客服</Text>
              <Image className='icon' src={arrowIcon} mode='scaleToFill'></Image>
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  )
}
