import React, { useState } from 'react'
import Taro from '@tarojs/taro'
import {ScrollView,View} from '@tarojs/components'
import './Content.scss'

 function Content({className='',children,style={},innerStyle={},scrollX=false,scrollY=true,onScroll=undefined,...props}) {
  const [startP,setStartP] = useState({});
  // const [dragState];
  const handleTounchStart = () => {
    
  }

  const handleTounchMove = () => {
    
  }

  const handleTouchEnd = (event) => {
    console.log(event)
  }

  
  return (
    <ScrollView 
    className={`xhs-layout-scroll_view 
    ${className}`}
    style={{...style}}
    onScroll={onScroll||undefined} 
    scrollWithAnimation
    onTouchMove={handleTounchMove}
    onTouchEnd={handleTouchEnd}
    onTouchStart={handleTounchStart}
    // onScrollToLower={handleTounchStart}
    scrollX={scrollX||undefined}
    scrollY={scrollY||undefined}
    {...props}>
      <View className={`xhs-layout-scroll_view-inner ${className}`} style={{...innerStyle}}>
     {children}
      </View>
    </ScrollView>
  )
}

export default Content;
