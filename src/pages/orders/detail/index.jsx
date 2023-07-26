import React, { useEffect, useState } from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { Popup } from '@taroify/core'
import { InfoOutlined } from '@taroify/icons'
import { View, ScrollView, Text, Image } from '@tarojs/components'
import { queryString, dateFomatter_dot, getOrderStatus } from '../../../utils/util';
import { getOrderDetail } from '../../../services/order';
import { REQUEST_STATUS } from "../../../constants";
import Card from '../../../components/Card/Card';
import Divider from '../../../components/Divider/Divider';
import arrowIcon from '../../../assets/images/arrow-right.svg'
import LoadingPage from '../../../components/LoadingPage/LoadingPage'
import './index.scss'
export default function index() {
  const params = Taro.getCurrentInstance().router.params;
  const [orderId, setOrderId] = useState('');
  const [toTips, setToTips] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [orderInfo, setOrderInfo] = useState({});
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT)
  useLoad(() => {
    setOrderId(params.order_id)
  })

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

  const loadOrderDetail = async (status, setStatus) => {
    if (status === REQUEST_STATUS.LOADING) return;
    setStatus(REQUEST_STATUS.LOADING);
    try {
      let data = {
        order_id: orderId,
        open_id: Taro.getStorageSync('openId'),
        app_id: Taro.getStorageSync('appId')
      }
      let order_detail = await getOrderDetail(data);
      setOrderInfo(order_detail);
      console.log(order_detail);
      setStatus(REQUEST_STATUS.OK);
    } catch (error) {
      setStatus(REQUEST_STATUS.ERROR);
      console.log(error);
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

  const makePhoneCall = (event) => {
    let phoneNumber = event.currentTarget.dataset.phone;
    Taro.makePhoneCall({
      phoneNumber,
      success: () => { console.log(phoneNumber + '拨打成功') },
      fail: () => { console.log(phoneNumber + '拨打成功') }
    })
  }

  const createDetail = () => {
    if (pageStatus === REQUEST_STATUS.INIT || pageStatus === REQUEST_STATUS.LOADING) {
      return (<LoadingPage />)
    }
    else if (pageStatus === REQUEST_STATUS.OK) {
      return (<>
        {/* <View className='order_detail-order-state'>交易关闭</View>
          <View className='order_detail-order-state_dis'>用户主动取消，订单已关闭</View> */}
        <Card className='order_detail-order-card'>
          <View className='order_detail-order-card-header'>
            <View className='title' onTap={goToRooms}>
              <Text className='text'>{orderInfo.hotel_name}</Text>
              <Image src={arrowIcon} style={{ width: '30rpx', height: '30rpx' }} />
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
          <View className='order_detail-order-card-time'>
            <Text className='check'><Text style={{ marginRight: '10rpx' }}>入离日期</Text>{orderInfo.checkin}-{orderInfo.checkout}</Text>
            <Text>
              共{orderInfo.price_list.length}晚
            </Text>
          </View>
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
          <View className='order_detail-order-card-footer' onTap={() => { setToTips('order_detail-tips') }}>
            <View className='text'><InfoOutlined style={{ color: "#db1f1d", marginRight: '5rpx' }} />订单确认后不可变更换与取消</View>
            <View className='icon'>
              <Text style={{ marginRight: '5rpx' }} >预定须知</Text>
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
          <View className="title">联系人信息</View>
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
          <View className="title">订单信息</View>
          <View className='card-cell'>
            <View className='sub-title'><Text>订单编号</Text></View>
            <View className='text'><Text>{orderInfo.id}</Text></View>
          </View>
          <View className='card-cell'>
            <View className='sub-title'><Text>创建时间</Text></View>
            <View className='text'><Text>{orderInfo.create_at}</Text></View>
          </View>
        </Card>

        <Card id='order_detail-tips'>
          <View className="tips">
            <View className="title">预定须知</View>
            <View className="line">
              <Text className='sub-title'>取消政策：</Text> 酒店未接单可随时退，订单确认后不可更换与取消。
            </View>
            <View className="line">
              <Text className='sub-title'>发票规则：</Text>
              下单后如需开具发票，联系供应商由绿橙旅行社（客服电话：
              <View
                className="link"
                hoverClass="link-hover"
                hoverStayTime={200}
                onTap={makePhoneCall}
                data-phone='020-85187727'
              >
                020-85187727
              </View>
              ）开具增值税电子普票，发票内容为旅游服务*代订房费，并且无法开具专票，请您确认后下单。
            </View>
          </View>
        </Card>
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
      </>)
    }
    else return (<></>);
  }


  return (
    <View className='order_detail-container'>
      <ScrollView className='order_detail-content' scrollY scrollIntoView={toTips}>
        <View className='order_detail-content-inner'>
          {createDetail()}
        </View>
      </ScrollView>
    </View>
  )
}
