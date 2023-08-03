import React from 'react'
import {View} from '@tarojs/components'
import Loading from '../ICON/Loading/Loading'
import './LoadingPage.scss'

function LoadingPage({}) {
  return (
    <View className='loading-page'>
      <Loading size='50rpx' className='loading-icon'/>
    </View>
  )
}

export default React.memo(LoadingPage)
