import { Box, Button, Checkbox, Divider, FormControlLabel, Grid, TextField, Typography } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import { Spinner } from 'src/components/common';
import { useDispatch, useSelector } from 'src/store';
import { setCurrentPerson, setCurrentSplit, setCurrentSplitId, setCurrentSplitIndex, setCurrentSplitTip, setCurrentSplitPaid, setIsSplit, setOpenTipForm, setSplitPayDetails, setSplitTipAmount } from 'src/slices/payment';
import { useTranslation } from "react-i18next";
import { bookingStatusList, emailRegex, phoneRegex } from 'src/constants';
import { checkPaymentOption } from 'src/pages/calendar/bookingUtils';
import { payOptions } from 'src/utils/SelectOptions';
import { Asf } from 'src/services';
import { useSnackbar } from "notistack";
import { SystemStyleObject } from '@material-ui/system';
import LoadingButton from '@material-ui/lab/LoadingButton';
import { Utils } from 'src/services/Utils';
import RefreshIcon from "@material-ui/icons/RefreshOutlined";
import CheckIcon from "@material-ui/icons/Check";
import CloseIcon from "@material-ui/icons/Close";
import { checkUpfrontSplit, getUpdatedSplitDetails } from 'src/components/dashboard/calendar/PayUtils';
import { updateFormField } from 'src/slices/calendarForm';

interface SplitPaymentHandlerInterface {
  allowPayment: boolean;
  editBooking: boolean;
  payOption?: string;
  handlePayOption?: (value) => void;
  handleProceedClick: () => void;
  getPaymentReq?: (pay, isSkip, payableAmount) => any;
  showPaymentGateway: boolean;
  isFullPay: boolean;
  getReservationDetails: () => void;
  handleChange: any;
  handleBlockSwitch: any;
  handleBookingDetails: any;
  receiptNo: string;
  setReceiptNo: (value: string) => void;
}

// Styles for the Payment Checkbox
const checkboxStyles: SystemStyleObject<any> = {
  ml: "10px",
  mr: 2,
  my: 0,
  py: 0,
  position: "absolute",
  bottom: 40,
};

