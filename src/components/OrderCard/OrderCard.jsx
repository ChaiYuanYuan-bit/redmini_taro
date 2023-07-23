import React from 'react'
import { View, Text, Image } from '@tarojs/components'
import { ArrowRight } from "@taroify/icons";
import { dateFomatter_dot } from '../../utils/util'
import Card from '../Card/Card'
import './OrderCard.scss'

function OrderCard({onTitleTap,onTap}) {

    const handleTitleTap = (event)=>{
        event.stopPropagation();;
        onTitleTap();
    }
    return (
        <Card className='component-order-card' onTap={onTap?onTap:undefined}>
            <View className='component-order-card-header'>
                <View className='title' onTap={onTitleTap?handleTitleTap:undefined}><Text className='text'>三亚1 Hotel 海棠湾阳光壹酒店</Text><ArrowRight /></View>
                <Text className='order-status'>已取消</Text>
            </View>
            <View className='component-order-card-content'>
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
            <View className='component-order-card-footer'>
                <Text className='check'><Text style={{ marginRight: '10rpx' }}>入离</Text>{dateFomatter_dot(new Date())}-{dateFomatter_dot(new Date())}</Text>
                <Text>
                    <Text className='pay-status'>待付款：</Text>
                    <Text className='price'>￥4400</Text>
                </Text>
            </View>
        </Card>
    )
}

export default React.memo(OrderCard);
