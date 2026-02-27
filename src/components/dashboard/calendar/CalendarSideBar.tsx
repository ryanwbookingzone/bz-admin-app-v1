import { FC, useState, useRef, ChangeEvent, useEffect } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import moment from 'moment-timezone';
import useSettings from 'src/hooks/useSettings';
import { bookingStatusColor, bookingStatusList, defaultGC, externalPalette } from 'src/constants';
import {
  Box,
  Typography,
  Grid,
  Divider,
  Tabs,
  Tab,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Alert,
  Button,
  AlertTitle,
  Skeleton,
  Card
} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import PaymentTab from './PaymentTab';
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import { useSnackbar } from 'notistack';
import { useDispatch, useSelector } from '../../../store';
import { Asf } from 'src/services';
import { setAddonAlertData, setAdminHost, setBookingData, setBookingDetail, setBookingItem, setGCDetails, setPlanQuestions } from '../../../slices/calendar';
import { defaultRegion } from 'src/constants';
import { Utils } from 'src/services/Utils';
import CustomerDetail from './CustomerDetail';
import BookingSummary from './BookingSummary';
import { checkPrinterConfig, StarWebBuilderLayout } from 'src/utils/printUtils';
import { updateState, setIsPaymentRefresh, setCustomerDetails } from '../../../slices/calendar';
import BookingsDialog from 'src/components/common/BookingsDialog';
import BookingDetail from 'src/pages/bookings/BookingDetail';
import Popup from './Popup';
import { setCurrentPerson, setCurrentSplit, setCurrentSplitIndex, setCurrentSplitTip, setCurrentTip, setCurrentSplitPaid, setIsEdit, setIsSplit, setOpenTipForm, setSplitPayDetails, setSplitTipAmount, setTipAmount, setTipBeforeGC } from 'src/slices/payment';
import { splitPaymentJson } from 'src/utils/ServicesJson';
import { checkForAdminHost, convertISOToTimestamp, getAddReservationRequest, getNavigationDetails } from 'src/pages/calendar/bookingUtils';
import { updateFormField } from 'src/slices/calendarForm';
import LogRocket from 'logrocket';

const iniValues = {
  paymentMethod: '',
  paymentReceived: false,
  paymentType: '',
  receiptNo: '',
  submit: null
};

const tabs = [
  { label: 'Detail', value: 'customer' },
  { label: 'Payment', value: 'payment' },
  { label: 'Summary', value: 'booking' }
];

const editTabs = [
  { label: 'Detail', value: 'customer' },
  { label: 'Payment', value: 'payment' },
  { label: 'Summary', value: 'booking' },
  { label: "Edit", value: 'edit' }
];

// Add new skeleton component
const CalendarSideBarSkeleton: FC = () => (
  <Box width="100%" sx={{ m: 1, border: 1, borderColor: '#676666', borderRadius: 1, boxShadow: 1, height: '885px', p: 2 }}>
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
      <Skeleton variant="circular" width={24} height={24} />
    </Box>
    <Skeleton variant="rectangular" width="100%" height={40} sx={{ mb: 2 }} />
    <Box sx={{ width: '100%', mb: 2 }}>
      <Skeleton variant="rectangular" width="100%" height={48} />
    </Box>
    <Box sx={{ p: 2 }}>
      <Skeleton variant="rectangular" width="100%" height={600} />
    </Box>
  </Box>
);

