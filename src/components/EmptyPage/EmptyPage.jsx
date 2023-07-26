import React from 'react'
import {View} from '@tarojs/components'
import './EmptyPage.scss'

function EmptyPage({children}) {
  return (
    <View className='empty-page'>
      {children}
    </View>
  )
}

export default React.memo(EmptyPage)
