import React from 'react'
import Taro from '@tarojs/taro'
import {ScrollView,View} from '@tarojs/components'
import './Content.scss'

 function Content() {
  return (
    <ScrollView className='xhs-layout-scroll_view' scrollX={false} scrollY={true}>
      <View className='xhs-layout-scroll_view-inner'>
      xhs-layout-scroll_view-inner
      </View>
    </ScrollView>
  )
}

export default Content;
