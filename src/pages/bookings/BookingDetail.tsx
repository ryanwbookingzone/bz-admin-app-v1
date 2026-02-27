import { Divider, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography, Box, Grid, Tab, Tabs, Accordion, AccordionSummary } from '@material-ui/core';
import type { ChangeEvent } from 'react';
import React, { useEffect, useState } from 'react';
import { Asf } from 'src/services';
import { useSnackbar } from 'notistack';
import { useSelector, useDispatch } from 'src/store';
import { Utils } from 'src/services/Utils';
import BookingToolbar from './BookingToolbar';
import BookingDetailContent from './BookingDetailContent';
import Transactions from './Transactions';
import Adjustments from './Adjustments';
import InvoiceTab from './invoice/InvoiceTab';
import JotForm from './JotForm';
import { PowerBIEmbed } from '../dashboard/PowerBIEmbed';
import { ConfirmDialogNew } from 'src/components/common';
import RefundDialog from './RefundDialog';
import SplitRefundDialog from './SplitRefundDialog';
import { bookingDetailTabs, giftCardDetailTabs } from 'src/utils/SelectOptions';
import { setBookingDetail as setBookingDetailRedux, setPlanQuestions, setCustomerDetails, setAdminHost } from 'src/slices/calendar';
import { checkForAdminHost } from '../calendar/bookingUtils';
import { addonStatus } from 'src/constants';

