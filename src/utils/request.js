import Taro from "@tarojs/taro";
import { baseUrl, subUrl,MAX_TIMEOUT } from "../constants";
import { formatTime, generateMixed } from "./util";

const createHeader = () => {
  return {
    Authorization: `Bearer ` + wx.getStorageSync("zelda_sid"),
    "Content-Type": "application/json;charset=UTF-8",
  };
};

const fetchData = (...params) => {
  const { url, method, data, header } = params[0];
  const defaultHeader = { "content-type": "application/json" };
  const sku = generateMixed(12);
  const uri = url;
  const startTime = new Date();
  console.log(formatTime(startTime) + " " + sku + " Request >| " + uri);
  return new Promise((resolve, reject) => {
    Taro.request({
      url: `${baseUrl}${subUrl}${url}`,
      header: header || defaultHeader,
      method: method || "POST",
      timeout:MAX_TIMEOUT,
      data,
      success: (response) => {
        const endTime = new Date();
        if (response.data.errorMessage) {
          console.log(
            formatTime(endTime) +
              " " +
              sku +
              " Response <| " +
              uri +
              " | access time:" +
              (endTime.getTime() - startTime.getTime()) +
              " | errorMessage:" +
              response.data.errorMessage
          );
        } else {
          console.log(
            formatTime(endTime) +
              " " +
              sku +
              " Response <| " +
              uri +
              " | access time:" +
              (endTime.getTime() - startTime.getTime())
          );
        }
        resolve(response);
      },
      fail: (err) => {
        reject(err);
      },
    });
  });
};

const get = (url) => {
  return fetchData({
    url: url,
    header: createHeader(),
    method: `GET`,
  });
};

const post = (url, data = {}) => {
  return fetchData({
    url: url,
    header: createHeader(),
    method: `POST`,
    data,
  });
};

const put = (url, data = {}) => {
  return fetchData({
    url: url,
    header: createHeader(),
    method: `PUT`,
    data,
  });
};

export { get, post, put };