const CalendarSideBar: FC<any> = (props) => {
  const {
    onClose,
    updateBookingDetails,
    setOpenSidebar,
    handleBookingList,
    outletId,
    handleDateChange,
    calendarEvent,
    range,
    onstartTimeChange,
    businessId,
    getPlanTimeSlots,
    handleCheckIn,
    sidebarLoading
  } = props;

  const {
    bookingData,
    bookingItem,
    bookingDetail,
    edit,
    status: checkIn,
    venueResource,
    selOutlet: outletDetail,
    openAddon,
    timeSlots,
    date,
    gcDetails,
    isPaymentRefresh,
    isMobile,
    addonAlertData,
    planQuestions
  } = useSelector((state) => state.calendar);

  const dispatch = useDispatch();
  const { settings } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const calendarValues = useSelector((state) => state.calendarForm);
  const logSessionUrlRef = useRef<string | null>(null);
  const [currentTab, setCurrentTab] = useState<string>(edit ? 'booking' : 'customer');
  const [count, setCount] = useState<number>(0);
  const [status, setStatus] = useState<string>('Not check-in');
  const [openDialog, setOpenDialog] = useState(false);
  const [notification, setNotification] = useState(false);
  const formRef = useRef(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const { isCurrentTip, isCurrentSplit, splitPayDetails, currentPerson, tipAmount } = useSelector((state) => state.payment);
  let region = outletDetail.region;
  const [booking, setBooking] = useState<any>({});
  const [custDetails, setCustDetails] = useState<any>();
  const [bookingId, setBookingId] = useState<string>('');
  const [serviceCat, setServiceCat] = useState<string>('');
  const [totalAmt, setTotalAmt] = useState<number>();
  const [currentVenue, setCurrentVenue] = useState<any>([]);
  const [counter, setCounter] = useState<number>(0);
  const [isFormSubmitted, setIsFormSubmitted] = useState<string>('');
  const [payAllow, setPayAllow] = useState(false);
  const [hrs, setHrs] = useState<any>();
  const [mins, setMins] = useState<any>();
  const [bookingStartTime, setBookingStartTime] = useState<any>();
  const [availableResources, setAvailableResources] = useState<any>();
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);
  const [bookingState, setBookingState] = useState<string>('');
  const [openAddonPopover, setOpenAddonPopover] = useState<boolean>(false);
  const [isRefund, setIsRefund] = useState<boolean>(false);
  const [newTimings, setNewTimings] = useState<any>({ start: 0, end: 0, date: 0 });
  const [currentSession, setCurrentSession] = useState<number>();
  const [isPending, setIsPending] = useState<number>(-1);
  const [blockSwitch, setBlockSwitch] = useState<boolean>(false);
  const [openInProgressDialog, setopenInProgressDialog] = useState(false);
  const [isUpdateError, setIsUpdateError] = useState<string>('');
  const [openPrinterDialog, setOpenPrinterDialog] = useState(false);
  const [openBookingDialog, setOpenBookingDialog] = useState(false);
  const [cancelReservation, setCancelReservation] = useState(false);
  const [blockPayment, setBlockPayment] = useState(false);
  const [openTipRemovePopup, setOpenTipRemovePopup] = useState(false);
  const [customerValues, setCustomerValues] = useState(calendarValues);
  const [showPopup, setShowPopup] = useState({ type: "", message: "", isOpen: false });
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const sidebarWidth = isMobile ? "700px" : "100%";

  useEffect(() => {
    setCustomerValues(calendarValues);
  }, [calendarValues]);

  useEffect(() => {
    setSelectedTheme(settings.theme);
  }, [settings.theme]);

  // LogRocket session lifecycle for this component
  // useEffect(() => {
  //   try {
  //     LogRocket.startNewSession();
  //     console.log('LogRocket session started');
  //   } catch (e) {
  //     console.log('LogRocket error', e);
  //   }
  //   LogRocket.getSessionURL((sessionURL) => {
  //     console.log('LogRocket session URL', sessionURL);
  //     logSessionUrlRef.current = sessionURL;
  //     LogRocket.log('CalendarSideBar session started', {
  //       sessionURL
  //     });
  //   });

  //   return () => {
  //     LogRocket.getSessionURL((sessionURL) => {
  //       console.log('LogRocket session URL', sessionURL);
  //       LogRocket.log('CalendarSideBar session ended', {
  //         sessionURL
  //       });
  //     });
  //     try {
  //       // rotate to a fresh session so this one is finalized
  //       LogRocket.startNewSession();
  //       console.log('LogRocket session started');
  //     } catch (e) {
  //       console.log('LogRocket error', e);
  //     }
  //   };
  // }, []);

  useEffect(() => {
    setBooking(bookingDetail);
    if (bookingDetail && Object.keys(bookingDetail).length && serviceCat !== bookingDetail.serviceCategory) {
      setServiceCat(bookingDetail.serviceCategory);
    }
  }, [bookingDetail]);

  useEffect(() => {
    console.log('addonAlertData', addonAlertData);
  }, [addonAlertData])

  useEffect(() => {
    if (bookingDetail && Object.keys(bookingDetail).length && (Utils.getBoolean(bookingDetail.sessionStatus) || Utils.getBoolean(bookingDetail.isPackageSession)) && timeSlots) {
      timeSlots.map((t, index) => {
        if (t.startTimeStamp === bookingDetail.start) {
          setCurrentSession(index);
        }
      });
    }
  }, [timeSlots]);

  // Add effect to handle initial loading
  useEffect(() => {
    const initializeData = async () => {
      setIsInitialLoading(true);
      try {
        // if (edit && bookingDetail && bookingDetail.date) {
        //   await handleDateChange(new Date(bookingDetail.date));
        // }
        if (venueResource) {
          dispatch(updateState('venueResource', venueResource))
        }
        if (openAddon) {
          setOpenAddonPopover(openAddon);
        }
        if (bookingDetail && bookingDetail.start) {
          const start = bookingDetail.start;
          const val1 = moment(start).format(); //d
          const val = moment(start).tz(region ? region : defaultRegion).format('hh:mm A');
          const date1 = moment(date).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
          const parts = val1.slice(0, -1).split('T'); //d
          const startTime = moment(`${date1} ${val}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);

          setHrs(startTime.hour());
          setMins(startTime.minute());
          console.log('hour', startTime.hour(), 'min', startTime.minute());
          setBookingStartTime(startTime.toISOString()); //t
        }
        // Add small delay to prevent flash
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error('Error initializing data:', error);
      }
      setIsInitialLoading(false);
    };

    initializeData();
  }, []);

  const handleTabsChange = (event: ChangeEvent<{}>, value: string): void => {
    setOpenAddonPopover(false);
    if (value === 'edit' && isCurrentTip) {
      setOpenTipRemovePopup(true);
    } else {
      setCurrentTab(value);
      if (value === 'customer') {
        setOpenBookingDialog(true);
      }
    }
  };

  const handleAddonPayment = (value: string) => {
    setCurrentTab(value);
    setOpenAddonPopover(false);
  };

  useEffect(() => {
    console.log('bookingDetail', bookingDetail);
    if (edit) {
      dispatch(setGCDetails(defaultGC));
      if (bookingDetail && Object.keys(bookingDetail).length) {
        setBooking(bookingDetail);
        bookingDetail.checkIn ? setStatus('Checked In') : setStatus('Not Check-in');
        setServiceCat(bookingDetail?.serviceCategory);
        let tempCust = JSON.parse(JSON.stringify(bookingDetail.customerDetails));
        tempCust.phone = formatPhoneNumber(tempCust.phone);
        tempCust.paymentType = bookingDetail.paymentDetails.payment;
        tempCust.paymentReceived = true;

        //reset payment details in UI
        if (isCurrentTip) {
          console.log("no change");
        }
        if (!isPaymentRefresh) {
          // waitlist booking: 2nd payment
          if (edit && bookingDetail.status === bookingStatusList.wait) {
            tempCust.paymentMethod = "";
            tempCust.paymentType = "";
            tempCust.paymentReceived = false;
            setCurrentTab('customer');
          }
          // initiated/holding/pending booking: 2nd payment
          else if ((bookingDetail.status !== bookingStatusList.success && bookingDetail.paymentDetails.depositAmounts.balance !== 0) || bookingDetail.status === bookingStatusList.holding) {
            tempCust.paymentMethod = "";
            tempCust.paymentType = "";
            tempCust.paymentReceived = false;
            setCurrentTab('payment');
          }
          // initiated/holding/pending booking: 2nd payment after GC is applied
          else if (edit && bookingDetail && gcDetails.isGCApplied && (bookingDetail.status !== bookingStatusList.success)) {
            if (bookingDetail.status === bookingStatusList.inProgress || bookingDetail.status === bookingStatusList.done && bookingDetail.paymentDetails.depositAmounts.balance === 0 && bookingDetail.paymentDetails.depositAmounts.paidAmount === bookingDetail.paymentDetails.depositAmounts.grandTotalWAddonWTip) {
              setCurrentTab('booking');
            }

          } else {
            setCurrentTab('booking');
          }
          if (!bookingDetail.serviceConfigId) {
            setCurrentTab('booking');
          }
          setCustDetails(tempCust);
          setInitialValues(tempCust);
          setBookingId(bookingDetail.bookingId);
          console.log('booking item =', booking.items);
        }
      }
    } else {
      if (bookingDetail && Object.keys(bookingDetail).length) {
        setBooking(bookingDetail);
        setServiceCat(bookingDetail?.serviceCategory);
      } else if (bookingData && count > 0) {
        setServiceCat(bookingData?.items[0]?.serviceCategory);
      } else if (bookingData && !edit) {
        if (bookingData.items && bookingData.items.length && bookingData.items[0].paymentDetails && bookingData.items[0].paymentDetails.depositAmounts.upfront === 0) {
          dispatch(updateFormField({
            field: 'paymentMethod',
            value: ""
          }));
          dispatch(updateFormField({
            field: 'paymentType',
            value: ""
          }));
          dispatch(updateFormField({
            field: 'paymentReceived',
            value: false
          }));
        }
      }
    }
  }, [serviceCat, status]);

  useEffect(() => {
    console.log('update venue');
  }, [currentVenue, venueResource]);

  useEffect(() => {
    if (checkIn !== '') {
      setStatus(checkIn);
    }
  }, [status]);

  const resetTipReduxState = () => {
    dispatch(setCurrentTip(false));
    dispatch(setTipAmount(null));
    dispatch(setCurrentSplitTip(false));
    dispatch(setSplitTipAmount(null));
    dispatch(setOpenTipForm(false)); //fix 1868
    dispatch(setTipBeforeGC(false));
    dispatch(setCurrentSplitPaid(false));
  }

  const handleCancelClick = (type, status?: string) => {
    // onClose(true);
    if (type === 'button') {
      if (status === bookingStatusList.inProgress) {
        setopenInProgressDialog(true);
      } else {
        if (bookingDetail.status !== bookingStatusList.wait) {
          setNotification(true);
        }
        setOpenDialog(true);
      }
    } else if (type === 'icon') {
      if (currentTab === 'payment' && !bookingDetail.paymentDetails.status && edit === false) {
        setOpenDialog(true);
        dispatch(setIsSplit(false));
        dispatch(setIsEdit(false));
        dispatch(setCurrentSplit(false));
        dispatch(setCurrentSplitIndex(-1));
        resetTipReduxState();
        onClose();
      } else {
        setOpenSidebar(false);
        dispatch(updateState('openAddon', false));
        dispatch(setIsPaymentRefresh(false));
        dispatch(setCurrentSplit(false));
        dispatch(setCurrentSplitIndex(-1));
        resetTipReduxState();
        dispatch(setIsSplit(false));
        dispatch(setIsEdit(false));
        onClose();
        dispatch(updateState('edit', false))
      }
    }
  };

  const handleConfirm = (cancelButtonFlag: boolean) => {
    handleCancelReservation(cancelButtonFlag);
    setOpenDialog(false);
    setOpenSidebar(false);
    dispatch(setIsSplit(false));
    dispatch(setIsEdit(false));
    dispatch(setCurrentSplit(false));
    dispatch(setCurrentSplitIndex(-1));
    resetTipReduxState();
    dispatch(setSplitPayDetails({ splitPayments: [splitPaymentJson] }));
    dispatch(setCurrentPerson({}));
    onClose();
    dispatch(updateState('edit', false));
    dispatch(setIsPaymentRefresh(false));
  };

  const handleCancel = () => {
    setNotification(false);
    setOpenDialog(false);
    dispatch(setIsSplit(false));
    dispatch(setIsEdit(false));
    dispatch(setCurrentSplit(false));
    resetTipReduxState();
    dispatch(setSplitPayDetails({ splitPayments: [splitPaymentJson] }));
    dispatch(setCurrentPerson({}));
    dispatch(setCurrentSplitIndex(-1));
    onClose();
  };

  const handleForceClose = () => {
    setOpenDialog(false);
    setOpenSidebar(false);
    dispatch(setCurrentSplit(false));
    resetTipReduxState();
    dispatch(setIsSplit(false));
    dispatch(setIsEdit(false));
    onClose();
    dispatch(setSplitPayDetails({ splitPayments: [splitPaymentJson] }));
    dispatch(setCurrentPerson({}));
    dispatch(updateState('edit', false));
    handleBookingList(outletId);
    dispatch(setIsPaymentRefresh(false));
    dispatch(setCurrentSplitIndex(-1));
  };

  const handleProceedClick = () => {
    if (currentTab === 'customer') {
      if (openAddon) {
        getServiceFee();
      } else if (edit && bookingDetail.waitId && !bookingDetail.bookingId) {
        handleLockVenue(bookingDetail);
      } else {
        // handleLockVenue();
        getServiceFee();
      }
    } else if (currentTab === 'payment') {
      setIsFormSubmitted('pay');
      setCount(count + 1);
      setCurrentTab('booking');
      enqueueSnackbar('Booking Successful !', {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      handleBookingList(outletId);
      setIsFormSubmitted('');
      dispatch(setGCDetails(defaultGC));
      // open receipt print dialog if outlet has printer config
      if (checkPrinterConfig(outletDetail)) {
        setOpenPrinterDialog(true);
      }
      if (isCurrentSplit) {
        if (splitPayDetails && splitPayDetails.isTotalAmountPaid) {
          dispatch(setCurrentSplit(false));
        } else {
          if (!!currentPerson) {
            const tempPerson = JSON.parse(JSON.stringify(currentPerson));
            tempPerson.paymentMethod = '';
            dispatch(setCurrentPerson(tempPerson));
          }
        }
      }
    }
  };

  const handleStepperNavigation = (value: string) => {
    if (value === 'booking' && checkPrinterConfig(outletDetail)) {
      setOpenPrinterDialog(true);
      handleBookingList(outletId);
    }
    setCurrentTab(value);
  }

  const handleChipClick = (val) => {
    if (currentVenue.length) {
      const index = currentVenue.findIndex((ven) => val.id === ven.id || val === ven.id);
      if (index === -1) {
        if (currentVenue.length < bookingDetail.venueServiceCount) {
          if (val.id) {
            setCurrentVenue([...currentVenue, val]);
          } else {
            const venue = bookingDetail.venueList && bookingDetail.venueList.find((ven) => ven.id === val);
            setCurrentVenue([...currentVenue, venue]);
          }
        }
      } else {
        currentVenue.splice(index, 1);
        setCurrentVenue(currentVenue);
      }
    } else {
      if (val.id) {
        setCurrentVenue([...currentVenue, val]);
      } else {
        const venue = bookingDetail.venueList && bookingDetail.venueList.find((ven) => ven.id === val);
        setCurrentVenue([...currentVenue, venue]);
      }
    }
    setCounter(counter + 1);
  };

  function formatPhoneNumber(value) {
    if (!value) return value;
    value = value.toString();
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(
      3,
      6
    )}-${phoneNumber.slice(6, 10)}`;
  };

  const handleBookingDetails = (detail: any, payRefreshFlag?: boolean) => {
    setBooking(detail);
    dispatch(setBookingDetail(detail));
    dispatch(setIsPaymentRefresh(payRefreshFlag ? payRefreshFlag : false));
  };

  const handleTabNavigation = (tempBooking) => {
    let tabDetails = getNavigationDetails(tempBooking, count, currentTab, edit);
    const { counter, nextTab, isHandleBookingList } = tabDetails;

    setCount(counter);
    setCurrentTab(nextTab);
    if (isHandleBookingList) {
      handleBookingList(outletId);
    }
  };

  const handleCreateReservation = async (lockResponse, type?: string) => {
    setIsFormSubmitted('create');
    try {
      let response;
      let bookingRequest = getAddReservationRequest(lockResponse, planQuestions, customerValues);
      if (type && type === bookingStatusList.wait) {
        bookingRequest.items[0].resourceIds = [];
        response = await Asf.user.addWaitlist(bookingRequest);
      } else {
        response = await Asf.user.createReservation(bookingRequest);
      }
      if (response.status && (response.status === 400 || response.status === 404)) {
        enqueueSnackbar(response && response.message ? response.message : "Oops! Something went wrong.", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error'
        });
        return;
      }
      if (planQuestions && planQuestions.length) {
        let quesReq = {
          bookingId: response.data.bookings[0].bookingId,
          outletId: response.data.bookings[0].outletId,
          sessionId: response.data.bookings[0].sessionId,
          items: [
            {
              itemId: response.data.bookings[0].itemId,
              answers: planQuestions
            }
          ]
        }
        const updateQues = await Asf.user.updateBookingAnswers(quesReq);
        dispatch(setPlanQuestions([]));
      }
      setBooking(response.data.bookings[0]);
      setBookingId(response.data.bookingId);
      setCustomerValues(response.data.bookings[0].customerDetails);
      dispatch(setCustomerDetails(response.data.bookings[0].customerDetails));
      dispatch(setBookingDetail(response.data.bookings[0]));
      handleTabNavigation(bookingRequest);
    } catch (error) {
      console.log('Errors', error);
      enqueueSnackbar(error && error.message ? error.message : "Oops! Something went wrong.", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
    setIsFormSubmitted('');
  };

  const updateResources = (tempBooking) => {
    let venArray = [];
    currentVenue && currentVenue.map((venue) => {
      venArray.push(venue.id);
    })
    tempBooking.resourceIds = venArray;
    tempBooking.venueList = currentVenue;
    handleBookingDetails(tempBooking);
  };

  const handleBookingStatus = (tempBooking) => {
    let status: string = tempBooking.status;
    let color: string = tempBooking.backgroundColor;

    if (tempBooking.paymentDetails.depositAmounts && tempBooking.paymentDetails.depositAmounts.balance > 0) {
      status = bookingStatusList.initiated;
      color = bookingStatusColor.initiated;
    } else if (tempBooking.paymentDetails.depositAmounts && tempBooking.paymentDetails.depositAmounts.balance === 0 && !tempBooking.resourceIds.length) {
      status = bookingStatusList.pending;
      color = bookingStatusColor.pending;
    } else if (tempBooking.paymentDetails.depositAmounts && tempBooking.paymentDetails.depositAmounts.balance === 0 && !tempBooking.resourceIds.length) {
      status = bookingStatusList.success;
      color = bookingStatusColor.success;
    }

    return { status, color };
  };

  const checkVenueUpdate = (tempBooking) => {
    let resourceFlag = false;
    let currentResources = [];
    let mergedResources = [];
    let newResources = [];
    currentVenue && currentVenue.forEach((venue) => {
      currentResources.push(venue.id);
    });
    if (bookingDetail.resourceIds && bookingDetail.resourceIds.length) {
      mergedResources = [...currentResources, ...bookingDetail.resourceIds];
    } else {
      mergedResources = currentResources;
      tempBooking.resourceIds = [];
    }
    newResources = Array.from(new Set(mergedResources));
    if (bookingDetail.status === bookingStatusList.wait) {
      resourceFlag = true;
    } else if ((!bookingDetail.adminAutoAssignStatus || !bookingDetail.pwaAutoAssignStatus) && currentResources.length) {
      resourceFlag = true;
    } else if (newTimings && (newTimings.start !== 0 && newTimings.start !== bookingDetail.start)) {
      resourceFlag = true;
    } else if (newResources.length === currentResources.length || newResources.length === bookingDetail.resourceIds.length) {
      resourceFlag = false;
    } else {
      resourceFlag = true;
    }

    return resourceFlag;
  };

  const checkCustomerUpdate = (formValues) => {
    let customerUpdate = false;
    let updatedJson: any = {};
    if (JSON.stringify(bookingDetail.customerDetails) !== JSON.stringify(formValues)) {
      customerUpdate = true;
      formValues.phone = stripValues(formValues.phone);
    }
    if (customerUpdate) {
      updatedJson.customerDetails = formValues;
      updatedJson.title = formValues.name;
    }

    return customerUpdate;
  };

  const checkAdditionalGuestUpdate = (tempBooking) => {
    let updatedJson: any = {};
    if (tempBooking.paymentDetails.isExtraGuest) {
      updatedJson.paymentDetails = tempBooking.paymentDetails;
      // get booking status
      const states = handleBookingStatus(tempBooking);
      updatedJson.status = states.status;
      updatedJson.backgroundColor = states.color;
      updatedJson.guests = tempBooking.guests;
    }

    return updatedJson;
  };

  const handleUpdateRequest = (tempBooking: any) => {
    // check venue update
    let resourceFlag = checkVenueUpdate(tempBooking);
    // check customer update
    let customerUpdate = checkCustomerUpdate(calendarValues);
    // check additional guest update
    let updatedJson = checkAdditionalGuestUpdate(tempBooking);
    // handle venue resource update
    let newResources;
    if (resourceFlag) {
      if (currentVenue && currentVenue.length) {
        newResources = currentVenue;
      } else {
        newResources = bookingDetail.venueList;
      }
    } else {
      newResources = [];
    }
    // handle request
    let req;
    if (newTimings && (newTimings.start !== 0 || newTimings.start !== bookingDetail.start)) {
      req = { ...tempBooking, newTimings: newTimings, previousResourceIds: bookingDetail.resourceIds ? bookingDetail.resourceIds : [], resourceFlag: resourceFlag, customerUpdate: customerUpdate, newResourceIds: newResources, update: updatedJson };
    } else {
      req = { ...tempBooking, previousResourceIds: bookingDetail.resourceIds ? bookingDetail.resourceIds : [], resourceFlag: resourceFlag, customerUpdate: customerUpdate, newResourceIds: newResources, update: updatedJson };
    }

    return req;
  };

  const handleUpdateReservation = async (updatedBooking?: any) => {
    setIsFormSubmitted('update');
    try {
      let tempBooking = updatedBooking ? updatedBooking : bookingDetail;
      console.log('tempBooking', tempBooking);
      let request = handleUpdateRequest(tempBooking);
      console.log("req stringify", JSON.stringify(request));
      console.log('request', request);
      let response = await Asf.user.updateReservation(request);
      if (response && response.status === 400) {
        setIsUpdateError(response.message);
      } else {
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
        setIsUpdateError('');
        handleBookingList(outletId);
        updateResources(tempBooking);
        getReservationDetails(tempBooking)
        setCount(count + 1);
        if (bookingDetail.paymentDetails.depositDetails.balance === 0 && !tempBooking.paymentDetails.isExtraGuest) {
          setPayAllow(true);
          setCurrentTab('booking');
        } else {
          setCurrentTab('payment');
        }
      }
      setIsLoading(false);
    } catch (error) {
      console.log('Errors', error);
      if (error && error.status === 400) {
        setIsUpdateError(error.message);
      }
    }
    setIsFormSubmitted('');
  };

  const getTotalTax = (data) => {
    let tax = 0;
    const guestData = data.guests;
    if (guestData && guestData.length) {
      guestData.forEach((guest) => {
        // guest tax
        if (guest.tax) {
          if (data.slot) {
            tax = tax + ((guest.tax * guest.amount * data.slot) / 100);
          } else {
            tax = tax + ((guest.tax * guest.amount) / 100);
          }
        }
        // item tax
        if (guest.itemsIncluded && guest.itemsIncluded.length) {
          guest.itemsIncluded.forEach((item) => {
            if (item.tax) {
              if (data.slot && item.timeFrame === 'PER') {
                tax = tax + ((item.tax * item.amount * data.slot) / 100);
              } else {
                tax = tax + ((item.tax * item.amount) / 100);
              }
            }
          })
        }
      })
    }
    return tax;
  };

  const handleExtraGuest = async (extraGuest) => {
    console.log('extraGuest', extraGuest)
    const updatedBooking = bookingDetail;
    const index = updatedBooking.guests.findIndex((guest) => guest.name === extraGuest.name);
    console.log('index', index)
    if (index !== -1) {
      if (extraGuest.count) {
        // count replaced with extraGuest.count
        console.log('count', count);
        updatedBooking.guests[index].count = extraGuest.count;
        updatedBooking.guests[index].amount = updatedBooking.guests[index].count * extraGuest.price;
      } else {
        updatedBooking.guests.splice(index, 1);
      }
    } else {
      updatedBooking.guests.push(extraGuest);
    }
    if (!updatedBooking.isPackageSession && updatedBooking.slot) {
      extraGuest.amount = extraGuest.amount * updatedBooking.slot;
    }
    updatedBooking.paymentDetails.depositAmounts = {
      ...updatedBooking.paymentDetails.depositAmounts,
      dealAmount: updatedBooking.guests[0].amount + extraGuest.amount,
      dealTax: getTotalTax(updatedBooking)
    }
    const feePayload = Utils.getFeeCalData(updatedBooking);
    try {
      const response = await Asf.user.getServiceFeeDetail(feePayload);
      updatedBooking.paymentDetails.depositAmounts = response.serviceFeeDetails[0].depositAmounts;
      updatedBooking.paymentDetails.processingFeeDetails = response.serviceFeeDetails[0].processingFeeDetails;
    } catch (e) {
      console.log('Errors', e);
    }
    updatedBooking.paymentDetails.isExtraGuest = true;
    setBooking(updatedBooking);
    handleUpdateReservation(updatedBooking);
    console.log('updatedBooking', updatedBooking);
  };

  var phoneRegex = /^\(?(\d{3})\)?[- ]?(\d{3})[- ]?(\d{4})$/;

  // this function is to cancel the booking and refund back the money according to the refund details in the plan from the summary section of the stepper
  const handleCancelReservation = async (cancelButtonFlag: boolean) => {
    setIsFormSubmitted('status');
    try {
      // to make sure the booking does not get cancelled automatically
      if (!cancelButtonFlag) {
        return;
      }
      // to make sure the booking does not get cancelled automatically
      let pay = JSON.parse(JSON.stringify(bookingDetail.paymentDetails));
      pay.depositAmounts.totalRefundedAmount = bookingDetail.paymentDetails.depositAmounts.refundableAmount;
      pay.refundMethod = "mppg";
      const tempTax = 0;
      const tempTotal = tempTax + bookingDetail.total
      let response;
      let req = {
        notificationFlag: notification,
        outletId: outletId,
        date: bookingDetail.date,
        outletName: bookingDetail.outletName,
        total: tempTotal,
        planName: bookingDetail.planName,
        venueType: bookingDetail.venueType,
        slot: bookingDetail.slot,
        totalGuests: bookingDetail.totalGuests,
        taxPer: 0,
        tax: tempTax,
        subTotal: bookingDetail.total,
        serviceId: bookingDetail.serviceId,
        resourceIds: bookingDetail.resourceIds,
        requestId: bookingDetail.requestId,
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        serviceCategory: bookingDetail.serviceCategory,
        update: {
          status: "cancelled",
          cancelSource: "calendar-stepper",
          paymentDetails: pay
        },
        customerDetails: bookingDetail.customerDetails,
        overnightFlag: bookingDetail.overnightFlag,
        overnightDate: bookingDetail.overnightDate,
        createdDate: bookingDetail.createdDate,
        cancelFlag: cancelButtonFlag
      };
      response = await Asf.user.cancelReservation(req);
      handleBookingList(outletId);
      setOpenSidebar(false);
      dispatch(setIsPaymentRefresh(false));
      console.log(response);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      setIsLoading(false)
    } catch (error) {
      console.log('Errors', error);
    }
    setIsFormSubmitted('');
  };

  const handleEditReservation = (booking, newTime?: string) => {
    let time;
    time = newTime ? newTime : bookingStartTime;
    // time and duration
    let duration = 0;
    const start = moment(time).tz(region ? region : defaultRegion).valueOf();
    if (booking.planType === 'PER_GAME') {
      const gameDuration = booking.perGameDuration ? booking.perGameDuration : 10;
      booking.guests && booking.guests.forEach((guest: any) => {
        duration = duration + (guest.count * booking.slot * gameDuration);
      })
      duration = duration * 60000;
    } else {
      duration = booking.slot * 3600000;
    }
    const end = start + duration;
    if (Utils.getBoolean(!booking.sessionStatus) && Utils.getBoolean(!booking.isPackageSession)) {
      booking.start = start;
      booking.end = end;
      const newT = { ...newTimings, start: start, end: end, date: start };
      setNewTimings(newT);
    }
    return booking;
  };

  const handleLockVenue = async (booking?: any) => {
    setIsFormSubmitted('create');
    try {
      let response;
      let details = booking ? JSON.parse(JSON.stringify(booking)) : JSON.parse(JSON.stringify(bookingData.items[0]));
      if (booking && booking.waitId && !booking.bookingId) {
        details = handleEditReservation(details);
        details.resourceIds = currentVenue;
        if (details.resourceIds && details.resourceIds.length && (details.adminAutoAssignStatus === false || details.pwaAutoAssignStatus === false)) {
          if (details.hasOwnProperty('adminAutoAssignStatus')) {
            details.adminAutoAssignStatus = true;
          } else if (details.hasOwnProperty('pwaAutoAssignStatus')) {
            details.pwaAutoAssignStatus = true;
          }
        }
      } else if (details.adminAutoAssignStatus !== undefined && details.adminAutoAssignStatus === false) {
        details.resourceIds = [];
      }
      details.date = details.start;
      // attach LogRocket session URL to the lock request
      if (logSessionUrlRef.current) {
        details.logSessionUrl = logSessionUrlRef.current;
      }
      response = await Asf.user.lockVenue(details);
      console.log(response);
      if (response.status && (response.status === 400 || response.status === 404)) {
        enqueueSnackbar(response && response.message ? response.message : "Oops! Something went wrong.", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error'
        });
        return;
      }
      setServiceCat(response.bookingDetail.serviceCategory);
      handleCreateReservation(response.bookingDetail);
    } catch (error) {
      console.log('Errors', error);
      enqueueSnackbar(error && error.message ? error.message : "Oops! Something went wrong.", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
      setIsFormSubmitted('');
    }
  };

  const handleVenue = (venueList, resources) => {
    if (resources.length) {
      // check for duplicacy
      let assignedVenue = [];
      let newResources = JSON.parse(JSON.stringify(resources));
      if (venueList && venueList.length) {
        venueList.map((venue, i) => {
          const index = newResources.findIndex((res) => res.id === venue.id);
          if (index !== -1) {
            assignedVenue.push(venueList[i]);
            newResources.splice(index, 1);
          }
        });
        dispatch(updateState('venueResource', newResources))
        setCurrentVenue([]);
        // show assigned venue as highlighted
        if (assignedVenue && assignedVenue.length) {
          setCurrentVenue(assignedVenue);
        } else {
          setCurrentVenue([]);
        }
      } else {
        dispatch(updateState('venueResource', resources))
      }

    } else {
      if (venueList) {
        setCurrentVenue(venueList);
      } else {
        setCurrentVenue([]);
      }
    }
  };

  const handleVenueAvailability = async (newTime, session?: any, i?: number) => {
    setIsPending(i);
    setIsLoading(true);
    try {
      let response;
      let totalCount = 0;
      booking.guests.map((guest) => {
        totalCount = guest.count + totalCount;
      });
      let details = handleEditReservation(booking, newTime);
      details.date = details.start;
      const req = {
        outletId: details.outletId,
        businessId: details.businessId,
        serviceId: details.serviceId,
        serviceConfigId: details.serviceConfigId,
        serviceItemType: details.serviceItemType,
        serviceItemId: details.serviceItemId,
        itemEntityType: details.itemEntityType,
        description: details.serviceDescription,
        date: (Utils.getBoolean(booking.sessionStatus) || Utils.getBoolean(booking.isPackageSession)) && session ? session.startTimeStamp : details.start,
        start: (Utils.getBoolean(booking.sessionStatus) || Utils.getBoolean(booking.isPackageSession)) && session ? session.startTimeStamp : details.start,
        end: (Utils.getBoolean(booking.sessionStatus) || Utils.getBoolean(booking.isPackageSession)) && session ? session.endTimeStamp : details.end,
        venueServiceCount: details.venueServiceCount,
        totalGuests: totalCount,
        serviceCategory: details.serviceCategory,
        planType: details.planType,
        perGameDuration: details.perGameDuration,
        slot: details.slot,
        bookingId: booking.bookingId,
        region: booking.region,
        bknTimestamp: booking.bknTimestamp ? booking.bknTimestamp : booking.start
      };
      response = await Asf.user.getVenueAvailability(req);
      dispatch(updateState('venueAvailList', response.bookingAvailList))
      dispatch(updateState('venueResource', response.bookingAvailList[0].venueResource))
      handleVenue(details.venueList, response.bookingAvailList[0].venueResource);
      setAvailableResources(response.bookingAvailList[0].venueResource);
    } catch (error) {
      console.log('Errors', error);
      setCurrentVenue([]);
      setAvailableResources([]);
      dispatch(updateState('venueResource', undefined))
    }
    setIsPending(-1);
    setIsLoading(false);
  };

  const handleUpdateStatus = async () => {
    // setIsLoading(true);
    setIsFormSubmitted('status');
    try {
      let response;
      const bookingDate = new Date(bookingDetail.date);
      console.log(bookingDate);
      const req = { status: bookingState, outletId: outletId, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, serviceItemType: bookingDetail.serviceItemType, date: bookingDate, start: bookingDetail.start, customerDetails: bookingDetail.customerDetails, regiion: bookingDetail.region, bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : bookingDetail.start }
      response = await Asf.user.updateBookingStatus(req);
      setStatus('Checked in')
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      handleBookingList(outletId);
      dispatch(setIsSplit(false));
      dispatch(setIsEdit(false));
      dispatch(setCurrentSplit(false));
      dispatch(setCurrentSplitIndex(-1));
      resetTipReduxState();
      onClose();
      dispatch(setSplitPayDetails({ splitPayments: [splitPaymentJson] }));
      dispatch(setCurrentPerson({}));
      setOpenSidebar(false);
      dispatch(setIsPaymentRefresh(false));
      setIsLoading(false)
    } catch (error) {
      console.log('Errors', error);
    }
    // setIsLoading(false);
    setIsFormSubmitted('');
  };

  function stripValues(str) {
    const value = str.replace(/\D/g, '');
    return value;
  };

  const getReservationDetails = async (bookings) => {
    let response;
    let details;
    try {
      let req;
      let tempBook;
      if (bookings.waitId && !bookings.bookingId && !bookings.itemId) {
        req = { date: bookings.start, waitId: bookings.waitId, outletId: bookings.outletId };
        response = await Asf.user.getWaitDetails(req);
        tempBook = response.wait;
      } else if (!bookings.userId) {
        req = { businessId: bookings.businessId, bookingId: bookings.bookingId, itemId: bookings.itemId, email: bookings.customerDetails.email, phone: bookings.customerDetails.phone };
        response = await Asf.user.getGuestBookingDetail(req);
        tempBook = response.bookingDetails;
      } else {
        response = await Asf.user.getBookingDetail(bookings.userId, bookings.bookingId, bookings.itemId);
        tempBook = response.booking;
      }
      if (typeof tempBook.serviceDescription === "string") {
        tempBook.serviceDescription = [tempBook.serviceDescription];
      }
      setBooking(tempBook);
      dispatch(setBookingDetail(tempBook));
      dispatch(setCustomerDetails(tempBook.customerDetails));
      if (response.answers) {
        dispatch(setPlanQuestions(response.answers));
        const hasAdminHost = checkForAdminHost(response.answers);
        dispatch(setAdminHost(hasAdminHost));
      } else {
        dispatch(setPlanQuestions([]));
        dispatch(setAdminHost(false));
      }
      return response;
    } catch (error) {
      console.log('Error', error);
    }
  };

  const getServiceFee = async () => {
    // setIsLoading(true);
    setIsFormSubmitted('create');
    try {
      let response;
      console.log(bookingData);
      let totalGuests = bookingItem.totalGuests;
      if (bookingItem.planType === 'PER_HOUR' && bookingItem.guests && bookingItem.guests[1] && bookingItem.guests[1].count) {
        totalGuests = totalGuests + bookingItem.guests[1].count;
      }
      const items = [{ outletId: bookingItem.outletId, businessId: bookingItem.businessId, planId: bookingItem.serviceItemId, depositDetails: bookingItem.paymentDetails.depositDetails, addon: bookingItem.addonItems ? bookingItem.addonItems : [], depositAmounts: bookingItem.paymentDetails.depositAmounts, dealConfig: { serviceCategory: bookingItem.serviceCategory, planType: bookingItem.planType, totalGuests: totalGuests, slot: bookingItem.slot } }];
      let req;
      req = { isWaitList: bookingItem.isWaitList, paymentStatus: bookingItem.paymentDetails.status, source: 'frontDesk', items };
      req.bookingId = bookingItem.bookingId;
      response = await Asf.user.getServiceFeeDetail(req);
      console.log(response);
      let bookItem = JSON.parse(JSON.stringify(bookingItem));
      let tempBD = JSON.parse(JSON.stringify(bookingData));
      bookItem.paymentDetails.depositAmounts = response.serviceFeeDetails[0].depositAmounts;
      bookItem.paymentDetails.processingFeeDetails = response.serviceFeeDetails[0].processingFeeDetails;
      if (bookItem.paymentDetails.depositDetails.upfrontDepositStatus && bookItem.paymentDetails.depositAmounts.upfront === 0) {
        bookItem.paymentDetails.status = true;
        bookItem.status = bookingStatusList.initiated;
      } else if (!bookItem.isWaitList) {
        bookItem.status = bookingStatusList.holding;
      }
      if (bookItem.isWaitList) {
        bookItem.status = bookingStatusList.wait;
      }
      dispatch(setBookingItem(bookItem));
      tempBD.items[0] = bookItem;
      dispatch(setBookingData(tempBD));
      // if (bookItem.isWaitList) {
      //   handleCreateReservation(bookItem, bookingStatusList.wait)
      // } else {
      //   handleLockVenue(bookItem);
      // }
      if (bookItem.isWaitList) {
        handleCreateReservation(bookItem, bookingStatusList.wait);
      } else if (!bookItem.serviceConfigId && !bookItem.serviceId) {
        const newDate = convertISOToTimestamp(bookItem.date);
        let tempBook = JSON.parse(JSON.stringify(bookItem));
        tempBook.date = newDate;
        handleCreateReservation(tempBook);
      } else {
        handleLockVenue(bookItem);
      }
      setIsLoading(false)
    } catch (error) {
      console.log('Errors', error);
      setIsFormSubmitted('');
    }
    // setIsLoading(false);
  };

  // this function is to cancel the booking without refunding back the money from booking detail dialog button
  const handleCancelWithoutRefund = async (cancelButtonFlag: boolean) => {
    setCancelReservation(true);
    try {
      // const tempTax = getRoundedPrice(0.3 * booking.total, 2);
      const tempTax = 0;
      const tempTotal = tempTax + bookingDetail.total
      let response;
      let req = {
        notificationFlag: true,
        outletId: bookingDetail.outletId,
        date: bookingDetail.date,
        start: bookingDetail.start,
        bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : bookingDetail.start,
        outletName: bookingDetail.outletName,
        total: tempTotal,
        planName: bookingDetail.planName,
        venueType: bookingDetail.venueType,
        slot: bookingDetail.slot,
        totalGuests: bookingDetail.totalGuests,
        taxPer: 0,
        tax: tempTax,
        subTotal: bookingDetail.total,
        serviceId: bookingDetail.serviceId,
        resourceIds: bookingDetail.resourceIds,
        requestId: bookingDetail.requestId,
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        serviceCategory: bookingDetail.serviceCategory,
        update: {
          status: "cancelled",
          cancelSource: "calendar-booking-popup",
          paymentDetails: bookingDetail.paymentDetails,
          region: bookingDetail.region
        },
        customerDetails: bookingDetail.customerDetails,
        overnightFlag: bookingDetail.overnightFlag,
        overnightDate: bookingDetail.overnightDate,
        createdDate: bookingDetail.createdDate,
        cancelFlag: cancelButtonFlag
      };
      // response = await Asf.user.cancelReservation(req);
      response = await Asf.user.cancelBooking(req);
      handleBookingList(bookingDetail.outletId);
      console.log(response);
      // close stepper if booking is cancelled
      setOpenBookingDialog(false);
      setOpenSidebar(false);
      setIsPaymentRefresh(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      setIsLoading(false)
    } catch (error) {
      console.log('Errors', error);
    }
    setCancelReservation(false);
  };

  const handleBookingDetailClose = () => {
    setOpenBookingDialog(false);
    if (bookingDetail.serviceConfigId) {
      if (edit) {
        setOpenAddonPopover(false);
        setCount(0);
        setCurrentTab('edit');
      } else {
        setCurrentTab('booking');
      }
    } else {
      setCurrentTab('booking');
    }
  };

  //this function is to remove current tip from booking if edit tab is clicked
  const handleRemoveTipOnEdit = () => {
    const temp = JSON.parse(JSON.stringify(booking));
    temp.paymentDetails.depositAmounts.tip = 0;
    temp.paymentDetails.depositAmounts.tipTotal = temp.paymentDetails.depositAmounts.tipTotal >= tipAmount ? temp.paymentDetails.depositAmounts.tipTotal - tipAmount : 0; //fix for removing previous paid tip also
    temp.paymentDetails.depositAmounts.tipIncluded = false;
    temp.paymentDetails.depositAmounts.grandTotalWTip = temp.paymentDetails.depositAmounts.bookingTotal;
    temp.paymentDetails.depositAmounts.grandTotalWAddonWTip = temp.paymentDetails.depositAmounts.grandTotalWAddonWTip - tipAmount;
    temp.paymentDetails.depositAmounts.paymentAmount = temp.paymentDetails.depositAmounts.paymentAmount - tipAmount;

    updateBookingDetails(temp);
    dispatch(setTipAmount(0));
    dispatch(setCurrentTip(false));
    dispatch(setSplitTipAmount(0));
    dispatch(setCurrentSplitTip(false));
    dispatch(setOpenTipForm(false));

    // close the dialog box and navigate to edit section
    setOpenTipRemovePopup(false);
    setCurrentTab('edit');
  };

  var phoneRegex = /^\(?(\d{3})\)?[- ]?(\d{3})[- ]?(\d{4})$/;

  // Return skeleton while loading
  if (isInitialLoading || sidebarLoading) {
    return <CalendarSideBarSkeleton />;
  }

  return (
    <>
      <Spinner show={isLoading} />
      <Spinner show={cancelReservation} />
      <BookingsDialog
        fullscreen={true}
        open={openBookingDialog}
        title="Booking Detail"
        handleClose={() => {
          handleBookingDetailClose()
        }}
        // okText="Yes, Cancel the booking"
        // cancelText="No, Don't cancel the booking"
        // handleOk={() => {
        //   cancelButton = true;
        //   handleCancelWithoutRefund();
        // }}

        okText="Exit Detail View"
        handleOk={() => handleBookingDetailClose()}
        disableAction={bookingDetail && (bookingDetail.status === bookingStatusList.cancel || bookingDetail.status === bookingStatusList.done || bookingDetail.status === bookingStatusList.wait || !bookingDetail.serviceItemId) ? true : false}
        isSubmit={cancelReservation}
      >
        <BookingDetail
          bookings={bookingDetail && JSON.parse(JSON.stringify(bookingDetail))}
          handleSelBooking={(booking) => { setBooking(booking); dispatch(setBookingDetail(booking)); }}
        />
      </BookingsDialog>
      <ConfirmDialogNew
        cancelText="No, Don't Cancel it"
        color="error"
        okText="Yes, Cancel it"
        open={openDialog}
        title="Cancel Reservation"
        handleClose={handleCancel}
        handleOk={() => { handleConfirm(true) }}
        option={currentTab === 'payment'}
        handleOptionalButton={() => handleForceClose()}
        icon
      >
        <Box width="430px">
          <Typography variant="h6" color="textPrimary" >Are you sure you want to cancel the Reservation ?</Typography>
          {(bookingDetail && bookingDetail.paymentDetails && (bookingDetail.paymentDetails.depositDetails.refundStatus === true || bookingDetail.paymentDetails.depositDetails.refundStatus === 'true')) ?
            <Box
              sx={{ backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? externalPalette.highlightDark : externalPalette.highlightLight, borderRadius: '7px', opacity: 1, m: 2, p: 2, mx: 0 }}>
              <Typography color="textPrimary" variant="subtitle2">
                {'Refunds need to be initiated before canceling a party. Refunds are not automatically issued when canceling a party. Please navigate to the detail section to initiate a refund if needed.'}
              </Typography>
            </Box> : null}
        </Box>
      </ConfirmDialogNew>
      <ConfirmDialogNew
        cancelText="No"
        color="primary"
        okText="Yes"
        open={openInProgressDialog}
        title="In-progress Reservation"
        handleClose={() => setopenInProgressDialog(false)}
        handleOk={() => {
          setopenInProgressDialog(false)
          handleUpdateStatus()
        }}
        icon
      >
        <Box width="430px">
          <Typography variant="h6" color="textPrimary" >Are you sure you want to change the status of booking to in-progress?</Typography>
        </Box>
      </ConfirmDialogNew>
      <ConfirmDialogNew
        cancelText="No"
        okText="Yes"
        open={openPrinterDialog}
        title="Print Receipt"
        handleClose={() => setOpenPrinterDialog(false)}
        handleOk={() => { StarWebBuilderLayout(bookingDetail, outletDetail); setOpenPrinterDialog(false); }}
      >
        <Box width="430px">
          <Typography variant="h6" color="textPrimary" >Do you want to print receipt?</Typography>
        </Box>
      </ConfirmDialogNew>
      <ConfirmDialogNew
        icon
        okText="Ok"
        open={addonAlertData.openAddonAlert}
        title="Add-on time expired"
        handleOk={() => dispatch(setAddonAlertData({
          openAddonAlert: false
        }))}
        handleClose={() => dispatch(setAddonAlertData({
          openAddonAlert: false
        }))}
      >
        <Box width="430px">
          <Typography variant="h6" color="textPrimary" >Sorry! You can add this add-on item before {addonAlertData.hourBefore} hours of booking time.</Typography>
        </Box>
      </ConfirmDialogNew>
      <ConfirmDialogNew
        title="Edit Booking"
        okText="Confirm"
        cancelText="Cancel"
        open={openTipRemovePopup}
        handleClose={() => setOpenTipRemovePopup(false)}
        handleOk={() => handleRemoveTipOnEdit()}
      >
        <div>
          <Typography>If you wish to edit the booking, the tip will be removed and you can add it later again!</Typography>
        </div>
        <div>
          <Typography>Do you want to continue?</Typography>
        </div>
      </ConfirmDialogNew>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validationSchema={
          Yup
            .object()
            .shape({
              name: Yup.string()
                .trim('Name cannot include leading and trailing spaces')
                // .strict(true)
                .min(2, 'Must be 2 characters or more')
                .required('Name is required'),
              email: Yup.string().email('Invalid email').when(['phone'], {
                is: (phone) => !phone,
                then: Yup.string().required('Email is required')
              }),
              phone: Yup.string().matches(phoneRegex, 'Please enter valid mobile number').when(['email'], {
                is: (email) => !email,
                then: Yup.string().required('Phone Number is required')
              }),
            }, [['phone', 'email'], ['email', 'phone']])
        }
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          try {
            console.log(values);
            // if (currentTab === 'payment' || currentTab === 'customer') {
            //   handleProceedClick();
            // }
          } catch (err) {
            console.error(err);
            setStatus({ success: false });
            setErrors({ submit: err.message });
            setSubmitting(false);
          }
        }}
      >
        {({
          // errors,
          // handleBlur,
          handleChange,
          handleSubmit,
          //  setFieldValue,
          isSubmitting,
          // touched,
          values
        }): JSX.Element => (
          <form
            onSubmit={handleSubmit}
          // {...props}
          >
            <Box width={sidebarWidth} sx={{ m: 1, height: '885px', border: 1, borderColor: '#676666', borderRadius: 1, boxShadow: 1 }} >
              <Grid sx={{ float: "right" }}>
                <IconButton sx={{ p: 0, mt: 1, mr: 1 }}
                  onClick={() => handleCancelClick('icon')}
                >
                  <CloseIcon />
                </IconButton>
              </Grid>
              {!edit ? (
                <Box sx={{ width: '100%', mt: 4, mr: 0 }}>
                  <Stepper activeStep={count} alternativeLabel>
                    {tabs.map((step) => (
                      <Step key={step.label}>
                        <StepLabel />
                      </Step>
                    ))}
                  </Stepper>
                </Box>
              ) : null}
              <Box sx={{ width: '100%', p: 0, m: 0, mt: 2 }}>
                <Tabs
                  indicatorColor="primary"
                  onChange={handleTabsChange}
                  // scrollButtons="auto"
                  textColor="primary"
                  value={currentTab}
                  variant="standard"
                  className="tab_css"
                >
                  {edit && bookingDetail && bookingDetail.serviceConfigId ?
                    editTabs.map((tab, i) => (
                      <Tab
                        key={tab.value}
                        label={tab.label}
                        value={tab.value}
                        disabled={blockSwitch ? true : (blockPayment && tab.value === 'payment' ? true : (!edit ? ((i <= count) ? false : true) : ((bookingDetail && bookingDetail.status === bookingStatusList.wait) ? ((i <= count) ? false : true) : false)))}
                        sx={{ maxWidth: '80px', p: 0, fontSize: '13px' }}
                        className="tab"
                      />
                    ))
                    :
                    tabs.map((tab, i) => (
                      <Tab
                        key={tab.value}
                        label={tab.label}
                        value={tab.value}
                        disabled={blockSwitch ? true : (blockPayment && tab.value === 'payment' ? true : (!edit ? ((i <= count) ? false : true) : ((bookingDetail && bookingDetail.status === bookingStatusList.wait) ? ((i <= count) ? false : true) : false)))}
                        sx={{ maxWidth: '80px', p: 0, fontSize: '13px' }}
                        className="tab"
                      />
                    ))
                  }
                </Tabs>
                <Divider />
              </Box>
              {currentTab === 'customer' ?
                <CustomerDetail
                  isLoading={isLoading}
                  isCalendar={true}
                  isUpdateError={isUpdateError}
                  currentTab={currentTab}
                  availableResources={availableResources} setAvailableResources={setAvailableResources}
                  openAddonPopover={openAddonPopover}
                  bookingData={bookingData}
                  businessId={businessId}
                  handleProceedClick={handleProceedClick}
                  isFormSubmitted={isFormSubmitted}
                  setOpenAddonPopover={setOpenAddonPopover}
                  handleCreateReservation={handleCreateReservation}
                  handleDateChange={handleDateChange}
                  onstartTimeChange={onstartTimeChange}
                  calendarEvent={calendarEvent}
                  range={range}
                  outletId={outletId}
                  bookingId={bookingId}
                  setOpenDialog={setOpenDialog}
                  region={region}
                  bookingDetail={bookingDetail}
                  count={count} formRef={formRef}
                  hrs={hrs} setHrs={setHrs}
                  mins={mins} setMins={setMins}
                  setCurrentVenue={setCurrentVenue} currentVenue={currentVenue}
                  setBookingStartTime={setBookingStartTime} bookingStartTime={bookingStartTime}
                  handleVenueAvailability={handleVenueAvailability}
                  newTimings={newTimings} setNewTimings={setNewTimings}
                  getPlanTimeSlots={getPlanTimeSlots}
                  currentSession={currentSession} setCurrentSession={setCurrentSession} isPending={isPending}
                  selectedTheme={selectedTheme}
                  serviceCat={serviceCat}
                  handleChipClick={handleChipClick}
                  handleUpdateReservation={handleUpdateReservation}
                  getReservationDetails={getReservationDetails}
                  getServiceFee={getServiceFee}
                  handleExtraGuest={handleExtraGuest}
                  handleAddonPayment={handleAddonPayment}
                  handleBookingDetails={(detail, payFlag) => handleBookingDetails(detail, payFlag)}
                />
                : null}
              {currentTab === 'payment' ?
                <PaymentTab
                  updateBookingDetails={(booking) => updateBookingDetails(booking)}
                  serviceCat={serviceCat}
                  handleCreateReservation={handleCreateReservation}
                  outletId={outletId}
                  businessId={businessId}
                  handleBookingDetails={(detail) => handleBookingDetails(detail)}
                  currentTab={currentTab} handleChange={handleChange}
                  totalAmt={totalAmt}
                  total={bookingDetail && bookingDetail.items ? bookingDetail.items[0].total : null}
                  editBooking={edit}
                  handleProceedClick={handleProceedClick}
                  bookingData={bookingData}
                  bookingId={bookingId}
                  payAllow={payAllow}
                  handleBlockSwitch={(value) => setBlockPayment(value)}
                  navigateStepperTab={(value) => handleStepperNavigation(value)}
                  showPopup={showPopup}
                  setShowPopup={setShowPopup}
                />
                : null}
              {currentTab === 'booking' ?
                <BookingSummary
                  isLoading={isLoading}
                  isCalendar={true}
                  getReservationDetails={getReservationDetails}
                  availableResources={availableResources}
                  currentTab={currentTab}
                  values={values}
                  customerValues={customerValues}
                  handleProceedClick={handleProceedClick}
                  isFormSubmitted={isFormSubmitted}
                  bookingId={bookingId}
                  edit={edit}
                  handleChange={handleChange}
                  currentVenue={currentVenue}
                  selectedTheme={selectedTheme}
                  serviceCat={serviceCat}
                  handleChipClick={handleChipClick}
                  venueResources={venueResource}
                  handleUpdateReservation={handleUpdateReservation}
                  status={status}
                  setBookingState={setBookingState}
                  bookingState={bookingState}
                  handleCancelClick={handleCancelClick}
                  handleUpdateStatus={handleUpdateStatus}
                  setIsRefund={setIsRefund}
                  onStepperClose={() => {
                    {
                      setOpenSidebar(false);
                      dispatch(setIsPaymentRefresh(false));
                      dispatch(setCurrentSplit(false));
                      resetTipReduxState();
                      dispatch(setIsSplit(false));
                      dispatch(setIsEdit(false));
                      dispatch(setSplitPayDetails({ splitPayments: [splitPaymentJson] }));
                      dispatch(setCurrentPerson({}));
                      dispatch(setCurrentSplitIndex(-1));
                      onClose();
                    }
                  }}
                  handleCheckIn={handleCheckIn}
                  handleCancel={(value) => { handleCancelWithoutRefund(value) }}
                />
                : null}
              {currentTab === 'edit' && edit ?
                <CustomerDetail
                  isLoading={isLoading}
                  isCalendar={true}
                  isUpdateError={isUpdateError}
                  currentTab={currentTab} setCurrentTab={setCurrentTab}
                  availableResources={availableResources} setAvailableResources={setAvailableResources}
                  openAddonPopover={openAddonPopover}
                  bookingData={bookingData}
                  businessId={businessId}
                  customerValues={customerValues}
                  handleProceedClick={handleProceedClick}
                  isFormSubmitted={isFormSubmitted}
                  setOpenAddonPopover={setOpenAddonPopover}
                  handleCreateReservation={handleCreateReservation}
                  handleDateChange={handleDateChange}
                  onstartTimeChange={onstartTimeChange}
                  calendarEvent={calendarEvent}
                  range={range}
                  outletId={outletId}
                  bookingId={bookingId}
                  setOpenDialog={setOpenDialog}
                  region={region}
                  booking={booking}
                  count={count} formRef={formRef}
                  hrs={hrs} setHrs={setHrs}
                  mins={mins} setMins={setMins}
                  setCurrentVenue={setCurrentVenue} currentVenue={currentVenue}
                  setBookingStartTime={setBookingStartTime} bookingStartTime={bookingStartTime}
                  handleVenueAvailability={handleVenueAvailability}
                  newTimings={newTimings} setNewTimings={setNewTimings}
                  getPlanTimeSlots={getPlanTimeSlots}
                  currentSession={currentSession} setCurrentSession={setCurrentSession} isPending={isPending}
                  selectedTheme={selectedTheme}
                  serviceCat={serviceCat}
                  handleChipClick={handleChipClick}
                  handleUpdateReservation={handleUpdateReservation}
                  getReservationDetails={getReservationDetails}
                  getServiceFee={getServiceFee}
                  handleExtraGuest={handleExtraGuest}
                  handleAddonPayment={handleAddonPayment}
                  handleBookingList={handleBookingList}
                />
                : null}
            </Box>
          </form>
        )}
      </Formik>
      {showPopup.isOpen && <Popup isOpen={showPopup.isOpen} type={showPopup.type} message={showPopup.message} setShowPopup={setShowPopup} />}
    </>
  );
};

export default CalendarSideBar;
