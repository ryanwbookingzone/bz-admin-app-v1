import React, { FC, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment-timezone';
import useSettings from 'src/hooks/useSettings';
import {
  Box,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  Link,
  useTheme
} from '@material-ui/core';
import { useSelector } from 'src/store';
import { getMaTotal, titleCase } from '../../calendar/bookingUtils';
import { Utils } from 'src/services/Utils';
import { addonStatus, amountKeys, defaultRegion } from 'src/constants';
import QRCode from 'react-qr-code';
import InvoiceAnswers from 'src/components/invoice/InvoiceAnswers';

// import type { Invoice } from 'src/types/invoice';

interface InvoicePDFProps {
  // invoice: Invoice;
  invoice: any;
  printRef: any;
  totalRedeemValue: number;
  planQuestions: any;
  bookingDetail: any;
}

const COL1_WIDTH = 40;
const COLN_WIDTH = (100 - COL1_WIDTH) / 2;

const Invoice: FC<InvoicePDFProps> = (props) => {
  const { settings } = useSettings();
  const { invoice, printRef, totalRedeemValue, planQuestions, bookingDetail } = props;
  const [items, setItems] = useState<any>();
  const [giftcard, setGiftCard] = useState<boolean>(false);
  const [addons, setAddons] = useState<any>();
  const [processingFee, setProcessingFee] = useState<any>();
  const currency = "$";
  const isDarkMode = settings.theme === 'DARK' || 'NATURE';
  const [honorOptions, setHonorOptions] = useState<any>([]);

  let defaultHonorOptions = [
    { title: `Guest of Honor`, value: invoice.customerDetails.guestHonorName },
    { title: 'Guest of Honor Age', value: invoice.customerDetails.guestHonorAge }
  ]

  useEffect(() => {
    if (invoice && Object.keys(invoice).length) {
      // set items according to giftcard or service item purchase
      if (invoice.serviceItemType === "GIFT_CARD") {
        setItems(invoice.gifts);
      } else {
        setItems(invoice.guests);
      }
      // set giftcard, if applied in booking
      if (invoice.paymentDetails && invoice.paymentDetails.giftCardDetails && invoice.paymentDetails.giftCardDetails.length) {
        setGiftCard(true);
      }
      // set addons, if added in booking
      if (invoice.addonItems && invoice.addonItems.length) {
        setAddons(invoice.addonItems);
      } else if (bookingDetail && bookingDetail?.addonItems && bookingDetail.addonItems.length) {
        setAddons(bookingDetail.addonItems);
      }
      // set processing fee details, if added in booking
      if (invoice.paymentDetails && invoice.paymentDetails.processingFeeDetails && invoice.paymentDetails.processingFeeDetails.details && invoice.paymentDetails.processingFeeDetails.details.length) {
        setProcessingFee(invoice.paymentDetails.processingFeeDetails.details);
      } else if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.processingFeeDetails && bookingDetail.paymentDetails.processingFeeDetails.details && bookingDetail.paymentDetails.processingFeeDetails.details.length) {
        setProcessingFee(bookingDetail.paymentDetails.processingFeeDetails.details);
      }
      handleHonorOptions();
    }
  }, [invoice]);

  /**
 * Determines and sets the Guest of Honor information for the invoice
 * 
 * This function analyzes plan questions to extract Guest of Honor name and age
 * information, then formats it for display in the invoice. It handles various
 * combinations of available data with appropriate fallbacks.
 */
  const handleHonorOptions = () => {
    // when plan questions are available
    if (planQuestions && planQuestions.length) {
      const honorNameIndex = planQuestions.findIndex((item: any) => (item.type === 1));
      const honorAgeIndex = planQuestions.findIndex((item: any) => (item.type === 2));
      // when only honor name is available
      if (honorNameIndex !== -1 && honorAgeIndex === -1) {
        setHonorOptions([
          { title: planQuestions[honorNameIndex].question ? planQuestions[honorNameIndex].question : "Guest of Honor", value: (invoice.customerDetails.guestHonorName !== undefined ? invoice.customerDetails.guestHonorName : (planQuestions[honorNameIndex].answer ? planQuestions[honorNameIndex].answer : '-')) },
          { title: "Guest of Honor Age", value: invoice.customerDetails.guestHonorAge ? invoice.customerDetails.guestHonorAge : '-' }
        ])
      }
      // when only honor age is available
      else if (honorAgeIndex !== -1 && honorNameIndex === -1) {
        setHonorOptions([
          { title: "Guest of Honor", value: invoice.customerDetails.guestHonorName ? invoice.customerDetails.guestHonorName : '-' },
          { title: planQuestions[honorAgeIndex].question ? planQuestions[honorAgeIndex].question : "Guest of Honor Age", value: (invoice.customerDetails.guestHonorAge !== undefined ? invoice.customerDetails.guestHonorAge : (planQuestions[honorAgeIndex].answer ? planQuestions[honorAgeIndex].answer : '-')) },

        ])
      }
      // when both honor name and age are available
      else if (honorNameIndex !== -1 && honorAgeIndex !== -1) {
        setHonorOptions([
          { title: planQuestions[honorNameIndex].question ? planQuestions[honorNameIndex].question : "Guest of Honor", value: (invoice.customerDetails.guestHonorName !== undefined ? invoice.customerDetails.guestHonorName : (planQuestions[honorNameIndex].answer ? planQuestions[honorNameIndex].answer : '-')) },
          { title: planQuestions[honorAgeIndex].question ? planQuestions[honorAgeIndex].question : "Guest of Honor Age", value: (invoice.customerDetails.guestHonorAge !== undefined ? invoice.customerDetails.guestHonorAge : (planQuestions[honorAgeIndex].answer ? planQuestions[honorAgeIndex].answer : '-')) }
        ])
      }
      // when neither honor name nor age is available
      else if (honorNameIndex === -1 && honorAgeIndex === -1) {
        setHonorOptions(defaultHonorOptions);
      }
    }
    // when plan questions are not available
    else {
      setHonorOptions(defaultHonorOptions);
    }
  }

  {/** This Method is to get  */ }
  const getTotal = (order: any, title: string) => {
    let total = 0;
    if (invoice && order && order.paymentDetails) {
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

  const getBookingHostTitle = () => {
    if (planQuestions && planQuestions.length) {
      const bookingHostIndex = planQuestions.findIndex((item: any) => item.type === 4);
      if (bookingHostIndex !== -1) {
        return planQuestions[bookingHostIndex].question || "Party Host";
      }
    }
    return "Party Host";
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 3,
        backgroundColor: isDarkMode ? 'background.paper' : '#fff',
        color: isDarkMode ? 'text.primary' : '#000',
        borderRadius: 0,
        transition: 'background-color 0.3s, color 0.3s',
        '@media print': {
          // Always use light theme for printing
          backgroundColor: '#fff',
          color: '#000',
          boxShadow: 'none'
        }
      }}
      className="invoice-preview-container"
    >
      <Grid container justifyContent="space-between">
        <Grid item md={4} container spacing={2}>
          {honorOptions.map((option: any) => (
            <Grid item xs={12} sm={6} style={{ marginBottom: 16 }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  {option.title}
                </Typography>
                <Typography variant="h5">
                  {option.value}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>

        <Grid item>
          <Typography variant="h5">Invoice</Typography>
          <Typography variant="h6">Status: {titleCase(invoice.status)}</Typography>
          <Typography variant="subtitle2">Booking ID: {invoice.bookingId}</Typography>
        </Grid>
      </Grid>

      <Grid container md={12} xs={12} style={{ marginTop: 32 }}>
        <Grid container md={6} xs={6} sm={4}>
          <Grid item xs={12} sm={4}>
            <Typography variant="subtitle2" gutterBottom>
              Date Created
            </Typography>
            <Typography variant="body2">{moment(invoice.createdDate).tz(invoice.region ? invoice.region : defaultRegion).format('MMMM D, y')}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="subtitle2" gutterBottom>
              Event Date
            </Typography>
            <Typography variant="body2">{moment(invoice.date).tz(invoice.region ? invoice.region : defaultRegion).format('MMMM D, y')}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="subtitle2" gutterBottom>
              Event Time
            </Typography>
            <Typography variant="body2">{moment(invoice.start).tz(invoice.region ? invoice.region : defaultRegion).format('hh:mm:ss a')}</Typography>
          </Grid>

          <Grid item xs={12} sm={4} sx={{ marginTop: 2 }}>
            <Typography variant="subtitle2" gutterBottom>
              Billed to
            </Typography>
            <Typography variant="body2">{invoice.customerDetails.name}</Typography>
            <Typography variant="body2">{invoice.customerDetails.phone}</Typography>
            <Typography variant="body2">{invoice.customerDetails.email}</Typography>
          </Grid>
        </Grid>

        {/** QR and Payment URL */}
        <Grid xs={6} sm={4} md={6} container justifyContent="flex-end">
          {invoice && invoice.paymentUrl &&
            <Grid item style={{ position: 'relative' }}>
              <Box sx={{ textAlign: "end" }} >
                <QRCode value={invoice.paymentUrl} size={100} />
              </Box>
              <Typography variant="body2" style={{ marginTop: 10, textAlign: 'center' }}>
                Scan QR code or{' '}
                <a href={invoice.paymentUrl} target="_blank" rel="noopener noreferrer">
                  click here
                </a>{' '}
                to make payment
              </Typography>
            </Grid>}
        </Grid>
        {/** QR and Payment URL */}

      </Grid>


      {invoice && (invoice.planName || invoice.giftCardName) ?
        <Box
          className="invoice-plan-name-highlighter-box"
          sx={{
            mb: "8px",
            mt: '36px',
            backgroundColor: settings.theme && (settings.theme === 'DARK' || settings.theme === 'NATURE') ? '#3d4b5c' : '#E6F1FF',
            borderRadius: '8px',
            p: 1,
            width: "100%",
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontWeight: 500,
              pt: 2,
              pb: 2,
              ml: 1
            }}
          >
            {invoice.planName ? invoice.planName : invoice.giftCardName}
          </Typography>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 500,
              pt: 2,
              pb: 2,
              mr: 1
            }}
          >
            {invoice && invoice.paymentDetails ? `$${Utils.formatPrice(getTotal(invoice, 'dealAmount'))}` : 'NA'}
          </Typography>
        </Box>
        : null}

      <TableContainer style={{ marginTop: 32 }}>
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
            {items && items.length && items.map((item) => {
              return item.count > 0 ?
                <>
                  <TableRow>
                    <TableCell>
                      {invoice.serviceItemType === "GIFT_CARD" ? `${invoice.giftCardName} - ${item.value}` : `${item.name}`}
                    </TableCell>
                    <TableCell>
                    </TableCell>
                    <TableCell>
                      {currency}{Utils.formatPrice(item.price)}
                    </TableCell>
                    <TableCell>
                      {item.count}
                    </TableCell>
                    <TableCell>
                      {invoice.slot}
                    </TableCell>
                    <TableCell align="right">
                      {currency}{Utils.formatPrice(invoice.planType === "PER_PERSON" || invoice.serviceItemType === "GIFT_CARD" ? item.amount : item.amount * invoice.slot)}
                    </TableCell>
                  </TableRow>
                  {item.itemsIncluded && item.itemsIncluded.length ? item.itemsIncluded.map((items) =>
                    <TableRow>
                      <TableCell>
                        {items.name}
                      </TableCell>
                      <TableCell>
                      </TableCell>
                      <TableCell>
                        {currency}{Utils.formatPrice(items.price)}
                      </TableCell>
                      <TableCell>
                        {items.count}
                      </TableCell>
                      <TableCell>
                        {invoice.slot}
                      </TableCell>
                      <TableCell align="right">
                        {currency}{Utils.formatPrice(items.timeFrame === "ALL" ? (items.amount) : (items.amount * invoice.slot))}
                      </TableCell>
                    </TableRow>
                  ) : null}
                  {invoice.gameCardStatus && item.gameCardIncluded && item.gameCardIncluded.length ? item.gameCardIncluded.map((items) =>
                    <TableRow>
                      <TableCell>
                        {items.name}
                      </TableCell>
                      <TableCell>
                      </TableCell>
                      <TableCell>
                        {currency}{Utils.formatPrice(items.price)}
                      </TableCell>
                      <TableCell>
                        {items.count}
                      </TableCell>
                      <TableCell>
                        {items.timeFrame === 'ALL' ? 'All Day' : (items.timeFrame === 'PER' ? 'Per Hour/Event' : `${items.timeFrame} (mins)`)}
                      </TableCell>
                      <TableCell align="right">
                        {items.amount ? `${currency}${Utils.formatPrice(items.amount)}` : 'Free'}
                      </TableCell>
                    </TableRow>) : null
                  }
                </>
                : null
            })}
            {addons &&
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
                {addons.map((addon) => {
                  return (
                    <TableRow>
                      <TableCell>
                        <div>{addon.name}</div>
                        <div className='bz-italic'>{items.isRefunded ? 'Refunded Amount' : ''}</div>
                      </TableCell>
                      <TableCell>
                        <TableCell sx={{ borderBottom: 0, pl: 0 }}>
                          {titleCase(addon.status)}
                        </TableCell>
                      </TableCell>
                      <TableCell>
                        {currency}{Utils.formatPrice(addon.price !== undefined && addon.price !== "" ? addon.price : addon.basePrice)}
                      </TableCell>
                      <TableCell>
                        {addon.count}
                      </TableCell>
                      <TableCell></TableCell>
                      <TableCell align="right">
                        <div>{addon.status === addonStatus.cancelled ? "$0.00" : addon.amount ? `${currency}${Utils.formatPrice(addon.amount)}` : "Free"}</div>
                        <div className='bz-italic'>{addon.isRefunded ? `$${Utils.formatPrice(addon.refundableAmount)}` : ''}</div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </>
            }
          </TableBody>
        </Table>
        <Grid container sx={{ padding: '6px 16px', fontSize: '0.875rem' }}>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Sub-Total</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{invoice && invoice.paymentDetails ? `$${Utils.formatPrice(getTotal(invoice, 'itemTotal'))}` : 'NA'}</Grid>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Tax Applied</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{invoice && invoice.paymentDetails ? `$${Utils.formatPrice(getTotal(invoice, 'tax'))}` : 'NA'}</Grid>
          {processingFee ?
            <>
              {processingFee.map((fee) => {
                return (
                  <>
                    <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>{fee.name}</Grid>
                    <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{invoice && invoice.paymentDetails ? `$${Utils.formatPrice(fee.feeWTax)}` : 'NA'}</Grid>
                  </>
                );
              })}
            </>
            : null}
          <Grid item md={12}><Divider /></Grid>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Total Amount</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{invoice && invoice.paymentDetails ? `$${Utils.formatPrice(getTotal(invoice, amountKeys.grandTotal))}` : 'NA'}</Grid>
          {invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.promoDetails ?
            <>
              <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Promo Discount
                <Box sx={{ ml: 2, display: 'inline-block', mr: 1, backgroundColor: settings.theme && (settings.theme === 'DARK' || settings.theme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '6px', p: 1, py: "2px" }}>{invoice.paymentDetails.depositAmounts.promoDetails.appliedCode}</Box>
              </Grid>
              <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>- ${Utils.formatPrice(invoice.paymentDetails.depositAmounts.discountAmount)}</Grid>
            </>
            :
            null
          }
          {giftcard ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Total GiftCard Redeemed Amount</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{totalRedeemValue ? `$${Utils.formatPrice(totalRedeemValue)}` : 'NA'}</Grid>
          </> : null
          }
          {invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.tipTotal ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Tip Total</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>${Utils.formatPrice(invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.tipTotal)}</Grid>
          </> : null
          }
          {invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.maTotal ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Adjustment</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{getMaTotal(invoice && invoice.paymentDetails.depositAmounts, true)}${Utils.formatPrice(getTotal(invoice, amountKeys.adjustment))}</Grid>
          </> : null
          }
          <Grid item md={12} sm={12}><Divider /></Grid>
          {invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.grandTotalWAddonWTip ? <>
            <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Grand Total</Grid>
            <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>${Utils.formatPrice(invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.grandTotalWAddonWTip)}</Grid>
          </> : null
          }
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>{invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.paidAmount ? "Total Amount Paid" : "Amount Payable"}</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>${Utils.formatPrice(invoice && invoice.paymentDetails && invoice.paymentDetails.depositAmounts.paidAmount ? invoice.paymentDetails.depositAmounts.paidAmount : invoice.paymentDetails.depositAmounts.paymentAmount > 0 ? invoice.paymentDetails.depositAmounts.paymentAmount : 0)}</Grid>
          <Grid item md={8} sm={8} sx={{ fontWeight: "500", padding: '6px 0px' }}>Balance Amount</Grid>
          <Grid item md={4} sm={4} sx={{ fontWeight: "500", textAlign: 'end', padding: '6px 0px' }}>{invoice && invoice.paymentDetails ? `$${Utils.formatPrice(getTotal(invoice, 'balance'))}` : 'NA'}</Grid>
          <Grid item md={12} sm={12}><Divider /></Grid>
        </Grid>
      </TableContainer>
      {invoice.notes &&
        <Box style={{ marginTop: 32 }}>
          <Typography variant="h6" gutterBottom>
            Notes
          </Typography>
          <Typography variant="body2">
            {invoice.notes}
          </Typography>
        </Box>
      }


      {/* Questions and Answers with Submissions */}
      <InvoiceAnswers planQuestions={planQuestions} invoice={invoice} />

    </Paper>
  );
};

Invoice.propTypes = {
  // @ts-ignore
  invoice: PropTypes.object.isRequired,
  printRef: PropTypes.object.isRequired,
  totalRedeemValue: PropTypes.number.isRequired
};

export default Invoice;

