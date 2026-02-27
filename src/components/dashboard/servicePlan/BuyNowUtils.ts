import { Utils } from "src/services/Utils";
import moment from 'moment';
import { ITEMS } from "src/types/accounting";

export const isDateEnabled = (date, schedule, checkOnlyBetween?: boolean, newValues?: any) => {
  let isDayIncluded = false;
  let isBetweenDates = false;
  const daysEnabled = schedule.days.map(day => day.value); // e.g., ["MON", "TUE"]
  const dayOfWeek = moment(date).format("ddd").toUpperCase(); // Get 3-letter day abbreviation (e.g., "MON")

  // Check if the day of the week is one of the enabled days
  if (daysEnabled.includes(dayOfWeek)) {
    isDayIncluded = true;
  }

  // Check if the date is within the start and end date range
  let startDate = schedule.startDate ? moment(schedule.startDate) : null; // Convert start date to moment object if exists
  let endDate = schedule.endDate ? moment(schedule.endDate) : null; // Convert end date to moment object if exists
  let inputDate = moment(date); // Convert input date to moment object

  // If checking only dates, set latest value entered
  if (checkOnlyBetween) {
    if (newValues.name.includes('startDate')) {
      startDate = moment(newValues.date);
    } else if (newValues.name.includes('endDate')) {
      endDate = moment(newValues.date);
    }
  }

  // Check if startDate and endDate are the same and holiday dates are present, then return error to user
  if (startDate && endDate && startDate.isSame(endDate) && schedule.isSingleDates) {
    return false;
  }

  // If single dates are not enabled and trying to change start-end date, do not check for validation and return
  if (checkOnlyBetween && !schedule.isSingleDates) {
    return true;
  }

  // If both startDate and endDate are present, check if inputDate is between them
  if (startDate && endDate) {
    if (inputDate.isBetween(startDate, endDate, undefined, '[]')) {
      isBetweenDates = true;
    }
  }
  // If only startDate is present, check if inputDate is on or after startDate
  else if (startDate && inputDate.isSameOrAfter(startDate)) {
    isBetweenDates = true;
  }
  // If only endDate is present, check if inputDate is on or before endDate
  else if (endDate && inputDate.isSameOrBefore(endDate)) {
    isBetweenDates = true;
  }
  // If both start and end date are not present
  else if (!startDate && !endDate) {
    isBetweenDates = true;
  }

  if (checkOnlyBetween) {
    return isBetweenDates;
  } else if (isDayIncluded && isBetweenDates) {
    return true;
  } else {
    return false;
  }
};

export const isDatesValid = (singleDates, schedule) => {
  let isDayIncluded = false;
  let isBetweenDates = false;
  let isDateValid = true;
  let duplicateDates = false;
  const datesSet = new Set(); // Use a Set to track unique dates

  const daysEnabled = schedule.days.map(day => day.value); // e.g., ["MON", "TUE"]

  singleDates.forEach((sd) => {
    sd.dates.forEach((date1) => {
      const date = date1.date;
      const dayOfWeek = moment(date).format("ddd").toUpperCase(); // Get 3-letter day abbreviation (e.g., "MON")

      // Check for duplicates
      const formattedDate = moment(date).format("YYYY-MM-DD");
      if (datesSet.has(formattedDate)) {
        duplicateDates = true; // Found a duplicate date
        isDateValid = false; // Set overall validity to false
      } else {
        datesSet.add(formattedDate); // Add the formatted date to the Set
      }

      // Reset flags for each date
      isDayIncluded = daysEnabled.includes(dayOfWeek); // Check if the day is enabled
      isBetweenDates = false; // Reset for each date

      // Check if the date is within the start and end date range
      const startDate = schedule.startDate ? moment(schedule.startDate) : null; // Convert start date to moment object if exists
      const endDate = schedule.endDate ? moment(schedule.endDate) : null; // Convert end date to moment object if exists
      const inputDate = moment(date); // Convert input date to moment object

      // If both startDate and endDate are present, check if inputDate is between them
      if (startDate && endDate) {
        if (inputDate.isBetween(startDate, endDate, undefined, '[]')) {
          isBetweenDates = true;
        }
      }
      // If only startDate is present, check if inputDate is on or after startDate
      else if (startDate && inputDate.isSameOrAfter(startDate)) {
        isBetweenDates = true;
      }
      // If only endDate is present, check if inputDate is on or before endDate
      else if (endDate && inputDate.isSameOrBefore(endDate)) {
        isBetweenDates = true;
      }
      // If both start and end date are not present
      else if (!startDate && !endDate) {
        isBetweenDates = true;
      }

      // If both conditions are met, set isDateValid; otherwise, set it to false
      if (!isDayIncluded || !isBetweenDates) {
        isDateValid = false;
      }
    });
  });

  if (duplicateDates) {
    isDateValid = false;
  }

  return isDateValid;
};

/**
 * Check if both startDate and endDate are present and the same
 * 
 * @param {Object} schedule - The schedule object containing startDate and endDate.
 * @returns {boolean} - Returns true if both dates are present and the same day; otherwise false.
 */
export const checkSingleDay = (schedule) => {
  let startDate = schedule.startDate ? moment(schedule.startDate) : null;
  let endDate = schedule.endDate ? moment(schedule.endDate) : null;

  if (startDate && endDate && startDate.isSame(endDate, 'day')) {
    return true;
  }

  return false;
};

/**
 * Compute added, modified and deleted single dates between two states.
 * Dates are compared using YYYY-MM-DD in the outlet's timezone agnostic manner.
 */
export const computeSingleDateChanges = (
  prevSingleDates: any[] = [],
  nextSingleDates: any[] = []
) => {
  const toKey = (d: any) => moment(d).format('YYYY-MM-DD');

  const flatten = (arr: any[]) => {
    if (!Array.isArray(arr)) return [];
    const keys: string[] = [];
    arr.forEach((sd: any) => {
      (sd?.dates || []).forEach((it: any) => {
        if (it?.date) {
          keys.push(toKey(it.date));
        }
      });
    });
    return keys;
  };

  const uniq = (arr: string[]) => Array.from(new Set(arr));

  const prevList = flatten(prevSingleDates);
  const nextList = flatten(nextSingleDates);

  const prevSet = new Set(prevList);
  const nextSet = new Set(nextList);

  const added = uniq(nextList.filter(k => !prevSet.has(k)));
  const deleted = uniq(prevList.filter(k => !nextSet.has(k)));

  const modified: Array<{ from: string; to: string }> = [];
  const maxLen = Math.max(prevList.length, nextList.length);
  for (let i = 0; i < maxLen; i += 1) {
    const from = prevList[i];
    const to = nextList[i];
    if (from && to && from !== to) {
      if (!deleted.includes(from) && !added.includes(to)) {
        modified.push({ from, to });
      }
    }
  }

  return { added, modified, deleted };
};

// Utility function to convert string path to a JSON path (array)
export const stringToJsonPath = (fieldPath) => {
  return fieldPath.split('.').map(part => part.trim());
};

