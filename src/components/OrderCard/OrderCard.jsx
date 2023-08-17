import React from 'react'
import Taro from '@tarojs/taro'
import { View, Text, Image } from '@tarojs/components'
import { debounce, getOrderStatus, queryString } from '../../utils/util'
import Card from '../Card/Card'
import arrowRight from '../../assets/images/arrow-right.svg'
import './OrderCard.scss'
import { lorem_long } from '../../constants'

function OrderCard({orderInfo}) {

    const goToRooms = (event)=>{
        event.stopPropagation();;
        Taro.navigateTo({
            url: '/pages/hotels/detail/index' + queryString(
              {
                hotel_id: orderInfo.hotel_id
              })
          });
    }

    const goToOrder = () => {
        Taro.navigateTo({
          url: '/pages/orders/detail/index' +queryString({order_id:orderInfo.order_id})
        })
      }
    return (
        <Card className='component-order-card' onTap={debounce(goToOrder,500)}>
            <View className='component-order-card-header'>
                <View className='title' onTap={debounce(goToRooms,500)}>
                    <Text className='text'>{orderInfo.hotel_name}</Text>
                    {/* <Text className='text'>{lorem_long(1)}</Text> */}
                    <Image src={arrowRight} className='icon'/>
                    </View>
                <Text className='order-status'>{getOrderStatus(orderInfo.status)}</Text>
            </View>
            <View className='component-order-card-content'>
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
                    <Text>x1</Text>
                </View>
            </View>
            <View className='component-order-card-footer'>
                <Text className='check'><Text style={{ marginRight: '10rpx' }}>入离</Text>{orderInfo.checkin}-{orderInfo.checkout}</Text>
                <Text>
                    <Text className='price'><Text className='currency'>￥</Text>{orderInfo.order_price}</Text>
                </Text>
            </View>
        </Card>
    )
}

export default React.memo(OrderCard);
