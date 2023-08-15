import React, { useEffect, useState } from 'react'
import Taro, { useLoad, useDidShow,usePullDownRefresh } from "@tarojs/taro";
import { Popup, Backdrop } from '@taroify/core'
import { View, ScrollView, Text, Image } from '@tarojs/components'
import { queryString, getOrderStatus, debounce, getWeek } from '../../../utils/util';
import { getOrderDetail, refundOrder, payOrder, cancleOrder } from '../../../services/order';
import { REQUEST_STATUS, REFUND_STATUS, ORDER_STATUS, PAY_ORDER_STATUS } from "../../../constants";
import Card from '../../../components/Card/Card';
import Divider from '../../../components/Divider/Divider';
import PolicyCard from '../../../components/PolicyCard/PolicyCard'
import arrowIcon from '../../../assets/images/arrow-right.svg';
import Loading from '../../../components/ICON/Loading/Loading'
import LoadingPage from '../../../components/LoadingPage/LoadingPage'
import Timer from '../../../components/Timer/Timer';
import Container from '../../../components/Layout/Container/Container';
import Navbar from '../../../components/Layout/Navbar/Navbar';
import Content from '../../../components/Layout/Content/Content';
import infoIcon from '../../../assets/images/info-outline.svg'
import personIcon from '../../../assets/images/mine.svg'
import orderIcon from '../../../assets/images/order.svg'
import './index.scss'

