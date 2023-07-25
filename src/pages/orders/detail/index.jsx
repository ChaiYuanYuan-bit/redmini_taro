import React, { useEffect, useState } from 'react'
import Taro, { useLoad, useDidShow } from "@tarojs/taro";
import { Popup } from '@taroify/core'
import { ArrowRight, InfoOutlined } from '@taroify/icons'
import { View, ScrollView, Text, Image } from '@tarojs/components'
import { queryString, dateFomatter_dot, dateFomatter_line } from '../../../utils/util';
import Card from '../../../components/Card/Card';
import Divider from '../../../components/Divider/Divider';
import arrowIcon from '../../../assets/images/arrow-right.svg'
import './index.scss'
export default function index() {
  const [toTips, setToTips] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    if (toTips) {
      setTimeout(() => {
        setToTips(null);
      }, 200)
    }
  }, [toTips]);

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

  const makePhoneCall = (event) => {
    let phoneNumber = event.currentTarget.dataset.phone;
    Taro.makePhoneCall({
      phoneNumber,
      success: () => { console.log(phoneNumber + '拨打成功') },
      fail: () => { console.log(phoneNumber + '拨打成功') }
    })
  }

  return (
    <View className='order_detail-container'>
      <ScrollView className='order_detail-content' scrollY scrollIntoView={toTips}>
        <View className='order_detail-content-inner'>
          <View className='order_detail-order-state'>交易关闭</View>
          <View className='order_detail-order-state_dis'>用户主动取消，订单已关闭</View>
          <Card className='order_detail-order-card'>
            <View className='order_detail-order-card-header'>
              <View className='title' onTap={goToRooms}>
                <Text className='text'>三亚1 Hotel 海棠湾阳光壹酒店</Text>
                <Image src={arrowIcon} style={{width:'30rpx',height:'30rpx'}}/>
                </View>
            </View>
            <View className='order_detail-order-card-content'>
              <Image className='room-pic' src='https://pavo.elongstatic.com/i/Hotel870_470/nw_10NiMukoC2I.jpg' mode='scaleToFill' />
              <View className="room-info">
                <View className="room-name">
                  {/* {roomInfo?.room_name || ""} */}
                  费尔蒙豪华园景房
                  {/* {roomInfo?.rate_plan_name_cn || ""} */}
                </View>
                <View className="rate-plan-name">
                  {/* {roomInfo?.bed_type || ""} */}
                  （龙船体验+旅拍+免税店正价商品9.5折 ）
                </View>
              </View>
              <View className="price-area">
                <Text>￥4440</Text>
                <Text>x1</Text>
              </View>
            </View>
            <View className='order_detail-order-card-time'>
              <Text className='check'><Text style={{ marginRight: '10rpx' }}>入离日期</Text>{dateFomatter_dot(new Date())}-{dateFomatter_dot(new Date())}</Text>
              <Text>
                共3晚
              </Text>
            </View>
            <View className='order_detail-order-price'>
              <Text>
                <Text className='pay-status'>待付款：</Text>
                <Text className='price'>￥4400</Text>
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
                <Image src={arrowIcon} style={{width:'25rpx',height:'25rpx'}}/>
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
              <View className='text'><Text>阿萨德</Text></View>
            </View>
            <View className='card-cell'>
              <View className='sub-title'><Text>手机号</Text></View>
              <View className='text'><Text>1521675790</Text></View>
            </View>
            <View className='card-cell'>
              <View className='sub-title'><Text>备注</Text></View>
              <View className='text'><Text>Lorem ipsum dolor sit amet consectetur adipisicing elit. Maxime sint fuga delectus maiores alias cumque fugit ab porro? Aspernatur optio dolor veniam molestias ex mollitia temporibus tenetur ipsum libero facere!</Text></View>
            </View>
          </Card>

          <Card className='order_detail-order-info'>
            <View className="title">订单信息</View>
            <View className='card-cell'>
              <View className='sub-title'><Text>订单编号</Text></View>
              <View className='text'><Text>2021-19951-5156516-12561</Text></View>
            </View>
            <View className='card-cell'>
              <View className='sub-title'><Text>创建时间</Text></View>
              <View className='text'><Text>2024-07-23</Text></View>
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
        </View>
        <Popup
          placement="bottom"
          open={detailOpen}
          onClose={() => { setDetailOpen(false) }}
          rounded
          style={{ height: '55%' }}>
          <View className="order_detail-detail-container">
            <View className="detail-container-header">收费明细</View>
            <ScrollView className="detail-container-content" scrollY>
              <View className="line">
                <Text>房费（1间）</Text>
                <Text>￥2280</Text>
              </View>
              <Divider style={{ marginBottom: "30rpx" }} />
              {/* {
              getEachDay([searchParams.inDate, searchParams.outDate]).map(item => (
                <>
                  <View className="line">
                    <Text>房费{item}（{searchParams.rooms}间）</Text>
                    <Text>￥2280</Text>
                  </View>
                  <Divider style={{ marginBottom: "30rpx" }} />
                </>
              ))
            } */}
            </ScrollView>
            <View className="detail-container-footer"><Text>合计：￥6440</Text></View>
          </View>
        </Popup>
      </ScrollView>
    </View>
  )
}
