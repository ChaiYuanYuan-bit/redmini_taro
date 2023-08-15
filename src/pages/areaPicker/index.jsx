import React, { useState, Fragment,useEffect } from 'react';
import Taro, { useLoad } from "@tarojs/taro";
import { View,Text } from '@tarojs/components'
import { debounce } from '../../utils/util';
import { REQUEST_STATUS } from '../../constants';
import Container from '../../components/Layout/Container/Container';
import Content from '../../components/Layout/Content/Content';
import './index.scss'
import { getCityList } from '../../services/hotel';

export default function index() {
    const [cityList, setCityList] = useState({});
    const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
    const [scrollToCity,setScrollToCity] = useState(null);
    const [query,setQuery] = useState(Taro.createSelectorQuery())
    const [activeText,setActiveText] = useState('');
    const [activeIndex,setActiveIndex] = useState('');

    useEffect(()=>{
        if(activeText)
        {
            for(const key in cityList)
            {
                let flag = false;
                for(const value of cityList[key])
                {
                    if(value === activeText)
                    {
                        handleScrollTo(key);
                        flag = true;
                        break;
                    }
                }
                if(flag) break;
            }
        }
        
    },[activeText])

    useLoad(() => {
        let city_list = Taro.getStorageSync('cityList');
        if (city_list) {
            setCityList(city_list);
        }
        else {
            loadCityList();
        }
        let params = Taro.getCurrentInstance().router.params;
        if(params?.city_name)
        {
            setActiveText(params?.city_name);
        }
        else{
            setActiveText('全国');
        }
    })

    useEffect

    const loadCityList = async () => {
        if (pageStatus === REQUEST_STATUS.LOADING) return;
        setPageStatus(REQUEST_STATUS.LOADING);
        try {
            let city_list = await getCityList();
            city_list = {['全国']: ['全国'] , ...city_list};
            setCityList(city_list);
        } catch (error) {
            setPageStatus(REQUEST_STATUS.ERROR);
        }
    }

    const handleScrollTo = (text) => {
        setScrollToCity(text);
        setActiveIndex(text);
        setTimeout(()=>{
            setScrollToCity(null);
        },500);
    }

    const handleConfirm = (cityName) => {
        let pages = Taro.getCurrentPages(); // 获取当前的页面栈 
        let prevPage = pages[pages.length - 2]; //  获取上一页面
        prevPage.setData({
            update: true,
            city_name: cityName
        })
        Taro.navigateBack({
            delta: 1
        })
    }

    const createCityList = () => {
        let list = [];
        Object.keys(cityList).map((key) => (
            list.push(<Fragment key={key}>
                <View className={`index ${key===activeIndex?'index-active':''}`}  id={index}><Text>{key}</Text></View>
                <View className='city-wrapper'>
                {cityList[key].map(value => (
                    <View id={value} className={`city ${value===activeText?'active':''}`}  key={value} onTap={debounce(() => { handleConfirm(value) }, 500)} ><Text>{value}</Text></View>
                )
                )}
                </View>
            </Fragment>)
        ));
        return list;
    }

    const createIndexList = () => {
        let list = [];
        Object.keys(cityList).forEach((key) => (
            list.push(<View  id={key} className={`text ${key===activeIndex?'index-active':''}`} key={key} onTap={debounce(()=>{handleScrollTo(key);setActiveText('');},300)}>
                <Text>{key}</Text>
            </View>)
        ));
        return list;
    }
    return (
        <Container>
            <Content scrollIntoView={scrollToCity}>
                <View className='city-list'>
                    {createCityList()}
                </View>
                <View className='index-list'>
                    {createIndexList()}
                </View>
            </Content>
        </Container>
    )
}
