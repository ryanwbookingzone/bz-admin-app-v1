import { current } from "immer";
import { split } from "lodash";
import { defaultName, amountKeys } from "src/constants";
import { Utils } from "src/services/Utils";

export const dollarSymbol = "$";

{/** This function to format price upto 2 decimal place and return value in string */ }
export const formatPrice = (num) => {
  return (Math.round(num * 100) / 100).toFixed(2);
};

const percentage = (perc, total) => {
  const result = ((perc / 100) * total).toFixed(2);
  return result;
};

{/**This function is to get the plan type */ }
export const getPlanTypeLabel = (planType: string) => {
  let label = "";
  if (planType === "PER_HOUR") {
    label = "Per Hour";
  } else if (planType === "PER_GAME") {
    label = "Per Event";
  } else if (planType === "PER_PERSON") {
    label = "Per Person";
  }
  return label;
};

{/** This function is to get the slot type */ }
export const getSlotType = (planType: string, booking: any) => {
  if (planType === "PER_HOUR" || planType === "PER_PERSON") {
    if (booking.isPackageSession) {
      return defaultName.slot;
    } else {
      return defaultName.hour;
    }
  } else {
    return defaultName.event;
  }
};

{/** This function is to get the guest type */ }
export const getGuestType = (booking: any, i: number) => {
  if (booking.planType === "PER_HOUR") {
    if (booking.perHourAsGuest === "slot") {
      return defaultName.slot;
    } else if (booking.packageStatus || booking.isPackageSession) {
      if (i) {
        return defaultName.additional;
      } else {
        return defaultName.package;
      }
    } else {
      return defaultName.guest;
    }
  } else {
    return booking.guests[i].name;
  }
};

{/** This function is to get the guest amount */ }
export const getGuestAmount = (booking: any, amount) => {
  let totalAmount = 0;
  if (booking && (booking.planType === "PER_GAME" || (booking.planType === 'PER_HOUR' && !booking.packageStatus))) {
    if (booking.planType === 'PER_HOUR' && booking.guests[0].name !== defaultName.slot) {
      totalAmount = amount * booking.slot * booking.venueServiceCount;
    } else {
      totalAmount = amount * booking.slot;
    }
  } else {
    totalAmount = amount;
  }
  return totalAmount;
};

{/** This function is to get the total items included for all guests */ }
export const getTotalItemCount = (booking: any, itemName: string) => {
  let totalCount = 0;
  booking.guests.forEach((guest) => {
    {
      guest.itemsIncluded && guest.itemsIncluded.forEach((item) => {
        if (item.name === itemName) {
          totalCount = totalCount + item.count;
        }
      })
    }
  });

  return totalCount;
};

{/** This function is to get the amount of total items included for all guests */ }
export const getTotalItemAmount = (booking: any, itemName: string) => {
  let totalAmount = 0;
  let slot = booking.slot ? booking.slot : 1;
  booking.guests.forEach((guest) => {
    {
      guest.itemsIncluded &&
        guest.itemsIncluded.forEach((item) => {
          if (item.name === itemName) {
            if (item.timeFrame === "ALL") {
              totalAmount = totalAmount + item.amount;
            } else {
              totalAmount = totalAmount + item.amount * slot;
            }
          }
        })
    }
  });
  return totalAmount;
};


export const getTotalGameCardCount = (booking: any, itemId: string) => {
  let totalCount = 0;
  booking.guests.forEach((guest) => {
    {
      guest.gameCardIncluded && guest.gameCardIncluded.forEach((item) => {
        if (item.id === itemId) {
          totalCount = totalCount + item.count;
        }
      })
    }
  });

  return totalCount;
};

