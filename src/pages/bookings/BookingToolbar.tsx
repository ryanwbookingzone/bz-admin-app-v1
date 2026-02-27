import { Avatar, Grid, Skeleton, Table, TableBody, TableCell, TableRow, Typography } from '@material-ui/core';
import moment from 'moment';
import React, { FC } from 'react';
import { amountKeys, defaultRegion, upfrontType } from 'src/constants';
import { Utils } from 'src/services/Utils';
import { getStatus } from 'src/utils/getSatus';

interface BookingToolbarProps {
  isLoading: boolean;
  bookingDetail: any;
  bookings: any;
  refundDetail: any;
};

const BookingToolbar: FC<BookingToolbarProps> = (props: BookingToolbarProps) => {
  const { isLoading, bookingDetail, bookings, refundDetail } = props;
  const outletRegion = sessionStorage.getItem('region');

  // get all amounts
  const getTotal = (order: any, title: string) => {
    let total = 0;
    if (bookingDetail && order && order.paymentDetails) {
      const depAmounts = order.paymentDetails.depositAmounts;
      const depositDetail = depAmounts ? order.paymentDetails.depositAmounts : order.paymentDetails.depositDetails;
      // item total/ subtotal
      if (title === amountKeys.itemTotal) {
        if (depAmounts) {
          total = total + (depositDetail.dealAmount ? depositDetail.dealAmount : 0) + (depositDetail.addonAmount ? depositDetail.addonAmount : 0);
        } else {
          total = total + order.paymentDetails.subTotal;
          if (order.paymentDetails.addon && order.paymentDetails.addon.subTotal) {
            total = total + order.paymentDetails.addon.subTotal;
          }
        }
        // deal amount
      } else if (title === amountKeys.dealTotal) {
        if (depAmounts) {
          total = total + (depositDetail.dealAmount ? depositDetail.dealAmount : 0);
        } else {
          total = total + order.paymentDetails.subTotal;
        }
        // tax
      } else if (title === amountKeys.taxTotal) {
        if (depAmounts) {
          total = total + (depositDetail.dealTax ? depositDetail.dealTax : 0) + (depositDetail.addonTax ? depositDetail.addonTax : 0);
        } else {
          total = total + order.paymentDetails.tax;
          if (order.paymentDetails.addon && order.paymentDetails.addon.tax) {
            total = total + order.paymentDetails.addon.tax;
          }
        }
        // grand total/ total
      } else if (title === amountKeys.grandTotal) {
        if (order.serviceConfigId) {
          if (depAmounts) {
            total = total + (depositDetail.originalGrandTotalWAddon ? depositDetail.originalGrandTotalWAddon : depositDetail.grandTotalWAddon);
          } else {
            total = total + order.paymentDetails.totalWTax;
            if (order.paymentDetails.addon && order.paymentDetails.addon.total) {
              total = total + order.paymentDetails.addon.total;
            }
          }
        } else {
          if (depAmounts) {
            total = total + (depositDetail.addonAmount + depositDetail.addonTax);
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
          total = total + (depositDetail.paidAmount ? depositDetail.paidAmount : 0);
        } else {
          total = total + order.paymentDetails.depositDetails.amount;
          if (order.paymentDetails.addon && order.paymentDetails.addon.total) {
            total = total + order.paymentDetails.addon.total;
          }
        }
        // balance
      } else if (title === amountKeys.balanceTotal) {
        total = total + (depositDetail.balance ? depositDetail.balance : 0);
        // refundable amount
      } else if (title === amountKeys.refundableAmount) {
        if (depositDetail.updatedRefundableAmount) {
          total = total + (depositDetail.updatedRefundableAmount);
        } else {
          total = total + (depositDetail.refundableAmount);
        }
        // if (totalRedeemValue) {
        //   total = total - totalRedeemValue;
        // }
      }
    }
    return total ? total.toFixed(2) : '0.00';
  };

  // get refund amount applicable to the booking
  const getRefundApplicable = () => {
    let symbol = '$';
    let amount = 0;
    if (bookings && bookings.serviceItemId === undefined) {
      return 'No Refund'
    } else if (bookingDetail && bookingDetail.paymentDetails.depositDetails.updatedRefundSymbol && bookingDetail.paymentDetails.depositDetails.updatedRefundAmount) {
      symbol = bookingDetail.paymentDetails.depositDetails.updatedRefundSymbol;
      amount = bookingDetail.paymentDetails.depositDetails.updatedRefundAmount;
    } else if (refundDetail && refundDetail.refundSymbol && refundDetail.refundAmount) {
      symbol = refundDetail.refundSymbol;
      amount = refundDetail.refundAmount;
    } else if (bookings && bookings.paymentDetails && bookings.paymentDetails.depositDetails && bookings.paymentDetails.depositDetails.refundStatus) {
      symbol = bookings.paymentDetails.depositDetails.refundSymbol;
      if (bookings.paymentDetails.depositDetails.refundSymbol === 'flat' && bookings.paymentDetails.depositDetails.refundAmount > bookings.paymentDetails.depositAmounts.poolAmount) {
        amount = bookings.paymentDetails.depositAmounts.refundableAmount;
      } else {
        amount = bookings.paymentDetails.depositDetails.refundAmount;
      }
    }
    if (symbol === upfrontType[1]) {
      return `$${Utils.formatPrice(amount)}`;
    } else if (symbol === upfrontType[2]) {
      return `${amount}%`
    }
  };

  return (
    <>
      {isLoading ? <Skeleton variant="rectangular" width='1080px' height={100} />
        :
        <>
          {!Utils.checkIsTab() ? <Table width="100%">
            <TableBody>
              <TableRow>
                <TableCell width='10'>
                  <Avatar
                    src="/broken-image.jpg"
                    sx={{
                      width: 65,
                      height: 65
                    }}
                  />
                </TableCell>
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium' }}>
                      {bookings.customerDetails && bookings.customerDetails.name}
                    </Typography>
                  </div>
                  <div>
                    {bookings.customerDetails && bookings.customerDetails.email}
                  </div>
                  <div>
                    {bookings.customerDetails && bookings.customerDetails.phone}
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium', mb: 2 }}>
                      BookingId
                    </Typography>
                  </div>
                  <div>
                    {bookings.bookingId ? bookings.bookingId : bookings.waitId}
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium' }}>
                      Booking Created
                    </Typography>
                  </div>
                  <div>
                    {`${moment(bookings.createdDate).tz(bookings.region ? bookings.region : outletRegion).format('DD MMM YYYY')}`}
                  </div>
                  <div>
                    {`${moment(bookings.createdDate).tz(bookings.region ? bookings.region : outletRegion).format('hh:mm a')}`}
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium' }}>
                      Event Time
                    </Typography>
                  </div>
                  <div>
                    {`${moment(bookings.start).tz(bookings.region ? bookings.region : outletRegion).format('DD MMM YYYY')}`}
                  </div>
                  <div>
                    {`${moment(bookings.start).tz(bookings.region ? bookings.region : outletRegion).format('hh:mm a')}`}
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium', mb: 2 }}>
                      Paid Amount
                    </Typography>
                  </div>
                  <div>
                    {bookings && bookings.paymentDetails ? `$${Utils.formatPrice(getTotal(bookingDetail, 'upfront'))}` : 'NA'}
                  </div>
                </TableCell>
                {bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount ?
                  <TableCell>
                    <div>
                      <Typography sx={{ fontWeight: 'medium', mb: 2 }}>
                        Refunded Amount
                      </Typography>
                    </div>
                    <div>${Utils.formatPrice(bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount)}</div>
                  </TableCell> : null}
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium', mb: 2 }}>
                      Refund Applicable
                    </Typography>
                  </div>
                  <div>{bookings && bookings.paymentDetails && bookings.paymentDetails.depositDetails && bookings.paymentDetails.depositDetails.refundStatus && bookings.serviceItemId ? (bookings.paymentDetails.depositDetails.refundType === 'partial' ? getRefundApplicable() : 'Full Refund') : 'No Refund'}</div>
                </TableCell>
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium', mb: 2 }}>
                      Refundable Amount
                    </Typography>
                  </div>
                  <div>
                    {bookings && bookings.paymentDetails && bookings.paymentDetails.depositDetails && bookings.paymentDetails.depositDetails.refundStatus ? `$${Utils.formatPrice(getTotal(bookingDetail, 'refund'))}` : 'NA'}
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <Typography sx={{ fontWeight: 'medium', mb: 2 }}>
                      Status
                    </Typography>
                  </div>
                  <div>
                    {getStatus(bookings.status)}
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table> :
            <Grid container spacing={1} sx={{ width: '100%' }}>
              {/* <Grid item md={2} sm={1} sx={{ width: '15%' }}>
                <Avatar
                  src="/broken-image.jpg"
                  sx={{
                    width: 65,
                    height: 65
                  }}
                />
              </Grid> */}
              <Grid item md={3} sm={4} sx={{ width: '40%' }}>
                <div>
                  <Typography sx={{ fontWeight: 'medium' }}>
                    {bookings.customerDetails && bookings.customerDetails.name}
                  </Typography>
                </div>
                <div>
                  {bookings.customerDetails && bookings.customerDetails.email}
                </div>
                <div>
                  {bookings.customerDetails && bookings.customerDetails.phone}
                </div>
              </Grid>
              <Grid item md={5} sm={4} sx={{ width: '45%' }}>
                <Grid container>
                  <Grid item md={6} sm={6} sx={{ width: '40%' }}>
                    <Typography sx={{ fontWeight: 'medium' }}>
                      BookingId
                    </Typography>
                  </Grid>
                  <Grid item md={6} sm={6} sx={{ width: '40%' }}>
                    <Typography sx={{ fontWeight: 'medium' }}>
                      Status
                    </Typography>
                  </Grid>
                  <Grid item md={6} sm={6} sx={{ width: '60%' }}>
                    {bookings.bookingId ? bookings.bookingId : bookings.waitId}
                  </Grid>
                  <Grid item md={6} sm={6} sx={{ width: '60%' }}>
                    {getStatus(bookings.status)}
                  </Grid>
                </Grid>
              </Grid>
              <Grid item md={12} sm={4} sx={{ width: '100%' }}>
                <Grid container>
                  <Grid item md={6} sm={6} sx={{ width: '20%' }}>
                    <Typography sx={{ fontWeight: 'medium' }}>
                      Created At
                    </Typography>
                  </Grid>
                  <Grid item md={2} sm={6} sx={{ width: '20%' }}>
                    <Typography sx={{ fontWeight: 'medium' }}>
                      Event Time
                    </Typography>
                  </Grid>
                  <Grid item md={6} sm={6} sx={{ width: '20%' }}>
                    {`${moment(bookings.createdDate).format('DD MMM YYYY')}, ${moment(bookings.createdDate).tz(bookings.region ? bookings.region : outletRegion).format('hh:mm a')}`}
                  </Grid>
                  <Grid item md={2} sm={6} sx={{ width: '20%' }}>
                    {`${moment(bookings.start).format('DD MMM YYYY')}, ${moment(bookings.start).tz(bookings.region ? bookings.region : outletRegion).format('hh:mm a')}`}
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          }
        </>
      }
    </>
  )
};

export default BookingToolbar;