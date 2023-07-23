import React from 'react'
import {View} from '@tarojs/components'
import './Days.scss'

function Days({className='',style={},children}) {
  return (
    <View className='days-wraper'>
        <View className='line'></View>
        <View className='content'>{children}</View>
        <View className='line'></View>
    </View>
  )
}

export default React.memo(Days);
