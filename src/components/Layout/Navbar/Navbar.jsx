import React,{useEffect,useState} from 'react'
import Taro from '@tarojs/taro'
import {View,Image} from '@tarojs/components'
import backIcon from '../../../assets/images/back.svg'
import homeIcon from '../../../assets/images/home-fill.svg'
import { debounce } from '../../../utils/util'
import './Navbar.scss'

 function Navbar({className='',onBackTap=undefined,showBack=true,style={},bgStyle={},btnWraperStyle={},btnStyle={},titleStyle={},children,...props}) {

  const [canNavBack,setCanNavBack] = useState(true);
  const [navBarStyle,setNavBarStyle] = useState({
      height: Taro.navBarInfo.navBarHeight? Taro.navBarInfo.navBarHeight : undefined,
      paddingTop: Taro.navBarInfo.safeTop ? Taro.navBarInfo.safeTop : undefined,
      paddingRight:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:undefined,
      paddingLeft:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:undefined,
      paddingBottom: Taro.navBarInfo.safeBottom? Taro.navBarInfo.safeBottom: undefined,
      ...style
    })

  useEffect(()=>{
    let pages = Taro.getCurrentPages();
    if(pages.length <=1)
    {
      setCanNavBack(false);
    }
    //半屏适配
    if(Taro.displayHalf)
    {
      setNavBarStyle({
        height: Taro.navBarInfo.navBarHeight_Half,
        ...style
      })
    }
  },[])

  const navBack = () => {
    if(canNavBack)
    {
      Taro.navigateBack({
        delta:1
      })
    }
    else{
      Taro.switchTab({url:'/pages/index/index'})
    }
  }
  
  return (
      <View className={`xhs-layout-navbar ${className}`} {...props} style={navBarStyle}>
          {/* <View className='xhs-layout-navbar-waper' style={{...bgStyle}}></View> */}
        {/* <View className='xhs-layout-navbar-inner'style={{
          paddingTop: Taro.navBarInfo.safeTop ? Taro.navBarInfo.safeTop : undefined,
          paddingRight:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:undefined,
          paddingLeft:Taro.navBarInfo.menuRight?Taro.navBarInfo.menuRight:undefined,
          paddingBottom: Taro.navBarInfo.safeBottom? Taro.navBarInfo.safeBottom: undefined,
        }}> */}
          <View className='back-btn-area'
          style={{
            width:Taro.displayHalf?Taro.navBarInfo.menuWith_Half:Taro.navBarInfo.menuWith,
            visibility:showBack?'visible':'hidden',
            ...btnStyle
          }} onTap={onBackTap?debounce(onBackTap,500):debounce(navBack,500)}>
            <View className='btn-wraper' style={{...btnWraperStyle,visibility:'hidden'}}>
            </View>
            <Image className='btn-icon' style={{...btnStyle}} src={canNavBack?backIcon:homeIcon} mode='heightFix'/>
          </View>
          <View className='title-area' style={{...titleStyle}}>{children}</View>
          <View className='menu-area' style={{
            width:Taro.displayHalf?Taro.navBarInfo.menuWith_Half:Taro.navBarInfo.menuWith,
          }}></View>
        {/* </View> */}
      </View>
  )
}

export default Navbar;