// Utility function to check if customer type is duplicate
const checkIsPersonExist = (type, personTypes) => {
  let count = 0;
  personTypes && personTypes.forEach((perType) => {
    if (perType === type) {
      count += 1;
    }
  })
  if (count > 1) {
    return true;
  }
  return false;
};

const validateField = (name: string, item: any) => {
  let error: any = {};
  switch (name) {
    case 'venue':
      const { serviceCategory, venueType, serviceDescription, bookingType, from, to } = item;
      if (!serviceCategory || serviceCategory === "0") {
        error.serviceCategory = "Service Category is required";
      }
      if (!venueType || venueType === "0") {
        error.venueType = "Venue Type is required";
      }
      if (!serviceDescription || serviceDescription === "0") {
        error.serviceDescription = "Service Description is required";
      }
      if (!bookingType || bookingType === "0") {
        error.bookingType = "Booking Type is required";
      }
      if (!from || from === "0") {
        error.from = "From is required";
      }
      if (!to || to === "0") {
        error.to = "To is required";
      }
      break;
    case 'purchase':
      const purchaseFields = item;
      const { name: purchaseName, price: purchasePrice, timeFrame: purchaseTf, tax: purchaseTax } = purchaseFields;
      let updatedpurchaseTf = purchaseTf === "0" || purchaseTf === 0 ? '' : purchaseTf;
      if (!purchaseName && (!!purchasePrice || !!updatedpurchaseTf || !!purchaseTax)) {
        error.name = "Name is required";
      }
      if ((purchasePrice === undefined || purchasePrice === null || purchasePrice === "") && (!!purchaseName || !!updatedpurchaseTf || !!purchaseTax)) {
        error.price = "Price is required";
      } else if (purchasePrice < 0) {
        error.price = "Price should be positive"
      }
      if (!updatedpurchaseTf && (!!purchaseName || !!purchasePrice || !!purchaseTax)) {
        error.timeFrame = "Time Frame is required";
      }
      break;
    case 'gamecard':
      const gcFields = item;
      const { name: gcName, price: gcPrice, timeFrame: gcTimeFrame, value: gcValue, valueType: gcValueType } = gcFields;
      if (!gcName || gcName.length === 0) {
        error.name = "Name is required";
      }

      if (!gcPrice) {
        error.price = "Price is required";
      } else if (gcPrice < 0) {
        error.price = "Price should be positive"
      }

      if (!gcTimeFrame || gcTimeFrame === "0") {
        error.timeFrame = "Time Frame is required";
      }

      if (!gcValue) {
        error.value = "Value is required";
      } else if (gcValue < 0) {
        error.value = "Value should be positive"
      }

      if (!gcValueType || gcValueType === "0") {
        error.valueType = "Value Type is required";
      }
      break;
    case 'depositDetails':
      const { refundAmount, timeAdvanceValue, refundStatus, upfrontDepositStatus, depositAmount, depositSymbol, refundType, serviceFee } = item;

      // Refund Amount validation
      if (refundStatus === 'true' && refundType === 'partial' && refundAmount !== undefined && refundAmount < 1) {
        error.refundAmount = 'Refund Amount must be greater than zero';
      } else if (refundStatus === 'true' && refundType === 'partial' && refundAmount === undefined) {
        error.refundAmount = 'Refund Amount is required';
      }

      // commented it because there was no validation on previous implementation 3653
      // Time Advance Value validation 
      // if (refundStatus === 'true' && timeAdvanceValue !== undefined && timeAdvanceValue < 1) {
      //   error.timeAdvanceValue = 'Time in Advance must be greater than zero';
      // }

      // Refund Type validation
      if (refundStatus === 'true' && (!refundType || refundType === "0")) {
        error.refundType = 'Refund Type is required';
      }

      // Refund Status validation
      if (!refundStatus) {
        error.refundStatus = 'Refund Status is required';
      }

      // Upfront Deposit Status validation
      if (!upfrontDepositStatus) {
        error.upfrontDepositStatus = 'Upfront Amount Status is required';
      }

      // Deposit Amount validation
      if (upfrontDepositStatus === 'true' && depositAmount !== undefined && depositAmount < 0) {
        error.depositAmount = 'Deposit Amount must be greater than or equal to 0';
      } else if (upfrontDepositStatus === 'true' && (depositAmount === undefined || depositAmount === '')) {
        error.depositAmount = 'Deposit Amount is required';
      }
      if (upfrontDepositStatus === 'true' && depositSymbol === 'perc' && depositAmount > 100) {
        error.depositAmount = 'Invalid Deposit %';
      }

      break;
    case 'waitdepositDetails':
      const { refundAmount: waitrefundAmount, timeAdvanceValue: waittimeAdvanceValue, refundStatus: waitrefundStatus, upfrontDepositStatus: waitupfrontDepositStatus, depositAmount: waitdepositAmount, depositSymbol: waitdepositSymbol, refundType: waitrefundType } = item;

      // Refund Amount validation
      if (waitrefundStatus === 'true' && waitrefundType === 'partial' && waitrefundAmount !== undefined && waitrefundAmount < 1) {
        error.waitrefundAmount = 'Refund Amount must be greater than zero';
      } else if (waitrefundStatus === 'true' && waitrefundType === 'partial' && waitrefundAmount === undefined) {
        error.waitrefundAmount = 'Refund Amount is required';
      }

      // commented it because there was no validation on previous implementation 3653
      // Time Advance Value validation
      // if (waitrefundStatus === 'true' && waittimeAdvanceValue !== undefined && waittimeAdvanceValue < 1) {
      //   error.waittimeAdvanceValue = 'Time in Advance must be greater than zero';
      // }

      // Refund Type validation
      if (waitrefundStatus === 'true' && (!waitrefundType || waitrefundType === "0")) {
        error.waitrefundType = 'Refund Type is required';
      }

      // Deposit Amount validation
      if (waitupfrontDepositStatus === 'true' && waitdepositAmount !== undefined && waitdepositAmount < 0) {
        error.waitdepositAmount = 'Deposit Amount must be greater than or equal to 0';
      } else if (waitupfrontDepositStatus === 'true' && (waitdepositAmount === undefined || waitdepositAmount === '')) {
        error.waitdepositAmount = 'Deposit Amount is required';
      }
      if (waitupfrontDepositStatus === 'true' && waitdepositSymbol === 'perc' && waitdepositAmount > 100) {
        error.waitdepositAmount = 'Invalid Deposit %';
      }

      break;
  }

  return error;
};

