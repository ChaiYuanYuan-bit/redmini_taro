import React, { useState, Fragment } from 'react';
import Taro, { useLoad } from "@tarojs/taro";
import { IndexList, Cell } from '@taroify/core';
import { debounce } from '../../utils/util';
import { REQUEST_STATUS } from '../../constants';
import Container from '../../components/Layout/Container/Container';
import Content from '../../components/Layout/Content/Content';
import './index.scss'
import { getCityList } from '../../services/hotel';

export default function index() {
    const [cityList, setCityList] = useState({});
    const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT)


    useLoad(() => {
        let city_list = Taro.getStorageSync('cityList');
        if (city_list) {
            setCityList(city_list);
        }
        else {
            loadCityList();
        }
    })

    const loadCityList = async () => {
        if (pageStatus === REQUEST_STATUS.LOADING) return;
        setPageStatus(REQUEST_STATUS.LOADING);
        try {
            let city_list = await getCityList();
            setCityList(city_list);
        } catch (error) {
            setPageStatus(REQUEST_STATUS.ERROR);
        }
    }

    const handleConfirm = (cityName) => {
        let pages = Taro.getCurrentPages(); // 获取当前的页面栈 
        let prevPage = pages[pages.length - 2]; //  获取上一页面
        prevPage.setData({
            update: true,
            city_name: encodeURI(cityName)
        })
        Taro.navigateBack({
            delta: 1
        })
    }

    const createIndexList = () => {
        let list = [];
        Object.keys(cityList).forEach((key) => (
            list.push(<Fragment key={key}>
                <IndexList.Anchor index={key} />
                {cityList[key].map(value => (
                    <Cell title={value} key={value} onClick={debounce(() => { handleConfirm(value) }, 500)} />
                )
                )}
            </Fragment>)
        ));
        return list;
    }
    return (
        <Container>
            <Content>
                <IndexList>
                    <Fragment key={'all'}>
                        <IndexList.Anchor index={'全国'} />
                        <Cell title='全国' onClick={debounce(() => { handleConfirm('') }, 500)} />
                    </Fragment>
                    {createIndexList()}
                </IndexList>
            </Content>
            {/* <View className='areaPicker-top'>
        <AreaPicker style={{width:"100%"}} depth={2} value={area} onChange={(value)=>{handleOnChange(value)}}>
            <AreaPicker.Columns children={areaList}/>
        </AreaPicker>
        </View>
        <View className='areaPicker-bottom'>
            <View className='areaPicker-btn' hoverClass='areaPicker-btn-hover' hoverStayTime="200" onClick={handleConfirm}>
                <Text>确定</Text>
            </View>
        </View> */}
        </Container>
    )
}
