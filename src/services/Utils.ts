import { bookingStatusList, externalPalette, upfrontType } from "../constants";
import * as _ from "lodash";
import { v4 as uuidv4 } from 'uuid';

export class Utils {
  // Validates email //
  static validateEmail = (email: string) => {
    const re = /^((^<>()[\]\\.,;:\s@"]+(\.[^<>()\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
  };

  // Validates name //
  static validateName = (name: string) => {
    const re = /^[a-z ,.'-]+$/i;
    return re.test(String(name));
  };

  // Not allow white spaces //
  static validatehiteSpaces = (name: string) => {
    const re = /^\s+$/;
    return re.test(String(name));
  };

  // Validates string cointain Alphanumeric //
  static validateAlphaNumeric = (string: string) => {
    const re = /\w/;
    return re.test(String(string));
  };

  // Validate string only cointain alphabets //
  static validateAlphabets = (string: string) => {
    const re = /^[A-Za-z]+$/;
    return re.test(String(string));
  };

  // validate string is not more than 300 characters //
  static validateCharacterSize300 = (string: any) => {
    const length = string && string.length;
    if (length > 10 && length < 300) {
      return true;
    }
    return false;
  };

  // validate string length less than 10 //
  static validateMinLength10 = (string: any) => {
    const length = string && string.length;
    if (length > 10) {
      return true;
    }
    return false;
  };

  // Minimum eight characters, at least one letter, one number and one special character://
  static validatePassword = (password: string) => {
    const re = /"^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$"/;
    return re.test(String(password));
  };

  // Validation for 2 digit number //
  static validationTwodigit = (num: number) => {
    if (num < 10 && num > 0 && num.toString().length < 2) {
      return true;
    }
    return false;
  };

  // Validation for hall number //
  static validationHallNo = (num: number) => {
    if (num < 4 && num > 0 && num.toString().length < 2) {
      return true;
    }
    return false;
  };

  // Validation for 3 digit number //
  static validationThreedigit = (num: number) => {
    if (num < 100 && num > 0 && num.toString().length < 3) {
      return true;
    }
    return false;
  };

  // Validation for asset id //
  static validationAssetId = (num: number) => {
    if (num < 1000 && num > 0 && num.toString().length < 4) {
      return true;
    }
    return false;
  };

  // only check its not null or undefined //
  static requiredValidation = (test: any) => {
    if (test === '' || test === undefined) {
      return true;
    }

    return false;
  };

  // word limit of 50 world//
  static wordLimit = (test: string) => {
    const re = /^.{5,100}$/;
    return re.test(String(test));
  };

  // deskno validation //
  static isValidDeskNo(deskNo: any) {
    let val = false;

    const splitString = deskNo.split(':');

    if (splitString.length !== 2) {
      return false;
    }
    val = this.validDeskNo(splitString[0], splitString[1]);

    return val;
  }

  static validDeskNo(hall: string, desk: string) {
    const object = new Object('HALL');
    if (hall.length > 4 && hall.substring(0, 4).toLowerCase() === 'hall'
      && parseInt(hall.substring(4)) > 0 && desk.length > 4
      && desk.substring(0, 4).toLowerCase() === 'desk' && parseInt(desk.substring(4)) > 0) {
      return true;
    }
    return false;
  }

  // enter key check //
  static enterCheck(str: string) {
    for (let i = 0; i < str.length; i++) {
      if (str[i] === '\n' || str[i] === '\r') {
        return true;
      }
    }
  }

  // browser check //
  static checkBrowser() {
    if ((navigator.userAgent.indexOf("Opera") || navigator.userAgent.indexOf('OPR')) != -1) {
      return false;
    } else if (navigator.userAgent.indexOf("Edg") != -1) {
      return false;
    } else if (navigator.userAgent.indexOf("Chrome") != -1) {
      return false;
    } else if (navigator.userAgent.indexOf("Safari") != -1) {
      return false;
    } else if (navigator.userAgent.indexOf("Firefox") != -1) {
      return false;
    } else {
      return true;
    }
  }

  // localstorage service
  static localstorage = (type: 'get' | 'set', name: string, value?: any) => {
    if (type === 'get') {
      const res = localStorage.getItem(name);
      if (res) {
        return JSON.parse(res);
      }
    } else if (type === 'set') {
      const value1 = JSON.stringify(value);
      if (typeof value1 === 'string') {
        localStorage.setItem(name, value1);
        return true;
      }
    }
  };

  static getTimeInMinutes = (hour: any, min: any) => {
    const minutes = (hour * 60) + min;
    return minutes;
  }

  static getHH = (timeMin) => {
    const hours = (timeMin / 60);
    const rhours = Math.floor(hours);
    return rhours;
  };

  static getMM = (timeMin) => {
    const hours = (timeMin / 60);
    const rhours = Math.floor(hours);
    const minutes = (hours - rhours) * 60;
    let rminutes = Math.round(minutes);
    return rminutes;
  };

  static getHHMMA = (timeMin) => {
    let hour = Utils.getHH(timeMin);
    let minute: any = Utils.getMM(timeMin);
    if (minute === 0) {
      minute = '00';
    }
    if (hour === 12) {
      return `${hour}:${minute} PM`;
    } else if (hour > 12) {
      return `${hour - 12}:${minute} PM`;
    } else if (hour === 0) {
      return `12:${minute} AM`;
    } else if (hour < 12) {
      return `${hour}:${minute} AM`;
    }
  };

  // get rounded price upto n decimal
  static getRoundedPrice = (number: number, decimal: number) => {
    const factorOfTen = Math.pow(10, decimal);
    return Math.round(number * factorOfTen) / factorOfTen;
  };

  // format price to 2 decimal places
  static formatPrice = (num) => {
    return (Math.round(num * 100) / 100).toFixed(2);
  };

  // get Boolean Value
  static getBoolean = (value) => {
    if (value === 'true' || value === true) {
      return true;
    } else if (value === 'false' || value === false) {
      return false;
    }
  };

  static getFeeCalData = (item: any, promoCode?: any, customerDetails?: any, giftCode?: any, giftAmount?: any, giftTrans?: number, fullPaymentFlag?: any) => {
    console.log('bookingD Utils', item)
    const data: any = { items: [] };
    const itemData: any = {};
    let totalGuests = item.totalGuests;
    if (promoCode) {
      data.promoCode = promoCode;
    }
    if (giftCode) {
      data.giftCardCode = giftCode;
      data.giftCardAmount = parseFloat(giftAmount);
      data.giftTransaction = giftTrans;
    }
    if (item.planType === 'PER_HOUR' && item.guests && item.guests[1] && item.guests[1].count) {
      totalGuests = totalGuests + item.guests[1].count;
    }
    itemData.businessId = item.businessId;
    itemData.outletId = item.outletId;
    itemData.planId = item.serviceItemId;
    itemData.bookingId = item.bookingId;
    itemData.depositDetails = item.paymentDetails && item.paymentDetails.depositDetails;
    itemData.processingFeeDetails = item.paymentDetails && item.paymentDetails.processingFeeDetails;
    if (fullPaymentFlag && fullPaymentFlag !== 'false') {
      itemData.depositDetails.upfrontDepositStatus = false;
    }
    itemData.addon = [];
    item.addonItems && item.addonItems.forEach((addonItem: any) => {
      let taxAmount = 0;
      if (addonItem.taxPer) {
        taxAmount = this.getRoundedPrice((addonItem.amount * addonItem.taxPer) / 100, 2);
      }
      if (addonItem.taxFlat) {
        taxAmount = taxAmount + (addonItem.taxFlat * addonItem.count);
      }
      itemData.addon.push({
        amount: addonItem.amount,
        tax: taxAmount,
        itemId: addonItem.itemId,
        count: addonItem.count
      })
    });
    itemData.depositAmounts = { ...item.paymentDetails.depositAmounts };
    if (item.paymentDetails.giftCardDetails) {
      itemData.giftCardDetails = item.paymentDetails.giftCardDetails;
    }
    if (promoCode && ((item.paymentDetails.giftCardDetails && item.paymentDetails.giftCardDetails.length) || itemData.depositAmounts.isGiftCardApplied)) {
      itemData.giftCardDetails = [];
      itemData.depositAmounts.isGiftCardApplied = false;
    }
    itemData.dealConfig = {
      service: item.serviceCategory,
      planType: item.planType,
      totalGuests: totalGuests,
      slot: item.slot
    }
    itemData.isExtraGuest = true;
    data.isWaitList = item.isWaitList;
    data.source = 'frontDesk';
    data.paymentStatus = item.paymentDetails.status;
    data.customerDetails = customerDetails;
    data.bookingId = item.bookingId;
    data.items.push(itemData);
    return data;
  }

  // check if value is undefined or negative
  static checkNegative = (value: number) => {
    if (value === 0 || value > 0) {
      return false;
    }
    return true;
  }

  //get camel case
  static camelCase = str => {
    return str.substring(0, 1).toUpperCase() + str.substring(1);
  };

  static getRefundAmount2(depositAmounts: any, depositDetails: any) {
    let refundableAmount: number = 0;
    let total = depositAmounts.poolAmount;
    if (this.getBoolean(depositDetails.refundStatus) && depositDetails.refundType === upfrontType[4]) {
      refundableAmount = total;
    } else if (this.getBoolean(depositDetails.refundStatus) && depositDetails.refundType === upfrontType[3]) {
      if (depositDetails.refundSymbol === upfrontType[2]) {
        refundableAmount = this.getPerc(total, depositDetails.refundAmount);
      } else if (depositDetails.refundSymbol === upfrontType[1]) {
        if (depositDetails.refundAmount > total) {
          refundableAmount = total;
        } else {
          refundableAmount = depositDetails.refundAmount;
        }
      }
    } else {
      refundableAmount = 0;
    }
    return { refundableAmount: this.getRoundedPrice(refundableAmount, 2) };
  };

  static getPerc(perc: number, total: number): any {
    return this.getRoundedPrice(((perc / 100) * total), 2);
  };

  static checkIsMobile() {
    if (/Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
      return true;
    }
    return false;
  }

  static checkIsTab() {
    if (/(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/.test(navigator.userAgent.toLowerCase())) {
      return true;
    }
    return false;
  }

  // this is to calculate split amount evenly rounded upto 2 decimal
  static splitAmount(totalAmount, numUsers) {
    const individualPayment = totalAmount / numUsers;
    const roundedPayment = Math.round(individualPayment * 100) / 100;

    const remainingAmount = totalAmount - roundedPayment * numUsers;
    const paymentAmounts = []
    for (let i = 0; i < numUsers; i++) {
      paymentAmounts.push(parseFloat(roundedPayment.toFixed(2)))
    }
    paymentAmounts[0] = parseFloat((paymentAmounts[0] + parseFloat(remainingAmount.toFixed(2))).toFixed(2))
    return paymentAmounts;
  }

  // get split transaction whose payment is not made (paymentStatus = 2)
  static getCurrentSplit(splitDetail) {
    let newData = JSON.parse(JSON.stringify(splitDetail));
    let splitIndex = -1;
    if (newData && newData.splitPayments && newData.splitPayments.length) {
      splitIndex = newData.splitPayments.findIndex((split) => split.paymentStatus === 1);
    }

    return splitIndex;
  }

  // remove extra transaction from split payment list
  static filterSplitPersonList(listData) {
    let newData = JSON.parse(JSON.stringify(listData));
    if (newData && newData.splitPayments && newData.splitPayments.length) {
      newData.splitPayments.forEach((split: any, splitIndex: number) => {
        const filteredList = split.payments.filter((person) => person.transId !== undefined);
        newData.splitPayments[splitIndex].payments = filteredList;
      });
    }

    return newData;
  };

  // get current split id
  static getCurrentSplitId(data) {
    let id = "";
    const person = data && data.length && data.find((person: any) => person.paymentStatus === 1);
    if (person) {
      id = person.splitId;
    }
    return id;
  }

  // get total split amount
  static getSplitTotal(splitPayDetails: any, currentSplitIndex: number) {
    let totalSplitAmount = 0;
    // check if splitpaydetails is not empty
    if (splitPayDetails && splitPayDetails.splitPayments && splitPayDetails.splitPayments.length) {
      splitPayDetails.splitPayments[currentSplitIndex].payments.forEach((customer: any) => {
        totalSplitAmount += customer.splitAmt;
      });
    }

    return totalSplitAmount;
  };

  // check if the split details redux has old JSON format or new and return boolean accordingly
  static isNewSplitFormat(splitPayDetails) {
    if (splitPayDetails && splitPayDetails.splitPayments && splitPayDetails.splitPayments.length && splitPayDetails.splitPayments[0].payments) {
      return true;
    } else {
      return false;
    }
  }

  static getuuId() {
    let uuid = uuidv4();
    let uniqueId = `bz-${uuid}`;
    return uniqueId;
  }

  // creates a deep copy of the given json
  static copy = (obj: any) => {
    return JSON.parse(JSON.stringify(obj));
  }

  static formatPhoneNumber(value) {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(
      3,
      6
    )}-${phoneNumber.slice(6, 10)}`;
  }

  static isObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  static getBookingColor(booking, selectedTheme) {
    if (booking.status === bookingStatusList.wait) {
      return booking.backgroundColor;
    } else if (booking.status === bookingStatusList.pending) {
      return externalPalette.pending;
    } else {
      return selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? externalPalette.highlightDark : externalPalette.highlightLight
    }
  }
  
  static getUpdatedAddonAmounts(booking: any) {
    let temp = Utils.copy(booking);
    let addonAmount = 0;
    let addonTax = 0;
    let addonTotal = 0;
    temp.addonItems && temp.addonItems.length && temp.addonItems.forEach((addon: any) => {
      if (addon.status !== 'cancelled') {
        addonAmount = addonAmount + addon.subTotal;
        addonTax = addonTax + addon.taxAmount;
        addonTotal = addonTotal + addon.totalWTax;
      }
    });
    temp.paymentDetails.addon = { subTotal: addonAmount, tax: addonTax, total: addonTotal };
    temp.paymentDetails.depositAmounts.addonAmount = addonAmount;
    temp.paymentDetails.depositAmounts.addonTax = addonTax;
    return temp;
  };

  static getAddonRefundable(key?: any, cancelledItem?: any, payDetails?: any) {
    if (key === 'isRefundable') {
      if (cancelledItem.totalWTax < payDetails.depositAmounts.balance) {
        return false;
      } else {
        return true;
      }
    } else if (key === 'refundableAmount') {
      const balance = payDetails.depositAmounts.balance;
      // const addonTotal = cancelledItem.totalWTax;
      // if (balance < 0) {
      //   return Math.abs(balance);
      // } else if (balance && (addonTotal < balance)) {
      //   return 0;
      // } else if (balance && (addonTotal > balance)) {
      //   return addonTotal - balance;
      // } else if (balance === 0 && (payDetails.depositAmounts.paidAmount > addonTotal || payDetails.depositAmounts.paidAmount === addonTotal)) {
      //   return addonTotal;
      // } else {
      //   return 0;
      // }
      if (balance < 0) {
        return Math.abs(balance);
      } else if (balance > 0 || balance === 0) {
        return 0
      }
    }
  };

}