const validateReservations = (type: string, guest: any, schedule?: any, isSession?: boolean) => {
  let error: any = {};

  switch (type) {
    case 'perGame':
      const { type: pgName, price: pgPrice, tax: pgTax } = guest;

      if (!pgName) {
        error.type = 'Customer Type is required';
      } else if (pgName && checkIsPersonExist(pgName, schedule.customerTypes)) {
        error.type = 'Customer Type is duplicate';
      }

      if (pgPrice === '' || pgPrice === undefined) {
        error.price = 'Price is required';
      } else if (pgPrice < 0) {
        error.price = 'Price must be positive';
      }

      if (!!pgTax && pgTax < 0) {
        error.tax = 'Tax must be positive';
      }
      break;
    case 'perHour':
      const { price: phPrice, tax: phTax } = guest;
      if (phPrice === '' || phPrice === undefined) {
        error.price = 'Price is required';
      } else if (phPrice < 0) {
        error.price = 'Price must be positive';
      }

      if (!!phTax && phTax < 0) {
        error.tax = 'Tax must be positive';
      }

      break;
    case 'perPerson':
      const { type: ppName, timeFrame } = guest;

      if (!ppName) {
        error.type = 'Customer Type is required';
      } else if (ppName && checkIsPersonExist(ppName, schedule.personTypes)) {
        error.type = 'Customer Type is duplicate';
      }

      if (timeFrame && timeFrame.length) {
        error.timeFrame = [];
        timeFrame.forEach((frame, frameIndex) => {
          error.timeFrame.push({ price: '' });
          if (frame.price === '' || frame.price === undefined) {
            error.timeFrame[frameIndex].price = 'Price is required';
          } else if (frame.price < 0) {
            error.timeFrame[frameIndex].price = 'Price must be positive';
          }

          if (!!frame.tax && frame.tax < 0) {
            error.timeFrame[frameIndex].tax = 'Tax must be positive';
          }

          if (!isSession && (!frame.time || frame.time === 0)) {
            error.timeFrame[frameIndex].time = 'Time Frame must is required';
          }
        })
      }
      break;
  }

  return error;
};

const timeInAdvValidation = (time) => {
  let error = ''
  if (time.symbol === 'day' && time.value > 365) {
    error = 'must be less than 365';
  } else if (time.symbol === 'hrs' && time.value > 168) {
    error = 'must be less than 168 (7 days)';
  } else if (time.symbol === 'min' && time.value > 1440) {
    error = 'must be less than 1440 (24 hrs)';
  }
  return error;
}

const minMaxValidation = (min, max) => {
  let error = ''
  const unitToMinutes = {
    min: 1,
    hrs: 60,
    day: 1440,
  };

  const minInMinutes = min.value * unitToMinutes[min.symbol];
  const maxInMinutes = max.value * unitToMinutes[max.symbol];

  if (maxInMinutes < minInMinutes)  {
    error = 'Max time must be greater than min time';
  }
  return error;
}

