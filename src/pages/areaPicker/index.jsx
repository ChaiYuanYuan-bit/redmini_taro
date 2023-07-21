import React, { useState } from 'react';
import Taro,{useLoad} from "@tarojs/taro";
import { AreaPicker } from '@taroify/core';
import { View,Text } from '@tarojs/components'
import { getCity, queryString } from '../../utils/util';
import { areaList } from '@vant/area-data';
import './index.scss'

export default function index() {
    let pages = Taro.getCurrentPages(); // 获取当前的页面栈 
    let prevPage = pages[pages.length-2]; //  获取上一页面
    const [area,setArea] = useState([]);
    useLoad(()=>{
        // console.log(Taro.getCurrentInstance().router?.params)
        let province = Taro.getCurrentInstance().router?.params?.province;
        let city = Taro.getCurrentInstance().router?.params?.city;
        setArea([province,city]);
        Taro.setNavigationBarTitle({title:getCity([province,city])});
    })
    const handleConfirm = ()=>{
        prevPage.setData({
            update:true,
            province:area[0],city:area[1]
        })
        Taro.navigateBack({
            delta:1
        })
        // Taro.redirectTo({url: `${path}${queryString({province:area[0],city:area[1]})}`})
    }
    const handleOnChange = (value)=>{
        setArea(value);
        const city = getCity(value);
        Taro.setNavigationBarTitle({title:city})
    }
  return (
    <>
    <View className='areaPicker-top'>
    <AreaPicker style={{width:"100%"}} depth={2} value={area} onChange={(value)=>{handleOnChange(value)}}>
        <AreaPicker.Columns children={areaList}/>
    </AreaPicker>
    </View>
    <View className='areaPicker-bottom'>
        <View className='areaPicker-btn' hoverClass='areaPicker-btn-hover' hoverStayTime="200" onClick={handleConfirm}>
            <Text>确定</Text>
        </View>
    </View>
    </>
  )
}
