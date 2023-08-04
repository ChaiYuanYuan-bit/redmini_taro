import React, { useState,useEffect } from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { Tabbar, Empty } from '@taroify/core'
import { View, ScrollView, Button, Text, Image } from '@tarojs/components'
import { queryString } from '../../utils/util';
import { getOrderList } from '../../services/order';
import { updateUserInfo } from '../../services/user';
import { REQUEST_STATUS,ORDER_STATUS } from "../../constants";
import OrderCard from '../../components/OrderCard/OrderCard';
import Divider from '../../components/Divider/Divider';
import Loading from '../../components/ICON/Loading/Loading';
import LoadingPage from '../../components/LoadingPage/LoadingPage'
import Container from '../../components/Layout/Container/Container'
import Navbar from '../../components/Layout/Navbar/Navbar'
import Content from '../../components/Layout/Content/Content'
import './index.scss'

export default function index() {
  const pages = Taro.getCurrentPages();
  const page = pages[pages.length - 1];
  const [tabCurr, setTabCurr] = useState('0');
  const [loginStatus, setLoginStatus] = useState(false);
  const [refreshStatus,setRefreshStatus] = useState(REQUEST_STATUS.INIT);
  const [orderList, setOrderLst] = useState(null);
  const [orderListShow,setOrderListShow] = useState(null);
  const [pageStatus,setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [didShow,setDidShow] = useState(false);
  const [didLoad,setDidLoad] = useState(false);

  useLoad(() => {
    setDidLoad(true);
    if(Taro.getStorageSync('userInfo'))
    {
      if(!loginStatus)
      {
        setLoginStatus(true);
      }
    }
  })

  useDidShow(() => {
    let _tabCurr = Taro.getStorageSync('tabCurr');
    if(Taro.getStorageSync('userInfo'))
    {
      if(!loginStatus)
      {
        setLoginStatus(true);
      }
      if (_tabCurr !== undefined && _tabCurr !== '') {
        if (tabCurr !== _tabCurr) {
          setTabCurr(_tabCurr);
        }
        setTimeout(()=>{
          Taro.removeStorageSync('tabCurr');
        },200);
      }
      else{
        setTabCurr('0');
      }
    }
    else
    {
      if(loginStatus)
      {
        setLoginStatus(false);
      }
      if (_tabCurr !== undefined && _tabCurr !== '') {
        Taro.removeStorageSync('tabCurr');
      }
    }
    setDidShow(true);
  })

  useEffect(() => {
    if (loginStatus && didShow) {
      loadOrderList(pageStatus,setPageStatus);
      setDidShow(false);
      return;
    }
    if (loginStatus && didLoad) {
      loadOrderList(pageStatus,setPageStatus);
      setDidLoad(false);
      return;
    }
    
  }, [loginStatus,didShow,didLoad])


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

  const getUserInfo = (res)=>{
    if (res.detail?.userInfo) {
      Taro.setStorage({
        key: 'userInfo',
        data: res.detail.userInfo,
        success: () => {
          let data = formatUserInfo(res.detail.userInfo);
          updateUserInfo(data)
            .catch(err => console.log(err))
            .finally(res => {
              setTimeout(() => {
                let pages = Taro.getCurrentPages();
                let currPage = pages[pages.length - 1]; // 获取当前页面
                currPage.onLoad();
              }, 200)
            })
        }
      })
    }
  }

  const formatUserInfo = (user_info) => {
    console.log('user_info',user_info)
    let data = {
      app_id: Taro.getStorageSync('appId'),
      open_id: Taro.getStorageSync('openId'),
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
    console.log('send data',data)
    return data;
  }
  

  const loadOrderList = async (status, setStatus,_finishRefresh=null) => {
    try {
      if(status === REQUEST_STATUS.LOADING) return ;
      setStatus(REQUEST_STATUS.LOADING);
      let data = {
        open_id:Taro.getStorageSync('openId'),
        app_id:Taro.getStorageSync('appId')
      };
      let order_list = await getOrderList(data);
      setOrderLst(order_list);
      setStatus(REQUEST_STATUS.OK);
      finishRefresh(_finishRefresh);
    } catch (error) {
      finishRefresh(_finishRefresh);
      // console.log(error);
    }
  }

  const finishRefresh = (_finishRefresh)=>{
    if(_finishRefresh)
    {
      setTimeout(()=>{_finishRefresh();},500);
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
    if(!list||list.length===0)return;
    let new_list = list.filter(item=>{
      return item.status === order_status;
    });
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

    if(orderListShow === null)
    {
      return (<></>)
    }

    if (orderListShow.length > 0) {
      return (
       <>
        {orderListShow.map(item => (
          <OrderCard orderInfo={item} key={item.order_id} />
        ))}</>
      )
    }
    else{
        return (<>
      <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx', position: 'absolute', bottom: '50%', right: 0, left: 0 }} contentPosition="center">
        <Text className="loading-Text">暂时还没有此类订单 🤐</Text>
      </Divider>
      </>); 
    }
  }

  // const createOrderList = () => {
  //   if(orderList === null)
  //   {
  //     return (<></>)
  //   }

  //   if(orderList.length===0)
  //   {
  //     return (<>
  //       <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx', position: 'absolute', bottom: '50%', right: 0, left: 0 }} contentPosition="center">
  //         <Text className="loading-Text">暂时还没有订单，快去预订吧 🤐</Text>
  //       </Divider>
  //       <View className='btn' hoverClass='btn-hover' hoverStayTime={200} onTap={goToHome}>
  //         <Text>去预订</Text>
  //       </View>
  //       </>);
  //   }

  //   if(orderListShow === null)
  //   {
  //     return (<></>)
  //   }

  //   if (orderListShow.length > 0) {
  //     return (<View className="orders-content-inner">
  //       {orderListShow.map(item => (
  //         <OrderCard orderInfo={item} key={item.order_id} />
  //       ))}
  //     </View>)
  //   }
  //   else{
  //       return (<>
  //     <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx', position: 'absolute', bottom: '50%', right: 0, left: 0 }} contentPosition="center">
  //       <Text className="loading-Text">暂时还没有此类订单 🤐</Text>
  //     </Divider>
  //     </>); 
  //   }
  // }

return (
  <>
    <Container>
      <Navbar showBack={false}><Text>订单</Text></Navbar>
      <View className="tab-navbar">
            <Tabbar className='custom-color' value={tabCurr} onChange={(value) => { setTabCurr(value) }}>
              <Tabbar.TabItem value='0'>全部</Tabbar.TabItem >
              <Tabbar.TabItem value='1'>待付款</Tabbar.TabItem >
              <Tabbar.TabItem value='2'>已预订</Tabbar.TabItem >
              <Tabbar.TabItem value='3'>已取消</Tabbar.TabItem >
            </Tabbar>
          </View>
      <Content enablePullDownRefresh={pageStatus===REQUEST_STATUS.OK?true:false} onRefresh={loadOrderList} status = {refreshStatus} setStatus = {setRefreshStatus}>
        {loginStatus === true ? <>
            {pageStatus === REQUEST_STATUS.INIT || pageStatus === REQUEST_STATUS.LOADING ? <LoadingPage /> : (createOrderList())}
        </> :
          // {/* <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx' }} contentPosition="center"><Text className="loading-Text">没有更多订单啦 🤐</Text></Divider> */}

          <View className='order-empty-wrap'>
            <Button className='btn' hoverClass='btn-hover' openType='getUserInfo' onGetUserInfo={getUserInfo}>
              <Text>去登陆</Text>
            </Button>
          </View>}
      </Content>
    </Container>
  </>
)
  return (
    <>
      <View className="orders-container">
        {loginStatus === true ? <>
        <View className="tab-navbar">
          <Tabbar className='custom-color' value={tabCurr} onChange={(value) => { setTabCurr(value) }}>
            <Tabbar.TabItem value='0'>全部</Tabbar.TabItem >
            <Tabbar.TabItem value='1'>待付款</Tabbar.TabItem >
            <Tabbar.TabItem value='2'>已预订</Tabbar.TabItem >
            <Tabbar.TabItem value='3'>已取消</Tabbar.TabItem >
          </Tabbar>
        </View>
          <ScrollView className="orders-content" scrollY onScrollToLower="onReachBottom">
            {getListStatus===REQUEST_STATUS.INIT || getListStatus===REQUEST_STATUS.LOADING? <LoadingPage/>:(createOrderList())}
          </ScrollView >
          </> :
            // {/* <Divider style={{ marginLeft: '20rpx', marginRight: '20rpx' }} contentPosition="center"><Text className="loading-Text">没有更多订单啦 🤐</Text></Divider> */}
      
          <View className='order-empty-wrap'>
            <Button className='btn' hoverClass='btn-hover' openType='getUserInfo' onGetUserInfo={getUserInfo}>
              <Text>去登陆</Text>
            </Button>
          </View>}
      </View>
    </>
  )
}
