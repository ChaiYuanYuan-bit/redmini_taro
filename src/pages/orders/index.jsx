import React from 'react'
import {Tabbar,Divider,Popup  } from '@taroify/core'
import {View,ScrollView,Button,Text,Image} from '@tarojs/components'
import Loading from '../../components/ICON/Loading/Loading'
import './index.scss'

export default function index() {
  return (
    <>
<View className="orders-container">
<Popup open>内容</Popup>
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
      <Divider custom-className="loadmore" contentPosition="center"> <Text className="loading-Text" style={{marginRight:'20rpx'}}>加载中</Text><Loading size="30rpx"/></Divider>
      <Divider custom-className="loadmore" contentPosition="center"><Text  className="loading-Text">没有更多订单啦 🤐</Text></Divider>
       {/* <View hidden="{{orderList.length == 0}}" className="orders"> */}
      {/* <View hidden="{{false}}" className="orders">
         <View wx:for="{{orderList}}" wx:key>
          <View className="order" bindtap="orderDetail" data-id="{{item.orderId}}">
            <View className="order-title">
              <View className="hotel-name">{{item.hotelName}}</View>
              <View className="order-status">{{item.orderStatus}}</View>
            </View>
            <View className="order-info">
              <View className="hotel-img">
                <Image src="../../mock/home-topbg-hotel_img.jpg" mode="widFix" />
              </View>
              <View className="order-desc">
                <View className="rt-name">{{item.roomTypeName}}</View>
                <View className="date">
                  <View>入住：{{item.checkin}}</View>
                  <View>退房：{{item.checkout}}</View>
                </View>
                <View className="rt-room">共 {{item.rooms}} 间</View>
              </View>
            </View>
            <View className="order-cost">
              <View className="price"><Text>合计 </Text><Text>¥{{item.cost}}</Text></View>
              <View className="cost-btn">
                <Button>查看详情</Button>
              </View>
            </View>
          </View>
        </View>
      </View> */}
      {/* <View hidden="{{orderList.length != 0}}">
        <van-empty description="您目前暂无此类订单" />
      </View> */}
    {/* </View> */}
    {/* <View wx:else>
      <van-empty description='暂未登录，无法查询相关信息'>
        <Button className="btn" bindtap="toMy">去登录</Button>
      </van-empty>
    </View> */}
  </ScrollView >
</View>
    </>
  )
}
