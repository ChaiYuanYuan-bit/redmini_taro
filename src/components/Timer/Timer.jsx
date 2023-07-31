import React, { useEffect, useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import { getTime } from '../../utils/util';
import sandClock from '../../assets/images/sand_clock_red.svg'
import './Timer.scss'

export default function Timer({ expireTime = null, setIsExpired, className = '', style = {} }) {
    const [_isExpired, _setIsExpired] = useState(false);
    const [timeString, setTimeString] = useState([]);
    // const [time,setTime] = useState(expire);
    useEffect(() => {
        if (!expireTime) {
            console.log('传入过期时间错误')
        }
        let timer = null;
        let currTime = parseInt(new Date().valueOf() / 1000);
        // console.log(currTime,expireTime,currTime<expireTime,expireTime-currTime)
        if (currTime < expireTime * 1) {
            let remain_time = expireTime - currTime;
            timer = setInterval(() => {
                if (_isExpired) {
                    clearInterval(timer);
                }
                else {
                    remain_time -= 1;
                    // console.log(remain_time)
                    if (remain_time <= 0) {
                        _setIsExpired(true);
                        setIsExpired(true);
                    }
                    else {
                        setTimeString(getTime(remain_time));
                    }
                }
            }, 1000);
        }
        else {
            _setIsExpired(true);
            setIsExpired(true);
        }
        return () => {
            if (timer) {
                clearInterval(timer);
            }
        }
    }, [])
    return (
        <View className={`timer ${className}`} style={{ ...style }}>
            {_isExpired ? <Text>逾期未支付</Text> : timeString.length>0 ?
            <><Image className='pic' src={sandClock} style={{height:'50rpx',width:'50rpx',marginRight:'10rpx'}}/>
            <View className='timer-text'>
            <Text className='number'>{timeString}</Text>
            {/* {timeString.map((item,index)=>(<Text key={index} className='number'>{index === timeString.length-1?item:`${item}:`}</Text>))}     */}
            </View></> : <></>}
        </View>
    )
}
