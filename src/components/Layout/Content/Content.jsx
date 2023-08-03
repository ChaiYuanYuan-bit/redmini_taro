import React from 'react'
import Taro from '@tarojs/taro'
import {ScrollView,View} from '@tarojs/components'
import './Content.scss'

 function Content({className,children,scrollX=false,scrollY=true,onScroll=undefined,...props}) {
  return (
    <ScrollView 
    className={`xhs-layout-scroll_view 
    ${className}`} 
    onScroll={onScroll} 
    scrollX={scrollX}
    scrollY={scrollY}
    {...props}>
      <View className='xhs-layout-scroll_view-inner'>
     {children}
      </View>
    </ScrollView>
  )
}

export default Content;