// This function is for buy now form Validation - simplified
export const handleFormValidation = (values: any) => {
  let formErrors: any = {};
  const ini = Utils.copy(values);

  // Title validation
  if (!ini.title) {
    formErrors.title = "Title is required";
  }

  // Minimum Time Advance validation
  if (Utils.isObject(ini.minimumTimeAdvance) && ini.minimumTimeAdvance.value != '') {
    formErrors.minimumTimeAdvance = timeInAdvValidation(ini.minimumTimeAdvance);
  }

  // Maximum Time Advance validation
  if (Utils.isObject(ini.maximumTimeAdvance) && ini.maximumTimeAdvance.value != '') {
    formErrors.maximumTimeAdvance = timeInAdvValidation(ini.maximumTimeAdvance);
    if (Utils.isObject(ini.minimumTimeAdvance) && ini.minimumTimeAdvance.value) {
      formErrors.maximumTimeAdvance = `${formErrors.maximumTimeAdvance ? `${formErrors.maximumTimeAdvance}, ` : ''}${minMaxValidation(ini.minimumTimeAdvance, ini.maximumTimeAdvance)}`;
    }
  }

  // Schedules validation
  formErrors.schedules = [];
  ini.schedules.forEach((sch: any, schIndex: number) => {
    formErrors.schedules.splice(schIndex, 0, { dateRange: [] });

    // Days validation
    if (!sch.days || sch.days.length < 1) {
      formErrors.schedules[schIndex].days = "Days are required";
    }

    // Date Range validation
    if (sch.dateRange) {
      sch.dateRange.forEach((range: any, rangeIndex: number) => {

        // Venue Detail Validation
        formErrors.schedules[schIndex].dateRange.splice(rangeIndex, 0, { venueDetail: [] });
        range.venueDetail.forEach((venue: any, venueIndex: number) => {
          const venError = validateField('venue', venue);
          formErrors.schedules[schIndex].dateRange[rangeIndex].venueDetail.splice(venueIndex, 0, venError);
        });

        // Booking Duration Validation
        if (range.bookingDuration) {
          if (range.perHour && range.perHour.visible) {
            if (values.packageStatus && range.reservationSlotType !== 'range') {
              // Do nothing
            } else if (!range.bookingDuration || (range.bookingDuration.length === 0)) {
              formErrors.schedules[schIndex].dateRange[rangeIndex].bookingDuration = "bookingDuration is required";
            }
          }
        }

        // minGuest Validation
        if (range.minGuest !== undefined) {
          if (!range.minGuest) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].minGuest = "minGuest is required";
          } else if (range.minGuest < 0) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].minGuest = "minGuest should be positive";
          } else if (range.minGuest > range.maxGuest) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].minGuest = "minGuest should be less than maxGuest";
          }
        }

        // maxGuest Validation
        if (range.maxGuest !== undefined) {
          if (!range.minGuest) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest is required";
          } else if (range.maxGuest < 0) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest should be positive";
          } else if (range.maxGuest < range.minGuest) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest should be greater than minGuest";
          } else if (range.maxGuest > range.maxGuestAllowed) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest should be less than maxGuestAllowed";
          }
        }

        // maxGame Validation
        if (range.maxGame !== undefined) {
          if (range.perGame && range.perGame.visible) {
            if (!range.maxGame) {
              formErrors.schedules[schIndex].dateRange[rangeIndex].maxGame = "maxGame is required";
            } else if (range.maxGame < 0) {
              formErrors.schedules[schIndex].dateRange[rangeIndex].maxGame = "maxGame should be positive";
            } else if (!range.maxGame) {
              formErrors.schedules[schIndex].dateRange[rangeIndex].maxGame = "maxGame is required";
            }
          }
        }

        // maxGuestAllowed Validation
        if (range.maxGuestAllowed !== undefined) {
          if (!range.maxGuestAllowed) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuestAllowed = "maxGuestAllowed is required";
          } else if (range.maxGuestAllowed < 0) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuestAllowed = "maxGuestAllowed should be positive";
          } else if (range.maxGuestAllowed < range.maxGuest) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuestAllowed = "maxGuestAllowed should be greater than maxGuest";
          }
        }

        // guestPerPackage Validation
        if (range.guestPerPackage !== undefined) {
          if (range.perHour && range.perHour.visible && values.packageStatus) {
            if (range.guestPerPackage < 0) {
              formErrors.schedules[schIndex].dateRange[rangeIndex].guestPerPackage = "guestPerPackage should be positive";
            } else if (!range.guestPerPackage) {
              formErrors.schedules[schIndex].dateRange[rangeIndex].guestPerPackage = "guestPerPackage is required";
            } else if (range.guestPerPackage < range.minGuest) {
              formErrors.schedules[schIndex].dateRange[rangeIndex].guestPerPackage = "guestPerPackage should be greater than minGuest";
            }
          }
        }

        // Game Card Items Validation
        if (values.gameCardStatus && range.showGameCard) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].gameCardItems = [];
          range.gameCardItems.forEach((gamecard: any, gameIndex: number) => {
            const gameError = validateField('gamecard', gamecard);
            formErrors.schedules[schIndex].dateRange[rangeIndex].gameCardItems.splice(gameIndex, 0, gameError);
          });
        }

        // Purchase Items Validation
        formErrors.schedules[schIndex].dateRange[rangeIndex].purchaseItems = [];
        range.purchaseItems.forEach((purchase: any, purchaseIndex: number) => {
          const purchaseError = validateField('purchase', purchase);
          formErrors.schedules[schIndex].dateRange[rangeIndex].purchaseItems.splice(purchaseIndex, 0, purchaseError);
        });

        // Reservation Slot Validation
        formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots = [];
        range.reservationSlots.forEach((reservation: any, reserIndex: number) => {
          formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots.splice(reserIndex, 0, {});

          // Time Increment Validation
          const { sessionStatus, packageStatus } = values;
          if (!sessionStatus && !(packageStatus && range.reservationSlotType !== 'range')) {
            if (!reservation.increment || reservation.increment === "0") {
              formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].increment = "Time Increment is required";
            }
          }

          // Per Game Validation
          if (range.perGame && range.perGame.visible) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerGame = [];
            reservation.pricePerGame.forEach((game, gameIndex) => {
              const perGameError = validateReservations('perGame', game, range);
              formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerGame.splice(gameIndex, 0, perGameError);
            })
          }

          // Per Hour Validation
          if (range.perHour && range.perHour.visible) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerHours = [];
            reservation.pricePerHours.forEach((hours, hourIndex) => {
              let perHourError = validateReservations('perHour', hours);
              formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerHours.splice(hourIndex, 0, perHourError);
            })
          }

          // Per Person Validation
          if (range.perPerson && range.perPerson.visible) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerPerson = [];
            reservation.pricePerPerson.forEach((person, personIndex) => {
              const personError = validateReservations('perPerson', person, range, values.sessionStatus);
              formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerPerson.splice(personIndex, 0, personError);
            })
          }
        });

        // Booking Deposit Details Validation
        formErrors.schedules[schIndex].dateRange[rangeIndex].bookingDepositDetails = [];
        const bookingDepositError = validateField('depositDetails', range.bookingDepositDetails);
        formErrors.schedules[schIndex].dateRange[rangeIndex].bookingDepositDetails = bookingDepositError;

        // Waitlist Deposit Details Validation
        formErrors.schedules[schIndex].dateRange[rangeIndex].waitDepositDetails = [];
        const waitDepositError = validateField('waitdepositDetails', range.waitDepositDetails);
        formErrors.schedules[schIndex].dateRange[rangeIndex].waitDepositDetails = waitDepositError;

      });
    }

    // Single Dates validation
    if (sch.isSingleDates && sch.singleDates) {
      formErrors.schedules[schIndex].singleDates = [];
      sch.singleDates.forEach((single: any, singleIndex: number) => {

        // Venue Detail Validation
        formErrors.schedules[schIndex].singleDates.splice(singleIndex, 0, { venueDetail: [] });
        single.venueDetail.forEach((venue: any, venueIndex: number) => {
          const venError = validateField('venue', venue);
          formErrors.schedules[schIndex].singleDates[singleIndex].venueDetail.splice(venueIndex, 0, venError);
        });

        // Booking Duration Validation
        if (single.bookingDuration) {
          if (single.perHour && single.perHour.visible) {
            if (values.packageStatus && single.reservationSlotType !== 'range') {
              // Do nothing
            } else if (!single.bookingDuration || (single.bookingDuration.length === 0)) {
              formErrors.schedules[schIndex].singleDates[singleIndex].bookingDuration = "bookingDuration is required";
            }
          }
        }

        // minGuest Validation
        if (single.minGuest !== undefined) {
          if (!single.minGuest) {
            formErrors.schedules[schIndex].singleDates[singleIndex].minGuest = "minGuest is required";
          } else if (single.minGuest < 0) {
            formErrors.schedules[schIndex].singleDates[singleIndex].minGuest = "minGuest should be positive";
          } else if (single.minGuest > single.maxGuest) {
            formErrors.schedules[schIndex].singleDates[singleIndex].minGuest = "minGuest should be less than maxGuest";
          }
        }

        // maxGuest Validation
        if (single.maxGuest !== undefined) {
          if (!single.maxGuest) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest is required";
          } else if (single.maxGuest < 0) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest should be positive";
          } else if (single.maxGuest < single.minGuest) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest should be greater than minGuest";
          } else if (single.maxGuest > single.maxGuestAllowed) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest should be less than maxGuestAllowed";
          }
        }

        // maxGame Validation
        if (single.maxGame !== undefined) {
          if (single.perGame && single.perGame.visible) {
            if (!single.maxGame) {
              formErrors.schedules[schIndex].singleDates[singleIndex].maxGame = "maxGame is required";
            } else if (single.maxGame < 0) {
              formErrors.schedules[schIndex].singleDates[singleIndex].maxGame = "maxGame should be positive";
            } else if (!single.maxGame) {
              formErrors.schedules[schIndex].singleDates[singleIndex].maxGame = "maxGame is required";
            }
          }
        }

        // maxGuestAllowed Validation
        if (single.maxGuestAllowed !== undefined) {
          if (!single.maxGuestAllowed) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGuestAllowed = "maxGuestAllowed is required";
          } else if (single.maxGuestAllowed < 0) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGuestAllowed = "maxGuestAllowed should be positive";
          } else if (single.maxGuestAllowed < single.maxGuest) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGuestAllowed = "maxGuestAllowed should be greater than maxGuest";
          }
        }

        // guestPerPackage Validation
        if (single.guestPerPackage !== undefined) {
          if (single.perHour && single.perHour.visible && values.packageStatus) {
            if (single.guestPerPackage < 0) {
              formErrors.schedules[schIndex].singleDates[singleIndex].guestPerPackage = "guestPerPackage should be positive";
            } else if (!single.guestPerPackage) {
              formErrors.schedules[schIndex].singleDates[singleIndex].guestPerPackage = "guestPerPackage is required";
            } else if (single.guestPerPackage < single.minGuest) {
              formErrors.schedules[schIndex].singleDates[singleIndex].guestPerPackage = "guestPerPackage should be greater than minGuest";
            }
          }
        }

        // Game Card Items Validation
        if (values.gameCardStatus && single.showGameCard) {
          formErrors.schedules[schIndex].singleDates[singleIndex].gameCardItems = [];
          single.gameCardItems.forEach((gamecard: any, gameIndex: number) => {
            const gameError = validateField('gamecard', gamecard);
            formErrors.schedules[schIndex].singleDates[singleIndex].gameCardItems.splice(gameIndex, 0, gameError);
          });
        }

        // Purchase Items Validation
        formErrors.schedules[schIndex].singleDates[singleIndex].purchaseItems = [];
        single.purchaseItems.forEach((purchase: any, purchaseIndex: number) => {
          const purchaseError = validateField('purchase', purchase);
          formErrors.schedules[schIndex].singleDates[singleIndex].purchaseItems.splice(purchaseIndex, 0, purchaseError);
        });

        // Reservation Slot Validation
        formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots = [];
        single.reservationSlots.forEach((reservation: any, reserIndex: number) => {
          formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots.splice(reserIndex, 0, {});

          // Time Increment Validation
          const { sessionStatus, packageStatus } = values;
          if (!sessionStatus && !(packageStatus && single.reservationSlotType !== 'range')) {
            if (!reservation.increment || reservation.increment === "0") {
              formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].increment = "Time Increment is required";
            }
          }

          // Per Game Validation
          if (single.perGame && single.perGame.visible) {
            formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerGame = [];
            reservation.pricePerGame.forEach((game, gameIndex) => {
              const perGameError = validateReservations('perGame', game, single);
              formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerGame.splice(gameIndex, 0, perGameError);
            })
          }

          // Per Hour Validation
          if (single.perHour && single.perHour.visible) {
            formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerHours = [];
            reservation.pricePerHours.forEach((hours, hourIndex) => {
              let perHourError = validateReservations('perHour', hours);
              formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerHours.splice(hourIndex, 0, perHourError);
            })
          }

          // Per Person Validation
          if (single.perPerson && single.perPerson.visible) {
            formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerPerson = [];
            reservation.pricePerPerson.forEach((person, personIndex) => {
              const personError = validateReservations('perPerson', person, single, values.sessionStatus);
              formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerPerson.splice(personIndex, 0, personError);
            })
          }
        });

        // Booking Deposit Details Validation
        formErrors.schedules[schIndex].singleDates[singleIndex].bookingDepositDetails = [];
        const bookingDepositError = validateField('depositDetails', single.bookingDepositDetails);
        formErrors.schedules[schIndex].singleDates[singleIndex].bookingDepositDetails = bookingDepositError;

        // Waitlist Deposit Details Validation
        formErrors.schedules[schIndex].singleDates[singleIndex].waitDepositDetails = [];
        const waitDepositError = validateField('waitdepositDetails', single.waitDepositDetails);
        formErrors.schedules[schIndex].singleDates[singleIndex].waitDepositDetails = waitDepositError;

      });
    }
  });

  console.log('onsubmit errors: ', formErrors);
  return formErrors;
};

