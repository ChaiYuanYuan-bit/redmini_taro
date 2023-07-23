import React, { useState, useEffect } from 'react'
import Taro, { useLoad } from '@tarojs/taro'
import { View, Map,CoverView } from '@tarojs/components'
import './index.scss'

export default function index() {
    const [info, setInfo] = useState({});
    const params = Taro.getCurrentInstance().router.params;
    const [showMap, setShowMap] = useState(false);

    useLoad(() => {
        const { latitude, longitude, address, name } = params;
        setInfo({
            latitude: new Number(latitude),
            longitude: new Number(longitude),
            address,
            name
        });
    })

    useEffect(() => {
        const { latitude, longitude, address, name } = info;
        if (latitude && longitude && address && name) {
            setShowMap(true);
        }
    }, [info])
    
    return (
        <View className='map-container'>
            {showMap ? <Map style={{ height: '100vh' }} type='gcj02' markers={[{
                id: 0,
                latitude: info.latitude,
                longitude: info.longitude,
                zIndex: 1,
                callout: {
                    content: info.name,
                    display: 'ALWAYS',
                    borderColor: '#fff',
                    borderRadius: 20
                }
            }]} address={info.address} latitude={info.latitude} longitude={info.longitude} name={info.name} /> : <></>}
        </View>
    )
}
