import { Divider, Grid, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@material-ui/core";
import React, { FC, useEffect, useState, useCallback } from "react";
import { getPlanTypeLabel, getSlotType, getGuestType, formatPrice, dollarSymbol, getGuestAmount, getTotalItemCount, getTotalItemAmount, getUpdatedSplitDetails } from "./PayUtils";
import { addonStatus, amountKeys, bookingStatusList } from "src/constants";
import OrderIcon from "@material-ui/icons/ReceiptLong";
import { useDispatch, useSelector } from 'src/store';
import { getMaTotal } from "src/pages/calendar/bookingUtils";

interface OrderSummaryProps {
  editBooking: boolean;
  paymentStatus: boolean;
  giftCardRedeemed: boolean;
  isFullPay?: boolean;
};

const OrderSummary: FC<OrderSummaryProps> = (props: OrderSummaryProps) => {
  const { promoDetails, gcDetails, bookingDetail } = useSelector((state) => state.calendar);
  const { isCurrentTip, isTipBeforeGC, isCurrentSplit, splitPayDetails, isCurrentSplitTip } = useSelector((state) => state.payment);
  const { isPromoApplied, promoCode, discountApplied } = promoDetails;
  const { editBooking, paymentStatus, giftCardRedeemed, isFullPay } = props;
  const [itemList, setItemList] = useState<any>([]);
  const [isUpfrontDeposit, setIsUpfrontDeposit] = useState<boolean>(false);

  useEffect(() => {
    let tempList = [];
    if (bookingDetail && bookingDetail.guests) {
      bookingDetail.guests.forEach((guest) => {
        return guest.itemsIncluded.forEach((item) => {
          if (tempList.length) {
            const index = tempList.findIndex((ind) => ind.name === item.name);
            if (index === -1) {
              tempList.push(item);
            }
          } else {
            tempList.push(item);
          }
        });
      });
    }
    setItemList(tempList);
  }, []);

  useEffect(() => {
    if (bookingDetail && Object.keys(bookingDetail).length && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus !== "false") {
      setIsUpfrontDeposit(true);
    } else if (bookingDetail && bookingDetail.paymentDetails.depositAmounts && bookingDetail.paymentDetails.depositAmounts.balance > 0) {
      setIsUpfrontDeposit(true);
    }
  }, [bookingDetail]);

  {/** This function is to get all the amounts */ }
  const getTotal = (order: any, title: string) => {
    let total = 0;
    const depAmounts = order.paymentDetails.depositAmounts;
    const depositDetail = order.paymentDetails.depositDetails;
    // item total/ subtotal
    if (title === amountKeys.itemTotal) {
      if (depAmounts) {
        total = total + (depAmounts.dealAmount ? depAmounts.dealAmount : 0) + (depAmounts.addonAmount ? depAmounts.addonAmount : 0);
      } else {
        total = total + order.paymentDetails.subTotal;
        if (order.paymentDetails.addon && order.paymentDetails.addon.subTotal) {
          total = total + order.paymentDetails.addon.subTotal;
        }
      }
      // tax
    } else if (title === amountKeys.taxTotal) {
      if (depAmounts) {
        total = total + (depAmounts.dealTax ? depAmounts.dealTax : 0) + (depAmounts.addonTax ? depAmounts.addonTax : 0);
      } else {
        total = total + order.paymentDetails.tax;
        if (order.paymentDetails.addon && order.paymentDetails.addon.tax) {
          total = total + order.paymentDetails.addon.tax;
        }
      }
      // tip
    } else if (title === amountKeys.tip) {
      if (order.paymentDetails.depositAmounts.grandTotalWTip !== undefined) {
        total = total + (depAmounts.tipTotal ? parseFloat(depAmounts.tipTotal) : 0);
      }
      // manual adjustment
    } else if (title === amountKeys.adjustment) {
      let maTotal = getMaTotal(order.paymentDetails.depositAmounts, false, true);
      total = total + parseFloat(maTotal.toString());
      // grand total/ total
    } else if (title === amountKeys.grandTotal) {
      if (order.serviceConfigId || order.serviceItemType === 'GIFT_CARD') {
        if (depAmounts) {
          if (order.paymentDetails.isTipIncluded || order.paymentDetails.depositAmounts.tipTotal) {
            let isGcApplied = isGcPromoApplied('GC');
            let gc = 0;
            if (isGcApplied) {
              for (let i = 0; i < order.paymentDetails.giftCardDetails.length; i++) {
                let amount = order.paymentDetails.giftCardDetails[i].giftCardPoolAmount;
                gc = gc + amount;
              }
            }
            if (depAmounts.maxDiscountApplied && isGcApplied) {   // tip + promo + gc
              total = total + (depAmounts.bookingTotal !== undefined ? depAmounts.bookingTotal + depAmounts.maxDiscountApplied + gc + (isCurrentTip ? depAmounts.tip : 0) : depAmounts.grandTotalWAddon);
            } else if (isGcApplied) {                             // tip + gc
              // support for current gc: when tip is applied before gc, service fee returns bookingTotal with tip : Bug 1951
              if (gcDetails && gcDetails.isCurrentlyApplied && isCurrentTip) {
                if (isTipBeforeGC) {
                  total = total + (depAmounts.bookingTotal !== undefined ? depAmounts.bookingTotal + gc : depAmounts.grandTotalWAddon);
                } else {
                  total = total + (depAmounts.bookingTotal !== undefined ? depAmounts.bookingTotal + gc + (isCurrentTip ? depAmounts.tip : 0) : depAmounts.grandTotalWAddon);
                }

                // support for current gc: when tip is applied before gc, service fee returns bookingTotal with tip : Bug 1951
              } else {
                total = total + (depAmounts.bookingTotal !== undefined ? depAmounts.bookingTotal + gc + (isCurrentTip ? depAmounts.tip : 0) : depAmounts.grandTotalWAddon);
              }
            } else if (!!depAmounts.maxDiscountApplied) {         // tip + promo
              total = total + (depAmounts.bookingTotal !== undefined ? depAmounts.bookingTotal + depAmounts.maxDiscountApplied : depAmounts.grandTotalWAddon);
            } else if (!!depAmounts.maTotal) {                    // tip + ma
              if (isCurrentTip) {
                total = total + (depAmounts.grandTotalWTip ? depAmounts.grandTotalWTip : depAmounts.bookingTotal);
              } else {
                total = total + (depAmounts.bookingTotal !== undefined ? depAmounts.bookingTotal : depAmounts.grandTotalWTip);
              }

            } else {                                              // only tip
              total = total + (depAmounts.grandTotalWTip ? depAmounts.grandTotalWTip : depAmounts.grandTotalWAddon);
            }

          } else if (!!depAmounts.maTotal) {
            let totalGCRedeemAmount = 0;
            if (order.paymentDetails.giftCardDetails && order.paymentDetails.giftCardDetails.length) {
              order.paymentDetails.giftCardDetails.forEach((gc: any) => {
                totalGCRedeemAmount += gc.giftCardPoolAmount; //fix 1820 - after ma discount gc refunded but showing on total
              })
            }
            total = total + depAmounts.bookingTotal + totalGCRedeemAmount;
          } else {
            total = total + (depAmounts.grandTotalWAddon ? depAmounts.grandTotalWAddon : 0);
          }
        } else {
          total = total + order.paymentDetails.totalWTax;
          if (order.paymentDetails.addon && order.paymentDetails.addon.total) {
            total = total + order.paymentDetails.addon.total;
          }
        }
      } else {
        if (depAmounts) {
          //   total = total + (depAmounts.addonAmount + depAmounts.addonTax);
          total = total + depAmounts.bookingTotal ? depAmounts.bookingTotal : (depAmounts.addonAmount + depAmounts.addonTax); //half fix 1879
        } else {
          total = total + order.paymentDetails.totalWTax;
          if (order.paymentDetails.addon && order.paymentDetails.addon.total) {
            total = total + order.paymentDetails.addon.total;
          }
        }
      }
      // upfront total/ paid amount
    } else if (title === amountKeys.upfrontTotal) {
      if (depAmounts) {
        if (!editBooking || order.status === bookingStatusList.holding || order.status === bookingStatusList.initiated && depAmounts.paidAmount === 0) {
          total = total + (depAmounts.upfront ? depAmounts.upfront : 0);
          //support for tip if upfront is not 0
          if (!total && order.paymentDetails.depositDetails.upfrontDepositAmount == 0 && order.paymentDetails.depositDetails.upfrontDepositStatus == true) {
            total = total;
          } else {
            if (order.paymentDetails.isTipIncluded && (isCurrentTip || isCurrentSplitTip) && depAmounts.paidAmount === 0) {
              total = total + (depAmounts.tip ? depAmounts.tip : 0);
            } else if (order.paymentDetails.isTipIncluded) {   // removing isCurrentSplit key as from now upfront will not include tip
              total = total + (depAmounts.tipTotal ? depAmounts.tipTotal : 0);
            }
          }
        } else {
          total = total + (depAmounts.paidAmount ? depAmounts.paidAmount : 0);
        }
        // promo details in single state
        // if (promoApplied) {
        //   // console.log(promoResponse)
        //   total = booking.paymentDetails.depositAmounts.upfront
        // }
      } else {
        total = total + order.paymentDetails.depositDetails.amount;
        if (order.paymentDetails.addon && order.paymentDetails.addon.total) {
          total = total + order.paymentDetails.addon.total;
        }
      }
      // balance
    } else if (title === amountKeys.balanceTotal) {
      if (!paymentStatus && editBooking && depAmounts.paidAmount === 0 && order.status !== bookingStatusList.holding) {
        if (isPromoApplied || depAmounts.isGiftCardApplied) {
          //support for tip
          if (isCurrentTip) {
            total = total + (depAmounts.balance && !isFullPay ? depAmounts.balance + depAmounts.tip : depAmounts.tip);
          } else {
            total = total + (depAmounts.balance && !isFullPay ? depAmounts.balance : 0);
          }
        } else {
          total = total + (isCurrentTip ? depAmounts.grandTotalWTip : (depAmounts.grandTotalWAddonWTip ? depAmounts.grandTotalWAddonWTip : 0));
        }
      } else {
        total = total + (depAmounts.balance && (!isFullPay || depositDetail.upfrontDepositStatus) ? depAmounts.balance : 0);
        //support for tip
        if (isCurrentTip && depAmounts.paidAmount > 0 && depAmounts.paidAmount !== depAmounts.grandTotalWTip) {
          // support for current gc: when tip is applied before gc, service fee returns balance with tip : Bug 1951
          if (gcDetails && gcDetails.isCurrentlyApplied) {
            total = total;
            // support for current gc: when tip is applied before gc, service fee returns balance with tip : Bug 1951
          }
          // support for split + tip : Bug 2186
          else if (isCurrentSplit) {
            total = depAmounts.balance;
          }
          // support for split + tip : Bug 2186
          else {
            total = total + (depAmounts.tip ? depAmounts.tip : 0);
          }
        }
      }
      // gift card
    } else if (title === amountKeys.gcTotal) {
      if (depAmounts && order.paymentDetails.giftCardDetails && order.paymentDetails.giftCardDetails.length) {
        let gcDetails = order.paymentDetails.giftCardDetails;
        for (let i = 0; i < gcDetails.length; i++) {
          let amount = gcDetails[i].giftCardPoolAmount;
          total = total + amount;
        }
      }
    }
    return total ? total.toFixed(2) : "0.00";
  };

  const getSplitAmount = (title: string) => {
    let total = 0;
    const splitDetail = getUpdatedSplitDetails(splitPayDetails);
    if (title === 'paid' && splitDetail && splitDetail.totalPaidAmount) {
      total = splitDetail.totalPaidAmount;
    } else if (title === 'balance' && splitDetail && splitDetail.totalPaidAmount !== undefined) {
      total = splitDetail.totalSplitAmount - splitDetail.totalPaidAmount;
    }
    return total;
  };

  const isGcPromoApplied = (name?: string) => {
    if (name === 'GC') {
      if (bookingDetail.paymentDetails.giftCardDetails && bookingDetail.paymentDetails.giftCardDetails.length) {
        let returnState = false;
        bookingDetail.paymentDetails.giftCardDetails.forEach((gc: any) => {
          if (gc.giftCardApplied && gc.giftCardPoolAmount) {
            returnState = true;
          }
        })
        return returnState;
      }
      return false;
    }
  }

  const checkIsTipAfter = () => {
    if (isCurrentTip && (bookingDetail.status === bookingStatusList.success || bookingDetail.status === bookingStatusList.done) && bookingDetail.paymentDetails.depositAmounts.paymentAmount === bookingDetail.paymentDetails.depositAmounts.tip) {
      return false;
    }
    return true;
  }

  const checkAfterTipPaid = () => {
    if (isCurrentTip && (bookingDetail.status === bookingStatusList.success || bookingDetail.status === bookingStatusList.done) && bookingDetail.paymentDetails.depositAmounts.paidAmount === bookingDetail.paymentDetails.depositAmounts.grandTotalWTip) {
      return true;
    }
    return false;
  }

  return (
    // order summary table UI
    <>
      <Grid container md={7}>
        <Grid item md={1} sx={{ mt: 1 }}>
          <IconButton size="medium">
            <OrderIcon />
          </IconButton>
        </Grid>
        <Grid item md sx={{ mt: "20px", ml: 3 }}>
          <Typography variant="body1" color="textprimary">
            Order Summary
          </Typography>
        </Grid>
      </Grid>
      <Divider variant="middle" flexItem />
      {bookingDetail && Object.keys(bookingDetail).length ?
        <>
          <Table size="small" width="80%">
            <TableHead>
              <TableRow>
                <TableCell sx={{ borderBottom: "none", width: "30%" }}>
                  {getPlanTypeLabel(bookingDetail.planType)}
                </TableCell>
                <TableCell
                  sx={{
                    textAlign: "center",
                    borderBottom: "none",
                    width: "20%",
                  }}
                >
                  Price
                </TableCell>
                <TableCell
                  sx={{
                    textAlign: "center",
                    borderBottom: "none",
                    width: "20%",
                  }}
                >
                  {getSlotType(bookingDetail.planType, bookingDetail)}
                </TableCell>
                <TableCell
                  sx={{
                    textAlign: "center",
                    borderBottom: "none",
                    width: "10%",
                  }}
                >
                  Qty
                </TableCell>
                <TableCell
                  sx={{
                    textAlign: "center",
                    borderBottom: "none",
                    width: "20%",
                  }}
                >
                  Amount
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bookingDetail && bookingDetail.guests && bookingDetail.guests.length && bookingDetail.guests.length ? (
                <>
                  {bookingDetail.guests.map((guest: any, i) => {
                    if (guest.count > 0) {
                      return <>
                        <TableRow>
                          <TableCell
                            sx={{ borderBottom: "none", width: "40%" }}
                          >
                            {getGuestType(bookingDetail, i)}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "20%",
                            }}
                          >
                            {dollarSymbol}{formatPrice(guest.price)}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "10%",
                            }}
                          >
                            {bookingDetail.slot}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "10%",
                            }}
                          >
                            {guest.count}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "20%",
                            }}
                          >
                            {dollarSymbol}{formatPrice(getGuestAmount(bookingDetail, guest.amount))}
                          </TableCell>
                        </TableRow>
                        {bookingDetail.gameCardStatus && guest.gameCardIncluded && guest.gameCardIncluded.length ? (
                          <>
                            {guest.gameCardIncluded.map((item) => (
                              <TableRow>
                                <TableCell
                                  sx={{ borderBottom: "none", width: "40%" }}
                                >
                                  {item.name}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    textAlign: "center",
                                    borderBottom: "none",
                                    width: "20%",
                                  }}
                                >
                                  {dollarSymbol}{formatPrice(item.price)}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    textAlign: "center",
                                    borderBottom: "none",
                                    width: "10%",
                                  }}
                                >
                                  {item.timeFrame === 'ALL' || item.timeFrame === 'PER' ? item.timeFrame : `${item.timeFrame} (mins)`}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    textAlign: "center",
                                    borderBottom: "none",
                                    width: "10%",
                                  }}
                                >
                                  {item.count}
                                </TableCell>
                                <TableCell
                                  sx={{
                                    textAlign: "center",
                                    borderBottom: "none",
                                    width: "20%",
                                  }}
                                >
                                  {item.amount ? `${dollarSymbol}${formatPrice(item.amount)}` : 'Free'}
                                </TableCell>
                              </TableRow>
                            ))}
                          </>
                        ) : null}
                      </>
                    }
                    return <></>
                  })}
                  {itemList.length ? (
                    <>
                      {itemList.map((item) => (
                        <TableRow>
                          <TableCell
                            sx={{ borderBottom: "none", width: "40%" }}
                          >
                            {item.name}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "20%",
                            }}
                          >
                            {dollarSymbol}{formatPrice(item.price)}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "10%",
                            }}
                          >
                            {bookingDetail.slot}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "10%",
                            }}
                          >
                            {getTotalItemCount(bookingDetail, item.name)}
                          </TableCell>
                          <TableCell
                            sx={{
                              textAlign: "center",
                              borderBottom: "none",
                              width: "20%",
                            }}
                          >
                            {dollarSymbol}{formatPrice(getTotalItemAmount(bookingDetail, item.name))}
                          </TableCell>
                        </TableRow>
                      ))}
                    </>
                  ) : null}
                </>) : null}
              {bookingDetail && bookingDetail.addonItems && bookingDetail.addonItems.length ? (
                <>
                  <TableRow>
                    <TableCell
                      sx={{
                        borderBottom: "none",
                        width: "40%",
                        fontWeight: "500",
                      }}
                    >
                      Add ons
                    </TableCell>
                  </TableRow>
                  {bookingDetail.addonItems.map((item, i) => (
                    <TableRow>
                      <TableCell
                        sx={{ borderBottom: "none", width: "40%" }}
                      >
                        {item.name}
                        {item.isRefunded ? " (refunded)" : ""}
                      </TableCell>
                      <TableCell
                        sx={{
                          textAlign: "center",
                          borderBottom: "none",
                          width: "20%",
                        }}
                      >
                        {dollarSymbol}{formatPrice(item.price !== undefined && item.price !== null ? item.price : item.basePrice)}
                      </TableCell>
                      <TableCell
                        sx={{
                          textAlign: "center",
                          borderBottom: "none",
                          width: "10%",
                        }}
                      >
                        {bookingDetail.slot}
                      </TableCell>
                      <TableCell
                        sx={{
                          textAlign: "center",
                          borderBottom: "none",
                          width: "10%",
                        }}
                      >
                        {item.count}
                      </TableCell>
                      <TableCell
                        sx={{
                          textAlign: "center",
                          borderBottom: "none",
                          width: "20%",
                        }}
                      >
                        {item.status === addonStatus.cancelled ? "$0.00" : item.amount ? `${dollarSymbol}${formatPrice(item.amount)}` : "Free"}
                      </TableCell>
                    </TableRow>
                  ))}
                </>
              ) : null}
            </TableBody>
          </Table>
          <Grid container sm={12} sx={{ padding: '6px 16px', fontSize: '0.875rem', fontFamily: 'Segoe UI' }}>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Sub-Total</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(getTotal(bookingDetail, "itemTotal"))}</Grid>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Tax Charges</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0 px' }}>{dollarSymbol}{formatPrice(getTotal(bookingDetail, "tax"))}</Grid>
            {bookingDetail.paymentDetails.depositAmounts.tipTotal ?
              <>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Tip</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0 px' }}>{dollarSymbol}{formatPrice(getTotal(bookingDetail, "tip"))}</Grid>
              </> : null}
            {bookingDetail.paymentDetails.depositAmounts.maTotal ?
              <>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Adjustment</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0 px' }}>{getMaTotal(bookingDetail && bookingDetail.paymentDetails.depositAmounts, true)}{dollarSymbol}{formatPrice(getTotal(bookingDetail, "adjustment"))}</Grid>
              </> : null}
            {bookingDetail.paymentDetails.processingFeeDetails && bookingDetail.paymentDetails.processingFeeDetails.details ? (
              <>
                {bookingDetail.paymentDetails.processingFeeDetails.details.map((fee) => (
                  <>
                    <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>{fee.name}</Grid>
                    <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end' }}>{dollarSymbol}{formatPrice(fee.fee)}</Grid>
                  </>
                )
                )}
              </>
            ) : null}
            <Grid item md={12}>
              <Divider flexItem sx={{ mb: 1, mt: 1 }} />
            </Grid>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Total Amount</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(getTotal(bookingDetail, "grand"))}</Grid>
            {!checkIsTipAfter() && !checkAfterTipPaid() ? <>
              <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Balance Tip</Grid>
              <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(bookingDetail.paymentDetails.depositAmounts.tip)}</Grid></> : null}
            {/** promo details single state */}
            {isPromoApplied || isGcPromoApplied('GC') ?
              <Grid item md={12}>
                <Divider flexItem sx={{ mb: 1, mt: 1 }} />
              </Grid>
              : null}
            {isPromoApplied ?
              <>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Promo Discount</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>- {dollarSymbol}{formatPrice(bookingDetail.paymentDetails.depositAmounts.maxDiscountApplied ? bookingDetail.paymentDetails.depositAmounts.maxDiscountApplied : discountApplied)}</Grid>
              </>
              : null}
            {isGcPromoApplied('GC') ?
              <>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Gift Card</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(getTotal(bookingDetail, "gcTotal"))}</Grid>
              </>
              : null}
            {(isPromoApplied || isGcPromoApplied('GC')) && bookingDetail.status !== bookingStatusList.success ?
              <>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Amount Payable</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(bookingDetail.paymentDetails.depositAmounts.paymentAmount)}</Grid>
              </>
              : null}
            {(isPromoApplied || isGcPromoApplied('GC')) && bookingDetail.status === bookingStatusList.success && !isUpfrontDeposit ?
              <>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Paid Amount</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(bookingDetail.paymentDetails.depositAmounts.paidAmount)}</Grid>
              </>
              : null}
            {isUpfrontDeposit ? (
              <>
                <Grid item md={12} sm={12}>
                  <Divider flexItem sx={{ mb: 1, mt: 1 }} />
                </Grid>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>{editBooking && bookingDetail.paymentDetails.status ? "Paid Amount" : "Upfront Deposit"}</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(getTotal(bookingDetail, "upfront"))}</Grid>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Balance Amount</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{`${dollarSymbol}${formatPrice(getTotal(bookingDetail, "balance"))}`}</Grid>
              </>
            ) : null}
            {(isCurrentSplit && splitPayDetails && splitPayDetails.isTotalAmountPaid !== undefined && splitPayDetails.isTotalAmountPaid === false ?
              <>
                <Grid item md={12} sm={12}>
                  <Divider flexItem sx={{ mb: 1, mt: 1 }} />
                </Grid>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Split Paid Amount</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(getSplitAmount('paid'))}</Grid>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Split Balance</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{dollarSymbol}{formatPrice(getSplitAmount('balance'))}</Grid>
              </>
              : null)}
          </Grid>
        </> : null}
    </>
  );
};

export default OrderSummary;