import { Avatar, Divider, Typography, Box, Grid, Button, IconButton, Paper, TextField, FormControl, InputBase, MenuItem, Select, Card, Tab, Tabs } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { formatPrice } from 'src/components/dashboard/calendar/PayUtils';
import { Utils } from 'src/services/Utils';
import { addonStates, bookingDetailTabs, refundOptions } from 'src/utils/SelectOptions';

const refundJson = { refundAmount: 0, refundSymbol: "", refundType: "", refundableAmount: 0, refundMethod: "" };

const RefundDetail = (props: any) => {
  const { bookingDetail, handleSelBooking, refundDetail, handleRefundDetail, transactionDetail, isInvalidRefund } = props;
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [refundOps, setRefundOps] = useState(refundOptions);
  const [gcDetail, setGcDetail] = useState<any>({});

  const upfrontType = Object.freeze({
    1: 'flat',
    2: 'perc'
  });

  useEffect(() => {
    // if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails.refundStatus) {
    //   if (bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount === undefined) {
    //     let details = bookingDetail.paymentDetails.depositDetails;
    //     let refundSymbol = details.refundSymbol;
    //     // let refundableAmount = bookingDetail.paymentDetails.depositAmounts.refundableAmount;
    //     let refundAmount: number = details.refundAmount;
    //     let poolAmount;
    //     // promo refund changes
    //     // let addonTotal = 0;
    //     // if (bookingDetail.addonItems && bookingDetail.addonItems.length) {
    //     //   addonTotal = bookingDetail.paymentDetails.depositAmounts.addonAmount + bookingDetail.paymentDetails.depositAmounts.addonTax;
    //     // }
    //     // paidAmount = bookingDetail.paymentDetails.depositAmounts.paidAmount - addonTotal;
    //     // promo refund changes
    //     poolAmount = bookingDetail.paymentDetails.depositAmounts.poolAmount;
    //     if (details.refundAmount > bookingDetail.paymentDetails.depositAmounts.refundableAmount) {
    //       refundAmount = bookingDetail.paymentDetails.depositAmounts.refundableAmount;
    //       refundSymbol = "flat";
    //     }
    //     let refund = ({ ...refundDetail, refundSymbol: refundSymbol, refundAmount: refundAmount });
    //     handleRefundDetail(refund);
    //     handleRefundUpdate(bookingDetail, refund);
    //   } else {
    //     handleRefundDetail(refundJson);
    //   }
    // }
    if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.giftCardDetails && bookingDetail.paymentDetails.giftCardDetails) {
      setRefundOps([...refundOps, { label: 'Gift Card Refund', value: 'giftCard' }]);
    }
  }, []);

  // update the booking with refund details
  const handleRefundUpdate = (data: any, refund?: any) => {
    let refundDetails = refund ? refund : refundDetail;
    let depDetails = data.paymentDetails.depositDetails;
    let depAmounts = data.paymentDetails.depositAmounts;

    // promo refund changes
    // let addonFee = depAmounts.grandTotalWAddon - (depAmounts.grandTotal + depAmounts.addonAmount + depAmounts.addonTax);
    let poolAmount: number = depAmounts.poolAmount;
    let refundableAmount = 0;
    let refundType = depDetails.refundType;
    if (refundDetails.refundSymbol === upfrontType[2]) {
      if (refundDetails.refundMethod === 'giftCard') {
        refundableAmount = Utils.getRoundedPrice((gcDetail.giftCardPoolAmount * refundDetails.refundAmount) / 100, 2);
      } else {
        refundableAmount = Utils.getRoundedPrice((poolAmount * refundDetails.refundAmount) / 100, 2);
      }
      if (refundDetails.refundAmount === 100) {
        refundType = 'full';
      } else {
        refundType = 'partial';
      }
    } else if (refundDetails.refundSymbol === upfrontType[1]) {
      if (refundDetails.refundMethod === 'giftCard') {
        poolAmount = gcDetail.giftCardPoolAmount;
      }
      if (parseFloat(refundDetails.refundAmount) >= poolAmount) {
        refundableAmount = Utils.getRoundedPrice((poolAmount), 2);
        refundType = 'full';
      } else {
        refundableAmount = Utils.getRoundedPrice((refundDetails.refundAmount), 2);
        refundType = 'partial';
      }
    }
    refundDetails.refundType = refundType
    refundDetails.refundableAmount = refundableAmount;
    handleRefundDetail({ ...refundDetails });
    const tempDetail = (JSON.parse(JSON.stringify(bookingDetail)));
    tempDetail.paymentDetails.refundMethod = refundDetails.refundMethod;
    tempDetail.paymentDetails.paymentMethod = refundDetails.refundMethod;
    if (refundDetails.refundMethod === 'giftCard') {
      tempDetail.paymentDetails.giftCardRefund = {
        refundGiftCardCode: refundDetails.giftCardCode,
        updatedRefundSymbol: refundDetails.refundSymbol,
        updatedRefundableAmount: parseFloat(refundDetails.refundableAmount),
        updatedRefundAmount: refundDetails.refundAmount
      }
  } else {
  tempDetail.paymentDetails.depositAmounts.updatedRefundableAmount = refundableAmount;
  tempDetail.paymentDetails.depositDetails.updatedRefundSymbol = refundDetails.refundSymbol;
  tempDetail.paymentDetails.depositDetails.updatedRefundAmount = refundDetails.refundAmount;
}
tempDetail.paymentDetails.depositAmounts.updatedRefundableAmount = refundableAmount;
tempDetail.paymentDetails.depositDetails.updatedRefundSymbol = refundDetails.refundSymbol;
tempDetail.paymentDetails.depositDetails.updatedRefundAmount = refundDetails.refundAmount;
// bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount = bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount ? bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount + refundableAmount : refundableAmount;
tempDetail.paymentDetails.depositDetails.refundType = refundType;
handleSelBooking(tempDetail);
setIsEdit(false);
  };

