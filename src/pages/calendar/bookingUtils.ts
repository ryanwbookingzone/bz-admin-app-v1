import moment from "moment";
import { bookingStatusList, defaultName, defaultRegion, externalPalette } from 'src/constants';
import { Utils } from 'src/services/Utils';
import { newRegions, planTabs, slotTabs } from '../../utils/SelectOptions';
import { bookingJson } from "src/utils/ServicesJson";
import ShortUniqueId from "short-unique-id";
import { getGuestAmount } from "src/components/dashboard/calendar/PayUtils";

const { hours, game, person } = defaultName;

// this function is to get formatted phone number
export function formatPhoneNumber(value) {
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
};

// this function is to return string with first letter in caps
export function titleCase(str) {
  var splitStr = str && str.toLowerCase().split(' ');
  if (splitStr) {
    for (var i = 0; i < splitStr.length; i++) {
      splitStr[i] = splitStr[i].charAt(0).toUpperCase() + splitStr[i].substring(1);
    }
    return splitStr.join(' ');
  }
  return '';
};

// this function is to unformat and return phone number value
export function stripValues(str) {
  const value = str.replace(/\D/g, '');
  return value;
};

// this function is to get slot according to frequency on edit
export const getSlotOnEdit = (freq: string, booking: any) => {
  if (freq === hours) {
    if (booking.isPackageSession) {
      return "";
    } else return (booking.slot).toString();
  } else if (freq === game) {
    return (booking.slot).toString();
  } else if (freq === person) {
    if (booking.sessionStatus) {
      return "";
    } else return (booking.slot).toString();
  }
};

// this function is to get schedule based on selected date
export const getSchedule = (plan: any, date: Date, dateDay?: string) => {
  let schIndex: number;
  let schId: string;
  const schedule = plan && plan.schedules && plan.schedules.find((sc: any, schInd) => {
    const index = sc.days.findIndex((d: any) => d.title === moment(date, "YYYY-MM-DD HH:mm:ss").format('dddd'))
    if (index !== -1) {
      schIndex = schInd;
      schId = sc.scheduleId ? sc.scheduleId : undefined;
      return sc;
    }
  });

  return { sc: schedule, schIndex: schIndex, singleDateIndex: -1, dateRangeIndex: -1, schId: schId };
};

export const getScheduleData = (date: any, schedule: any, allowEdit?: boolean) => {
  let scheduleData = '';
  let singleDateIndex = -1, dateRangeIndex = -1;
  if (schedule.isSingleDates) {
    schedule.singleDates.forEach((schedule1: any, ind: number) => {
      const schInd = schedule1.dates.findIndex((singleStartDate: any) => moment(moment(singleStartDate.date).format("YYYY-MM-DD")).isSame(moment(date).format("YYYY-MM-DD")));
      if (schInd !== -1) {
        scheduleData = schedule1;
        singleDateIndex = ind;
      }
    })
  }
  if (scheduleData) {
    return { sc: scheduleData, singleDateIndex, dateRangeIndex };
  }
  let dateRangeSchedule = {};
  schedule.dateRange.forEach((dateRange: any, ind: number) => {
    if (dateRange.isActive || dateRange.isActive === undefined) {
      if (allowEdit) {
        dateRangeIndex = ind;
        dateRangeSchedule = { sc: dateRange, singleDateIndex, dateRangeIndex };
      }
      else if (schedule.startDate && schedule.endDate) {
        if (moment(date).isBetween(schedule.startDate, schedule.endDate) || moment(date).isSame(schedule.startDate, 'day') || moment(date).isSame(schedule.endDate, 'day')) {
          dateRangeIndex = ind;
          dateRangeSchedule = { sc: dateRange, singleDateIndex, dateRangeIndex };
        }
      } else if (schedule.startDate && !schedule.endDate) {
        if (moment(date).isAfter(schedule.startDate) || moment(date).isSame(schedule.startDate)) {
          dateRangeIndex = ind;
          dateRangeSchedule = { sc: dateRange, singleDateIndex, dateRangeIndex };
        }
      } else if (!schedule.startDate && schedule.endDate) {
        if (moment(date).isBefore(schedule.endDate) || moment(date).isSame(schedule.endDate)) {
          dateRangeIndex = ind;
          dateRangeSchedule = { sc: dateRange, singleDateIndex, dateRangeIndex };
        }
      } else {
        dateRangeIndex = ind;
        dateRangeSchedule = { sc: dateRange, singleDateIndex, dateRangeIndex };
      }
    }

  })
  return dateRangeSchedule; // fix: Bug 3611: P1 Unable to book the plan from admin and PWA both
  // return { sc: schedule.dateRange[0], singleDateIndex, dateRangeIndex: 0 };
}

