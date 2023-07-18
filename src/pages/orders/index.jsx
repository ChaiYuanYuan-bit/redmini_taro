import React from 'react'
import {Tabbar,Divider,Empty  } from '@taroify/core'
import {View,ScrollView,Button,Text,Image} from '@tarojs/components'
import Loading from '../../components/ICON/Loading/Loading'
import './index.scss'

export default function index() {
  return (
    <>
<View className="orders-container">
  <View className="tab-navbar">
    <Tabbar defaultValue={0} color='#797FC8' onChange={(value)=>{console.log(value)}}>
      <Tabbar.TabItem  >全部</Tabbar.TabItem >
      <Tabbar.TabItem  >已预订</Tabbar.TabItem >
      <Tabbar.TabItem  >已取消</Tabbar.TabItem >
    </Tabbar>
  </View>
  <ScrollView className="orders-content" scroll-y={true} onScrollToLower="onReachBottom">
      <View className="orders-card-area">
        <View className="order-card-wrap">
          <View className="order-card">
            <Image src="https://pavo.elongstatic.com/i/Hotel870_470/nw_J6x99BcsRG.jpg" mode="scaleToFill"></Image>
            <View className="order-info-area">
              <View className="hotel_name">地中海国际酒店</View>
              <View className="room_check">04.30-05.01</View>
              <View className="room_type">大床房（双早） 2间</View>
              <View className="order_status">已完成</View>
              <View className="total_price">
                <Text className="symble">￥</Text>
                <Text className="price">200</Text>
              </View>
              <Button className=""></Button>
            </View>
          </View>
        </View>
      </View>
      <Divider style={{marginLeft:'20rpx',marginRight:'20rpx'}} contentPosition="center"> <Text className="loading-Text" style={{marginRight:'20rpx'}}>加载中</Text><Loading size="30rpx"/></Divider>
      <Divider style={{marginLeft:'20rpx',marginRight:'20rpx'}} contentPosition="center"><Text  className="loading-Text">没有更多订单啦 🤐</Text></Divider>
  </ScrollView >
</View>
    </>
  )
}
