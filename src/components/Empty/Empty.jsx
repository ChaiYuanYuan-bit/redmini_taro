import React from 'react';
import {View ,Image,Text} from '@tarojs/components'
import './Empty.scss'

export default function Empty({src='',style,description=undefined,...props}) {
  return (
    <View className='xhs-empty-wrapper' {...props}>
      <Image style={{width:'180rpx',height:'180rpx',...style}} src={src} mode='scaleToFill'/>
      <View className='description'><Text>{description||''}</Text></View>
    </View>
  )
}
