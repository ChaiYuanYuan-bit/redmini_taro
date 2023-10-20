import React from 'react'
import {View,ScrollView,Image,Text} from '@tarojs/components'
import PolicyCard from '../../../components/PolicyCard/PolicyCard'
import OrderPolicyCard from '../../../components/OrderPolicyCard/OrderPolicyCard'
import './index.scss'

export default function index() {

  return (
    <View className='policy-container'>
      <ScrollView scrollY={true} scrollX={false} className='policy-content' enhanced={true} bounces={false}>
        <View className='policy-content-inner'>
        <PolicyCard/>
        {/* <OrderPolicyCard className='margin-top'/> */}
        </View>
      </ScrollView>
    </View>
  )
}
