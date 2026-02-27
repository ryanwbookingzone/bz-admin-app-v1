import React, { FC, useEffect, useState, useCallback, useRef } from "react";
import {
  Box,
  Button,
  Typography,
  Grid,
  Divider,
  TextField,
  FormControlLabel,
  Checkbox
} from "@material-ui/core";
import RefreshIcon from "@material-ui/icons/RefreshOutlined";
import CheckIcon from "../../../icons/Check";
import CloseIcon from "@material-ui/icons/Close";
import { Asf } from "src/services";
import { useSnackbar } from "notistack";
import { LoadingButton } from "@material-ui/lab";
import ProcessPayment from "./ProcessPayment";
import useIsMountedRef from "src/hooks/useIsMountedRef";
import useAuth from "src/hooks/useAuth";
import useSettings from "src/hooks/useSettings";
import { Utils } from "src/services/Utils";
import { bookingDetailTabs, payOptions } from "src/utils/SelectOptions";
import { useDispatch, useSelector } from 'src/store';
import { bookingStatusList, defaultGC, paymentType, PaymentGateway } from "src/constants";
import DatacapCardForm, { SavedCardButton } from "./DatacapCardForm";
import { DatacapCardData } from "src/types/datacap";
import { SavedCardInfo } from "src/utils/savedCardUtils";
import { setBookingData, setBookingDetail, setBookingItem, setCustomerDetails, setGCDetails, setIsPaymentRefresh, setIsTipAddedBefore, setPromoDetails, setTipSource } from '../../../slices/calendar';
import GiftCardPricing from "./GiftCardPricing";
import OrderSummary from "./OrderSummary";
import PromoCodePricing from "./PromoCodePricing";
import SplitPayment from "./split/SplitPayment";
import SplitDetail from "./split/SplitDetail";
import SplitPaymentHandler from "./split/SplitPaymentHandler";
import TippingPricing from "./tipping/TippingPricing";
import { setCurrentPerson, setCurrentSplitTip, setCurrentTip, setOpenTipForm, setSplitPayDetails, setTipAmount } from "src/slices/payment";
import EMVTransaction from "./EMVTransaction";
import ManualAdjustmentPricing from "./adjustments/ManualAdjustmentPricing";
import { checkUpfrontSplit, getUpdatedSplitDetails, upfront0 } from "./PayUtils";
import { updateFormField } from "src/slices/calendarForm";

interface PaymentTabProps {
  serviceCat: string;
  handleCreateReservation: any;
  outletId: string;
  businessId: string;
  currentTab?: string;
  navigateStepperTab?: (value) => void;
  handleChange: any;
  totalAmt?: number;
  total?: number;
  editBooking: boolean;
  handleBookingDetails?: (detail, payFlag) => void;
  handleProceedClick: any;
  bookingId: string;
  bookingData: any;
  payAllow: boolean;
  handleBlockSwitch?: (value) => void;
  updateBookingDetails?: (value) => void;
  showPopup?: any;
  setShowPopup?: any;
}