// check valid refund amount for flat/percent
const checkRefundValidation = () => {
  if (refundDetail && refundDetail.refundSymbol) {
    if (refundDetail.refundAmount) {
      if (refundDetail.refundAmount < 0.01) {
        return true;
      } else if (refundDetail.refundSymbol === upfrontType[2] && refundDetail.refundAmount > 100) {
        return true;
      } else if (refundDetail.refundMethod !== 'giftCard' && bookingDetail && bookingDetail.paymentDetails.depositAmounts.poolAmount && refundDetail.refundSymbol === upfrontType[1]) {
        if (refundDetail.refundAmount > bookingDetail.paymentDetails.depositAmounts.poolAmount) {
          return true;
        }
      } else if (refundDetail.refundMethod === 'giftCard') {
        if (gcDetail && refundDetail.refundableAmount > gcDetail.giftCardPoolAmount) {
          return true;
        }
      }
    } else {
      return true;
    }
  } else {
    return true;
  }
  return false;
};

// get refund amount
const getRefundApplicable = () => {
  let symbol = '$';
  let amount = 0;
  if (bookingDetail && bookingDetail.serviceItemId === undefined) {
    return 'No Refund'
  } else if (bookingDetail && bookingDetail.paymentDetails.depositDetails.updatedRefundSymbol && bookingDetail.paymentDetails.depositDetails.updatedRefundAmount) {
    symbol = bookingDetail.paymentDetails.depositDetails.updatedRefundSymbol;
    amount = bookingDetail.paymentDetails.depositDetails.updatedRefundAmount;
  } else if (refundDetail && refundDetail.refundSymbol && refundDetail.refundAmount) {
    symbol = refundDetail.refundSymbol;
    amount = refundDetail.refundAmount;
  } else if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails && bookingDetail.paymentDetails.depositDetails.refundStatus && bookingDetail.paymentDetails.depositDetails.refundStatus) {
    symbol = bookingDetail.paymentDetails.depositDetails.refundSymbol;
    amount = bookingDetail.paymentDetails.depositDetails.refundAmount;
  }
  if (symbol === upfrontType[1]) {
    return `$${Utils.formatPrice(amount)}`;
  } else if (symbol === upfrontType[2]) {
    return `${amount}%`
  }
};

// check online refund applicable
const checkOnlineTrans = (option) => {
  let isMppg: boolean = false;
  let isEMV: boolean = false;
  let isApplePay: boolean = false;
  let isDataCap: boolean = false;
  if (transactionDetail && transactionDetail.length) {
    transactionDetail.forEach((transD: any) => {
      transD.transactionDetails.forEach((trans: any) => {
        if (trans.type === 'mppg') {
          isMppg = true;
        } else if (trans.type === 'emv') {
          isEMV = true;
        } else if (trans.type === 'applePay') {
          isApplePay = true;
        } 

        // TODO: Uncomment
        // else if (trans.type === 'datacap') {
        //   isDataCap = true;
        // }
      });
    })
  };

  if(bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.paymentMethod){
    if(bookingDetail.paymentDetails.paymentMethod === 'datacap'){
      isDataCap = true;
    }
  }

  if (option === 'mppg' && !isMppg) {
    return true;
  } else if (option === 'emv' && !isEMV) {
    return true;
  } else if (option === 'applePay' && !isApplePay) {
    return true;
  } else if (option === 'datacap' && !isDataCap) {
    return true;
  } else {
    return false;
  }
};

// get refund amounts
const getRefundAmounts = (key: string) => {
  let val = "";
  if (key === 'symbol') {
    if (refundDetail && refundDetail.refundSymbol) {
      val = refundDetail.refundSymbol;
    } else if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus) {
      val = bookingDetail.paymentDetails.depositDetails.upfrontDepositSymbol;
    }
  } else if (key === 'amount') {
    if (refundDetail && refundDetail.refundAmount) {
      val = refundDetail.refundAmount;
    } else if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus) {
      val = bookingDetail.paymentDetails.depositDetails.upfrontDepositAmount;
    }
  } else if (key === 'refundable') {
    if (refundDetail && refundDetail.refundableAmount) {
      val = refundDetail.refundableAmount;
    } else if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus) {
      val = bookingDetail.paymentDetails.depositAmounts.refundableAmount;
    }
  } else if (key === 'refunded') {
    if (refundDetail && refundDetail.refundedAmount) {
      val = refundDetail.refundableAmount;
    } else if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount) {
      val = bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount;
    }
  }

  return val;
};

