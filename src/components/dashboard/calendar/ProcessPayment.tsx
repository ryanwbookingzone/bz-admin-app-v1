import React, { FC, useEffect, useState, useCallback } from 'react';
import {
  Typography,
  Grid,
  TextField,
  FormControlLabel,
  Checkbox,
  Container,
  Box
} from '@material-ui/core';
import { Asf } from 'src/services';
import { useSnackbar } from 'notistack';
import { bookingStatusList, PaymentGateway } from 'src/constants';
import { Helmet } from 'react-helmet-async';
import { useTheme } from '@material-ui/core/styles';
import { useDispatch, useSelector } from 'src/store';
import { setBookingDetail, setIsTipAddedBefore, setTipSource, setPromoDetails } from 'src/slices/calendar';
import { Utils } from 'src/services/Utils';
import { TEConnect } from '@magensa/te-connect-react';
import { createTEConnect } from '@magensa/te-connect';
import CardComp from './CardComp';
import DatacapCardForm, { SavedCardButton } from './DatacapCardForm';
import { Spinner } from 'src/components/common';
import { setCurrentPerson, setCurrentSplit, setCurrentSplitId, setCurrentSplitIndex, setCurrentSplitTip, setCurrentTip, setCurrentSplitPaid, setSplitPayDetails, setSplitTipAmount, setTipBeforeGC } from 'src/slices/payment';
import { checkAmountPayable, checkUpfrontSplit, getUpdatedSplitDetails } from './PayUtils';
import { DatacapCardData } from 'src/types/datacap';
import { encryptCardDetails } from 'src/utils/cardEncryption';
import { shouldFetchSavedCard, parseSavedCardResponse, SavedCardInfo } from 'src/utils/savedCardUtils';
interface ProcessPaymentProps {
  handleShow: any;
  showZipCode: boolean;
  linkPay?: any;
  booking: any;
  amount: number;
  getServiceFee: () => any;
  handleAllowPayment: (value) => void;
  handleBlockSwitch: (value) => void;
  promoResponse: any;
  editBooking: boolean;
  giftCardResponse: any;
  giftCardRedeemed: boolean;
  isGiftCardApplied: boolean;
  navigateStepperTab?: (value) => void;
  showPopup?: any;
  setShowPopup?: any;
  isFullPay: boolean;
  payableAmount: number;
  setPayableAmount: any;
  paymentMethod: string;
  getReservationDetails: any;
  setConfirmPay: any;
  isTipAfterMa?: any;
  handleBookingDetails: any;
  paymentType: any;
  // Datacap props for external card form rendering
  onDatacapHandlerReady?: (handler: (cardData: DatacapCardData) => void, isLoading: boolean, savedCardHandler?: () => void, showSavedCard?: boolean, savedCardData?: SavedCardInfo | null) => void;
  renderCardFormExternally?: boolean;  // When true, card form is rendered in parent component
}

const mppgKeys = Object.freeze({
  1: "mppg-hw",
  2: "mppg1",
  3: "mppg2",
  4: "Token",
  5: "DataMasked",
  6: "CardType"
});

