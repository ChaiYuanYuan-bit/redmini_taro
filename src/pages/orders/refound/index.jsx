import React from 'react'
import Taro from '@tarojs/taro'
import { Checked } from '@taroify/icons'
import {View,Text,Image} from '@tarojs/components'
import Card from '../../../components/Card/Card'
import './index.scss'

export default function index() {
  return (
    <View className='refound-container'>
      <Card style={{marginBottom:'20rpx'}}>
        <View className='pic-area'>
        <Checked size='100' color='#1AAD19'/>
        </View>
        <View className='row'>
            <Text>实际退款金额</Text>
            <Text>￥500</Text>
        </View>
        <View className='row'>
            <Text>预计到账时间</Text>
            <Text>预计0-1个工作日到账</Text>
        </View>
      </Card>
      <Card>

      </Card>
    </View>
  )
}