// this function is to get reservation slot based on selected time
export const getReservationSlot = (plan: any, startMins: number, region: string, bookingStartTime?: string) => {
  const selectedTimePlan = plan && plan.reservationSlots && plan.reservationSlots.find((slot: any) => {
    let startHourMin;
    let endHourMin;
    if (slot.fromMin !== undefined && slot.fromMin !== null && slot.toMin !== undefined && slot.toMin !== null) {
      startHourMin = slot.fromMin;
      endHourMin = slot.toMin;
    } else {
      const fromMoment = moment(slot.from).tz(region);
      const toMoment = moment(slot.to).tz(region);

      startHourMin = Utils.getTimeInMinutes(fromMoment.hours(), fromMoment.minutes());
      endHourMin = Utils.getTimeInMinutes(toMoment.hours(), toMoment.minutes());
    }
    const timeMin = startMins !== undefined && startMins !== null ? startMins : (moment(bookingStartTime).tz(region ? region : defaultRegion).hour() * 60) + moment(bookingStartTime).tz(region ? region : defaultRegion).minute(); //t
    let isFutureTime = false;
    if (plan.endDate) { // if end date is set on plan
      const endDate = moment(plan.endDate).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
      const end = moment(`${endDate} ${Utils.getHHMMA(endHourMin)}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true).valueOf();
      isFutureTime = moment(timeMin).isAfter(end);
    }
    let checkIsOvernight = false;
    if ((endHourMin < startHourMin) && (timeMin <= endHourMin)) {
      checkIsOvernight = true;
    }
    if (Utils.getHH(endHourMin) < Utils.getHH(startHourMin)) {
      endHourMin = Utils.getTimeInMinutes(24 + Utils.getHH(endHourMin), Utils.getMM(endHourMin));
    }
    if (timeMin >= startHourMin && timeMin <= endHourMin && !isFutureTime) {
      return slot;
    }

    if (checkIsOvernight) {
      return slot;
    }
  });

  return selectedTimePlan;
};

// this function is to get the plan type to be selected
export const getCurrentSlot = (plan: any, selectedTimePlan: any, currentTab?: string) => {
  let tab: string = '';
  if (currentTab) {
    tab = currentTab;
  } else if (plan && plan.perHour && Utils.getBoolean(plan.perHour.visible) && selectedTimePlan) {
    tab = hours;
  } else if (plan && plan.perGame && Utils.getBoolean(plan.perGame.visible) && selectedTimePlan) {
    tab = game
  } else if (plan && !plan.perGame && !plan.perHour) {
    if (selectedTimePlan) {
      if (currentTab === hours) {
        tab = hours;
      } else if (currentTab === game) {
        tab = game
      }
    }
  } else if (plan && plan.perPerson && Utils.getBoolean(plan.perPerson.visible) && selectedTimePlan) {
    tab = person;
  }

  return tab;
};

// this function is to get the end time
export const getUpdatedTimes = (planType: string, value: number, startTime: number, tempItems: any, region: string, gameDuration?: number) => {
  let start = moment(startTime).tz(region ? region : defaultRegion).valueOf();
  const temp = JSON.parse(JSON.stringify(tempItems));
  let tempEnd;
  if (planType === hours) {
    tempEnd = start + (value * 3600000);
  } else if (planType === game) {
    let duration = 0;
    temp.guests && temp.guests.forEach((guest: any) => {
      if (value) {
        duration = duration + (guest.count * value * gameDuration ? gameDuration : 10);
      } else {
        duration = duration + (guest.count * gameDuration ? gameDuration : 10);
      }
    });
    tempEnd = start + (duration * 60000);
  } else if (planType === person) {
    tempEnd = start + (value * 3600000);
  }
  // set value in booking item
  temp.start = start;
  temp.date = start;
  temp.end = tempEnd;
  temp.slot = value;
  temp.planType = planType;

  return temp;
};

// this function is to get the end time for session plan
export const getUpdatedTimesForSession = (index: number, timeSlots: any, tempItems: any) => {
  const temp = JSON.parse(JSON.stringify(tempItems));
  temp.start = timeSlots[index].startTimeStamp;
  temp.end = timeSlots[index].endTimeStamp;
  temp.date = timeSlots[index].startTimeStamp;

  return temp;
};

// this function is to get reservation slot guest and price detail based on selected plan type
export const getSlotDetails = (reservationSlot: any, planType: string) => {
  let slot: any = {};
  if (planType === hours) {
    slot = reservationSlot.pricePerHours;
  } else if (planType === game) {
    slot = reservationSlot.pricePerGame;
  } else if (planType === person) {
    slot = reservationSlot.pricePerPerson;
  } else if (planType === 'PACKAGE' || planType === 'PACKAGE_SESSION') {
    slot = reservationSlot.pricePerHours;
  } else if (planType === 'SESSION') {
    slot = reservationSlot.pricePerPerson;
  }

  return slot;
};

// this function is to update the items included prices
const updateItemPrice = (temp: any, newSlot: any, guests: any, plan?: any) => {
  try {
    let itemTotal = 0;
    guests && guests.forEach((guest: any) => {
      let removeIndexes: any = [];
      guest.itemsIncluded && guest.itemsIncluded.forEach((item: any) => {
        const index = plan && plan.purchaseItems && plan.purchaseItems.length && plan.purchaseItems && plan.purchaseItems.findIndex((itm: any) => itm.name.toLowerCase() === item.name.toLowerCase());
        const guestIndex = newSlot.findIndex((slot: any) => ((plan.perHourAsGuest === 'slot' && slot.guest === 'Guest') || (slot.type && slot.type.toLowerCase() === guest.name.toLowerCase()) || slot.guest && slot.guest.toLowerCase() === guest.name.toLowerCase()));
        let tempSlot = temp.sessionStatus ? newSlot[guestIndex].timeFrame[0].items : newSlot[guestIndex].items;
        let itemIndex: any = -1;
        if (tempSlot && tempSlot.length) {
          itemIndex = tempSlot.findIndex((itemInc: any) => itemInc.name.toLowerCase() === item.name.toLowerCase());
        }
        if (index !== -1 && itemIndex === -1) {
          item.price = plan.purchaseItems[index].price;
          item.tax = plan.purchaseItems[index].tax;
          item.amount = plan.purchaseItems[index].price * item.count;
          item.timeFrame = plan.purchaseItems[index].timeFrame;
          if (temp.slot && plan.purchaseItems[index].timeFrame === 'PER') {
            itemTotal = itemTotal + (item.amount * temp.slot);
          } else {
            itemTotal = itemTotal + item.amount;
          }
        } else {
          removeIndexes.push(itemIndex);
        }
      })
      for (var i = removeIndexes.length - 1; i >= 0; i--) {
        guest.itemsIncluded.splice(removeIndexes[i], 1);
      }
    })

    return { guests: guests, itemTotal: itemTotal };
  } catch (error) {
    console.log(error)
    return error.message
  }
};

// this function is to update the guest prices and return dealAmount
export const updateDealAmount = (temp: any, newSlot: any, plan?: any, calculateFlag?: boolean) => {
  const guests: any = JSON.parse(JSON.stringify(temp.guests));
  let total = 0;
  let guestData = [];
  if (temp.planType === hours) {
    guests && guests.forEach((guest: any) => {
      let index;
      if (plan && plan.perHourAsGuest === 'slot' && !temp.packageStatus) {
        index = 0;
      } else {
        index = newSlot.findIndex((g: any) => g.guest === guest.name);
      }
      if (index !== -1) {
        if (temp.packageStatus || temp.isPackageSession) {
          // total = total + (newSlot[index].price * guest.count * temp.slot);
          total = total + (newSlot[index].price * guest.count);
        } else {
          total = total + (temp.slot * newSlot[index].price * temp.venueServiceCount);
        }
        guest.price = newSlot[index].price;
        guest.tax = newSlot[index].tax;
        guest.amount = (plan.perHourAsGuest === 'guest' && !temp.packageStatus ? newSlot[index].price : newSlot[index].price * guest.count);
        guestData.push(guest);
      }
    })
  } else if (temp.planType === game) {
    guests && guests.forEach((guest: any) => {
      const index = newSlot.findIndex((g: any) => g.type === guest.name);
      if (index !== -1) {
        total = total + (newSlot[index].price * temp.slot * guest.count);
        guest.price = newSlot[index].price;
        guest.tax = newSlot[index].tax;
        guest.amount = (newSlot[index].price * guest.count);
        guestData.push(guest);
      }
    });
  } else if (temp.planType === person) {
    guests && guests.forEach((guest: any) => {
      const index = newSlot.findIndex((g: any) => g.type === guest.name);
      if (index !== -1) {
        const timeSlot = newSlot[index].timeFrame.find((ts: any) => (ts.time == temp.slot));
        if (timeSlot) {
          total = total + (timeSlot.price * guest.count);
          guest.price = timeSlot.price;
          guest.tax = timeSlot.tax ? timeSlot.tax : "";
          guest.amount = (timeSlot.price * guest.count);
          guestData.push(guest);
        } else if (temp.sessionStatus) {
          const slot = newSlot[index].timeFrame[0]; // always 0 index for session plan
          if (calculateFlag) { // calculate price forcefully
            guest.price = slot.price;
            guest.tax = slot.tax ? slot.tax : "";
            guest.amount = (slot.price * guest.count);
            guestData.push(guest);
          } else { //no need to update price as already updated in getPerPersonGuests function
            guestData.push(guest);
          }
          total = total + guest.amount
        }
      }
    })
  }

  // add prices for gamecard included
  guests && guests.forEach((guest: any) => {
    guest.gameCardIncluded && guest.gameCardIncluded.length && guest.gameCardIncluded.forEach((item: any) => {
      total = total + item.amount;
    })
  })

  // add prices for items included
  const guestDetails = updateItemPrice(temp, newSlot, guestData, plan);
  temp.guests = guestDetails.guests;
  total = total + guestDetails.itemTotal;

  return { temp, total };
};

// this function is to update the guest tax and return dealTax
export const updateDealTax = (temp: any, newSlot: any) => {
  let tax = 0;
  const guestData = temp.guests;
  if (guestData && guestData.length) {
    guestData.forEach((guest) => {
      // guest tax
      if (guest.tax) {
        if (temp.planType === hours) {
          if (!temp.packageStatus && !temp.isPackageSession) {
            tax = tax + ((guest.tax * guest.price * temp.venueServiceCount * parseFloat(temp.slot)) / 100);
            // if (guest.name === 'Additional Guest') {
            //   tax = tax + ((guest.tax * guest.price * guest.count * parseFloat(temp.slot)) / 100);
            // } else if (temp.slot) {
            //   if (guest.name === 'Package') {
            //     tax = tax + ((guest.tax * guest.amount * parseFloat(temp.slot)) / 100);
            //   } else {
            //     tax = tax + ((guest.tax * guest.price * temp.venueServiceCount * parseFloat(temp.slot)) / 100);
            //   }

          } else {
            tax = tax + ((guest.tax * guest.price * guest.count) / 100);
          }
        } else if (temp.planType === game) {
          tax = tax + ((guest.tax * guest.amount * parseFloat(temp.slot)) / 100);
        } else if (temp.planType === person) {
          tax = tax + ((guest.tax * guest.amount) / 100);
        }
      }
      // item tax
      if (guest.itemsIncluded && guest.itemsIncluded.length) {
        guest.itemsIncluded.forEach((item) => {
          if (item.tax) {
            if (temp.slot && item.timeFrame === 'PER') {
              tax = tax + ((item.tax * item.amount * parseFloat(temp.slot)) / 100);
            } else {
              tax = tax + ((item.tax * item.amount) / 100);
            }
          }
        })
      }
      // game card tax
      if (guest.gameCardIncluded && guest.gameCardIncluded.length) {
        guest.gameCardIncluded.forEach((item) => {
          if (item.tax) {
            tax = tax + ((item.tax * item.amount) / 100);
          }
        })
      }
    })
  }
  return tax;
};

// this function is to update the deal prices and guest prices in booking data
export const updatePriceOnEdit = (temp: any, newSlot: any, plan?: any, calculateFlag?: boolean) => {
  const newData = updateDealAmount(temp, newSlot, plan, calculateFlag);
  temp.paymentDetails.depositAmounts.dealAmount = newData.total;
  temp.paymentDetails.depositAmounts.dealTax = updateDealTax(newData.temp, newSlot);

  return temp;
};

// this function is used to get the service category of the booking on edit
export const getServiceCategory = (booking: any) => {
  if (booking && booking.venueList && booking.venueList.length) {
    return booking.venueList[0].title;
  } else if (booking && booking.serviceCategory) {
    return booking.serviceCategory;
  } else {
    return "";
  }
};

// this function is used to get the service category of the plan on plan click
export const getPlanServiceCategory = (serviceCat, autoSelect, bookingDetail, plan) => {
  if (serviceCat) {
    return serviceCat;
  } else if (autoSelect && bookingDetail) {
    return bookingDetail.venueList && bookingDetail.venueList.length ? bookingDetail.venueList[0].title : bookingDetail.serviceCategory;
  } else {
    return plan && plan.venueDetail && plan.venueDetail.length && plan.venueDetail[0].serviceCategory;
  }
};

// this function is used to get the venue details of the plan on plan click
export const getPlanVenueDetails = (plan: any, service: string) => {
  let description = [];
  let serviceDescription = [];
  const descArray = plan && plan.venueDetail && plan.venueDetail.filter((desc) => desc.serviceCategory === service);
  let tempDescOptions = [];
  descArray && descArray.forEach((desc) => {
    if (tempDescOptions && tempDescOptions[`${service}`]) {
      const index = tempDescOptions[`${service}`].findIndex((ind) => (ind.key === desc.serviceDescription));
      if (index === -1) {
        tempDescOptions[`${service}`] = [...tempDescOptions[`${service}`], { key: desc.serviceDescription, value: desc.serviceDescription }];
      }
    } else {
      tempDescOptions[`${service}`] = [{ key: desc.serviceDescription, value: desc.serviceDescription }];
    }
  })
  // set venue service description
  description = tempDescOptions[`${service}`] ? tempDescOptions[`${service}`] : [];
  // check for single description
  let venueDescription = [];
  if (tempDescOptions[`${service}`] && tempDescOptions[`${service}`].length && tempDescOptions[`${service}`].length === 1) {
    if (venueDescription.findIndex((serdes: any) => serdes === description[0].value) === -1) {
      venueDescription.push(description[0].value);
    }
    serviceDescription = [...venueDescription];
  }
  return { description, serviceDescription };
};

// this function is to get venue service count (lane/resource count) & total guest count
export const getVenueServiceCount = (currentSlotTab, guestList, details: any, slotDetail: any, count?: any) => {
  let venueCount: number = 0;
  let totalGuest: number = 0;
  let slot: any;

  // maxGuest Calculation for slot/guest
  if (count) {
    if (currentSlotTab === hours && details && details.perHourAsGuest === 'slot') {
      guestList.map((guest) => {
        if (guest.name === defaultName.package) {
          totalGuest = totalGuest + (guest.count * (details.guestPerPackage ? details.guestPerPackage : details.maxGuest));
        } else if (guest.name === defaultName.additional) {
          totalGuest = totalGuest + (guest.count ? guest.count : 0);
        } else {
          totalGuest = count * details.maxGuest;
        }
      });
    } else {
      guestList.map((guest) => {
        totalGuest = guest.count + totalGuest;
      });
    }
  } else {
    guestList.map((guest) => {
      if (guest.name === defaultName.package) {
        totalGuest = totalGuest + (guest.count * (details.guestPerPackage ? details.guestPerPackage : details.maxGuest));
      } else if (guest.name === defaultName.additional) {
        totalGuest = totalGuest + (guest.count ? guest.count : 0);
      } else if (currentSlotTab === hours && details && details.perHourAsGuest === 'slot') {
        totalGuest = totalGuest + (guest.count * details.maxGuest);
      } else {
        totalGuest = guest.count + totalGuest;
      }
    });
  }

  // total venuecount Calculation
  if (details && details.maxGuest) {
    if (details.perHourAsGuest === 'slot' && currentSlotTab === hours && guestList[0] && (guestList[0].name.toLowerCase() !== defaultName.package.toLowerCase())) {  // per hour slot calculation
      venueCount = guestList[0].count ? guestList[0].count : 0;
    } else if (guestList[0] && (guestList[0].name.toLowerCase() === defaultName.package.toLowerCase() && details.guestPerPackage === undefined)) {        // package condition (calculate as usual if guestperpackage key not found)
      venueCount = guestList[0].count ? 1 : 0;
    } else if (currentSlotTab === person && slotDetail && slotDetail[0].isSlotSetting) {
      let times = slotDetail[0].timeFrame;
      slot = times && times.length && times.find((tf) => {
        if (tf.minGuest <= totalGuest && totalGuest <= tf.maxGuest) {
          return tf;
        } else if (totalGuest === tf.minGuest || totalGuest === tf.maxGuest) {
          return tf;
        }
      })
      venueCount = slot ? slot.slotCount : 1;
    } else if (totalGuest > details.maxGuest) {
      const lane = totalGuest % details.maxGuest;
      if (lane !== 0) {
        const tempCount = Math.floor(totalGuest / details.maxGuest);
        venueCount = tempCount + 1;
      } else {
        venueCount = (totalGuest / details.maxGuest);
      }
    } else {
      venueCount = 1;
    }
  }
  return (slotDetail[0].isSlotSetting ? { totalGuest, venueCount, slot } : { totalGuest, venueCount });
};

// this function is to show/hide purchase itmes
export const showItems = (item: any, items: any) => {
  if (item.name === '') {
    return false;
  }
  const index = items && items.findIndex((it: any) => (it.id && it.id === item.id) || (it.name.toLowerCase() === item.name.toLowerCase()));
  if (index !== -1) {
    return false;
  } else {
    return true;
  }
};

// this function is to check the maximum guest allowed for the booking in the plan
export const checkMaxGuest = (details: any, bookingItem: any, guest?: string, count?: number) => {
  if (details && details.maxGuestAllowed) {
    if (bookingItem.totalGuests === details.maxGuestAllowed) {
      return true;
    }
    else if (guest && guest === defaultName.package && (bookingItem.totalGuests + (details.guestPerPackage ? details.guestPerPackage : details.maxGuest) > details.maxGuestAllowed)) {
      return true;
    }
    return false;
  }
  return false;
};

//this function is to check how many additional guest can be added for the booking
export const setMaxAdditionalGuest = (bookingData: any, name: string, count: number, details: any) => {
  let totalCount = 0;
  bookingData && bookingData.items && bookingData.items.forEach((bd: any) => {
    if (bd.guests) {
      bd.guests.forEach((guest: any) => {
        if (name === guest.name) {
          totalCount = totalCount + (count * (details.guestPerPackage ? details.guestPerPackage : (details.maxGuest ? details.maxGuest : 1)));
        }
      })
    } else if (name === defaultName.package) {
      totalCount = totalCount + (count * (details.guestPerPackage ? details.guestPerPackage : (details.maxGuest ? details.maxGuest : 1)));
    }

  })
  if (details.maxGuestAllowed > totalCount) {
    return details.maxGuestAllowed - totalCount;
  } else {
    return 0;
  }

}

// this function is to get total deal price calculated
export const getTotalPrice = (bookingData: any, totalPrice: number) => {
  let total = totalPrice;
  if (bookingData && bookingData.items && bookingData.items.length && bookingData.items[0].addonItems && bookingData.items[0].addonItems.length) {
    total = total + bookingData.items[0].paymentDetails.addon.subTotal;
  }
  return total;
};

// this function is to check tab visibility
export const checkTabVisibility = (tab: any, details: any) => {
  if (tab.value === hours) {
    if (details && details.perHour && Utils.getBoolean(details.perHour.visible)) {
      return true;
    } else if (details && !details.perHour) {
      return true;
    }
    return false;
  } else if (tab.value === game) {
    if (details && details.perGame && Utils.getBoolean(details.perGame.visible)) {
      return true;
    } else if (details && !details.perGame) {
      return true;
    }
    return false;
  } else if (tab.value === person) {
    if (details && details.perPerson && Utils.getBoolean(details.perPerson.visible)) {
      return true;
    } else if (details && !details.perPerson) {
      return true;
    }
    return false;
  }
  return false;
};

// this function is to get tab label
export const checkTabLabel = (tab: any, details: any) => {
  if (tab === slotTabs[0].label) {
    return (
      details && details.perHour && details.perHour.description ?
        details.perHour.description : slotTabs[0].label
    );
  } else if (tab === slotTabs[1].label) {
    return (
      details && details.perGame && details.perGame.description ?
        details.perGame.description : 'Per Event'
    );
  } else if (tab === slotTabs[2].label) {
    return (
      details && details.perPerson && details.perPerson.description ?
        details.perPerson.description : slotTabs[2].label
    );
  }
};

// this function is to check service description
export const checkDescription = (value, serviceDes) => {
  if (serviceDes.length) {
    const index = serviceDes.findIndex((des) => des === value);
    if (index !== -1) {
      return true;
    } else {
      return false;
    }
  } else {
    return false;
  }
};

// this function is to get status of the booking based on availabilty of resources
export const handleBookingStatus = (resourceDetails) => {
  if (resourceDetails && resourceDetails.availability) {
    return 'initiated';
  } else if (resourceDetails && resourceDetails.waitAvailability) {
    return 'wait';
  } else {
    return '';
  }
};

// this function is to set new guests in booking for per person where guests may vary according to different time frame and reservation slot
export const getPerPersonGuests = (booking: any, guests: any) => {
  let temp = JSON.parse(JSON.stringify(booking));
  let newGuestList = [];
  let totalGuest = 0;
  // get guests avaialable in new timings and timeframe
  if (booking && booking.guests && booking.guests.length && guests && guests.length) {
    let b_guest = booking.guests;
    b_guest.map((gs: any) => {
      const index = guests.findIndex((list: any) => (list.type === gs.name));
      if (index !== -1) {
        newGuestList.push({
          ...gs,
          price: guests[index].price,
          amount: guests[index].price * gs.count,
          tax: guests[index].tax
        });
      }
    });
    // get total guests according to new guest list
    newGuestList && newGuestList.map((gs: any) => {
      totalGuest = totalGuest + gs.count;
    })
    temp.guests = newGuestList;
    temp.totalGuests = totalGuest;
  }
  return temp;
};

// this function is to check the updated plan has same plan type
export const checkSamePlanType = (newPlan, newSchedule, bookingItem, bookingDetail) => {
  if (newPlan.packageStatus && newSchedule.reservationSlotType === 'range' && bookingDetail.packageStatus) {
    if (bookingItem && bookingItem.slot && newSchedule.bookingDuration && newSchedule.bookingDuration.length && newSchedule.bookingDuration.map((hours: any) => hours.value === bookingItem.slot)) {
      return { isSame: true, type: 'PACKAGE' };
    }
  } else if (newPlan.sessionStatus && bookingDetail.sessionStatus) {
    return { isSame: true, type: 'SESSION' };
  } else if (newPlan.packageStatus && newSchedule.reservationSlotType === 'session' && bookingDetail.isPackageSession) {
    return { isSame: true, type: 'PACKAGE_SESSION' };
  } else if (bookingDetail.planType === hours && newSchedule.perHour && newSchedule.perHour.visible) {
    if (((bookingDetail.guests[0].name).toLowerCase() === 'guest' && newSchedule.perHourAsGuest === 'guest') || ((bookingDetail.guests[0].name).toLowerCase() === 'slot' && newSchedule.perHourAsGuest === 'slot')) {
      return { isSame: true, type: 'PER_HOUR' };
    }
  } else if (bookingDetail.planType === game && newSchedule.perGame && newSchedule.perGame.visible) {
    return { isSame: true, type: 'PER_GAME' };
  } else if (bookingDetail.planType === person && newSchedule.perPerson && newSchedule.perPerson.visible) {
    return { isSame: true, type: 'PER_PERSON' };
  }
  return { isSame: false, type: '' };
};

// this function is to get tag details on update
export const getTagDetails = (currentTag: any, taglist: any) => {
  let tagData = { name: "", id: "" };
  if (currentTag && currentTag.length && taglist && taglist.length) {
    const selectedTag = taglist.find((tg: any) => tg.tagId === currentTag[0]);
    if (selectedTag) {
      tagData = { name: selectedTag.tagName, id: selectedTag.tagId };
    }
  }
  return tagData;
};

// this function is to get plantype to be booked
export const getPlanType = (bookingData: any, currentPlanType: string) => {
  let planType = currentPlanType;
  if (bookingData && bookingData.items && bookingData.items.length) {
    const index = bookingData.items.findIndex((da: any) => da.planType === game);
    if (index === -1) {
      if (currentPlanType === game) {
        planType = game;
      } else if (currentPlanType === hours) {
        planType = hours;
      } else if (currentPlanType === person) {
        planType = person;
      }
    } else {
      planType = currentPlanType;
    }
  }

  return planType;
}

// this function is to update the booking data on counter click
export const handleUpdateBookingData = (bData: any, guestData: any, totalPrice: number, planDetail: any, slotDetail: any, currentSlotTab: string, details: any, isGCItem?: boolean) => {
  let { name, itemName, count, price, tax, timeFrame } = guestData;
  const tempbData = JSON.parse(JSON.stringify(bData));
  let guestList = [];

  //game
  const gameIndex = bData.items.findIndex((da: any) => da.planType === game);
  if (gameIndex !== -1) {
    if (bData.items[gameIndex].guests) {
      const tbd = JSON.parse(JSON.stringify(bData));
      guestList = tbd.items[gameIndex].guests;
    }
    const custIndex = guestList.findIndex((pg: any) => pg.name === name);
    if (custIndex !== -1) {
      if (itemName) {
        let itemList = [];
        let items = isGCItem ? guestList[custIndex].gameCardIncluded : guestList[custIndex].itemsIncluded;
        if (items && items.findIndex((item: any) => item.name === itemName) !== -1) {
          itemList = isGCItem ? guestList[custIndex].gameCardIncluded : guestList[custIndex].itemsIncluded;
          itemList.forEach((it: any, itmIndex) => {
            if (it.name === itemName) {
              if (count) {
                it.count = count;
                it.price = price;
                it.tax = tax;
                it.amount = count * price;
                it.timeFrame = timeFrame;
              } else {
                itemList.splice(itmIndex, 1);
              }
            }
          })
        } else {
          let tempItemObj = isGCItem ?
            {
              name: itemName,
              count: count,
              price: price,
              tax: tax,
              amount: count * price,
              timeFrame: timeFrame,
              valueType: parseInt(guestData.item.valueType),
              value: guestData.item.value,
              id: guestData.item.id
            } :
            {
              name: itemName,
              count: count,
              price: price,
              tax: tax,
              amount: count * price,
              timeFrame: timeFrame
            }
          itemList.push(tempItemObj);
          if (isGCItem) {
            if (guestList[custIndex].gameCardIncluded) {
              guestList[custIndex].gameCardIncluded.push(...itemList);
            } else {
              guestList[custIndex].gameCardIncluded = itemList;
            }
          } else {
            if (guestList[custIndex].itemsIncluded) {
              guestList[custIndex].itemsIncluded.push(...itemList);
            } else {
              guestList[custIndex].itemsIncluded = itemList;
            }
          }
        }
      } else {
        if (count) {
          guestList[custIndex] = {
            ...guestList[custIndex],
            name: name,
            count: count,
            price: price,
            tax: tax,
            amount: (count ? count : 0) * price
          }
          // this is to auto-add gamecard with the guest when gamecards is included with guests in plan
          if (isGCItem) {
            guestList = handleGameCardIncluded(guestList, guestData.item, custIndex);
          }
        } else {
          guestList.splice(custIndex, 1);
        }
      }
    } else if (!itemName) {
      guestList.push({
        name: name,
        count: count,
        price: price,
        tax: tax,
        amount: (count ? count : 0) * price,
        itemsIncluded: []
      })
      // this is to auto-add gamecard with the guest when gamecards is included with guests in plan
      if (isGCItem) {
        guestList = handleGameCardIncluded(guestList, guestData.item, guestList.length - 1);
      }
    }
    tempbData.items[gameIndex].guests = guestList;
  }

  // hour/person
  const hourIndex = bData.items.findIndex((da: any) => (da.planType === hours || da.planType === person));
  if (hourIndex !== -1) {
    tempbData.items[hourIndex].total = totalPrice;
    if (tempbData.items[hourIndex].guests) {
      guestList = tempbData.items[hourIndex].guests;
    }
    var custIndex;
    if (currentSlotTab === hours) {
      custIndex = guestList.findIndex((pg: any) => pg.name === name);
    } else {
      custIndex = guestList.findIndex((pg: any) => pg.name === name);
    }
    if (custIndex !== -1) {
      if (itemName) {
        let itemList = [];
        itemList = isGCItem ? guestList[custIndex].gameCardIncluded ? guestList[custIndex].gameCardIncluded : [] : guestList[custIndex].itemsIncluded ? guestList[custIndex].itemsIncluded : [];
        let items = isGCItem ? guestList[custIndex].gameCardIncluded : guestList[custIndex].itemsIncluded;
        if (items && items.length && items.findIndex((item: any) => item.name === itemName) !== -1) {
          itemList.forEach((it: any, itmIndex) => {
            if (it.name === itemName) {
              if (count) {
                it.count = count;
                it.price = price;
                it.tax = tax;
                it.amount = count * price;
              } else {
                itemList.splice(itmIndex, 1);
              }
            }
          })
        } else {
          let tempItemObj = isGCItem ?
            {
              name: itemName,
              count: count,
              price: price,
              tax: tax,
              amount: count * price,
              timeFrame: timeFrame,
              valueType: parseInt(guestData.item.valueType),
              value: guestData.item.value,
              id: guestData.item.id
            } :
            {
              name: itemName,
              count: count,
              price: price,
              tax: tax,
              amount: count * price,
              timeFrame: timeFrame
            }
          itemList.push(tempItemObj);
          if (isGCItem) {
            guestList[custIndex].gameCardIncluded = itemList;
          } else {
            guestList[custIndex].itemsIncluded = itemList;
          }
        }
      } else {
        if (count) {
          guestList[custIndex] = {
            ...guestList[custIndex],
            name: name,
            count: count,
            price: price,
            tax: tax,
            amount: currentSlotTab === hours && !planDetail.packageStatus && details.perHourAsGuest === 'guest' ? price : (count * price)
          }
          // this is to auto-add gamecard with the guest when gamecards is included with guests in plan
          if (isGCItem) {
            guestList = handleGameCardIncluded(guestList, guestData.item, custIndex, details);
          }
        } else {
          guestList.splice(custIndex, 1);
        }
      }
    } else if (!itemName) {
      guestList.push({
        name: name,
        count: count,
        price: price,
        tax: tax,
        amount: count * price,
        itemsIncluded: []
      })
      // this is to auto-add gamecard with the guest when gamecards is included with guests in plan
      if (isGCItem) {
        guestList = handleGameCardIncluded(guestList, guestData.item, guestList.length - 1, details);
      }
    }
    tempbData.items[hourIndex].guests = guestList;

    //additionalGuest
    if (currentSlotTab === hours) {
      if (planDetail.packageStatus && slotDetail[1] && slotDetail[1].price) {
        tempbData.items[hourIndex].additionalGuestData = slotDetail[1];
      } else {
        tempbData.items[hourIndex].additionalGuestData = {};
      }
    }
  }

  // get total guests and venue count
  const idx = gameIndex !== -1 ? gameIndex : hourIndex;
  const countValues = getVenueServiceCount(currentSlotTab, guestList, details, slotDetail, count);
  tempbData.items[idx].totalGuests = countValues.totalGuest;
  tempbData.items[idx].venueServiceCount = countValues.venueCount;

  return { idx, tempbData, guestList, countValues };
};

// this function is to update the guest/item price in booking json
export const handleUpdatePrice = (bookingData: any, currentSlotTab: string, gameDuration: number, isGCItem?: boolean) => {
  let data;
  let total = 0;
  let duration = 0;
  let guestAmount = 0;

  // game/hour
  const index = bookingData.items.findIndex((da: any) => da.planType === game || da.planType === hours);
  if (index !== -1) {
    let data = bookingData.items[index];
    if (currentSlotTab === game) {
      data.guests && data.guests.forEach((guest: any) => {
        if (guest.price > 0) {
          if (data.slot) {
            total = total + (guest.amount * data.slot);
            duration = duration + (guest.count * data.slot * gameDuration);
          } else {
            total = total + guest.amount;
            duration = duration + (guest.count * gameDuration);
          }
        }
        guest.itemsIncluded && guest.itemsIncluded.forEach((item: any) => {
          if (data.slot && item.timeFrame === 'PER') {
            total = total + (item.amount * data.slot);
          } else {
            total = total + item.amount;
          }
        })
        guest.gameCardIncluded && guest.gameCardIncluded.length && guest.gameCardIncluded.forEach((item: any) => {
          total = total + item.amount;
        })
      })
    } else if (currentSlotTab === hours) {
      const laneCount = data.venueServiceCount;
      data.guests && data.guests.forEach((guest: any) => {
        if (guest.price > 0) {
          if (data.packageStatus || data.isPackageSession) {  // added check for packagesession
            // if (data.slot) {
            //   total = total + (guest.amount * data.slot);
            // } else {
            total = total + guest.amount;
            // }
          } else {
            if (data.slot) {
              if (data.guests && data.guests.length > 0 && guest.price) {
                total = total + (data.slot * guest.price * laneCount);
              } else {
                total = total + (data.slot * laneCount);
              }
            } else {
              total = total + (guest.price * laneCount);
            }
            guestAmount = total;
          }
        }
        guest.itemsIncluded && guest.itemsIncluded.forEach((item: any) => {
          if (data.slot && item.timeFrame === 'PER') {
            total = total + (item.amount * data.slot);
          } else {
            total = total + item.amount;
          }
        })
        guest.gameCardIncluded && guest.gameCardIncluded.length && guest.gameCardIncluded.forEach((item: any) => {
          total = total + item.amount;
        })
      })
    }
  }

  //person
  const personIndex = bookingData.items.findIndex((da: any) => da.planType === person);
  if (personIndex !== -1) {
    data = bookingData.items[personIndex];
    data.guests && data.guests.forEach((guest: any) => {
      if (guest.price > 0) {
        if (data.slot) {
          total = total + guest.amount;
          duration = duration + (guest.count * data.slot * gameDuration);
        } else {
          total = total + guest.amount;
          duration = duration + (guest.count * gameDuration);
        }
      }
      guest.itemsIncluded && guest.itemsIncluded.forEach((item: any) => {
        if (data.slot && item.timeFrame === 'PER') {
          total = total + (item.amount * data.slot);
        } else {
          total = total + item.amount;
        }
      })
      guest.gameCardIncluded && guest.gameCardIncluded.length && guest.gameCardIncluded.forEach((item: any) => {
        total = total + item.amount;
      })
    })
  }

  return { personIndex, index, total, duration };
};

// this function is to calculate tax
export const getTotalTax = (subtotal, data, details, currentSlotTab) => {
  let tax = 0;
  if (data.items && data.items.length) {
    const idx = data.items.findIndex((index) => index.planType === currentSlotTab);
    if (idx !== -1) {
      const bItem = data.items[idx];
      const guestData = data.items[idx].guests;
      if (guestData && guestData.length) {
        guestData.forEach((guest) => {
          // guest tax
          if (guest.tax) {
            if (currentSlotTab === hours) {
              if (!bItem.packageStatus && !bItem.isPackageSession) {
                tax = tax + ((guest.tax * guest.price * bItem.venueServiceCount * parseFloat(bItem.slot)) / 100);
                // }
                // if (guest.name === 'Additional Guest') {
                //   tax = tax + ((guest.tax * guest.price * guest.count * parseFloat(bItem.slot)) / 100);
                // } else if (bItem.slot) {
                //   if (guest.name === 'Package') {
                //     tax = tax + ((guest.tax * guest.amount * parseFloat(bItem.slot)) / 100);
                //   } else {
                //     tax = tax + ((guest.tax * guest.price * bItem.venueServiceCount * parseFloat(bItem.slot)) / 100);
                //   }
              } else {
                tax = tax + ((guest.tax * guest.price * guest.count) / 100);
              }
            } else if (currentSlotTab === game) {
              tax = tax + ((guest.tax * guest.amount * parseFloat(bItem.slot)) / 100);
            } else if (currentSlotTab === person) {
              tax = tax + ((guest.tax * guest.amount) / 100);
            }
          }
          // item tax
          if (guest.itemsIncluded && guest.itemsIncluded.length) {
            guest.itemsIncluded.forEach((item) => {
              if (item.tax) {
                if (bItem.slot && item.timeFrame === 'PER') {
                  tax = tax + ((item.tax * item.amount * parseFloat(bItem.slot)) / 100);
                } else {
                  tax = tax + ((item.tax * item.amount) / 100);
                }
              }
            })
          }
          if (guest.gameCardIncluded && guest.gameCardIncluded.length) {
            guest.gameCardIncluded.forEach((item) => {
              if (item.tax) {
                tax = tax + ((item.tax * item.amount) / 100);
              }
            })
          }
        })
      }
    }
  }
  return tax;
};

// this function is to get the duration on plan update
export const getDuration = (bookingItem: any, plan: any, planType?: string, slot?: any, bookingSlot?: number) => {
  if (planType === hours) {
    if (bookingItem && plan.bookingDuration && plan.bookingDuration.length) {
      if (bookingItem.slot) {
        const index = plan.bookingDuration.findIndex((hrs: any) => hrs.value === bookingItem.slot);
        if (index !== -1) {
          return plan.bookingDuration[index].value;
        } else {
          return plan.bookingDuration[0].value;
        }
      } else if (bookingSlot) {
        const index = plan.bookingDuration.findIndex((hrs: any) => hrs.value === bookingSlot);
        if (index !== -1) {
          return plan.bookingDuration[index].value;
        } else {
          return plan.bookingDuration[0].value;
        }
      }
    } else if (plan.bookingDuration && plan.bookingDuration.length) {
      return plan.bookingDuration[0].value;
    }
  } else {
    let time = "";
    if (slot && slot.length) {
      slot.map((sl: any) => {
        if (bookingItem && bookingItem.slot) {
          const index = sl.timeFrame && sl.timeFrame.length && sl.timeFrame.findIndex((guest: any) => guest.time == (bookingItem.slot).toString());
          if (index !== -1) {
            time = sl.timeFrame[index].time;
          } else {
            time = sl.timeFrame[0].time;
          }
        } else {
          time = sl.timeFrame[0].time;
        }
      })
    }
    return time;
  }
};

// this function is to get the game count on plan update
export const getEvent = (bookingItem: any, plan: any) => {
  if (bookingItem && bookingItem.slot && plan.maxGame) {
    if (bookingItem.slot <= plan.maxGame) {
      return bookingItem.slot;
    }
  }

  return 1;
};

// this function is to get guest details on update
export const getGuestDetails = (slot, bookingDetail) => {
  let guests = [];
  if (bookingDetail.sessionStatus) {
    slot.map((slot) => {
      slot.timeFrame.map((tf) => {
        guests.push({ ...tf, type: slot.type });
      })
    });
  } else {
    slot.map((slot) => {
      const gs = slot.timeFrame.find((tf) => (tf.time == bookingDetail.slot));
      if (gs) {
        guests.push({ ...gs, type: slot.type });
      }
    });
  }
  return guests;
};

//return payment details json for new plan
export const getPaymentJson = (planDetails) => {
  const depositDetails = planDetails.bookingDepositDetails;
  let depositDetailsJson = {
    upfrontDepositAmount: depositDetails.depositAmount,
    upfrontDepositSymbol: depositDetails.depositSymbol,
    upfrontDepositStatus: depositDetails.upfrontDepositStatus === 'true' ? true : false,
    period: depositDetails.period,
    refundAmount: depositDetails.refundAmount,
    refundStatus: depositDetails.refundStatus === 'true' ? true : false,
    refundSymbol: depositDetails.refundSymbol,
    refundType: depositDetails.refundType,
    timeAdvanceValue: depositDetails.timeAdvanceValue
  }
  return depositDetailsJson;
};

//this function is to update the booking data JSON according to plan selected on plan click
export const updatePlanData = (temp, samePlanData, serviceDetail, outletId, businessId, selectedPlan, selectedSchedule, locationDetails, date, bookingStartTime, region, currentTag, taglist, service, venueDescription, isEdit, bookingDetail, isSingleDate) => {
  if (!samePlanData.isSame) {
    delete temp.guests;
  } else if (samePlanData.isSame && bookingDetail.serviceItemId === selectedPlan.id) { //check if reverted back to original plan, add guests from bookingdetail
    temp.guests = bookingDetail.guests;
  }
  if (temp.paymentDetails && temp.paymentDetails.depositAmounts) {
    temp.paymentDetails.depositAmounts.dealAmount = 0;
    temp.paymentDetails.depositAmounts.dealTax = 0;
  }
  // calculate remaining guest allowed as additional guest for package plan
  let packageGuestCount = selectedSchedule.guestPerPackage ? selectedSchedule.guestPerPackage : selectedSchedule.maxGuest;
  let maxAllowed = selectedSchedule.maxGuestAllowed - packageGuestCount;
  // calculate remaining guest allowed as additional guest for package plan
  temp.outletId = outletId;
  temp.businessId = businessId ? businessId : selectedPlan.businessId;
  temp.outletName = locationDetails && locationDetails.name ? locationDetails.name : serviceDetail.name;
  temp.serviceId = serviceDetail.serviceId;
  temp.serviceConfigId = selectedPlan.serviceConfigId;
  temp.serviceItemId = selectedPlan.id;
  temp.planImageUrl = selectedPlan.fullImageUrl ? selectedPlan.fullImageUrl : selectedPlan.imageUrl;
  temp.serviceItemType = selectedPlan.serviceItemType;
  temp.itemEntityType = 'SERVICE_ITEMS'
  temp.date = date;
  temp.isWaitList = false;
  temp.start = bookingStartTime;
  temp.serviceCategory = service;
  temp.planName = selectedPlan.title;
  temp.perGameDuration = selectedSchedule && selectedSchedule.perGameDuration;
  temp.venueServiceCount = 0;
  temp.serviceDescription = venueDescription;
  temp.region = region ? region : defaultRegion;
  temp.maxGuest = selectedPlan.packageStatus && selectedSchedule.guestPerPackage ? selectedSchedule.guestPerPackage : selectedSchedule.maxGuest;
  temp.maxAdditionalGuest = maxAllowed > 0 ? maxAllowed : 0;
  temp.allowCustomerEdit = selectedPlan.allowCustomerEdit;
  temp.isImmediatePayment = selectedPlan.enableImmediatePayment;
  temp.guestReport = selectedPlan.guestReport ? selectedPlan.guestReport : {};
  temp.guestReport2 = selectedPlan.guestReport2 ? selectedPlan.guestReport2 : {};
  temp.guestListReport = selectedPlan.guestListReport ? selectedPlan.guestListReport : {};
  temp.tagDetails = getTagDetails(currentTag, taglist);
  temp.waiverStatus = selectedPlan.waiverStatus;
  temp.sessionStatus = selectedPlan.sessionStatus ? selectedPlan.sessionStatus : false;
  temp.packageStatus = selectedPlan.packageStatus;
  temp.isPackageSession = selectedPlan.packageStatus && selectedSchedule.reservationSlotType === 'session' ? true : false;
  temp.adminAutoAssignStatus = selectedPlan.adminAutoAssignStatus !== undefined ? selectedPlan.adminAutoAssignStatus : true;
  temp.waitlistStatus = selectedPlan.waitlistStatus ? selectedPlan.waitlistStatus : false;
  temp.gameCardStatus = selectedPlan.gameCardStatus && selectedSchedule.showGameCard ? true : false;
  temp.isHolidayBooking = isSingleDate;
  if (isEdit) {
    temp.paymentDetails.depositDetails = getPaymentJson(selectedSchedule);
  }
  if (selectedPlan.waiverStatus) {
    temp.waiver = selectedPlan.waiver;
  } else {
    temp.waiver = [];
  }
  if (temp.gameCardStatus) {
    temp.kioskQrCode = generateQRCode();
  }
  return temp;
};

// this method is to check if the currently assignd lane is available aftere new changes
export const getSelectedLaneAvailable = (bookingAvailList, currentVenue) => {
  try {
    let newVenue = [];
    if (bookingAvailList && bookingAvailList.length) {
      let availableRes = bookingAvailList[0];
      let { availability, venueResource } = availableRes;
      // check for availabilty
      if (availability && venueResource && venueResource.length) {
        // for each venue resources currently assigned check if those are available for current scenario
        currentVenue && currentVenue.map((venue) => {
          const index = venueResource.findIndex((res: any) => res.id === venue);
          if (index !== -1) {
            newVenue.push(venue);
          }
        })
      }
    }
    return newVenue;
  } catch (error) {
    console.log('error', error);
  }
};

export const validateSC = (serviceOptions, service) => {
  let ser = ""
  if (serviceOptions && serviceOptions.length) {
    const index = serviceOptions.findIndex((serv: any) => (((serv.value).toLowerCase()) === ((service).toLowerCase())));
    if (index !== -1) {
      ser = serviceOptions[index].value;
    }
  }
  return ser;
};

const generateQRCode = () => {
  const startingDate = new Date();
  let todayDate = new Date(startingDate);
  todayDate.setDate(startingDate.getDate());
  const formattedDate = moment(todayDate).format("YYMMDDHH");
  const qrCodeValue = `KIOSOFT_ORD=${formattedDate}${Math.floor(
    10000000 + Math.random() * 90000000
  )}`;
  return qrCodeValue;
};

export const handleGameCardIncluded = (guestList: any, gcItems: any, index: number, details?: any) => {
  let guest = guestList[index];
  const { count } = guest;
  guest.gameCardIncluded = guest.gameCardIncluded ? guest.gameCardIncluded : [];
  for (let i = 0; i < gcItems.length; i++) {
    let incIndex = guest.gameCardIncluded.findIndex((gc: any) => gc.id === gcItems[i].id);
    if (count === 1) {
      let gcCount: number;
      // package
      if (guest.name.toLowerCase() === defaultName.package.toLowerCase()) {
        gcCount = details.guestPerPackage ? details.guestPerPackage : details.maxGuest;
        // per hour as slot
      } else if (guest.name.toLowerCase() === defaultName.slot.toLowerCase()) {
        gcCount = details.maxGuest;
      } else {
        gcCount = count;
      }
      if (incIndex === -1) {
        let gcInc = { ...gcItems[i], count: gcCount, amount: 0, valueType: parseInt(gcItems[i].valueType) }
        guest.gameCardIncluded.push(gcInc);
      } else {
        let gcInc = guest.gameCardIncluded[incIndex];
        if (gcInc) {
          if (guest.name.toLowerCase() === defaultName.package.toLowerCase()) {
            gcInc.count = count * (details.guestPerPackage ? details.guestPerPackage : details.maxGuest);
          } else if (guest.name.toLowerCase() === defaultName.slot.toLowerCase()) {
            gcInc = count * details.maxGuest;
          } else {
            gcInc.count = count;
          }
          gcInc.amount = 0;
        }
      }
    } else {
      let gcInc = guest.gameCardIncluded[incIndex];
      if (gcInc) {
        if (guest.name.toLowerCase() === defaultName.package.toLowerCase()) {
          gcInc.count = count * (details.guestPerPackage ? details.guestPerPackage : details.maxGuest);
        } else if (guest.name.toLowerCase() === defaultName.slot.toLowerCase()) {
          gcInc = count * details.maxGuest;
        } else {
          gcInc.count = count;
        }
        gcInc.amount = 0;
      }
    }
  }

  return guestList;
};

export const checkPaymentOption = (payOption) => {
  if (payOption === 'mppg' || payOption === 'sms' || payOption === 'email' || payOption === 'emv' || (payOption === "" || payOption === "0" || payOption === undefined)) {
    return true;
  } else {
    return false;
  }
}

export const checkAutoRefundApplicable = (bookingDetail: any, refundDetail: any) => {

  if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts) {
    let refundableAmount = 0;
    refundDetail.forEach((rd) => {
      if (rd) {
        refundableAmount += rd.refundableAmount;
      }

    })
    if (!refundableAmount) {
      return true;
    } else {
      return false;
    }
  } else {
    return true;
  }
};

export const editSplitRefundReq = (tempBooking) => {
  const req = {
    notificationFlag: true,
    outletId: tempBooking.outletId,
    date: tempBooking.date,
    outletName: tempBooking.outletName,
    total: tempBooking.paymentDetails.depositAmounts.grandTotalWAddon,
    planName: tempBooking.planName,
    venueType: tempBooking.venueType,
    slot: tempBooking.slot,
    totalGuests: tempBooking.totalGuests,
    serviceId: tempBooking.serviceId,
    resourceIds: tempBooking.resourceIds,
    requestId: tempBooking.requestId,
    bookingId: tempBooking.bookingId,
    itemId: tempBooking.itemId,
    serviceCategory: tempBooking.serviceCategory,
    update: {
      paymentDetails: tempBooking.paymentDetails,
    },
    customerDetails: tempBooking.customerDetails,
    splitPayment: tempBooking.splitPayment
  }
  return req;
}

// this method is to check the package count on plan update
export const checkPackageCount = (schedule, temp) => {
  let maxPackage = schedule.maxPackageAllowed ? schedule.maxPackageAllowed : 1;
  let isCountExceed = false;
  // check for package count exceed
  if (temp.guests && temp.guests.length) {
    isCountExceed = temp.guests[0].count > maxPackage;
  }
  // check for total guest allowed for plan exceed
  if (temp.totalGuests > schedule.maxGuestAllowed) {
    isCountExceed = true;
  }

  return isCountExceed;
};

export const getMaTotal = (depAmounts, isSign?: boolean, isMa?: boolean) => {
  let ma = 0;
  let sign = '';
  if (depAmounts) {
    let maTotal = depAmounts.maTotal - (depAmounts.maDiscTotal ? depAmounts.maDiscTotal : 0);
    if (maTotal && maTotal === depAmounts.maDiscTotal) {
      ma = 0;
      sign = '';
    } else if (maTotal && depAmounts.maDiscTotal > maTotal) {
      ma = maTotal - depAmounts.maDiscTotal;
      sign = '-';
    } else if (maTotal && maTotal > depAmounts.maDiscTotal) {//fix 1918
      ma = maTotal - depAmounts.maDiscTotal;
    } else if (maTotal && (maTotal - depAmounts.maDiscTotal) > 0 && depAmounts.maDiscTotal > (maTotal - depAmounts.maDiscTotal)) {//fix 1918 - added > 0 check
      ma = ma - depAmounts.maDiscTotal;
      sign = '-';
    } else if (maTotal && depAmounts.maDiscTotal === (maTotal - depAmounts.maDiscTotal)) {
      ma = ma;
    } else {
      ma = maTotal - depAmounts.maDiscTotal;
      if (ma < 0) { //fix 1918
        sign = '-';
      }
    }
  }
  if (isSign) {
    return sign;
  } else if (isMa && ma < 1) {
    return ma * -1;
  } else {
    return ma;
  }
};

{/** This method is to update outlet's addon list with plan's deal price */ }
export const updateAddonList = (data: any) => {
  const outletAddonList = data.outletItemList;
  const planAddonList = data.planItems && data.planItems.length && data.planItems[0].itemList;
  if (outletAddonList && outletAddonList.length && planAddonList && planAddonList.length) {
    outletAddonList.forEach((addon: any) => {
      const dealAddon = planAddonList.find((ad: any) => ad.itemId === addon.itemId);
      if (dealAddon && dealAddon.hasOwnProperty('price')) {
        addon.price = dealAddon.price;
      }
      // if (dealAddon && dealAddon.timeInAdv) {
      //   addon.timeInAdv = dealAddon.timeInAdv;
      // }
    })
  }
  return outletAddonList;
};

export const updateAddonItems = (newAddonList: any, bookingItem: any) => {
  const temp = Utils.copy(bookingItem);

  const getAmount = (addon: any) => {
    let amt = 0;
    if (addon.price === undefined || addon.price === "") {
      amt = addon.count * addon.basePrice;
    } else {
      amt = addon.count * addon.price;
    }
    return amt;
  };

  temp.addonItems.map((addon: any) => {
    // find addon in newAddonList & updated addon associated price
    const updatedAddon = newAddonList.find((ad) => ad.itemId === addon.itemId);
    if (updatedAddon) {
      addon.price = updatedAddon.price !== undefined  ? updatedAddon.price : updatedAddon.basePrice;
    }

    // update addon amounts
    const amount = getAmount(addon);
    addon.amount = amount;
    addon.subTotal = amount;
    addon.totalWTax = amount + addon.taxAmount;
  });

  return temp;
}

{/** This method is to update addon price on booking update */ }
export const handleUpdatedAddonPrice = (addon: any, newAddonList: any, bookingItem: any) => {
  const addonData = JSON.parse(JSON.stringify(addon));
  let addonSubTotal = 0, addonTotal = 0, addonTax = 0;
  {/**This function is to check if the booking already contains addon and returns its new dealPrice according to new deal's dealPrice*/ }
  const getAddonAmount = (item, addList) => {
    let amount = item.amount;
    let price = item.price;
    if (addList && addList.length) {
      const addon = addList.find((ind) => ind.itemId === item.itemId);
      if (addon) {
        price = addon.price !== undefined ? addon.price : addon.basePrice;
        amount = price * item.count;
      }
    }
    return { price, amount };
  };

  // Map booking addonItems array and update addon prices
  addonData && addonData.forEach((item: any) => {
    let subTotal = 0, totalWTax = 0, taxAmount = 0;
    let addonPrices = getAddonAmount(item, newAddonList);
    subTotal = subTotal + addonPrices.amount;
    if (item.taxPer) {
      taxAmount = Utils.getRoundedPrice((subTotal * item.taxPer) / 100, 2);
    }
    if (item.taxFlat) {
      taxAmount = taxAmount + (item.taxFlat * item.count);
    }
    totalWTax = subTotal + taxAmount;
    addonSubTotal = addonSubTotal + subTotal;
    addonTotal = Utils.getRoundedPrice((addonTotal + totalWTax), 2);
    addonTax = addonTax + taxAmount;

    // update booking data addon with new deal prices
    item.price = addonPrices.price;
    item.amount = addonPrices.amount;
    item.subTotal = subTotal;
    item.totalWTax = totalWTax;
    item.taxAmount = taxAmount;

  })

  // Update Booking Item json with updated Addon Prices
  let temp = Utils.copy(bookingItem);
  let paymentDetails = temp.paymentDetails;
  paymentDetails.addon = { subTotal: addonSubTotal, tax: addonTax, total: addonTotal };
  paymentDetails.depositAmounts.addonAmount = addonSubTotal;
  paymentDetails.depositAmounts.addonTax = addonTax;

  // Update Booking Item json with updated addonItems
  temp = updateAddonItems(newAddonList, temp);

  return temp;
};

export const resetGuestsonEdit = (booking: any) => {
  const temp = JSON.parse(JSON.stringify(booking));
  delete temp.guests;
  temp.totalGuests = 0;
  temp.venueServiceCount = 0;
  temp.paymentDetails.depositAmounts.dealAmount = 0;
  temp.paymentDetails.depositAmounts.dealTax = 0;

  return temp;
};

export const getLaneResetValue = (bookingDetail: any, newValues: any) => {
  const { totalGuests, start, end } = bookingDetail;
  const { newCount, newStart, newEnd } = newValues;
  if (totalGuests !== newCount) {
    return true;
  } else if (start !== newStart || end !== newEnd) {
    return true;
  }

  return false;
};

// this function checks if the questions list contains an admin host question
export const checkForAdminHost = (questions: any[]): boolean => {
  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return false;
  }
  else if (questions.length && questions?.find(q => q.placement === 3 && q.type === 8)) {
    return true;
  }
  return false;
};

export const getCustomerDetails = (customerValues: any) => {
  const customerDetails = {
    name: customerValues.name ? customerValues.name : 'Guest',
    bookingEmail: customerValues.bookingEmail ? customerValues.bookingEmail : '',
    bookingPhone: customerValues.bookingPhone ? customerValues.bookingPhone : '1111111111',
    paymentEmail: customerValues.paymentEmail ? customerValues.paymentEmail : '',
    paymentPhone: customerValues.paymentPhone ? customerValues.paymentPhone : '1111111111',
    prefix: customerValues.prefix ? customerValues.prefix : '',
    guestHonorName: customerValues.guestHonorName ? customerValues.guestHonorName : '',
    guestHonorAge: customerValues.guestHonorAge ? customerValues.guestHonorAge : '',
    bookingId: customerValues.bookingId ? customerValues.bookingId : '',
  }

  return customerDetails;
}

export const getAddReservationRequest = (lockResponse, planQuestions, customerValues) => {
  let request: any = {};
  let customerDetails = Utils.copy(getCustomerDetails(customerValues));
  let customerName = customerDetails.name ? customerDetails.name : 'Guest';
  let item = JSON.parse(JSON.stringify(lockResponse));
  item.title = customerDetails.guestHonorName ? customerDetails.guestHonorName : customerName;
  if (planQuestions && planQuestions.length) {
    const index = planQuestions.findIndex((ques: any) => ques.type === 1);
    if (index !== -1 && planQuestions[index].answer) {
      item.title = planQuestions[index].answer;
    }
  }
  const uid = new ShortUniqueId({ length: 10 });
  const sessionId = uid();
  if (item.waiverStatus && item.waiver && Array.isArray(item.waiver)) {
    item.waiver.forEach((form: any) => {
      if (form.status) {
        form.sessionId = sessionId;
        item.sessionId = sessionId;
      }
    })
  }
  request.items = [];
  request.items.push(item);
  request = {
    ...request,
    name: customerName,
    email: customerDetails.bookingEmail ? customerDetails.bookingEmail : '',
    phone: customerDetails.bookingPhone ? customerDetails.bookingPhone : '1111111111',
    prefix: customerDetails.prefix ? customerDetails.prefix : '',
    guestHonorName: customerDetails.guestHonorName ? customerDetails.guestHonorName : '',
    guestHonorAge: customerDetails.guestHonorAge ? customerDetails.guestHonorAge : '',
  };

  return request;
};

export const getNavigationDetails = (tempBooking, count, currentTab, edit) => {
  let payDetails = tempBooking.items[0].paymentDetails;
  let counter = count;
  let nextTab = currentTab;
  let isHandleBookingList = false;
  // only addons
  if (!tempBooking.items[0].serviceConfigId && !tempBooking.items[0].serviceItemId) {
    counter = counter + 1;
    nextTab = 'payment';
  }
  // 0 upfront payment
  else if (!edit && payDetails.depositAmounts.dealAmount === 0) {
    counter = counter + 2;
    nextTab = 'booking';
    isHandleBookingList = true;
  }
  // full payment
  else if (payDetails.status && payDetails.depositDetails.upfrontDepositStatus && payDetails.depositAmounts.balance === 0) {
    counter = counter + 2;
    nextTab = 'booking';
    isHandleBookingList = true;
  }
  // default case make payment
  else {
    counter = counter + 1;
    nextTab = 'payment';
  }

  return { counter, nextTab, isHandleBookingList };

};

/**
 * Converts an ISO date string to a timestamp in milliseconds
 * @param {string} isoDateString - Date string in ISO format (e.g. "2025-05-12T10:22:07.028Z")
 * @returns {number} Timestamp in milliseconds
 */
export const convertISOToTimestamp = (isoDateString) => {
  // Create a Date object from the ISO string
  const date = new Date(isoDateString);
  const newDate = date.getTime();
  // Return the timestamp in milliseconds
  return newDate;
};

export const getTimezoneValue = (label: string): string | undefined =>
  newRegions.find(region => region.label === label)?.value;

export const updateBookingToHolding = (booking) => {
  const payDetails = booking && booking.paymentDetails;
  const upfrontDeposit = payDetails.depositDetails.upfrontDepositStatus === true || payDetails.depositDetails.upfrontDepositStatus === 'true';
  const upfront0 = payDetails.depositDetails.upfrontDepositAmount === 0;
  if (booking && booking.status === bookingStatusList.holding) {
    return true;
  } else if (((upfrontDeposit && !upfront0) || !upfrontDeposit) && payDetails.depositAmounts.paidAmount === 0 && payDetails.depositAmounts.balance !== 0) {
    return true;
  }
  return false;
};

export const checkDealAmount = (booking: any) => {
  let total = 0;
  if (booking && Object.keys(booking).length && booking.paymentDetails && booking.paymentDetails.depositAmounts && booking.guests && booking.guests.length) {
    const dealAmount = booking.paymentDetails.depositAmounts.dealAmount ? booking.paymentDetails.depositAmounts.dealAmount : 0;
    const guests = booking?.guests;
    guests && guests.length && guests.forEach((guest: any) => {
      total = total + getGuestAmount(booking, guest.amount);
      guest.itemsIncluded && guest.itemsIncluded.forEach((item: any) => {
        total = total + item.amount;
      });
      guest.gameCardIncluded && guest.gameCardIncluded.length && guest.gameCardIncluded.forEach((item: any) => {
        total = total + item.amount;
      });
    });

    if (Utils.getRoundedPrice(dealAmount, 2) === Utils.getRoundedPrice(total, 2)) {
      return true;
    }
  }
  return false;
};

//get guest count
export const getGuestCount = (booking: any) => {
  let guestCount = 0;
  booking.guests && booking.guests.length && booking.guests.forEach((guest) => {
    if (guest.name === defaultName.package || guest.name === defaultName.slot) {
      guestCount += guest.count * (booking.maxGuest ? booking.maxGuest : 1);
    } else {
    guestCount += guest.count;
    }
  });
  return guestCount;
};
