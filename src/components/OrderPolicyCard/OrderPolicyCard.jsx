import React from 'react'
import Taro from '@tarojs/taro'
import {View,Image,Text} from '@tarojs/components'
import Card from '../Card/Card'
import schedule from '../../assets/images/schedule.svg'
import infoIcon from '../../assets/images/info-outline.svg'
import './OrderPolicyCard.scss'

function OrderPolicyCard({className='',style={}}) {
   
    return (
        <Card className={`order-policy-card ${className}`}>
           <View className="title">
                <Image src={schedule} className='pic' />
                <Text className='text'>订单提示</Text>
            </View>
           <View className='table'>
                <View className='order-type-header text header'>
                    订单类型
                </View>
                <View className='complete-time-header text header'>
                    下单时间
                </View>
                <View className='confirm-time-header text header'>
                    确认时间
                </View>
                <View className='order-type1 text line1'>昨日房</View>
                <View className='complete-time1 text line1 center'>00:00 - 06:00</View>
                <View className='confirm-time1 text line1'>30分钟内</View>
                <View className='order-type2 text line2 center'>当日房</View>
                <View className='complete-time2 text line2'>00:00 - 09:00</View>
                <View className='confirm-time2 text line2'>10点之前</View>
                <View className='complete-time3 text line2'>09:00 - 24:00</View>
                <View className='confirm-time3 text line2'>30分钟内</View>
                <View className='order-type3 text line3 center'>非当日方</View>
                <View className='complete-time4 text line3'>00:00 - 09:00</View>
                <View className='confirm-time4 text line3'>当日11点前</View>
                <View className='complete-time5 text line3'>09:00 - 17:00</View>
                <View className='confirm-time5 text line3'>22点之前</View>
                <View className='complete-time6 text line3'>17:00 - 24:00</View>
                <View className='confirm-time6 text line3'>次日11点前</View>
           </View>
           <View className='warn'>
            <Image className='pic' src={infoIcon} />
            <Text>大部分酒店订单会立即确认，特殊情况按照以上表格时间段确认订单。</Text>
            </View>
        </Card>
    )
}

export default React.memo(OrderPolicyCard);
