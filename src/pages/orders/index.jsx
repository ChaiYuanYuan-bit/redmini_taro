import React,{useState} from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { Tabbar, Divider, Empty } from '@taroify/core'
import { View, ScrollView, Button, Text, Image } from '@tarojs/components'
import { queryString } from '../../utils/util';

import OrderCard from '../../components/OrderCard/OrderCard';
import Loading from '../../components/ICON/Loading/Loading'
import './index.scss'
import { useEffect } from 'react';

export default function index() {
  const pages = Taro.getCurrentPages();
  const page = pages[pages.length-1];
  const [tabCurr,setTabCurr] = useState('0');
  
  useLoad(()=>{

  })

  useDidShow(()=>{
    const _tabCurr = Taro.getStorageSync('tabCurr');
    Taro.setStorageSync('tabCurr','');
    if(_tabCurr!==undefined && _tabCurr!=='')
    {
     if(tabCurr!==_tabCurr)
     {
      setTabCurr(_tabCurr);
     }
    }
  })

  const goToRooms = () => {
    Taro.navigateTo({
      url: '/pages/details/index' + queryString(
        {
          // ...searchParams,
          // hotel_id: item.hotel_id
          hotel_id: 'd351730'
        })
    });
  };
  const goToOrder = () => {
    Taro.navigateTo({
      url: '/pages/orders/detail/index'
    })
  }
  
  return (
    <>
      <View className="orders-container">
        <View className="tab-navbar">
          <Tabbar className='custom-color' value={tabCurr} onChange={(value) => { setTabCurr(value) }}>
            <Tabbar.TabItem value='0'>全部</Tabbar.TabItem >
            <Tabbar.TabItem value='1'>待付款</Tabbar.TabItem >
            <Tabbar.TabItem value='2'>已预订</Tabbar.TabItem >
            <Tabbar.TabItem value='3'>已取消</Tabbar.TabItem > 
          </Tabbar>
        </View>
        <ScrollView className="orders-content" scrollY onScrollToLower="onReachBottom">
          <View className="orders-content-inner">
            <OrderCard onTitleTap={goToRooms} onTap={goToOrder} />
          </View>
          {/* <View className='order-empty-wrap'>
            <View className='btn' hoverClass='btn-hover' hoverStayTime={200}>
              <Text>去预定</Text>
            </View>
          </View> */}
          {/* <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx' }} contentPosition="center"> <Text className="loading-Text" style={{ marginRight: '20rpx' }}>加载中</Text><Loading size="30rpx" /></Divider> */}
          {/* <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx' }} contentPosition="center"><Text className="loading-Text">没有更多订单啦 🤐</Text></Divider> */}
        </ScrollView >
      </View>
    </>
  )
}