export default function index() {
  const params = Taro.getCurrentInstance().router.params;
  const [orderId, setOrderId] = useState('');
  const [toTips, setToTips] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [orderInfo, setOrderInfo] = useState({});
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [payStatus, setPayStatus] = useState(PAY_ORDER_STATUS.INIT);
  const [refundStatus, setReFundStatus] = useState(REFUND_STATUS.INIT);
  const [cancelStatus, setCancelStatus] = useState(REQUEST_STATUS.INIT);
  // const [pullDownRefresh,setPullDownRefresh] = useState(false);
  const [backDropOpen, setBackDropOpen] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [refreshStatus, setRefreshStatus] = useState(REQUEST_STATUS.INIT);

  useLoad(() => {
    // console.log('params', params)
    setOrderId(params.order_id);
    // setOrderId('OD2023072710340550667361d6c301e8');
  })
  

  useDidShow(() => {
    if (payStatus === PAY_ORDER_STATUS.OK) {
      Taro.setStorageSync('refresh_orders',true);
      loadOrderDetail(pageStatus, setPageStatus);
    }
    // Taro.startPullDownRefresh({
    //   complete:(res)=>{console.log(res)}
    // });
  })

  useEffect(() => {
    if (refundStatus === REFUND_STATUS.OK || cancelStatus === REQUEST_STATUS.OK) {
      setTimeout(() => {
        Taro.setStorageSync('refresh_orders',true);
        loadOrderDetail(pageStatus, setPageStatus);
      }, 2000);
    }
  }, [refundStatus, cancelStatus])

  useEffect(() => {
    if (isExpired && orderInfo.status === ORDER_STATUS.WAITING_PAY) {
      Taro.setStorageSync('refresh_orders',true);
      goToCancleOrder(cancelStatus, setCancelStatus);
    }
  }, [isExpired])

  useEffect(() => {
    if (orderId) {
      loadOrderDetail(pageStatus, setPageStatus);
    }
  }, [orderId])

  useEffect(() => {
    if (toTips) {
      setTimeout(() => {
        setToTips(null);
      }, 200)
    }
  }, [toTips]);

  // useEffect(() => {
  //   //如果预定失败，自动退款
  //   if(orderInfo?.status === ORDER_STATUS.BOOK_FAILED)
  //   {
  //     goToReFund(refundStatus, setReFundStatus);
  //   }
  // }, [orderInfo.status])

//   useEffect(()=>{
//     if(pullDownRefresh){
//       // loadOrderDetail(pageStatus, setPageStatus,()=>{Taro.stopPullDownRefresh()});
//       setTimeout(()=>{Taro.stopPullDownRefresh();},2000)
//     }
//   },[pullDownRefresh])

//  usePullDownRefresh(()=>{
//   if(!Taro.isAndroid){
//     setPullDownRefresh(true);
//   }
//  })

  const loadOrderDetail = async (status, setStatus,_finishRefresh=null) => {
    try {
      if (status === REQUEST_STATUS.LOADING) return;
      setStatus(REQUEST_STATUS.LOADING);
      let data = {
        order_id: orderId,
        open_id: Taro.getStorageSync('openId'),
        app_id: Taro.getStorageSync('appId')
      }
      let order_detail = await getOrderDetail(data);
      setOrderInfo(order_detail);
      // console.log(order_detail);
      setStatus(REQUEST_STATUS.OK);
      finishRefresh(_finishRefresh);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
      finishRefresh(_finishRefresh);
      console.log(error);
    }
  };

  const finishRefresh = (_finishRefresh)=>{
    if(_finishRefresh)
    {
      setTimeout(()=>{_finishRefresh();},200);
    }
  }

  const onSubmit = () => {
    switch (orderInfo.status) {
      // 申请退款
      case ORDER_STATUS.PAYED: goToReFund(refundStatus, setReFundStatus); break;
      // 继续支付
      case ORDER_STATUS.WAITING_PAY: goToPay(payStatus, setPayStatus); break;
      // 预订中
      case ORDER_STATUS.BOOK_FAILED: goToReFund(refundStatus, setReFundStatus); break;
    }
  };

  const goToReFund = async (status, setStatus) => {
    if (status === REFUND_STATUS.LOADING) return;
    setStatus(REFUND_STATUS.LOADING);
    setBackDropOpen(true);
    try {
      const data = {
        app_id: Taro.getStorageSync('appId'),
        open_id: Taro.getStorageSync('openId'),
        order_id: orderId,
        reason: '用户主动申请退款',
        order_price: orderInfo.order_price
      }
      // console.log('refund data', data)
      const refund_res = await refundOrder(data);
      setStatus(REFUND_STATUS.OK);
      closeBackDrop();
      // console.log('refund success', refund_res);
    } catch (error) {
      setStatus(REFUND_STATUS.ERROR);
      closeBackDrop();
      console.log('refund error', error)
    }
  };

  const goToPay = async (status, setStatus) => {
    try {
      if (status === PAY_ORDER_STATUS.LOADING || status === PAY_ORDER_STATUS.OK) return;
      setStatus(PAY_ORDER_STATUS.LOADING);
      // setBackDropOpen(true);
      const { xhs_order_id: order_id, pay_token: payToken, yeepay_token } = orderInfo;
      const data = { orderId: order_id, payToken, payMethod: 'third', yeepay_token };
      const pay_res = await payOrder(Taro, data);
      // console.log('pay_sucess', pay_res);
      //支付成功
      setStatus(PAY_ORDER_STATUS.OK);
      setOrderId(order_res.order_id);
      // closeBackDrop();
    } catch (error) {
      //支付失败
      setStatus(PAY_ORDER_STATUS.ERROR);
      console.log('pay_error', error);
      Taro.showToast({
        title: "支付失败",
        icon: 'none'
      })
      // closeBackDrop();
    }
  };

  const goToCancleOrder = async (status, setStatus) => {
    try {
      if (status === REQUEST_STATUS.LOADING) return;
      setStatus(REQUEST_STATUS.LOADING);
      let data = {
        app_id: Taro.getStorageSync('appId'),
        open_id: Taro.getStorageSync('openId'),
        order_id: orderId
      }
      const cancel_res = await cancleOrder(data);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      console.log(error);
      setStatus(REQUEST_STATUS.ERROR);
      setTimeout(() => {
        Taro.switchTab({
          url: '/pages/orders/index'
        })
      }, 2000)
    }
  }

  const submitStatus = () => {
    if (orderInfo.status === ORDER_STATUS.WAITING_PAY) {
      if (payStatus === PAY_ORDER_STATUS.LOADING)
        return true;
      else
        return false;
    }
    if (orderInfo.status === ORDER_STATUS.PAYED || orderInfo.status === ORDER_STATUS.BOOK_FAILED) {
      if (refundStatus === REFUND_STATUS.LOADING)
        return true;
      else
        return false;
    }
  }

  const goToRooms = () => {
    Taro.navigateTo({
      url: '/pages/hotels/detail/index' + queryString(
        {
          hotel_id: orderInfo.hotel_id
        })
    });
  };

  const closeBackDrop = (time = 2000) => {
    setTimeout(() => {
      setBackDropOpen(false);
    }, time);
  }

  const again_btn = (<View
    className="btn-white"
    hoverClass="btn-white-hover"
    hoverStayTime={200}
    onTap={debounce(goToRooms, 500)}>
    <Text>再来一单</Text>
  </View>);

  const continue_btn = (<View
    className={"btn"} hoverClass={"btn-hover"}
    hoverStayTime={200}
    onTap={debounce(onSubmit, 500)}>
    {submitStatus() ? (<Loading />) : (<Text>继续支付</Text>)}
  </View>);

  const refund_btn = (<View
    className={submitStatus ? "btn-white" : "btn-white btn-white-hover"} hoverClass={submitStatus ? "" : "btn-white-hover"}
    hoverStayTime={200}
    onTap={debounce(onSubmit, 500)}>
    {submitStatus() ? (<Loading />) : (<Text>申请退款</Text>)}
  </View>);

  const clicpOrder = () => {
    Taro.setClipboardData({
      data: orderId,
      success: function (res) {
      }
    })
  }


  const createBackDropText = () => {
    if (orderInfo.status === ORDER_STATUS.PAYED || orderInfo.status === ORDER_STATUS.BOOK_FAILED) {
      switch (refundStatus) {
        case REFUND_STATUS.LOADING: return (
          <>
            <Loading size="80rpx" />
            <View className="text"> 正在申请退款</View>
          </>
        );
        case REFUND_STATUS.OK: return (<View className="text">申请成功</View>);
        case REFUND_STATUS.ERROR: return (<View className="text">申请退款失败</View>);
      }
    }
    if (orderInfo.status === ORDER_STATUS.WAITING_PAY) {
      switch (payStatus) {
        case PAY_ORDER_STATUS.LOADING: return (
          <>
            <Loading size="80rpx" />
            <View className="text"> 正在支付</View>
          </>
        );
        case PAY_ORDER_STATUS.ERROR: return (<View className="text">支付失败</View>);
        case PAY_ORDER_STATUS.OK: return (<View className="text">支付成功</View>);
      }
    }
  }

  const createFooterBtn = () => {
    switch (orderInfo.status) {
      case ORDER_STATUS.WAITING_PAY: return continue_btn;
      case ORDER_STATUS.BOOK_FAILED: return ([again_btn, refund_btn]);
      case ORDER_STATUS.PAYED: return ([again_btn, refund_btn]);
      case REFUND_STATUS.OK: return again_btn;
      default: return again_btn;
    }
  }

  const createDetail = () => {
    if (pageStatus === REQUEST_STATUS.INIT || pageStatus === REQUEST_STATUS.LOADING) {
      return (<LoadingPage />)
    }
    else if (pageStatus === REQUEST_STATUS.OK) {
      return (<>
        <View className='order_detail-order-state-area'>
          <View className='order_detail-order-state-left'>
            <View className='order_detail-order-state'>{getOrderStatus(orderInfo.status)}</View>
            {orderInfo.reason ? <View className='order_detail-order-state_dis'>{orderInfo.reason}</View> : <></>}
          </View>
          {orderInfo.order_expired_time && !isExpired && orderInfo.status === ORDER_STATUS.WAITING_PAY ? <Timer className='order_detail-order-state-timer' expireTime={orderInfo.order_expired_time} setIsExpired={setIsExpired} /> : <></>}
        </View>

        <Card className='order_detail-order-card'>
          <View className='order_detail-order-card-header'>
            <View className='title' onTap={debounce(goToRooms,500)}>
              <Text className='text'>{orderInfo.hotel_name}</Text>
              <Image src={arrowIcon} className='pic' mode='scaleToFill'/>
            </View>
          </View>
          <View className='order_detail-order-card-content'>
            <Image className='room-pic' src={orderInfo.image} mode='scaleToFill' />
            <View className="room-info">
              <View className="room-name">
                {orderInfo.room_name}
              </View>
              <View className="rate-plan-name">
                {orderInfo.rateplan_name}
              </View>
            </View>
            <View className="price-area">
              <Text>￥{orderInfo.order_price}</Text>
              <Text>x{orderInfo.num}</Text>
            </View>
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          <View className='order_detail-order-card-time'>
          <View className="card-cell">
                <Text className="sub-title">入离日期</Text>
                <View className="check">
                  <View className="check-inner">
                    <Text>
                      {orderInfo.checkin}{" "}{getWeek(new Date(orderInfo.checkin))}
                    </Text>
                    <Divider><Text className="divider-text">至</Text></Divider>
                    <Text>
                      {orderInfo.checkout}{" "}{getWeek(new Date(orderInfo.checkout))}
                    </Text>
                  </View>
                </View>
                <Text className="days">共{orderInfo?.price_list?.length||''}晚</Text>
              </View>
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          <View className='order_detail-order-price'>
            <Text>
              <Text className='pay-status'>{getOrderStatus(orderInfo.status)}</Text>
              <Text className='price'>￥{orderInfo.order_price}</Text>
            </Text>
          </View>
          <View className='order_detail-order-detail' onTap={() => { setDetailOpen(true) }}>
            <Text>
              查看明细
            </Text>
          </View>
          <View className='order_detail-order-card-footer' onTap={() => { setToTips('policy-card') }}>
            <View className='text'><Image style={{ width: '25rpx', height: '25rpx', marginRight: '5rpx' }} src={infoIcon} />订单确认后不可更改或取消</View>
            <View className='icon'>
              <Text style={{ marginRight: '5rpx' }} >预订须知</Text>
              <Image src={arrowIcon} style={{ width: '25rpx', height: '25rpx' }} />
            </View>
          </View>
        </Card>

        {/* <Card className='order_detail-refund-info'>
          <View className='refund-left'>
          <View className='text'><Text>（龙船体验+旅拍+免税店正价商品9.5折 ）</Text></View>
              <View className='sub-title'><Text>查看详情</Text></View>
              <View className='sub-title'><Text>查看退款明细</Text></View>
          </View>
            <View className='refund-right'>
              <View className='deadline-desc'>截至预约时间</View>
              <View  className='deadline-time'>{dateFomatter_line(new Date())}</View>
              <View className='refund-btn' hoverClass='refund-btn-hover' hoverStayTime={200}><Text>退款</Text></View>
            </View>
          </Card> */}

        <Card className='order_detail-guest-info'>
          <View className="title">
            <Image src={personIcon} className='pic' />
            <Text>联系人信息</Text>
          </View>
          <View className='card-cell'>
            <View className='sub-title'><Text>姓名</Text></View>
            <View className='text'><Text>{orderInfo.name}</Text></View>
          </View>
          <View className='card-cell'>
            <View className='sub-title'><Text>手机号</Text></View>
            <View className='text'><Text>{orderInfo.phone}</Text></View>
          </View>
          <View className='card-cell'>
            <View className='sub-title'><Text>备注</Text></View>
            <View className='text'><Text>{orderInfo.note}</Text></View>
          </View>
        </Card>

        <Card className='order_detail-order-info'>
          <View className="title">
            <Image src={orderIcon} className='pic' />
            <Text className='text'>订单信息</Text>
          </View>
          <View className='card-cell'>
            <View className='sub-title'><Text>订单编号</Text></View>
            <View className='text'><Text  onTap={debounce(clicpOrder,500)} className='text-order' style={{ userSelect: 'text' }}>{orderInfo.order_id}</Text></View>
            {/* <View className='text text-order' onTap={clicpOrder}><Text style={{ userSelect: 'text' }}>Lorem ipsum dolor sit amet consectetur adipisicing elit. Sapiente quae ratione placeat voluptatibus aperiam corrupti, ullam aliquid. Doloribus sint repudiandae quod, suscipit corrupti inventore aliquid blanditiis, expedita, ipsam officiis maiores?</Text></View> */}
            <View className='clip' onTap={debounce(clicpOrder,500)}>复制</View>
          </View>
          <View className='card-cell'>
            <View className='sub-title'><Text>创建时间</Text></View>
            <View className='text'><Text style={{ userSelect: 'text' }}>{orderInfo.create_at}</Text></View>
          </View>
          {orderInfo.pay_time ? <>
            <View className='card-cell'>
              <View className='sub-title'><Text>支付时间</Text></View>
              <View className='text'><Text style={{ userSelect: 'text' }}>{orderInfo.pay_time}</Text></View>
            </View></> : <></>}
        </Card>
        <PolicyCard/>
        <Popup
          placement="bottom"
          open={detailOpen}
          onClose={() => { setDetailOpen(false) }}
          rounded
          style={{ height: '55%' }}>
          <View className="order_detail-detail-container">
            <View className="detail-container-header">收费明细</View>
            <ScrollView className="detail-container-content" scrollY>
              {
                orderInfo.price_list.map(item => (
                  <>
                    <View className="line">
                      <Text>房费{item.date}（{item.num}间）</Text>
                      <Text>￥{item.real_price}</Text>
                    </View>
                    <Divider style={{ marginBottom: "30rpx" }} />
                  </>
                ))
              }
            </ScrollView>
            <View className="detail-container-footer"><Text>合计：￥{orderInfo.order_price}</Text></View>
          </View>
        </Popup>
        <Backdrop open={backDropOpen} closeable={!submitStatus()} closeBackDrop={setBackDropOpen}>
          <View className="popup-submit-content-wrapper">
            <View className="popup-submit-inner">
              {createBackDropText()}
            </View>
          </View>
        </Backdrop>
      </>)
    }
    else return (<></>);
  }

  return (
    <Container>
      <Navbar><Text>订单详情</Text></Navbar>
      <Content
      scrollIntoView={toTips}
      enablePullDownRefresh={pageStatus===REQUEST_STATUS.OK?true:false} 
      onRefresh={loadOrderDetail}
      status = {refreshStatus}
      setStatus = {setRefreshStatus}
      >
      {createDetail()}
      </Content>
      <View className='order_detail-footer' style={{ paddingBottom: Taro.safeBottomArea ? Taro.safeBottomArea : '40rpx' }}>
        {createFooterBtn()}
      </View>
    </Container>
  )
  return (
    <View className='order_detail-container'>
      <ScrollView className='order_detail-content' scrollY={true} scrollIntoView={toTips} scrollX={false}>
        <View className='order_detail-content-inner'>
          {createDetail()}
        </View>
      </ScrollView>
      <View className='order_detail-footer' style={{ paddingBottom: Taro.safeBottomArea ? Taro.safeBottomArea : '40rpx' }}>
        {createFooterBtn()}
      </View>
    </View>
  )
}