// This function is for buy now form Validation - simplified
export const handleScheduleValidation = (values: any, schedule: any, schIndex: number) => {
  let formErrors: any = {};
  const sch = Utils.copy(schedule);

  // Schedules validation
  formErrors.schedules = [];
  formErrors.schedules.splice(schIndex, 0, { dateRange: [] });

  // Days validation
  if (!sch.days || sch.days.length < 1) {
    formErrors.schedules[schIndex].days = "Days are required";
  }

  // Date Range validation
  if (sch.dateRange) {
    sch.dateRange.forEach((range: any, rangeIndex: number) => {

      // Venue Detail Validation
      formErrors.schedules[schIndex].dateRange.splice(rangeIndex, 0, { venueDetail: [] });
      range.venueDetail.forEach((venue: any, venueIndex: number) => {
        const venError = validateField('venue', venue);
        formErrors.schedules[schIndex].dateRange[rangeIndex].venueDetail.splice(venueIndex, 0, venError);
      });

      // Booking Duration Validation
      if (range.bookingDuration) {
        if (range.perHour && range.perHour.visible) {
          if (values.packageStatus && range.reservationSlotType !== 'range') {
            // Do nothing
          } else if (!range.bookingDuration || (range.bookingDuration.length === 0)) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].bookingDuration = "bookingDuration is required";
          }
        }
      }

      // minGuest Validation
      if (range.minGuest !== undefined) {
        if (!range.minGuest) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].minGuest = "minGuest is required";
        } else if (range.minGuest < 0) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].minGuest = "minGuest should be positive";
        } else if (range.minGuest > range.maxGuest) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].minGuest = "minGuest should be less than maxGuest";
        }
      }

      // maxGuest Validation
      if (range.maxGuest !== undefined) {
        if (!range.minGuest) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest is required";
        } else if (range.maxGuest < 0) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest should be positive";
        } else if (range.maxGuest < range.minGuest) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest should be greater than minGuest";
        } else if (range.maxGuest > range.maxGuestAllowed) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuest = "maxGuest should be less than maxGuestAllowed";
        }
      }

      // maxGame Validation
      if (range.maxGame !== undefined) {
        if (range.perGame && range.perGame.visible) {
          if (!range.maxGame) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGame = "maxGame is required";
          } else if (range.maxGame < 0) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGame = "maxGame should be positive";
          } else if (!range.maxGame) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].maxGame = "maxGame is required";
          }
        }
      }

      // maxGuestAllowed Validation
      if (range.maxGuestAllowed !== undefined) {
        if (!range.maxGuestAllowed) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuestAllowed = "maxGuestAllowed is required";
        } else if (range.maxGuestAllowed < 0) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuestAllowed = "maxGuestAllowed should be positive";
        } else if (range.maxGuestAllowed < range.maxGuest) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].maxGuestAllowed = "maxGuestAllowed should be greater than maxGuest";
        }
      }

      // guestPerPackage Validation
      if (range.guestPerPackage !== undefined) {
        if (range.perHour && range.perHour.visible && values.packageStatus) {
          if (range.guestPerPackage < 0) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].guestPerPackage = "guestPerPackage should be positive";
          } else if (!range.guestPerPackage) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].guestPerPackage = "guestPerPackage is required";
          } else if (range.guestPerPackage < range.minGuest) {
            formErrors.schedules[schIndex].dateRange[rangeIndex].guestPerPackage = "guestPerPackage should be greater than minGuest";
          }
        }
      }

      // Game Card Items Validation
      if (values.gameCardStatus && range.showGameCard) {
        formErrors.schedules[schIndex].dateRange[rangeIndex].gameCardItems = [];
        range.gameCardItems.forEach((gamecard: any, gameIndex: number) => {
          const gameError = validateField('gamecard', gamecard);
          formErrors.schedules[schIndex].dateRange[rangeIndex].gameCardItems.splice(gameIndex, 0, gameError);
        });
      }

      // Purchase Items Validation
      formErrors.schedules[schIndex].dateRange[rangeIndex].purchaseItems = [];
      range.purchaseItems.forEach((purchase: any, purchaseIndex: number) => {
        const purchaseError = validateField('purchase', purchase);
        formErrors.schedules[schIndex].dateRange[rangeIndex].purchaseItems.splice(purchaseIndex, 0, purchaseError);
      });

      // Reservation Slot Validation
      formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots = [];
      range.reservationSlots.forEach((reservation: any, reserIndex: number) => {
        formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots.splice(reserIndex, 0, {});

        // Time Increment Validation
        const { sessionStatus, packageStatus } = values;
        if (!sessionStatus && !(packageStatus && range.reservationSlotType !== 'range')) {
          if (!reservation.increment || reservation.increment === "0") {
            formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].increment = "Time Increment is required";
          }
        }

        // Per Game Validation
        if (range.perGame && range.perGame.visible) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerGame = [];
          reservation.pricePerGame.forEach((game, gameIndex) => {
            const perGameError = validateReservations('perGame', game, range);
            formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerGame.splice(gameIndex, 0, perGameError);
          })
        }

        // Per Hour Validation
        if (range.perHour && range.perHour.visible) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerHours = [];
          reservation.pricePerHours.forEach((hours, hourIndex) => {
            let perHourError = validateReservations('perHour', hours);
            formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerHours.splice(hourIndex, 0, perHourError);
          })
        }

        // Per Person Validation
        if (range.perPerson && range.perPerson.visible) {
          formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerPerson = [];
          reservation.pricePerPerson.forEach((person, personIndex) => {
            const personError = validateReservations('perPerson', person, range, values.sessionStatus);
            formErrors.schedules[schIndex].dateRange[rangeIndex].reservationSlots[reserIndex].pricePerPerson.splice(personIndex, 0, personError);
          })
        }
      });

      // Booking Deposit Details Validation
      formErrors.schedules[schIndex].dateRange[rangeIndex].bookingDepositDetails = [];
      const bookingDepositError = validateField('depositDetails', range.bookingDepositDetails);
      formErrors.schedules[schIndex].dateRange[rangeIndex].bookingDepositDetails = bookingDepositError;

      // Waitlist Deposit Details Validation
      formErrors.schedules[schIndex].dateRange[rangeIndex].waitDepositDetails = [];
      const waitDepositError = validateField('waitdepositDetails', range.waitDepositDetails);
      formErrors.schedules[schIndex].dateRange[rangeIndex].waitDepositDetails = waitDepositError;

    });
  }

  // Single Dates validation
  if (sch.isSingleDates && sch.singleDates) {
    formErrors.schedules[schIndex].singleDates = [];
    sch.singleDates.forEach((single: any, singleIndex: number) => {

      // Venue Detail Validation
      formErrors.schedules[schIndex].singleDates.splice(singleIndex, 0, { venueDetail: [] });
      single.venueDetail.forEach((venue: any, venueIndex: number) => {
        const venError = validateField('venue', venue);
        formErrors.schedules[schIndex].singleDates[singleIndex].venueDetail.splice(venueIndex, 0, venError);
      });

      // Booking Duration Validation
      if (single.bookingDuration) {
        if (single.perHour && single.perHour.visible) {
          if (values.packageStatus && single.reservationSlotType !== 'range') {
            // Do nothing
          } else if (!single.bookingDuration || (single.bookingDuration.length === 0)) {
            formErrors.schedules[schIndex].singleDates[singleIndex].bookingDuration = "bookingDuration is required";
          }
        }
      }

      // minGuest Validation
      if (single.minGuest !== undefined) {
        if (!single.minGuest) {
          formErrors.schedules[schIndex].singleDates[singleIndex].minGuest = "minGuest is required";
        } else if (single.minGuest < 0) {
          formErrors.schedules[schIndex].singleDates[singleIndex].minGuest = "minGuest should be positive";
        } else if (single.minGuest > single.maxGuest) {
          formErrors.schedules[schIndex].singleDates[singleIndex].minGuest = "minGuest should be less than maxGuest";
        }
      }

      // maxGuest Validation
      if (single.maxGuest !== undefined) {
        if (!single.maxGuest) {
          formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest is required";
        } else if (single.maxGuest < 0) {
          formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest should be positive";
        } else if (single.maxGuest < single.minGuest) {
          formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest should be greater than minGuest";
        } else if (single.maxGuest > single.maxGuestAllowed) {
          formErrors.schedules[schIndex].singleDates[singleIndex].maxGuest = "maxGuest should be less than maxGuestAllowed";
        }
      }

      // maxGame Validation
      if (single.maxGame !== undefined) {
        if (single.perGame && single.perGame.visible) {
          if (!single.maxGame) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGame = "maxGame is required";
          } else if (single.maxGame < 0) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGame = "maxGame should be positive";
          } else if (!single.maxGame) {
            formErrors.schedules[schIndex].singleDates[singleIndex].maxGame = "maxGame is required";
          }
        }
      }

      // maxGuestAllowed Validation
      if (single.maxGuestAllowed !== undefined) {
        if (!single.maxGuestAllowed) {
          formErrors.schedules[schIndex].singleDates[singleIndex].maxGuestAllowed = "maxGuestAllowed is required";
        } else if (single.maxGuestAllowed < 0) {
          formErrors.schedules[schIndex].singleDates[singleIndex].maxGuestAllowed = "maxGuestAllowed should be positive";
        } else if (single.maxGuestAllowed < single.maxGuest) {
          formErrors.schedules[schIndex].singleDates[singleIndex].maxGuestAllowed = "maxGuestAllowed should be greater than maxGuest";
        }
      }

      // guestPerPackage Validation
      if (single.guestPerPackage !== undefined) {
        if (single.perHour && single.perHour.visible && values.packageStatus) {
          if (single.guestPerPackage < 0) {
            formErrors.schedules[schIndex].singleDates[singleIndex].guestPerPackage = "guestPerPackage should be positive";
          } else if (!single.guestPerPackage) {
            formErrors.schedules[schIndex].singleDates[singleIndex].guestPerPackage = "guestPerPackage is required";
          } else if (single.guestPerPackage < single.minGuest) {
            formErrors.schedules[schIndex].singleDates[singleIndex].guestPerPackage = "guestPerPackage should be greater than minGuest";
          }
        }
      }

      // Game Card Items Validation
      if (values.gameCardStatus && single.showGameCard) {
        formErrors.schedules[schIndex].singleDates[singleIndex].gameCardItems = [];
        single.gameCardItems.forEach((gamecard: any, gameIndex: number) => {
          const gameError = validateField('gamecard', gamecard);
          formErrors.schedules[schIndex].singleDates[singleIndex].gameCardItems.splice(gameIndex, 0, gameError);
        });
      }

      // Purchase Items Validation
      formErrors.schedules[schIndex].singleDates[singleIndex].purchaseItems = [];
      single.purchaseItems.forEach((purchase: any, purchaseIndex: number) => {
        const purchaseError = validateField('purchase', purchase);
        formErrors.schedules[schIndex].singleDates[singleIndex].purchaseItems.splice(purchaseIndex, 0, purchaseError);
      });

      // Reservation Slot Validation
      formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots = [];
      single.reservationSlots.forEach((reservation: any, reserIndex: number) => {
        formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots.splice(reserIndex, 0, {});

        // Time Increment Validation
        const { sessionStatus, packageStatus } = values;
        if (!sessionStatus && !(packageStatus && single.reservationSlotType !== 'range')) {
          if (!reservation.increment || reservation.increment === "0") {
            formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].increment = "Time Increment is required";
          }
        }

        // Per Game Validation
        if (single.perGame && single.perGame.visible) {
          formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerGame = [];
          reservation.pricePerGame.forEach((game, gameIndex) => {
            const perGameError = validateReservations('perGame', game, single);
            formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerGame.splice(gameIndex, 0, perGameError);
          })
        }

        // Per Hour Validation
        if (single.perHour && single.perHour.visible) {
          formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerHours = [];
          reservation.pricePerHours.forEach((hours, hourIndex) => {
            let perHourError = validateReservations('perHour', hours);
            formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerHours.splice(hourIndex, 0, perHourError);
          })
        }

        // Per Person Validation
        if (single.perPerson && single.perPerson.visible) {
          formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerPerson = [];
          reservation.pricePerPerson.forEach((person, personIndex) => {
            const personError = validateReservations('perPerson', person, single, values.sessionStatus);
            formErrors.schedules[schIndex].singleDates[singleIndex].reservationSlots[reserIndex].pricePerPerson.splice(personIndex, 0, personError);
          })
        }
      });

      // Booking Deposit Details Validation
      formErrors.schedules[schIndex].singleDates[singleIndex].bookingDepositDetails = [];
      const bookingDepositError = validateField('depositDetails', single.bookingDepositDetails);
      formErrors.schedules[schIndex].singleDates[singleIndex].bookingDepositDetails = bookingDepositError;

      // Waitlist Deposit Details Validation
      formErrors.schedules[schIndex].singleDates[singleIndex].waitDepositDetails = [];
      const waitDepositError = validateField('waitdepositDetails', single.waitDepositDetails);
      formErrors.schedules[schIndex].singleDates[singleIndex].waitDepositDetails = waitDepositError;

    });
  }

  console.log('onsubmit errors: ', formErrors);
  return formErrors;
};

