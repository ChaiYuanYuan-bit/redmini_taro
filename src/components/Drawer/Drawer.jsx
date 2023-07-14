import React from 'react'
import {View,Text,Image,ScrollView} from '@tarojs/components'
import './Drawer.scss'


function Drawer({open,setOpen,children,title}) {

  return (
    <View className='drawer-container' style={{width:open?'100%':'0',opacity:open?'100%':'0'}}>
      <View className='drawer-header'>
        <Image src = '../../assets/images/back1.svg' className='close-btn' mode='scaleToFill' onTap={()=>{setOpen(false)}}/>
        <Text className='title'>{title}</Text>
        <View></View>
        </View>
      <ScrollView className='drawer-content-container' scrollY onScroll={()=>{console.log('object')}}>
      {children}
      </ScrollView>
    </View>
  )
}

export default React.memo(Drawer);