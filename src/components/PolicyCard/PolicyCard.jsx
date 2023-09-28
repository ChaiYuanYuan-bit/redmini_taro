import React,{useState,useEffect} from 'react'
import Taro from '@tarojs/taro'
import {View,Image,Text} from '@tarojs/components'
import Card from '../Card/Card'
import tipsIcon from '../../assets/images/tips.svg'
import './PolicyCard.scss'

function PolicyCard({style}) {
    const [number, serNumber] = useState('');

    useEffect(() => {
        if(Taro.getStorageSync('appInfo')?.phone3)
        {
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
        <Card className='policy-card' id='policy-card' style={{...style}}>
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
                            data-phone={number}
                        >
                            {number}
                        </View>
                        ）开具增值税电子普票，发票内容为旅游服务*代订房费，并且无法开具专票，请您确认后下单。
                    </View>
                </View>
            </View>
        </Card>
    )
}

export default React.memo(PolicyCard);