export const getAccountingGuestPurchaseDetails = (planDetail: any) => {
  const ini = Utils.copy(planDetail);

  ini.schedules && ini.schedules.length && ini.schedules.forEach((sch: any) => {
    let newData = [];
    let customers = new Set();
    let saleItems = new Set();

    // Helper function to check for duplicates
    const isDuplicate = (id, name) => {
      return newData.some(item => item.id === id && item.name === name);
    };

    // Date Range Loop
    sch.dateRange && sch.dateRange.length && sch.dateRange.map((schedule: any) => {
      // Set Guest Data
      schedule.reservationSlots.forEach((reservation: any) => {
        // per game
        if (schedule.perGame && schedule.perGame.visible) {
          reservation.pricePerGame.forEach((slot) => {
            if (!isDuplicate(slot.id, slot.type)) {
              newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
            }
          });
        }
        // per hour
        if (schedule.perHour && schedule.perHour.visible) {
          reservation.pricePerHours.forEach((slot) => {
            if (!isDuplicate(slot.id, slot.guest)) {
              newData.push({ name: slot.guest, id: slot.id, type: ITEMS.guest });
            }
          });
        }
        // per person
        if (schedule.perPerson && schedule.perPerson.visible) {
          reservation.pricePerPerson.forEach((slot) => {
            if (!isDuplicate(slot.id, slot.type)) {
              newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
            }
          });
        }
      });

      // Set Purchase Items
      if (schedule.purchaseItems && schedule.purchaseItems.length) {
        schedule.purchaseItems.forEach((items) => {
          if (items.name && !isDuplicate(items.id, items.name)) {
            newData.push({ name: items.name, id: items.id, type: ITEMS.saleItem });
          }
        });
      }
    });

    // Single Dates Loop
    sch.isSingleDates && sch.singleDates && sch.singleDates.length && sch.singleDates.map((schedule: any) => {
      // Set Guest Data
      schedule.reservationSlots.forEach((reservation: any) => {
        // per game
        if (schedule.perGame && schedule.perGame.visible) {
          reservation.pricePerGame.forEach((slot) => {
            if (!isDuplicate(slot.id, slot.type)) {
              newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
            }
          });
        }
        // per hour
        if (schedule.perHour && schedule.perHour.visible) {
          reservation.pricePerHours.forEach((slot) => {
            if (!isDuplicate(slot.id, slot.guest)) {
              newData.push({ name: slot.guest, id: slot.id, type: ITEMS.guest });
            }
          });
        }
        // per person
        if (schedule.perPerson && schedule.perPerson.visible) {
          reservation.pricePerPerson.forEach((slot) => {
            if (!isDuplicate(slot.id, slot.type)) {
              newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
            }
          });
        }

        // Set Purchase Items
        if (schedule.purchaseItems && schedule.purchaseItems.length) {
          schedule.purchaseItems.forEach((items) => {
            if (items.name && !isDuplicate(items.id, items.name)) {
              newData.push({ name: items.name, id: items.id, type: ITEMS.saleItem });
            }
          });
        }
      });
    });

    sch.accountingDataSet = newData;
  });

  console.log("ini.schedules", ini.schedules);
  return ini;
};

