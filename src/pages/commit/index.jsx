import React, { useState, useRef } from "react";
import Taro, { useLoad } from "@tarojs/taro";
import {
  View,
  ScrollView,
  Text,
  Input,
  Textarea,
  Image,
} from "@tarojs/components";
import { Stepper, Popup } from "@taroify/core";
import { ArrowDown } from "@taroify/icons";
import { REQUEST_STATUS, DEFAULT_PARAMS, DEFAULT_FORM } from "../../constants";
import { handleParams, getWeek, debounce2, getDays, getEachDay } from "../../utils/util";
import { checkMobile, checkName } from "../../utils/validate";
import Card from "../../components/Card/Card";
import Days from "../../components/ICON/Days/Days";
import Divider from "../../components/Divider/Divider";
import "./index.scss";



export default function index() {
  const params = Taro.getCurrentInstance().router.params;
  const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
  const [hotelId, setHotelId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [ratePlanId, setRatePlanId] = useState("");
  const [roomInfo, setRoomInfo] = useState({});
  const [pageStatus, setPageStatus] = useState(REQUEST_STATUS.INIT);
  const [detailOpen, setDetailOpen] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [formStatus, setFormStatus] = useState({
    name: true,
    phone: true
  })
  useLoad(() => {
    setSearchParams(handleParams(params, searchParams));
    setHotelId(params.hotel_id);
    setRoomId(params.room_id);
    setRatePlanId(params.rate_plan_id);
    setRoomInfo({
      room_name: params?.room_name || "",
      room_tags: params?.room_tags?.split(",") || [],
      room_pic: params?.room_pic?.split(",")[0] || "",
      rate_plan_name_cn: params?.rate_plan_name_cn || "",
      bed_type: params?.bed_type || "",
    });
    console.log(params);
  });

  const handleNameInput = (event) => {
    const name = event.detail.value;
    if (name === '') {
      setFormStatus({ ...formStatus, name: true });
      return;
    }
    checkName(name)
      .then((res) => {
        setForm({ ...form, guest_name: name });
        setFormStatus({ ...formStatus, name: true });
      })
      .catch(error => { console.log(error); setFormStatus({ ...formStatus, name: false }) });
  }

  const handlePhoneInput = (event) => {
    const number = event.detail.value;
    if (number === '') {
      setFormStatus({ ...formStatus, phone: true });
      return;
    }
    checkMobile(number)
      .then((res) => {
        setForm({ ...form, guest_phone: number });
        setFormStatus({ ...formStatus, phone: true });
      })
      .catch(error => { console.log(error); setFormStatus({ ...formStatus, phone: false }) });
  }

  const handleRemarkInput = (event) => {
    const value = event.detail.value;
    setForm({ ...form, guest_remark: value });
  }
  const makePhoneCall = (event) => {
    let phoneNumber = event.currentTarget.dataset.phone;
    Taro.makePhoneCall({
      phoneNumber,
      success: () => { console.log(phoneNumber + '拨打成功') },
      fail: () => { console.log(phoneNumber + '拨打成功') }
    })
  }

  const createRoomTags = (tagnum) => {
    if (tagnum == undefined) tagnum = roomInfo?.room_tags?.length;
    if (roomInfo?.room_tags?.length > 0) {
      return (
        <View className="room-card-details_features">
          {roomInfo.room_tags.map((item, index) => {
            if (index > tagnum - 1) return <></>;
            else
              return (
                <Text key={index}>
                  {index == tagnum - 1 ? item : item + "\t·\t"}
                </Text>
              );
          })}
        </View>
      );
    } else return <></>;
  };

  return (
    <View className="commit-container">
      <ScrollView scrollY className="commit-content">
        <View className="commit-content-inner">
          <Card style={{ marginBottom: "20rpx" }}>
            <View className="card-room">
              <Image
                src={roomInfo?.room_pic || ""}
                className="pic"
                mode="scaleToFill"
              ></Image>
              <View className="room-info">
                <View className="room-name">
                  {roomInfo?.room_name || ""}
                  {"\t·\t"}
                  {roomInfo?.rate_plan_name_cn || ""}
                </View>
                <View className="room-bedtype">{roomInfo?.bed_type || ""}</View>
                <View className="room-tag">{createRoomTags(3)}</View>
              </View>
              <View className="price">
                <Text>￥4440</Text>
              </View>
            </View>
            <Divider style={{ marginBottom: "30rpx" }} />
            <View className="card-cell">
              <Text className="sub-title">入离日期</Text>
              <View className="check">
                <Text>
                  {searchParams?.checkIn || ""} {getWeek(searchParams?.inDate)}-
                  {searchParams?.checkOut || ""} {getWeek(searchParams?.outDate)}
                </Text>
              </View>
              <Text className="days">共{getDays([searchParams?.inDate, searchParams?.outDate]) ?? 0}晚</Text>
            </View>
            <Divider style={{ marginBottom: "30rpx" }} />
            <View className="card-cell">
              <Text className="sub-title">房间数量</Text>
              <Stepper shape="circular" size="18" min={1} />
            </View>
            {/* <View className="check-info row">
            <Text className="date">07月18日</Text>
            <Text className="date-description">入住</Text>
            <Days className="days">1晚</Days>
            <Text className="date"> 07月19日</Text>
            <Text className="date-description">离店</Text>
          </View>
          <View className="room-info row">双床|无早餐|35m^2</View>
          <View className="warn-text">24点前退房</View> */}
          </Card>
          <Card style={{ marginBottom: "20rpx" }}>
            <View className="card-cell">
              <View className="title">入住信息</View>
            </View>
            <Divider style={{ marginBottom: "30rpx" }} />
            <View className="card-cell card-justify">
              <Text className="sub-title">住客姓名</Text>
              <Input
                className="input"
                type="text"
                placeholder="请输入住客姓名"
                onInput={debounce2(handleNameInput, 300)}
              ></Input>
              <Text style={{ display: formStatus.name ? 'none' : 'inline' }} className="invalid-text">请输入正确姓名</Text>
            </View>
            <Divider style={{ marginBottom: "30rpx" }} />
            <View className="card-cell card-justify">
              <Text className="sub-title">联系电话</Text>
              <Input
                className="input"
                type="text"
                placeholder="请输入电话号码"
                onInput={debounce2(handlePhoneInput, 300)}
              ></Input>
              <Text style={{ display: formStatus.phone ? 'none' : 'inline' }} className="invalid-text">请输入正确手机号</Text>
            </View>
          </Card>
          <Card style={{ marginBottom: "20rpx" }}>
            <View className="card-cell">
              <View className="sub-title2">
                <Text>备注</Text>
              </View>
              <Textarea
                style={{
                  backgroundColor: "whitesmoke",
                  padding: "5rpx 20rpx",
                  height: "100rpx",
                  borderRadius: "8rpx",
                  fontSize: "23rpx",
                  letterSpacing: "2rpx",
                }}
                placeholder="请输入备注"
                onInput={handleRemarkInput}
                value={form.guest_remark}
                maxlength={50}
              ></Textarea>
            </View>
          </Card>
          <Card>
            <View className="tips">
              <View className="title">预定须知</View>
              <View className="line">
                取消政策： 酒店未接单可随时退，订单确认后不可更换与取消。
              </View>
              <View className="line">
                发票规则：
                下单后如需开具发票，联系供应商由绿橙旅行社（客服电话：（
                <View
                  className="link"
                  hoverClass="link-hover"
                  hoverStayTime={200}
                  onTap={makePhoneCall}
                  data-phone='020-85187727'
                >
                  020-85187727
                </View>
                ）开具增值税电子普票，发票内容为旅游服务*代订房费，并且无法开具专票，请您确认后下单。
              </View>
            </View>
          </Card>
        </View>
      </ScrollView>
      <View className="commit-footer">
        <View className="left">
          <Text className="currency">￥</Text>
          <Text className="price">4000</Text>
          <View className="detail">
            <Text className='detail' onTap={() => { setDetailOpen(true) }}>明细</Text>
            <ArrowDown className="icon" size='18rpx' />
          </View>
        </View>
        <View className="btn" hoverClass="btn-hover" hoverStayTime={200}>
          <Text>提交订单</Text>
        </View>
      </View>
      <Popup
        placement="bottom"
        open={detailOpen}
        onClose={() => { setDetailOpen(false) }}
        rounded
        style={{ height: '55%' }}>
        <View className="detail-container">
          <View className="detail-container-header">收费明细</View>
          <ScrollView className="detail-container-content" scrollY>
            {
              getEachDay([searchParams.inDate, searchParams.outDate]).map(item => (
                <>
                  <View className="line">
                    <Text>房费{item}（{searchParams.rooms}间）</Text>
                    <Text>￥2280</Text>
                  </View>
                  <Divider style={{ marginBottom: "30rpx" }} />
                </>
              ))
            }
          </ScrollView>
          <View className="detail-container-footer"><Text>合计：￥6440</Text></View>
        </View>
      </Popup>
    </View>
  );
}