const SplitPaymentHandler = (props: SplitPaymentHandlerInterface) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { allowPayment, editBooking, payOption, handlePayOption, handleProceedClick, getPaymentReq, showPaymentGateway, isFullPay, getReservationDetails, handleChange, handleBlockSwitch, handleBookingDetails, receiptNo, setReceiptNo } = props;
  const { bookingDetail, promoDetails } = useSelector((state) => state.calendar);
  const { splitPayDetails, currentPerson, isCurrentSplitTip, isCurrentSplit, isCurrentTip, splitTipAmount, tipAmount, currentSplitIndex } = useSelector((state) => state.payment);
  const [customer, setCustomer] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isFetchingDetails, setFetchingDetails] = useState<boolean>(false);
  const [edit, setEdit] = useState<boolean>(false);
  console.log('current person', currentPerson);
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [isUpdateProcessing, setUpdateProcessing] = useState<boolean>(false);
  const [payMethod, setPayMethod] = useState<string>('');


  const resetTip = () => {

    // Current Person length
    if (currentPerson && Object.keys(currentPerson).length) {
      // remove tip in current person
      let person1 = JSON.parse(JSON.stringify(currentPerson));
      person1.amount = person1.amount - splitTipAmount;
      person1.splitAmt = person1.prevSplitAmt;
      delete person1.prevSplitAmt;
      delete person1.tip;

      // Find the index of the current customer in the list based on transId && dispatch splitPayDetails
      // Check for currentsplit index
      if (currentSplitIndex !== -1) {
        let currentIndex = -1;
        currentIndex = splitPayDetails.splitPayments[currentSplitIndex].payments.findIndex((cust: any) => cust.transId === currentPerson.transId);
        let splitObj = Utils.copy(splitPayDetails);
        splitObj.splitPayments[currentSplitIndex].payments[currentIndex] = person1;
        splitObj = getUpdatedSplitDetails(splitObj);
        dispatch(setSplitPayDetails(splitObj));
      }
    }

    // Update Booking Keys
    let booking = JSON.parse(JSON.stringify(bookingDetail));
    booking.paymentDetails.depositAmounts.tip = booking.paymentDetails.depositAmounts.tip - splitTipAmount;
    booking.paymentDetails.depositAmounts.tipTotal = booking.paymentDetails.depositAmounts.tipTotal - splitTipAmount;
    booking.paymentDetails.depositAmounts.grandTotalWTip = booking.paymentDetails.depositAmounts.grandTotalWTip ? booking.paymentDetails.depositAmounts.grandTotalWTip - splitTipAmount : undefined;
    booking.paymentDetails.isTipIncluded = booking.paymentDetails.depositAmounts.tipTotal ? true : false;
    // Dispatch updated keys in booking detail redux
    handleBookingDetails(booking, false);

    // Reset the split-tip Amount & disable current-split-tip redux
    dispatch(setSplitTipAmount(undefined));
    dispatch(setCurrentSplitTip(false));
  };

  const handleEditClick = () => {
    if (edit) {
      setEdit(false);
    } else {
      setEdit(true);
    }
  };

  const handlePhoneNum = (e) => {
    const formattedPhoneNumber = Utils.formatPhoneNumber(e.target.value);
    setPhone(formattedPhoneNumber);
  };


  /**
 * Checks if the booking is in an editable state.
 *
 * @returns {boolean} - True if the booking is editable, false otherwise.
 */
  const isBookingEditable = (): boolean => {
    if (
      // bookingDetail.status === bookingStatusList.success ||
      // bookingDetail.status === bookingStatusList.inProgress ||
      bookingDetail.status === bookingStatusList.done ||
      bookingDetail.status === bookingStatusList.cancel
    ) {
      return false;
    }
    return true;
  };


  /**
 * Determines whether the payment received checkbox should be disabled or enabled.
 * The checkbox is disabled under the following conditions:
 * 1. The booking status is 'success', 'inProgress', 'done', or 'cancel'.
 * 2. The current person is not selected or is not available.
 * 3. The current person payment status is true.
 * 4. The selected payment option is 'mppg', 'sms', 'email' or it's invalid.
 *
 * The checkbox is enabled otherwise.
 *
 * @returns {boolean} - True if the checkbox should be disabled, false if it should be enabled.
 */
  const checkPayReceived = () => {
    const dep = bookingDetail.paymentDetails.depositAmounts;

    if (bookingDetail) {
      if (!isBookingEditable) {
        return true;
      } else if (!currentPerson || !Object.keys(currentPerson).length) {
        return true;
      } else if (currentPerson && Object.keys(currentPerson).length) {
        if (currentPerson.status) {
          return true;
        } else if (checkPaymentOption(payOption)) {
          return true;
        } else if (payOption === 'cash' || payOption === "other") { // handle same for GC
          return false;
        }
      }
      return false;
    }
  };


  /**
   * Updates the current customer selection based on the provided ID.
   *
   * @param {string} id - The ID of the customer to be selected.
   */
  const handleCustomerDetails = (id: string) => {

    // Reset Tip
    if (isCurrentSplitTip && currentPerson && currentPerson.tip && currentPerson.paymentStatus === 1 && !currentPerson.linkSent) { //added current person because it was resetting after send link and changing the customer
      resetTip();
    } else if (isCurrentSplit && splitTipAmount === 0) {
      // Reset the split-tip Amount & disable current-split-tip redux
      dispatch(setSplitTipAmount(undefined));
      dispatch(setCurrentSplitTip(false));
    }

    // Reset Payment Method
    setPayMethod("");

    // Find the customer with the specified ID in splitPayDetails.splitPayments
    let cust;
    // Check for current split index
    if (currentSplitIndex !== -1) {
      cust = splitPayDetails && splitPayDetails.splitPayments && splitPayDetails.splitPayments[currentSplitIndex] && splitPayDetails.splitPayments[currentSplitIndex].payments.find((cust: any) => (cust.transId === id));
    }
    // If a customer with the specified ID is found, update the current customer and dispatch the details
    if (cust) {
      setCustomer(id);
      cust = JSON.parse(JSON.stringify(cust));
      cust.paymentMethod = '0';
      cust.status = cust.paymentStatus === 2;
      dispatch(setCurrentPerson(cust));
    } else {
      // If no customer is found, reset the current customer and dispatch an empty object
      setCustomer('');
      dispatch(setCurrentPerson({}));
    }

    // Reset the payment option
    handlePayOption('0');
  };


  /**
   * Handles changes in the payment method for the current customer.
   *
   * @param {any} value - The new payment method value.
   * @param {string} name - The name associated with the payment method.
   */
  const handlePayChange = (value) => {
    // Reset Edit state
    setEdit(false);

    // Create a temporary copy of the current customer details, Update the payment method & Dispatch
    const tempCust = JSON.parse(JSON.stringify(currentPerson));
    tempCust.paymentMethod = value;
    dispatch(setCurrentPerson(tempCust));

    // Set phone/email state
    if (value === 'sms') {
      setPhone(tempCust.customerDetails.phone ? tempCust.customerDetails.phone : "");
    } else if (value === 'email') {
      setEmail(tempCust.customerDetails.email ? tempCust.customerDetails.email : "");
    }

    // Update payMethod State
    setPayMethod(value);

    // Handle the payment option based on the new payment method and associated name
    handlePayOption(value);
  };

  const handleConfirm = async () => {
    await getReservationDetails();
    // disable payment tab once total split amount is paid
    if (splitPayDetails && splitPayDetails.isTotalAmountPaid) {
      handleBlockSwitch(true);
    }
    // disable payment tab once total split amount is paid
    handleProceedClick();
  };


  /**
  * Handles the split payment process.
  */
  const handleSplitUpdateOnTip = async (linkSent?: boolean) => {
    try {

      // Validate required data
      if (!splitPayDetails || !bookingDetail) {
        throw new Error('Split payment details or booking detail is missing.');
      }

      // Check for Current Split Index
      if (currentSplitIndex === -1) {
        throw new Error('Current Split Index for payment not found!')
      }

      // Prepare the request object
      const clonedSplitPayment = JSON.parse(JSON.stringify(splitPayDetails));
      const currentSplit = clonedSplitPayment.splitPayments[currentSplitIndex].payments;
      let paymentRequest;
      paymentRequest = {
        outletId: bookingDetail.outletId,
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        amount: Utils.getSplitTotal(splitPayDetails, currentSplitIndex),
        splitPayments: currentSplit,
        region: bookingDetail.region,
        bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : bookingDetail.start,
        date: bookingDetail.date,
        start: bookingDetail.start
      };
      let currentIndex = -1;
      if (currentPerson && currentSplitIndex !== -1) {
        currentIndex = currentSplit.findIndex((cust: any) => cust.transId === currentPerson.transId);
      }
      if (linkSent && clonedSplitPayment.splitTip) {
        //If payment method is link pay then add tip and link info in request 
        paymentRequest.splitPayments[currentIndex].linkSent = true;
        paymentRequest = { ...paymentRequest, splitTip: clonedSplitPayment.splitTip };
      } else if (!linkSent && paymentRequest.splitPayments[currentIndex].linkSent) {
        //If payment link is sent with tip then admin user change method so removing link info from split data 
        delete paymentRequest.splitPayments[currentIndex].linkSent;
        //If payment method is other than link pay then remove splitTip so that it won't update booking
        // if (clonedSplitPayment.splitTip < 0) {
        //   paymentRequest = { ...paymentRequest, splitTip: clonedSplitPayment.splitTip };
        // } else {
        paymentRequest = { ...paymentRequest, splitTip: -(splitTipAmount - clonedSplitPayment.splitTip) };
        // }
      } else if (!linkSent && paymentRequest.splitTip) {
        //If payment method is other than link pay then remove splitTip so that it won't update booking
        delete paymentRequest.splitTip;
      }

      // Check for current booking tip
      if (isCurrentTip) {
        paymentRequest = { ...paymentRequest, tip: tipAmount };
      }
      // update amount key in each person if tip is added
      if (isCurrentSplitTip) {
        paymentRequest.splitPayments.forEach((customer: any) => {
          customer.amount = paymentRequest.amount;
        });
      }
      // Check if upfront deposit is enabled and update the request accordingly
      const upfrontSplit = checkUpfrontSplit(splitPayDetails, currentSplitIndex);
      paymentRequest.upFrontSplit = upfrontSplit;

      // Make an API request to update split payment
      let response = await Asf.user.editSplitPayment(paymentRequest);

      // Check if response.data exists before accessing its properties
      if (response && response.data) {
        // prepare correct JSON to store in redux according to update response
        let tempSplit = {
          isTotalAmountPaid: false,
          totalPaidAmount: 0,
          totalSplitAmount: response.data.amount,
          upFrontSplit: response.data.upFrontSplit,
          splitPayments: [
            {
              splitId: Utils.getCurrentSplitId(response.data),
              paymentStatus: 1,
              amount: response.data.amount,
              payments: response.data.splitPayments
            }
          ]
        };
        // update split detail redux
        updateSplitDetails(tempSplit, linkSent);

        // Display success message
        enqueueSnackbar(response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'success',
        });

      } else {
        throw new Error('Invalid response data.');
      }
    } catch (error) {
      console.error('Error in handling split payment:', error);

      // Display error message
      enqueueSnackbar('Failed to process split payment. Please try again later.', {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
    }
  };


  /**
  * Handles the update split payment details process via update API
  */
  const handleUpdateSplit = async (update: string) => {
    setUpdateProcessing(true);
    try {

      // Validate required data
      if (!splitPayDetails || !bookingDetail) {
        throw new Error('Split payment details or booking detail is missing.');
      }

      const clonedSplitPayment = Utils.copy(splitPayDetails);

      // Check for Current Split Index
      let splitIndex = currentSplitIndex;
      if (currentSplitIndex === -1) {
        // Find current Split
        splitIndex = Utils.getCurrentSplit(clonedSplitPayment);
        dispatch(setCurrentSplitIndex(splitIndex));
      }
      const currentSplit = clonedSplitPayment.splitPayments[splitIndex].payments;

      // Find currentPerson Index in currentSplit
      let currentIndex = -1;
      if (currentPerson && splitIndex !== -1) {
        currentIndex = currentSplit.findIndex((cust: any) => cust.transId === currentPerson.transId);
      }

      // Update customer Details for the current person
      if (update === 'email') {
        currentSplit[currentIndex].customerDetails.email = email;
      } else if (update === 'phone') {
        currentSplit[currentIndex].customerDetails.phone = phone;
      }

      // Prepare the request object
      let paymentRequest;
      paymentRequest = {
        outletId: bookingDetail.outletId,
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        amount: Utils.getSplitTotal(clonedSplitPayment, splitIndex),
        splitPayments: currentSplit,
        region: bookingDetail.region,
        bknTimestamp: bookingDetail.start,
        date: bookingDetail.date,
        start: bookingDetail.start
      };

      // Check if upfront deposit is enabled and update the request accordingly
      const upfrontSplit = currentPerson.upFrontSplit !== undefined ? currentPerson.upFrontSplit : checkUpfrontSplit(clonedSplitPayment, splitIndex);
      paymentRequest.upFrontSplit = upfrontSplit;

      // update amount key in each person if tip is added
      if (isCurrentSplitTip) {
        paymentRequest.splitPayments.forEach((customer: any) => {
          customer.amount = paymentRequest.amount;
        });
      }

      // Check for current booking tip
      if (isCurrentTip) {
        paymentRequest = { ...paymentRequest, tip: tipAmount };
      }

      // Make an API request to update split payment
      let response = await Asf.user.editSplitPayment(paymentRequest);

      // Check if response.data exists before accessing its properties
      if (response && response.data) {
        // prepare correct JSON to store in redux according to update response
        let tempSplit;
        tempSplit = {
          isTotalAmountPaid: false,
          totalPaidAmount: 0,
          totalSplitAmount: response.data.amount,
          upFrontSplit: response.data.upFrontSplit,
          splitPayments: [
            {
              splitId: Utils.getCurrentSplitId(response.data),
              paymentStatus: 1,
              amount: response.data.amount,
              payments: response.data.splitPayments
            }
          ]
        };

        // Add support for link sent split tip
        if (splitPayDetails.splitTip) {
          tempSplit.splitTip = splitPayDetails.splitTip;
        }

        // update split detail redux
        updateSplitDetails(tempSplit);

        // Set Edit to false
        setEdit(false);

        // Display success message
        enqueueSnackbar(response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'success',
        });

      } else {
        throw new Error('Invalid response data.');
      }
    } catch (error) {
      console.error('Error in handling split payment:', error);

      // Display error message
      enqueueSnackbar('Failed to process split payment. Please try again later.', {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
    }
    setUpdateProcessing(false);
  };


  /**
  * Updates the split payment details in the Redux store based on the provided splitDetail.
  *
  * @param {Object} splitDetail - The split payment details fetched.
  */
  const updateSplitDetails = async (splitDetail: any, linkSent?: boolean, isAfterPay?: boolean) => {
    try {
      // get updated split details with calculated keys
      const updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitDetail));

      // Find current Split
      const splitIndex = Utils.getCurrentSplit(updatedSplitDetail);
      dispatch(setCurrentSplitIndex(splitIndex));

      // Find the index of the current customer in the list based on transId
      let currentIndex = -1;
      if (currentPerson && splitIndex !== -1) {
        currentIndex = updatedSplitDetail.splitPayments[splitIndex].payments.findIndex((cust: any) => cust.transId === currentPerson.transId);
      }

      // Check if the index is valid
      if (currentIndex !== -1) {
        let cust = Utils.copy(updatedSplitDetail.splitPayments[splitIndex].payments[currentIndex]);
        cust.paymentMethod = payMethod;
        dispatch(setCurrentPerson({ ...cust, linkSent })); //adding to know link is sent or not
        //Update split data for link pay
        if (linkSent) {
          updatedSplitDetail.splitPayments[splitIndex].payments[currentIndex].linkSent = true;
        } else if (!linkSent && updatedSplitDetail.splitPayments[splitIndex].payments[currentIndex].linkSent) {
          delete updatedSplitDetail.splitPayments[splitIndex].payments[currentIndex].linkSent;
        }
      }

      // set currentsplit to true, if split not yet paid
      if (!updatedSplitDetail.isTotalAmountPaid) {
        dispatch(setCurrentSplit(true));
      } else {
        dispatch(setCurrentPerson({})); //fix 1896
        if (checkUpfrontSplit(splitPayDetails, splitIndex)) {
          let booking = Utils.copy(bookingDetail);
          booking.splitPayment = true;
          handleBookingDetails(booking, false);
        }
      }

      // Dispatch isCurrentSplitPaid to true so that the split button can be hidden from further split, once current split is paid; #2156 #2157
      if (updatedSplitDetail.isTotalAmountPaid) {
        dispatch(setCurrentSplitPaid(true));
      }

      //Dispatch CurrentSplitId
      const id = Utils.getCurrentSplitId(updatedSplitDetail.splitPayments);
      dispatch(setCurrentSplitId(id));

      // Dispatch the updated split payment details to the Redux store
      dispatch(setSplitPayDetails(updatedSplitDetail));

      // Fetch booking Detail for updated amounts after cash payment
      if (isAfterPay && !checkUpfrontSplit(splitPayDetails, splitIndex)) {
        let book;
        if (!bookingDetail.userId) {
          const req = { businessId: bookingDetail.businessId, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, email: bookingDetail.customerDetails.email, phone: bookingDetail.customerDetails.phone };
          const response = await Asf.user.getGuestBookingDetail(req);
          book = response.bookingDetails;
        } else {
          const response = await Asf.user.getBookingDetail(bookingDetail.userId, bookingDetail.bookingId, bookingDetail.itemId);
          book = response.booking;
        }
        handleBookingDetails(book, false);
      }
      // Fetch booking Detail for updated amounts
    } catch (error) {
      // Log errors related to updating split payment details
      console.error("Error in updating Split Details Redux:", error);
      dispatch(setCurrentPerson({}));
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  };


  /**
   * Updates the payment details of a booking for cash payments.
   */
  const handleCashPayment = async () => {
    // Set the submitting state to true to indicate that a payment update is in progress and make the button show a loading icon
    setIsSubmitting(true);
    dispatch(setOpenTipForm(false));
    try {
      let booking = JSON.parse(JSON.stringify(bookingDetail));
      let book;

      // If Split-Tip, call update API to update tip in transactions
      if (isCurrentSplitTip) {
        await handleSplitUpdateOnTip();
      }

      if (!bookingDetail.userId) {
        const req = { businessId: bookingDetail.businessId, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, email: bookingDetail.customerDetails.email, phone: bookingDetail.customerDetails.phone };
        const response = await Asf.user.getGuestBookingDetail(req);
        book = response.bookingDetails;
      } else {
        const response = await Asf.user.getBookingDetail(bookingDetail.userId, bookingDetail.bookingId, bookingDetail.itemId);
        book = response.booking;
      }
      booking.paymentDetails = book.paymentDetails;
      let pay = booking.paymentDetails;

      // Generate the payment request
      let request = getPaymentReq(pay, false, currentPerson.splitAmt);
      let req = JSON.parse(JSON.stringify(request));
      req.splitPayment = true;
      req.transId = currentPerson.transId;
      req.paymentDetails.depositAmounts.paymentAmount = currentPerson.splitAmt;
      req.paymentDetails.depositAmounts.paidAmount = parseFloat((book.paymentDetails.depositAmounts.paidAmount + currentPerson.splitAmt).toFixed(2));
      req.paymentDetails.depositAmounts.poolAmount = parseFloat((bookingDetail.paymentDetails.depositAmounts.poolAmount + currentPerson.splitAmt).toFixed(2));
      req.upFrontSplit = isCurrentSplit ? (splitPayDetails.upFrontSplit ? splitPayDetails.upFrontSplit : currentPerson.upFrontSplit) : undefined;
      // update keys if split-tip applied currently (fetching booking details removes current tip details stored in bookingDetail Redux)
      if (isCurrentSplitTip) {
        req.paymentDetails.isTipIncluded = true;
        req.paymentDetails.depositAmounts.tip = splitTipAmount;
        req.paymentDetails.depositAmounts.tipTotal = pay.depositAmounts.tipTotal ? pay.depositAmounts.tipTotal + splitTipAmount : splitTipAmount;
        req.paymentDetails.depositAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (pay.depositAmounts.grandTotalWDiscount + pay.depositAmounts.tipTotal) : (pay.depositAmounts.grandTotalWAddonWTip + splitTipAmount);
        req.paymentDetails.depositAmounts.grandTotalWAddonWTip = pay.depositAmounts.grandTotalWAddonWTip + splitTipAmount;
        // case: no tip 
      } else if (!isCurrentSplitTip && (splitTipAmount === 0 || splitTipAmount === null || splitTipAmount === undefined)) {
        req.paymentDetails.depositAmounts.tip = 0;
      }
      // update booking payment details
      booking.paymentDetails = req.paymentDetails;

      // Call payment status update API
      const response = await Asf.user.updatePaymentStatus(req);

      // Fetch and update split payment details using booking details
      if (response) {
        //update booking redux with updated paidAmount
        pay.depositAmounts.paidAmount = req.paymentDetails.depositAmounts.paidAmount;
        pay.depositAmounts.poolAmount = req.paymentDetails.depositAmounts.poolAmount;
        handleBookingDetails(booking, false);
        // Reset split-tip redux
        dispatch(setCurrentSplitTip(false));
        dispatch(setSplitTipAmount(null));
        // fetch split payment customer list to update UI with lastest payment
        await fetchSplitPaymentDetails(undefined, true);  // parameter true suggests to call booking detail api ko fetch latest balance after payment
      }

      // Show a success notification
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "success",
      });

      // Skipping to the next stepper step is unnecessary, as we are required to process multiple payments.
      // handleProceedClick();
    } catch (error) {
      // Log errors and show an error notification
      console.log("Error in handleCashPayment:", error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }

    // Set the submitting state back to false after the operation is complete
    setIsSubmitting(false);
  };


  /**
  * Fetches and updates split payment details for a booking.
  * isAfterPay parameter is used to call booking detail API to fetch latest booking amounts after payment
  */
  const fetchSplitPaymentDetails = async (linkSent?: boolean, isAfterPay?: boolean) => {
    // Set the submitting state to true to indicate that fetching split details is in progress and make the payment status text show a loading icon
    setFetchingDetails(true);
    dispatch(setOpenTipForm(false));
    try {
      // Fetch split payment details using the provided parameters
      const customerList = await Asf.user.getSplitCustomerList({ bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, outletId: bookingDetail.outletId });

      // Update Redux with the fetched split payment details      
      // remove gc or any other transactions & dispatch filtered customer list
      updateSplitDetails(Utils.filterSplitPersonList(customerList.data), linkSent, isAfterPay ? isAfterPay : undefined); // parameter isAfterPay suggests to call booking detail api ko fetch latest balance after payment

    } catch (error) {
      // Log errors related to fetching split payment details
      console.error("Error fetching split payment details:", error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }

    // Set the submitting state back to false after the operation is complete
    setFetchingDetails(false);
  };


  /**
  * Handles the process of sending a payment link via SMS or Email to customer.
  */
  const handlePaymentLink = async () => {
    try {
      let response;
      let req: any;

      // Construct the payment link URL based on the PWA URL
      const payUrl = `${process.env.REACT_APP_PWA_URL}/frontdesk`;

      // Check if currentPerson and customerDetails are available
      if (!currentPerson || !currentPerson.customerDetails) {
        throw new Error("Customer Details not found");
      }

      // Prepare the request object
      req = {
        paymentLink: payUrl,
        type: payOption,
        paymentEmail: currentPerson.customerDetails.email,
        bookingEmail: currentPerson.customerDetails.email,
        paymentPhone: currentPerson.customerDetails.phone,
        bookingPhone: currentPerson.customerDetails.phone,
        prefix: '',
        bookingId: bookingDetail.bookingId,
        waitId: bookingDetail.waitId,
        outletId: bookingDetail.outletId,
        businessId: bookingDetail.businessId,
        itemId: bookingDetail.itemId,
        fullPaymentFlag: isFullPay,
        promoCode: promoDetails?.isPromoApplied && bookingDetail.paymentDetails.depositAmounts.promoDetails
          ? bookingDetail.paymentDetails.depositAmounts.promoDetails.appliedCode
          : null,
        balance: bookingDetail.paymentDetails.depositAmounts.balance,
        splitPayment: true,
        transId: currentPerson.transId,
        tip: isCurrentTip ? bookingDetail.paymentDetails.depositAmounts.tip : undefined
      };

      // If Split-Tip, call update API to update tip in transactions
      if (isCurrentSplitTip) {
        await handleSplitUpdateOnTip(true);
        // resetTip();
      }

      // Make an API request to send the payment link
      if (req) {
        response = await Asf.user.sendPaymentLink(req);

        // Check if a valid response is received
        if (response) {
          console.log(response);
          // Display success message
          enqueueSnackbar(response.message, {
            anchorOrigin: {
              horizontal: "right",
              vertical: "top",
            },
            variant: "success",
          });
        } else {
          throw new Error("Failed to get a valid response.");
        }
      }
    } catch (error) {
      console.error("Error in handlePaymentLink:", error);
      // Display error message
      const errorMessage = error?.message || "An unexpected error occurred";
      enqueueSnackbar(errorMessage, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  };

  const handleValidation = () => {
    if (currentPerson && currentPerson.paymentMethod === 'sms' && phone.match(phoneRegex)) {
      return false;
    } else if (currentPerson && currentPerson.paymentMethod === 'email' && email.match(emailRegex)) {
      return false;
    }

    return true;
  }

  const handleReceipt = (value: string) => {
    setReceiptNo(value);
    dispatch(updateFormField({
      field: "receiptNo",
      value: value
    }));
  }

  return (
    <>
      {/* Spinner for cash payment processing */}
      <Spinner show={isSubmitting} />
      {isBookingEditable() ?
        <>
          <Grid item sx={{ mx: 2, mt: 2 }}>
            <Typography variant="body1" color="textPrimary">
              Choose Customer
            </Typography>
          </Grid>
          <Grid item md={12} sx={{ m: 2 }}>
            <TextField
              fullWidth
              onChange={(e) => handleCustomerDetails(e.currentTarget.value)}
              select
              SelectProps={{ native: true }}
              value={customer}
              name="customer"
              variant="outlined"
            >
              <option key={0} value={0}>
                Select
              </option>
              {splitPayDetails.splitPayments && splitPayDetails.splitPayments.length && splitPayDetails.splitPayments[currentSplitIndex] && splitPayDetails.splitPayments[currentSplitIndex].payments && splitPayDetails.splitPayments[currentSplitIndex].payments.map((cust) => (
                <>{cust.customerDetails ? <option key={cust.transId} value={cust.transId}>
                  {cust.customerDetails.name ? cust.customerDetails.name : `${bookingDetail && bookingDetail.title} - $${cust.splitAmt}`}
                </option> : null}</>
              ))}
            </TextField>
          </Grid>
          <Grid item sx={{ mx: 2, mt: 2 }}>
            <Typography variant="body1" color="textPrimary">
              Choose a Payment Method
            </Typography>
          </Grid>
          <Grid item md={12} sx={{ m: 2 }}>
            <TextField
              fullWidth
              onChange={(e) => { { handlePayChange(e.target.value); } }}
              select
              SelectProps={{ native: true }}
              value={payMethod ? payMethod : currentPerson && currentPerson.paymentMethod ? currentPerson.paymentMethod : ""}
              name="paymentMethod"
              variant="outlined"
              defaultValue={currentPerson ? currentPerson.paymentStatus === 2 ? currentPerson.transactionDetails[0].type : currentPerson.paymentMethod : ""}
              disabled={!currentPerson || !Object.keys(currentPerson).length || currentPerson.status || currentPerson.paymentStatus === 2 || currentPerson.splitAmt === 0}
            >
              <option key={0} value={0}>
                Select
              </option>
              {payOptions.map((pay) => (
                <option key={pay.key} value={pay.key}>
                  {pay.label}
                </option>
              ))}
            </TextField>
          </Grid>

          {/* { ------- pay via cash & other code support -----------} */}
          {payOption === "cash" || payOption === "other" ? (
            <>
              <Grid item md={11} sx={{ m: 2 }}>
                <TextField
                  fullWidth
                  onChange={(e) => handleReceipt(e.target.value)}
                  variant="outlined"
                  label="Receipt Number"
                  value={receiptNo}
                  name="receiptNo"
                />
              </Grid>
            </>
          ) : null}

          {/* { ------- pay via sms & email code support -----------} */}
          {payOption === "sms" && (currentPerson && currentPerson.paymentStatus === 1) &&
            <>
              <Grid md={12} sx={{ m: 2, mb: 1 }} item>
                <TextField
                  fullWidth
                  variant="outlined"
                  label="Contact Number"
                  name="phone"
                  onChange={(e) => handlePhoneNum(e)}
                  defaultValue={currentPerson.customerDetails.phone}
                  value={phone}
                  disabled={!edit}
                  helperText={phone && handleValidation() ? "Invalid Phone Number" : null}
                />
              </Grid>
              <Grid container md={12} sx={{ mb: "20px" }}>
                <Grid item sx={{ ml: 2 }}>
                  <Button
                    color="primary"
                    variant="text"
                    type="button"
                    onClick={handlePaymentLink}
                    disabled={!currentPerson.customerDetails || !currentPerson.customerDetails.phone}
                  >
                    Send Link
                  </Button>
                </Grid>
                <Grid item sx={{ ml: "26px" }}>
                  {edit ?
                    <Button
                      color="primary"
                      variant="text"
                      type="button"
                      onClick={() => handleUpdateSplit('phone')}
                      disabled={handleValidation()}
                    >
                      {isUpdateProcessing ? "Saving..." : "Save"}
                    </Button>
                    :
                    <Button
                      color="primary"
                      variant="text"
                      type="button"
                      onClick={handleEditClick}
                      disabled={currentPerson && currentPerson.paymentStatus === 2}
                    >
                      Edit Contact
                    </Button>
                  }
                </Grid>
              </Grid>
            </>
          }
          {payOption === "email" && (currentPerson && currentPerson.paymentStatus === 1) &&
            <>
              <Grid md={12} item sx={{ m: 2, mb: 1 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  label="Email ID"
                  name="email"
                  onChange={(e) => setEmail(e.target.value)}
                  defaultValue={currentPerson.customerDetails && currentPerson.customerDetails.email}
                  value={email}
                  disabled={!edit}
                  helperText={email && handleValidation() ? "Invalid Email Id" : null}
                />
              </Grid>
              <Grid container md={12} sx={{ mb: "20px" }}>
                <Grid item sx={{ ml: 2 }}>
                  <Button
                    color="primary"
                    variant="text"
                    type="button"
                    onClick={handlePaymentLink}
                    disabled={!currentPerson.customerDetails || !currentPerson.customerDetails.email}
                  >
                    Send Link
                  </Button>
                </Grid>
                <Grid item sx={{ ml: "26px" }}>
                  {edit ?
                    <Button
                      color="primary"
                      variant="text"
                      type="button"
                      onClick={() => handleUpdateSplit('email')}
                      disabled={handleValidation()}
                    >
                      {isUpdateProcessing ? "Saving..." : "Save"}
                    </Button>
                    :
                    <Button
                      color="primary"
                      variant="text"
                      type="button"
                      onClick={handleEditClick}
                      disabled={!currentPerson || (currentPerson && currentPerson.paymentStatus === 2)}
                    >
                      Edit Email
                    </Button>
                  }
                </Grid>
              </Grid>
            </>}
          {/* { ------- pay via sms & email code support -----------} */}

        </>
        : null}
      {(!!currentPerson && Object.keys(currentPerson).length > 0) && (
        <Box sx={{ overflow: "auto", mt: 0, height: '100px' }}>
          <Grid item md={12}>
            {/* Payment checkbox and label */}
            <FormControlLabel
              control={
                <Checkbox
                  onChange={() => handleCashPayment()}
                  name={`customer.status`}
                  color="primary"
                  checked={currentPerson.status}
                  value={currentPerson.status}
                  disabled={checkPayReceived()}
                />
              }
              sx={checkboxStyles}
              label={`${currentPerson.customerDetails && currentPerson.customerDetails.name ? currentPerson.customerDetails.name : bookingDetail.title} - ${currentPerson.paymentMethod === 'cash' || currentPerson.paymentMethod === 'other' ? `$${Utils.formatPrice(currentPerson.splitAmt)}` : 'Payment'} Received`}
            />
          </Grid>
        </Box>
      )}
      {
        !showPaymentGateway ?
          <>
            <Divider flexItem />
            {(currentPerson && currentPerson.paymentMethod && (currentPerson.paymentMethod === "mppg" || currentPerson.paymentMethod === "emv")) ||
              payOption === "emv" ||
              payOption === "sms" ||
              payOption === "email" ? (
              <Grid
                container
                md={10}
                sx={{
                  ml: "20px",
                  mr: 2,
                  my: 1,
                  position: "absolute",
                  bottom: 80,
                }}
              >
                <Grid item>
                  {currentPerson && !currentPerson.status ? (
                    <Button
                      color="primary"
                      variant="text"
                      onClick={() => fetchSplitPaymentDetails(undefined, true)}
                      type="button"
                    >
                      Check Payment Status
                    </Button>
                  ) : (
                    <Typography color="textSecondary">{`Payment Status - Success`}</Typography>
                  )}
                </Grid>
                <Grid item>
                  {currentPerson && !currentPerson.status ? (
                    <RefreshIcon
                      color="primary"
                      className={isFetchingDetails && "refresh-start"}
                      sx={{ ml: "6px", mt: "8px" }}
                      cursor="pointer"
                      onClick={() => fetchSplitPaymentDetails(undefined, true)}
                    />
                  ) : (
                    <>
                      {currentPerson && currentPerson.paymentStatus === 1 ? (
                        <CloseIcon color="primary" />
                      ) : (
                        <CheckIcon color="primary" sx={{ ml: "6px" }} />
                      )}
                    </>
                  )}
                </Grid>
              </Grid>
            ) : null}
            <Divider flexItem />
            <Grid
              textAlign="center"
              md={12}
              sx={{ px: 2, position: "absolute", bottom: 0, width: "100%" }}
            >
              <LoadingButton
                style={{ width: "100%" }}
                // sx={{ px: 2, py: 0}}
                size="large"
                type="button"
                variant="contained"
                disabled={!isBookingEditable()}
                // commented to support gift card 
                // disabled={!confirmPay || !allowPayment}
                onClick={() => handleConfirm()}
                pending={isSubmitting}
              >
                {splitPayDetails && splitPayDetails.isTotalAmountPaid ? t('button.confirm') : t('button.skipPayment')}
              </LoadingButton>
            </Grid>
          </> : null
      }
    </>
  );
};

export default SplitPaymentHandler;