import React from 'react'
import Taro from '@tarojs/taro'
import {View, Image} from '@tarojs/components'
import loading from  '../../../assets/images/loading.svg'
import './Loading.scss'

function Loading({size="24rpx",style}) {
  return (
    <View className='icon-loading'>
      <Image className='loading-infinate-icon' src={loading} style={{height:size,width:size,...style}} mode='scaleToFill'/>
    </View>
  )
}

export default React.memo(Loading);
