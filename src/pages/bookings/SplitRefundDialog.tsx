import { Avatar, Divider, Typography, Box, Grid, Button, IconButton, Paper, TextField, FormControl, InputBase, MenuItem, Select, Card, Tab, Tabs } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { formatPrice } from 'src/components/dashboard/calendar/PayUtils';
import { Utils } from 'src/services/Utils';
import { splitRefundOptions } from 'src/utils/SelectOptions';

const refundJson = { refundAmount: 0, refundSymbol: "", refundType: "", refundableAmount: 0, refundMethod: "", id: "" };

const SplitRefundDialog = (props: any) => {
  const { bookingDetail, handleSelBooking, refundDetail, handleRefundDetail, transactionDetail, isEditAutoRefund, editAutoRefundAmount } = props;
  const [refundOps, setRefundOps] = useState(splitRefundOptions);
  const [gcDetail, setGcDetail] = useState<any>({});
  const [maxEditAutoRefund, setMaxEditAutoRefund] = useState(0);
  const [splitTransactionDetail, setSplitTransactionDetail] = useState([]);

  const upfrontType = Object.freeze({
    1: 'flat',
    2: 'perc'
  });

  useEffect(() => {
    if (transactionDetail && transactionDetail.length) {
      let newArray = [];
      transactionDetail.forEach((trans) => {
        trans.payments.forEach((payDetail) => {
          newArray.push(payDetail);
        })
      })
      setSplitTransactionDetail(newArray);
    }
  }, [transactionDetail]);

  // update the booking with refund details
  const handleRefundUpdate = (data: any, customer?: any, i?: any) => {
    let refundDetails = JSON.parse(JSON.stringify(refundDetail));

    if (isEditAutoRefund) {
      let totalRefund = 0;
      refundDetails.forEach((rd) => {
        totalRefund += parseFloat(rd.refundAmount);
      })
      setMaxEditAutoRefund(totalRefund);
      if (totalRefund > editAutoRefundAmount) {
        return;
      }

    }
    // promo refund changes
    // let addonFee = depAmounts.grandTotalWAddon - (depAmounts.grandTotal + depAmounts.addonAmount + depAmounts.addonTax);
    let online = customer.transactionDetails.find((td) => td.type !== 'gift' && td.transactionType === 'pay');
    if (!customer.transId) {
      online = customer.transactionDetails.find((td) => td.type !== 'gift' && td.transactionType === 'pay' && td.type == refundDetails[i].refundMethod);
    }
    let poolAmount: number = online ? online.poolAmount : 0;
    const gc = customer.transactionDetails.find((td) => td.type === 'gift' && td.transactionType === 'pay' && td.giftCardCode === refundDetail[i].giftCardCode);
    let gcPoolAmount: number = gc ? gc.poolAmount : 0;
    let refundableAmount = 0;
    let refundType = '';
    if (refundDetails[i].refundSymbol === upfrontType[2]) {
      if (refundDetails[i].refundMethod === 'gift' && customer.transId) {
        refundableAmount = Utils.getRoundedPrice((gcPoolAmount * refundDetails[i].refundAmount) / 100, 2);
      } else if (refundDetails[i].refundMethod === 'gift' && !customer.transId) {
        refundableAmount = Utils.getRoundedPrice((gcDetail.giftCardPoolAmount * refundDetails[i].refundAmount) / 100, 2);
      } else {
        refundableAmount = Utils.getRoundedPrice((poolAmount * refundDetails[i].refundAmount) / 100, 2);
      }
      if (refundDetails[i].refundAmount === 100) {
        refundType = 'full';
      } else {
        refundType = 'partial';
      }
    } else if (refundDetails[i].refundSymbol === upfrontType[1]) {
      if (refundDetails[i].refundMethod === 'gift' && customer.transId) {
        poolAmount = gcPoolAmount;
      } else if (refundDetails[i].refundMethod === 'gift' && !customer.transId) {
        poolAmount = gcDetail.giftCardPoolAmount;
      }
      if (parseFloat(refundDetails[i].refundAmount) >= poolAmount) {
        refundableAmount = Utils.getRoundedPrice((poolAmount), 2);
        refundType = 'full';
      } else {
        refundableAmount = Utils.getRoundedPrice((refundDetails[i].refundAmount), 2);
        refundType = 'partial';
      }
    }
    if (isEditAutoRefund) {
      refundDetails[i].refundType = 'partial';
      refundDetails[i].refundableAmount = Utils.getRoundedPrice((refundDetails[i].refundAmount), 2);;
    } else {
      refundDetails[i].refundType = refundType;
      refundDetails[i].refundableAmount = refundableAmount;
    }

    const tempDetail = (JSON.parse(JSON.stringify(bookingDetail)));
    if (!tempDetail.paymentDetails.refundDetail) {
      tempDetail.paymentDetails.refundDetail = [];
    }
    tempDetail.paymentDetails.refundDetail = refundDetails;
    refundDetails[i].isSaved = true;
    handleRefundDetail(refundDetails);
    if (!isEditAutoRefund) {
      if (!customer.transId) {
        tempDetail.paymentDetails.refundMethod = refundDetails[i].refundMethod;
        tempDetail.paymentDetails.paymentMethod = refundDetails[i].refundMethod;
        if (refundDetails[i].refundMethod === 'gift') {
          tempDetail.paymentDetails.giftCardRefund = {
            refundGiftCardCode: refundDetails[i].giftCardCode,
            updatedRefundSymbol: refundDetails[i].refundSymbol,
            updatedRefundableAmount: parseFloat(refundDetails[i].refundableAmount),
            updatedRefundAmount: refundDetails[i].refundAmount
          }
        } else {
          tempDetail.paymentDetails.depositAmounts.updatedRefundableAmount = refundableAmount;
          tempDetail.paymentDetails.depositDetails.updatedRefundSymbol = refundDetails[i].refundSymbol;
          tempDetail.paymentDetails.depositDetails.updatedRefundAmount = refundDetails[i].refundAmount;
        }
        // bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount = bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount ? bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount + refundableAmount : refundableAmount;
        tempDetail.paymentDetails.depositDetails.refundType = refundType;
      }
      handleSelBooking(tempDetail);
    } else {
      tempDetail.paymentDetails.depositAmounts.updatedRefundableAmount = refundableAmount;
      tempDetail.paymentDetails.depositDetails.updatedRefundSymbol = refundDetails[i].refundSymbol;
      tempDetail.paymentDetails.depositDetails.updatedRefundAmount = refundDetails[i].refundAmount;
      tempDetail.paymentDetails.depositDetails.refundType = refundType;
      handleSelBooking(tempDetail);
    }
  };

  // check valid refund amount for flat/percent
  const checkRefundValidation = (customer, i) => {
    if (isEditAutoRefund) {
      if (refundDetail && refundDetail[i] && refundDetail[i].refundAmount && refundDetail[i].refundMethod) {
        if (refundDetail[i].refundAmount < 0.01) {
          return true;
        } else {
          let online;
          if (refundDetail[i].refundMethod !== 'gift') {
            online = customer.transactionDetails.find((td) => td.type !== 'gift' && td.transactionType === 'pay');
          } else {
            online = customer.transactionDetails.find((td) => td.type === 'gift' && td.transactionType === 'pay' && td.giftCardCode === refundDetail[i].giftCardCode);
          }
          if (!online.poolAmount) {
            return true;
          } else if (refundDetail[i].refundAmount > online.poolAmount) {
            return true;
          }
        }
      }
      return false;
    }
    if (refundDetail && refundDetail[i] && refundDetail[i].refundSymbol && refundDetail[i].refundMethod && (refundDetail[i].refundMethod !== 'gift' || (refundDetail[i].refundMethod === 'gift' && refundDetail[i].giftCardCode))) {
      if (refundDetail[i].refundAmount) {
        if (refundDetail[i].refundAmount < 0.01) {
          return true;
        } else if (refundDetail[i].refundSymbol === upfrontType[2] && refundDetail[i].refundAmount > 100) {
          return true;
        } else if (refundDetail[i].refundSymbol === upfrontType[2]) {
          let online;
          if (refundDetail[i].refundMethod !== 'gift') {
            online = customer.transactionDetails.find((td) => td.type !== 'gift' && td.transactionType === 'pay');
          } else {
            online = customer.transactionDetails.find((td) => td.type === 'gift' && td.transactionType === 'pay' && td.giftCardCode === refundDetail[i].giftCardCode);
          }
          if (!online.poolAmount) {
            return true;
          }
        } else if (refundDetail[i].refundMethod !== 'gift' && refundDetail[i].refundSymbol === upfrontType[1]) {
          const online = customer.transactionDetails.find((td) => td.type !== 'gift' && td.transactionType === 'pay');
          if (refundDetail[i].refundAmount > online.poolAmount) {
            return true;
          }
        } else if (refundDetail[i].refundMethod === 'gift') {
          const gc = customer.transactionDetails.find((td) => td.type === 'gift' && td.transactionType === 'pay' && td.giftCardCode === refundDetail[i].giftCardCode);
          if (refundDetail && refundDetail[i] && refundDetail[i].refundAmount > gc.poolAmount) {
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
  const checkOnlineTrans = (customer, option) => {
    let isMppg: boolean = false;
    let isEMV: boolean = false;
    let isApplePay: boolean = false;
    let isGift: boolean = false;
    if (customer.transactionDetails && customer.transactionDetails.length) {
      customer.transactionDetails.forEach((trans: any, k: number) => {
        if (trans.transactionType === 'pay' && trans.type === 'mppg') {
          isMppg = true;
        } else if (trans.transactionType === 'pay' && trans.type === 'emv') {
          isEMV = true;
        } else if (trans.transactionType === 'pay' && trans.type === 'applePay') {
          isApplePay = true;
        } else if (trans.transactionType === 'pay' && trans.type === 'gift') {
          isGift = true;
        }
      });
    };

    if (option === 'mppg' && !isMppg) {
      return true;
    } else if (option === 'emv' && !isEMV) {
      return true;
    } else if (option === 'applePay' && !isApplePay) {
      return true;
    } else if (option === 'gift' && !isGift) {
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

  const handleGcOption = (giftCardCode?: any) => {
    const gcd = bookingDetail.paymentDetails.giftCardDetails.find((gc) => gc.giftCardCode === giftCardCode);
    setGcDetail(gcd);
  }

  const handleRefundMethod = (name, value, index, id, norIndex?: number) => {
    let tempDetail = JSON.parse(JSON.stringify(refundDetail));
    tempDetail.forEach((td, i) => {
      if (!td) {
        tempDetail[i] = refundJson;
      }
    })
    const custRefundData = tempDetail.find((td) => td.id === id);
    console.log('tempDetail', tempDetail, index)
    if (custRefundData) {
      if (value === '0') {
        value = '';
      }
      custRefundData[name] = value;
      if (value === 'gift') {
        custRefundData.refundAmount = 0;
        custRefundData.refundableAmount = 0;
        custRefundData.refundSymbol = '';
      }
    } else {
      tempDetail[index] = { ...refundJson, id: id, [name]: value };
    }
    // reset refund details if gift
    tempDetail[index].isSaved = false;
    handleRefundDetail(tempDetail);
  };

  const getSplitGCPoolAmount = (customer, i) => {
    let poolAmount = 0;
    if (customer.transactionDetails && refundDetail && refundDetail[i] && refundDetail[i].giftCardCode) {
      const gc = customer.transactionDetails.find((td) => td.type === 'gift' && td.transactionType === 'pay' && td.giftCardCode === refundDetail[i].giftCardCode);
      poolAmount = gc ? gc.poolAmount : 0;
    }
    return poolAmount
  }

  const getGCCodes = (customer) => {
    let gcCodes = customer.transactionDetails.filter((td) => td.type === 'gift' && td.transactionType === 'pay');
    if (gcCodes && gcCodes.length) {
      return gcCodes;
    }
    return [];
  }

  const getPaidAmount = (customer, method?: any) => {
    if (customer.splitAmt && !method) {
      return customer.splitAmt;
    } else {
      let amt = 0;
      // let transLength = customer.transactionDetails.filter((tr) => tr.transactionType === 'pay');
      // if (transLength.length > 1) {
      //   unique = [...new Set(transLength.map(item => item.type))];
      // }
      // console.log('unique', unique);
      if (method) {
        let transDetail = customer.transactionDetails && customer.transactionDetails.find((tr) => tr.transactionType === 'pay');
        if (transDetail) {
          amt += transDetail.poolAmount;
        }
      } else {
        customer.transactionDetails && customer.transactionDetails.forEach((tr) => {
          amt += tr.amount;
        })
      }

      return amt;
    }
  }

  return (
    <>
      {splitTransactionDetail && splitTransactionDetail.map((customer, i) => <>
        {/* {splitDetail && splitDetail.payments.map((customer, i) =>  */}
        <Grid container sx={{ minWidth: 960 }}>
          <Grid md={3}>
            <Grid md={12} sx={{ mb: 1 }}>
              <Typography variant='subtitle1' color="textSecondary">Customer Name</Typography>
            </Grid>
            <Grid md={10} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label=""
                name="refundMethod"
                className="square-textField"
                value={customer.customerDetails ? customer.customerDetails.name : bookingDetail.customerDetails.name}
                variant="outlined"
              />
              {isEditAutoRefund && customer.paymentStatus === 2 ? <Typography variant="body2" color="textPrimary" sx={{ fontSize: '0.8rem' }}>Paid Amount - ${formatPrice(getPaidAmount(customer))}</Typography> : null}
            </Grid>
          </Grid>
          <Grid md={3}>
            <Grid md={12} sx={{ mb: 1 }}>
              <Typography variant='subtitle1' color="textSecondary">Choose Method of Refund</Typography>
            </Grid>
            <Grid md={10} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label=""
                name="refundMethod"
                className="square-textField"
                onChange={(event) => {
                  handleRefundMethod('refundMethod', event.target.value, i, customer.transId)
                }}
                select
                SelectProps={{ native: true }}
                value={refundDetail && refundDetail[i] && refundDetail[i].refundMethod}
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
                    disabled={checkOnlineTrans(customer, status.value)}
                  >
                    {status.label}
                  </option>
                ))}
              </TextField>
              {refundDetail && refundDetail[i] && refundDetail[i].refundMethod ? <Typography variant="body2" color="textPrimary" sx={{ fontSize: '0.8rem' }}>Max Refundable Amount - ${formatPrice(getPaidAmount(customer, refundDetail[i].refundMethod))}</Typography> : null}
            </Grid>
          </Grid>
          {refundDetail && refundDetail[i] && refundDetail[i].refundMethod === 'gift' ? <Grid md={3}>
            <Grid md={12} sx={{ mb: 1 }}>
              <Typography variant='subtitle1' color="textSecondary">Choose gift card</Typography>
            </Grid>
            <Grid md={10} sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label=""
                name="giftCardCode"
                className="square-textField"
                onChange={(event) => {
                  handleRefundMethod('giftCardCode', event.currentTarget.value, i, customer.transId)
                  if (!customer.transId) {
                    handleGcOption(event.currentTarget.value)
                  }
                }}
                select
                SelectProps={{ native: true }}
                value={refundDetail && refundDetail[i] && refundDetail[i].giftCardCode}
                variant="outlined"
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {getGCCodes(customer).map((gc: any) => (
                  <option
                    key={gc.giftCardCode}
                    value={gc.giftCardCode}
                  >
                    {gc.giftCardCode}
                  </option>
                ))}
              </TextField>
              {getSplitGCPoolAmount(customer, i) ? <Typography variant="body2" color="textPrimary" sx={{ fontSize: '0.8rem' }}>Max Refundable Amount - ${formatPrice(getSplitGCPoolAmount(customer, i))}</Typography> : null}
            </Grid>
          </Grid> : null}
          <Grid md={3}>
            <Grid md={12} sx={{ mb: 1 }}>
              <Typography variant='subtitle1' color="textSecondary">Enter Refund Amount</Typography>
            </Grid>
            <Grid md={12}>
              {isEditAutoRefund ? <TextField
                fullWidth
                label=""
                className="square-textField"
                name="refundAmount"
                value={refundDetail && refundDetail[i] && refundDetail[i].refundAmount}
                onChange={(e) => handleRefundMethod('refundAmount', e.target.value, i, customer.transId)}
                variant="outlined"
                disabled={!refundDetail || !refundDetail[i] || !refundDetail[i].refundMethod || getPaidAmount(customer, refundDetail[i].refundMethod) == 0}
              /> : <Paper
                variant="outlined"
                // component="form"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  borderRadius: '6px',
                }}
              >
                <FormControl variant="standard" sx={{ m: 1, width: 50 }}>
                  <Select
                    labelId="refund-symbol"
                    id="refund-symbol"
                    value={refundDetail && refundDetail[i] && refundDetail[i].refundSymbol}
                    onChange={(e) => handleRefundMethod('refundSymbol', e.target.value, i, customer.transId)}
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
                  value={refundDetail && refundDetail[i] && refundDetail[i].refundAmount}
                  onChange={(e) => handleRefundMethod('refundAmount', e.target.value, i, customer.transId)}
                  inputProps={{ inputProps: { max: 100, min: 0 } }}
                />

              </Paper>}
              <Button
                sx={{ px: 0, mx: 0, display: 'inline-block' }}
                disabled={checkRefundValidation(customer, i) || (refundDetail[i] && refundDetail[i].isSaved) || !refundDetail[i] || !refundDetail[i].refundAmount}
                onClick={() => handleRefundUpdate(bookingDetail, customer, i)}
                size="medium">
                {refundDetail[i] && refundDetail[i].isSaved ? 'Saved' : 'Save'}
              </Button>
            </Grid>
          </Grid>
        </Grid>
        {/* )} */}
      </>
      )}

      {editAutoRefundAmount && (maxEditAutoRefund > editAutoRefundAmount) ?
        <Grid md={12}>
          <Typography color="red">Total refund amount cannot be more than {editAutoRefundAmount}</Typography>
        </Grid>
        : null}
    </>
  );
}

export default SplitRefundDialog;
