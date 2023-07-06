import { View, Text } from '@tarojs/components'
import React,{useState} from 'react';
import { useLoad } from '@tarojs/taro'
import { Button,Calendar,Cell,Popup } from "@taroify/core"
import { ArrowRight } from "@taroify/icons"
import "@taroify/icons/index.scss"
import "@taroify/core/index.scss"
// import {Cell, Button,Calendar,Overlay  } from '@nutui/nutui-react-taro';
// import {
//   Button,
//   MiniLoginButton,
//   MiniPhoneButton,
//   MiniUserButton,
// } from '@antmjs/vantui'
// import '@antmjs/vantui/lib/index.css'
import './index.scss'
function formatFullDate(date) {
  if (date) {
    return `${date.getFullYear()}/${formatDate(date)}`
  }
}

export default function Index() {
  // const [date, setDate] = useState('');
  // const [isVisible, setIsVisible] = useState(false);
  // const [dateWeek, setDateWeek] = useState('');
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState()
  const [formatValue, setFormatValue] = useState('')


  const openSwitch = () => {
    setIsVisible(true);
  }

  const closeSwitch = () => {
    setIsVisible(false);
  }

  const setChooseValue = (param) => {
    setDate(param[3]);
    setDateWeek(param[4]);
  }
  useLoad(() => {
    console.log('Page loaded.')
  })

  return (
    <View className='index'>
      <Cell
        title="选择单个日期"
        clickable
        rightIcon={<ArrowRight />}
        children={formatValue}
        onClick={() => setOpen(true)}
      />
      <Popup style={{ height: "80%" }} open={open} rounded placement="bottom" onClose={setOpen}>
        <Calendar
          type="single"
          value={value}
          onChange={setValue}
          onConfirm={(newValue) => {
            setFormatValue(formatFullDate(newValue))
            setOpen(false)
          }}
        >
          <Calendar.Footer>
            <Calendar.Button type="confirm">确定</Calendar.Button>
          </Calendar.Footer>
        </Calendar>
      </Popup>
    <Button color="primary">按钮</Button>
    {/* // <Button>默认按钮</Button>
    // <Cell title="选择单个日期" description={ date ? `${date} ${dateWeek}` : '请选择' } onClick={ openSwitch } />
    // <Calendar 
    //   visible={ isVisible }
    //   defaultValue={ date }
    //   startDate="2022-01-11"
    //   endDate="2029-11-30"
    //   onClose={ closeSwitch }
    //   onConfirm={ setChooseValue }
    // /> */}
    </View>
  )
}
