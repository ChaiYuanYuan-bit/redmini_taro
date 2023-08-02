import React from 'react'
import { View } from '@tarojs/components'
// import Content from 
import './Container.scss'

function Container({children,...props}) {
    return (
        <View className = 'xhs-layout-container' {...props}>
            {children}
        </View>
    )
}

export default Container;
