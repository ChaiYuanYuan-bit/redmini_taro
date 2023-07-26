import React from 'react'
import Taro from '@tarojs/taro'
import { View, Text, Image } from '@tarojs/components'
import { Steps } from "@taroify/core"
import Card from '../../../components/Card/Card'
import checkedIcon from '../../../assets/images/checked.svg'
import './index.scss'

export default function index() {
  return (
    <View className='refound-container'>
      <Card style={{ marginBottom: '20rpx' }}>
        <View className='pic-area'>
          <Image className='pic' src={checkedIcon} />
          <Text className='refound-text'>退款完成{'￥899'}</Text>
          <View className='row'>
            <Text>实际退款金额</Text>
            <Text>￥500</Text>
          </View>
          <View className='row'>
            <Text>预计到账时间</Text>
            <Text>预计0-1个工作日到账</Text>
          </View>
        </View>

      </Card>
      <Card>
        <Steps defaultValue={0} direction="vertical">
          <Steps.Step>
            <View>创建</View>
            <View>2016-07-12 12:40</View>
          </Steps.Step>
          <Steps.Step>
            <View>【城市】物流状态1</View>
            <View>2016-07-11 10:00</View>
          </Steps.Step>
          <Steps.Step>
            <View>【城市】物流状态</View>
            <View>2016-07-10 12:00</View>
          </Steps.Step>
          <Steps.Step>
            <View>快件已发货</View>
            <View>2016-07-10 09:30</View>
          </Steps.Step>
        </Steps>
      </Card>
    </View>
  )
}