const PaymentTab: FC<PaymentTabProps> = (props) => {
  const {
    outletId,
    businessId,
    handleBookingDetails,
    handleChange,
    editBooking,
    handleProceedClick,
    bookingId,
    handleBlockSwitch,
    updateBookingDetails,
    navigateStepperTab,
    showPopup,
    setShowPopup
  } = props;
  const { enqueueSnackbar } = useSnackbar();
  const isMountedRef = useIsMountedRef();
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { settings } = useSettings();
  const { promoDetails, bookingDetail, customerDetails, tipSource } = useSelector((state) => state.calendar);
  const calendarValues = useSelector((state) => state.calendarForm);
  const { splitPayDetails, isSplit, isCurrentSplit, isCurrentTip, tipAmount, currentPerson, splitTipAmount, isCurrentSplitTip, currentSplitIndex } = useSelector((state) => state.payment);
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);
  const [payOption, setPayOption] = useState<string>("");
  const [payType, setPayType] = useState<string>();
  const [confirmPay, setConfirmPay] = useState<boolean>(false);
  const [paymentStatus, setPaymentStatus] = useState<boolean>(false);
  const [receiptNo, setReceiptNo] = useState<string>("");
  const [edit, setEdit] = useState<boolean>(false);
  const [amount, setAmount] = useState<number>(0);
  const [balance, setBalance] = useState<number>(0);
  const [allowPayment, setAllowPayment] = useState<boolean>(true);
  const [isFullGCApplied, setFullGCApplied] = useState<boolean>(false);
  const [depositDetails, setDepositDetails] = useState<any>();
  const [depositAmounts, setDepositAmounts] = useState<any>();
  const [itemList, setItemList] = useState<any>([]);
  const [startRefresh, setStartRefresh] = useState<boolean>(false);
  const [isFormSubmitted, setIsFormSubmitted] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [paidAmt, setPaidAmt] = useState<number>(0);
  const [showPaymentGateway, setShowPaymentGateway] = useState<boolean>(false);
  const [promoCode, setPromocode] = useState("");
  const [promoApplied, setPromoApplied] = useState<boolean>(false);
  const [promoResponse, setPromoResponse] = useState<any>([]);
  const [outletDetail, setOutletDetail] = useState<any>(undefined);
  const [giftCardCode, setGiftCardCode] = useState<string>("");
  const [giftCardValue, setGiftCardValue] = useState<any>(0);
  const [giftCardRedeemed, setGiftCardRedeemed] = useState<any>(false);
  const [giftCardResponse, setGiftCardResponse] = useState<any>();
  const [isFullPay, setIsFullPay] = useState<boolean>(false);
  const [skipPayment, setSkipPayment] = useState<boolean>(false);
  const [isUpfrontBooking, setIsUpfrontBooking] = useState<boolean>(false);
  const [isFullPayLoading, setIsFullPayLoading] = useState<boolean>(false);
  const [isExtraGuest, setIsExtraGuest] = useState<boolean>(false);
  const [isAddonUpdate, setIsAddonUpdate] = useState<boolean>(false);
  const [payableAmount, setPayableAmount] = useState(0);
  const [isEMVTransactionApproved, setEMVTransactionApproved] = useState(false);
  const { gcDetails } = useSelector((state) => state.calendar);
  const [isEMV, setIsEMV] = useState<boolean>(false);
  const [isMPPG, setIsMPPG] = useState<boolean>(false);
  console.log('showZipCode paymenttab', outletDetail && outletDetail.showZipCode);  

  // Datacap payment gateway state
  // HARDCODED to Datacap - change to false to revert to Magensa
  // TODO: Move to environment variable when S3 bucket is configured
  const isDatacapGateway = true;
  const [datacapHandler, setDatacapHandler] = useState<((cardData: DatacapCardData) => void) | null>(null);
  const [datacapLoading, setDatacapLoading] = useState<boolean>(false);
  const [datacapSavedCardHandler, setDatacapSavedCardHandler] = useState<(() => void) | null>(null);
  const [showSavedCard, setShowSavedCard] = useState<boolean>(false);
  const [savedCardData, setSavedCardData] = useState<SavedCardInfo | null>(null);
  const [useNewCard, setUseNewCard] = useState<boolean>(false);

  // Memoized callback to receive Datacap handler from ProcessPayment
  // Always update handler to ensure latest payableAmount is captured
  const handleDatacapPaymentReady = useCallback((
    handler: (cardData: DatacapCardData) => void,
    loading: boolean,
    savedCardHandler?: () => void,
    hasSavedCard?: boolean,
    savedCard?: SavedCardInfo | null
  ) => {
    // Always update handler to capture latest closure values (including payableAmount)
    setDatacapHandler(() => handler);
    // Only update loading if it actually changed
    setDatacapLoading(prevLoading => {
      if (prevLoading !== loading) return loading;
      return prevLoading;
    });
    // Update saved card handler if provided
    if (savedCardHandler) {
      setDatacapSavedCardHandler(() => savedCardHandler);
    }
    // Update saved card state from ProcessPayment
    if (typeof hasSavedCard !== 'undefined') {
      setShowSavedCard(hasSavedCard);
    }
    if (typeof savedCard !== 'undefined') {
      setSavedCardData(savedCard);
    }
  }, []);

  const [isTipAfterMa, setIsTipAfterMa] = useState(false); //false if ma applied after tip and true if tip applied after ma
  const [tipTotal, setTipTotal] = useState<number>(0);

  useEffect(() => {
    if (bookingDetail && Object.keys(bookingDetail).length) {
      const depDetails = JSON.parse(JSON.stringify(bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails ? bookingDetail.paymentDetails.depositDetails : {}));
      const depAmounts = JSON.parse(JSON.stringify(bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts ? bookingDetail.paymentDetails.depositAmounts : {}));
      // set depositDetails and depositAmounts
      setDepositDetails(depDetails);
      setDepositAmounts(depAmounts);
      if (depAmounts) {
        // set paid amount and payable amount & balance
        setPaidAmt(depAmounts.paidAmount);
        setAmount(depAmounts.paymentAmount);
        setBalance(depDetails.balance);
        // set payment type
        depDetails.upfrontDepositStatus ? setPayType("partial") : setPayType("full");
        // check for remaining balance
        if (editBooking && depAmounts.balance > 0 && bookingDetail.status !== bookingStatusList.holding) {
          setAmount(depAmounts.balance);
          setBalance(0);
          setPaymentStatus(false);  // need to check
        }
        // enable/ disable payment method for payment
        getPayAllow(bookingDetail.paymentDetails);
        // set addon and guest update
        getAddonGuestStatus(bookingDetail.paymentDetails);
        if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.giftCardDetails && bookingDetail.paymentDetails.giftCardDetails.length) {
          let totalGCRedeemAmount = 0;
          bookingDetail.paymentDetails.giftCardDetails.forEach((gc: any) => {
            totalGCRedeemAmount += gc.redeemedAmount;
          })
          if (totalGCRedeemAmount) {
            setGiftCardRedeemed(true);
          }
        }
      }
    }
  }, [bookingDetail]);

  // setting height of the payment scroll container in stepper
  // When Datacap gateway with saved card is showing, reduce height to make room for card UI
  const datacapUIHeight = 400; // Height reserved for Datacap card form/saved card UI
  useEffect(() => {
    if (payOption === "sms" || payOption === "email") {
      if (editBooking) {
        setHeight("670px");
      } else {
        setHeight("610px");
      }
    } else if (payOption === "mppg") {
      if (isDatacapGateway && showPaymentGateway) {
        // Reduce height when Datacap UI is showing to prevent overlap
        setHeight(`calc(100% - ${datacapUIHeight}px)`);
      } else if (editBooking) {
        setHeight("640px");
      } else {
        setHeight("610px");
      }
    } else {
      setHeight("640px");
    }
  }, [payOption, isDatacapGateway, showPaymentGateway]);

  useEffect(() => {
    console.log(showPaymentGateway);
    // Reset datacap handler when payment gateway is hidden
    // so it can be re-registered when shown again
    if (!showPaymentGateway) {
      setDatacapHandler(null);
      setDatacapSavedCardHandler(null);
      setUseNewCard(false);
    }
  }, [showPaymentGateway]);

  // Saved card state is now received from ProcessPayment via handleDatacapPaymentReady callback
  // This ensures single source of truth and no duplicate API calls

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
    // const bData = JSON.parse(JSON.stringify(bookingDetail));
    // if (bData) {
    //   bData.isGiftCardApplied = false;
    //   bData.paymentDetails.isGiftCardApplied = false;
    //   updateBookingDetails(bData);
    // }
  }, []);

  // default case full payment 
  useEffect(() => {
    if (!editBooking) {
      setIsUpfrontBooking(bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus);
      handleDefaultPayment();
    } else {
      if (bookingDetail.paymentDetails.depositAmounts.balance !== 0 && bookingDetail.status !== bookingStatusList.holding) {
        // for remaining balance
        setAmount(bookingDetail.paymentDetails.depositAmounts.balance);
      }
    }
    if (bookingDetail && bookingDetail.paymentDetails) {
      setTipTotal(bookingDetail.paymentDetails.depositAmounts.tipTotal ? bookingDetail.paymentDetails.depositAmounts.tipTotal : 0)
    }
    console.log('calling getOutletDetail');
    getOutletDetail();
  }, []);

  useEffect(() => {
    if (editBooking && bookingDetail.paymentDetails.depositAmounts.balance !== 0 && (bookingDetail.status === 'initiated' || bookingDetail.status === 'pending' || bookingDetail.status === 'holding')) {
      setPayOption("");
      handlePayChange('0');
    }
  }, []);

  const updatePromoStatus = (isPromo: boolean) => {
    setPromoApplied(isPromo);
  }

  const getAddonGuestStatus = (payD) => {
    payD.isAddonUpdate ? setIsAddonUpdate(true) : setIsAddonUpdate(false);
    payD.isExtraGuest ? setIsExtraGuest(true) : setIsExtraGuest(false);
  }

  const getPayAllow = (payDetails: any) => {
    console.log('payDetails allow payment', payDetails);
    if (bookingDetail && bookingDetail.serviceConfigId) {
      if (payDetails && payDetails.depositAmounts) {
        if (payDetails.status && payDetails.depositDetails.upfrontDepositStatus && payDetails.depositAmounts.balance === 0) {
          setAllowPayment(false);
        } else if (!editBooking && payDetails.depositDetails.upfrontDepositStatus && payDetails.depositAmounts.balance > 0 && payDetails.depositAmounts.upfront === 0) {
          setAllowPayment(false);
        } else if (editBooking && payDetails.depositAmounts.balance < 0) {
          setAllowPayment(false);
        } else if ((!payDetails.depositDetails.upfrontDepositStatus && payDetails.status && payDetails.depositAmounts.balance === 0)) {
          setAllowPayment(false);
        } else if (payDetails.depositAmounts.paymentAmount === 0) {
          setAllowPayment(false);
        }
        if (payDetails.isAddonUpdate) {
          setAllowPayment(true);
        }
      } else {
        if (payDetails.status && payDetails.depositDetails.upfrontDepositStatus && payDetails.depositDetails.balance === 0) {
          setAllowPayment(false);
        }
      }
    } else {
      if (payDetails.status) {
        setAllowPayment(false);
      }
    }
  };

  const checkIsTipAfter = () => {
    if (isCurrentTip && (bookingDetail.status === bookingStatusList.success || bookingDetail.status === bookingStatusList.done) && bookingDetail.paymentDetails.depositAmounts.paymentAmount === bookingDetail.paymentDetails.depositAmounts.tip) {
      return false;
    }
    return true;
  }

  const checkAfterTipPaid = (isCheck?: boolean) => {
    if (isCurrentTip) {
      if (!isCheck && bookingDetail.paymentDetails.depositAmounts.paidAmount === bookingDetail.paymentDetails.depositAmounts.grandTotalWTip) {
        return true;
      } else if (!isCheck && bookingDetail.paymentDetails.depositAmounts.promoAppliedStatus && isCurrentTip && bookingDetail.paymentDetails.depositAmounts.grandTotalWTip === 0) {
        return true;
      }
      if (isCheck && !paymentStatus) {
        return true;
      }
      return false;
    }
    if ((bookingDetail.status === bookingStatusList.success || bookingDetail.status === bookingStatusList.done) && bookingDetail.paymentDetails.isTipIncluded && bookingDetail.paymentDetails.depositAmounts.paidAmount !== bookingDetail.paymentDetails.depositAmounts.grandTotalWTip) {
      return true;
    }
    return false;
  }

  const getOutletDetail = useCallback(async () => {
    let response;
    try {
      response = await Asf.user.getOutletDetail(
        bookingDetail.businessId,
        bookingDetail.outletId
      );
      console.log(response, isMountedRef);
      if (isMountedRef.current) {
        setOutletDetail(response.outlet);
        sessionStorage.setItem("region", response.outlet.region);
      }
    } catch (error) {
      console.log("Error", error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
  }, [isMountedRef]);

  const handlePayChange = (value) => {
    setPayOption(value);
    dispatch(updateFormField({
      field: "paymentMethod",
      value: value
    }));
    if (value === "mppg") {
      setShowPaymentGateway(true);
      getOutletDetail();
    } else if (value === "email") {
      if (!isCurrentSplit && !calendarValues.paymentEmail) {
        dispatch(updateFormField({
          field: "paymentEmail",
          value: calendarValues?.bookingEmail || customerDetails?.email || ""
        }));
      }
    } else {
      setShowPaymentGateway(false);
    }
    if (value !== 'emv' && value !== '0') { //fix 1861
      handleTip(value);
    }
    dispatch(updateFormField({
      field: "paymentReceived",
      value: false
    }));
    dispatch(updateFormField({
      field: "receiptNo",
      value: ""
    }));
    setConfirmPay(false);
    setEdit(false);
    setSkipPayment(false);
    setIsEMV(false);
    setIsMPPG(false);
  };

  const handleTip = (value?: string) => {
    if (value && value === 'emv') {
      setIsEMV(true);
    } else if (value && value === 'mppg') {
      setIsMPPG(true);
    }
    // if (isCurrentSplit && value && (value === 'sms' || value === 'email')) {
    //   handlePayChange(value);
    // }

    // check for split
    if (isCurrentSplit) {
      if (!isCurrentSplitTip && splitTipAmount !== 0) {
        dispatch(setOpenTipForm(true));
      }
    }
    // check for other cases
    else {
      if (!isCurrentTip && tipAmount !== 0) {
        dispatch(setOpenTipForm(true));
      } else if (tipAmount === 0 && value === 'emv') {
        handlePayChange('emv');
      }
    }
  };

  const formatPhoneNumber = (str: any) => {
    //Filter only numbers from the input
    let cleaned = ("" + str).replace(/\D/g, "");

    //Check if the input is of correct
    let match = cleaned.match(/^(\d{1,2})(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      let intlCode = match[1] ? `+${match[1]} ` : "";
      return [intlCode, "(", match[2], ") ", match[3], "-", match[4]].join("");
    } else if (/^\(?(\d{3})\)?[- ]?(\d{3})[- ]?(\d{4})$/.test(str)) {
      return str;
    }
  };

  const handlePhoneNum = (e) => {
    const formattedPhoneNumber = formatPhoneNumber(e.target.value);
    dispatch(updateFormField({
      field: "paymentPhone",
      value: formattedPhoneNumber
    }));
  };

  const handleEmail = (name, value) => {
    dispatch(updateFormField({
      field: name,
      value: value
    }));
  };

  var phoneRegex = /^(\+\d{1,2}\s)\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}$/g;

  const handleConfirm = () => {
    setConfirmPay(!confirmPay);
    dispatch(updateFormField({
      field: "paymentReceived",
      value: !confirmPay
    }));
  };

  const handlePaymentLink = async () => {
    try {
      let response;
      let req, pEmail, pPhone, bEmail, bPhone;
      // calendarValues.type = payOption;
      const payUrl = `${process.env.REACT_APP_PWA_URL}/frontdesk`;
      if (bookingDetail.status === bookingStatusList.wait || (editBooking && bookingDetail.status !== bookingStatusList.success && (depositDetails.balance > 0 || bookingDetail.paymentDetails.depositAmounts.balance > 0))) {
        pEmail = calendarValues.paymentEmail !== "" ? calendarValues.paymentEmail : customerDetails.email;
        pPhone = calendarValues.paymentPhone !== "" ? calendarValues.paymentPhone : customerDetails.phone;
        bEmail = customerDetails.email;
        bPhone = customerDetails.phone;
        req = {
          paymentLink: payUrl,
          type: payOption,
          paymentEmail: pEmail,
          bookingEmail: bEmail,
          paymentPhone: pPhone,
          bookingPhone: bPhone,
          prefix: customerDetails.prefix,
          bookingId: bookingId,
          waitId: bookingDetail.waitId,
          outletId: bookingDetail.outletId,
          businessId: businessId,
          itemId: bookingDetail.itemId,
          giftCardCode: gcDetails.isGCApplied ? gcDetails.gcCode : null,
          giftCardAmount: gcDetails.isGCApplied ? parseFloat(gcDetails.redeemAmount) : null,
          fullPaymentFlag: isFullPay,
          promoCode: promoApplied && bookingDetail.paymentDetails.depositAmounts.promoDetails ? bookingDetail.paymentDetails.depositAmounts.promoDetails.appliedCode : null,
          balance: bookingDetail.paymentDetails.depositAmounts.balance,
          tip: isCurrentTip ? bookingDetail.paymentDetails.depositAmounts.tip : undefined
        };
      } else {
        req = {
          paymentLink: payUrl,
          type: payOption,
          paymentEmail: calendarValues.paymentEmail !== "" ? calendarValues.paymentEmail : customerDetails.email,
          bookingEmail: calendarValues.bookingEmail !== "" ? calendarValues.bookingEmail : customerDetails.email,
          paymentPhone: calendarValues.paymentPhone !== "" ? calendarValues.paymentPhone : customerDetails.phone,
          bookingPhone: calendarValues.bookingPhone !== "" ? calendarValues.bookingPhone : customerDetails.phone,
          prefix: customerDetails.prefix,
          bookingId: bookingId,
          waitId: bookingDetail.waitId,
          outletId: bookingDetail.outletId,
          businessId: businessId,
          itemId: bookingDetail.itemId,
          giftCardCode: gcDetails.isGCApplied ? gcDetails.gcCode : null,
          giftCardAmount: gcDetails.isGCApplied ? parseFloat(gcDetails.redeemAmount) : null,
          fullPaymentFlag: isFullPay,
          promoCode: promoApplied && bookingDetail.paymentDetails.depositAmounts.promoDetails ? bookingDetail.paymentDetails.depositAmounts.promoDetails.appliedCode : null,
          balance: bookingDetail.paymentDetails.depositAmounts.balance,
          tip: isCurrentTip ? bookingDetail.paymentDetails.depositAmounts.tip : undefined

        };
      }
      if (req) {
        response = await Asf.user.sendPaymentLink(req);
        console.log(response);
        if (bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus) {
          setSkipPayment(true);
        }
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "success",
        });
      }
    } catch (error) {
      console.log("Errors", error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
    // setIsFormSubmitted('');
  };

  const getReservationDetails = async () => {
    setStartRefresh(true);
    let response;
    let book;
    try {
      if (!bookingDetail.bookingId && bookingDetail.waitId) {
        const req = {
          date: bookingDetail.start,
          waitId: bookingDetail.waitId,
          outletId: bookingDetail.outletId,
        };
        response = await Asf.user.getWaitDetails(req);
        book = response.wait;
      } else if (!bookingDetail.userId) {
        const req = {
          businessId: bookingDetail.businessId,
          bookingId: bookingDetail.bookingId,
          itemId: bookingDetail.itemId,
          email: bookingDetail.customerDetails.email,
          phone: bookingDetail.customerDetails.phone,
        };
        const response = await Asf.user.getGuestBookingDetail(req);
        book = response.bookingDetails;
      } else {
        response = await Asf.user.getBookingDetail(
          bookingDetail.userId,
          bookingDetail.bookingId,
          bookingDetail.itemId
        );
        book = response.booking;
        // setshowPromoform(false);
      }
      dispatch(setIsPaymentRefresh(true));
      handleBookingDetails(book, true);
      dispatch(setCustomerDetails(book.customerDetails));
      if (editBooking) {
        console.log("Succesfull")
        if (
          book.paymentDetails.depositAmounts.balance === 0 &&
          book.status === bookingStatusList.success
        ) {
          setPaymentStatus(true);
          setSkipPayment(false);
        }
      } else {
        if (book.paymentDetails.status) {
          setPaymentStatus(true);
          setSkipPayment(false);
        }
      }
      setStartRefresh(false);
      return book;
    } catch (error) {
      console.log("Error", error);
    }
    setStartRefresh(false);
  };

  const proceedToSecondPayment = () => {
    try {
      setIsFormSubmitted('pay');
      setPayOption('');
      if (bookingDetail.paymentDetails.isExtraGuest) {
        handlePaymentStatus();
      } else {
        if (editBooking && gcDetails && gcDetails.isCurrentlyApplied) {
          handlePaymentStatus(bookingDetail.paymentDetails)
          console.log(editBooking && giftCardRedeemed)
        } else if (editBooking && !bookingDetail.paymentDetails.status) {
          handlePaymentStatus()
          console.log(editBooking && giftCardRedeemed)
        } else {
          getServiceFee();
        }
      }
    } catch (error) {
      console.error("Error in proceed to second payment", error);
      setIsFormSubmitted('');
    }
  };

  const handleServiceFeeRequest = (isApplyGift?: boolean, updatedBooking?: any) => {
    let bDetail = bookingDetail;
    if (updatedBooking) {
      bDetail = updatedBooking;
    }
    let totalGuests = bDetail.totalGuests;
    if (bDetail.planType === 'PER_HOUR' && bDetail.guests && bDetail.guests[1] && bDetail.guests[1].count) {
      totalGuests = totalGuests + bDetail.guests[1].count;
    }
    var items = [];
    items.push(
      {
        // bookingDate:1662141521000,
        bookingDate: bDetail.date,
        outletId: bDetail.outletId,
        businessId: bDetail.businessId,
        bookingId: bDetail.bookingId,
        planId: bDetail.serviceItemId,
        depositDetails: bDetail.paymentDetails.depositDetails,
        addon: bDetail.addonItems ? bDetail.addonItems : [],
        depositAmounts: bDetail.paymentDetails.depositAmounts,
        dealConfig: {
          serviceCategory: bDetail.serviceCategory,
          planType: bDetail.planType,
        },
        processingFeeDetails: bDetail.paymentDetails.processingFeeDetails
      });
    // giftcard details
    if (bDetail.paymentDetails.giftCardDetails) {
      items[0].giftCardDetails = bDetail.paymentDetails.giftCardDetails;
    }
    if (promoCode && ((bDetail.paymentDetails.giftCardDetails && bDetail.paymentDetails.giftCardDetails.length) || bDetail.depositAmounts.isGiftCardApplied)) {
      items[0].giftCardDetails = [];
      items[0].depositAmounts.isGiftCardApplied = false;
    }
    let req = {
      isWaitList: bDetail.isWaitList,
      paymentStatus: bDetail.paymentDetails.depositDetails.upfrontDepositAmount === 0 && Utils.getBoolean(bDetail.paymentDetails.depositDetails.upfrontDepositStatus) && !editBooking ? false : bDetail.paymentDetails.status,
      source: "frontDesk",
      bookingId: bDetail.bookingId,
      giftCardCode: isApplyGift ? giftCardCode : '',
      giftCardAmount: isApplyGift ? giftCardValue : '',
      giftTransaction: editBooking ? 2 : 1,
      promoCode: promoCode,
      customerDetails: {
        email: customerDetails.email,
        name: customerDetails.name,
        phoneNo: customerDetails.phone
      },
      items,
      edit: undefined
    };
    if (bDetail.paymentDetails.edit || bDetail.editBooking) {
      req.edit = true;
    }
    if (promoApplied) {
      delete req.promoCode;
    }
    return req;
  };

  // service fee API
  const getServiceFee = async (allowpay?: boolean, applyGift?: boolean, splitCheck?: boolean, isTip?: boolean, updatedBooking?: any) => {
    setIsFormSubmitted("pay");
    setIsFormSubmitted("apply");
    try {
      let response;
      let req;
      let payFlag: boolean = allowpay !== undefined ? allowpay : true;
      req = handleServiceFeeRequest(applyGift, updatedBooking);
      const splitIndex = Utils.getCurrentSplit(splitPayDetails);
      if (isCurrentSplit && splitIndex !== -1) {
        const upfrontSplit = checkUpfrontSplit(splitPayDetails, splitIndex);
        req.upFrontSplit = upfrontSplit;
      }
      console.log('req', req);
      response = await Asf.user.getServiceFeeDetail(req);
      setPromoResponse(response.serviceFeeDetails[0]);

      // updating booking with latest payment details
      const serviceDetail = JSON.parse(JSON.stringify(response.serviceFeeDetails[0]));
      console.log('serviceDetail', serviceDetail);
      let bookItem = JSON.parse(JSON.stringify(bookingDetail));
      bookItem.paymentDetails.depositAmounts = serviceDetail.depositAmounts;
      // dispatch(setBookingDetail(bookItem));
      let payDetails = JSON.parse(JSON.stringify(bookItem.paymentDetails));
      console.log('payDetails', payDetails);
      // set original balance
      setBalance(bookingDetail.paymentDetails.depositAmounts.balance);
      payDetails = { ...payDetails, depositAmounts: serviceDetail.depositAmounts, processingFeeDetails: serviceDetail.processingFeeDetails };
      if (!payDetails.depositAmounts.maTotal && tipAmount && !isTip) {
        payDetails.depositAmounts.paymentAmount = payDetails.depositAmounts.paymentAmount + tipAmount;
      }
      // check for split payment, if true return pay details
      if (splitCheck) {
        setIsFormSubmitted("");
        return { response, payDetails };
      }

      // check for payment API
      if (calendarValues.paymentMethod && (calendarValues.paymentMethod === "mppg" || calendarValues.paymentMethod === "emv")) {
        payFlag = false;
      } else if (calendarValues.paymentMethod && (calendarValues.paymentMethod === "email" || calendarValues.paymentMethod === "sms")) {
        payFlag = false;
      }
      if (payFlag) {
        handlePaymentStatus(payDetails);
      } else {
        setIsFormSubmitted("");
      }
      return response;
    } catch (error) {
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
      console.log("Errors", error);
    }
    setIsFormSubmitted("");
  };

  const isSplitCheck = () => {
    if (isCurrentSplit && currentPerson && Object.keys(currentPerson).length) {
      return true;
    } else {
      return false;
    }
  };

  // handle tip and update booking
  const updateTip = async (updatedBooking?: any, isFullCheck?: boolean, isMa?: boolean) => {

    let temp = JSON.parse(JSON.stringify(bookingDetail));
    if (updatedBooking) {
      temp = JSON.parse(JSON.stringify(updatedBooking));
    }
    if (!!tipAmount || !!splitTipAmount) {
      let payable = temp.paymentDetails.depositAmounts.paymentAmount;
      let addTip = true;
      if (isCurrentTip && tipAmount && temp.paymentDetails.depositAmounts.tip && !isMa) {
        payable = temp.paymentDetails.depositAmounts.paymentAmount - temp.paymentDetails.depositAmounts.tip;
        temp.paymentDetails.depositAmounts.tipTotal -= temp.paymentDetails.depositAmounts.tip;
      } else if (isCurrentSplitTip && splitTipAmount && temp.paymentDetails.depositAmounts.tip) {
        payable = temp.paymentDetails.depositAmounts.paymentAmount - temp.paymentDetails.depositAmounts.tip;
        temp.paymentDetails.depositAmounts.tipTotal -= temp.paymentDetails.depositAmounts.tip;
      }

      if (temp && temp.paymentDetails) {
        // Check if payment status is true and booking still has a remaining balance to pay
        if (temp.paymentDetails.status && temp.paymentDetails.depositAmounts.balance > 0) {

          // Call the service fee API to get updated paymentAmount and balance
          const serviceResponse = await getServiceFee(false, undefined, true, true, updatedBooking ? temp : undefined);

          // Check if the serviceResponse has a valid response status (success status 200)
          if (serviceResponse.response && serviceResponse.response.status && serviceResponse.response.status === 200) {
            // get updated payment amount
            addTip = false;
            // check for 0 upfront booking
            if (serviceResponse.payDetails.depositDetails.upfrontDepositAmount === 0 && Utils.getBoolean(serviceResponse.payDetails.depositDetails.upfrontDepositStatus) && serviceResponse.payDetails.depositAmounts.paidAmount === 0) {
              payable = (serviceResponse.payDetails.depositAmounts.balance);
            } else {
              payable = (serviceResponse.payDetails.depositAmounts.paymentAmount);
            }
            setIsFormSubmitted("");
          }
        }
        // Check for split payment
        if (splitTipAmount) {
          payable = currentPerson.splitAmt;
          setPayableAmount(currentPerson.splitAmt);

          // Find the index of the current customer in the list based on transId && dispatch splitPayDetails
          let currentIndex = -1;
          if (currentPerson && Object.keys(currentPerson).length && currentSplitIndex !== -1) {
            currentIndex = splitPayDetails.splitPayments[currentSplitIndex].payments.findIndex((cust: any) => cust.transId === currentPerson.transId);
          }
          const splitObj = Utils.copy(splitPayDetails);
          const person1 = Utils.copy(currentPerson);

          person1.amount = person1.amount + splitTipAmount;
          splitObj.splitTip = splitObj.splitPayments[currentSplitIndex].payments[currentIndex].tip ? (splitTipAmount - splitObj.splitPayments[currentSplitIndex].payments[currentIndex].tip) : splitTipAmount; //support for link payment - tip will be added on booking
          splitObj.splitPayments[currentSplitIndex].payments[currentIndex] = person1;
          splitObj.splitPayments[currentSplitIndex].payments[currentIndex].amount = person1.amount;
          const updatedSplit = getUpdatedSplitDetails(splitObj)

          dispatch(setSplitPayDetails(updatedSplit));
          dispatch(setCurrentPerson(person1));

          // calculate current total tip = booking-tip + split-tip
          let currentTotalTip = isCurrentTip && tipAmount ? tipAmount + splitTipAmount : splitTipAmount;

          // update booking payment keys          
          temp.paymentDetails.isTipIncluded = true;
          temp.paymentDetails.depositAmounts.tip = currentTotalTip;
          temp.paymentDetails.depositAmounts.tipTotal = temp.paymentDetails.depositAmounts.tipTotal ? temp.paymentDetails.depositAmounts.tipTotal + currentTotalTip : currentTotalTip;  // using state tipTotal with initial tipTotal value and adding new tip
          temp.paymentDetails.depositAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (temp.paymentDetails.depositAmounts.grandTotalWDiscount + temp.paymentDetails.depositAmounts.tipTotal) : (temp.paymentDetails.depositAmounts.grandTotalWAddonWTip + currentTotalTip);

        }
        // handle the case where tip is applied and make full payment checkbox unchecked for upfront 0 deposit
        else if (!isFullCheck && !editBooking && temp.paymentDetails.depositAmounts.upfront == 0 && temp.paymentDetails.depositDetails.upfrontDepositAmount == 0 && temp.paymentDetails.depositDetails.upfrontDepositStatus == true) {
          temp.paymentDetails.isTipIncluded = false;
          temp.paymentDetails.depositAmounts.tipTotal = 0;
          temp.paymentDetails.depositAmounts.grandTotalWTip = temp.paymentDetails.depositAmounts.grandTotalWAddon;
          temp.paymentDetails.depositAmounts.grandTotalWAddonWTip = temp.paymentDetails.depositAmounts.grandTotalWAddonWTip - temp.paymentDetails.depositAmounts.tip;
          temp.paymentDetails.depositAmounts.bookingTotal = temp.paymentDetails.depositAmounts.bookingTotal - temp.paymentDetails.depositAmounts.tip;
          temp.paymentDetails.depositAmounts.tip = 0;
          temp.paymentDetails.depositAmounts.paymentAmount = 0;
          dispatch(setTipAmount(0));
          setPayableAmount(0);
        } else {
          // update payment keys
          temp.paymentDetails.isTipIncluded = true;
          temp.paymentDetails.depositAmounts.tipTotal = temp.paymentDetails.depositAmounts.tipTotal ? temp.paymentDetails.depositAmounts.tipTotal + tipAmount : tipAmount;
          // if (!isMa) {
          if (temp.status === bookingStatusList.success || temp.status === bookingStatusList.done) {
            temp.paymentDetails.depositAmounts.paymentAmount = tipAmount;
          } else if (!temp.paymentDetails.depositAmounts.maTotal || addTip || temp.paymentDetails.depositAmounts.tipTotal == tipAmount) { //fix 1880 - added tiptotal condition
            temp.paymentDetails.depositAmounts.paymentAmount = payable + tipAmount;
          } else {
            temp.paymentDetails.depositAmounts.paymentAmount = payable; //fix 1880
          }
          setPayableAmount(temp.paymentDetails.depositAmounts.paymentAmount);
          // }
          temp.paymentDetails.depositAmounts.grandTotalWTip = promoDetails.isPromoApplied ? (temp.paymentDetails.depositAmounts.grandTotalWDiscount + temp.paymentDetails.depositAmounts.tipTotal) : (temp.paymentDetails.depositAmounts.grandTotalWAddonWTip + tipAmount);
          temp.paymentDetails.depositAmounts.tip = tipAmount;
          console.log('setPayable', payable);

        }

        //Dispatch updated booking details
        dispatch(setBookingDetail(temp));

        // check for MA
        if (isMa) {
          setIsTipAfterMa(false);
        } else {
          setIsTipAfterMa(true);
        }
        // enable current tip
        if (isSplitCheck()) {
          dispatch(setCurrentSplitTip(true));
        } else {
          dispatch(setCurrentTip(true));
          if (tipSource === 'tipButton') {
            dispatch(setIsTipAddedBefore(true));
          }
        }
        // close tip form
        dispatch(setOpenTipForm(false));

        // open EMV once tip popup is closed
        if (isEMV) {
          handlePayChange('emv');
        }
      }
    } else {
      // if tip amount is 0 then set current tip to false and close the tip form
      if (isCurrentTip && !tipAmount && temp.paymentDetails.depositAmounts.tip) {
        temp.paymentDetails.depositAmounts.paymentAmount -= temp.paymentDetails.depositAmounts.tip;
        temp.paymentDetails.depositAmounts.tipTotal -= temp.paymentDetails.depositAmounts.tip;
        temp.paymentDetails.depositAmounts.grandTotalWTip -= temp.paymentDetails.depositAmounts.tip;
        if (!temp.paymentDetails.depositAmounts.tipTotal) {
          temp.paymentDetails.isTipIncluded = false;
        }

      } else if (!splitTipAmount) {
        // Find the index of the current customer in the list based on transId && dispatch splitPayDetails
        const splitObj = Utils.copy(splitPayDetails);
        let currentSplitArray, isNewList = false;
        if (splitObj.splitPayments[0].payments && currentSplitIndex !== -1) {
          isNewList = true;
          currentSplitArray = splitPayDetails.splitPayments[currentSplitIndex].payments;
        } else {
          currentSplitArray = splitPayDetails.splitPayments;
        }
        let currentIndex = -1;
        if (currentPerson && Object.keys(currentPerson).length) {
          currentIndex = currentSplitArray.findIndex((cust: any) => cust.transId === currentPerson.transId);
        }

        const person1 = Utils.copy(currentPerson);
        // Removing tip in current split and closing then reopening stepper without payment
        if (isCurrentSplit && (isCurrentSplitTip || (currentSplitArray && currentSplitArray.length && currentSplitArray[currentIndex] && currentSplitArray[currentIndex].paymentStatus == 1 && currentSplitArray[currentIndex].tip))) {
          setPayableAmount(currentPerson.splitAmt);

          if (currentSplitArray[currentIndex].tip) {
            splitObj.amount = person1.amount ? person1.amount : (splitObj.amount - currentSplitArray[currentIndex].tip);
            splitObj.splitTip = -currentSplitArray[currentIndex].tip;
            if (isNewList) {
              splitObj.splitPayments[currentSplitIndex].payments.forEach((splitCust: any, i: number) => {
                if (i !== currentIndex) {
                  splitCust.amount = person1.amount ? person1.amount : (splitCust.amount - currentSplitArray[currentIndex].tip);
                }
              })
            } else {
              splitObj.splitPayments.forEach((splitCust: any, i: number) => {
                if (i !== currentIndex) {
                  splitCust.amount = person1.amount ? person1.amount : (splitCust.amount - currentSplitArray[currentIndex].tip);
                }
              })
            }
          }

          if (isNewList) {
            splitObj.splitPayments[currentSplitIndex].payments[currentIndex] = person1;
            splitObj.splitPayments[currentSplitIndex].payments[currentIndex].amount = person1.amount;
            splitObj.splitPayments[currentSplitIndex].payments[currentIndex].tip = 0; //setting 0 because previous tip is coming from db in list api
          } else {
            splitObj.splitPayments[currentIndex] = person1;
            splitObj.splitPayments[currentIndex].amount = person1.amount;
            splitObj.splitPayments[currentIndex].tip = 0; //setting 0 because previous tip is coming from db in list api
          }
          const updatedSplit = getUpdatedSplitDetails(splitObj);

          dispatch(setSplitPayDetails(updatedSplit));
          dispatch(setCurrentSplitTip(true)); //setting because after relaunhing and removing tip is not updating the split detail on send link

          temp.paymentDetails.depositAmounts.paymentAmount = person1.splitAmt;
          temp.paymentDetails.depositAmounts.tipTotal -= temp.paymentDetails.depositAmounts.tip;
          temp.paymentDetails.depositAmounts.grandTotalWTip -= temp.paymentDetails.depositAmounts.tip;
          if (!temp.paymentDetails.depositAmounts.tipTotal) {
            temp.paymentDetails.isTipIncluded = false;
          }
        }
      }
      temp.paymentDetails.depositAmounts.tip = 0;
      // Dispatch updated booking details
      dispatch(setBookingDetail(temp));
      dispatch(setCurrentTip(false));   //split-tip: need to confirm
      dispatch(setOpenTipForm(false));

      // open EMV once tip popup is closed
      if (isEMV) {
        handlePayChange('emv');
      }
    }
  };

  const handleSendPaymentLink = async () => {
    try {
      if (!editBooking) {
        return true;
      } else if (editBooking && bookingDetail.status !== bookingStatusList.success &&
        bookingDetail.paymentDetails &&
        bookingDetail.paymentDetails.depositAmounts &&
        bookingDetail.paymentDetails.depositAmounts.balance > 0) {
        return true;
      } else if (editBooking && bookingDetail.status !== bookingStatusList.success &&
        bookingDetail.paymentDetails &&
        bookingDetail.paymentDetails.depositAmounts &&
        giftCardRedeemed && bookingDetail.paymentDetails.depositAmounts.paymentAmount > 0) {
        return true;
      }
    } catch (error) {
      console.log(error)
    }
  };

  // this function is to return payload request for payment API
  const getPaymentReq = (paymentDetail, isSkip?: boolean, payableAmount?: number) => {
    const bdetail = JSON.parse(JSON.stringify(bookingDetail));
    //check latest payment data
    let pay = JSON.parse(JSON.stringify(paymentDetail ? paymentDetail : promoResponse));

    //update payment amount, if provided (split payment: currentPerson.splitAmt)
    if (!!payableAmount) {
      bdetail.paymentDetails.depositAmounts.paymentAmount = payableAmount;
    }

    // update payment details with service fee response
    if (pay && Object.keys(pay).length) {
      bdetail.paymentDetails = { ...bdetail.paymentDetails, depositAmounts: pay.depositAmounts, processingFeeDetails: pay.processingFeeDetails };;
    }
    if (!editBooking && bookingDetail.paymentDetails.depositAmounts.upfront === 0 && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && bookingDetail.paymentDetails.depositDetails.upfrontDepositAmount === 0) {
      bdetail.paymentDetails.depositAmounts.paidAmount = 0;
      if (isSkip) {
        bdetail.paymentDetails.status = true;
        bdetail.paymentDetails.paymentMethod = "";
      }
    } else {
      bdetail.paymentDetails.status = true;
      bdetail.paymentDetails.paymentMethod = calendarValues.paymentMethod;
      bdetail.paymentDetails.paymentType = payType;
      // paid amount changes
      // check for split payment, not required to manipulate here
      if (payableAmount === undefined) {
        bdetail.paymentDetails.depositAmounts.paidAmount = Utils.getRoundedPrice(bdetail.paymentDetails.depositAmounts.paidAmount + bdetail.paymentDetails.depositAmounts.paymentAmount, 2);
      }
      //
      let prevPoolAmount = bdetail.paymentDetails.depositAmounts.poolAmount ? bdetail.paymentDetails.depositAmounts.poolAmount : 0;
      bdetail.paymentDetails.depositAmounts.poolAmount = Utils.getRoundedPrice(prevPoolAmount + bdetail.paymentDetails.depositAmounts.paymentAmount, 2);
      let refundValue = Utils.getRefundAmount2(bdetail.paymentDetails.depositAmounts, bdetail.paymentDetails.depositDetails);
      bdetail.paymentDetails.depositAmounts.refundableAmount = Utils.getRoundedPrice(refundValue.refundableAmount, 2);
      if (!bdetail.paymentDetails.depositAmounts.refundableAmount) bdetail.paymentDetails.depositAmounts.refundableAmount = 0;
      // handle 100% gc
      // if (editBooking) {
      let totalGCRedeemAmount = 0;
      bdetail.paymentDetails.giftCardDetails && bdetail.paymentDetails.giftCardDetails.forEach((gc: any) => {
        totalGCRedeemAmount += gc.redeemedAmount;
      })
      const totalPaid = bdetail.paymentDetails.depositAmounts.paidAmount + totalGCRedeemAmount;
      let total = bdetail.paymentDetails.depositAmounts.grandTotalWAddon + (bdetail.paymentDetails.depositAmounts.tipTotal ? bdetail.paymentDetails.depositAmounts.tipTotal : 0);
      if (bdetail.paymentDetails.depositAmounts.maTotal) {
        total = bdetail.paymentDetails.depositAmounts.bookingTotal + totalGCRedeemAmount;
      }
      if (totalPaid >= total || (totalPaid >= bdetail.paymentDetails.depositAmounts.grandTotalWDiscount)) {
        bdetail.paymentDetails.depositAmounts.balance = 0;
      }
      // }
      console.log('isExtraGuest', bdetail.paymentDetails);
      if (bdetail.paymentDetails.isExtraGuest) {
        let checkGiftCard = bdetail.paymentDetails.depositAmounts.giftCardDetails && bdetail.paymentDetails.depositAmounts.giftCardDetails.length ? true : false;
        // let redeemedAmount = bookingDetail.paymentDetails.depositAmounts.giftCardDetails[0].redeemedAmount;
        if (checkGiftCard) {
          // paid amount changes
          // bookingDetail.paymentDetails.depositAmounts.paidAmount = bookingDetail.paymentDetails.depositAmounts.paidAmount + bookingDetail.paymentDetails.depositAmounts.paymentAmount;
          bdetail.paymentDetails.depositAmounts.balance = 0;
          bdetail.paymentDetails.isExtraGuest = false;
        } else {
          // paid amount changes
          // bookingDetail.paymentDetails.depositAmounts.paidAmount = depositAmounts.grandTotalWAddon;
          // update balance to 0 if upfront payment is already received
          if (bookingDetail.paymentDetails.depositAmounts.paidAmount > 0 && bookingDetail.paymentDetails.status) {
            bdetail.paymentDetails.depositAmounts.balance = 0;
          }
          bdetail.paymentDetails.isExtraGuest = false;
        }

      }
      // paid amount changes
      // else {
      //   bdetail.paymentDetails.depositAmounts.paidAmount = bdetail.paymentDetails.depositAmounts.paidAmount + bdetail.paymentDetails.depositAmounts.paymentAmount;
      // }
      if (bdetail.paymentDetails.isAddonUpdate) {
        bdetail.paymentDetails.depositAmounts.balance = 0;
        bdetail.paymentDetails.isAddonUpdate = false;
      }
      // add receipt number
      if (payOption === "credit" || payOption === "debit") {
        bdetail.paymentDetails.receiptNo = calendarValues.receiptNo;
      }
      if (payOption === 'cash' || payOption === 'other') {
        bdetail.paymentDetails.receiptNo = calendarValues.receiptNo;
      }
      // if paying balance after edit v2      
      if (bdetail.paymentDetails.edit) {
        delete bdetail.paymentDetails.edit;
      }
    }
    if (bdetail.paymentDetails.depositAmounts && bdetail.paymentDetails.depositAmounts.maxDiscountApplied === bdetail.paymentDetails.depositAmounts.originalGrandTotalWAddon) {
      bdetail.paymentDetails.status = true;
    }
    // update gc values accoring to gc applied in current transaction
    bdetail.paymentDetails.isGiftCardApplied = gcDetails.isCurrentlyApplied;
    bdetail.paymentDetails.depositAmounts.isGiftCardApplied = gcDetails.isCurrentlyApplied;
    const req = {
      businessId: bdetail.businessId,
      outletId: outletId,
      waitId: bdetail.waitId,
      bookingId: bookingId ? bookingId : bdetail.bookingId, //fix 1879
      itemId: bdetail.itemId,
      bookingUrl: `${process.env.REACT_APP_PWA_URL}/bookingDetails`,
      date: bdetail.date,
      createdDate: bdetail.createdDate,
      isWaitList: bdetail.isWaitList,
      isGiftCardApplied: gcDetails.isCurrentlyApplied,
      paymentDetails: { ...bdetail.paymentDetails },
      tipPayment: false
    };
    dispatch(setBookingDetail(bdetail));
    return req;

  };

  // this function is to update payment details of booking
  const handlePaymentStatus = async (paymentDetail?: any, isSkip?: boolean) => {
    setIsFormSubmitted("pay");
    setPayOption('');
    let req;
    try {
      let response;
      let pay: any;
      if (editBooking) {
        pay = paymentDetail ? paymentDetail : promoResponse;
      } else {
        pay = isSkip ? paymentDetail : bookingDetail.paymentDetails;
      }
      if (!isSkip && !editBooking && (bookingDetail.paymentDetails.upfrontDepositAmount === 0 && Utils.getBoolean(bookingDetail.paymentDetails.upfrontDepositStatus)) && (!pay || (pay && !pay.depositAmounts.promoDetails))) {
        handleProceedClick();
        return;
      }
      req = getPaymentReq(pay, isSkip);
      if (!checkIsTipAfter()) {
        req.tipPayment = true;
      }
      response = await Asf.user.updatePaymentStatus(req);
      updateBookingDetails({ ...bookingDetail, paymentDetails: req.paymentDetails });
      console.log(response);
      setPaymentStatus(true);
      dispatch(setPromoDetails({
        isPromoApplied: false,
        promoCode: "",
        discountApplied: 0,
        isCurrentlyApplied: false
      }));
      dispatch(setCurrentTip(false));
      await getReservationDetails();
      // navigate to next stepper if payment success
      handleProceedClick();
      // disable payment tab once amount is paid
      handleBlockSwitch(true);
    } catch (error) {
      console.log("Errors", error);
      // fetch booking details and check if the amount is paid
      const bookingResponse = await getReservationDetails();
      let paidAmount = req && req.paymentDetails && req.paymentDetails.depositAmounts && req.paymentDetails.depositAmounts.paidAmount;
      let paidInResponse = bookingResponse && bookingResponse.paymentDetails && bookingResponse.paymentDetails.depositAmounts && bookingResponse.paymentDetails.depositAmounts.paidAmount;
      if (paidInResponse === paidAmount) {
        dispatch(setPromoDetails({
          isPromoApplied: false,
          promoCode: "",
          discountApplied: 0,
          isCurrentlyApplied: false
        }));
        dispatch(setCurrentTip(false));
        handleProceedClick();
        // disable payment tab once amount is paid
        handleBlockSwitch(true);
      } else {
        enqueueSnackbar("Payment Failed..", {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "error",
        });
      }
      handlePayChange('0');
    }
    setIsFormSubmitted("");
  };

  const handleEditClick = () => {
    if (edit) {
      setEdit(false);
    } else {
      setEdit(true);
    }
  };

  const checkPayReceived = () => {
    const dep = depositAmounts ? depositAmounts : depositDetails;

    if (bookingDetail && bookingDetail.status === bookingStatusList.success && balance === 0 && editBooking) { //use balance
      if (dep && dep.balance === 0) {
        return true;
      }
    } else if (payOption === "sms" || payOption === "email") {
      if (editBooking) {
        if (!paymentStatus) {
          return true;
        }
        // to enable checkbox when email payment is done for 2nd payment
        else {
          if (dep && dep.balance === 0) {
            return false;
          }
        }
      } else {
        if (!paymentStatus) {
          return true;
        }
      }
    } else if (payOption === "debit" || payOption === "credit") {
      if (calendarValues.receiptNo === "") {
        return true;
      }
    } else if ((payOption === "" || payOption === "0" || payOption === undefined) && (isFullGCApplied && bookingDetail.paymentDetails.depositAmounts.paymentAmount === 0)) {
      return true;
    }
    // disable if no payment method is selected
    if (payOption === "" || payOption === "0" || payOption === undefined) {
      return true;
    }
    // if payment declined by hardware device
    if (payOption === "emv" && !isEMVTransactionApproved) {
      return true;
    }
    // enable payment
    if (isFullPay && !editBooking) {
      return false;
    }
    return false;
  };

  const handleReceipt = (value: string) => {
    setReceiptNo(value);
    dispatch(updateFormField({
      field: "receiptNo",
      value: value
    }));
  }

  const formatPrice = (num) => {
    return (Math.round(num * 100) / 100).toFixed(2);
  };

  const handleDefaultPayment = () => {
    if (bookingDetail.paymentDetails.status && bookingDetail.paymentDetails.depositDetails.upfrontDepositAmount === 0 && Utils.getBoolean(bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && bookingDetail.paymentDetails.depositAmounts.paidAmount === 0) || (!bookingDetail.paymentDetails.status)) {
      setIsFullPay(true);
      handleFullPayment(true, true);
    }
  };

  // this method is to update booking details and payment details for full payment
  const handleFullPayment = async (isFull: boolean, isDefault?: boolean) => {
    setIsFullPayLoading(true);
    setIsFullPay(isFull);
    // call service fee with no upfront if fullpay
    const updatedBooking = JSON.parse(JSON.stringify(bookingDetail));
    const feePayload = Utils.getFeeCalData(updatedBooking);
    feePayload.items[0].depositDetails.upfrontDepositStatus = !isFull;
    feePayload.items[0].isExtraGuest = false;
    feePayload.items[0].updateAddon = false;
    feePayload.paymentStatus = promoDetails && promoDetails.isPromoApplied ? true : false;
    if (isCurrentTip && !editBooking && updatedBooking.paymentDetails.depositDetails.upfrontDepositAmount == 0 && updatedBooking.paymentDetails.depositDetails.upfrontDepositStatus == true) {
      // handle the case where tip is applied and make full payment checkbox unchecked for upfront 0 deposit
      updatedBooking.paymentDetails.isTipIncluded = false;
      feePayload.items[0].depositAmounts.bookingTotal = updatedBooking.paymentDetails.depositAmounts.bookingTotal - updatedBooking.paymentDetails.depositAmounts.tip;
      feePayload.items[0].depositAmounts.grandTotalWTip = updatedBooking.paymentDetails.depositAmounts.grandTotalWAddon;
      feePayload.items[0].depositAmounts.grandTotalWAddonWTip = updatedBooking.paymentDetails.depositAmounts.grandTotalWAddonWTip - tipAmount;
      feePayload.items[0].depositAmounts.paymentAmount = 0;
      delete feePayload.items[0].depositAmounts.tipTotal;
      delete feePayload.items[0].depositAmounts.tip;
      dispatch(setTipAmount(0));
      dispatch(setCurrentTip(false));
      setPayableAmount(0);
    }
    try {
      const response = await Asf.user.getServiceFeeDetail(feePayload);
      updatedBooking.paymentDetails.depositAmounts = response.serviceFeeDetails[0].depositAmounts;
      updatedBooking.paymentDetails.processingFeeDetails = response.serviceFeeDetails[0].processingFeeDetails;
      if (isFull) {
        updatedBooking.paymentDetails.paymentType = paymentType.full;
      } else {
        updatedBooking.paymentDetails.paymentType = paymentType.partial;
      }
      if (tipAmount) {
        // to update payable amount when check and uncheck happens - new change: getting updated data with tip, only update paymentamount //1714
        // updateTip(updatedBooking, isFull);
        updatedBooking.paymentDetails.depositAmounts.paymentAmount = updatedBooking.paymentDetails.depositAmounts.paymentAmount + tipAmount;
        setPayableAmount(updatedBooking.paymentDetails.depositAmounts.paymentAmount);
      }
      if (updatedBooking.paymentDetails.edit) {
        delete updatedBooking.paymentDetails.edit;
      }
      handleBookingDetails(updatedBooking, false);
      // enable payment method
      getPayAllow(updatedBooking.paymentDetails);
      // set amount for mppg
      // need to check for giftcard promo
      if (isFull) {
        setAmount(updatedBooking.paymentDetails.depositAmounts.grandTotalWAddon);
      } else {
        setAmount(updatedBooking.paymentDetails.depositAmounts.upfront);
      }

      // get outlet payment details on component load
      if (isDefault) {
        getOutletDetail();
      }
    } catch (e) {
      console.log('Errors', e);
    }
    setIsFullPayLoading(false);
  };

  const getHeight = () => {
    let height: string;
    if (editBooking) {
      height = "800px";
    } else {
      height = "740px";
    }
    return height;
  };

  {/**This method is used to update booking's payment status on payment skip */ }
  const handleSkipPayment = async () => {
    console.log('skip payment service fee initiated');
    const updatedBooking = JSON.parse(JSON.stringify(bookingDetail));
    Utils.getFeeCalData(updatedBooking);
    let feePayload = Utils.getFeeCalData(updatedBooking);
    feePayload.items[0].depositDetails.upfrontDepositAmount = 0;
    feePayload.paymentStatus = false;
    feePayload.items[0].isExtraGuest = false;
    try {
      const response = await Asf.user.getServiceFeeDetail(feePayload);
      updatedBooking.paymentDetails.depositAmounts = response.serviceFeeDetails[0].depositAmounts;
      updatedBooking.paymentDetails.processingFeeDetails = response.serviceFeeDetails[0].processingFeeDetails;
      updatedBooking.paymentDetails.status = true;
      if (updatedBooking.paymentDetails.edit) {
        delete updatedBooking.paymentDetails.edit;
      }
      handleBookingDetails(updatedBooking, false);
      console.log('skip payment initiate');
      handlePaymentStatus(updatedBooking.paymentDetails, true);
    } catch (e) {
      console.log('Errors', e);
    }
  };

  const checkGuestOrAddonUpdate = () => {
    let disablePay: boolean = true;
    if (bookingDetail && Object.keys(bookingDetail).length && bookingDetail.paymentDetails) {
      let pay = bookingDetail.paymentDetails;
      if (pay.isAddonUpdate || pay.isExtraGuest) {
        disablePay = false;
      }
    }

    return disablePay;
  }

  const handleConfirmClick = () => {
    setPayOption('');
    handleProceedClick();
  }

  const checkUpfront0 = () => {
    if ((bookingDetail && !bookingDetail.paymentDetails.depositAmounts.paymentAmount || bookingDetail.paymentDetails.depositDetails.upfrontDepositAmount == 0) && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && !editBooking) {
      return true;
    } else if (bookingDetail && !bookingDetail.paymentDetails.depositAmounts.paymentAmount && bookingDetail.paymentDetails.depositAmounts.promoAppliedStatus && !bookingDetail.paymentDetails.depositAmounts.grandTotalWDiscount && !bookingDetail.paymentDetails.depositAmounts.balance) { //fix 1817 - added balance check
      return true;
    }
    return false;
  }

  const canSplitBookingAmount = (): boolean => {
    if (isCurrentSplit) {
      if (currentPerson && Object.keys(currentPerson).length) {
        if (currentPerson.paymentStatus === 1) {
          return true;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
    if (!isSplit || editBooking) {
      return true;
    }
    if (splitPayDetails && Object.keys(splitPayDetails).length && splitPayDetails.isTotalAmountPaid) {
      return true;
    }
    return false;
  };

  const checkPaymentMethod = () => {
    // (!allowPayment && editBooking && (bookingDetail.paymentDetails.depositAmounts.balance === 0 || bookingDetail.paymentDetails.depositAmounts.balance < 0) && bookingDetail.paymentDetails.depositAmounts.paidAmount !== 0 && (checkIsTipAfter() || checkAfterTipPaid())) || checkUpfront0()
    if ((!allowPayment && editBooking && (bookingDetail.paymentDetails.depositAmounts.balance === 0 || bookingDetail.paymentDetails.depositAmounts.balance < 0) && (bookingDetail.paymentDetails.depositAmounts.paidAmount !== 0 || !bookingDetail.paymentDetails.depositAmounts.grandTotalWAddonWTip) && (checkIsTipAfter() || checkAfterTipPaid())) || checkUpfront0()) { //fix 1820 - added grandTotalWAddonWTip for after ma discount
      return true;
    } else if (isFullGCApplied && bookingDetail.paymentDetails.depositAmounts.paymentAmount === 0 && payableAmount === 0) {
      return true;
    }
    return false;
  };

  const disableFullPayment = () => {
    if (gcDetails.isCurrentlyApplied) {
      return true;
    } else if (promoDetails.isPromoApplied) {
      return true;
    } else if (isSplit) {
      return true;
    }

    return false;
  }

  const getDefaultValues = () => {
    if (calendarValues && calendarValues.paymentEmail) {
      return calendarValues.paymentEmail;
    } else if (calendarValues && calendarValues.bookingEmail) {
      return calendarValues.bookingEmail;
    } else if (customerDetails && customerDetails.email) {
      return customerDetails.email || "";
    }
  }

  return (
    <>
      <Box sx={{ position: "relative", height: getHeight() }}>
        <Box sx={{ overflow: "auto", mt: 0, height: height }}>
          {bookingDetail ?
            <>
              <OrderSummary editBooking={editBooking} paymentStatus={paymentStatus} giftCardRedeemed={giftCardRedeemed} isFullPay={isFullPay} />
              {bookingDetail.serviceConfigId && !showPaymentGateway ?
                <PromoCodePricing booking={bookingDetail} editBooking={editBooking} updateBookingDetails={updateBookingDetails} showPaymentGateway={showPaymentGateway} customerValues={customerDetails} updatePromoStatus={updatePromoStatus} isFullPay={isFullPay} setPayableAmount={setPayableAmount} />
                : null}
              {((!allowPayment && (editBooking && bookingDetail.paymentDetails.depositAmounts.balance === 0)) || (showPaymentGateway)) ? null :
                <GiftCardPricing booking={bookingDetail} updateBookingDetails={updateBookingDetails} editBooking={editBooking} selectedTheme={selectedTheme} setConfirmPay={setConfirmPay} isFullPay={isFullPay} handleAllowPayment={(val) => setFullGCApplied(val)} />
              }
              {canSplitBookingAmount() ? <>
                {!isFullPay && !editBooking && upfront0(bookingDetail) ? null : //fix 1897 - passed param in upfront0
                  <TippingPricing handleConfirm={() => updateTip()} isEMV={isEMV} handlePayChange={handlePayChange} />}
              </> : null}
              {editBooking && !bookingDetail.splitPayment && !isCurrentSplit && bookingDetail.status !== bookingStatusList.holding && !gcDetails.isGCApplied && !(isDatacapGateway && showPaymentGateway) && //fix 1862 - remove outletid, 1873 - hide ma for split, hide when datacap form visible
                <ManualAdjustmentPricing payableAmount={payableAmount} updateTip={updateTip} />
              }
              {!showPaymentGateway &&
                <>
                  <SplitPayment getServiceFee={getServiceFee} editBooking={editBooking} isFullPay={isFullPay} />
                  {isSplit && <SplitDetail payableAmount={bookingDetail.paymentDetails.depositAmounts.paymentAmount} />}
                </>}
              {
                payOption === 'emv' && (
                  <EMVTransaction
                    payableAmount={payableAmount}
                    setPayableAmount={setPayableAmount}
                    booking={bookingDetail}
                    setShowPopup={setShowPopup}
                    isFullPay={isFullPay}
                    promoResponse={promoResponse}
                    handleShow={(val) => setShowPaymentGateway(val)}
                    navigateStepperTab={navigateStepperTab}
                    editBooking={editBooking}
                    getServiceFee={getServiceFee}
                    setEMVTransactionApproved={setEMVTransactionApproved}
                    handleBookingDetails={handleBookingDetails}
                    resetPayment={() => handlePayChange('0')}
                    handleBlockSwitch={handleBlockSwitch}
                    paymentType={payType}
                  />
                )
              }
              {showPaymentGateway ? (
                <ProcessPayment
                  handleShow={(val) => setShowPaymentGateway(val)}
                  showZipCode={outletDetail && outletDetail.showZipCode || false}
                  booking={bookingDetail}
                  amount={amount}
                  editBooking={editBooking}
                  getServiceFee={getServiceFee}
                  handleAllowPayment={(val) => setAllowPayment(val)}
                  handleBlockSwitch={handleBlockSwitch}
                  promoResponse={promoResponse}
                  giftCardRedeemed={giftCardRedeemed}
                  isGiftCardApplied={gcDetails.isGCApplied}
                  giftCardResponse={giftCardResponse}
                  navigateStepperTab={navigateStepperTab}
                  showPopup={showPopup}
                  setShowPopup={setShowPopup}
                  isFullPay={isFullPay}
                  payableAmount={payableAmount}
                  setPayableAmount={setPayableAmount}
                  paymentMethod={payOption}
                  getReservationDetails={getReservationDetails}
                  setConfirmPay={setConfirmPay}
                  isTipAfterMa={isTipAfterMa}
                  handleBookingDetails={handleBookingDetails}
                  paymentType={payType}
                  // Datacap: render card form below payment method dropdown
                  renderCardFormExternally={isDatacapGateway}
                  onDatacapHandlerReady={handleDatacapPaymentReady}
                />
              ) : null}
            </>
            : null}
          {!editBooking && !showPaymentGateway && isUpfrontBooking ?
            <Grid item md sx={{ mx: 2, mt: 1 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    onChange={(e) => handleFullPayment(e.currentTarget.checked)}
                    name="fullPayment"
                    color="primary"
                    checked={isFullPay}
                    value={isFullPay}
                  />
                }
                label="Make Full Payment"
                disabled={disableFullPayment()}
              />
            </Grid>
            : null}
          {isSplit && isCurrentSplit ?
            <SplitPaymentHandler
              allowPayment={allowPayment}
              editBooking={editBooking}
              payOption={payOption}
              handlePayOption={handlePayChange}
              getPaymentReq={getPaymentReq}
              handleProceedClick={handleProceedClick}
              showPaymentGateway={showPaymentGateway}
              isFullPay={isFullPay}
              getReservationDetails={getReservationDetails}
              receiptNo={receiptNo}
              setReceiptNo={setReceiptNo}
              handleChange={handleChange}
              handleBlockSwitch={handleBlockSwitch}
              handleBookingDetails={handleBookingDetails}
            />
            :
            <>
              <Grid item sx={{ mx: 2, mt: 2 }}>
                <Typography variant="body1" color="textPrimary">
                  Choose a Payment Method
                </Typography>
              </Grid>
              <Grid item md={12} sx={{ m: 2 }}>
                <TextField
                  fullWidth
                  onChange={(e) => { e.target.value === 'emv' && !isCurrentTip ? handleTip(e.target.value) : handlePayChange(e.target.value) }} //fix 1861
                  select
                  SelectProps={{ native: true }}
                  value={calendarValues.paymentMethod}
                  name="paymentMethod"
                  variant="outlined"
                  defaultValue={calendarValues.paymentMethod}
                  disabled={checkPaymentMethod()}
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
              {payOption === "sms" ? (
                <>
                  <Grid md={12} sx={{ m: 2, mb: 1 }} item>
                    <TextField
                      fullWidth
                      onChange={(e) => handlePhoneNum(e)}
                      variant="outlined"
                      label="Contact Number"
                      name="paymentPhone"
                      defaultValue={
                        !editBooking
                          ? calendarValues.paymentPhone
                          : customerDetails.phone
                      }
                      disabled={!edit}
                    />
                  </Grid>
                  {!editBooking ||
                    (handleSendPaymentLink) ? (
                    <Grid container md={12} sx={{ mb: "20px" }}>
                      <Grid item sx={{ ml: 2 }}>
                        <Button
                          color="primary"
                          variant="text"
                          type="button"
                          onClick={handlePaymentLink}
                        >
                          Send Link
                        </Button>
                      </Grid>
                      <Grid item sx={{ ml: "26px" }}>
                        <Button
                          color="primary"
                          variant="text"
                          type="button"
                          onClick={handleEditClick}
                        >
                          Edit Contact
                        </Button>
                      </Grid>
                    </Grid>
                  ) : null}
                </>
              ) : null}
              {payOption === "email" ? (
                <>
                  <Grid md={12} item sx={{ m: 2, mb: 1 }}>
                    <TextField
                      fullWidth
                      onChange={(e) => handleEmail("paymentEmail", e.target.value)}
                      variant="outlined"
                      label="Email ID"
                      defaultValue={() => getDefaultValues()}
                      disabled={!edit}
                      value={calendarValues.paymentEmail}
                    />
                  </Grid>
                  {!editBooking ||
                    (handleSendPaymentLink) ? (
                    <Grid container md={12} sx={{ mb: "20px" }}>
                      <Grid item sx={{ ml: 2 }}>
                        <Button
                          color="primary"
                          variant="text"
                          type="button"
                          onClick={handlePaymentLink}
                        >
                          Send Link
                        </Button>
                      </Grid>
                      <Grid item sx={{ ml: "26px" }}>
                        <Button
                          color="primary"
                          variant="text"
                          type="button"
                          onClick={handleEditClick}
                        >
                          Edit Email
                        </Button>
                      </Grid>
                    </Grid>
                  ) : null}
                </>
              ) : null}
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
              {payOption === "debit" || payOption === "credit" ? (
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
            </>}
        </Box>
        {/* Datacap Card Form / Saved Card - positioned at bottom, full width */}
        {payOption === "mppg" && isDatacapGateway && datacapHandler ? (
          <Box
            sx={{
              position: 'absolute',
              bottom: 8,
              left: 0,
              right: 0,
              height: `${datacapUIHeight}px`,
              px: 2,
              pt: 1,
              zIndex: 10,
              backgroundColor: 'background.paper',
              borderTop: '1px solid',
              borderColor: 'divider'
            }}
          >
            {/* Show Saved Card Button if available and user hasn't chosen new card */}
            {showSavedCard && savedCardData && datacapSavedCardHandler && !useNewCard ? (
              <SavedCardButton
                cardType={savedCardData.cardType || ''}
                last4={savedCardData.last4 || ''}
                maskedPAN={savedCardData.maskedPAN || ''}
                amount={payableAmount}
                isLoading={datacapLoading}
                onPayWithSavedCard={datacapSavedCardHandler}
                onUseNewCard={() => setUseNewCard(true)}
              />
            ) : (
              <DatacapCardForm
                amount={payableAmount}
                isLoading={datacapLoading}
                onSubmit={datacapHandler}
                showZipCode={outletDetail && outletDetail.showZipCode || false}
                showSavedCardOption={showSavedCard && savedCardData && datacapSavedCardHandler && useNewCard}
                onUseSavedCard={() => setUseNewCard(false)}
              />
            )}
          </Box>
        ) : null}
        {!showPaymentGateway && !isCurrentSplit ? (
          <>
            <Divider flexItem />
            {payOption === "email" ||
              payOption === "sms" ||
              payOption === "mppg" ? (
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
                  {bookingDetail.status === "" || bookingDetail.status === bookingStatusList.wait ? (
                    <Button
                      color="primary"
                      variant="text"
                      onClick={getReservationDetails}
                      type="button"
                    >
                      Check Payment Status
                    </Button>
                  ) : (
                    <Typography color="textSecondary">{`Payment Status - ${bookingDetail.status}`}</Typography>
                  )}
                </Grid>
                <Grid item>
                  {!paymentStatus ? (
                    <RefreshIcon
                      color="primary"
                      className={startRefresh ? "refresh-start" : null}
                      sx={{ ml: "6px" }}
                      cursor="pointer"
                      onClick={getReservationDetails}
                    />
                  ) : (
                    <>
                      {bookingDetail.status === "failed" ? (
                        <CloseIcon color="primary" />
                      ) : (
                        <CheckIcon color="primary" sx={{ ml: "6px" }} />
                      )}
                    </>
                  )}
                </Grid>
              </Grid>
            ) : null}
            {isSplit && isCurrentSplit ?
              <SplitPaymentHandler
                allowPayment={allowPayment}
                editBooking={editBooking}
                payOption={payOption}
                getPaymentReq={getPaymentReq}
                handleProceedClick={handleProceedClick}
                showPaymentGateway={showPaymentGateway}
                isFullPay={isFullPay}
                getReservationDetails={getReservationDetails}
                receiptNo={receiptNo}
                setReceiptNo={setReceiptNo}
                handleChange={handleChange}
                handleBlockSwitch={handleBlockSwitch}
                handleBookingDetails={handleBookingDetails}
              />
              :
              <>
                <FormControlLabel
                  control={
                    <Checkbox
                      onChange={() => handleConfirm()}
                      name="paymentReceived"
                      color="primary"
                      checked={confirmPay}
                      value={confirmPay}
                      disabled={checkPayReceived() && (checkIsTipAfter() || checkAfterTipPaid(true))}
                    />
                  }
                  sx={{
                    ml: "10px",
                    mr: 2,
                    my: 1,
                    position: "absolute",
                    bottom: 40,
                  }}
                  label="Payment Received"
                />
                {editBooking === false ? (
                  <>
                    <Divider flexItem sx={{ position: "absolute", bottom: 30 }} />
                    <Grid
                      textAlign="center"
                      md={12}
                      sx={{ px: 2, position: "absolute", bottom: 0, width: "100%" }}
                    >
                      {skipPayment && !paymentStatus ?
                        <Button
                          color="primary"
                          size="large"
                          style={{ width: "100%" }}
                          // sx={{ px: 2, py: 0}}
                          type="button"
                          variant="contained"
                          // onClick={handleSkipPayment}
                          onClick={handleConfirmClick}
                        >
                          Skip Payment & Proceed
                        </Button>
                        :
                        <LoadingButton
                          color="primary"
                          disabled={((bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.upfront === 0) ? false : !confirmPay)}
                          size="large"
                          style={{ width: "100%" }}
                          // sx={{ px: 2, py: 0}}
                          type="button"
                          variant="contained"
                          onClick={
                            payOption === "email" ||
                              payOption === "sms" ||
                              payOption === "mppg"
                              ? handleConfirmClick
                              : handlePaymentStatus
                          }
                          pending={isFormSubmitted === "pay"}
                        >
                          Confirm
                        </LoadingButton>}
                    </Grid>
                  </>
                ) : (
                  <>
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
                        disabled={!confirmPay}
                        // commented to support gift card 
                        // disabled={!confirmPay || !allowPayment}
                        onClick={payOption === "email" || payOption === "sms" || payOption === "mppg" ? handleConfirmClick : proceedToSecondPayment}
                        pending={isFormSubmitted === "pay" || isFormSubmitted === "apply"}
                      >
                        Confirm
                      </LoadingButton>
                    </Grid>
                  </>
                )}
              </>
            }
          </>
        ) : null}
      </Box>
    </>
  );
};

export default PaymentTab;