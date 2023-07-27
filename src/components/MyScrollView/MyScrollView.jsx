import React from 'react'
import { ScrollView, View } from '@tarojs/components'
import './MyScrollView.scss'

export default function MyScrollView({ children, onReFresh, loadMore,scrollY, onScroll,loadingComponent, ...props }) {
    const handleTouchMove = (e) => {

    }

    const handleTouchStart = (e) => {

    }

    const handleTouchEnd = (e) => {

    }


    return (
        <View className='drag-update-page'>
            <View className=''>{loadingComponent||null}</View>
            <ScrollView
                scrollY={scrollY}
                onScroll={onScroll || undefined}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                {...props}>
                {children}
            </ScrollView>
        </View>
    )
}
