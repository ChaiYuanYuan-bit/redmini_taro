import React, { useEffect, useState } from 'react'
import Taro from '@tarojs/taro'
import {View,Image} from '@tarojs/components'
import backIcon from '../../../assets/images/back.svg'
import './Navbar.scss'

 function Navbar({children,...props}) {
  return (
    <View className='xhs-layout-navbar' {...props} style={{
      height: Taro.navBarInfo.navBarHeight? Taro.navBarInfo.navBarHeight : null,
      paddingTop: Taro.safeTopArea ? Taro.safeTopArea : null,
      paddingRight:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:null,
      paddingLeft:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:null,
      paddingBottom: Taro.navBarInfo.menuBotton
        ? Taro.navBarInfo.menuBotton
        : null,
      }}>
      <View className='xhs-layout-navbar-inner'>
        <View className='back-btn-area'
        style={{
          width:Taro.navBarInfo.menuWith?Taro.navBarInfo.menuWith:null,
        }}>
          <Image className='btn-icon' src={backIcon} mode='scaleToFill'/>
        </View>
        <View className='title-area'>{children}</View>
        <View className='menu-area' style={{
          width:Taro.navBarInfo.menuWith?Taro.navBarInfo.menuWith:null,
        }}></View>
      </View>
    </View>
  )
}

export default React.memo(Navbar);