const ProcessPayment: FC<ProcessPaymentProps> = (props) => {

  var CryptoJS = require("crypto-js");
  const theme = useTheme();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { gcDetails, promoDetails, isTipAddedBefore, tipSource } = useSelector((state) => state.calendar);
  const { isSplit, currentPerson, isCurrentSplit, splitPayDetails, isCurrentTip, tipAmount, isCurrentSplitTip, splitTipAmount, currentSplitIndex } = useSelector((state) => state.payment);
  const { handleShow, booking, promoResponse, getServiceFee, getReservationDetails, editBooking, setConfirmPay, navigateStepperTab, setShowPopup, isFullPay, payableAmount, setPayableAmount, handleBlockSwitch, isTipAfterMa, handleBookingDetails, paymentType, onDatacapHandlerReady, renderCardFormExternally, showZipCode } = props;
  const [payment, setPayment] = useState<any>();
  const [payToken, setPayToken] = useState<string>('');
  const [teConnect, setTeConnect] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showError, setShowError] = useState(false);
  const [errorData, setErrorData] = useState({ title: '', body: '' });
  const [bData, setbData] = useState(booking);
  const [custName, setCustName] = useState<any>('');
  const [custId, setCustId] = useState('');
  const [payViaSavedCard, setPayViaSavedCard] = useState(false);
  const [useNewCard, setUseNewCard] = useState(false); // For Datacap: toggle between saved card and new card entry
  const [showSavedCard, setShowSavedCard] = useState(false); // Whether to show saved card option
  const [savedCardData, setSavedCardData] = useState<SavedCardInfo | null>(null); // Saved card details
  const [savedCardFetched, setSavedCardFetched] = useState(false); // Track if saved card API call is complete
  const [isDataUpdated, setIsDataUpdated] = useState<boolean>(false);
  const [teInstance, setTeInstance] = useState<any>();
  const [isFetchingDetails, setFetchingDetails] = useState<boolean>(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentData, setPaymentData] = useState<any>({});
  console.log('showZipCode processpayment',showZipCode);

  // Determine which payment gateway to use
  // HARDCODED to Datacap - change to PaymentGateway.MAGENSA to revert to Magensa
  // TODO: Move to environment variable when S3 bucket is configured
  const paymentGateway = PaymentGateway.DATACAP;
  const isDatacapGateway = paymentGateway === PaymentGateway.DATACAP;

  // Debug: Log gateway configuration (remove in production)
  console.log('[Payment Gateway] Using:', paymentGateway, '| isDatacap:', isDatacapGateway);

  /**
   * Build Datacap payment payload - simplified to only send dcapbody
   * The rest of the data manipulation happens in handleUpdateTransaction -> updateBookingPayment
   */
  interface DatacapPayloadOptions {
    amount: number;
    isRecurring: boolean;
    cardData?: {
      cardNumber: string;
      expirationMonth: string;
      expirationYear: string;
      cvv: string;
      zip?: string;
    };
  }

  const buildDatacapPayload = async (options: DatacapPayloadOptions) => {
    const { amount, isRecurring, cardData } = options;
    const isSandbox = true; // TODO: Use env variable in production

    // Format expiration year if card data provided
    let expYear = '';
    if (cardData?.expirationYear) {
      expYear = cardData.expirationYear.length === 2 
        ? `20${cardData.expirationYear}` 
        : cardData.expirationYear;
    }

    // Encrypt card data if provided (for new card payments)
    let encryptedCardData = '';
    if (cardData && !isRecurring) {
      encryptedCardData = await encryptCardDetails({
        cardNumber: cardData.cardNumber,
        expirationMonth: cardData.expirationMonth,
        expirationYear: expYear,
        cvv: cardData.cvv
      });
    }

    // Build payload with dcapbody and provider only
    // Card fields are always empty strings since encrypted cardData is sent
    const payload: any = {
      dcapbody: {
        isSandbox: isSandbox,
        businessId: booking?.businessId,
        outletId: booking?.outletId,
        bookingId: booking?.bookingId,
        amount: amount.toFixed(2),
        tagId: 'ce',
        cardNumber: '',
        expirationMonth: '',
        expirationYear: '',
        cvv: '',
        zip: cardData?.zip || '',
        isRecurring: isRecurring
      },
      provider: 'APP'
    };

    // Add encrypted cardData inside dcapbody for new card payments
    if (encryptedCardData) {
      payload.dcapbody.cardData = encryptedCardData;
    }

    return payload;
  };

  // Check for saved card availability when booking changes
  // Only fetch when editBooking is true OR paidAmount !== 0
  // This runs FIRST, then service fee API is called after completion
  useEffect(() => {
    const fetchSavedCard = async () => {
      if (!isDatacapGateway || !booking?.bookingId) {
        setShowSavedCard(false);
        setSavedCardData(null);
        setSavedCardFetched(true); // Mark as complete even if skipped
        return;
      }

      // Get paidAmount from booking payment details
      const paidAmount = booking?.paymentDetails?.depositAmounts?.paidAmount || 0;
      
      // Only fetch saved card when editBooking is true OR paidAmount !== 0
      if (!shouldFetchSavedCard(editBooking, paidAmount)) {
        console.log('[SavedCard] Conditions not met - showing card entry form directly');
        setShowSavedCard(false);
        setSavedCardData(null);
        setSavedCardFetched(true); // Mark as complete even if skipped
        return;
      }

      try {
        console.log('[SavedCard] Fetching saved card for booking:', booking.bookingId);
        const response = await Asf.user.getSavedCard(booking.bookingId);
        console.log('[SavedCard] API Response:', response);

        // Parse the API response
        const savedCard = parseSavedCardResponse(response);
        
        if (savedCard.hasSavedCard) {
          console.log('[SavedCard] Found saved card:', savedCard);
          setShowSavedCard(true);
          setSavedCardData(savedCard);
        } else {
          console.log('[SavedCard] No saved card found - showing card entry form');
          setShowSavedCard(false);
          setSavedCardData(null);
        }
      } catch (error) {
        console.error('[SavedCard] Error fetching saved card:', error);
        // On error, default to card entry form
        setShowSavedCard(false);
        setSavedCardData(null);
      } finally {
        // Always mark saved card fetch as complete
        setSavedCardFetched(true);
        console.log('[SavedCard] Fetch complete, now service fee can proceed');
      }
    };

    fetchSavedCard();
  }, [isDatacapGateway, booking, editBooking]);

  useEffect(() => {
      if (booking) {
        let string = `${booking.outletId},${booking.bookingId},${booking.waitId}`;
        string = `${string},${booking.itemId},${booking.date}`;
        var words = CryptoJS.enc.Utf8.parse(string);
        var custIdEncoded = CryptoJS.enc.Base64.stringify(words);
        setCustId(custIdEncoded);
      }
  }, [booking]);


  useEffect(() => {
    {/** set payable amount */ }
    if (booking && booking.paymentDetails) {
      let payDetails: any = booking.paymentDetails;
      let payable;
      setbData(payDetails);
      // to support additional-guest/addon update payable amount
      if (payDetails && (payDetails.isExtraGuest || payDetails.isAddonUpdate)) {
        if (isSplit && currentPerson && Object.keys(currentPerson).length) {
          payable = currentPerson.splitAmt
          // setPayableAmount(currentPerson.splitAmt);
          console.log('split payable edit', currentPerson.splitAmt);
        }
        // special case - pending booking edited from PWA
        else if (payDetails.depositDetails.upfrontDepositAmount !== 0 && payDetails.depositAmounts.paidAmount !== 0 && payDetails.depositAmounts.balance !== 0 && booking.source.includes('pwa')) {
          payable = isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance;
          console.log('pending booking edited from PWA', payable);
        } else {
          payable = payDetails.depositAmounts.paymentAmount;
          // setPayableAmount(payDetails.depositAmounts.paymentAmount);
          console.log('additional-guest/addon update payable amount', payDetails.depositAmounts.paymentAmount);
        }
      }
      //  to support gift card payable amount
      else if (gcDetails && gcDetails.isCurrentlyApplied) {
        payable = payDetails.depositAmounts.paymentAmount;
        // setPayableAmount(payDetails.depositAmounts.paymentAmount);
        console.log('gc payable', payDetails.depositAmounts.paymentAmount);
      }
      // to support promo code payable amount
      else if ((payDetails.depositAmounts.grandTotalWDiscount)) {
        if (isSplit && currentPerson && Object.keys(currentPerson).length) {
          payable = currentPerson.splitAmt;
          // setPayableAmount(currentPerson.splitAmt);
          console.log('promo split payable', currentPerson.splitAmt);
        } else if (payDetails.status && payDetails.depositAmounts.balance) {
          payable = isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance;     // iterated payment
          // setPayableAmount(payDetails.depositAmounts.balance);  // iterated payment
          console.log('promo payable 2nd', isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance);
        } else {
          payable = payDetails.depositAmounts.paymentAmount;
          // setPayableAmount(payDetails.depositAmounts.paymentAmount);  // 1st payment
          console.log('promo payable 1st', payDetails.depositAmounts.paymentAmount);
        }
      }
      // to support normal cases
      else {
        if (payDetails.status) {     // iterated payment
          if (isSplit && currentPerson && Object.keys(currentPerson).length) {
            payable = currentPerson.splitAmt;
            // setPayableAmount(currentPerson.splitAmt);
            console.log('split payable 1st', currentPerson.splitAmt);
          } else if (payDetails.depositDetails.upfrontDepositAmount === 0 && !payDetails.depositAmounts.paidAmount && isFullPay) {   // 0 upfront balance pay
            payable = isCurrentTip ? payDetails.depositAmounts.grandTotalWTip : payDetails.depositAmounts.grandTotalWAddon;
            // setPayableAmount(payDetails.depositAmounts.grandTotalWAddon)
            console.log('normal payable 2nd  0 upfront balance pay', isCurrentTip ? payDetails.depositAmounts.grandTotalWTip : payDetails.depositAmounts.grandTotalWAddon);
          } else {
            payable = isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance;
            // setPayableAmount(payDetails.depositAmounts.balance);
            console.log('normal payable 2nd', isCurrentTip ? payDetails.depositAmounts.balance + payDetails.depositAmounts.tip : payDetails.depositAmounts.balance);
          }
        } else {

          // to support split payment
          if (isSplit && currentPerson && Object.keys(currentPerson).length) {
            payable = currentPerson.splitAmt;
            // setPayableAmount(currentPerson.splitAmt);
            console.log('split payable 1st', currentPerson.splitAmt);
          } else {
            payable = payDetails.depositAmounts.paymentAmount;
            // setPayableAmount(payDetails.depositAmounts.paymentAmount);  // 1st payment
            console.log('normal payable 1st', payDetails.depositAmounts.paymentAmount);
          }
        }
      }
      // if (isCurrentTip) {
      //   payable = payable + payDetails.depositAmounts.tip;
      // }
      // get customer details
      setPayableAmount(payable);
      setCustName(booking.customerDetails.name);
    }

  }, [tipAmount]);

  // useEffect(() => {
  //   demoInit();
  // }, [payToken, theme]);
  // useEffect(() => {
  //   if (payToken) {
  //     initTerminal();
  //   }
  // }, [payToken]);

  // Call service fee API only AFTER saved card API completes
  useEffect(() => {
    if (!savedCardFetched) {
      console.log('[ServiceFee] Waiting for saved card fetch to complete...');
      return;
    }
    
    console.log('[ServiceFee] Saved card fetch complete, now calling service fee API');
    // if (editBooking && !giftCardRedeemed) {
    // getServiceFee();
    // }
    setPaymentAmount(booking.paymentDetails.depositAmounts.paymentAmount);
    console.log('setting payable:', booking.paymentDetails.depositAmounts.paymentAmount);
    handleServiceFee();
  }, [savedCardFetched]);


  /**
 * Handles the split payment process.
 */
  const handleSplitUpdate = async () => {
    try {

      // Validate required data
      if (!splitPayDetails || !booking) {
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
        outletId: booking.outletId,
        bookingId: booking.bookingId,
        itemId: booking.itemId,
        amount: Utils.getSplitTotal(splitPayDetails, currentSplitIndex),
        splitPayments: currentSplit,
        region: booking.region,
        bknTimestamp: booking.bknTimestamp ? booking.bknTimestamp : booking.start,
        date: booking.date,
        start: booking.start
      };

      if (paymentRequest.splitPayments[currentSplitIndex].linkSent || paymentRequest.splitTip) {
        //If payment link is sent with tip then admin user change method so removing link info from split data 
        delete paymentRequest.splitPayments[currentSplitIndex].linkSent;
        //If payment method is other than link pay then remove splitTip so that it won't update booking
        delete paymentRequest.splitTip;
        // paymentRequest = { ...paymentRequest, splitTip: -paymentRequest.splitPayments[currentSplitIndex].tip };
      }
      // else if (paymentRequest.splitTip) {
      //   //If payment method is other than link pay then remove splitTip so that it won't update booking
      //   delete paymentRequest.splitTip;
      // }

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
      paymentRequest.upFrontSplit = booking.paymentDetails.depositDetails.upfrontDepositStatus && (!booking.paymentDetails.status || (booking.paymentDetails.status && booking.paymentDetails.depositDetails.upfrontDepositStatus && booking.paymentDetails.depositAmounts.upfrontDepositAmount === 0 && booking.paymentDetails.depositAmounts.paidAmount === 0)) ? true : false;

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
        updateSplitDetails(tempSplit);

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

  const handleServiceFee = async () => {
    if (editBooking && !booking.paymentDetails.status) {
      setIsDataUpdated(true);
    } else if (editBooking && gcDetails && !gcDetails.isCurrentlyApplied) {
      const response = await getServiceFee();
      if (response && response.status && response.status === 200) {
        setIsDataUpdated(true);
        setPaymentAmount(response.serviceFeeDetails[0].depositAmounts.paymentAmount);
      }
    } else {
      setIsDataUpdated(true);
    }
  };

  // const initTerminal = async () => {
  //   var words1 = CryptoJS.enc.Base64.parse(payToken);
  //   var textString = CryptoJS.enc.Utf8.stringify(words1);
  //   const paymentInfo: any = JSON.parse(textString);
  //   setPaymentData(paymentInfo);
  //   // const { createTEConnect } = await import('@magensa/te-connect');
  //   let teConnectInstance = createTEConnect(`${paymentInfo.base64 ? paymentInfo.base64 : 'SUYxNDI1NjQxNy9NQUczMTg2NTIxNjM6UDJ1V1lEVCU='}`, {
  //     hideZip: paymentInfo.showZipCode ? false : true
  //   });

  //   // const { useTecPaymentsRequest, useTeConnect } = await import('@magensa/te-connect-react');
  //   setTeInstance({ teConnectInstance });
  // }

  {/**This method is to render magenza input form */ }
  // const demoInit = () => {
  //   console.log('demoInit()');
  //   if (!payToken) {
  //     console.log('payToken', payToken);
  //     return;
  //   }
  //   var words1 = CryptoJS.enc.Base64.parse(payToken);
  //   var textString = CryptoJS.enc.Utf8.stringify(words1);
  //   const paymentInfo: any = JSON.parse(textString);
  //   const teInstance = window["te-connect"].createTEConnect(
  //     `${paymentInfo.custCode && paymentInfo.custCode !== "SG37734454" ? "SUYxNDI1NjQxNy9NQUczMTg2NTIxNjM6UDJ1V1lEVCU=" : "RVg4Njc1NDk0NS9NQUc2MzU3NDE3MjY6UjJyIW5AUyNwTWZVQjY="}`,
  //     {
  //       tecPaymentRequest: { appleMerchantId: paymentInfo.appleMerchantId },
  //       hideZip: showZipCode ? false : true,
  //       // billingZip: false
  //     }
  //   );
  //   const teConnect1 = new window["te-connect-js"].TeConnectJs(teInstance);

  //   var exampleStyles = {
  //     base: {
  //       wrapper: {
  //         margin: '20px',
  //         padding: 0
  //       },
  //       variants: {
  //         inputType: 'outlined',
  //         inputMargin: 'dense'
  //       },
  //       backgroundColor: theme.palette.background.paper
  //     },
  //     boxes: {
  //       labelColor: theme.palette.text.secondary,
  //       textColor: theme.palette.text.primary,
  //       borderRadius: 10,
  //       borderColor: theme.palette.text.primary,
  //       errorColor: theme.palette.error.main,
  //       inputColor: theme.palette.background.paper
  //     }
  //   };

  //   let element = document.getElementById("example-div");
  //   while (element && element.firstChild) {
  //     element.removeChild(element.firstChild);
  //   }
  //   console.log('mountCardEntry()');
  //   teConnect1.mountCardEntry("example-div", exampleStyles);
  //   setTeConnect(teConnect1);
  //   let el = document.getElementById("pay-button");
  //   if (el) {
  //     el.addEventListener("click", createPaymentClick);
  //   }
  // };

  {/**This method is to initiate card payment process */ }
  const createPaymentClick = async () => {
    setIsLoading(true);
    console.log('teConnect', teConnect);
    //
    if (booking.userId) {
      let response: any;
      response = await Asf.user.getBookingDetail(
        booking.userId,
        booking.bookingId,
        booking.itemId
      );
      console.log('response', response);
      let bookingData = Utils.copy(Array.isArray(response.booking) ? response.booking[0] : response.booking);
      let paymentDetails = bookingData.paymentDetails;
      // support for split-tip
      // update keys if split-tip applied currently (fetching booking details removes current tip details stored in bookingDetail Redux)
      if (isCurrentSplitTip) {
        let depAmounts = bookingData.paymentDetails.depositAmounts;
        bookingData.paymentDetails.isTipIncluded = true;
        bookingData.paymentDetails.depositAmounts.tip = splitTipAmount;
        bookingData.paymentDetails.depositAmounts.tipTotal = depAmounts.tipTotal ? depAmounts.tipTotal + (splitPayDetails.totalSplitTip - splitPayDetails.totalPaidSplitTip) : splitTipAmount;
        bookingData.paymentDetails.depositAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (depAmounts.grandTotalWDiscount + depAmounts.tipTotal) : (depAmounts.grandTotalWAddonWTip + splitTipAmount);
        bookingData.paymentDetails.depositAmounts.grandTotalWAddonWTip = depAmounts.grandTotalWAddonWTip + splitTipAmount;
        handleBookingDetails(bookingData, false);
        // case: no tip
      } else if (isCurrentSplit && !isCurrentSplitTip && (splitTipAmount === 0 || splitTipAmount === null || splitTipAmount === undefined)) {
        bookingData.paymentDetails.depositAmounts.tip = 0;
      }
      // support for split-tip
      if (paymentDetails.depositAmounts.paidAmount === paymentDetails.depositAmounts.grandTotalWAddonWTip) {  // replaced key grandTotalWAddon, showing error popup when tip is added
        setShowPopup({
          type: 'error',
          message: 'Booking already done',
          isOpen: true,
        });
        setTimeout(() => {
          setShowPopup({
            type: '',
            message: '',
            isOpen: false,
          })
        }, 3000);
        setIsLoading(true);
        return false;
      }
    }

    // if (!teConnect) {
    //   demoInit();
    //   return;
    // }

    if (payViaSavedCard) {
      const resp = {
        token: bData.transactionDetails && bData.transactionDetails.token,
        magTranID: bData.transactionDetails && bData.transactionDetails.customerTransId,
        cardMetaData: bData.transactionDetails && bData.transactionDetails.cardDetails
      }
      handleProcessToken(resp);
      return false;
    } else {
      return true;
      // return teConnect
      //   .createPayment()
      //   .then((resp: any) => {
      //     console.log('create payment', resp);

      //     if (resp.error) {
      //       setIsLoading(false);
      //       setErrorData({
      //         title: 'Payment error',
      //         body: resp.error
      //       })
      //       setShowError(true);
      //       console.log('error create');
      //     } else {
      //       handleProcessToken(resp);
      //       console.log('success create');
      //     }
      //   })
      //   .catch((err: any) => {
      //     console.error("[Catch]:", err);
      //     setIsLoading(false);
      //     setErrorData({
      //       title: 'Payment error',
      //       body: 'Something went wrong, Please try again!'
      //     })
      //     setShowError(true);
      //   });
    }

  };

  const checkIsTipAfter = () => {
    if (isCurrentTip && (booking.status === bookingStatusList.success || booking.status === bookingStatusList.done) && booking.paymentDetails.depositAmounts.paymentAmount === booking.paymentDetails.depositAmounts.tip) {
      return false;
    }
    return true;
  }

  // Helper function to detect card brand from number
  const getCardBrand = (cardNumber: string): string => {
    const cleanedNumber = cardNumber.replace(/\s/g, '');
    if (cleanedNumber.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(cleanedNumber)) return 'MASTERCARD';
    if (/^3[47]/.test(cleanedNumber)) return 'AMEX';
    if (/^6(?:011|5)/.test(cleanedNumber)) return 'DISCOVER';
    return 'UNKNOWN';
  };

  /**
   * Datacap Payment Handler
   * Processes payment through Datacap gateway via backend API
   * @param cardData - Card details from the form
   * @param amountOverride - Amount passed directly to avoid stale closure issues
   */
  const handleDatacapPayment = useCallback(async (cardData: DatacapCardData, amountOverride?: number) => {
    // Use override amount if provided (avoids stale closure), otherwise fall back to prop
    const actualPayableAmount = amountOverride !== undefined && amountOverride > 0 ? amountOverride : payableAmount;

    console.log('[Datacap] Payment initiated - amount override:', amountOverride, 'prop:', payableAmount, 'using:', actualPayableAmount);

    setIsLoading(true);

    try {
      // Validate booking before processing
      let bookingData = Utils.copy(booking);
      let paymentDetailsCheck = bookingData.paymentDetails;

      // Check if booking is already paid
      if (paymentDetailsCheck.depositAmounts.paidAmount === paymentDetailsCheck.depositAmounts.grandTotalWAddonWTip) {
        setShowPopup({
          type: 'error',
          message: 'Booking already done',
          isOpen: true,
        });
        setTimeout(() => {
          setShowPopup({ type: '', message: '', isOpen: false });
        }, 3000);
        setIsLoading(false);
        return;
      }

      // Validate payable amount
      if (checkAmountPayable(isTipAddedBefore, tipSource, isCurrentSplit, isCurrentTip, actualPayableAmount, paymentAmount, tipAmount, editBooking, currentPerson)) {
        enqueueSnackbar("Payment processing can not be initiated. Please Refresh and try again.", {
          anchorOrigin: { horizontal: 'right', vertical: 'top' },
          variant: 'error'
        });
        setIsLoading(false);
        return;
      }

      // =============================================================================
      // DATACAP: Build payload using unified builder
      // Backend endpoint: /customers/booking/datacap/payment
      // =============================================================================

      // Format expiration year (ensure 4 digits)
      const expYear = cardData.expirationYear.length === 2
        ? `20${cardData.expirationYear}`
        : cardData.expirationYear;

      // Card metadata for display and response handling
      const cardMetaData = {
        brand: getCardBrand(cardData.cardNumber),
        last4: cardData.cardNumber.slice(-4),
        expiration: 'XXXX'
      };

      // Build simplified payload with only dcapbody (isRecurring: false for new card)
      const datacapPayload = await buildDatacapPayload({
        amount: actualPayableAmount,
        isRecurring: false,
        cardData: {
          cardNumber: cardData.cardNumber,
          expirationMonth: cardData.expirationMonth,
          expirationYear: expYear,
          cvv: cardData.cvv,
          zip: cardData?.zip || ''
        }
      });

      // Call backend API for Datacap payment processing
      const response = await Asf.user.processPayment(datacapPayload);
      console.log('[Datacap Payment] Response:', response);

      if (response && response.status === 200 && response.response?.paymentStatus) {
        // Payment successful - update booking with transaction details
        const datacapResp = {
          token: response.response?.transactionId || '',
          magTranID: response.response?.customerTransId || '',
          cardMetaData: {
            maskedPAN: `${cardMetaData.brand.substring(0, 4)}****${cardMetaData.last4}`,
            cardType: cardMetaData.brand,
            expirationDate: `${cardData.expirationMonth}${expYear.slice(-2)}`
          }
        };

        // Use existing transaction update flow with datacap identifier
        handleUpdateTransaction("datacap", response, datacapResp, datacapPayload);

      } else {
        // Payment failed or declined
        setIsLoading(false);
        const errorMessage = response?.message || response?.response?.message || 'Payment was declined';
        enqueueSnackbar(errorMessage, {
          anchorOrigin: { horizontal: 'right', vertical: 'top' },
          variant: 'error'
        });
      }

    } catch (error: any) {
      console.error('[Datacap Payment] Error:', error);
      setIsLoading(false);
      const errorMessage = error?.message || error?.response?.message || 'Payment processing failed';
      enqueueSnackbar(errorMessage, {
        anchorOrigin: { horizontal: 'right', vertical: 'top' },
        variant: 'error'
      });
      setErrorData({
        title: 'Payment error',
        body: errorMessage
      });
      setShowError(true);
    }
  }, [
    booking,
    bData,
    custId,
    payToken,
    payableAmount,
    paymentAmount,
    gcDetails,
    isCurrentSplit,
    isCurrentSplitTip,
    isSplit,
    currentPerson,
    isTipAddedBefore,
    tipSource,
    isCurrentTip,
    tipAmount,
    editBooking,
    setShowPopup,
    enqueueSnackbar
  ]);

  /**
   * Handle payment with saved card (Datacap)
   * Uses isRecurring flag - backend looks up saved card by bookingId
   */
  const handlePayWithSavedCard = useCallback(async () => {
    // Check if saved card is available from API response
    if (!savedCardData?.hasSavedCard) {
      enqueueSnackbar("No saved card found. Please enter card details.", {
        anchorOrigin: { horizontal: 'right', vertical: 'top' },
        variant: 'error'
      });
      setUseNewCard(true);
      return;
    }

    setIsLoading(true);
    
    try {
      // Get card metadata from savedCardData (from API) for response handling
      const cardMetaData = {
        brand: savedCardData?.cardType || 'CARD',
        last4: savedCardData?.last4 || '****',
        expiration: savedCardData?.expirationDate || 'XXXX'
      };

      // Build simplified payload with only dcapbody (isRecurring: true for saved card)
      const savedCardPayload = await buildDatacapPayload({
        amount: payableAmount,
        isRecurring: true
        // No cardData needed for saved card - backend uses isRecurring flag
      });

      // Call backend API
      const response = await Asf.user.processPayment(savedCardPayload);
      console.log('[Datacap Saved Card] Response:', response);

      if (response && response.status === 200 && response.response?.paymentStatus) {
        // Payment successful
        const datacapResp = {
          token: response.response?.transactionId || '',
          magTranID: response.response?.customerTransId || '',
          cardMetaData: {
            maskedPAN: savedCardData?.maskedPAN || `${cardMetaData.brand}****${cardMetaData.last4}`,
            cardType: cardMetaData.brand,
            expirationDate: savedCardData?.expirationDate || ''
          }
        };

        handleUpdateTransaction("datacap", response, datacapResp, savedCardPayload);
      } else {
        setIsLoading(false);
        const errorMessage = response?.message || response?.response?.message || 'Payment was declined';
        enqueueSnackbar(errorMessage, {
          anchorOrigin: { horizontal: 'right', vertical: 'top' },
          variant: 'error'
        });
      }
    } catch (error: any) {
      console.error('[Datacap Saved Card] Error:', error);
      setIsLoading(false);
      enqueueSnackbar(error?.message || 'Payment processing failed', {
        anchorOrigin: { horizontal: 'right', vertical: 'top' },
        variant: 'error'
      });
    }
  }, [bData, booking, custId, payToken, payableAmount, gcDetails, isCurrentSplit, isCurrentSplitTip, currentPerson, isSplit, enqueueSnackbar, savedCardData]);

  // Expose Datacap handler to parent when rendering card form externally
  // Always update when payableAmount or handler changes to ensure latest values are captured
  useEffect(() => {
    if (isDatacapGateway && onDatacapHandlerReady) {
      onDatacapHandlerReady(handleDatacapPayment, isLoading, handlePayWithSavedCard, showSavedCard, savedCardData);
    }
  }, [isDatacapGateway, onDatacapHandlerReady, handleDatacapPayment, isLoading, payableAmount, handlePayWithSavedCard, showSavedCard, savedCardData]);

  {/**This method is to process token (Magensa) */ }
  const handleProcessToken = async (resp: any) => {
    try {
      if (!payment.custCode) {
        setIsLoading(false);
        handleShow(false);
        enqueueSnackbar("There is some error in receiver's bank or outlet is not taking online payment.", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error'
        });
      } else {
        if (checkAmountPayable(isTipAddedBefore, tipSource, isCurrentSplit, isCurrentTip, payableAmount, paymentAmount, tipAmount, editBooking, currentPerson)) {
          enqueueSnackbar("Payment proccessing can not be initiated. Please Refresh and try again.", {
            anchorOrigin: {
              horizontal: 'right',
              vertical: 'top'
            },
            variant: 'error'
          });
          setIsLoading(false);
          return;
        }
        var words1 = CryptoJS.enc.Base64.parse(payToken);
        var textString = CryptoJS.enc.Utf8.stringify(words1);
        const paymentInfo: any = JSON.parse(textString);
        const amount = payableAmount * 100;
        const req = {
          "details": [{
            "AdditionalRequestData": [{
              "key": "custId",
              "value": `${custId ? custId : ''}`
            }, {
              "key": "appType",
              "value": `${bData && bData.source}`
            }],
            "Authentication": {
              "CustomerCode": `${paymentInfo.custCode ? paymentInfo.custCode : "SG37734454"}`,
              "Password": `${paymentInfo.password ? paymentInfo.password : "B4s@Kt!Sb#WVd5"}`,
              "Username": `${paymentInfo.username ? paymentInfo.username : "MAG336845187"}`
            },
            "CustomerTransactionID": resp.magTranID,
            "Token": resp.token,
            "TransactionInput": {
              "Amount": amount.toFixed(0),
              "ProcessorName": `${paymentInfo.custCode && paymentInfo.custCode !== "SG37734454" ? "Rapid Connect v3 - Production" : "Rapid Connect v3 - Pilot"}`,
              // "ProcessorName": "Rapid Connect v3 - Production",
              "TransactionInputDetails": [{
                "key": "customerName",
                "value": `${custName ? custName : ''}`
              }],
              "TransactionType": 1
            }
          }],
          "tipPayment": false,
        }
        if (!checkIsTipAfter()) {
          req.tipPayment = true;
        }
        const response = await Asf.user.processPayment(req);
        console.log('response', response);

        if (response && response.status === 200) {
          if (!response.response.paymentStatus) {
            setIsLoading(false);
            enqueueSnackbar(response && response.response && response.response.message, {
              anchorOrigin: {
                horizontal: 'right',
                vertical: 'top'
              },
              variant: 'error'
            });
          } else if (response.response.paymentStatus) {
            if (booking) {
              handleUpdateTransaction("mppg1", response, resp, req)
            }
          } else {
            handleUpdateTransaction("mppg2", response, resp, req);
          }
        } else {
          setIsLoading(false);
          if (response.status === 400) {
            let errMsg = response.response && response.response[0] && response.response[0].MPPGv4WSFault && response.response[0].MPPGv4WSFault.FaultReason && response.response[0].MPPGv4WSFault.FaultCode === "701" ? response.response[0].MPPGv4WSFault.FaultReason : response && response.response && response.response.message;
            enqueueSnackbar(errMsg, {
              anchorOrigin: {
                horizontal: 'right',
                vertical: 'top'
              },
              variant: 'error'
            });
          }
        }
      }

    } catch (e) {
      console.log(e);
      setIsLoading(false);
      setErrorData({
        title: 'Payment error',
        body: e.message
      })
      setShowError(true);
    }
  };

  {/** This method is to update transaction details */ }
  const handleUpdateTransaction = async (type: string, data: any, resp?: any, req?: any) => {
    // const tempBooking = JSON.parse(JSON.stringify(booking));
    let bookingData1;
    if (isCurrentSplit) {
      let response = await Asf.user.getBookingDetail(
        booking.userId,
        booking.bookingId,
        booking.itemId
      );
      console.log('response', response);
      bookingData1 = Array.isArray(response.booking) ? response.booking[0] : response.booking;
    }
    const tempBooking = JSON.parse(JSON.stringify(bookingData1 && Object.keys(bookingData1).length ? bookingData1 : booking));
    if (promoResponse.depositAmounts && tempBooking.paymentDetails.depositAmounts.tip && !tempBooking.paymentDetails.depositAmounts.maTotal) {
      promoResponse.depositAmounts.tipTotal = tempBooking.paymentDetails.depositAmounts.tipTotal;
      promoResponse.depositAmounts.grandTotalWTip = tempBooking.paymentDetails.depositAmounts.grandTotalWTip;
      promoResponse.depositAmounts.tip = tempBooking.paymentDetails.depositAmounts.tip;
      promoResponse.depositAmounts.paymentAmount = tempBooking.paymentDetails.depositAmounts.paymentAmount;
    }

    // support for split-tip
    // update keys if split-tip applied currently (fetching booking details removes current tip details stored in bookingDetail Redux)
    if (isCurrentSplitTip) {
      // start (check) If payment link is sent with tip then admin user change method then not adding tip amount on payment details because it's already updated by sent link
      let removeLinkTip = false;
      const clonedSplitPayment = JSON.parse(JSON.stringify(splitPayDetails));
      const currentSplit = clonedSplitPayment.splitPayments[currentSplitIndex].payments;
      let currentIndex = -1;
      if (currentPerson && currentSplitIndex !== -1) {
        currentIndex = currentSplit.findIndex((cust: any) => cust.transId === currentPerson.transId);
      }
      if (currentSplit[currentIndex].linkSent) {
        removeLinkTip = true;
      }
      // end (check)
      let depAmounts = tempBooking.paymentDetails.depositAmounts;
      let copyDepAmounts = promoResponse && promoResponse.depositAmounts ? promoResponse.depositAmounts : tempBooking.paymentDetails.depositAmounts;
      copyDepAmounts.tip = splitTipAmount;
      if (removeLinkTip) { //check comment of line 598
        if (!splitTipAmount && clonedSplitPayment.splitTip < 0) {
          copyDepAmounts.tipTotal = depAmounts.tipTotal ? depAmounts.tipTotal + clonedSplitPayment.splitTip : 0;
          copyDepAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (depAmounts.grandTotalWDiscount + depAmounts.tipTotal) : (depAmounts.grandTotalWAddonWTip + clonedSplitPayment.splitTip);
          copyDepAmounts.grandTotalWAddonWTip = depAmounts.grandTotalWAddonWTip + clonedSplitPayment.splitTip;
        } else if (splitTipAmount > clonedSplitPayment.splitTip) {
          copyDepAmounts.tipTotal = depAmounts.tipTotal ? depAmounts.tipTotal + clonedSplitPayment.splitTip : clonedSplitPayment.splitTip;
          copyDepAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (depAmounts.grandTotalWDiscount + depAmounts.tipTotal) : (depAmounts.grandTotalWAddonWTip + clonedSplitPayment.splitTip);
          copyDepAmounts.grandTotalWAddonWTip = depAmounts.grandTotalWAddonWTip + clonedSplitPayment.splitTip;
        } else {
          copyDepAmounts.tipTotal = depAmounts.tipTotal ? depAmounts.tipTotal : 0;
          copyDepAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (depAmounts.grandTotalWDiscount + depAmounts.tipTotal) : (depAmounts.grandTotalWAddonWTip);
          copyDepAmounts.grandTotalWAddonWTip = depAmounts.grandTotalWAddonWTip;
        }
      } else {
        copyDepAmounts.tipTotal = depAmounts.tipTotal ? depAmounts.tipTotal + (splitPayDetails.totalSplitTip - splitPayDetails.totalPaidSplitTip) : (splitPayDetails.totalSplitTip - splitPayDetails.totalPaidSplitTip);
        copyDepAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (depAmounts.grandTotalWDiscount + depAmounts.tipTotal) : (depAmounts.grandTotalWAddonWTip + splitTipAmount);
        copyDepAmounts.grandTotalWAddonWTip = depAmounts.grandTotalWAddonWTip + splitTipAmount;
      }
      if (promoResponse && promoResponse.depositAmounts) {
        promoResponse.isTipIncluded = true;
      } else { tempBooking.paymentDetails.isTipIncluded = true; }
      // case: no tip 
    } else if (isCurrentSplit && !isCurrentSplitTip && (splitTipAmount === 0 || splitTipAmount === null || splitTipAmount === undefined)) {
      let copyDepAmounts = promoResponse && promoResponse.depositAmounts ? promoResponse.depositAmounts : tempBooking.paymentDetails.depositAmounts;
      copyDepAmounts.tip = 0;
    }
    // support for split-tip

    //fix 1880 start
    if (promoResponse.depositAmounts && payableAmount == promoResponse.depositAmounts.paymentAmount) {
      tempBooking.paymentDetails.depositAmounts = JSON.parse(JSON.stringify(promoResponse.depositAmounts));
    } else if (payableAmount == tempBooking.paymentDetails.depositAmounts.paymentAmount) {
      tempBooking.paymentDetails.depositAmounts = tempBooking.paymentDetails.depositAmounts;
    } else {
      tempBooking.paymentDetails.depositAmounts = promoResponse.depositAmounts ? JSON.parse(JSON.stringify(promoResponse.depositAmounts)) : tempBooking.paymentDetails.depositAmounts; //before fix 1880
    }
    //fix 1880 end

    // handle paidamount, pool amount and refundable amount (refactor changes)
    // set paid and pool amount if splitting for person (overwriting earlier set amounts)
    if (isCurrentSplit) {
      tempBooking.paymentDetails.depositAmounts.paidAmount = parseFloat((bookingData1.paymentDetails.depositAmounts.paidAmount + currentPerson.splitAmt).toFixed(2));
      tempBooking.paymentDetails.depositAmounts.poolAmount = parseFloat((tempBooking.paymentDetails.depositAmounts.poolAmount + currentPerson.splitAmt).toFixed(2));
      tempBooking.paymentDetails.depositAmounts.paymentAmount = parseFloat((currentPerson.splitAmt).toFixed(2));
    } else {
      let prevPoolAmount = tempBooking.paymentDetails.depositAmounts.poolAmount ? tempBooking.paymentDetails.depositAmounts.poolAmount : 0;
      tempBooking.paymentDetails.depositAmounts.poolAmount = Utils.getRoundedPrice(prevPoolAmount + parseFloat(payableAmount.toFixed(2)), 2);
      let refundValue = Utils.getRefundAmount2(tempBooking.paymentDetails.depositAmounts, tempBooking.paymentDetails.depositDetails);
      tempBooking.paymentDetails.depositAmounts.refundableAmount = Utils.getRoundedPrice(refundValue.refundableAmount, 2);
      if (!tempBooking.paymentDetails.depositAmounts.refundableAmount) tempBooking.paymentDetails.depositAmounts.refundableAmount = 0;
    }
    //
    if (type === mppgKeys[1]) {
      // seperated from this compoent

      // tempBooking.paymentDetails.transactionDetails = {};
      // tempBooking.paymentDetails.transactionDetails.customerTransId = data && data.MagTranID ? data.MagTranID : "";
      // tempBooking.paymentDetails.transactionDetails.transactionId = data && data.TransactionOutput && data.TransactionOutput.TransactionID ? data.TransactionOutput.TransactionID : "";
      // if (tempBooking.paymentDetails.status && !isCurrentSplit) {
      //   tempBooking.paymentDetails.depositAmounts.balance = 0;
      // }
      // tempBooking.paymentDetails.status = data && data.TransactionOutput && data.TransactionOutput.IsTransactionApproved ? data.TransactionOutput.IsTransactionApproved : "";
      // tempBooking.paymentDetails.transactionDetails.token = getEMVToken(data);
      // tempBooking.paymentDetails.transactionDetails.authentication = req.request[0].Authentication;
      // tempBooking.paymentDetails.transactionDetails.cardDetails = getEMVDetails(data);
      // tempBooking.paymentDetails.depositAmounts.paidAmount = isCurrentSplit ? tempBooking.paymentDetails.depositAmounts.paidAmount : tempBooking.paymentDetails.depositAmounts.paidAmount + tempBooking.paymentDetails.depositAmounts.paymentAmount;
      // tempBooking.paymentDetails.paymentMethod = "emv";
      // tempBooking.paymentDetails.transactionDetails.custId = custId ? custId : "";
      // tempBooking.paymentDetails.transactionDetails.arqcData = resp;
      // // support to mutiple item in cart
      // tempBooking.paymentDetails.itemId = tempBooking.itemId;
      alert(`hardware transaction created!`);
    } else if (type === mppgKeys[2]) {
      tempBooking.paymentDetails.transactionDetails = {};
      tempBooking.paymentDetails.transactionDetails.customerTransId = data.response.customerTransId;
      tempBooking.paymentDetails.transactionDetails.transactionId = data.response.transactionId;
      tempBooking.paymentDetails.transactionDetails.magTransID = data.response.magTransID;
      if (tempBooking.paymentDetails.status && !isCurrentSplit) {
        tempBooking.paymentDetails.depositAmounts.balance = 0;
      }
      tempBooking.paymentDetails.status = data.response.paymentStatus;
      tempBooking.paymentDetails.transactionDetails.token = resp.token;
      tempBooking.paymentDetails.transactionDetails.authentication = req.details[0].Authentication;
      tempBooking.paymentDetails.transactionDetails.cardDetails = resp.cardMetaData;
      tempBooking.paymentDetails.depositAmounts.paidAmount = isCurrentSplit ? tempBooking.paymentDetails.depositAmounts.paidAmount : tempBooking.paymentDetails.depositAmounts.paidAmount + tempBooking.paymentDetails.depositAmounts.paymentAmount;
      tempBooking.paymentDetails.paymentMethod = "mppg";
      tempBooking.paymentDetails.paymentType = paymentType;
      tempBooking.paymentDetails.isAddonUpdate = false;
      tempBooking.paymentDetails.transactionDetails.custId = custId;
      // support to mutiple item in cart
      tempBooking.paymentDetails.itemId = tempBooking.itemId;
    } else if (type === "datacap") {
      tempBooking.paymentDetails.itemId = tempBooking.itemId;
      // Datacap payment transaction details
      tempBooking.paymentDetails.transactionDetails = {};
      tempBooking.paymentDetails.transactionDetails.customerTransId = data.response?.customerTransId || '';
      tempBooking.paymentDetails.transactionDetails.transactionId = data.response?.transactionId || data.response?.datacapTransId || '';
      tempBooking.paymentDetails.transactionDetails.datacapTransId = data.response?.datacapTransId || '';
      tempBooking.paymentDetails.transactionDetails.authCode = data.response?.authCode || '';
      tempBooking.paymentDetails.transactionDetails.refNo = data.response?.refNo || '';
      if (tempBooking.paymentDetails.status && !isCurrentSplit) {
        tempBooking.paymentDetails.depositAmounts.balance = 0;
      }
      tempBooking.paymentDetails.status = data.response?.paymentStatus || false;
      tempBooking.paymentDetails.transactionDetails.token = resp.token;
      tempBooking.paymentDetails.transactionDetails.cardDetails = resp.cardMetaData;
      tempBooking.paymentDetails.depositAmounts.paidAmount = isCurrentSplit ? tempBooking.paymentDetails.depositAmounts.paidAmount : tempBooking.paymentDetails.depositAmounts.paidAmount + parseFloat(payableAmount.toFixed(2));
      tempBooking.paymentDetails.paymentMethod = "datacap";
      tempBooking.paymentDetails.paymentType = paymentType;
      tempBooking.paymentDetails.isAddonUpdate = false;
      tempBooking.paymentDetails.transactionDetails.custId = custId;
      tempBooking.paymentDetails.transactionDetails.paymentGateway = 'datacap';
      // support to multiple item in cart
      tempBooking.paymentDetails.itemId = tempBooking.itemId;
      // update payable amount in booking details
      tempBooking.paymentDetails.depositAmounts.paymentAmount = parseFloat(payableAmount.toFixed(2));
    } else if (type === mppgKeys[3]) {
      bData.transactionDetails.customerTransId = bData.customerTransId ? `${bData.customerTransId}, ${data.response.customerTransId}` : data.response.customerTransId;
      bData.transactionDetails.transactionId = bData.transactionId ? `${bData.transactionId}, ${data.response.transactionId}` : data.response.transactionId;
      bData.transactionDetails.magTransID = bData.magTransID ? `${bData.magTransID}, ${data.response.magTransID}` : data.response.magTransID;

      bData.transactionDetails.custId = custId;
      bData.transactionDetails.token = resp.token;
      bData.transactionDetails.authentication = req.details[0].Authentication;
      bData.transactionDetails.cardDetails = resp.cardMetaData;
      if (bData.status && !isCurrentSplit) {
        bData.depositAmounts.balance = 0;
      }
      bData.depositAmounts.paidAmount = isCurrentSplit ? bData.depositAmounts.paidAmount : bData.depositAmounts.paidAmount + bData.depositAmounts.paymentAmount;
      bData.isExtraGuest = false;
      bData.isAddonUpdate = false;
      bData.status = data.response.paymentStatus;
      bData.paymentDetails.paymentType = paymentType;
    }

    // dispatch booking detail if split payment is true
    if (isCurrentSplit) {
      handleBookingDetails(tempBooking, false);
    }

    // Pass the API response to updateBookingPayment for success/error handling
    updateBookingPayment(tempBooking.paymentDetails, data);
  };

  {/**This method is to update booking's payment details */ }
  const updateBookingPayment = async (payment: any, datacapResponse?: any) => {
    try {
      const paymentResp = JSON.parse(JSON.stringify(payment));

      // If Split-Tip, call update API to update tip in transactions
      if (isCurrentSplitTip) {
        await handleSplitUpdate();
      }

      // update gc values according to gc applied in current transaction
      paymentResp.isGiftCardApplied = gcDetails.isCurrentlyApplied;
      paymentResp.depositAmounts.isGiftCardApplied = gcDetails.isCurrentlyApplied;
      
      // Call updatePayment API to persist the payment details
      const response = await Asf.user.updatePayment({
        paymentDetails: [paymentResp],
        isWaitList: booking.isWaitList ? booking.isWaitList : false,
        upFrontSplit: isCurrentSplit ? (splitPayDetails.upFrontSplit !== undefined ? splitPayDetails.upFrontSplit : currentPerson.upFrontSplit) : undefined,
        splitPayment: isSplit,
        transId: currentPerson ? currentPerson.transId : '',
        tipPayment: !checkIsTipAfter() ? true : false
      });
      console.log('[updateBookingPayment] Response:', response);
      
      setIsLoading(false);
      dispatch(setPromoDetails({
        isPromoApplied: false,
        promoCode: "",
        discountApplied: 0,
        isCurrentlyApplied: false
      }));
      dispatch(setCurrentTip(false));
      dispatch(setCurrentSplitTip(false));
      dispatch(setSplitTipAmount(null));
      dispatch(setTipSource(''));
      dispatch(setIsTipAddedBefore(false));
      
      if (!isCurrentSplit) {
        navigateStepperTab('booking');                // navigate to booking summary section
      } else {
        handleShow(false);
      }
      
      // disable payment tab once amount is paid
      handleBlockSwitch(true);
      
      if (response.status !== 200) {
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error'
        });
      } else {
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
        // disable payment tab once amount is paid
        handleBlockSwitch(true);
        // auto-refresh payment status
        console.log('auto-refresh payment status');
        autoRefreshPayment();
      }
    } catch (error: any) {
      console.log('error', error);
      setIsLoading(false);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
  };

  const autoRefreshPayment = async () => {
    // Set the submitting state to true to indicate that fetching details is in progress and disable the screen
    setFetchingDetails(true);

    // fetch payment details
    if (isCurrentSplit) {
      await fetchSplitPaymentDetails();
      await getReservationDetails();
    } else {
      await getReservationDetails();
      // navigate to next stepper if payment success
      navigateStepperTab('booking');
    }
    // Set the submitting state back to false after the operation is complete
    setFetchingDetails(false);
  }

  /**
  * Fetches and updates split payment details for a booking.
  */
  const fetchSplitPaymentDetails = async () => {

    try {
      // Fetch split payment details using the provided parameters
      const customerList = await Asf.user.getSplitCustomerList({ bookingId: booking.bookingId, itemId: booking.itemId, outletId: booking.outletId });

      // Update Redux with the fetched split payment details      
      // remove gc or any other transactions & dispatch filtered customer list
      updateSplitDetails(Utils.filterSplitPersonList(customerList.data));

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
  };


  /**
  * Updates the split payment details in the Redux store based on the provided splitDetail.
  *
  * @param {Object} splitDetail - The split payment details fetched.
  */
  const updateSplitDetails = (splitDetail: any) => {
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
        dispatch(setCurrentPerson(updatedSplitDetail.splitPayments[splitIndex].payments[currentIndex]));
      }

      // set currentsplit to true, if split not yet paid
      if (!updatedSplitDetail.isTotalAmountPaid) {
        dispatch(setCurrentSplit(true));
      } else {
        dispatch(setCurrentPerson({})); //fix 1896
        if (checkUpfrontSplit(splitPayDetails, splitIndex)) {
          let book = Utils.copy(booking);
          book.splitPayment = true;
          handleBookingDetails(book, false);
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

  // Check if card form should be rendered externally (in PaymentTab)
  const shouldRenderCardFormHere = !(isDatacapGateway && renderCardFormExternally);

  return (
    <>
      <Spinner show={isFetchingDetails} />
      <Container>
        <Helmet>
          <title>Payment</title>
          {/* <meta name="viewport" content="width=device-width, height=device-height, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no" /> */}
        </Helmet>
        {/* Hide Amount header and card form when Datacap renders externally */}
        {shouldRenderCardFormHere && (
          <>
            <Grid container sx={{ my: 2 }} sm={12}>
              <Grid item md sm={8}>
                <Typography variant='h6'>Amount</Typography>
              </Grid>
              <Grid item md sm={4}>
                <Typography sx={{ float: 'right' }} variant='h6'>{payableAmount ? `$${payableAmount.toFixed(2)}` : '$0.00'}</Typography>
              </Grid>
              <Grid item md={12}>
                <Typography className='bz-italic' color='textSecondary' variant='body2'>Please Enter the Card Details Below</Typography>
              </Grid>
            </Grid>
            <div style={{ width: '310px', display: "flex", margin: "auto", flexDirection: "column" }} className="Content withScrollableContent">
              {/* Datacap Payment - with Saved Card support */}
              {isDatacapGateway ? (
                <>
                  {/* Check if saved card exists and user hasn't chosen to enter new card */}
                  {showSavedCard && savedCardData && !useNewCard ? (
                    <SavedCardButton
                      cardType={savedCardData.cardType || ''}
                      last4={savedCardData.last4 || ''}
                      maskedPAN={savedCardData.maskedPAN || ''}
                      amount={payableAmount}
                      isLoading={isLoading}
                      onPayWithSavedCard={handlePayWithSavedCard}
                      onUseNewCard={() => setUseNewCard(true)}
                    />
                  ) : (
                    <>
                      <DatacapCardForm
                        amount={payableAmount}
                        isLoading={isLoading}
                        onSubmit={handleDatacapPayment}
                        showZipCode={showZipCode}
                      />
                      {/* Show option to use saved card if available */}
                      {showSavedCard && savedCardData && useNewCard && (
                        <Box sx={{ mt: 2, textAlign: 'center' }}>
                          <Typography
                            variant="body2"
                            color="primary"
                            sx={{ cursor: 'pointer', textDecoration: 'underline' }}
                            onClick={() => setUseNewCard(false)}
                          >
                            Use saved card instead
                          </Typography>
                        </Box>
                      )}
                    </>
                  )}
                </>
              ) : (
                /* Magensa Payment Form (Legacy) */
                <>
                  {teInstance ?
                    <TEConnect teConnect={teInstance && teInstance.teConnectInstance}>
                      <CardComp
                        btnText={`Pay $${payableAmount.toFixed(2)}`}
                        isLoading={isLoading}
                        handleProcessToken={handleProcessToken}
                        createPaymentClick={createPaymentClick}
                        setShowError={setShowError}
                        setErrorData={setErrorData}
                        showZipCode={showZipCode}
                        setIsLoading={setIsLoading}
                      />
                    </TEConnect> : null}
                  {/* Magensa Saved Card Option (Legacy) */}
                  {bData.transactionDetails && bData.transactionDetails.cardDetails && bData.transactionDetails.cardDetails.maskedPAN ? <Grid>
                    <Typography sx={{ textAlign: 'center', mb: 2 }}>OR</Typography>
                    <TextField
                      fullWidth
                      autoComplete="off"
                      label="Saved card"
                      name="savedCard"
                      value={bData.transactionDetails.cardDetails.maskedPAN}
                      variant="outlined"
                    />
                    <FormControlLabel
                      control={(
                        <Checkbox
                          checked={payViaSavedCard}
                          color="primary"
                          name="saveCheck"
                          onChange={(e: any) => setPayViaSavedCard(e.target.checked)}
                        />
                      )}
                      label="Pay via saved card"
                    />
                  </Grid> : null}
                </>
              )}
            </div>
          </>
        )}
      </Container>
    </>
  );
};

export default ProcessPayment;
