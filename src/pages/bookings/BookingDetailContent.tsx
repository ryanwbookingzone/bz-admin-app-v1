import { Divider, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography, Box, Grid, IconButton, TextField } from '@material-ui/core';
import React from 'react';
import useSettings from 'src/hooks/useSettings';
import { Utils } from 'src/services/Utils';
import EditIcon from '@material-ui/icons/Edit';
import { addonStatus, amountKeys, bookingStatusList } from 'src/constants';
import { addonStates } from 'src/utils/SelectOptions';
import { getImage } from 'src/utils/getImage';
import Notes from 'src/components/common/Notes';
import { getMaTotal } from '../calendar/bookingUtils';
import Answers from 'src/components/common/Answers';

const BookingDetailContent = (props: any) => {
  const { settings } = useSettings();
  const { bookings, details, handleAddon, getRefundApplicable, handleBookingDetail, handleRefundIcon, isLoading, isEdit, bookingDetail, setBookingDetail, giftcard, totalRedeemValue, totalGCRefundValue, planQuestions } = props;

  {/** This Method is to get  */}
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
      } else if (title === amountKeys.adjustment) {
        let maTotal = getMaTotal(order.paymentDetails.depositAmounts, false, true);
        total = total + parseFloat(maTotal.toString());
      } else if (title === amountKeys.grandTotal) {
        if (order.serviceConfigId) {
          if (depAmounts) {
            total = total + depositDetail.grandTotalWAddon;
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
        total = total + (depositDetail.balance > 0 ? depositDetail.balance : 0);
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

  {/** This method is to check the options available for refund for a particular booking */}
  const checkDisabledOptions = (option, status) => {
    if (status === 'inprogress') {
      if (option === 'initiated') {
        return true;
      }
    } else if (status === 'delivered') {
      if (option === 'initiated' || option === 'inprogress') {
        return true;
      }
    } else if (status === 'cancelled') {
      return true;
    }
    return false;
  };

return (
  <>
    {isLoading ? <Skeleton variant="rectangular" width='100%' height={100} />
      :
      <>
        {bookingDetail && (bookingDetail.planName || bookingDetail.giftCardName) ?
          <Box sx={{ mb: "8px", mt: '8px', backgroundColor: settings.theme && (settings.theme === 'DARK' || settings.theme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1, width: "100%", display: 'inline-block' }}>
            <Box>
              {bookingDetail.planImageUrl ? getImage(bookingDetail) : null}
              <Typography sx={{ display: "inline-block", verticalAlign: "top", fontWeight: 500, pt: bookingDetail.planImageUrl ? 3 : 1, ml: 1 }}>{bookingDetail.planName ? bookingDetail.planName : bookingDetail.giftCardName}</Typography>
              <Typography sx={{ display: "inline-block", verticalAlign: "top", fontWeight: 500, pt: bookingDetail.planImageUrl ? 3 : 1, ml: 3, float: "right", mr: 1 }}>{bookingDetail && bookingDetail.paymentDetails ? `$${Utils.formatPrice(getTotal(bookingDetail, 'dealAmount'))}` : 'NA'}</Typography>
              <div>
                <Typography sx={{ display: "inline-block", verticalAlign: "top", pt: 1, ml: 1, }}>{bookingDetail.serviceItemType == 'GIFT_CARD' ? 'Booking Detail Url' : 'Checkin Url'}: {bookingDetail.checkInUrl ? bookingDetail.checkInUrl : "NA"}</Typography>
              </div>
              <div>
                <Typography sx={{ display: "inline-block", verticalAlign: "top", ml: 1 }}>Payment Url: {bookingDetail.paymentUrl ? bookingDetail.paymentUrl : "NA"}</Typography>
              </div>
              {bookingDetail.guestListReportUrl &&
                <div>
                  <Typography sx={{ display: "inline-block", verticalAlign: "top", ml: 1 }}>Guest list report Url: {bookingDetail.guestListReportUrl ? bookingDetail.guestListReportUrl : "NA"}</Typography>
                </div>
              }
            </Box>
          </Box> : null
        }
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Item</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Unit Price ($)</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Slot</TableCell>
              <TableCell align="right">Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {details && details.map((detail) => {
              return detail.count > 0 ?
                <>
                  <TableRow>
                    <TableCell>
                      {bookingDetail.serviceItemType === "GIFT_CARD" ? `${bookingDetail.giftCardName} - ${detail.value}` : `${detail.name}`}
                    </TableCell>
                    <TableCell>
                    </TableCell>
                    <TableCell>
                      ${Utils.formatPrice(detail.price)}
                    </TableCell>
                    <TableCell>
                      {detail.count}
                    </TableCell>
                    <TableCell>
                      {bookingDetail.slot}
                    </TableCell>
                    <TableCell align="right">
                      ${Utils.formatPrice(bookingDetail.planType === "PER_PERSON" || bookingDetail.serviceItemType === "GIFT_CARD" || bookingDetail.packageStatus ? detail.amount : detail.amount * bookingDetail.slot)}
                    </TableCell>
                  </TableRow>
                  {detail.itemsIncluded && detail.itemsIncluded ? detail.itemsIncluded.map((items) =>
                    <TableRow>
                      <TableCell>
                        {items.name}
                      </TableCell>
                      <TableCell>
                      </TableCell>
                      <TableCell>
                        ${Utils.formatPrice(items.price)}
                      </TableCell>
                      <TableCell>
                        {items.count}
                      </TableCell>
                      <TableCell>
                        {bookingDetail.slot}
                      </TableCell>
                      <TableCell align="right">
                        ${Utils.formatPrice(items.timeFrame === "ALL" ? (items.amount) : (items.amount * bookingDetail.slot))}
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {bookingDetail.gameCardStatus && detail.gameCardIncluded && detail.gameCardIncluded.length ? detail.gameCardIncluded.map((items) =>
                    <TableRow>
                      <TableCell>
                        {items.name}
                      </TableCell>
                      <TableCell>
                      </TableCell>
                      <TableCell>
                        ${Utils.formatPrice(items.price)}
                      </TableCell>
                      <TableCell>
                        {items.count}
                      </TableCell>
                      <TableCell>
                        {items.timeFrame === 'ALL' ? 'All Day' : (items.timeFrame === 'PER' ? 'Per Hour/Event' : `${items.timeFrame} (mins)`)}
                      </TableCell>
                      <TableCell align="right">
                        {items.amount ? `$${Utils.formatPrice(items.amount)}` : 'Free'}
                      </TableCell>
                    </TableRow>) : null
                  }
                </>
                : null
            })}
            {bookingDetail && bookingDetail.addonItems && bookingDetail.addonItems.length ?
              <>
                <TableRow>
                  <TableCell variant="head" sx={{ borderBottom: 'none' }}>
                    Addons
                  </TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}></TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}></TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}></TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}></TableCell>
                  <TableCell sx={{ borderBottom: 'none' }}></TableCell>
                </TableRow>
                {bookingDetail.addonItems.map((items) => {
                  return (
                    <TableRow>
                      <TableCell>
                        <div>{items.name}</div>
                        <div className='bz-italic'>{items.isRefunded ? 'Refunded Amount' : ''}</div>
                      </TableCell>
                      <TableCell>
                        <TableCell sx={{ borderBottom: 0, pl: 0 }}>
                          <TextField
                            // onChange={(e) => handleUpdateAddon(items, e.target.value)}
                            onChange={(e) => handleAddon(items, e.target.value)}
                            select
                            SelectProps={{ native: true }}
                            value={items.status}
                            variant="standard"
                            sx={{ pl: 0 }}
                            className='addon-status-select'
                          >
                            {addonStates.map((type) => (
                              <option
                                key={type.key}
                                value={type.value}
                                disabled={checkDisabledOptions(type.value, items.status)}
                              >
                                {type.key}
                              </option>
                            ))}
                          </TextField>
                        </TableCell>
                      </TableCell>
                      <TableCell>
                        ${Utils.formatPrice(items.price !== undefined && items.price !== "" ? items.price : items.basePrice)}
                      </TableCell>
                      <TableCell>
                        {items.count}
                      </TableCell>
                      <TableCell></TableCell>
                      <TableCell align="right">
                        <div>{items.status === addonStatus.cancelled ? "$0.00" : items.amount ? `${Utils.formatPrice(items.amount)}` : "Free"}</div>
                        <div className='bz-italic'>{items.isRefunded ? `$${Utils.formatPrice(items.refundableAmount)}` : ''}</div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </>
              : null}
          </TableBody>
        </Table>
        <Grid container sx={{ padding: '6px 16px', fontSize: '0.875rem' }}>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Sub-Total</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{bookings && bookings.paymentDetails ? `$${Utils.formatPrice(getTotal(bookingDetail, 'itemTotal'))}` : 'NA'}</Grid>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Tax Applied</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{bookings && bookings.paymentDetails ? `$${Utils.formatPrice(getTotal(bookingDetail, 'tax'))}` : 'NA'}</Grid>
          {bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.processingFeeDetails && bookingDetail.paymentDetails.processingFeeDetails.details && bookingDetail.paymentDetails.processingFeeDetails.details.length ?
            <>
              {bookingDetail.paymentDetails.processingFeeDetails.details.map((fee) => {
                return (
                  <>
                    <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>{fee.name}</Grid>
                    <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{bookings && bookings.paymentDetails ? `$${Utils.formatPrice(fee.feeWTax)}` : 'NA'}</Grid>
                  </>
                );
              })}
            </>
            : null}
          <Grid item md={12}><Divider /></Grid>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Total Amount</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{bookings && bookings.paymentDetails ? `$${Utils.formatPrice(getTotal(bookingDetail, amountKeys.grandTotal))}` : 'NA'}</Grid>
          {bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.promoDetails ?
            <>
              <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Promo Discount
                <Box sx={{ ml: 2, display: 'inline-block', mr: 1, backgroundColor: settings.theme && (settings.theme === 'DARK' || settings.theme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '6px', p: 1, py: "2px" }}>{bookings.paymentDetails.depositAmounts.promoDetails.appliedCode}</Box>
              </Grid>
              <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>- ${Utils.formatPrice(bookings.paymentDetails.depositAmounts.discountAmount)}</Grid>
            </>
            :
            null
          }
          {giftcard ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Total GiftCard Redeemed Amount</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{totalRedeemValue ? `$${Utils.formatPrice(totalRedeemValue)}` : 'NA'}</Grid>
          </> : null
          }
          {bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.tipTotal ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Tip Total</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>${Utils.formatPrice(bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.tipTotal)}</Grid>
          </> : null
          }
          {bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.maTotal ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Adjustment</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{getMaTotal(bookingDetail && bookingDetail.paymentDetails.depositAmounts, true)}${Utils.formatPrice(getTotal(bookingDetail, amountKeys.adjustment))}</Grid>
          </> : null
          }
          <Grid item md={12} sm={12}><Divider /></Grid>
          {bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.grandTotalWAddonWTip ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Grand Total</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>${Utils.formatPrice(bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.grandTotalWAddonWTip)}</Grid>
          </> : null
          }
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>{bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.paidAmount ? "Total Amount Paid" : "Amount Payable"}</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>${Utils.formatPrice(bookings && bookings.paymentDetails && bookings.paymentDetails.depositAmounts.paidAmount ? bookings.paymentDetails.depositAmounts.paidAmount : bookings.paymentDetails.depositAmounts.paymentAmount > 0 ? bookings.paymentDetails.depositAmounts.paymentAmount : 0)}</Grid>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Balance Amount</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{bookings && bookings.paymentDetails ? `$${Utils.formatPrice(getTotal(bookingDetail, 'balance'))}` : 'NA'}</Grid>
          <Grid item md={12} sm={12}><Divider /></Grid>
          {bookings && (bookings.serviceItemId || bookings.serviceItemType === 'GIFT_CARD') ?
            <>
              {bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount ?
                <>
                  <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Refunded Amount</Grid>
                  <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>${Utils.formatPrice(bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount)}</Grid>
                </>
                : null}
              <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Refund Applicable</Grid>
              <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{!isEdit ?
                <>
                  {bookings && bookings.paymentDetails && bookings.paymentDetails.depositDetails ? getRefundApplicable() : 'No Refund'}
                  {bookings.status !== bookingStatusList.pending && bookings.status !== bookingStatusList.holding && (bookings.paymentDetails.depositAmounts.paidAmount !== 0 || (bookings.paymentDetails.depositAmounts.paidAmount === 0 && bookings.paymentDetails.depositAmounts.isGiftCardApplied)) ?
                    <IconButton
                      color="primary"
                      sx={{
                        p: 0, mx: 0
                      }}
                      onClick={() => {handleRefundIcon()}}
                    >
                      <EditIcon fontSize="small" sx={{ ml: "4px", mb: "4px" }} />
                    </IconButton> : ''}
                  {/* : null} */}
                </>
                :
                null
              }
              </Grid>
              {giftcard ? <>
                <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Gift Card Refundable Amount</Grid>
                <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{totalGCRefundValue ? `$${Utils.formatPrice(totalGCRefundValue)}` : 'NA'}</Grid>
              </> : null
              }
              <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>{totalRedeemValue ? 'Other ' : ''}Refundable Amount</Grid>
              <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{bookings && bookings.paymentDetails && bookings.paymentDetails.depositDetails ? `$${Utils.formatPrice(getTotal(bookingDetail, 'refund'))}` : 'NA'}</Grid>
            </>
            : null}
          <Notes booking={bookingDetail} readonly={false} updateBooking={handleBookingDetail} setBookingDetail={setBookingDetail} isShowNotes={false} />
          <Answers planQuestions={planQuestions} bookingDetail={bookingDetail} handleBookingDetail={handleBookingDetail} />
        </Grid>
      </>
    }
  </>
);
}

export default BookingDetailContent;