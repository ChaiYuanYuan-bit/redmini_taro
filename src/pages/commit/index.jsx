import React, { useState } from "react";
import Taro, { useLoad } from "@tarojs/taro";
import {
  View,
  ScrollView,
  Text,
  Input,
  Textarea,
  Image,
} from "@tarojs/components";
import { Stepper, Cell, Button } from "@taroify/core";
import Card from "../../components/Card/Card";
import Days from "../../components/ICON/Days/Days";
import Divider from "../../components/Divider/Divider";
import "./index.scss";
import { REQUEST_STATUS,DEFAULT_PARAMS } from "../../constants";
import { handleParams } from "../../utils/util";

export default function index() {
    const params = Taro.getCurrentInstance().router.params;
    const [searchParams, setSearchParams] = useState(DEFAULT_PARAMS);
    const [hotelId,setHotelId] = useState('');
    const [roomId,setRoomId] = useState('');
    const [ratePlanId,setRatePlanId] =useState('');
    const [roomInfo,setRoomInfo] = useState({});
    const [pageStatus,setPageStatus] =useState(REQUEST_STATUS.INIT);
  useLoad(()=>{
    setSearchParams(handleParams(params, searchParams));
    setHotelId(params.hotel_id);
    setRoomId(params.room_id);
    setRatePlanId(params.rate_plan_id);
    setRoomInfo({
        room_name:params.room_name,
        room_tags:params.room_tags.split(','),
        room_pic:params.room_pic.split(',')[0],
        rate_plan_name_cn:params.rate_plan_name_cn,
    })
    console.log(params)
  });

  const createRoomTags = (tagnum) => {
    if(tagnum==undefined)
        tagnum = roomInfo?.room_tags?.length;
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
        <Card style={{ marginBottom: "20rpx" }}>
          <View className="card-room">
            <Image
              src={roomInfo?.room_pic||''}
              className="pic"
              mode="scaleToFill"
            ></Image>
            <View className="room-info">
              <View className="room-name">{roomInfo?.room_name||''}{'\t·\t'}{roomInfo?.rate_plan_name_cn||''}</View>
              <View className="room-bedtype">{roomInfo?.bed_type||''}</View>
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
              <Text>07月18日 今天-07月19日 周五</Text>
            </View>
            <Text className="days">共3晚</Text>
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
              maxlength={10}
            ></Input>
            {/* <Manager /> */}
          </View>
          <Divider style={{ marginBottom: "30rpx" }} />
          <View className="card-cell card-justify">
            <Text className="sub-title">联系电话</Text>
            <Input
              className="input"
              type="text"
              placeholder="请输入电话号码"
              maxlength={10}
            ></Input>
            {/* <PhoneCircle /> */}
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
              >
                020-85187727
              </View>
              ）开具增值税电子普票，发票内容为旅游服务*代订房费，并且无法开具专票，请您确认后下单。
            </View>
          </View>
        </Card>
      </ScrollView>
      <View className="commit-footer">
        <View className="price"></View>
        <View className="btn" hoverClass="btn-hover" hoverStayTime={200}>
          <Text>提交订单</Text>
        </View>
      </View>
    </View>
  );
}
