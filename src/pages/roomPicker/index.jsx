import React, { useState } from 'react';
import Taro,{useLoad} from "@tarojs/taro";
import { Cell,Stepper } from '@taroify/core';
import { View,Text } from '@tarojs/components'
import './index.scss'

export default function index() {
    let pages = Taro.getCurrentPages(); // 获取当前的页面栈 
    let prevPage = pages[pages.length-2]; //  获取上一页面
    const [params,setParams] = useState({});
    useLoad(()=>{
        // console.log(Taro.getCurrentInstance().router?.params)
        let {rooms,adult,child} = Taro.getCurrentInstance().router?.params;
        setParams({rooms,adult,child});
    })
    const handleConfirm = ()=>{
        prevPage.setData({
            new_rooms:params.rooms,
            new_adult:params.adult,
            new_child:params.child
        })
        Taro.navigateBack({
            delta:1
        })
    }
  return (
    <>
    <View className='roomPicker-top'>
    <Cell.Group style={{width:"100%"}} inset title='选择客房和宾客' bordered={false}>
        <Cell title="房 间">
        <Stepper shape="circular" size="22" min={1} value={ params.rooms } onChange={(value)=>{setParams({...params,rooms:value})}} />
        </Cell>
        <Cell  title="成 人">
        <Stepper shape="circular" size="22" min={1} value={params.adult } onChange={(value)=>{setParams({...params,adult:value})}}  />
        </Cell>
        <Cell  title="小 孩">
        <Stepper shape="circular" size="22" min={0} value={params.child} onChange={(value)=>{setParams({...params,child:value})}} />
        </Cell>
    </Cell.Group>
    </View>
    <View className='roomPicker-bottom'>
        <View className='roomPicker-btn' hoverClass='roomPicker-btn-hover' hoverStayTime="200" onClick={handleConfirm}>
            <Text>确定</Text>
        </View>
    </View>
    </>
  )
}
