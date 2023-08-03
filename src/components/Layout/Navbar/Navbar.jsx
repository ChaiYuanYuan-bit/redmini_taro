import React, { useEffect, useState } from 'react'
import Taro from '@tarojs/taro'
import {View,Image} from '@tarojs/components'
import backIcon from '../../../assets/images/back.svg'
import { debounce } from '../../../utils/util'
import './Navbar.scss'

 function Navbar({className='',showBack=true,style={},bgStyle={},btnWraperStyle={},btnStyle={},titleStyle={},children,...props}) {
  // console.log(Taro.navBarInfo)
  const navBack = () => {
    Taro.navigateBack({
      delta:1
    })
  }
  
  return (
      <View className={`xhs-layout-navbar ${className}`} {...props} style={{
        height: Taro.navBarInfo.navBarHeight? Taro.navBarInfo.navBarHeight : null,
        ...style
        }}>
          <View className='xhs-layout-navbar-waper' style={{...bgStyle}}></View>
        <View className='xhs-layout-navbar-inner'style={{
          paddingTop: Taro.navBarInfo.safeTop ? Taro.navBarInfo.safeTop : null,
          paddingRight:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:null,
          paddingLeft:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:null,
          paddingBottom: Taro.navBarInfo.safeBottom? Taro.navBarInfo.safeBottom: null,
        }}>
          <View className='back-btn-area'
          style={{
            width:Taro.navBarInfo.menuWith?Taro.navBarInfo.menuWith:null,
            visibility:showBack?'visible':'hidden',
            ...btnStyle
          }} onTap={debounce(navBack,500)}>
            <View className='btn-wraper' style={{...btnWraperStyle,visibility:'hidden'}}>
            </View>
            <Image className='btn-icon' style={{...btnStyle}} src={backIcon} mode='scaleToFill'/>
          </View>
          <View className='title-area' style={{...titleStyle}}>{children}</View>
          <View className='menu-area' style={{
            width:Taro.navBarInfo.menuWith?Taro.navBarInfo.menuWith:null,
          }}></View>
        </View>
      </View>
  )
}

export default React.memo(Navbar);