export const getTotalGameCardAmount = (booking: any, itemId: string) => {
  let totalAmount = 0;
  booking.guests.forEach((guest) => {
    {
      guest.gameCardIncluded && guest.gameCardIncluded.forEach((item) => {
        if (item.id === itemId) {
          totalAmount = totalAmount + item.amount;
        }
      })
    }
  });

  return totalAmount;
};
export const serviceFeeRequestForPromo = (booking: any, promoCode: string, isPromoApplied: boolean, customerValues: any) => {
  let totalGuests = booking.totalGuests;
  if (booking.planType === 'PER_HOUR' && booking.guests && booking.guests[1] && booking.guests[1].count) {
    totalGuests = totalGuests + booking.guests[1].count;
  }
  const items = [
    {
      bookingDate: booking.date,
      outletId: booking.outletId,
      businessId: booking.businessId,
      planId: booking.serviceItemId,
      depositDetails: booking.paymentDetails.depositDetails,
      addon: booking.addonItems ? booking.addonItems : [],
      depositAmounts: booking.paymentDetails.depositAmounts,
      dealConfig: {
        serviceCategory: booking.serviceCategory,
        planType: booking.planType,
      },
    },
  ];
  const req = {
    isWaitList: booking.isWaitList,
    paymentStatus: booking.paymentDetails.depositAmounts.upfront === 0 ? false : booking.paymentDetails.status,
    source: "frontDesk",
    promoCode: promoCode,
    customerDetails: {
      email: customerValues.bookingEmail,
      name: customerValues.name,
      phoneNo: customerValues.bookingPhone
    },
    items,
  };
  if (isPromoApplied) {
    delete req.promoCode;
  }
  return req;
};

export const upfront0 = (bookingDetail) => {
  if (bookingDetail.paymentDetails.depositDetails.upfrontDepositAmount === 0 && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus) {
    return true;
  }

  return false;
}

export const upfrontBooking = (bookingDetail) => {
  if (bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus === true || bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus === "true"
    && bookingDetail.paymentDetails.depositAmounts.balance !== 0) {
    return true;
  }

  if (bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && (!bookingDetail.paymentDetails.status || (bookingDetail.paymentDetails.status && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && bookingDetail.paymentDetails.depositAmounts.upfrontDepositAmount === 0 && bookingDetail.paymentDetails.depositAmounts.paidAmount === 0))) {
    return true;
  }

  return false;
}

export const getUpdatedSplitDetails = (splitPayDetails: any, balance?: number, unpaid?: boolean) => {
  // Check if splitDetail is undefined
  if (!splitPayDetails) {
    throw new Error("Split detail is undefined.");
  }

  // Check if splitPayments is undefined or has a length of 0
  if (!splitPayDetails.splitPayments || splitPayDetails.splitPayments.length === 0) {
    throw new Error("SplitPayments is undefined or empty.");
  }

  const splitDetail = Utils.copy(splitPayDetails);
  // Calculate total amounts and update relevant properties in the splitDetail
  let totalSplitAmount: number = 0;
  let totalPaidAmount: number = 0;
  let totalSplitTip: number = 0;
  let totalPaidSplitTip: number = 0;
  let amount: number = 0;
  if (splitPayDetails && splitPayDetails.splitPayments && Object.keys(splitPayDetails.splitPayments).length) {
    splitDetail.splitPayments.forEach((split: any) => {
      split.payments && split.payments.forEach((customer: any) => {
        if (customer.transId) {
          // Update the status and payment method based on the paymentStatus
          customer.status = customer.paymentStatus === 2;
          customer.paymentMethod = customer.paymentStatus === 2 ? customer.transactionDetails.type : '';
          // Calculate amounts
          // If balance, only calculate for current split
          if (balance || unpaid) {
            if (split.paymentStatus === 1) {
              if (customer.paymentStatus === 2) {
                if (customer.tip) { totalPaidSplitTip = totalPaidSplitTip + customer.tip; }
                totalPaidAmount = totalPaidAmount + customer.splitAmt;
              }
              if (customer.tip) { totalSplitTip = totalSplitTip + customer.tip; }
              totalSplitAmount = totalSplitAmount + customer.splitAmt;
            }
          } else {
            if (customer.paymentStatus === 2) {
              if (customer.tip) { totalPaidSplitTip = totalPaidSplitTip + customer.tip; }
              totalPaidAmount = totalPaidAmount + customer.splitAmt;
            }
            if (customer.tip) { totalSplitTip = totalSplitTip + customer.tip; }
            totalSplitAmount = totalSplitAmount + customer.splitAmt;
          }

        }
      })
    })
    if (balance) {
      const index = Utils.getCurrentSplit(splitPayDetails);
      if (splitDetail.splitPayments[index].payments.length) {
        amount = splitDetail.splitPayments[index].payments[0].amount;
      }
    }
  }

  // Update properties based on totalPaidAmount 
  splitDetail.totalSplitTip = parseFloat((totalSplitTip).toFixed(2));           // Total tip amount split among customers
  splitDetail.totalPaidSplitTip = parseFloat((totalPaidSplitTip).toFixed(2));   // Total tip amount paid across all customers
  splitDetail.totalSplitAmount = parseFloat((totalSplitAmount).toFixed(2));     // Total amount to be split among customers
  splitDetail.totalPaidAmount = parseFloat((totalPaidAmount).toFixed(2));       // Total amount paid across all customers
  splitDetail.isTotalAmountPaid = totalPaidAmount === totalSplitAmount;         // Indicates if the total amount has been fully paid

  // Check for balance
  if (balance && amount !== totalSplitAmount + balance) {
    splitDetail.totalSplitAmount = parseFloat((totalSplitAmount + balance).toFixed(2));
  }

  return splitDetail;

}

