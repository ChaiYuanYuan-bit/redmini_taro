import Taro from "@tarojs/taro";
import { baseUrl, subUrl,MAX_TIMEOUT } from "../constants";
import { formatTime, generateMixed } from "./util";

const createHeader = () => {
  if(!Taro.getStorageSync("token"))
  {
    return {
      "Content-Type": "application/json;charset=UTF-8"
    };
  }
  else{
    return {
      Authorization: `Bearer ` + Taro.getStorageSync("zelda_sid"),
      "Content-Type": "application/json;charset=UTF-8"
    };
  }
};

const fetchData = (params) => {
  const { url, method, data, header,max_timeout } = params;
  const defaultHeader = { "content-type": "application/json" };
  const sku = generateMixed(12);
  const uri = url;
  const startTime = new Date();
  console.log(formatTime(startTime) + " " + sku +" "+ method + " Request >| " + uri);
  return new Promise((resolve, reject) => {
    Taro.request({
      url: `${baseUrl}${subUrl}${url}`,
      header: header || defaultHeader,
      method: method || "POST",
      timeout:max_timeout||MAX_TIMEOUT,
      data:JSON.stringify(data),
      success: (response) => {
        const endTime = new Date();
        if (response.data.code!==0) {
          console.log(
            formatTime(endTime) +
              " " +
              sku +
              " " +
              method +
              " Response <| " +
              `${baseUrl}${subUrl}${url}` +
              " | access time:" +
              (endTime.getTime() - startTime.getTime()) +
              " | errorMessage:" +
              response.data.message
          );
        } else {
          console.log(
            formatTime(endTime) +
              " " +
              sku +
              " " +
              method +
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

const post = (url, data = {},max_timeout=MAX_TIMEOUT) => {
  return fetchData({
    url: url,
    header: createHeader(),
    method: `POST`,
    max_timeout,
    data,
  });
};

const put = (url, data = {},max_timeout=MAX_TIMEOUT) => {
  return fetchData({
    url: url,
    header: createHeader(),
    method: `PUT`,
    max_timeout,
    data,
  });
};

export { get, post, put };