const handleGcOption = (detail?: any) => {
  handleRefundDetail(detail);
  const gcd = bookingDetail.paymentDetails.giftCardDetails.find((gc) => gc.giftCardCode === detail.giftCardCode);
  setGcDetail(gcd);
}

const handleRefundMethod = ({ currentTarget: {value} }) => {
  const tempDetail = JSON.parse(JSON.stringify(refundDetail));
  tempDetail.refundMethod = value;
  // reset refund details if giftcard
  if (value === 'giftCard') {
    tempDetail.refundAmount = 0;
    tempDetail.refundableAmount = 0;
    tempDetail.refundSymbol = '';
  }
  handleRefundDetail(tempDetail);
};

return (
  <>
    <Grid md={12} sx={{ mb: 1 }}>
      <Typography variant='subtitle1' color="textSecondary">Choose Method of Refund</Typography>
    </Grid>
    <Grid md={10} sx={{ mb: 2 }}>
      <TextField
        fullWidth
        label=""
        name="refundMethod"
        className="square-textField"
        onChange={(event) => handleRefundMethod(event)}
        select
        SelectProps={{ native: true }}
        value={refundDetail && refundDetail.refundMethod}
        variant="outlined"
      >
        <option
          key={0}
          value={0}
        >
          Select
        </option>
        {refundOps && refundOps.map((status) => (
          <option
            key={status.value}
            value={status.value}
            disabled={checkOnlineTrans(status.value)}
          >
            {status.label}
          </option>
        ))}
      </TextField>
    </Grid>
    {refundDetail && refundDetail.refundMethod === 'giftCard' ? <>
      <Grid md={12} sx={{ mb: 1 }}>
        <Typography variant='subtitle1' color="textSecondary">Choose gift card</Typography>
      </Grid>
      <Grid md={10} sx={{ mb: 2 }}>
        <TextField
          fullWidth
          label=""
          name="refundMethod"
          className="square-textField"
          onChange={(event) => { handleGcOption({ ...refundDetail, giftCardCode: event.currentTarget.value }) }}
          select
          SelectProps={{ native: true }}
          value={refundDetail.giftCardCode}
          variant="outlined"
        >
          <option
            key={0}
            value={0}
          >
            Select
          </option>
          {bookingDetail.paymentDetails && bookingDetail.paymentDetails.giftCardDetails.map((gc) => (
            <option
              key={gc.giftCardCode}
              value={gc.giftCardCode}
            >
              {gc.giftCardCode}
            </option>
          ))}
        </TextField>
        {gcDetail && gcDetail.giftCardPoolAmount ? <Typography variant="body2" color="textPrimary" sx={{ fontSize: '0.8rem' }}>Max Refundable Amount - ${formatPrice(gcDetail.giftCardPoolAmount)}</Typography> : null}
      </Grid>
    </> : null}
    <Grid md={12} sx={{ mb: 1 }}>
      <Typography variant='subtitle1' color="textSecondary">Enter Refund Amount</Typography>
    </Grid>
    <Grid md={12}>
      <Paper
        variant="outlined"
        // component="form"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          borderRadius: '6px',
          width: '265px',
        }}
      >
        <FormControl variant="standard" sx={{ m: 1, width: 50 }}>
          <Select
            labelId="refund-symbol"
            id="refund-symbol"
            value={refundDetail && refundDetail.refundSymbol}
            onChange={(e) => handleRefundDetail({ ...refundDetail, refundSymbol: e.target.value })}
            // label="refundSymbol"
            className='no-border-bottom'
          >
            <MenuItem value="">
              <em>None</em>
            </MenuItem>
            <MenuItem value='flat'>$</MenuItem>
            <MenuItem value='perc'>%</MenuItem>
          </Select>
        </FormControl>
        <Divider orientation="vertical" sx={{ mr: 1, height: 30 }} />
        <InputBase
          sx={{ width: "80px" }}
          // placeholder="Phone"
          name="refundAmount"
          value={refundDetail && refundDetail.refundAmount}
          onChange={(e) => handleRefundDetail({ ...refundDetail, refundAmount: e.target.value })}
          inputProps={{ inputProps: { max: 100, min: 0 } }}
        />
      </Paper>
      <Button
        sx={{ px: 0, mx: 0, display: 'inline-block' }}
        disabled={checkRefundValidation()}
        onClick={() => handleRefundUpdate(bookingDetail)}
        size="medium">
        Save
      </Button>
    </Grid>
    {isInvalidRefund && refundDetail.refundAmount ?
      <Grid md={12}>
        <Typography color="red">Refund amount cannot be more than paid amount</Typography>
      </Grid>
      : null}
  </>
);
}

export default RefundDetail;
