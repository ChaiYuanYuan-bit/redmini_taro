import rules from "./validate/rules";

//验证姓名
export const checkName = (str = "") => {
  return new Promise((resolve, reject) => {
    if (!str) {
      reject(new Error('empty name'));
    }
    else {
      if (rules.name.test(str) && !rules.invalide_name.test(str)) {
        resolve('Valid Name');
      }
      else {
        reject(new Error('Invalid Name'));
      }
    }
  });
};


//验证手机号
export const checkMobile = (str = "") => {
  return new Promise((resolve, reject) => {
    if (!str) {
      reject(new Error('empty phone number'));
    }
    else {
      if (rules.mobile.test(str)) {
        resolve('Valid Phone Number');
      }
      else {
        reject(new Error('Invalid Phone Number'));
      }
    }
  });
};