export const updateScheduleAccounting = (schedule: any) => {
  const sch = Utils.copy(schedule);
  let newData = [];

  // Helper function to check for duplicates
  const isDuplicate = (id, name) => {
    return newData.some(item => item.id === id && item.name === name);
  };

  // Date Range Loop
  sch.dateRange && sch.dateRange.length && sch.dateRange.map((schedule: any) => {
    // Set Guest Data
    schedule.reservationSlots.forEach((reservation: any) => {
      // per game
      if (schedule.perGame && schedule.perGame.visible) {
        reservation.pricePerGame.forEach((slot) => {
          if (!isDuplicate(slot.id, slot.type)) {
            newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
          }
        });
      }
      // per hour
      if (schedule.perHour && schedule.perHour.visible) {
        reservation.pricePerHours.forEach((slot) => {
          if (!isDuplicate(slot.id, slot.guest)) {
            newData.push({ name: slot.guest, id: slot.id, type: ITEMS.guest });
          }
        });
      }
      // per person
      if (schedule.perPerson && schedule.perPerson.visible) {
        reservation.pricePerPerson.forEach((slot) => {
          if (!isDuplicate(slot.id, slot.type)) {
            newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
          }
        });
      }
    });

    // Set Purchase Items
    if (schedule.purchaseItems && schedule.purchaseItems.length) {
      schedule.purchaseItems.forEach((items) => {
        if (items.name && !isDuplicate(items.id, items.name)) {
          newData.push({ name: items.name, id: items.id, type: ITEMS.saleItem });
        }
      });
    }
  });

  // Single Dates Loop
  sch.isSingleDates && sch.singleDates && sch.singleDates.length && sch.singleDates.map((schedule: any) => {
    // Set Guest Data
    schedule.reservationSlots.forEach((reservation: any) => {
      // per game
      if (schedule.perGame && schedule.perGame.visible) {
        reservation.pricePerGame.forEach((slot) => {
          if (!isDuplicate(slot.id, slot.type)) {
            newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
          }
        });
      }
      // per hour
      if (schedule.perHour && schedule.perHour.visible) {
        reservation.pricePerHours.forEach((slot) => {
          if (!isDuplicate(slot.id, slot.guest)) {
            newData.push({ name: slot.guest, id: slot.id, type: ITEMS.guest });
          }
        });
      }
      // per person
      if (schedule.perPerson && schedule.perPerson.visible) {
        reservation.pricePerPerson.forEach((slot) => {
          if (!isDuplicate(slot.id, slot.type)) {
            newData.push({ name: slot.type, id: slot.id, type: ITEMS.guest });
          }
        });
      }

      // Set Purchase Items
      if (schedule.purchaseItems && schedule.purchaseItems.length) {
        schedule.purchaseItems.forEach((items) => {
          if (items.name && !isDuplicate(items.id, items.name)) {
            newData.push({ name: items.name, id: items.id, type: ITEMS.saleItem });
          }
        });
      }
    });
  });
  console.log("updatedAccountingData", newData);
  return newData;
};

