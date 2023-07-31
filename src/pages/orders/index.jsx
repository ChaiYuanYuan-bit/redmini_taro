import React, { useState,useEffect } from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { Tabbar, Empty } from '@taroify/core'
import { View, ScrollView, Button, Text, Image } from '@tarojs/components'
import { queryString } from '../../utils/util';
import { getOrderList } from '../../services/order';
import { REQUEST_STATUS,ORDER_STATUS } from "../../constants";
import OrderCard from '../../components/OrderCard/OrderCard';
import Divider from '../../components/Divider/Divider';
import Loading from '../../components/ICON/Loading/Loading';
import './index.scss'

export default function index() {
  const pages = Taro.getCurrentPages();
  const page = pages[pages.length - 1];
  const [tabCurr, setTabCurr] = useState('0');
  const [loginStatus, setLoginStatus] = useState(false);
  const [orderList, setOrderLst] = useState(null);
  const [orderListShow,setOrderListShow] = useState([]);
  const [getListStatus,setGetListStatus] = useState(REQUEST_STATUS.INIT);
  const [didShow,setDidShow] = useState(false);

  useLoad(() => {
    const openId = Taro.getStorageSync('openId');
    if (openId) {
      setLoginStatus(true);
    }
  })

  useDidShow(() => {
    const _tabCurr = Taro.getStorageSync('tabCurr');
    Taro.setStorageSync('tabCurr', '');
    if (_tabCurr !== undefined && _tabCurr !== '') {
      if (tabCurr !== _tabCurr) {
        setTabCurr(_tabCurr);
      }
    }
    setDidShow(true);
  })

  useEffect(() => {
    if (loginStatus && didShow) {
      loadOrderList(getListStatus,setGetListStatus);
      setDidShow(false);
    }
  }, [loginStatus,didShow])

  useEffect(()=>{
    if(orderList && orderList.length>0)
    {
      if(tabCurr === '0')
      {
        setOrderListShow(orderList);
      }
      else
      {
        let orders = orderFilter(tabCurr,orderList);
        setOrderListShow(orders);
      }
    }
  },[tabCurr,orderList])

  const loadOrderList = async (status, setStatus) => {
    if(status === REQUEST_STATUS.LOADING) return ;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        open_id:Taro.getStorageSync('openId'),
        app_id:Taro.getStorageSync('appId')
      };
      let order_list = await getOrderList(data);
      setOrderLst(order_list);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error);
    }
  }

  const goToHome = () => {
    Taro.switchTab({
      url: '/pages/index/index'
    })
  }

  const orderFilter = (type,list) => {
    let order_status;
    switch(type)
    {
      case '1':order_status = ORDER_STATUS.WAITING_PAY;break;
      case '2':order_status = ORDER_STATUS.BOOKED;break;
      case '3':order_status = ORDER_STATUS.CANCELED;break;
    }
    let new_list = list.filter(item=>{
      return item.status === order_status;
    });
    console.log(new_list)
    return new_list;
  }
  
  const createOrderList = () => {
    if(orderList === null)
    {
      return (<></>)
    }

    if(orderList.length===0)
    {
      return (<>
        <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx', position: 'absolute', bottom: '50%', right: 0, left: 0 }} contentPosition="center">
          <Text className="loading-Text">暂时还没有订单，快去预订吧 🤐</Text>
        </Divider>
        <View className='btn' hoverClass='btn-hover' hoverStayTime={200} onTap={goToHome}>
          <Text>去预订</Text>
        </View>
        </>);
    }
    if (orderListShow.length > 0) {
      return (<View className="orders-content-inner">
        {orderListShow.map(item => (
          <OrderCard orderInfo={item} key={item.order_id} />
        ))}
      </View>)
    }
    else{
        return (<>
      <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx', position: 'absolute', bottom: '50%', right: 0, left: 0 }} contentPosition="center">
        <Text className="loading-Text">暂时还没有此类订单 🤐</Text>
      </Divider>
      </>); 
    }
  }

  return (
    <>
      <View className="orders-container">
        {loginStatus === true ? <><View className="tab-navbar">
          <Tabbar className='custom-color' value={tabCurr} onChange={(value) => { setTabCurr(value) }}>
            <Tabbar.TabItem value='0'>全部</Tabbar.TabItem >
            <Tabbar.TabItem value='1'>待付款</Tabbar.TabItem >
            <Tabbar.TabItem value='2'>已预订</Tabbar.TabItem >
            <Tabbar.TabItem value='3'>已取消</Tabbar.TabItem >
          </Tabbar>
        </View>
          <ScrollView className="orders-content" scrollY onScrollToLower="onReachBottom">
            {createOrderList()}
            {/* <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx' }} contentPosition="center"><Text className="loading-Text">没有更多订单啦 🤐</Text></Divider> */}
          </ScrollView ></> :
          <View className='order-empty-wrap'>
            <View className='btn' hoverClass='btn-hover' hoverStayTime={200}>
              <Text>去登陆</Text>
            </View>
          </View>}

      </View>
    </>
  )
}
