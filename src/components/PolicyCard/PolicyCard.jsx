import React, { useState, useEffect } from 'react'
import Taro from '@tarojs/taro'
import { View, Image, Text } from '@tarojs/components'
import Card from '../Card/Card'
import tipsIcon from '../../assets/images/tips.svg'
import schedule from '../../assets/images/schedule.svg'
import infoIcon from '../../assets/images/info-outline.svg'
import './PolicyCard.scss'

function PolicyCard({ style }) {
    const [number, serNumber] = useState('');

    useEffect(() => {
        if (Taro.getStorageSync('appInfo')?.phone3) {
            serNumber(Taro.getStorageSync('appInfo').phone3);
        }
    }, [Taro.getStorageSync('appInfo')?.phone3]);

    const makePhoneCall = (event) => {
        let phoneNumber = event.currentTarget.dataset.phone;
        Taro.showModal({
            title: '提示',
            content: `确定拨打售后客服（${phoneNumber}）`,
            success: function (res) {
                if (res.confirm) {
                    Taro.makePhoneCall({
                        phoneNumber,
                        success: () => { console.log(phoneNumber + '拨打成功') },
                        fail: () => { console.log(phoneNumber + '拨打成功') }
                    })
                } else if (res.cancel) {
                    console.log('用户点击取消')
                }
            }
        })
    }

    return (
        <Card className='policy-card' id='policy-card' style={{ ...style }}>
            <View className="tips">
                <View className="title">
                    <Image src={tipsIcon} className='pic' />
                    <Text className='text'>预订须知</Text>
                </View>
                <View className="line">
                    <Text className="sub-title">取消政策：</Text>
                    <View className="text"> 酒店未接单可随时退，订单确认后不可更换与取消。</View>
                </View>
                <View className="line">
                    <Text className="sub-title">商家确认：</Text>
                    <View className="text">
                        <View className='tabel-area'>
                            <View className='table'>
                                <View className='order-type-header text header'>
                                    订单类型
                                </View>
                                <View className='complete-time-header text header'>
                                    {/* 下单时间 */}支付完成时间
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
                                <View className='order-type3 text line3 center'>非当日房</View>
                                <View className='complete-time4 text line3'>00:00 - 09:00</View>
                                <View className='confirm-time4 text line3'>当日11点前</View>
                                <View className='complete-time5 text line3'>09:00 - 17:00</View>
                                <View className='confirm-time5 text line3'>22点之前</View>
                                <View className='complete-time6 text line3'>17:00 - 24:00</View>
                                <View className='confirm-time6 text line3'>次日11点前</View>
                            </View>
                        </View>
                    </View>
                </View>
                <View className="line">
                    <Text className="sub-title">发票规则：</Text>
                    <View className="text">
                        下单后如需开具发票，联系供应商由绿橙旅行社（客服电话：（
                        <View
                            className="link"
                            hoverClass="link-hover"
                            hoverStayTime={200}
                            onTap={makePhoneCall}
                            data-phone={number}
                        >
                            {number}
                        </View>
                        ）开具增值税电子普票，发票内容为旅游服务*代订房费，并且无法开具专票，请您确认后下单。
                    </View>
                </View>
            </View>
            {/* <View className="title">
                <Image src={schedule} className='pic' />
                <Text className='text'>订单提示</Text>
            </View> */}

            <View className='warn'>
                <Image className='pic' src={infoIcon} />
                <Text>大部分酒店订单会立即确认，特殊情况按照以上表格时间段确认订单。</Text>
            </View>
        </Card>
    )
}

export default React.memo(PolicyCard);