// update the change the in form and update redux to alert user
export const handleScheduleRedux = (scheduleUpdate, index, isRemove?: boolean, isAutoUpdate?: boolean) => {
  const tempUpdate = Utils.copy(scheduleUpdate);

  if (isRemove) {
    //remove index from scheduleUpdate
    if (tempUpdate.isUpdated) {
      const removeIndex = tempUpdate.index.indexOf(index);
      if (removeIndex !== -1) {
        tempUpdate.index.splice(removeIndex, 1);
      }
    }
    // adjust the remaining indexes to match with the latest schedules
    tempUpdate.index.forEach((ind, i) => {
      if (ind > index) {
        tempUpdate.index[i] -= 1;
      }
    });
    // set isupdated to false, if the index array is empty
    if (tempUpdate.index.length === 0) {
      tempUpdate.isUpdated = false;
      tempUpdate.index = [];
    }
  } else {
    if (isAutoUpdate) {
      tempUpdate.isAutoUpdated = true;
    } else {
      tempUpdate.isUpdated = true;
    }
    // Add index if not already present
    if (tempUpdate.index.findIndex((ind) => ind === index) === -1) {
      tempUpdate.index.push(index);
    }
  }

  return tempUpdate;
};

/**
 * Utility function to handle time conversions and rounding for reservations
 * @param outletRegion - The timezone of the outlet
 * @param timeIncrement - The time increment in minutes
 * @param customStartTime - Optional custom start time (moment object)
 * @returns Object containing rounded times and minutes
 */
export const getReservationTimes = (outletRegion: string) => {
  // Get current time in outlet's timezone
  const now = moment().tz(outletRegion);
  
  // Round up minutes to nearest 30 minutes
  const currentMinutes = now.minutes();
  const roundedMinutes = Math.ceil(currentMinutes / 30) * 30;
  
  // Create start time with rounded minutes
  const startTime = now.clone().minutes(roundedMinutes).seconds(0).milliseconds(0);
  
  // Calculate end time (2 hours after start time)
  const endTime = startTime.clone().add(2, 'hours');
  
  // Calculate minutes since midnight for both times
  const fromMin = (startTime.hour() * 60) + startTime.minutes();
  const toMin = (endTime.hour() * 60) + endTime.minutes();
  
  return {
    from: startTime.toDate(),
    to: endTime.toDate(),
    fromMin,
    toMin
  };
};

export const convertReservationTimes = (schedule: any, outletRegion: string, defaultRegion: string) => {
  let updatedSchedule = Utils.copy(schedule);

  // Convert times for dateRange reservationSlots
  if (updatedSchedule.dateRange) {
    updatedSchedule.dateRange = updatedSchedule.dateRange.map(dateRange => {
      if (dateRange.reservationSlots) {
        dateRange.reservationSlots = dateRange.reservationSlots.map(reservation => {
          if ((reservation.from || reservation.to) && (!reservation.fromMin || !reservation.toMin)) {
            const fromMoment = moment(reservation.from).tz(outletRegion || defaultRegion);
            const toMoment = moment(reservation.to).tz(outletRegion || defaultRegion);

            return {
              ...reservation,
              fromMin: Utils.getTimeInMinutes(fromMoment.hours(), fromMoment.minutes()),
              toMin: Utils.getTimeInMinutes(toMoment.hours(), toMoment.minutes())
            };
          }
          return reservation;
        });
      }
      if (dateRange.isActive === undefined) {
        dateRange.isActive = true;
      }
      return dateRange;
    });
  }

  // Convert times for singleDates reservationSlots
  if (updatedSchedule.singleDates) {
    updatedSchedule.singleDates = updatedSchedule.singleDates.map(singleDate => {
      if (singleDate.reservationSlots) {
        singleDate.reservationSlots = singleDate.reservationSlots.map(reservation => {
          if ((reservation.from || reservation.to) && (!reservation.fromMin || !reservation.toMin)) {
            const fromMoment = moment(reservation.from).tz(outletRegion || defaultRegion);
            const toMoment = moment(reservation.to).tz(outletRegion || defaultRegion);

            return {
              ...reservation,
              fromMin: Utils.getTimeInMinutes(fromMoment.hours(), fromMoment.minutes()),
              toMin: Utils.getTimeInMinutes(toMoment.hours(), toMoment.minutes())
            };
          }
          return reservation;
        });
      }
      if (singleDate.isActive === undefined) {
        singleDate.isActive = true;
      }
      return singleDate;
    });
  }

  return updatedSchedule;
};

export const getActiveCategories = (categories: any) => {
  return categories.filter((category: any) => category.enable === true || category.enable === 'true');
};

export const updateCategory = (accountingData: any) => {
  const accounting = Utils.copy(accountingData.items);
  accounting.map((item: any) => {
    item.category = '';
    item.categoryId = '';
  });
  const finalAccounting = {
    ...accountingData,
    items: accounting
  };
  return finalAccounting;
};

/**
 * Get the latest (maximum) date among all single dates in a schedule.
 * Returns a JavaScript Date or null if none found.
 */
export const getMaxSingleDate = (schedule: any): Date | null => {
  if (!schedule || !Array.isArray(schedule.singleDates)) {
    return null;
  }
  let maxMoment: any = null;
  schedule.singleDates.forEach((sd: any) => {
    (sd?.dates || []).forEach((dd: any) => {
      const m = dd?.date ? moment(dd.date) : null;
      if (m && m.isValid()) {
        if (!maxMoment || m.isAfter(maxMoment)) {
          maxMoment = m;
        }
      }
    });
  });
  return maxMoment ? maxMoment.toDate() : null;
};