const BookingDetail = (props: any) => {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { bookings, handleSelBooking } = props;
  const { selOutlet: outletDetail, planQuestions, customerDetails } = useSelector((state) => state.calendar);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [bookingDetail, setBookingDetail] = useState<any>();
  const [transactionDetail, setTransactionDetail] = useState<any>();
  const [addonRequest, setAddonRequest] = useState<any>();
  const [currentTab, setCurrentTab] = useState<string>('detail');
  const [isStatusCancelled, setIsStatusCancelled] = useState<boolean>(false);
  const [refundDetail, setRefundDetail] = useState<any>(bookings.splitPayment ? [] : {});
  const [counter, setCounter] = useState<number>(0);
  const [openRefundDialog, setOpenRefundDialog] = useState<boolean>(false);
  const [isRefund, setIsRefund] = useState<boolean>(false);
  const [details, setDetails] = useState<any>([]);
  const [giftcard, setGiftCard] = useState<boolean>(false);
  const [totalRedeemValue, setTotalRedeemValue] = useState<any>(0);
  const [totalGCRefundValue, setTotalGCRefundValue] = useState<any>(0);
  const [isConfirmLoading, setIsConfirmLoading] = useState<boolean>(false);

  console.log('customerDetails', customerDetails);

  useEffect(() => {
    handleBookingDetail();
    getTransactionDetails();
  }, []);

  useEffect(() => {
    if (bookingDetail && Object.keys(bookingDetail).length) {
      if (bookingDetail.serviceItemType === "GIFT_CARD") {
        setDetails(bookingDetail.gifts);
      } else {
        setDetails(bookingDetail.guests);
      }
      if (bookings && bookings.paymentDetails && bookings.paymentDetails.giftCardDetails && bookings.paymentDetails.giftCardDetails.length) {
        setGiftCard(true);
        handleGiftRedeemTotal();
      } else {
        console.log('-')
      }
    }
    // console.log('bookings',bookings)

  }, [bookingDetail]);

  /** Fetches transaction details for a booking.
  * @returns {Promise<void>} A Promise that resolves when the transaction details are successfully fetched.
  * @throws {Error} If there is an error during the API call to retrieve transaction details.
  * @description
  * This asynchronous function retrieves transaction details for a booking based on the provided parameters.
  * If splitPayment is enabled, it fetches split payments using getSplitCustomerList; otherwise, it fetches regular transactions using getTransactions. 
  * The fetched data is then set to the transactionList state.
  */
  const getTransactionDetails = async (): Promise<void> => {
    // Set flag to indicate that transactions are being fetched
    setIsLoading(true);

    try {
      // Check if the booking object is defined
      if (!bookings) {
        throw new Error('Booking object is undefined. Cannot fetch transaction details.');
      }
      // Check if required parameters are defined for constructing the request body
      if (bookings.serviceConfigId && (
        bookings.outletId === undefined ||
        (bookings.bookingId === undefined && bookings.waitId === undefined) ||
        bookings.itemId === undefined ||
        bookings.start === undefined ||
        bookings.createdDate === undefined) ||
        !bookings.serviceConfigId && ( //fix 1879 - added configId check
          bookings.outletId === undefined ||
          (bookings.bookingId === undefined && bookings.waitId === undefined))
      ) {
        throw new Error('Invalid booking parameters. Cannot construct request body for fetching transaction details.');
      }

      // Prepare request object based on booking details
      const req = {
        outletId: bookings.outletId,
        bookingId: bookings.bookingId && bookings.itemId ? bookings.bookingId : '',
        waitId: bookings.bookingId && bookings.itemId ? '' : bookings.waitId,
        itemId: bookings.itemId,
        start: bookings.start ? bookings.start : bookings.createdDate,
        createdDate: bookings.createdDate
      };

      // Check if split payment is enabled
      if (bookings.splitPayment) {
        const res = await Asf.user.getSplitCustomerList(req);
        console.log(res);
        // Set transaction list with split payments data
        setTransactionDetail(res.data.splitPayments);
      } else {
        const res = await Asf.user.getTransactions(req);
        console.log(res);
        // Set transaction list with regular transactions data
        setTransactionDetail(res.data);
      }
    } catch (error) {
      // Handle any errors that occur during the API call
      console.error('Error fetching transactions:', error);
      // enqueueSnackbar(error ? error.message : "Unexpected error occured while fetching transaction details", {
      //   anchorOrigin: {
      //     horizontal: 'right',
      //     vertical: 'top'
      //   },
      //   variant: 'error'
      // });
    } finally {
      // Ensure that the fetching flag is set to false, regardless of success or failure
      setIsLoading(false);
    }
  };

  const handleTabsChange = (event: ChangeEvent<{}>, value: string): void => {
    setCurrentTab(value);
  };

  const handleGiftRedeemTotal = () => {
    let giftcardDetails = bookings.paymentDetails.giftCardDetails;
    let totalRedeemValue = 0, totalGCRefundValue = 0;
    for (let total of giftcardDetails) {
      // console.log('bookingDetail',bookingDetail);
      totalRedeemValue += total.redeemedAmount;
      totalGCRefundValue += total.giftCardPoolAmount;
      console.log('totalRedeemValue', totalRedeemValue);
    }

    setTotalRedeemValue(totalRedeemValue);
    setTotalGCRefundValue(totalGCRefundValue);
    console.log(totalRedeemValue);
  };

  const upfrontType = Object.freeze({
    1: 'flat',
    2: 'perc'
  });

  // fetch latest booking details
  const handleBookingDetail = async (): Promise<void> => {
    setIsLoading(true);
    let response; let book: any;
    try {
      if ((!bookings.bookingId || bookings.bookingId.length < 10) && bookings.itemId === undefined && bookings.waitId) {
        const req = { date: bookings.start, waitId: bookings.waitId, outletId: bookings.outletId };
        response = await Asf.user.getWaitDetails(req);
        book = response.wait;
      } else if (!bookings.userId) {
        const req = { businessId: bookings.businessId, bookingId: bookings.bookingId, itemId: bookings.itemId, email: bookings.customerDetails.email, phone: bookings.customerDetails.phone };
        response = await Asf.user.getGuestBookingDetail(req);
        book = response.bookingDetails;
      } else {
        response = await Asf.user.getBookingDetail(bookings.userId, bookings.bookingId, bookings.itemId);
        book = response.booking;
      }
      setBookingDetail(book);
      setCounter(counter + 1);
      dispatch(setBookingDetailRedux(book));
      dispatch(setCustomerDetails(book.customerDetails));
      if (response.answers) {
        dispatch(setPlanQuestions(response.answers));
        const hasAdminHost = checkForAdminHost(response.answers);
        dispatch(setAdminHost(hasAdminHost));
      } else {
        dispatch(setPlanQuestions([]));
        dispatch(setAdminHost(false));
      }
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  // validation for refund amount
  const checkRefundApplicable = (key?: any) => {

    if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts) {
      if (!bookingDetail.splitPayment) {
        const depositAmounts = bookingDetail.paymentDetails.depositAmounts;
        let refundableAmount: number;
        if (refundDetail.refundMethod === 'giftCard') {
          refundableAmount = parseFloat(refundDetail.refundableAmount);
        } else {
          refundableAmount = refundDetail.refundableAmount ? refundDetail.refundableAmount : 0;
        }

        // get amount paid for service
        let paidAmount: number = 0;
        //pool amount changes
        if (refundDetail.refundMethod === 'giftCard') {
          let gcd = bookingDetail.paymentDetails.giftCardDetails.find((gc) => gc.giftCardCode === refundDetail.giftCardCode);
          paidAmount = gcd && gcd.giftCardPoolAmount ? gcd.giftCardPoolAmount : 0;
        } else {
          paidAmount = depositAmounts.poolAmount ? depositAmounts.poolAmount : 0;
        }
        if (paidAmount - refundableAmount >= 0) {
          if (key === 'isDisable' && !refundableAmount) {
            return true;
          }
          return false;
        } else {
          return true;
        }
      } else {
        let refundableAmount = 0;
        refundDetail && refundDetail.length && refundDetail.forEach((rd) => {
          if (rd) {
            refundableAmount += rd.refundableAmount;
          }

        })
        if (!refundableAmount) {
          return true;
        } else {
          return false;
        }
      }

    } else {
      return true;
    }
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
      return `$${Utils.formatPrice(amount || 0)}`;
    } else if (symbol === upfrontType[2]) {
      return `${amount || 0}%`
    }
  };

  const handleRequest = async (addon: any, status: string) => {
    setIsConfirmLoading(true);
    try {
      const items = JSON.parse(JSON.stringify(bookingDetail.addonItems));
      let cancelled: any;
      const index = items && items.findIndex((item) => item.itemId === addon.itemId && item.status !== addonStatus.cancelled);
      if (index !== -1) {
        items[index] = { ...items[index], status: status };
        if (status === 'cancelled') {
          cancelled = items[index];
          items[index] = { ...items[index], isCancelItem: true };
        }
      }
      let req: any;
      req = {
        update: { addonItems: items },
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        businessId: bookingDetail.businessId,
        outletId: bookingDetail.outletId,
        date: bookingDetail.date,
      };
      if (cancelled) {
        // get updated booking amounts (excluding amount calculation for cancelled addons)
        const updatedBookingWAddons = Utils.getUpdatedAddonAmounts({ ...bookingDetail, addonItems: req.update.addonItems });
        const serviceFeeRequest = Utils.getFeeCalData(updatedBookingWAddons);
        const serviceFeeResponse = await Asf.user.getServiceFeeDetail(serviceFeeRequest);
        req.update.paymentDetails = updatedBookingWAddons.paymentDetails;
        req.update.paymentDetails.depositAmounts = serviceFeeResponse.serviceFeeDetails[0].depositAmounts;
        req.update.paymentDetails.processingFeeDetails = serviceFeeResponse.serviceFeeDetails[0].processingFeeDetails;
        // update req data with cancelled item and refundable amount
        const cancelledItem = {
          item: cancelled,
          refundableAmount: Utils.getAddonRefundable('refundableAmount', cancelled, req.update.paymentDetails),
        };
        req = { ...req, cancelledItem: cancelledItem };
      }
      setAddonRequest(req);
    } catch (error) {
      console.log('error', error);
    }
    setIsConfirmLoading(false);
  };

  const handleUpdateAddon = async () => {
    setIsLoading(true);
    try {
      console.log('addonRequest', addonRequest);
      const response = await Asf.user.updateAddonStatus(addonRequest);
      console.log(response);
      handleBookingDetail();
      setCounter(counter + 1);
      setIsStatusCancelled(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (err) {
      console.log('error', err);
      enqueueSnackbar(err && err.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
    setIsLoading(false);
  };

  const handleRefundIcon = () => {
    if (bookings.splitPayment) {
      setRefundDetail([]);
    }
    setOpenRefundDialog(true)
  };

  const handleCancel = () => {
    setOpenDialog(false);
  };

  const handleAddon = async (addon, status) => {
    if (status === 'cancelled') {
      setIsStatusCancelled(true);
    }
    setOpenDialog(true);
    await handleRequest(addon, status);
  };

  const handleConfirm = () => {
    handleUpdateAddon();
    setOpenDialog(false);
  };

  // check emv refund applicable
  const checkEMVTrans = () => {
    let isEmv: boolean = false;
    if (transactionDetail && transactionDetail.length) {
      transactionDetail.forEach((trans: any) => {
        if (trans.type === 'emv') {
          isEmv = true;
        }
      });
    };

    if (isEmv) {
      return true;
    } else {
      return false;
    }
  };

  const handleRefundDialogClose = () => {
    setOpenRefundDialog(false);
    setRefundDetail(bookings.splitPayment ? [] : {});
    setBookingDetail(bookings);
  };

  // only refund without cancel API ...
  const handleOnlyRefund = async (): Promise<void> => {
    setIsRefund(true);
    try {
      let totalRefunded;
      let tempBooking = JSON.parse(JSON.stringify(bookingDetail));
      if (!tempBooking.splitPayment) {
        if (refundDetail.refundMethod === 'giftCard') {
          totalRefunded = bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.totalGcRefundedAmount ? bookingDetail.paymentDetails.depositAmounts.totalGcRefundedAmount : 0;
          totalRefunded = totalRefunded + refundDetail.refundableAmount;
          tempBooking.paymentDetails.depositAmounts.totalGcRefundedAmount = totalRefunded;
        } else {
          totalRefunded = bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount ? bookingDetail.paymentDetails.depositAmounts.totalRefundedAmount : 0;
          totalRefunded = totalRefunded + refundDetail.refundableAmount;
          tempBooking.paymentDetails.depositAmounts.totalRefundedAmount = totalRefunded;
        }
      }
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
      const res = await Asf.user.refundBooking(req);
      handleBookingDetail();
      getTransactionDetails(); //fix 1892
      console.log(res);
      setOpenRefundDialog(false);
      enqueueSnackbar(res && res.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      // setTransactionDetail(res.data.transactionDetails);
    } catch (error) {
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
      // console.log('Error', error);
    }
    setIsRefund(false);
  };

  const checkRefundAmount = () => {
    let refundableAmount = 0;
    if (bookingDetail) {
      if (!bookingDetail.splitPayment) {
        refundableAmount = refundDetail.refundableAmount ? refundDetail.refundableAmount : 0;
      } else {
        bookingDetail.paymentDetails.refundDetail && bookingDetail.paymentDetails.refundDetail.forEach((rd) => {
          if (rd) {
            refundableAmount += rd.refundableAmount;
          }
        })
      }
    }
    return refundableAmount.toString();
  }

  return (
    <>
      <ConfirmDialogNew
        cancelText="Cancel"
        color={
          isStatusCancelled
            ? 'error'
            : 'success'
        }
        okText='Confirm'
        open={openDialog}
        title={!isStatusCancelled ? 'Addon Status Update' : 'Cancel Addon'}
        handleClose={handleCancel}
        handleOk={handleConfirm}
        icon
        isLoading={isConfirmLoading}
      >
        {isStatusCancelled ? (
          <Grid>Are you sure, You want to cancel this Item?</Grid>)
          : (<Grid>Are you sure, You want to change the status of this Item?</Grid>
          )}
      </ConfirmDialogNew>
      <ConfirmDialogNew
        cancelText="Cancel"
        color="success"
        okText={`Refund $${checkRefundAmount() ? (parseFloat(checkRefundAmount())).toFixed(2) : '0.00'}`}
        open={openRefundDialog}
        title="Refund"
        handleClose={handleRefundDialogClose}
        handleOk={() => handleOnlyRefund()}
        disableOkText={checkRefundApplicable('isDisable')}
        isLoading={isRefund}
      >
        {bookings.splitPayment ?
          <SplitRefundDialog
            bookingDetail={bookingDetail}
            handleSelBooking={(booking) => {
              handleSelBooking(booking);
              setBookingDetail(booking);
            }}
            refundDetail={refundDetail}
            handleRefundDetail={(value) => setRefundDetail(value)}
            transactionDetail={transactionDetail}
            isInvalidRefund={checkRefundApplicable()}
          />
          : <RefundDialog
            bookingDetail={bookingDetail}
            handleSelBooking={(booking) => {
              handleSelBooking(booking);
              setBookingDetail(booking);
            }}
            refundDetail={refundDetail}
            handleRefundDetail={(value) => setRefundDetail(value)}
            transactionDetail={transactionDetail}
            isInvalidRefund={checkRefundApplicable()}
          />}
      </ConfirmDialogNew>
      <Tabs
        indicatorColor="primary"
        onChange={handleTabsChange}
        scrollButtons="auto"
        textColor="primary"
        value={currentTab}
        variant="scrollable"
      >
        {bookings && bookings.serviceItemType !== 'GIFT_CARD' && bookingDetailTabs.map((tab) => {
          if (!bookings.splitPayment || (bookings.splitPayment && tab.value !== 'adjustment')) {
            return <Tab
              key={tab.value}
              label={tab.label}
              value={tab.value}
            />
          }
        })}
        {bookings && bookings.serviceItemType === 'GIFT_CARD' && giftCardDetailTabs.map((tab) => (
          <Tab
            key={tab.value}
            label={tab.label}
            value={tab.value}
          />
        ))}
        {outletDetail.booking_report_default &&
          <Tab
            key={"report"}
            label={"Report"}
            value={"report"}
          />
        }
      </Tabs>
      <Divider variant='middle' />
      <Box width="100%">
        {/* <Spinner show={isLoading} /> */}
        <Divider variant="fullWidth" />
        <BookingToolbar isLoading={isLoading} bookingDetail={bookingDetail} bookings={bookings} refundDetail={refundDetail} />
        {currentTab === 'detail' && <BookingDetailContent bookings={bookings} details={details} handleAddon={handleAddon} getRefundApplicable={getRefundApplicable} handleBookingDetail={handleBookingDetail} handleRefundIcon={handleRefundIcon} isLoading={isLoading} isEdit={isEdit} bookingDetail={bookingDetail} setBookingDetail={setBookingDetail} giftcard={giftcard} totalRedeemValue={totalRedeemValue} totalGCRefundValue={totalGCRefundValue} planQuestions={planQuestions} />}
        {currentTab === 'transaction' && <Transactions booking={bookings} />}
        {currentTab === 'adjustment' && <Adjustments booking={bookings} />}
        {currentTab === 'invoice' && <InvoiceTab invoice={bookingDetail} totalRedeemValue={totalRedeemValue} planQuestions={planQuestions} />}
        {currentTab === 'jotform' && <JotForm bookingDetail={bookingDetail} />}
        {currentTab === 'report' && <PowerBIEmbed reportType={"default"} handleRender={(value) => console.log('value', value)} isBookingReport={true} reportId={outletDetail.booking_report_default} bookingDetails={bookingDetail} type="booking_report" />}
      </Box >
    </>
  );
}

export default BookingDetail;