export const checkUpfrontSplit = (splitPayDetails: any, index: number) => {
  // Check if splitDetail is undefined
  if (!splitPayDetails) {
    throw new Error("Split detail is undefined.");
  }

  // Check if splitPayments is undefined or has a length of 0
  if (!splitPayDetails.splitPayments || splitPayDetails.splitPayments.length === 0) {
    throw new Error("SplitPayments is undefined or empty.");
  }

  let currentSplitIndex = index;
  let upfrontSplit = false;
  // Check for split index
  if (index === -1 || index === undefined) {
    currentSplitIndex = Utils.getCurrentSplit(splitPayDetails)
  }

  // Update the status and payment method based on the paymentStatus
  const splitDetail = Utils.copy(splitPayDetails);
  if (splitDetail.splitPayments[0].payments && splitDetail.splitPayments[currentSplitIndex] && splitDetail.splitPayments[currentSplitIndex].payments[0].upFrontSplit !== undefined) {
    upfrontSplit = splitDetail.splitPayments[currentSplitIndex].payments[0].upFrontSplit;
  } else if (splitDetail.splitPayments[0].upFrontSplit !== undefined) {
    upfrontSplit = splitDetail.splitPayments[0].upFrontSplit;
  } else if (splitDetail.upFrontSplit !== undefined) {
    upfrontSplit = splitDetail.upFrontSplit;
  }

  return upfrontSplit;

};

// This function is to check if amount payable is correct
export const checkAmountPayable = (isTipAddedBefore: boolean, tipSource: string, isCurrentSplit: boolean, isCurrentTip: boolean, payableAmount: number, paymentAmount: number, tipAmount: number, editBooking: boolean, currentPerson: any) => {

  if ((isTipAddedBefore || tipSource === 'tipButton')) {
    if (!editBooking) {
      if (!isCurrentSplit && payableAmount !== paymentAmount) {
        return true;
      } else if (isCurrentSplit && currentPerson.splitAmt !== payableAmount) {
        return true;
      }
    } else {
      if (!isCurrentSplit && payableAmount !== paymentAmount + tipAmount) {
        return true;
      } else if (isCurrentSplit && currentPerson.splitAmt !== payableAmount) {
        return true;
      }
    }
  }
  else if (tipSource !== 'tipButton' && !isCurrentSplit && (isCurrentTip ? payableAmount.toFixed(2) !== (paymentAmount + tipAmount).toFixed(2) : payableAmount.toFixed(2) !== paymentAmount.toFixed(2))) {
    return true;
  }
  return false;
};



