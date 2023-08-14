import React from 'react'
import Tart from '@tarojs/taro'
import {View,ScrollView,Image,Text} from '@tarojs/components'
import Card from '../Card/Card'
import tipsIcon from '../../assets/images/tips.svg'
import './PolicyCard.scss'

function PolicyCard() {
    const makePhoneCall = (event) => {
        let phoneNumber = event.currentTarget.dataset.phone;
        Taro.makePhoneCall({
          phoneNumber,
          success: () => { console.log(phoneNumber + '拨打成功') },
          fail: () => { console.log(phoneNumber + '拨打成功') }
        })
      }
      
    return (
        <Card className='policy-card' id='policy-card'>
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
                    <Text className="sub-title">发票规则：</Text>
                    <View className="text">
                        下单后如需开具发票，联系供应商由绿橙旅行社（客服电话：（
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
            </View>
        </Card>
    )
}

export default React.memo(PolicyCard);
