import { FC, useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import 'rc-time-picker/assets/index.css';
import merge from 'lodash/merge';
import * as Yup from 'yup';
import { Formik } from 'formik';
import useSettings from 'src/hooks/useSettings';
import { useTranslation } from 'react-i18next';
import { addonStatus } from 'src/constants';
import {
  Box,
  Button,
  Divider,
  Grid,
  Chip,
  TextField,
  Typography,
  FormControlLabel,
  Checkbox
} from '@material-ui/core';
import { depositDetailsJson, bookingDataJson, bookingItemJson } from '../../utils/ServicesJson';
import { slotTabs } from '../../utils/SelectOptions';
import { DesktopDatePicker, DesktopTimePicker, LoadingButton } from '@material-ui/lab';
import { setAdminHost, setBookingData, setBookingDetail, setBookingItem, setDepositDetails, setOutletTags, setPlanQuestions, setWaitDepositDetails } from '../../slices/calendar';
import { useDispatch, useSelector } from '../../store';
import type { CalendarEvent } from '../../types/calendar';
import { Asf } from '../../services';
import moment from 'moment-timezone';
import 'moment-duration-format';
import Counter from '../../components/dashboard/reservation/Counter';
import DeleteDialog from '../../components/common/DeleteDialog';
import BzTimePicker from 'src/components/common/BzTimePicker';
import { bookingStatusColor, bookingStatusList, defaultName, defaultRegion, deploymentTime, externalPalette, perPersonLabel } from 'src/constants';
import { Utils } from 'src/services/Utils';
import ServiceItemReels from './ServiceItemReels';
import AddAddon from 'src/components/common/AddAddon';
import { useSnackbar } from "notistack";
import { ConfirmDialogNew } from 'src/components/common';
import { checkDescription, checkMaxGuest, checkSamePlanType, checkTabLabel, checkTabVisibility, getCurrentSlot, getDuration, getEvent, getGuestDetails, getPerPersonGuests, getPlanServiceCategory, getPlanVenueDetails, getReservationSlot, getSchedule, getServiceCategory, getSlotDetails, getSlotOnEdit, getTagDetails, getTotalPrice, getTotalTax, getUpdatedTimes, getUpdatedTimesForSession, getVenueServiceCount, handleBookingStatus, handleUpdateBookingData, handleUpdatePrice, showItems, stripValues, titleCase, updatePlanData, updatePriceOnEdit, getSelectedLaneAvailable, validateSC, checkAutoRefundApplicable, editSplitRefundReq, checkPackageCount, setMaxAdditionalGuest, updateAddonList, handleUpdatedAddonPrice, getScheduleData, getLaneResetValue, updateDealAmount, checkForAdminHost, updateBookingToHolding, checkDealAmount } from './bookingUtils';
import CustomerDetailSection from './CustomerDetailSection';
import { confirmWaitlist, handleAddWaitlist, showAddWaitListView } from './Waitlist';
import VenueResources from './VenueResources';
import SplitRefundDialog from '../bookings/SplitRefundDialog';
import { setIsSplit, setSplitPayDetails, setDeleteArray } from 'src/slices/payment';
import SplitPayment from 'src/components/dashboard/calendar/split/SplitPayment';
import { checkUpfrontSplit, getUpdatedSplitDetails } from 'src/components/dashboard/calendar/PayUtils';
import { CreateReservationSkeleton, VenueResourceSkeleton, TimeSlotsSkeleton, PlanDetailSkeleton, TagsSkeleton } from 'src/components/dashboard/calendar/Skeletons';

interface CreateReservationProps {
  openAddonPopover?: boolean;
  date?: Date;
  handleDateChange?: (date) => void;
  calendarEvent?: CalendarEvent;
  onAddComplete?: () => void;
  onCancel?: () => void;
  onDeleteComplete?: () => void;
  onEditComplete?: () => void;
  handleProceedClick?: () => void;
  onStartTimeChange?: (startTime) => void;
  range?: { start: number; end: number };
  isFormSubmitted?: string;
  outletId?: string;
  businessId?: string;
  serviceDetail?: any;
  resourceDetail?: any;
  venueList?: any;
  onClose?: () => void;
  region?: string;
  handleAddonPopover: any;
  getServiceFee?: any;
  availableResources: any;
  handleBookingList: any;
  editBooking: boolean;
  navigateStepperTab: (value) => void;
  getReservationDetails: any;
  updateSlotSetting?: any;
}

const iniValues = (
  calendarEvent?: CalendarEvent,
  range?: { start: any; end: any }
): CalendarEvent => {
  if (calendarEvent) {
    return merge({}, {
      day: new Date(),
      color: '',
      description: '',
      title: '',
      end: null,
      start: new Date(),
      serviceCategory: '',
      serviceDescription: [],
      estimateTime: '',
      waitingTime: '',
      resourceIds: [],
      name: "",
      email: "",
      phone: "",
      submit: null
    }, calendarEvent);
  }

  if (range && range.start !== null) {
    return merge({}, {
      day: new Date(),
      color: '',
      description: '',
      title: '',
      end: new Date(range.end),
      start: new Date(range.start),
      serviceCategory: '',
      serviceDescription: [],
      estimateTime: '',
      waitingTime: '',
      resourceIds: [],
      name: "",
      email: "",
      phone: "",
      submit: null
    }, calendarEvent);
  }

  return {
    day: new Date(),
    color: '',
    description: '',
    title: '',
    end: null,
    start: new Date(),
    serviceCategory: '',
    serviceDescription: [],
    estimateTime: '',
    waitingTime: '',
    resourceIds: [],
    name: "",
    email: "",
    phone: "",
    submit: null
  };
};

const CreateReservation: FC<CreateReservationProps> = (props) => {
  const {
    openAddonPopover,
    date,
    handleDateChange,
    calendarEvent,
    handleProceedClick,
    onStartTimeChange,
    range,
    isFormSubmitted,
    outletId,
    businessId,
    serviceDetail,
    resourceDetail,
    onClose,
    region,
    handleAddonPopover,
    getServiceFee,
    handleBookingList,
    editBooking, // this helps us to determine if booking is created or edited
    navigateStepperTab,
    getReservationDetails
  } = props;
  const dispatch = useDispatch();
  const { settings } = useSettings();
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const formRef = useRef(null);
  const { hours, game, person } = defaultName;
  const { bookingData, bookingItem, depositDetails, waitDepositDetails, bookingDetail, locationDetails, isIpad, isMobile, planQuestions, quesExpanded, venueList, adminHost } = useSelector((state) => state.calendar);
  const { splitPayDetails, currentSplitIndex, isCurrentSplit, deleteArray, currentSplitId, isSplit } = useSelector((state) => state.payment);
  const calendarValues = useSelector((state) => state.calendarForm);
  const [currentPlanTab, setCurrentPlanTab] = useState<string>('');
  const [currentSlotTab, setCurrentSlotTab] = useState<string>('');
  const [currentPlanId, setCurrentPlanId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [planList, setPlanList] = useState<any>();
  const [planDetail, setPlanDetail] = useState<any>();
  const [details, setDetails] = useState<any>();
  const [slotDetail, setSlotDetail] = useState<any>([]);
  const [guestDetail, setGuestDetail] = useState<any>([]);
  const [serviceCategory, setServiceCategory] = useState<any>([]);
  const [serviceDescription, setServiceDescription] = useState<any>([]);
  const [serviceDes, setServiceDes] = useState<any>([]);
  const [serviceCat, setServiceCat] = useState<any>('');
  const [currentVenue, setCurrentVenue] = useState<any>([]);
  const [currentGame, setCurrentGame] = useState<number>();
  const [currentHour, setCurrentHour] = useState<number>();
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [bookingStartTime, setBookingStartTime] = useState<any>();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [bookingEndTime, setBookingEndTime] = useState<any>(null);
  const [gameDuration, setGameDuration] = useState<number>();
  const [resetCounter, setResetCounter] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [dialogTitle, setDialogTitle] = useState<any>('');
  const [dialogMsg, setDialogMsg] = useState<any>('');
  const [proceed, setProceed] = useState<boolean>(false);
  const [addWaitlist, setAddWaitlist] = useState<string>('');
  const [hrs, setHrs] = useState<any>();
  const [mins, setMins] = useState<any>();
  const [venueResource, setVenueResource] = useState<any>();
  const [venueAvailList, setVenueAvailList] = useState<any>();
  const [timeSlots, setTimeSlots] = useState<any>();
  const [session, setSession] = useState<boolean>(false);
  const [planMsg, setPlanMsg] = useState<string>(t('reservationMessages.NoPlanSelected'));
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);
  const [isSingleFrequency, setIsSingleFrequency] = useState<boolean>(false);
  const [isSingleSlot, setIsSingleSlot] = useState<boolean>(false);
  const [isAvialLoading, setIsAvialLoading] = useState<boolean>(false);
  const [autoAssign, setAutoAssign] = useState<boolean>(false);
  const [taglist, setTagList] = useState([]);
  const [currentTag, setCurrentTag] = useState<string[]>([]);
  const [newAmounts, setNewAmounts] = useState<any>({ paidAmount: 0.00, newTotal: 0.00, balance: 0.00, refundAmount: 0.00, isDiff: false, prevTotal: 0.00 });
  const [onUpdateLoading, setOnUpdateLoading] = useState<boolean>(false);
  const [isRefund, setIsRefund] = useState<boolean>(false);
  const [openUpdateDialog, setOpenUpdateDialog] = useState<boolean>(false);
  const [serviceDetails, setServiceDetails] = useState<any>({});
  const [isLaneUpdate, setIsLaneUpdate] = useState<boolean>(false);
  const [customerDetails, setCustomerDetails] = useState<any>({ name: '', email: '', phome: '', guestHonorName: '', guestHonorAge: '', bookingHost: '' });
  const [selectedReservationSlot, setSelectedReservationSlot] = useState<any>({});
  const [scheduleIndex, setScheduleIndex] = useState<any>({
    scheduleIndex: -1,
    dateRangeIndex: -1,
    singleDateIndex: -1
  });
  const [previousSelectedPlan, setPreviousSelectedPlan] = useState<any>({});
  const [isHidePlanData, setIsHidePlanData] = useState<boolean>(false);
  const [refundDetail, setRefundDetail] = useState<any>([]);
  const [transactionDetail, setTransactionDetail] = useState<any>();
  const [packageCount, setPackageCount] = useState<number>(undefined);
  const [isPackageExceed, setIsPackageExceed] = useState<boolean>(false);
  const [addonList, setAddonList] = useState<any>();
  const [isFetchingPlanDetail, setFetchingPlanDetail] = useState<boolean>(false);
  const [isTagsLoading, setIsTagsLoading] = useState<boolean>(false);
  const [isPlanLoading, setIsPlanLoading] = useState<boolean>(false);
  const [timeSlotsLoading, setTimeSlotsLoading] = useState<boolean>(false);
  const [maxAddGuestCount, setMaxAddGuestCount] = useState<any>({
    count: '',
    error: false
  });
  const [isSkipDateValidation, setIsSkipDateValidation] = useState<boolean>(false);
  const [maxBookingGuestCount, setMaxBookingGuestCount] = useState(0);
  const [planNotFound, setPlanNotFound] = useState<boolean>(false)
  var samePlanData = { isSame: false, type: '' }; // this helps us to determine on edit if same plan type is selected and stores the type of plan
  var isEdit: boolean = editBooking; // this boolean helps us to determine on edit if data will persist or reset based on same plan
  var isSingleDate: boolean = false; // this boolean helps us to determine on edit if booking was created on holiday date or not
  var isAvailabilityFetched = false;

  useEffect(() => {
    setSelectedTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
  }, [isPlanLoading, bookingData, bookingItem, resetCounter, serviceDes, serviceCat, venueResource, currentVenue])

  useEffect(() => {
    if (!editBooking) {
      if (!serviceCat && resourceDetail && resourceDetail.title) {
        setServiceCat(resourceDetail.title);
        setCurrentTag(undefined);
        const tempDes = [];
        tempDes.push(resourceDetail.extendedProps.description);
        setServiceDes([...serviceDes, resourceDetail.extendedProps.description]);
      }
    }
  }, []);

  useEffect(() => {
    console.log("bookingData", bookingData);
    console.log("bookingItem", bookingItem);
  }, [bookingData, bookingItem]);

  useEffect(() => {
    dispatch(setBookingItem(bookingItemJson));
    dispatch(setBookingData(bookingDataJson));
    dispatch(setDepositDetails(depositDetailsJson));
    dispatch(setWaitDepositDetails(depositDetailsJson));
    // !editBooking && dispatch(setBookingDetail({}));
  }, []);

  useEffect(() => {
    if (!isEdit) {
      if (!editBooking) { resetDataSet(); }
      if (taglist) {
        const bookingDate = onCalendarClick();
        if (serviceCat || (resourceDetail && Object.keys(resourceDetail).length)) {
          let service = "";
          if (serviceCat) {
            service = serviceCat;
          } else if (resourceDetail && resourceDetail.title) {
            service = resourceDetail.title;
          }
          getServicePlanList(service, bookingDate);
        } else {
          getServicePlanList("", bookingDate);
        }
      }
    }

  }, [date]);

  useEffect(() => {
    if (!isEdit) {
      if (formRef && formRef.current) {
        const formValues = formRef.current?.values;
        const start = formValues.start;
        const val1 = moment(start).format(); //d
        const val = moment(start).tz(region ? region : defaultRegion).format('hh:mm A');

        const date1 = moment(date).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
        const startTime = moment(`${date1} ${val}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);

        setHrs(startTime.hour());
        setMins(startTime.minute());

        setBookingStartTime(startTime.toISOString()); //t
        // if (!isIpad && !isMobile) {
        onStartTimeChange(start);
        // }
      }
    } else {
      const start = bookingDetail.start;
      const val1 = moment(start).format(); //d
      const val = moment(start).tz(region ? region : defaultRegion).format('hh:mm A');
      const date1 = moment(date).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
      const parts = val1.slice(0, -1).split('T'); //d
      const startTime = moment(`${date1} ${val}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);

      setHrs(startTime.hour());
      setMins(startTime.minute());
      setBookingStartTime(startTime.toISOString()); //t
      // if (!isIpad && !isMobile) {
      onStartTimeChange(start);
      // }
    }
  }, []);

  useEffect(() => {
    const initializeData = async () => {
      try {
        // Get venue details if needed
        if (!venueList) {
          await getVenueDetailList();
        } else {
          setServiceCategory(venueList.serviceCategory);
        }

        // Get tag list in parallel with venue details
        await Promise.all([
          getTagList()
        ]);

      } catch (error) {
        console.error('Error initializing data:', error);
        // Handle error appropriately - maybe show a notification
        enqueueSnackbar('Error fetching service category', { variant: 'error' });
      }
    };

    initializeData();
  }, []);

  // fetch latest booking data if booking is edited
  useEffect(() => {
    const fetchBookingData = async () => {
      try {
        await getReservationDetails(bookingDetail);
      } catch (error) {
        console.error('Error fetching latest booking data:', error);
      }
    };
    if (editBooking && bookingDetail) {
      fetchBookingData();
    }
  }, []);

  const getTransaction = async (bdata) => {
    try {
      if (!bdata.splitPayment || !isCurrentSplit) {
        return;
      }
      if (bdata.splitPayment) {
        const req = { outletId: bdata.outletId, bookingId: bdata.bookingId && bdata.itemId ? bdata.bookingId : '', itemId: bdata.itemId };
        let res = await Asf.user.getSplitCustomerList(req);
        setTransactionDetail(res.data.splitPayments);
        dispatch(setSplitPayDetails(res.data));
      }
    } catch (error) {
      console.log('Error fetching split customer list', error);
    }
  }

  // if edit, set booking values by default
  useEffect(() => {
    if (bookingDetail && isEdit) {
      let temp = JSON.parse(JSON.stringify(bookingDetail));
      setNewAmounts({ paidAmount: temp.paymentDetails.depositAmounts.paidAmount, newTotal: 0.00, balance: 0.00, refundAmount: 0.00, isDiff: false, prevTotal: 0.00 });
      getTransaction(bookingDetail);
      if (!isLaneUpdate && planList && planList.length) {
        // set booking times
        setBookingEndTime(bookingDetail.end);
        // set service category
        setServiceCat(bookingDetail.serviceCategory);
        // select booking plan by default
        setCurrentSlotTab(bookingDetail.planType);
        setCurrentPlanTab('BUY_NOW');
        // set tag value (support for single tag only)
        if (bookingDetail.tagDetails && bookingDetail.tagDetails.id) {
          let tags = [];
          tags.push(bookingDetail.tagDetails.id);
          setCurrentTag(tags);
        }
        setTotalPrice(bookingDetail.paymentDetails.depositAmounts.dealAmount);
        setSession(bookingDetail.sessionStatus);
        if (!bookingDetail.isPackageSession && !bookingDetail.sessionStatus) {
          const slotTemp = getSlotOnEdit(bookingDetail.planType, bookingDetail);
          bookingDetail.planType === game ? setCurrentGame(parseFloat(slotTemp)) : (bookingDetail.planType === hours ? setCurrentHour(parseFloat(slotTemp)) : setCurrentHour(slotTemp));
        }
        handleChipClick(bookingDetail.serviceItemId, 'plan', true);
        // set customer values
        setCustomerDetails({
          name: bookingDetail.customerDetails?.name,
          email: bookingDetail.customerDetails?.email,
          phone: bookingDetail.customerDetails?.phone,
          guestHonorName: bookingDetail.customerDetails?.guestHonorName,
          guestHonorAge: bookingDetail.customerDetails?.guestHonorAge,
          bookingHost: bookingDetail.customerDetails?.bookingHost,
        });
        dispatch(setBookingItem(bookingDetail));
        let bData = { businessId: bookingDetail.businessId, outletId: bookingDetail.outletId, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, items: [] };
        bData.items = [];
        bData.items.push(bookingDetail);
        dispatch(setBookingData(bData));
        getAvailabilityOnEdit(bData);
      }
    }
  }, [planList]);

  const getAvailabilityOnEdit = async (bData: any) => {
    if (bData && !bData.sessionStatus && !bData.isPackageSession) {   // Adding session check for new plan list api
      const index = planList.findIndex((ind) => ind.id === bookingDetail.serviceItemId);
      const planData = planList[index];
      setPlanDetail(planData);
      // find plan schedule
      const schedule = getSchedule(planData, date);
      if (planData.newSchedule && schedule && schedule.schId) {
        schedule.sc = await fetchScheduleData(planData.id, schedule.schId)
      }
      const plan = schedule.sc;
      if (plan) {
        // hotfix: booking edit :: https://www.loom.com/share/66d3ecada0a84ecc9b9582a0a98347d8
        samePlanData = editBooking && checkSamePlanType(planData, plan, bookingDetail, bookingDetail);
        if (samePlanData && samePlanData.isSame) {
          handleVenueAvailability(bookingDetail.serviceDescription, bData, plan, undefined, undefined, true);
        }
        // hotfix: booking edit :: https://www.loom.com/share/66d3ecada0a84ecc9b9582a0a98347d8
      }
    }
  };

  const getAddonList = async (planId: string): Promise<void> => {
    try {
      let req: any, res: any;
      req = { planIdList: [planId], enable: true };
      res = await Asf.user.getDealItemAssociationList(req, bookingDetail.outletId);
      const newAddonList = await updateAddonList(res.data);
      return newAddonList;
    } catch (error) {
      console.log('Error', error);
    }
  };

  let waitPaymentDetailJson = {
    paymentMethod: "",
    transactionDetails: {
      customerTransId: "",
      transactionId: "",
      custId: ""
    },
    depositDetails: {
      upfrontDepositAmount: waitDepositDetails.depositAmount,
      upfrontDepositSymbol: waitDepositDetails.depositSymbol,
      upfrontDepositStatus: waitDepositDetails.upfrontDepositStatus === 'true' ? true : false,
      period: waitDepositDetails.period,
      refundAmount: waitDepositDetails.refundAmount,
      refundStatus: waitDepositDetails.refundStatus === 'true' ? true : false,
      refundSymbol: waitDepositDetails.refundSymbol,
      refundType: waitDepositDetails.refundType,
      timeAdvanceValue: waitDepositDetails.timeAdvanceValue
    },
    depositAmounts: {
      dealAmount: totalPrice,
      dealTax: 0,
      addonAmount: 0,
      addonTax: 0,
      paidAmount: 0
    },
    status: false,
    paymentType: "full",
    source: "frontDesk"
  };

  let paymentDetailJson = {
    paymentMethod: "",
    transactionDetails: {
      customerTransId: "",
      transactionId: "",
      custId: ""
    },
    depositDetails: {
      upfrontDepositAmount: depositDetails.depositAmount,
      upfrontDepositSymbol: depositDetails.depositSymbol,
      upfrontDepositStatus: depositDetails.upfrontDepositStatus === 'true' ? true : false,
      period: depositDetails.period,
      refundAmount: depositDetails.refundAmount,
      refundStatus: depositDetails.refundStatus === 'true' ? true : false,
      refundSymbol: depositDetails.refundSymbol,
      refundType: depositDetails.refundType,
      timeAdvanceValue: depositDetails.timeAdvanceValue,
    },
    depositAmounts: {
      dealAmount: totalPrice,
      dealTax: 0,
      addonAmount: 0,
      addonTax: 0,
      paidAmount: 0
    },
    status: false,
    paymentType: "full",
    source: "frontDesk"
  };

  const updateData = (temp: any) => {
    const tbd = JSON.parse(JSON.stringify(bookingData));
    tbd.items = [];
    tbd.items[0] = temp;
    dispatch(setBookingItem(temp));
    dispatch(setBookingData(tbd));

    return tbd;
  };

  const resetPackage = () => {
    const temp = JSON.parse(JSON.stringify(bookingItem));
    delete temp.guests;
    temp.totalGuests = 0;
    temp.venueServiceCount = 0;
    temp.paymentDetails.depositAmounts.dealAmount = 0;
    temp.paymentDetails.depositAmounts.dealTax = 0;

    updateData(temp);
    setIsPackageExceed(false);
  }

  const resetDataSet = (isPlanMsg?: boolean) => {
    setCurrentPlanId('');
    setSlotDetail([]);
    setGuestDetail([]);
    setTotalPrice(0);
    setBookingEndTime(null);
    setGameDuration(0);
    setCurrentPlanTab('');
    setCurrentSlotTab(hours);
    setCurrentVenue([]);
    setCurrentGame(null);
    setCurrentHour(null);
    // setServiceDes([]);
    setVenueAvailList([]);
    setIsLaneUpdate(true);
    setAddWaitlist('');
    setSession(false);
    setIsSingleFrequency(false);
    setIsSingleSlot(false);
    setResetCounter(true);
    isEdit = false;
    if (!isPlanMsg) {
      setPlanMsg(t('reservationMessages.NoPlanSelected'));
    }
    if (editBooking) {
      let addonItems;
      if (bookingDetail && bookingDetail.addonItems && bookingDetail.addonItems.length) {
        addonItems = bookingDetail.addonItems;
      }
      dispatch(setBookingItem({ ...bookingItemJson, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, addonItems: addonItems, paymentDetails: bookingDetail.paymentDetails }));
      dispatch(setBookingData({ businessId: bookingDetail.businessId, outletId: bookingDetail.outletId, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, items: { ...bookingItemJson, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, addonItems: addonItems, paymentDetails: bookingDetail.paymentDetails } }))
    } else {
      dispatch(setBookingItem(bookingItemJson));
      dispatch(setBookingData(bookingDataJson));
    }
  };

  const resetGuests = (tab) => {
    const tbd = JSON.parse(JSON.stringify(bookingData));
    const temp = JSON.parse(JSON.stringify(bookingItem));
    if (bookingData && bookingData.items && bookingData.items.length) {
      delete temp.guests;
      if (editBooking) { }
      delete temp.paymentDetails;
      temp.totalGuests = 0;
      temp.end = null;
      temp.venueServiceCount = 0;
      temp.planType = tab;
      temp.slot = '';
      tbd.userId = '';
      dispatch(setBookingItem(temp));
      tbd.items = ([JSON.parse(JSON.stringify(temp))]);
      dispatch(setBookingData(tbd));

      return temp;
    }
  };

  const handleConfirmWaitlist = (values) => {
    setAddWaitlist('yes');
    if (bookingData && bookingData.items && bookingData.items.length) {
      const temp = confirmWaitlist(bookingItem, waitPaymentDetailJson, values, bookingStatusList);
      updateData(temp);
    }
  };

  const handleCancelWaitlist = () => {
    setAddWaitlist('no');
    onClose();
  };

  const handleResetWaitlist = (data?: any) => {
    setAddWaitlist('');
    const temp = data ? JSON.parse(JSON.stringify(data)) : JSON.parse(JSON.stringify(bookingData));
    if (temp && temp.items && temp.items.length) {
      temp.items[0].status = bookingStatusList.initiated;
      dispatch(setBookingData(temp));
      dispatch(setBookingItem(temp.items[0]));
    }
  };

  const handleTimePickerChange = (time, timeMin) => {
    // Get the outlet timezone
    const outletTimezone = region ? region : defaultRegion;

    console.log('Original time input:', time);

    // Create a moment object in the outlet timezone for the selected date
    const dateInOutletTz = moment(date).tz(outletTimezone);

    // Extract hours and minutes directly from the time picker value
    // Convert to outlet timezone first to get the correct hours
    const timeInOutletTz = moment(time).tz(outletTimezone);
    const selectedHour = timeInOutletTz.hour();
    const selectedMinute = timeInOutletTz.minute();

    console.log('Time in outlet timezone:', timeInOutletTz.format('YYYY-MM-DD HH:mm:ss z'));
    console.log('Selected hour/minute:', selectedHour, selectedMinute);

    // Set the hours and minutes directly on the date in outlet timezone
    const startTime = moment.tz(dateInOutletTz.format('YYYY-MM-DD'), outletTimezone)
      .hour(selectedHour)
      .minute(selectedMinute)
      .second(0)
      .millisecond(0);

    // Update state
    setHrs(selectedHour);
    setMins(selectedMinute);
    setBookingStartTime(startTime.toISOString());

    console.log('Final booking time (ISO):', startTime.toISOString());
    console.log('Final booking time (outlet timezone):', startTime.format('YYYY-MM-DD hh:mm A z'));

    // Pass to handler
    handleStartTime('start', startTime, timeMin);
  };

  const onCalendarClick = () => {
    if (formRef && formRef.current) {
      const formValues = formRef.current?.values;
      const start = formValues.start;
      const val = moment(bookingStartTime ? bookingStartTime : start).tz(region ? region : defaultRegion).format('hh:mm A');

      const date1 = moment(date).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
      const startTime = moment(`${date1} ${val}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);
      return startTime.toISOString();
    }
  };

  const handleStartTime = (key, val, timeMin) => {
    if (formRef && formRef.current) {

      // const temphrs = moment(val).hour();
      // const tempmins = moment(val).minute();
      // setHrs(temphrs);
      // setMins(tempmins);
      // const date1 = moment(date).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
      // const val1 = moment(val).format('hh:mm A');
      // const startTime = moment(`${date1} ${val1}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);
      // setBookingStartTime(startTime.toISOString()); //t
      // if (!isIpad && !isMobile) {
      onStartTimeChange(val);
      // }
      if (!editBooking) {
        resetDataSet();
        getServicePlanList("", "");
      }
      else {
        samePlanData = editBooking && checkSamePlanType(planDetail, details, bookingItem, bookingDetail); // check for same plan configuration on edit
        if (bookingDetail.serviceItemId === currentPlanId || currentPlanId && samePlanData && samePlanData.isSame) {
          handlePlanOnTimeUpdate(val);
        } else {
          resetDataSet();
          getServicePlanList("", "");
        }
      }

    }
  };

  const handlePlanOnTimeUpdate = (start) => {
    isEdit = false;
    setIsLaneUpdate(true);
    setCurrentVenue(undefined);
    // get reservation slot for new time
    const startMins = (moment(start).tz(region ? region : defaultRegion).hour() * 60) + moment(start).tz(region ? region : defaultRegion).minute();
    const reservationSlot: any = getReservationSlot(details, startMins, region);
    if (reservationSlot) {
      // check if different slot, update slot and prices
      let temp: any;
      let newFromMin, selectedFromMin;
      if (selectedReservationSlot && Object.keys(selectedReservationSlot).length) {
        newFromMin = reservationSlot.fromMin ? reservationSlot.fromMin : (moment(reservationSlot.from).tz(region ? region : defaultRegion).hour() * 60) + moment(reservationSlot.from).tz(region ? region : defaultRegion).minute();
        selectedFromMin = selectedReservationSlot.fromMin ? selectedReservationSlot.fromMin : (moment(selectedReservationSlot.from).tz(region ? region : defaultRegion).hour() * 60) + moment(selectedReservationSlot.from).tz(region ? region : defaultRegion).minute();
      }
      if (!selectedReservationSlot || (selectedReservationSlot && newFromMin !== selectedFromMin)) {
        // update start end time accordingly
        temp = getUpdatedTimes(bookingDetail.planType, bookingDetail.slot, start, bookingItem, region, bookingDetail.planType === game ? bookingDetail.perGameDuration : undefined);
        setBookingEndTime(moment(temp.end).toDate());
        // get slot detail
        const slot = getSlotDetails(reservationSlot, bookingDetail.planType);
        setSlotDetail(slot);
        if (currentSlotTab === person) {
          let guests = [];
          slot.map((slot) => {
            const gs = slot.timeFrame.find((tf) => (tf.time == bookingDetail.slot));
            if (gs) {
              guests.push({ ...gs, type: slot.type });
            }
          });
          if (!guests.length) {               // temp fix for per person timeframe bug
            const tempSlot = slot[0].timeFrame[0];
            setCurrentHour(tempSlot.time);
            guests.push({ ...tempSlot, type: slot[0].type });
            temp.slot = tempSlot.time;
            // set updated time according to new slot again
            temp = getUpdatedTimes(bookingDetail.planType, tempSlot.time, start, bookingItem, region, bookingDetail.planType === game ? bookingDetail.perGameDuration : undefined);
            setBookingEndTime(moment(temp.end).toDate());
          }
          setGuestDetail(guests);
          temp = getPerPersonGuests(temp, guests);
          // set guest and lane count
          const guestData = getVenueServiceCount(currentSlotTab, temp.guests, details, slot);
          temp.totalGuests = guestData.totalGuest;
          temp.venueServiceCount = guestData.venueCount;
        }
        // update prices
        temp = updatePriceOnEdit(temp, slot, details);
      } else {
        // update start end time accordingly
        temp = JSON.parse(JSON.stringify(bookingItem));
        temp = getUpdatedTimes(bookingDetail.planType, temp.slot, start, bookingItem, region, bookingDetail.planType === game ? bookingDetail.perGameDuration : undefined);
        setBookingEndTime(moment(temp.end).toDate());
      }
      const tbd = updateData(temp);
      if (details.minGuest && temp.totalGuests >= details.minGuest) {     // check for min guest
        handleVenueAvailability(temp.serviceDescription, tbd);
      }
    } else {
      setSelectedReservationSlot(undefined);
      setSlotDetail(undefined);
      setVenueAvailList(undefined);
      setPlanMsg(t('reservationMessages.planNotAvailable'));
    }
  };

  const handleCalendarDate = (date) => {
    setIsSkipDateValidation(false);
    const date1 = moment(date).format("YYYY-MM-DD");
    const time = moment(bookingStartTime).tz(region ? region : defaultRegion).format('hh:mm A');
    const startTime = moment(`${date1} ${time}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);
    // tarni
    setBookingStartTime(startTime.toISOString()); //t
    // if (!isIpad && !isMobile) {
    onStartTimeChange(startTime);
    handleDateChange(date);
    // } else {     
    //   dispatch(updateState('date', startTime));
    // }
    if (!editBooking) {
      resetDataSet();
    } else {
      handlePlanOnDateUpdate(date, startTime);
    }
  };

  const handlePlanOnDateUpdate = async (date: Date, start) => {
    isEdit = false;
    setIsLaneUpdate(true);
    setCurrentVenue(undefined);
    // get schedule for new date
    let schedule: any = getSchedule(planDetail, date);
    if (planDetail.newSchedule && schedule && schedule.schId) {
      schedule.sc = await fetchScheduleData(planDetail.id, schedule.schId)
    }
    if (schedule && schedule.sc && schedule.sc.dateRange) {
      // check if edit booking is allowed even if start and end date is expired
      let schedule1 = getScheduleData(date, schedule.sc, false);
      if (schedule1) {
        schedule = { ...schedule, ...schedule1 };
      } else {
        schedule = { ...schedule, sc: undefined };
      }
    }
    let temp: any;
    if (schedule.sc) {
      setScheduleIndex({
        scheduleIndex: schedule.schIndex,
        dateRangeIndex: schedule.dateRangeIndex,
        singleDateIndex: schedule.singleDateIndex
      });
      // check for same schedule, else reset all data
      if (schedule.schIndex === scheduleIndex.scheduleIndex && schedule.dateRangeIndex === scheduleIndex.dateRangeIndex && schedule.singleDateIndex === scheduleIndex.singleDateIndex) {
        // update start end time accordingly
        if (planDetail && (planDetail.sessionStatus) || (planDetail.packageStatus && details && details.reservationSlotType === 'session')) {
          const slots = await getPlanTimeSlots(planDetail, details, currentSlotTab, undefined, undefined, date);
          if (slots) {
            const temp = getUpdatedTimesForSession(currentHour, slots, bookingItem);
            setBookingEndTime(moment(temp.end).toDate());
            const tbd = updateData(temp);
            handleVenueAvailability(temp.serviceDescription, tbd);
          }
        } else {
          temp = getUpdatedTimes(bookingDetail.planType, bookingDetail.slot, start, bookingItem, region, bookingDetail.planType === game ? bookingDetail.perGameDuration : undefined);
          setBookingEndTime(moment(temp.end).toDate());
          const tbd = updateData(temp);
          handleVenueAvailability(temp.serviceDescription, tbd);
        }
      } else {
        setFetchingPlanDetail(false);
        resetDataSet();
      }
    } else {
      setFetchingPlanDetail(false);
      resetDataSet();
    }
  };

  // this function is to handle the data on service category change on create & edit flow
  const handleServiceCategory = async (setFieldValue, name, val) => {
    setIsSkipDateValidation(false);
    setIsLaneUpdate(true);
    const newService = val.target.value;
    setFieldValue(name, newService);
    setServiceCat(newService);
    const planResponse = await getServicePlanList(newService);
    if (planResponse) {
      if (editBooking) {
        if (planResponse.serviceItems.findIndex((ind: any) => ind.id === planResponse.previousSelectedPlan.id) === -1) {
          // if plan not found on service category change
          setIsHidePlanData(true);
          setPlanMsg(t('reservationMessages.NoPlanSelected'));
          setPreviousSelectedPlan(planResponse.previousSelectedPlan);
        } else {
          // check if plan available for selected schedule
          const venueIndex = details && details.venueDetail && details.venueDetail.length && details.venueDetail.findIndex((venue) => venue.serviceCategory === newService);
          if (venueIndex !== -1) {
            if ((!slotDetail || (slotDetail && !slotDetail.length)) || (!guestDetail || (guestDetail && !guestDetail.length))) {
              setIsHidePlanData(true);
            }
            const venueDetails: any = getPlanVenueDetails(details, newService);
            setServiceDescription(venueDetails && venueDetails.description);
            setServiceDes(venueDetails && venueDetails.serviceDescription); // for single service description
            updateServiceCategory(newService, venueDetails && venueDetails.serviceDescription ? venueDetails.serviceDescription : '');

          }
          // if plan not found in service category, show message to user
          else {
            setIsHidePlanData(true);
            setPlanMsg(t('reservationMessages.serviceNotAvailable'));
            setPreviousSelectedPlan(planResponse.previousSelectedPlan);
            setCurrentPlanId(undefined);
          }
        }
      } else {
        updateServiceCategory(newService, [])
      }
    } else {
      setIsHidePlanData(true);
      setPlanMsg('No Plans Available to show.');
    }
  };

  // this function is to update the service category changes in booking data
  const updateServiceCategory = (service, description) => {
    if (!editBooking) { resetDataSet(); }
    if (service === "0") {
      setServiceCat('');
      getServicePlanList("");
    } else {
      setVenueAvailList(undefined);
      setIsLaneUpdate(true);
      setCurrentVenue([]);
      const temp = JSON.parse(JSON.stringify(bookingItem));
      if (bookingData.items && bookingData.items.length) {
        temp.serviceCategory = service;
        temp.serviceDescription = description;
        temp.resourceIds = [];
        const bData = updateData(temp);
        if (editBooking) { handleVenueAvailability(description, bData, details, service, true); }
      }
    }
  };

  const handleTagChange = (value) => {
    if (!editBooking) { resetDataSet(); };
    let tags: string | string[] = [];
    if (currentTag && currentTag.length) {
      const index = currentTag && currentTag.length && currentTag.findIndex((tag) => tag === value);
      if (index === -1) {
        tags.push(value);
        setCurrentTag(tags);
      } else {
        tags = currentTag;
        tags.splice(index, 1);
        setCurrentTag(tags);
      }
    } else {
      tags.push(value);
      setCurrentTag(tags);
    }
    if (!tags.length) {
      tags = "";
    }
    const temp = JSON.parse(JSON.stringify(bookingItem));
    temp.tagDetails = getTagDetails(tags, taglist);
    updateData(temp);
    if (editBooking) {
      handleTagChangeOnUpdate(tags);
    } else {
      getServicePlanList("", "", tags);
    }
  };

  // this function is to handle data persist on tag change on edit
  const handleTagChangeOnUpdate = async (tags: any) => {
    try {
      const planResponse = await getServicePlanList("", "", tags);
      if (planResponse) {
        if (planResponse.serviceItems.findIndex((ind: any) => ind.id === planResponse.previousSelectedPlan.id) === -1) {
          // if plan not found on tag change
          setIsHidePlanData(true);
          setPlanMsg(t('reservationMessages.NoPlanSelected'));
          setPreviousSelectedPlan(planResponse.previousSelectedPlan);
        } else {
          // if plan found in tag, persist data
          setCurrentTag(tags);
          const temp = JSON.parse(JSON.stringify(bookingItem));
          temp.tagDetails = getTagDetails(tags, taglist);
          updateData(temp);
        }
      }
    } catch (error) {
      console.log('error', error);
    }
  };

  const handleFrequencySelections = (currentTab: string) => {
    setIsSingleSlot(false);
    if (currentTab === game && details && details.maxGame) {
      if (details.maxGame === 1) {
        setCurrentGame(1);
        updateGame(1);
      } else {
        setCurrentGame(null);
        setCurrentHour(null);
      }
    } else if (currentTab === hours && details && details.bookingDuration) {
      if (details.bookingDuration.length === 1) {
        const hour = details.bookingDuration[0].value;
        setCurrentHour(hour);
        updateHour(hour);
      } else {
        setCurrentGame(null);
        setCurrentHour(null);
      }
    }
  };

  const handleTabChange = (value, type) => {
    if (type === 'plan') {
      resetDataSet();
      setCurrentPlanTab(value);
      if (value === 'BUY_NOW') {
        getServicePlanList(value);
      } else {
        setCurrentPlanTab(value);
        setPlanList(undefined);
      }
    } else if (type === 'slot') {
      isEdit = false;
      setCurrentSlotTab(value);
      let temp: any = resetGuests(value);
      handleFrequencySelections(value);
      setSlotData(details, value, temp, undefined, undefined, undefined, undefined, true);
      setTotalPrice(0.00);
      setBookingEndTime(null);
      setResetCounter(true);
      // setServiceDes([]);
    }
  };

  const getCount = (type: string, item: string, isGCItem?: boolean) => {
    const guests = bookingData && bookingData.items && bookingData.items[0] && bookingData.items[0].guests;
    let guestData;
    if (!type) {
      guestData = guests && guests[0];
    } else {
      guestData = guests && guests.find((guest: any) => guest.name === type);
    }
    if (guestData) {
      if (item) {
        let items = isGCItem ? guestData.gameCardIncluded : guestData.itemsIncluded
        const itemData = items && items.length && items.find((itm: any) => itm.name.toLowerCase() === item.toLowerCase());
        if (itemData) {
          return itemData.count;
        } else {
          return 0;
        }
      } else {
        return guestData.count;
      }
    } else {
      return 0;
    }
    // return guestData && guestData.count;
  };

  const checkShowItemCount = (type: string) => {
    if (bookingData && bookingData.items && bookingData.items.length) {
      const index = bookingData.items.findIndex((da: any) => da.planType === game);
      if (index !== -1) {
        const guests = bookingData.items[index].guests;
        const guest = guests && guests.find((gu: any) => gu.name === type);
        if (guest) {
          return guest.count;
        }
        return 0;
      }
      return 0;
    }
    return 0;
  };

  // this function is to set guest data by default on update
  const setGuestDataOnUpdate = () => {
    const temp = JSON.parse(JSON.stringify(bookingItem));
    temp.guests = bookingDetail.guests;
    const tBD = updateData(temp);
    return { temp, tBD };
  };

  const setSlotData = (plan: any, currentTab: string, temp: any, tBD?: any, sessionFlag?: boolean, startMins?: number, i?: number, planData?: any, autoSelect?: boolean) => {
    let selectedPlan = planData ? planData : planDetail;
    const selectedTimePlan = getReservationSlot(plan, startMins, region, bookingStartTime);
    if (selectedTimePlan !== undefined) {
      setSelectedReservationSlot(selectedTimePlan);
      // setServiceDes([]);
      if (!isEdit) {
        setVenueAvailList(undefined);
        setIsLaneUpdate(true);
        setCurrentVenue([]);
      }
      if (addWaitlist) {
        handleResetWaitlist(tBD);
      }
      if (sessionFlag) {
        setSlotDetail(selectedTimePlan && selectedTimePlan.pricePerPerson);
        updateTimeFrame(i, selectedTimePlan.pricePerPerson, tBD, temp, undefined, undefined, sessionFlag, autoSelect, plan);
      } else {
        // handleFrequency(plan, currentTab, temp, selectedTimePlan, tBD);
        if ((selectedPlan && selectedPlan.packageStatus && plan.reservationSlotType === 'session') || (editBooking && isEdit && bookingDetail && bookingDetail.isPackageSession)) {
          // if (isEdit && !autoSelect) {
          //   handlePlanOnUpdate(plan, temp, timeSlots[i]);
          // } else {
          setSlotDetail(selectedTimePlan.pricePerHours);
          updateTimeFrame(i, selectedTimePlan.pricePerHours, tBD, temp, undefined, undefined, sessionFlag, autoSelect, plan);
          // }
        } else {
          let slot: string = isEdit ? bookingDetail.planType : getCurrentSlot(plan, selectedTimePlan, currentTab);
          setCurrentSlotTab(slot);
          handleSlotDetail(selectedTimePlan, plan, slot, temp, tBD, undefined, autoSelect, selectedPlan);
        }
      }
    } else {
      setVenueAvailList(undefined);
      setPlanMsg(t('reservationMessages.planNotAvailable'));
      return;
    }

  };

  const handleSlotDetail = (selectedTimePlan: any, plan: any, slot: string, temp: any, tBD: any, startTime: number, autoSelect: boolean, planData: any) => {
    try {
      if (slot === hours) {
        setSlotDetail(selectedTimePlan.pricePerHours);
        if (!isEdit) {
          if (plan && plan.bookingDuration && plan.bookingDuration.length === 1) {
            const hour = plan.bookingDuration[0].value;
            setCurrentHour(hour);
            updateHour(hour, temp, tBD);
          }
        } else {
          setBookingEndTime(moment(bookingDetail.end).toDate());
          setGuestDataOnUpdate();
        }
      } else if (slot === game) {
        setSlotDetail(selectedTimePlan.pricePerGame);
        if (!isEdit) {
          if (plan && plan.maxGame === 1) {
            setCurrentGame(1);
            updateGame(1, temp);
          }
        } else {
          setBookingEndTime(moment(bookingDetail.end).toDate());
          setGuestDataOnUpdate();
        }
      } else if (slot === person) {
        setSlotDetail(selectedTimePlan.pricePerPerson);
        // update session state based on new plan details
        setSession(planData && planData.sessionStatus);
        const tempDetail = selectedTimePlan.pricePerPerson;
        let timeFrame = [];
        let hours = [];
        tempDetail && tempDetail.map((sl: any) => {
          if (sl.timeFrame) {
            sl.timeFrame.map((tf) => {
              const index = timeFrame.findIndex((ind) => (tf.time == ind));
              if (index === -1 && tf.time !== '') {
                hours.push(tf.time);
              }
              timeFrame.push(tf.time);
            })
          }
        })
        if (!isEdit) {
          if (tempDetail[0].isSlotSetting) {
            // check minimum guest of plan
            let minguest = plan && plan.minGuest
            const detail: any = getPerPersonSlot(minguest, tempDetail);
            setCurrentHour(detail.time);
            updateTimeFrame(detail.time, tempDetail, tBD, temp, false, minguest);
          } else if (hours && hours.length === 1) {
            const tempHour = hours[0];
            setCurrentHour(parseFloat(tempHour));
            updateTimeFrame(parseFloat(tempHour), tempDetail, tBD, temp, undefined, undefined, undefined, undefined, plan, planData);  // added plan param to get correct sameplandata details
          } else {
            setCurrentGame(null);
            setCurrentHour(null);
          }
        } else {
          setBookingEndTime(moment(bookingDetail.end).toDate());
          const bData = setGuestDataOnUpdate();
          updateTimeFrame(bookingDetail.slot, tempDetail, bData.tBD, bData.temp, undefined, undefined, undefined, autoSelect);
        }
      }
    } catch (error) {
      console.log('slotdetail error', error);
    }
  };

  const handleProceed = () => {
    if (formRef && formRef.current) {
      const formValues = formRef.current?.values;
      // if (!isIpad && !isMobile) {
      onStartTimeChange(formValues.start);
      // }
    }
    // handleProceedClick(secondaryEmail);
    handleProceedClick();
  };

  const handlePlanOnUpdate = (plan, tempItem, session?: any, autoSelect?: boolean) => {
    const startHourMin = (moment(session && session.startTimeStamp ? session.startTimeStamp : tempItem.start).tz(region ? region : defaultRegion).hour() * 60) + moment(session && session.startTimeStamp ? session.startTimeStamp : tempItem.start).tz(region ? region : defaultRegion).minute();
    const slot: any = getReservationSlot(plan, startHourMin, region);
    if (slot) {
      let temp = JSON.parse(JSON.stringify(tempItem));
      let tempSlotDetail = getSlotDetails(slot, samePlanData.type);
      setSlotDetail(tempSlotDetail);
      // set new timings
      if (samePlanData.type === 'PACKAGE_SESSION' || samePlanData.type === 'SESSION') {
        temp.start = session.startTimeStamp;
        temp.end = session.endTimeStamp;
        temp.slot = 1;
        setBookingEndTime(moment(session.startTimeStamp).toDate());
        if (samePlanData.type === 'SESSION') {
          let guests = getGuestDetails(tempSlotDetail, temp);
          setGuestDetail(guests);
          temp = getPerPersonGuests(temp, guests);
        }
      } else if (samePlanData.type === 'PACKAGE' || samePlanData.type === 'PER_HOUR' || samePlanData.type === 'PER_GAME' || samePlanData.type === 'PER_PERSON') {
        let guests = [];
        const duration = samePlanData.type === 'PER_GAME' ? getEvent(temp, plan) : getDuration(temp, plan, samePlanData.type === 'PACKAGE' ? hours : samePlanData.type, tempSlotDetail, bookingDetail.slot);
        if (duration) {
          temp = getUpdatedTimes(samePlanData.type === 'PACKAGE' ? hours : samePlanData.type, duration, bookingStartTime, temp, region);
          setBookingEndTime(moment(temp.end).toDate());
          if (samePlanData.type === 'PER_PERSON') {
            guests = getGuestDetails(tempSlotDetail, temp);
            setGuestDetail(guests);
            temp = getPerPersonGuests(temp, guests);
          }
          bookingDetail.planType === game ? setCurrentGame(parseFloat(getSlotOnEdit(bookingDetail.planType, bookingDetail))) : setCurrentHour(parseFloat(getSlotOnEdit(bookingDetail.planType, bookingDetail)));
          // samePlanData.type === 'PER_GAME' ? setCurrentGame(temp.slot) : setCurrentHour(temp.slot);
          setCurrentSlotTab(samePlanData.type === 'PACKAGE' || samePlanData.type === 'PER_HOUR' || samePlanData.type === 'PER_PERSON' ? (samePlanData.type === 'PER_PERSON' ? person : hours) : game);
        } else {
          return;
        }
      }
      let tempSlot;
      if (samePlanData.type === 'PACKAGE' || samePlanData.type === 'PACKAGE_SESSION') {
        tempSlot = hours;
      } else if (samePlanData.type === 'SESSION') {
        tempSlot = person;
      } else {
        tempSlot = samePlanData.type;
      }
      // set guest count
      if (!temp.guests) { temp.guests = bookingDetail.guests }
      const guestData = getVenueServiceCount(tempSlot, temp.guests, plan, tempSlotDetail);
      temp.totalGuests = guestData.totalGuest;
      temp.venueServiceCount = guestData.venueCount;
      if (samePlanData.type === 'PACKAGE_SESSION' || samePlanData.type === 'PACKAGE') {
        setIsPackageExceed(checkPackageCount(plan, tempItem));
      } else {
        setIsPackageExceed(false);
      }
      // set new prices
      if (!temp.planType) {
        if (currentSlotTab === game) {
          temp.planType = game;
        } else if (currentSlotTab === hours) {
          temp.planType = hours;
        } else if (currentSlotTab === person) {
          temp.planType = person;
        }
      }
      temp = updatePriceOnEdit(temp, tempSlotDetail, plan);
      // update booking data
      const tbd = updateData(temp);
      // get venue details
      if (plan.minGuest && guestData.totalGuest >= plan.minGuest) {  // check for min guest
        handleVenueAvailability(temp.serviceDescription, tbd, plan, undefined, true, autoSelect);
      }
    } else {
      setPlanMsg("Plan not available on selected time")
      resetDataSet(true);
    }
  };

  // this function is to set the timeslot selected by default for session plan on update
  const setTimeSlotsOnUpdate = (timeSlotList, plan, temp, tbd, autoSelect) => {
    if (autoSelect) {
      if (bookingDetail.start && bookingDetail.end) {
        const index = timeSlotList.findIndex((ts: any) => (ts.startTimeStamp === bookingDetail.start && ts.endTimeStamp === bookingDetail.end));
        if (index !== -1) {
          //set current hour
          setCurrentHour(index);
        }
        // set guest details
        const startHourMin = (moment(bookingDetail.start).tz(region ? region : defaultRegion).hour() * 60) + moment(bookingDetail.start).tz(region ? region : defaultRegion).minute();
        setSlotData(plan, bookingDetail.planType, temp, tbd, bookingDetail.sessionStatus, startHourMin, index, undefined, autoSelect);
      }
    } else if (timeSlotList && timeSlotList.length && samePlanData.isSame && (samePlanData.type === 'PACKAGE_SESSION' || samePlanData.type === 'SESSION')) {
      let index: number;
      let session: any;
      let tempStart = temp.start;
      // convert to timestamp
      if (typeof tempStart !== 'number') {
        tempStart = moment(tempStart).tz(region ? region : defaultRegion).valueOf();
      }
      index = timeSlotList.findIndex((ts: any) => (ts.startTimeStamp === tempStart && ts.endTimeStamp === temp.end));
      //set current hour
      index !== -1 ? setCurrentHour(index) : setCurrentHour(0);
      session = timeSlotList[index !== -1 ? index : 0];
      // set guest details
      handlePlanOnUpdate(plan, temp, session);
    }
  };

  const getPlanTimeSlots = async (plan: any, details: any, planType?: string, temp?: any, tbd?: any, newDate?: Date, autoSelect?: boolean) => {
    setTimeSlotsLoading(true);
    try {
      const outletRegion = region ? region : defaultRegion;
      let options = {
        timeZone: outletRegion
      };

      let momentDate = moment(newDate ? newDate : date).valueOf();
      const req = {
        outletId: plan.outletId,
        businessId: plan.businessId,
        serviceId: plan.serviceId,
        serviceConfigId: plan.serviceConfigId,
        serviceItemType: plan.serviceItemType,
        serviceItemId: plan.id,
        itemEntityType: 'SERVICE_ITEMS',
        date: momentDate,
        skipDateValidation: autoSelect ? editBooking && bookingDetail.serviceItemId === plan.id : isSkipDateValidation,
        dateDay: bookingDetail.overnightFlag ? bookingDetail.dateDay : undefined,
        currentBookingId: editBooking ? bookingDetail.bookingId : undefined,
      };
      const res = await Asf.user.getPlanTimeSlots(req);
      let ts = res.timeSlots;
      setTimeSlots(ts);
      if (editBooking) {
        // check is timeslot available or not
        // show timeslot if not fetched from backend
        // let index = null;
        // if (bookingDetail && bookingDetail.start && bookingDetail.end && (bookingDetail.serviceItemId === plan.id)) {
        //   if (!newDate) {
        //     newDate = temp.date;
        //   }
        //   let isSameDate: boolean = newDate ? moment(newDate).format('YYYYMMDD') === moment(bookingDetail.date).format('YYYYMMDD') : true;
        //   index = ts && ts.length && isSameDate && ts.findIndex((slot: any) => ((slot.startTimeStamp === bookingDetail.start) && (slot.endTimeStamp === bookingDetail.end)));
        //   if (index === -1 || !ts.length) {
        //     // add timeslot from booking, if not available
        //     ts.push({ startTimeStamp: bookingDetail.start, endTimeStamp: bookingDetail.end, time: moment(bookingDetail.start).tz(bookingDetail.region ? bookingDetail.region : defaultRegion).format('hh:mm A'), endTime: moment(bookingDetail.end).tz(bookingDetail.region ? bookingDetail.region : defaultRegion).format('hh:mm A') });
        //   }
        // }
        // show timeslot if not fetched from backend
        setTimeSlotsOnUpdate(ts, details, temp, tbd, autoSelect);
      }
      setTimeSlotsLoading(false);
      return res.timeSlots;
    } catch (error) {
      setTimeSlotsLoading(false);
      console.log('Error', error);
    }

  };

  const resetPlan = (planId: string) => {
    setSession(false);
    setVenueAvailList(undefined);
    setIsLaneUpdate(true);
    setCurrentVenue([]);
    setCurrentPlanId(planId);
    setSlotDetail([]);
    setProceed(false);
    setCurrentSlotTab(hours);
    setCurrentGame(null);
    setCurrentHour(null);
    setIsSingleFrequency(false);
    setIsSingleSlot(false);
    setPlanMsg(t('reservationMessages.planNotAvailable'));
    setMaxAddGuestCount({ count: '', error: false });
    if (editBooking && !samePlanData.isSame) {
      isEdit = false;
      setResetCounter(true);
    } else if (!editBooking) {
      setResetCounter(true);
    }
  };

  // this function is to check selected plan schedule has correct data
  const checkPlanConfig = (plan) => {
    let error = true;
    if (plan && plan.perHour && plan.perHour.visible) {
      plan.reservationSlots.map((reser) => {
        reser.pricePerHours.map((pph: any) => {
          if (pph.items === undefined) {
            setPlanMsg(`Please check the plan's configuration`);
            error = false;
          }
        });
      });
    }
    return error;
  };

  const setPlanData = (selectedPlan: any, selectedSchedule: any, service: string, venueDescription: string[], autoSelect: boolean) => {
    let temp, tBD;
    if (!autoSelect) {
      temp = JSON.parse(JSON.stringify(bookingItem));
      tBD = JSON.parse(JSON.stringify(bookingData));
      temp = updatePlanData(temp, samePlanData, serviceDetail, outletId, businessId, selectedPlan, selectedSchedule, locationDetails, date, bookingStartTime, region, currentTag, taglist, service, venueDescription, isEdit, bookingDetail, isSingleDate);
      // per game duration
      selectedSchedule.perGameDuration && selectedSchedule.perGameDuration !== 0 ? setGameDuration(selectedSchedule.perGameDuration) : setGameDuration(10);
      if (selectedSchedule.waitDepositDetails) {
        dispatch(setWaitDepositDetails(selectedSchedule.waitDepositDetails));
      }
      if (selectedSchedule.bookingDepositDetails) {
        dispatch(setDepositDetails(selectedSchedule.bookingDepositDetails));
      }
      if (editBooking) {
        temp.bookingId = bookingDetail.bookingId;
        temp.itemId = bookingDetail.itemId;
        temp.splitPayment = bookingDetail.splitPayment;
      }
      // Update bookingData
      updateData(temp);
      setAutoAssign(temp.adminAutoAssignStatus);
    } else {
      temp = Utils.copy(bookingDetail);
      if (temp.isPackageSession) {
        temp.packageStatus = temp.isPackageSession;
      }
      tBD = { businessId: bookingDetail.businessId, outletId: bookingDetail.outletId, bookingId: bookingDetail.bookingId, itemId: bookingDetail.itemId, items: [] };
      tBD.items = [];
      tBD.items.push(temp);
      dispatch(setBookingItem(temp));
      dispatch(setBookingData(tBD));
      setAutoAssign(true);
      setGameDuration(bookingDetail.perGameDuration);
    }
    return { temp, tBD };
  };

  const handleChipClick = async (val, type, autoSelect?: boolean) => {
    if (addWaitlist) {
      handleResetWaitlist();
    }
    if (type === 'plan') {
      setIsHidePlanData(true);
      setFetchingPlanDetail(true);
      setCurrentPlanId(val);
      setPlanNotFound(false);
      // check session expire/past time
      const start = moment(isEdit ? bookingDetail.start : bookingStartTime).tz(region ? region : defaultRegion).valueOf();
      const isPastTime = moment(start).isBefore(moment().tz(region ? region : defaultRegion).valueOf());
      if (!isPastTime || (editBooking)) {
        const index = planList.findIndex((ind) => ind.id === val);
        const planData1 = planList[index];
        if (planData1 && planData1.id && outletId) {
          let planData;
          const response = await Asf.user.getPlanDetail({ id: planData1.id, outletId: outletId });
          if (response && response.status && response.serviceItems) {
            planData = response.serviceItems;
            setPlanDetail(planData);
            // find plan schedule
            let schedule: any = getSchedule(planData, date, bookingDetail.overnightFlag ? bookingDetail.dateDay : undefined);
            if (planData.newSchedule && schedule && schedule.schId) {
              schedule.sc = await fetchScheduleData(planData.id, schedule.schId)
            }
            if (schedule && schedule.sc && schedule.sc.dateRange) {
              // check if edit booking is allowed even if start and end date is expired 
              let allowEdit = autoSelect && editBooking && bookingDetail.serviceItemId === planData.id;
              setIsSkipDateValidation(allowEdit);
              let schedule1 = getScheduleData(date, schedule.sc, allowEdit);
              if (schedule1) {
                schedule = { ...schedule, ...schedule1 };
              } else {
                schedule = { ...schedule, sc: undefined };
              }
            }
            const plan = schedule.sc;
            isSingleDate = schedule.singleDateIndex !== -1;
            const checkDefaultDisabled = schedule && schedule.sc && schedule.sc.dateRange && schedule.sc.dateRange[0].isActive === false && !isSingleDate;
            if (!checkDefaultDisabled) {
              // check for holiday date
              const checkHolidayConfig = bookingDetail.isHolidayBooking ? (autoSelect && !isSingleDate ? true : false) : false;  // check if holiday date still exists on plan on same date and autofill data
              if (!checkHolidayConfig) {
                if (plan) {
                  // reset plan data
                  if (!autoSelect) {
                    resetPlan(val);
                  }
                  if (response && (planData.id !== bookingDetail.serviceItemId || !planQuestions || !planQuestions.length)) {
                    // const response = await Asf.user.getPlanDetail({ id: planData.id, outletId: planData.outletId });
                    if (response.serviceItems.questions && response.serviceItems.questions.details) {
                      if (editBooking && bookingDetail && bookingDetail.customerDetails && (bookingDetail.customerDetails.guestHonorName || bookingDetail.customerDetails.guestHonorAge)) {
                        response.serviceItems.questions.details.forEach((ques) => {
                          if (ques.type == 1) {
                            ques.answer = bookingDetail.customerDetails.guestHonorName;
                          }
                          if (ques.type == 2) {
                            ques.answer = bookingDetail.customerDetails.guestHonorAge;
                          }
                        })
                      } else if (!editBooking && (calendarValues.guestHonorName || calendarValues.guestHonorAge)) {
                        response.serviceItems.questions.details.forEach((ques) => {
                          if (ques.type == 1) {
                            ques.answer = calendarValues.guestHonorName;
                          }
                          if (ques.type == 2) {
                            ques.answer = calendarValues.guestHonorAge;
                          }
                        })
                      }
                      let filteredQuestions = response.serviceItems.questions.details;
                      response.serviceItems.questions.details.forEach((ques, i) => {
                        if (!ques.type || !ques.placement || !ques.question) {
                          filteredQuestions.splice(i, 1);
                        }
                      })
                      dispatch(setPlanQuestions(filteredQuestions));
                      const hasAdminHost = checkForAdminHost(filteredQuestions);
                      dispatch(setAdminHost(hasAdminHost));
                    } else {
                      dispatch(setPlanQuestions([]));
                      dispatch(setAdminHost(false));
                    }
                  } else if (response && planData.id === bookingDetail.serviceItemId && (response.serviceItems.questions && response.serviceItems.questions.details)) {
                    let filteredQuestions = response.serviceItems.questions.details;
                    const hasAdminHost = checkForAdminHost(filteredQuestions);
                    setAdminHost(hasAdminHost);
                  }
                  // check for edit
                  if (editBooking) {
                    samePlanData = editBooking && checkSamePlanType(planData, plan, autoSelect ? bookingDetail : bookingItem, bookingDetail); // check for same plan configuration on edit
                    isEdit = samePlanData.isSame;  // set isedit true if plan is same else false
                    // check if automatically setting data in edit tab for fist time and booking data doesnot match with the plan, reset everything in UI (if user makes changes in plan after making a booking case)
                    if (autoSelect && !samePlanData.isSame) {
                      resetPlan(val);
                    }
                  }
                  setScheduleIndex({
                    scheduleIndex: schedule.schIndex,
                    dateRangeIndex: schedule.dateRangeIndex,
                    singleDateIndex: schedule.singleDateIndex
                  });
                  // set package count
                  if (planData.packageStatus) {
                    setPackageCount(plan.maxPackageAllowed ? plan.maxPackageAllowed : 1);
                  }
                  if (checkPlanConfig(plan)) {
                    setDetails(plan);
                    if ((bookingDetail.packageStatus || bookingDetail.isPackageSession) && bookingDetail.guests && bookingDetail.guests.length && bookingDetail.guests[0].name === defaultName.package && bookingDetail.guests[0].count) {
                      let maxAdd = setMaxAdditionalGuest({ items: [bookingDetail] }, bookingDetail.guests[0].name, bookingDetail.guests[0].count, plan);
                      setMaxAddGuestCount({ ...maxAddGuestCount, count: maxAdd });
                    }
                    // get service category
                    let service: string = getPlanServiceCategory(serviceCat, autoSelect, bookingDetail, plan);
                    service = validateSC(serviceCategory, service);
                    setServiceCat(service ? service : "");
                    // set venue details
                    const venueIndex = plan.venueDetail && plan.venueDetail.length && plan.venueDetail.findIndex((venue) => venue.serviceCategory === service);
                    if (venueIndex !== -1) {
                      const venueDetails: any = getPlanVenueDetails(plan, service);
                      setServiceDescription(venueDetails && venueDetails.description);
                      let venueDescription = venueDetails && venueDetails.serviceDescription ? venueDetails.serviceDescription : [];
                      setServiceDes(venueDetails && venueDetails.serviceDescription); // for single service description
                      // update booking data with plan details
                      let data: any = {};
                      data = setPlanData(planData, plan, service, venueDescription, autoSelect);
                      // Check for Addons
                      if (!autoSelect && editBooking && bookingDetail && bookingDetail.addonItems && bookingDetail.addonItems.length) {
                        const newAddonList = await getAddonList(val);
                        setAddonList(newAddonList);
                        // hotfix: please fix this booking, cant change the reservation https://www.loom.com/share/30d56a039d6a45d89090a27015eb3c7c
                        // data.temp = handleUpdatedAddonPrice(data.temp.addonItems, newAddonList, bookingItem);
                        data.temp = handleUpdatedAddonPrice(data.temp.addonItems, newAddonList, data.temp);
                        // hotfix: please fix this booking, cant change the reservation https://www.loom.com/share/30d56a039d6a45d89090a27015eb3c7c
                      }
                      if (planData.sessionStatus) {
                        setSession(true);
                        setCurrentSlotTab(person);
                        getPlanTimeSlots(planData, plan, person, data.temp, data.tBD, undefined, autoSelect);
                      } else if (planData.packageStatus && plan.reservationSlotType === 'session') {
                        setSession(true);
                        setCurrentSlotTab(hours);
                        getPlanTimeSlots(planData, plan, hours, data.temp, data.tBD, undefined, autoSelect);
                      } else {
                        if (editBooking && autoSelect && samePlanData && !samePlanData.isSame) {
                          resetPlan(val);
                          setCurrentPlanId(null);
                        } else if (samePlanData.isSame && (samePlanData.type === 'PACKAGE' || samePlanData.type === 'PER_HOUR' || samePlanData.type === 'PER_GAME' || samePlanData.type === 'PER_PERSON')) {
                          handlePlanOnUpdate(plan, data.temp, undefined, autoSelect);
                        } else {
                          setSlotData(plan, undefined, data.temp, data.tBD, false, undefined, undefined, planData, autoSelect);
                        }
                      }
                    } else {
                      setPlanMsg(t('reservationMessages.serviceNotAvailable'));
                      // if service cat available in plan but not in current selection
                      if (editBooking) {
                        setIsHidePlanData(true);
                      }
                    }
                  } else {
                    setPlanMsg("Please check plan's configuration");
                  }
                } else {
                  setPlanMsg("Plan not available");
                }
              } else {
                resetPlan(val);
                setPlanMsg("Plan configuration for holiday date has been updated. Please select the plan again to proceed with latest changes");
              }
            } else {
              setPlanMsg("The Plan is not available for the selected date.");
            }
          } else {
            setPlanMsg("Please select the plan again");
          }
        } else {
          setPlanMsg(t('reservationMessages.planNotAvailable'));
        }
      } else {
        resetPlan(val);
        setPlanMsg(t('reservationMessages.bookingExpired'));
      }

      setFetchingPlanDetail(false);
      setIsHidePlanData(false);
    } else if (type === 'des') {
      setVenueAvailList([]);
      setIsLaneUpdate(true);
      setCurrentVenue([]);
      let tempDes = [];
      if (serviceDes) {
        const index = serviceDes.findIndex((des) => val.value === des);
        if (index === -1) {
          setServiceDes([...serviceDes, val.value]);
          tempDes = ([...serviceDes, val.value]);
        } else {
          tempDes = [...serviceDes];
          tempDes.splice(index, 1);
          setServiceDes(tempDes);
        }
      } else {
        tempDes = [];
        setServiceDes([...serviceDes, val.value]);
        tempDes = ([...serviceDes, val.value]);
      }
      const tbd = JSON.parse(JSON.stringify(bookingData));
      const temp = JSON.parse(JSON.stringify(bookingItem));
      temp.serviceDescription = tempDes;
      tbd.items[0].serviceDescription = tempDes;
      dispatch(setBookingItem(temp));
      dispatch(setBookingData(tbd));
      if (tempDes && tempDes.length) {
        handleVenueAvailability(tempDes, tbd);
      } else {
        setVenueResource(undefined);
      }
    }
  };

  const getTimeSlots = () => {
    // If loading, show skeleton
    if (timeSlotsLoading) {
      return <TimeSlotsSkeleton />;
    }
    let slots = [];
    if (session && timeSlots) {
      for (let i = 0; i < timeSlots.length; i++) {
        slots.push(
          <Button
            sx={{ mt: '4px', mr: 2 }}
            onClick={() => {
              setCurrentHour(i);
              const startHourMin = (moment(timeSlots[i].startTimeStamp).tz(region ? region : defaultRegion).hour() * 60) + moment(timeSlots[i].startTimeStamp).tz(region ? region : defaultRegion).minute();
              setSlotData(details, currentSlotTab, bookingItem, bookingData, planDetail.sessionStatus ? true : false, startHourMin, i);
            }}
            variant={i === currentHour ? 'contained' : 'outlined'}
            color="primary"
            style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
            type="button"
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p>{`${timeSlots[i].time} - ${timeSlots[i].endTime}`}</p>
              {timeSlots[i].musicDes ? <p>{timeSlots[i].musicDes}</p> : null}
            </div>
          </ Button>
        );
      }
    }
    if (slots.length) {
      if (slots.length > 1) {
        return slots;
      } else {
        setIsSingleSlot(true);
        return slots;
      }
    } else {
      return <Typography className='bz-italic' variant="body1" color='textSecondary'>{t('reservationMessages.noTimeSlotAvailable')}</Typography>
    }
  };

  const getGames = () => {
    let games = [];
    if (details) {
      for (let i = 1; i <= details.maxGame; i++) {
        games.push(
          <Button
            sx={{ mt: '4px', mr: 2 }}
            onClick={() => {
              setCurrentGame(i);
              updateGame(i);
            }}
            variant={i === currentGame ? 'contained' : 'outlined'}
            color="primary"
            style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
            type="button"
          >
            {`${i} ${details.gameDesc ? details.gameDesc : defaultName.event}`}
          </ Button>
        );
      }
    }
    if (games.length > 1) {
      return games;
    } else {
      setIsSingleSlot(true);
      return games;
    }
  };

  const getHours = () => {
    let hrs = [];
    let timeFrame = [];
    if (currentSlotTab === hours) {
      {
        details && details.bookingDuration.map((hour) => {
          hrs.push(
            <Button
              sx={{ mt: '4px', mr: 2 }}
              onClick={() => {
                setCurrentHour(hour.value);
                updateHour(hour.value);
              }}
              variant={hour.value === currentHour ? 'contained' : 'outlined'}
              color="primary"
              style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
              type="button"
            >
              {`${hour.value} Hours`}
            </ Button>
          );
        })
      }
    } else if (currentSlotTab === person) {
      {
        slotDetail && slotDetail.map((slot) => {
          if (slot.timeFrame) {
            slot.timeFrame.map((tf) => {
              const index = timeFrame.findIndex((ind) => (tf.time == ind));
              if (index === -1 && tf.time !== '') {
                hrs.push(
                  <Button
                    sx={{ mt: 2, mr: 2 }}
                    onClick={() => {
                      setCurrentHour(tf.time);
                      updateTimeFrame(tf.time, slotDetail);
                    }}
                    variant={tf.time === currentHour ? 'contained' : 'outlined'}
                    color="primary"
                    style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
                    type="button"
                  >
                    {`${perPersonLabel[tf.time]}`}
                  </ Button>
                );
              }
              timeFrame.push(tf.time);
            })
          }
        })
      }
    }
    if (slotDetail[0].isSlotSetting) {
      setIsSingleSlot(true);
      return hrs;
    } else if (hrs.length > 1) {
      return hrs;
    } else {
      setIsSingleSlot(true);
      return hrs;
    }
  };

  const getFrequency = () => {
    let slots = [];
    slotTabs && slotTabs.map((tab) => {
      if (checkTabVisibility(tab, details)) {
        slots.push(
          <Chip
            variant={tab.value === currentSlotTab ? 'filled' : 'outlined'}
            color="primary"
            onClick={() => handleTabChange(tab.value, 'slot')}
            label={checkTabLabel(tab.label, details)}
            sx={{ mt: '4px', mr: 2, mb: 1 }}
            style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
            size="medium"
          />
        );
      }
    })
    if (slots.length > 1) {
      return slots;
    } else {
      setIsSingleFrequency(true);
      return slots;
    }
  };

  const getServicePlanList = async (serviceCategory?: string, bDate?: string, tag?: string[] | string) => {
    setIsPlanLoading(true);
    try {
      let tags: string[] | string;
      if (tag || tag === "") {
        tags = tag
      } else if (currentTag && currentTag.length) {
        tags = currentTag;
      } else {
        tags = "";
      }
      let sc: string = serviceCategory ? serviceCategory : (serviceCat ? serviceCat : "");
      sc = sc === '0' ? '' : sc;   // service category key should be empty if not selected
      const tempDate = bDate ? bDate : bookingStartTime;
      const utc = moment(tempDate).format();
      let req, response;
      if (editBooking) {
        req = { outletId: outletId, tagId: tags, serviceId: serviceDetail.serviceId, serviceConfigId: serviceDetail.id, serviceItemType: "BUY_NOW", serviceCategory: sc, date: utc, source: "admin", operation: editBooking ? 'edit' : undefined, planId: bookingDetail && bookingDetail.serviceItemId };
      } else {
        req = { outletId: outletId, tagId: tags, serviceId: serviceDetail.serviceId, serviceConfigId: serviceDetail.id, serviceItemType: "BUY_NOW", serviceCategory: sc, date: utc, source: "admin" };
      }
      // response = await Asf.user.getServiceItemList(req);
      response = await Asf.user.getPlanList(req);
      let plans = response.serviceItems
      // on edit, make the selected plan appear on the first
      if (editBooking && bookingDetail) {
        let planIndex = plans && plans.findIndex((plan: any) => plan.id === bookingDetail.serviceItemId);
        if (planIndex !== -1) {
          let selPlan = plans[planIndex];
          plans.splice(planIndex, 1);
          plans.unshift(selPlan);
          setPlanList(plans);
        } else if (response.previousSelectedPlan && response.previousSelectedPlan.isDeleted) { // set previous plan only if the plan is disabled
          plans.unshift(response.previousSelectedPlan);
          setPlanList(plans);
        } else {
          setPlanList(response.serviceItems);
        }
        if (!plans || !plans.length || planIndex === -1) {
          setPlanNotFound(true);
        } else {
          setPlanNotFound(false);
        }
      } else {
        setPlanList(response.serviceItems);
      }
      setPlanMsg("");
      setIsPlanLoading(false);
      return response;
    } catch (error) {
      console.log('Error', error);
      setPlanList(undefined);
      setPlanMsg(t("reservationMessages.noPlans"));
      setPlanNotFound(true);
    }
    setIsPlanLoading(false);
  };

  const getTagList = async (): Promise<void> => {
    // setIsLoading(true);
    setIsTagsLoading(true);
    let service: string = "";
    let bookingDate;
    let tag;
    if (editBooking) {
      service = getServiceCategory(bookingDetail);
      bookingDate = bookingDetail.date;
      const tagArrayContent = bookingDetail.tagDetails && bookingDetail.tagDetails.id;
      tag = tagArrayContent && tagArrayContent.length ? [tagArrayContent] : "";

    } else {
      bookingDate = onCalendarClick();
      if (serviceCat) {
        service = serviceCat;
      } else if (resourceDetail && resourceDetail.title) {
        service = resourceDetail.title;
      }
    }
    try {
      if (serviceDetail && serviceDetail.businessId) {
        const response = await Asf.user.getAssociatedTagList(serviceDetail.businessId, outletId);
        setTagList(response.tagList);
        dispatch(setOutletTags(response.tagList));
        setIsTagsLoading(false);
        getServicePlanList(service, bookingDate, tag ? tag : "");
      }
    } catch (error) {
      if (error && error.status && error.status === 404) {
        setIsTagsLoading(false);
        getServicePlanList(service, bookingDate, tag ? tag : "");
      }
      console.log('Error', error);
    }
    // setIsLoading(false);
  };

  const getVenueDetailList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getVenueDetailList(outletId);
      setServiceCategory(response.venueList.serviceCategory);
      // setServiceDescription(response.venueList.serviceDescriptionOptions);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const updateGame = (value: number, tempItems?: any) => {
    // setServiceDes([]);
    if (addWaitlist) {
      handleResetWaitlist();
    }
    if (!isEdit) {
      setVenueAvailList(undefined);
      setIsLaneUpdate(true);
      setCurrentVenue([]);
    }
    const tbd = JSON.parse(JSON.stringify(bookingData));
    if (bookingData && bookingData.items && bookingData.items.length) {
      const index = bookingData.items.findIndex((da: any) => da.planType === game);
      if (index !== -1) {
        tbd.items[index].slot = value;
        dispatch(setBookingData(tbd));
        if (!checkMinGuest() && resourceDetail && resourceDetail.id) {
          updateTotalPrice(tbd, true, false, undefined, true);
        } else {
          updateTotalPrice(tbd, false, false, undefined, true);
        }
      } else {
        const temp = tempItems ? JSON.parse(JSON.stringify(tempItems)) : JSON.parse(JSON.stringify(bookingItem));
        temp.planType = game;
        temp.slot = value;
        updateData(temp);
      }
    } else {
      const temp = tempItems ? JSON.parse(JSON.stringify(tempItems)) : JSON.parse(JSON.stringify(bookingItem));
      temp.planType = game;
      temp.slot = value;
      updateData(temp);
    }
  };

  const updateTimeFrame = (value: number, detail: any, tempBD?: any, tempItems?: any, disableDispatch?: boolean, minGuest?: number, sessionFlag?: boolean, autoSelect?: boolean, updatedSchedule?: any, updatedPlanData?: any) => {
    // setServiceDes([]);
    const latestPlanData = updatedPlanData ? updatedPlanData : planDetail;
    const sessionStatus = sessionFlag ? sessionFlag : (updatedPlanData && updatedPlanData.sessionStatus !== undefined ? updatedPlanData.sessionStatus : session);
    let start: any; let tempEnd: any;
    const tbd = tempBD ? JSON.parse(JSON.stringify(tempBD)) : JSON.parse(JSON.stringify(bookingData));
    let temp = tempItems ? JSON.parse(JSON.stringify(tempItems)) : JSON.parse(JSON.stringify(bookingItem));
    if (!editBooking) {
      setVenueAvailList(undefined);
      setIsLaneUpdate(true);
      setCurrentVenue([]);
      setResetCounter(true);
      setTotalPrice(0);
      if (addWaitlist) {
        handleResetWaitlist(tbd);
      }
    }

    if (!autoSelect) {
      //check plan type
      if (sessionStatus) {
        if (tbd.items && tbd.items.length) {
          const index = tbd.items.findIndex((da: any) => da.planType === person);
          if (index === -1) {
            temp.planType = person;
          }
        }
      }

      // get start end duration
      if (sessionStatus && timeSlots) {
        start = timeSlots[value].startTimeStamp;
        tempEnd = timeSlots[value].endTimeStamp;
      } else {
        start = moment(bookingStartTime).tz(region ? region : defaultRegion).valueOf();
        tempEnd = start + (value * 3600000);
      }
      setBookingEndTime(moment(tempEnd).toDate());
    } else {
      setBookingEndTime(moment(bookingDetail.end).toDate());
    }

    // update booking json
    if (!disableDispatch) {
      if (autoSelect) {
        temp.start = bookingDetail.start;
        temp.end = bookingDetail.end;
        temp.guests = bookingDetail.guests;
        temp.additionalGuestData = bookingDetail.additionalGuestData;
        temp.totalGuests = bookingDetail.totalGuests;
        temp.venueServiceCount = bookingDetail.venueServiceCount;
        temp.slot = bookingDetail.slot;
        tbd.items = [JSON.parse(JSON.stringify(temp))];
        dispatch(setBookingData(tbd));
        dispatch(setBookingItem(temp));
      } else {
        temp.start = start;
        temp.end = tempEnd;
        temp.slot = session ? 1 : value;
        samePlanData = editBooking ? checkSamePlanType(planDetail, updatedSchedule ? updatedSchedule : details, bookingItem, bookingDetail) : { isSame: false, type: '' };
        if (!editBooking || (editBooking && isEdit && (!samePlanData.isSame && bookingDetail.serviceItemId !== currentPlanId))) {
          delete temp.guests;
          temp.totalGuests = 0;
          temp.venueServiceCount = 0;
        } else {
          // set new prices
          if (temp.guests) {
            temp = updatePriceOnEdit(temp, detail, updatedSchedule ? updatedSchedule : details, true);
          }
        }
        tbd.items = [JSON.parse(JSON.stringify(temp))];
        dispatch(setBookingData(tbd));
        dispatch(setBookingItem(temp));
        // update price
        if (!checkMinGuest() && resourceDetail && resourceDetail.id) {
          updateTotalPrice(tbd, true, false, detail, true, undefined, undefined, true);
        } else {
          updateTotalPrice(tbd, false, false, detail, true, undefined, undefined, true);
        }
      }
      // call availability when auto-prefilling data for edit for package session plan only and return to avoid further unwanted operations
      // create booking flow - return without availabilty to avoid further calculations for package session plan
      if (latestPlanData && latestPlanData.packageStatus || (autoSelect && isEdit && bookingDetail && bookingDetail.isPackageSession)) {    // planDetail key changed to updatedPlanData to get latest plan data based on detail api response
        if (!editBooking) {
          return;
        }
        if (isAvailabilityFetched) {
          isAvailabilityFetched = false;
          return;
        } else {
          handleVenueAvailability(temp.serviceDescription, tbd, updatedSchedule, undefined, undefined, true);
          return;
        }
      }
    }

    // update guest slotdetail
    let guests = [];
    if (sessionFlag && (timeSlots || editBooking)) {
      detail.map((slot) => {
        slot.timeFrame.map((tf) => {
          guests.push({ ...tf, type: slot.type });
        })
      });
    } else {
      detail.map((slot) => {
        const gs = slot.timeFrame.find((tf) => (tf.time == value));
        if (gs) {
          guests.push({ ...gs, type: slot.type });
        }
      });
    }
    if (detail && detail[0].isSlotSetting && (tbd.items && tbd.items[0] || tbd.totalGuests)) {
      if (!minGuest) {
        if (tbd.items && tbd.items[0]) {
          getPerPersonSlot(tbd.items[0].totalGuests ? tbd.items[0].totalGuests : 1, detail);
        } else {
          getPerPersonSlot(tbd.totalGuests ? tbd.totalGuests : 1, detail);
        }
      }
    } else {
      setGuestDetail(guests);
    }

    // if per person slot setting is enabled
    if (disableDispatch) {
      return { start, tempEnd };
    }

    // call availability when auto-prefilling data for edit for session plan only
    if (autoSelect && isEdit && bookingDetail && (bookingDetail.isPackageSession || bookingDetail.sessionStatus)) {
      handleVenueAvailability(temp.serviceDescription, tbd, updatedSchedule, undefined, undefined, true);
    }
  };

  const updateHour = (value: number, tempItems?: any, tempBD?: any) => {
    if (!isEdit) {
      setVenueAvailList(undefined);
      setIsLaneUpdate(true);
      setCurrentVenue([]);
    }
    let tbd = tempBD ? JSON.parse(JSON.stringify(tempBD)) : JSON.parse(JSON.stringify(bookingData));
    if (addWaitlist) {
      handleResetWaitlist(tbd);
    }
    if (bookingData && bookingData.items && bookingData.items.length) {
      const temp = getUpdatedTimes(hours, value, bookingStartTime ? bookingStartTime : bookingDetail.start, tempItems ? tempItems : bookingItem, region);
      setBookingEndTime(moment(temp.end).toDate());
      //additionalGuest
      if (planDetail && planDetail.packageStatus && slotDetail[1] && slotDetail[1].price) {
        temp.additionalGuestData = slotDetail[1];
      } else {
        temp.additionalGuestData = {};
      }
      tbd = updateData(temp);
      if (!checkMinGuest() && resourceDetail && resourceDetail.id) {
        updateTotalPrice(tbd, true, false, undefined, true);
      } else if (!checkMinGuest() && editBooking) {
        updateTotalPrice(tbd, true, false, undefined, true);
      } else {
        updateTotalPrice(tbd, false, false, undefined, true);
      }
    } else {
      const temp = getUpdatedTimes(hours, value, isEdit ? bookingDetail.start : bookingStartTime, tempItems ? tempItems : bookingItem, region);
      setBookingEndTime(moment(temp.end).toDate());
      updateData(temp);
    }
  };

  const handleCounterClick = (name: string, itemName: string, count: any, price: number, tax?: any, timeFrame?: number, isGCItem?: boolean, item?: any) => {
    console.log("count: ", count);
    let guestPrice = price;
    let guestTax = tax;
    const tempBD = JSON.parse(JSON.stringify(bookingData));
    const temp = JSON.parse(JSON.stringify(bookingItem));
    if (addWaitlist) {
      handleResetWaitlist(tempBD);
    }

    // get updated price for guest for plan type - per person slot setting enabled
    if (currentSlotTab === person && slotDetail[0].isSlotSetting && !itemName) {
      let guestCount = details && details.minGuest > count ? details.minGuest : count;
      const guestDetail: any = getPerPersonSlot(guestCount);
      if (guestDetail) {
        guestPrice = guestDetail.price;
        guestTax = guestDetail.tax;
      }
    }

    // set max additonal count allowed to book for plan type - package plan
    if (planDetail.packageStatus && name === defaultName.package && !itemName && count) {
      let maxAdd = setMaxAdditionalGuest(tempBD, name, count, details);
      setMaxAddGuestCount({ ...maxAddGuestCount, count: maxAdd });
    }
    if (planDetail.packageStatus && name === defaultName.additional && !itemName) {
      if (count > maxAddGuestCount.count) {
        count = tempBD.items[0].guests[1] ? tempBD.items[0].guests[1].count : 0;
        setMaxAddGuestCount({ ...maxAddGuestCount, error: true });
      } else {
        setMaxAddGuestCount({ ...maxAddGuestCount, error: false });
      }
    }

    // update booking data structure    
    temp.planType = currentSlotTab;
    tempBD.items[0].planType = currentSlotTab;
    const guestData = isGCItem ? { name, itemName, count, guestPrice, guestTax, timeFrame, item } : { name, itemName, count, guestPrice, guestTax, timeFrame };
    updateBookingData(tempBD, guestData, isGCItem);
  };

  const updateBookingData = (bData: any, guestData: any, isGCItem?: boolean) => {
    const { itemName, count } = guestData;
    if (bData && bData.items && bData?.items.length) {
      // update guest/item in booking json
      let data;
      if (isGCItem) {
        data = handleUpdateBookingData(bData, { ...guestData, price: guestData.guestPrice, tax: guestData.guestTax, item: guestData.item }, totalPrice, planDetail, slotDetail, currentSlotTab, details, isGCItem);
      } else {
        data = handleUpdateBookingData(bData, { ...guestData, price: guestData.guestPrice, tax: guestData.guestTax }, totalPrice, planDetail, slotDetail, currentSlotTab, details);
      }
      const { idx, tempbData, guestList, countValues } = data;

      // update duration if per person slot setting is true
      if (countValues.slot && !itemName) {
        setCurrentHour(parseFloat(countValues.slot.time));
        const duration = updateTimeFrame(parseFloat(countValues.slot.time), slotDetail, tempbData, tempbData.items[idx], true);
        tempbData.items[idx].start = duration.start;
        tempbData.items[idx].end = duration.tempEnd;
        tempbData.items[idx].slot = countValues.slot.time;
      }

      // update latest data with original payment details on edit
      if (tempbData.items[idx].paymentDetails && tempbData.items[idx].paymentDetails.transactionDetails && tempbData.items[idx].paymentDetails.transactionDetails.token) {
        paymentDetailJson.transactionDetails = tempbData.items[idx].paymentDetails.transactionDetails;
      }
      if (!tempbData.items[idx].paymentDetails) {
        tempbData.items[idx].paymentDetails = paymentDetailJson;
      }

      // ---commented on edit - to avoid calculation on every count---
      // if (!editBooking) {
      if (countValues.totalGuest >= details.minGuest && !itemName && resourceDetail && resourceDetail.id) {
        updateTotalPrice(tempbData, true, !itemName ? true : false, undefined, false, isGCItem, guestData);
      } else {
        updateTotalPrice(tempbData, false, !itemName ? true : false, undefined, false, isGCItem, guestData);
      }
      // }
      // ---commented on edit - to avoid calculation on every count---

    }
  };

  const updateTotalPrice = (bookingData: any, isCellClick?: boolean, isGuestCounter?: boolean, detail?: any, isFetchAvailability?: boolean, isGCItem?: boolean, counterData?: any, isUpdateLaneCheck?: boolean) => {
    const data = handleUpdatePrice(bookingData, currentSlotTab, gameDuration, isGCItem);
    let { personIndex, index, total, duration } = data;

    if (personIndex !== -1 || index !== -1) {
      total = Utils.getRoundedPrice(total, 2);
      setTotalPrice(total);
      if (isEdit) {
        total - newAmounts.paidAmount < 0 ? setIsRefund(true) : setIsRefund(false);
      }
      let idx = index !== -1 ? index : personIndex;
      // let data = bookingData.items[idx];
      let tbd = JSON.parse(JSON.stringify(bookingData));
      let start;
      let tempEnd;
      if (currentSlotTab === game) {
        start = moment(bookingStartTime ? bookingStartTime : bookingDetail.start).tz(region ? region : defaultRegion).valueOf();
        tempEnd = start + (duration * 60000);
        setBookingEndTime(moment(tempEnd).toDate());
        tbd.items[idx].start = start;
        tbd.items[idx].end = tempEnd;
      }
      tbd.items[idx].paymentDetails = JSON.parse(JSON.stringify(isEdit ? bookingDetail.paymentDetails : paymentDetailJson));
      const tax = getTotalTax(total, tbd, details, currentSlotTab);
      tbd.items[idx].paymentDetails.depositAmounts.dealTax = tax;
      tbd.items[idx].paymentDetails.depositAmounts.dealAmount = total;
      const guestData = tbd.items[idx].guests && tbd.items[idx].guests.length ? tbd.items[idx].guests : undefined;
      dispatch(setBookingItem(tbd.items[idx]));
      dispatch(setBookingData(tbd));

      // check resource availability if guest count is more than the min guest count
      if (guestData) {
        let countValues = getVenueServiceCount(currentSlotTab, guestData, details, slotDetail);
        // check for guest and additional guest;
        if ((isGuestCounter || isFetchAvailability) && details.minGuest && countValues.totalGuest >= details.minGuest) {
          let isLaneReset = editBooking ? getLaneResetValue(bookingDetail, { newCount: countValues.totalGuest, newStart: tbd.items[idx].start, newEnd: tbd.items[idx].end }) : false;
          if (isCellClick || (!isCellClick && serviceDescription && serviceDescription.length && serviceDescription.length === 1)) {
            // if (counterData.count) {
            if (isUpdateLaneCheck) {
              isAvailabilityFetched = true;
            } else {
              isAvailabilityFetched = false;
            }
            setIsLaneUpdate(isLaneReset);
            handleVenueAvailability(serviceDes, tbd, undefined, tbd.items[0].serviceCategory, isLaneReset, false, isGuestCounter, counterData);
            // }
          }
        }
      }
    }
  };

  const checkEnablePlanClick = () => {
    if (isFetchingPlanDetail || timeSlotsLoading || isLoading || isAvialLoading || onUpdateLoading) {
      return false;
    }
    return true;
  }

  const checkProceedBtn = () => {
    let disableProceed: boolean = true;
    let isLaneAssigned: boolean = false;
    if (isFetchingPlanDetail || isTagsLoading || isPlanLoading || timeSlotsLoading || isLoading || isAvialLoading || onUpdateLoading) {
      return true;
    }
    if (planNotFound || isHidePlanData) {
      return true;
    }
    if (bookingData && bookingData.items && bookingData.items.length) {
      const temp: any = bookingData.items[0];

      // check package count is exceeded on plan update
      if (isPackageExceed) {
        return true;
      }

      // check venue resource count
      if ((!temp.resourceIds || !temp.resourceIds.length) && !autoAssign) {
        // disableProceed = false;
        isLaneAssigned = true;
      } else {
        isLaneAssigned = (currentVenue && currentVenue.length && temp.resourceIds) ? (temp.resourceIds.length === temp.venueServiceCount) : false;
      }

      if (temp.status === bookingStatusList.wait) {
        if (addWaitlist === 'yes') {
          disableProceed = false;
        }
      } else {
        if (temp.guests && temp.guests.length && temp.slot && isLaneAssigned) {
          const minimumGuest: number = details && details.minGuest && details.minGuest !== '' ? details.minGuest : 1;
          if (minimumGuest && temp.guests.length) {
            const guests = temp.guests;
            let guestCount: number = 0;
            guests.map((guest) => {
              guestCount = guestCount + guest.count;
            });
            if (temp.planType === hours && details && details.perHourAsGuest && details.perHourAsGuest === 'slot') {
              if ((temp.packageStatus || temp.isPackageSession) && !isLaneAssigned) {
                disableProceed = true;
              } else {
                disableProceed = false;
              }
            } else if (guestCount >= minimumGuest) {
              disableProceed = false;
            } else if (temp.resourceIds && isLaneAssigned) {
              disableProceed = false;
            }
          }
        }
      }
    }
    return disableProceed;
  };

  const checkTimeSlots = async () => {
    // check session timeslot is available in plan
    if (bookingItem.start && bookingItem.end && timeSlots && timeSlots.length) {
      // find timeslot with booking start and end time
      const temp = JSON.parse(JSON.stringify(bookingItem));
      const selectedTimeSlot = timeSlots.find((slot) => (slot.startTimeStamp === temp.start || slot.endTimeStamp === temp.end));
      if (selectedTimeSlot) {
        temp.start = selectedTimeSlot.startTimeStamp;
        temp.end = selectedTimeSlot.endTimeStamp;
        await updateData(temp);
        handleProceed();
      } else {
        // reset plan if no timeslot found and show error to user
        resetPlan(bookingItem.serviceItemId);
        setPlanMsg(t('reservationMessages.NoPlanSelected'));
        enqueueSnackbar("Error in time slot selected.", {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "error",
        });
      }
    }
  }

  const onProceedClick = async () => {
    // dev testing purpose only
    // const temp = JSON.parse(JSON.stringify(bookingItem));
    // if (temp.serviceItemId === "bz-eb73c9b8-b559-44aa-b6df-a5a32d2c59cf" || temp.serviceItemId === "bz-deea2153-c0c9-4064-9a88-e95793f13f22") {
    //   if (currentHour == 0) {
    //     temp.end = temp.end + 1800000;
    //   } else if (currentHour == 1) {
    //     temp.start = temp.start + 1800000;
    //   } else if (currentHour == 2) {
    //     temp.start = temp.start + 1800000;
    //     temp.end = temp.end + 1800000;
    //   }
    // }
    // await updateData(temp);
    // dev testing purpose only
    try {
      // if (bookingData && bookingData.items && bookingData.items[0] && bookingData.items[0].guests[1] && bookingData.items[0].guests[1].name === defaultName.additional && bookingData.items[0].guests[1].count) {
      //   handleVenueAvailability(serviceDes, bookingData, undefined, bookingData.items[0].serviceCategory, false, false, false);
      // }
      // return;
      if (addWaitlist === 'yes') {
        getServiceFee();
      } else {
        // check booking start and end time for session plan
        if (session && timeSlots) {
          checkTimeSlots();
        } else {
          handleProceed();
        }
      }
    } catch (error) {
      enqueueSnackbar("Error in proceeding the booking to payment section", {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  };

  const checkMinGuest = () => {
    if (bookingData && bookingData.items && bookingData.items[0]) {
      if (currentSlotTab === hours && details && details.perHourAsGuest === 'slot') {
        if (!bookingData.items[0].venueServiceCount || bookingData.items[0].venueServiceCount === 0) {
          setProceed(false);
          return true;
        } else {
          setProceed(true);
          return false;
        }
      } else {
        if (bookingData.items[0].guests && bookingData.items[0].guests.length) {
          const minimumGuest = details && details.minGuest && details.minGuest !== '' ? details.minGuest : 1;
          if (minimumGuest && bookingData.items[0].guests.length) {
            const guests = bookingData.items[0].guests;
            let guestCount = 0;
            guests.map((guest) => {
              guestCount = guestCount + guest.count;
            });
            if (guestCount >= minimumGuest) {
              setProceed(true);
              return false;
            } else {
              setProceed(false);
              return true;
            }
          }
        }
      }
    }
    setProceed(false);
    return true;
  };

  // remove available lane if lane already in booking to avoid duplicacy
  const handleDuplicateLanes = (bookingAvailList: any) => {
    if (bookingDetail && bookingDetail.resourceIds && bookingDetail.resourceIds.length) {
      let tempVenueList = JSON.parse(JSON.stringify(bookingAvailList[0].venueResource));
      bookingDetail && bookingDetail.venueList.map((val) => {
        const availableLaneIndex = tempVenueList.findIndex((ven) => val.id === ven.id);
        if (availableLaneIndex !== -1) {
          tempVenueList.splice(availableLaneIndex, 1);
        }
      })
      setVenueResource(tempVenueList);
      setVenueAvailList(bookingAvailList);
    }
  };

  const handleVenueAvailability = async (des, tbData: any, schedule?: any, service?: string, isLaneReset?: boolean, autoFill?: boolean, isGuestCounter?: boolean, counterData?: any) => {
    // if (checkBookingDataPerHour(tbData)) {
    //   return;
    // }
    setIsAvialLoading(true);
    const tbd = JSON.parse(JSON.stringify(tbData));
    setIsSubmitting(true);
    try {
      let response;
      let totalCount = 0;
      let sc;
      let isSameLane = false;
      if (service) {
        sc = service;
      } else if (!isEdit) {
        sc = serviceCat;
      } else {
        sc = getPlanServiceCategory(serviceCat, autoFill, bookingDetail, schedule ? schedule : details);
      }
      sc = validateSC(serviceCategory, sc);
      setServiceCat(sc);
      let maxGuest, maxGuestPerPackage;
      if (details && Object.keys(details).length) {
        maxGuest = details.maxGuest;
        maxGuestPerPackage = tbd.items[0].packageStatus && details.guestPerPackage ? details.guestPerPackage : details.maxGuest;
      } else {
        maxGuest = schedule.maxGuest;
        maxGuestPerPackage = tbd.items[0].packageStatus && schedule.guestPerPackage ? schedule.guestPerPackage : schedule.maxGuest;
      }
      if (tbd && tbd.items && tbd.items.length && tbd.items[0].guests && tbd.items[0].guests.length) {
        tbd.items[0].guests.map((guest) => {
          totalCount = (guest.count ? guest.count : 0) + totalCount;
        });

        isSameLane = isGuestCounter;
      } else {
        setIsAvialLoading(false);
        return;
      }
      if (tbd.items[0].planType === 'PER_HOUR' && maxGuest && tbd.items[0].guests && tbd.items[0].guests[0]) {
        if (tbd.items[0].guests[0].name === defaultName.slot) {
          totalCount = tbd.items[0].venueServiceCount * maxGuest;
        } else if (tbd.items[0].guests[0].name === defaultName.package) {
          totalCount = maxGuestPerPackage + (tbd.items[0].guests.length > 1 ? tbd.items[0].guests[1].count : 0);
        }
      }
      // if (!counterData || counterData.name !== defaultName.additional) {
      const req = {
        outletId: planList[0].outletId,
        businessId: planList[0].businessId,
        serviceId: planList[0].serviceId,
        serviceConfigId: planList[0].serviceConfigId,
        serviceItemType: planList[0].serviceItemType,
        serviceItemId: tbd.items[0].serviceItemId ? tbd.items[0].serviceItemId : planDetail.id,
        itemEntityType: 'SERVICE_ITEMS',
        description: des ? des : serviceDes,
        date: tbd.items[0].start,
        start: tbd.items[0].start,
        end: tbd.items[0].end,
        venueServiceCount: tbd.items[0].venueServiceCount,
        totalGuests: totalCount,
        serviceCategory: service ? service : serviceCat ? serviceCat : sc,
        planType: currentSlotTab,
        perGameDuration: tbd.items[0].perGameDuration,
        slot: tbd.items[0].slot,
        bookingId: tbd.items[0].bookingId,
        region: region,
        bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : tbd.items[0].start,
        dateDay: bookingDetail.overnightFlag ? bookingDetail.dateDay : undefined,
        skipDateValidation: autoFill ? editBooking && bookingDetail.serviceItemId === tbd.items[0].serviceItemId : isSkipDateValidation
      };
      response = await Asf.user.getVenueAvailability(req);

      if (response && response.bookingAvailList && response.bookingAvailList.length) {
        const availability: boolean = response.bookingAvailList[0] && response.bookingAvailList[0].availability;
        if (availability) {
          setVenueResource(response.bookingAvailList[0].venueResource);
        } else {
          setVenueResource(undefined)
        }
        handleAutoLaneAssign(response.bookingAvailList[0], tbd);
        setVenueAvailList(response.bookingAvailList);
      }
      if (details) {
        let maxBookingGuest = response.bookingAvailList[0].venueResource.length * details.maxGuest;
        setMaxBookingGuestCount(maxBookingGuest > details.maxGuestAllowed ? details.maxGuestAllowed : maxBookingGuest);
      }
      setIsSubmitting(false);
    } catch (error) {
      console.log('Errors', error);
    }
    setIsSubmitting(false);
    setIsAvialLoading(false);
  };

  const handleAutoLaneAssign = (availabiltyList: any, tbdata: any) => {
    let resourceIds = [];
    const tbd = JSON.parse(JSON.stringify(tbdata));
    const availability: boolean = availabiltyList.availability;
    if (availability) {
      let currVen = [];
      let availableResources = availabiltyList.venueResource;
      let resourceIds = tbdata?.items?.[0]?.resourceIds;

      // Assign available resources already assigned to booking on edit
      if (editBooking && resourceIds && resourceIds.length) {
        resourceIds.forEach((resource) => {
          const resIndex = availableResources.findIndex((availResource) => availResource.id === resource);
          if (resIndex !== -1) {
            currVen = [...currVen, resource];
          }
        });
      }
      // Assign available resources according to venue service count
      let i: number = 0;
      while (currVen.length < tbd.items[0].venueServiceCount) {
        const resource = availableResources[i];
        if (currVen.length) {
          const index = currVen.findIndex((venue) => resource.id === venue);
          if (index === -1) {
            currVen = [...currVen, resource.id];
          }
        } else {
          currVen = [...currVen, resource.id];
        }
        i++;
      }
      setCurrentVenue(currVen);
      tbd.items[0].resourceIds = currVen;
    } else {
      setCurrentVenue([]);
      tbd.items[0].resourceIds = [];
      tbd.items[0].venueList = [];
    }
    // update booking data
    dispatch(setBookingData(tbd));
    dispatch(setBookingItem(tbd.items[0]));
  };

  const handleAutoAssign = (value: boolean) => {
    const tbd = JSON.parse(JSON.stringify(bookingData));
    tbd.items[0].adminAutoAssignStatus = value;
    setAutoAssign(value);

    if (value) {
      handleAutoLaneAssign(venueAvailList[0], tbd);
    } else {
      setCurrentVenue([]);
      tbd.items[0].resourceIds = [];
      tbd.items[0].venueList = [];
      dispatch(setBookingData(tbd));
      dispatch(setBookingItem(tbd.items[0]));
    }

    // let resourceIds = []; 
    // if (value && venueAvailList && venueAvailList[0].availability) {
    //   let currVen = [];
    //   for (let i = 0; i < tbd.items[0].venueServiceCount; i++) {
    //     const val = venueResource[i];
    //     if (currVen) {
    //       const index = currVen.findIndex((ven) => val.id === ven);
    //       if (index === -1) {
    //         if (currVen.length < tbd.items[0].venueServiceCount) {
    //           currVen = [...currVen, val.id];
    //         }
    //       }
    //     } else {
    //       currVen = [...currVen, val.id]
    //     }

    //     resourceIds = [...resourceIds, val];
    //   }
    //   setCurrentVenue(currVen);
    //   tbd.items[0].resourceIds = resourceIds;
    // } else {
    //   setCurrentVenue([]);
    //   tbd.items[0].resourceIds = [];
    //   tbd.items[0].venueList = [];
    // }
    // // update booking data
    // dispatch(setBookingData(tbd));
    // dispatch(setBookingItem(tbd.items[0]))
  };

  const getPerPersonSlot = (count: number, detail?: any) => {
    let guests = [];
    let slot: any;
    let times: any = detail ? detail[0].timeFrame : slotDetail[0].timeFrame;
    let type = detail ? detail[0].type : slotDetail[0].type;
    if (count === 0) {
      count = 1;
    }
    slot = times && times.length && times.find((tf) => {
      if (parseInt(tf.minGuest) < count && count < parseInt(tf.maxGuest)) {
        return tf;
      } else if (count === parseInt(tf.minGuest) || count === parseInt(tf.maxGuest)) {
        return tf;
      }
    })
    if (slot) {
      guests.push({ ...slot, type: type });
    }
    setGuestDetail(guests);
    return slot;
  };

  const handleCancel = () => {
    setOpenDialog(false);
    setVenueAvailList(undefined);
    setServiceDes([]);
  };

  {/**Recalculate Amounts according to latest guest/ addon count */ }
  const recalculateAmounts = async (bdata: any, req: any) => {
    // re-calculate amounts before service fee call
    const temp = updatePriceOnEdit(bdata.items[0], slotDetail, details, true);
    let newData = Utils.copy(req);
    newData.items[0].depositAmounts.dealAmount = temp.paymentDetails.depositAmounts.dealAmount;
    newData.items[0].depositAmounts.dealTax = temp.paymentDetails.depositAmounts.dealTax;
    if (!temp.addonItems || (temp.addonItems && temp.addonItems.length === 0)) {
      newData.items[0].depositAmounts.addonAmount = 0;
      newData.items[0].depositAmounts.addonTax = 0;
    } else {
      let newAddonList = addonList;
      if (!addonList) {
        newAddonList = await getAddonList(currentPlanId);
        setAddonList(newAddonList);
      }
      const temp2 = handleUpdatedAddonPrice(temp.addonItems, newAddonList, temp);
      newData.items[0].depositAmounts.addonAmount = temp2.paymentDetails.depositAmounts.addonAmount;
      newData.items[0].depositAmounts.addonTax = temp2.paymentDetails.depositAmounts.addonTax;
    }
    // re-calculate amounts before service fee call

    newData.items[0].depositAmounts.paidAmount = newAmounts.paidAmount;
    newData.items[0].depositAmounts.poolAmount = bookingDetail.paymentDetails.depositAmounts.poolAmount;
    newData.isRemovePromo = false;
    if (isCurrentSplit) {
      const upfrontSplit = checkUpfrontSplit(splitPayDetails, currentSplitIndex);
      newData.upFrontSplit = upfrontSplit;
    }
    newData.isBookingEdited = true;  // isExtraGuest: true promo case support

    return {
      data: newData,
      status: 200
    }
  };

  {/**this function is to get latest amounts and calculate refund and balance */ }
  const handleUpdateReservation = async () => {
    setOnUpdateLoading(true);
    try {
      let bdata = JSON.parse(JSON.stringify(bookingData));
      const serviceFeeReq = Utils.getFeeCalData(bdata.items[0]);
      const req = await recalculateAmounts(bdata, serviceFeeReq);
      console.log("req", req.data);

      // service fee API before update api
      const response = await Asf.user.getServiceFeeDetail(req.data);

      let tempServiceDetails = response.serviceFeeDetails[0];
      let newTotal = tempServiceDetails.depositAmounts.bookingTotal ? tempServiceDetails.depositAmounts.bookingTotal : 0;
      let isRefundApplicable = newTotal - newAmounts.paidAmount < 0 ? true : false;
      setIsRefund(isRefundApplicable);
      setServiceDetails(tempServiceDetails);
      setNewAmounts({
        paidAmount: newAmounts.paidAmount,
        newTotal: newTotal,
        balance: Utils.formatPrice(newTotal - newAmounts.paidAmount),
        refundAmount: parseFloat(Utils.formatPrice(newAmounts.paidAmount - newTotal)) < 0 ? 0 : Utils.formatPrice(newAmounts.paidAmount - newTotal),
        isDiff: newTotal - newAmounts.paidAmount === 0 ? false : true,
        prevTotal: bookingDetail.paymentDetails.depositAmounts.bookingTotal
      });
      if (bdata.items[0].splitPayment && ((newTotal - newAmounts.paidAmount) < 0)) {
        const req = { outletId: bdata.items[0].outletId, bookingId: bdata.items[0].bookingId && bdata.items[0].itemId ? bdata.items[0].bookingId : '', itemId: bdata.items[0].itemId };
        const res = await Asf.user.getSplitCustomerList(req);
        setTransactionDetail(res.data.splitPayments);
      }
      // check deal amount 0
      bdata.items[0].paymentDetails.depositAmounts = tempServiceDetails.depositAmounts;
      bdata.items[0].paymentDetails.processingFeeDetails = tempServiceDetails.processingFeeDetails;
      if (checkDealAmount(bdata.items[0])) {
        setOpenUpdateDialog(true);
      } else {
        console.log("error dealAmount calculated as 0");
        enqueueSnackbar("Something went wrong. Please click on the plan again to process data", {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "error",
        });
      }

    } catch (error) {
      console.log("error", error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
    setOnUpdateLoading(false);
  };

  {/**this function is to get edit v2 request body */ }
  const handleUpdateRequest = (booking: any, serviceDetails: any, isRefundApplicable: boolean) => {
    // check addon update
    setIsRefund(isRefundApplicable);
    let updatedJson: any = {};
    updatedJson = JSON.parse(JSON.stringify(bookingData));
    updatedJson.update = updatedJson.items[0];
    updatedJson.update.region = region;
    delete updatedJson.items;
    // update booking payment details
    // updatedJson.update.paymentDetails.depositDetails = depositDetailsJson;
    updatedJson.update.paymentDetails.depositAmounts = serviceDetails.depositAmounts;
    updatedJson.update.paymentDetails.processingFeeDetails = serviceDetails.processingFeeDetails;
    updatedJson.update.paymentDetails.edit = true;
    // update booking customer details
    updatedJson.update.customerDetails = { ...customerDetails, phone: stripValues(customerDetails.phone) };
    updatedJson.update.title = customerDetails.guestHonorName ? customerDetails.guestHonorName : customerDetails.name;
    // update booking status
    if (bookingDetail && bookingDetail.status === bookingStatusList.holding && updatedJson.update.paymentDetails.depositDetails.upfrontDepositAmount == 0 && updatedJson.update.paymentDetails.depositDetails.upfrontDepositStatus && updatedJson.update.paymentDetails.depositDetails.upfrontDepositStatus !== 'false') {
      updatedJson.update.status = bookingStatusList.initiated;
      updatedJson.update.backgroundColor = bookingStatusColor.initiated;
    } else if (updateBookingToHolding(bookingDetail)) {
      updatedJson.update.status = bookingStatusList.holding;
      updatedJson.update.backgroundColor = bookingStatusColor.holding;
    } else if (isRefundApplicable) {
      updatedJson.update.status = bookingStatusList.success;
      updatedJson.update.backgroundColor = bookingStatusColor.success;
    } else if (newAmounts.isDiff) {
      updatedJson.update.status = bookingStatusList.initiated;
      updatedJson.update.backgroundColor = bookingStatusColor.initiated;
    } else {
      updatedJson.update.status = bookingStatusList.success;
      updatedJson.update.backgroundColor = bookingStatusColor.success;
    }

    if (updatedJson.update && updatedJson.update.resourceIds && updatedJson.update.resourceIds.length) {
      const resourceIndex = [];
      venueAvailList[0].venueResource.map((venue: any) => {
        if ((updatedJson.update.resourceIds.findIndex((resource: any) => resource === venue.id)) !== -1) {
          resourceIndex.push(venue);
        }
      });
      updatedJson.update.venueList = resourceIndex; //venuelist123
    }

    updatedJson.update.date = updatedJson.update.start;
    updatedJson.update.region = region;
    updatedJson.businessId = updatedJson.update.businessId;
    updatedJson.outletId = updatedJson.update.outletId;
    updatedJson.bookingId = updatedJson.update.bookingId;
    updatedJson.itemId = updatedJson.update.itemId;
    updatedJson.status = updatedJson.update.status;
    updatedJson.backgroundColor = updatedJson.update.backgroundColor;
    updatedJson.update.isBookingEdited = true;
    updatedJson.skipDateValidation = isSkipDateValidation;
    updatedJson.dateDay = updatedJson.update.overnightFlag ? updatedJson.update.dateDay : undefined;
    if (!moment(parseInt(updatedJson.update.createdDate)).isBefore(moment(deploymentTime))) {
      updatedJson.newVer = true;
    } else {
      updatedJson.newVer = false;
    }

    return updatedJson;
  };

  const getTotal = (splitDetails) => {
    let totalSplitAmount = 0;
    // check if splitpaydetails is not empty
    if (splitDetails && splitDetails.length) {
      splitDetails.forEach((customer: any) => {
        totalSplitAmount += customer.splitAmt;
      });
    }

    return totalSplitAmount;
  };

  const updateSplitData = async () => {
    try {
      const req = {
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        outletId: bookingDetail.outletId
      }
      const customerList = await Asf.user.getSplitCustomerList(req);
      if (customerList && customerList.data && customerList.data.splitPayments && customerList.data.splitPayments.length && customerList.data.splitPayments[currentSplitIndex].payments && customerList.data.splitPayments[currentSplitIndex].payments.length) {
        // Update the status and payment method based on the paymentStatus
        const updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(customerList.data));
        dispatch(setSplitPayDetails(Utils.filterSplitPersonList(updatedSplitDetail)));
        dispatch(setIsSplit(true));
      }
    } catch (err) {
      console.log('updateSplitData() error', err);
    }

  }

  {/** edit v2 api call */ }
  const updateBooking = async () => {
    setOnUpdateLoading(true);
    try {
      setOpenUpdateDialog(false);
      const updateReq = handleUpdateRequest(bookingDetail, serviceDetails, isRefund);
      let updateSplit = false;
      if (refundDetail && refundDetail.length && newAmounts.isDiff && parseFloat(newAmounts.balance) < 0) {
        updateReq.update.paymentDetails.refundDetail = refundDetail;
      }
      const splitObj = Utils.copy(splitPayDetails);
      const splitIndex = Utils.getCurrentSplit(splitPayDetails);
      let currentSplitArray;
      if (splitObj.splitPayments[0].payments && splitIndex !== -1) {
        currentSplitArray = splitObj.splitPayments[splitIndex].payments;
      } else {
        currentSplitArray = splitObj.splitPayments;
      }
      let isUpfrontSplit = checkUpfrontSplit(splitPayDetails, splitIndex);
      // if ((newAmounts.isDiff && parseFloat(newAmounts.balance) < 0) || (newAmounts.isDiff && serviceDetails.depositAmounts.splitBalance == 0) || (!newAmounts.isDiff && newAmounts.prevTotal !== newAmounts.newTotal)) {
      if ((newAmounts.isDiff && parseFloat(newAmounts.balance) < 0) || (!newAmounts.isDiff && newAmounts.prevTotal !== newAmounts.newTotal)) {
        currentSplitArray.forEach((splitCust) => {
          if (splitCust.paymentStatus === 1) {
            updateSplit = true;
            splitCust.splitAmt = 0;
          }
        })
        // } else if (newAmounts.isDiff && parseFloat(newAmounts.balance) > 0 && newAmounts.newTotal < newAmounts.prevTotal && splitIndex !== -1) {
      } else if ((!isUpfrontSplit || (isUpfrontSplit && serviceDetails.depositAmounts && serviceDetails.depositAmounts.isSplitBalance)) && newAmounts.isDiff && parseFloat(newAmounts.balance) > 0 && newAmounts.newTotal < newAmounts.prevTotal) {
        updateSplit = true;
      }
      //balance is not update after payment and it is split balance so setting it to 0
      if (isCurrentSplit && updateReq.update.splitPayment && updateSplit && isUpfrontSplit && serviceDetails.depositAmounts && serviceDetails.depositAmounts.isSplitBalance) {
        updateReq.update.paymentDetails.depositAmounts.balance = 0;
        updateReq.update.paymentDetails.depositAmounts.isSplitBalance = false;
      }
      if (!updateReq.outletId || !updateReq.update.outletId) {
        enqueueSnackbar("Can't update booking, Please try again", {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "error",
        });
        setOnUpdateLoading(false);
        return;
      }

      // call delete API before update if any transaction is deleted
      if (isCurrentSplit && deleteArray && deleteArray.length) {
        // request object
        const req = {
          bookingId: bookingDetail.bookingId,
          itemId: bookingDetail.itemId,
          outletId: bookingDetail.outletId,
          splitId: currentSplitId,
          removedTransIds: deleteArray,
          region: bookingDetail.region,
          bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : bookingDetail.start,
          date: bookingDetail.date,
          start: bookingDetail.start
        };
        const deleteRes = await Asf.user.deleteSplit(req);
        if (deleteRes && deleteRes.status === 200) {
          // Display Confirmation message to user
          enqueueSnackbar(deleteRes?.message, {
            anchorOrigin: {
              horizontal: "right",
              vertical: "top",
            },
            variant: "success",
          });
          // Reset Delete Redux
          dispatch(setDeleteArray([]));
        } else {
          // display error message to user and break
          enqueueSnackbar("Can't update booking, error in split adjustment", {
            anchorOrigin: {
              horizontal: "right",
              vertical: "top",
            },
            variant: "error",
          });
          setOnUpdateLoading(false);
          return;
        }
      }
      // call delete API before update if any transaction is deleted

      // convert all the split amounts to int type if not
      if (isCurrentSplit && currentSplitArray.splitPayments && currentSplitArray.splitPayments.length) {
        currentSplitArray.splitPayments.map((split: any) => {
          split.splitAmt = parseFloat(split.splitAmt);
        })
      }

      let response;
      if (isCurrentSplit && updateReq.update.splitPayment && updateSplit) {
        let paymentRequest = {
          splitPayments: currentSplitArray,
          outletId: bookingDetail.outletId,
          bookingId: bookingDetail.bookingId,
          itemId: bookingDetail.itemId,
          amount: getTotal(currentSplitArray),
          region: bookingDetail.region,
          bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : bookingDetail.start,
          date: bookingDetail.date,
          start: bookingDetail.start
        };

        // Make an API request to update split payment
        response = await Asf.user.editSplitPayment(paymentRequest);
        updateSplitData();
      }

      if (isCurrentSplit && updateReq.update.splitPayment && updateSplit && (!response || !response.data)) {
        enqueueSnackbar("Can't update booking, error in split adjustment", {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "error",
        });
        setOnUpdateLoading(false);
        return;
      }

      // check if current revert split, then send splitPayment as false
      if (!isCurrentSplit && updateReq.update.splitPayment && !isSplit) {
        updateReq.update.splitPayment = false;
      }

      // guest of honor update
      if (planQuestions && planQuestions.length) {
        const index = planQuestions.findIndex((ques: any) => ques.type === 1);
        const partyIndex = planQuestions.findIndex((ques: any) => ques.type === 4);
        const honorAgeIndex = planQuestions.findIndex((ques: any) => ques.type === 2);
        // party host
        if (partyIndex !== -1 && planQuestions[partyIndex]) {
          updateReq.update.customerDetails.bookingHost = planQuestions[partyIndex].answer;
        }
        // guest of honor name
        if (index !== -1 && planQuestions[index]) {
          updateReq.update.title = planQuestions[index].answer;
          updateReq.update.customerDetails.guestHonorName = planQuestions[index].answer;
        }
        // guest of honor age
        if (honorAgeIndex !== -1 && planQuestions[honorAgeIndex]) {
          updateReq.update.customerDetails.guestHonorAge = planQuestions[honorAgeIndex].answer;
        }
      }

      // api call v2 api
      const updateRes = await Asf.user.fullEditBooking(updateReq);

      //handle questions
      if (updateRes.status == 200) {
        let quesReq = {
          bookingId: updateRes.booking.bookingId,
          outletId: updateRes.booking.outletId,
          items: [
            {
              itemId: updateRes.booking.itemId,
              answers: planQuestions && planQuestions.length ? planQuestions : []
            }
          ]
        }
        const updateQues = await Asf.user.updateBookingAnswers(quesReq);
        dispatch(setPlanQuestions([]));
        setAdminHost(false);
      }
      setOnUpdateLoading(false);
      let toastMessage: string = '';
      let newTab: string = '';
      if (newAmounts.isDiff) {
        if (isRefund) {
          newTab = 'booking';
          toastMessage = 'Refund has been initiated successfully...';
        } else {
          newTab = 'payment';
          toastMessage = 'Booking has been successfully updated...';
        }
      } else {
        newTab = 'booking';
        toastMessage = 'Booking has been successfully updated...';
      }
      enqueueSnackbar(toastMessage, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "success",
      });
      handleBookingList(outletId);
      const detailsRes = await getReservationDetails(updateReq.update);
      if (detailsRes) {
        navigateStepperTab(newTab);
      } else {
        enqueueSnackbar("unable to fetch details", {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "error",
        });
      }
    } catch (error) {
      console.log("error", error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
    setOnUpdateLoading(false);
  };

  {/**This function is to update addon section of payment details in booking JSON */ }
  const updateAddonPaymentDetails = (addonItems) => {
    let subTotal = 0;
    let tax = 0;
    let total = 0;
    if (addonItems.length) {
      addonItems.map((addon: any) => {
        subTotal = subTotal + addon.subTotal;
        tax = tax + addon.taxAmount;
        total = total + addon.totalWTax;
      })
    }
    return { subTotal, tax, total };
  }

  {/**this function is update count for existing addon in booking */ }
  const handleAddonClick = (addon: any, count: number) => {
    const temp = JSON.parse(JSON.stringify(bookingItem));
    const { price, basePrice, itemId, subTotal, totalWTax, taxAmount, taxPer, taxFlat } = addon;
    let newSub = subTotal;
    // get addon item total amount
    const getAm = () => {
      if (price !== "" && price !== undefined) {
        return count * price;
      } else {
        return count * basePrice;
      }
    }
    const getTaxAm = () => {
      let taxAm = 0;
      if (taxPer) {
        taxAm = Utils.getRoundedPrice((newSub * taxPer) / 100, 2);
      }
      if (taxFlat) {
        taxAm = taxAm + (taxFlat * count);
      }
      return taxAm;
    }
    // find the index of the addon item in the booking array (addonItems)
    const index = temp.addonItems.findIndex((item: any) => item.itemId === itemId);
    if (index !== -1) {
      // check if count is greater than 0
      if (!!count) {
        // update addon item count & prices
        newSub = getAm();
        temp.addonItems[index] = {
          ...temp.addonItems[index],
          count: count,
          amount: getAm(),
          subTotal: newSub,
          taxAmount: getTaxAm(),
          totalWTax: newSub + getTaxAm()
        };
      } else {
        temp.addonItems.splice(index, 1);
      }
      const addonAmts = updateAddonPaymentDetails(temp.addonItems);
      temp.paymentDetails.addon = addonAmts;
      temp.paymentDetails.depositAmounts.addonAmount = addonAmts.subTotal;
      temp.paymentDetails.depositAmounts.addonTax = addonAmts.tax;
    }
    updateData(temp);
  };

  const fetchScheduleData = async (planId: string, scheduleId: string) => {
    let response;
    try {
      response = await Asf.user.getSchedule(planId, scheduleId);
      return response.data;
    } catch (error) {
      console.log('error in fetching schedule: ', error);
    }
  };

  // Replace spinner with skeleton
  if (isLoading) {
    return <CreateReservationSkeleton />;
  }

  return (
    <>
      {/* <Spinner show={isPlanLoading} /> */}
      <DeleteDialog
        cancelText="OK"
        open={openDialog}
        title={dialogTitle}
        handleClose={handleCancel}
        icon
      >
        <Grid>{dialogMsg}</Grid>
      </DeleteDialog>
      <ConfirmDialogNew
        cancelText="Cancel"
        okText="Confirm"
        open={openUpdateDialog}
        title="Update Reservation"
        handleClose={() => setOpenUpdateDialog(false)}
        handleOk={() => updateBooking()}
        icon
      >
        <Grid sx={{ m: 2 }}>
          <div>
            <Typography variant="h6" sx={{ fontWeight: "700" }}>{'Are you sure you want to update the booking?'}</Typography>
          </div>
          {bookingDetail && bookingDetail.splitPayment && newAmounts.isDiff && parseFloat(newAmounts.balance) < 0 ?
            <div>
              <Typography variant="h6" sx={{ fontWeight: "700" }}>Refundable Amount - {newAmounts.refundAmount}</Typography>
              <Typography color="red">Note: You can not refund this amount later and we will adjust the unpaid split amounts to 0 beacuse there is no balance to pay!</Typography>
              <SplitRefundDialog
                bookingDetail={bookingDetail}
                handleSelBooking={(booking) => {
                  dispatch(setBookingDetail(booking));
                }}
                refundDetail={refundDetail}
                handleRefundDetail={(value) => setRefundDetail(value)}
                transactionDetail={transactionDetail}
                isInvalidRefund={checkAutoRefundApplicable(bookingDetail, refundDetail)}
                isEditAutoRefund={true}
                editAutoRefundAmount={parseFloat(newAmounts.refundAmount)}
              />
            </div>
            : null}
          {/* {!checkUpfrontSplit(splitPayDetails, currentSplitIndex) && newAmounts.isDiff && parseFloat(newAmounts.balance) > 0 && newAmounts.newTotal < newAmounts.prevTotal && bookingDetail.splitPayment && currentSplitIndex !== -1 ? */}
          {bookingDetail.splitPayment && (!checkUpfrontSplit(splitPayDetails, currentSplitIndex) || (checkUpfrontSplit(splitPayDetails, currentSplitIndex) && serviceDetails.depositAmounts && serviceDetails.depositAmounts.isSplitBalance)) && newAmounts.isDiff && parseFloat(newAmounts.balance) > 0 && newAmounts.newTotal < newAmounts.prevTotal && currentSplitIndex !== -1 ?
            <div>
              <Typography variant="h6" sx={{ fontWeight: "700" }}>New Adjustable Amount - {parseFloat(newAmounts.balance)}</Typography>
              <Typography color="red">Note: You can not update the booking until you adjust split amounts</Typography>
              <SplitPayment
                getServiceFee={getServiceFee}
                editBooking={editBooking}
                fromEditBooking={true}
                newBalanceAmount={parseFloat(newAmounts.balance)}
                handleUpdateOk={() => updateBooking()}
                handleCloseIcon={() => setOpenUpdateDialog(false)}
              />
            </div>
            : null}
          {/* {newAmounts.prevTotal !== newAmounts.newTotal && (!newAmounts.isDiff || (serviceDetails.depositAmounts.splitBalance == 0 && checkUpfrontSplit(splitPayDetails, currentSplitIndex))) ? <Typography color="red">Note: We will adjust the unpaid split amounts to 0 beacuse there is no balance to pay!</Typography> : null} */}
          {bookingDetail.splitPayment && newAmounts.prevTotal !== newAmounts.newTotal && !newAmounts.isDiff ? <Typography color="red">Note: We will adjust the unpaid split amounts to 0 beacuse there is no balance to pay!</Typography> : null}
        </Grid>
      </ConfirmDialogNew>
      <Formik
        initialValues={iniValues(calendarEvent, range)}
        innerRef={formRef}
        validationSchema={
          Yup
            .object()
            .shape({
              day: Yup.bool(),
              serviceCategory: Yup.string(),
              end: Yup
                .date()
                .when(
                  'start',
                  (start: Date, schema: any) => (
                    start && schema.min(
                      start,
                      'End time must be later than start time'
                    )
                  )
                ),
              start: Yup.date(),
              title: Yup
                .string()
                .max(255)
                .required('Title is required')
            })
        }
        onSubmit={async (values, {
          resetForm,
          setErrors,
          setStatus,
          // setSubmitting
        }): Promise<void> => {
          try {
            resetForm();
            setStatus({ success: true });
            // setSubmitting(false);
          } catch (err) {
            console.error(err);
            setStatus({ success: false });
            setErrors({ submit: err.message });
            // setSubmitting(false);
          }
        }}
      >
        {({
          errors,
          handleBlur,
          handleChange,
          handleSubmit,
          // isSubmitting,
          setFieldValue,
          touched,
          values
        }): JSX.Element => (
          <form onSubmit={handleSubmit}>
            <Box sx={{ px: 2, pt: 3 }}>
              {!openAddonPopover ?
                <>
                  {editBooking ?
                    <CustomerDetailSection
                      customerDetails={customerDetails}
                      handleChange={handleChange}
                      setFieldValue={setFieldValue}
                      updateCustomerDetails={(val) => setCustomerDetails(val)}
                      outletId={outletId}
                      planDetail={planDetail}
                      planQuestions={planQuestions}
                    />
                    : null}
                  <Grid
                    container
                    spacing={1}
                    md={12}
                    sx={{ mb: 1 }}
                  >
                    <Grid
                      item
                      md={6}
                      sm={6}
                      sx={{ mb: 1 }}
                    >
                      {bookingStartTime ?
                        <BzTimePicker
                          currentHour={hrs}
                          currentMin={mins}
                          handleTimePickerChange={handleTimePickerChange}
                          bookingStartTime={bookingStartTime}
                          borderStyle='square'
                          region={region}
                          disableFlag={session}
                        />
                        : null}
                    </Grid>
                    <Grid
                      item
                      md={6}
                      sm={6}
                    // sx={{ mb: 1 }}
                    >
                      <DesktopTimePicker
                        label="End Time"
                        disabled
                        onChange={handleChange}
                        renderInput={(inputProps) => (
                          <TextField
                            fullWidth
                            className="square-timepicker"
                            variant="outlined"
                            {...inputProps}
                            helperText=""
                            error={false}
                          />
                        )}
                        value={bookingEndTime}
                      />
                    </Grid>
                    <Grid
                      item
                      md={6}
                      sm={6}
                    >
                      <DesktopDatePicker
                        label="Date"
                        disablePast
                        onChange={(date) => handleCalendarDate(date)}
                        renderInput={(inputProps) => (
                          <TextField
                            fullWidth
                            className="square-timepicker"
                            variant="outlined"
                            {...inputProps}
                            helperText=""
                            error={false}
                          />
                        )}
                        value={date}
                      />
                    </Grid>
                    <Grid
                      item
                      md={6}
                      sm={6}
                    >
                      <TextField
                        fullWidth
                        label="Service Category"
                        name="serviceCategory"
                        className="square-textField"
                        onChange={(value) => handleServiceCategory(setFieldValue, 'serviceCategory', value)}
                        select
                        onBlur={handleBlur}
                        helperText={touched.serviceCategory && errors.serviceCategory}
                        error={Boolean(touched.serviceCategory && errors.serviceCategory)}
                        SelectProps={{ native: true }}
                        value={serviceCat}
                        variant="outlined"
                      >
                        <option
                          key={0}
                          value={0}
                        >
                          Select
                        </option>
                        {serviceCategory && serviceCategory.map((status) => (
                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.value}
                          </option>
                        ))}
                      </TextField>
                    </Grid>
                    {/* <div><Typography className='bz-italic' color="error">{catError ? t('reservationMessages.noService') : null}</Typography></div> */}
                  </Grid>
                </>
                : null}
              {!openAddonPopover && !quesExpanded ?
                <Grid sx={{ overflow: 'auto', height: (editBooking ? (adminHost ? '280px' : '345px') : '530px') }}>

                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1">Tags</Typography>
                    {isTagsLoading ? (
                      <TagsSkeleton />
                    ) : (
                      <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap' }}>
                        {taglist && taglist.map((tab) => {
                          return (
                            <LoadingButton
                              variant={currentTag && currentTag.includes(tab.tagId) ? 'contained' : 'outlined'}
                              color="primary"
                              onClick={() => handleTagChange(tab.tagId)}
                              // label={tab.label}
                              sx={{ my: 2, mr: 2 }}
                              style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
                              size="medium"
                              type='button'
                              pending={currentTag && currentTag.includes(tab.tagId) && isPlanLoading}
                            >
                              {tab.tagName}
                            </LoadingButton>
                          );
                        })}
                      </Grid>
                    )}
                  </Box>
                  {planDetail && planDetail.isDeleted &&
                    <Typography sx={{ fontStyle: "italic", mb: "32px" }} variant='body1' color="error">
                      {t('reservationMessages.disabledPlan')}
                    </Typography>
                  }
                  {planList ? (
                    <ServiceItemReels values={values} planList={planList} currentPlanId={currentPlanId} handleChipClick={handleChipClick} isPlanLoading={isPlanLoading} planDetails={planDetail} details={details} enablePlanClick={checkEnablePlanClick()} />
                  ) : (
                    !isPlanLoading ? (
                      <Typography sx={{ m: 2 }} className="bz-italic" variant="body1" color="textSecondary" >{t('reservationMessages.noPlans')}</Typography>)
                      : <Typography sx={{ m: 2 }} className="bz-italic" variant="body1" color="textSecondary" >fetching plans...</Typography>
                  )}
                  {planList && planList.length && isFetchingPlanDetail &&
                    // <Typography sx={{ m: 2 }} className="bz-italic" variant="body1" color="textSecondary" >fetching plan details...</Typography>
                    <PlanDetailSkeleton />
                  }
                  {!isHidePlanData && !isPlanLoading ?
                    <>
                      {(slotDetail && slotDetail.length) || (session && details) ? (
                        <Grid sx={{ mt: 2 }}>
                          {!isSingleFrequency ?
                            <>
                              <Typography
                                color="textSecondary"
                                variant="subtitle1"
                                sx={{ fontWeight: 'bold' }}
                              >
                                Pricing
                              </Typography>
                              <Box sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap' }}>
                                {getFrequency()}
                              </Box>
                            </> : null}
                          {!isSingleSlot || (isSingleSlot && session) ?
                            <>
                              <Typography
                                color="textSecondary"
                                variant="subtitle1"
                                sx={{ fontWeight: 'bold', mt: 2 }}
                              >
                                Duration
                              </Typography>
                              {
                                (currentSlotTab === game) ? (
                                  <Grid sx={{ width: '100%', overflowX: 'auto', whiteSpace: 'nowrap' }}>
                                    <Box sx={{ mb: 1 }}>
                                      {getGames()}
                                    </Box>
                                  </Grid>
                                ) : (
                                  <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap' }}>
                                    <Box sx={{ mb: 1 }}>
                                      {!session ?
                                        getHours() : getTimeSlots()}
                                    </Box>
                                  </Grid>
                                )
                              }
                            </> : null}
                          <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', flexWrap: 'nowrap', WebkitFlexWrap: 'nowrap' }}>
                            <Box>
                              {(currentGame !== null || currentHour !== null) ?
                                <Grid
                                  container
                                  spacing={1}
                                  md={12}
                                  sm={12}
                                  sx={{ mt: 2, textAlign: 'center' }}
                                  style={{ flexWrap: 'nowrap' }}
                                >
                                  <>
                                    {currentSlotTab === hours || currentSlotTab === game ? (
                                      <>
                                        {slotDetail && slotDetail.length !== 1 ? <Grid
                                          item
                                          md={4}
                                          sm={4}
                                          style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                        ></Grid> : null}
                                        <Grid
                                          item
                                          md={4}
                                          sm={4}
                                          style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                        >
                                          {slotDetail && (slotDetail.length === 1 || (planDetail.packageStatus && slotDetail.length && !slotDetail[1].price)) ? <>
                                            <Typography variant="subtitle1" color="textPrimary"
                                              style={{
                                                flexWrap: 'wrap',
                                                whiteSpace: 'normal',
                                                textAlign: 'center',
                                                // paddingLeft: '16px',
                                                lineHeight: 1.2
                                              }}
                                            >
                                              {currentSlotTab === hours ? (
                                                <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                  {planDetail.packageStatus ? 'Package' : <>{(details && details.perHourAsGuest === 'slot') ? `${details.laneDesc ? details.laneDesc : defaultName.slot}` : defaultName.guest}</>}
                                                </div>
                                              ) : (
                                                <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                  {slotDetail[0].type}
                                                </div>)}
                                              <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                {`${slotDetail[0].currencySymbol ? slotDetail[0].currencySymbol : '$'}${Utils.formatPrice(slotDetail[0].price)}`}
                                              </div>
                                            </Typography>
                                          </>
                                            : <Typography variant="subtitle1" color="textPrimary" style={{
                                              flexWrap: 'wrap',
                                              whiteSpace: 'normal',
                                              textAlign: 'center',
                                              // paddingLeft: '16px',
                                              lineHeight: 1.2
                                            }}>
                                              {currentSlotTab === hours ? (
                                                <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                  {planDetail.packageStatus ? null : <>{(details && details.perHourAsGuest === 'slot') ? `${details.laneDesc ? details.laneDesc : defaultName.slot}` : defaultName.guest}</>}
                                                </div>
                                              ) : (
                                                // <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                //   {slotDetail[0].type}
                                                // </div>)
                                                null)}
                                            </Typography>}

                                        </Grid>
                                      </>
                                    ) : (
                                      <>
                                        {guestDetail && guestDetail.length > 1 ? <Grid
                                          item
                                          md={4}
                                          sm={4}
                                          style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', paddingLeft: '0px' }}
                                        ></Grid> : null}
                                        <Grid
                                          item
                                          md={4}
                                          sm={4}
                                          style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }} // removed paddingLeft: '0px'
                                        >
                                          {guestDetail && guestDetail.length === 1 ? <>
                                            <Typography variant="subtitle1" color="textPrimary"
                                              style={{
                                                flexWrap: 'wrap',
                                                whiteSpace: 'normal',
                                                // textAlign: 'center',
                                                // paddingLeft: '4px',
                                                // marginLeft: '-26px',
                                                lineHeight: 1.2,
                                                cursor: 'pointer'
                                              }}
                                            >
                                              <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                {guestDetail[0].type}
                                              </div>
                                              <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                {guestDetail[0].currencySymbol ? guestDetail[0].currencySymbol : '$'}{guestDetail[0].price}
                                              </div>
                                            </Typography>
                                          </>
                                            :
                                            // <Typography variant="subtitle1" color="textPrimary" sx={{ textAlign: 'center' }}>
                                            //   <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                            //     Guests
                                            //   </div>
                                            // </Typography>
                                            null
                                          }
                                        </Grid>
                                      </>
                                    )}
                                    {currentSlotTab === hours || currentSlotTab === game ? (
                                      <>
                                        {details && details.purchaseItems && details.purchaseItems.length && details.purchaseItems.map((item) => {
                                          return item.name ? <Grid
                                            item
                                            md={4}
                                            sm={4}
                                            style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                          >
                                            <Typography color="textPrimary"
                                              style={{
                                                flexWrap: 'wrap',
                                                whiteSpace: 'normal',
                                                textAlign: 'center',
                                                // paddingLeft: '16px',
                                                lineHeight: 1.2
                                              }}
                                            >
                                              <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                {item.name}
                                              </div>
                                              <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                {item.currencySymbol ? item.currencySymbol : '$'}{Utils.formatPrice(item.price)}
                                              </div>
                                            </Typography>
                                          </Grid> : null
                                        })}
                                        {!isFetchingPlanDetail && !timeSlotsLoading && planDetail.gameCardStatus && details && details.showGameCard && details.gameCardItems && details.gameCardItems.length && details.gameCardItems.map((item) => {
                                          return item.name ? <Grid
                                            item
                                            md={4}
                                            sm={4}
                                            style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                          >
                                            <Typography color="textPrimary"
                                              style={{
                                                flexWrap: 'wrap',
                                                whiteSpace: 'normal',
                                                textAlign: 'center',
                                                // paddingLeft: '16px',
                                                lineHeight: 1.2
                                              }}
                                            >
                                              <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                {item.name}
                                              </div>
                                              <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                {item.currencySymbol ? item.currencySymbol : '$'}{Utils.formatPrice(item.price)}
                                              </div>
                                            </Typography>
                                          </Grid> : null
                                        })}
                                      </>
                                    ) : (
                                      <>
                                        {guestDetail && guestDetail.length && details && details.purchaseItems && details.purchaseItems.length && details.purchaseItems.map((item) => {
                                          return item.name ? <Grid
                                            item
                                            md={4}
                                            sm={4}
                                            style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                          >
                                            <Typography variant="body1" color="textPrimary"
                                              style={{
                                                flexWrap: 'wrap',
                                                whiteSpace: 'normal',
                                                textAlign: 'center',
                                                // paddingLeft: '16px',
                                                lineHeight: 1.2
                                              }}
                                            >
                                              <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                {item.name}
                                              </div>
                                              <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                {item.currencySymbol ? item.currencySymbol : '$'} {Utils.formatPrice(item.price)}
                                              </div>
                                            </Typography>
                                          </Grid> : null
                                        })}
                                        {!isFetchingPlanDetail && !timeSlotsLoading && guestDetail && guestDetail.length !== 0 && planDetail.gameCardStatus && details && details.showGameCard && details.gameCardItems && details.gameCardItems.map((item) => {
                                          return item.id ? <Grid
                                            item
                                            md={4}
                                            sm={4}
                                            style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                          >
                                            <Typography variant="body1" color="textPrimary"
                                              style={{
                                                flexWrap: 'wrap',
                                                whiteSpace: 'normal',
                                                textAlign: 'center',
                                                // paddingLeft: '16px',
                                                lineHeight: 1.2
                                              }}
                                            >
                                              <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                {item.name}
                                              </div>
                                              <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                {item.currencySymbol ? item.currencySymbol : '$'} {Utils.formatPrice(item.price)}
                                              </div>
                                            </Typography>
                                          </Grid> : null
                                        })}
                                      </>
                                    )}
                                  </>
                                </Grid>
                                : null}
                              {currentGame !== null || currentHour !== null ?
                                <Grid>
                                  {
                                    (currentSlotTab === game || currentSlotTab === hours) ? (
                                      <>
                                        {slotDetail && slotDetail.map((slot) =>
                                          <Grid container spacing={2} md={12} sx={{ mt: 0, ml: '-8px' }} style={{ flexWrap: 'nowrap' }}>
                                            {slotDetail.length !== 1 ?
                                              <Grid
                                                item
                                                md={4}
                                                sm={4}
                                                style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                              >
                                                <Typography variant="subtitle1" color="textPrimary"
                                                  style={{
                                                    flexWrap: 'wrap',
                                                    whiteSpace: 'normal',
                                                    textAlign: 'center',
                                                    // paddingLeft: '16px',
                                                    lineHeight: 1.2
                                                  }}>
                                                  <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                    {titleCase(planDetail.packageStatus ? slot.guest : slot.type)}
                                                  </div>
                                                  <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                    {slot.currencySymbol ? slot.currencySymbol : '$'}{Utils.formatPrice(slot.price)}
                                                  </div>
                                                </Typography>
                                              </Grid>
                                              : null
                                            }
                                            <Grid
                                              item
                                              md={4}
                                              sm={4}
                                              style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}
                                            >
                                              <Counter
                                                handleClick={(count) => handleCounterClick(planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type, "", count, parseFloat(slot.price), slot.tax ? parseFloat(slot.tax) : '', undefined, slot.gcItems && slot.gcItems.length ? true : false, slot.gcItems && slot.gcItems.length ? slot.gcItems : undefined)}
                                                disableAdd={checkMaxGuest(details, bookingItem, planDetail.packageStatus ? slot.guest : undefined, planDetail.packageStatus ? getCount(planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type, undefined) : undefined)}
                                                setResetCounter={setResetCounter}
                                                resetCounter={resetCounter}
                                                name={planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type}
                                                maxGuest={details && details.maxGuest}
                                                currentTab={currentSlotTab}
                                                counterCount={getCount(planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type, undefined)}
                                                packageCount={packageCount}
                                                isPackage={planDetail.packageStatus}
                                                maxAddGuestCount={maxAddGuestCount}
                                              />
                                            </Grid>
                                            {details && details.purchaseItems && details.purchaseItems.length && details.purchaseItems[0].name && details.purchaseItems.map((item) => {
                                              return showItems(item, slot.items) && item.name ? <Grid
                                                item
                                                md={4}
                                                sm={4}
                                                style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}
                                              >
                                                <Counter handleClick={(count) => handleCounterClick(planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type, item.name, count, parseFloat(item.price), item.tax ? parseFloat(item.tax) : '', item.timeFrame)} setResetCounter={setResetCounter} resetCounter={resetCounter} itemName={item.name} name={planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type} showItemCount={checkShowItemCount(slot.type)} currentTab={currentSlotTab} counterCount={getCount(planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type, item.name)} />
                                              </Grid> : <Grid item md={4} style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}>
                                              </Grid>
                                            }
                                            )}
                                            {planDetail.gameCardStatus && details && details.showGameCard && details.gameCardItems && details.gameCardItems.map((item) => {
                                              return showItems(item, slot.gcItems ? slot.gcItems : []) && item.id ? <Grid
                                                item
                                                md={4}
                                                sm={4}
                                                style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}
                                              >
                                                <Counter
                                                  handleClick={(count) => handleCounterClick(planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type, item.name, count, parseFloat(item.price), item.tax ? parseFloat(item.tax) : '', item.timeFrame, true, item)}
                                                  setResetCounter={setResetCounter}
                                                  resetCounter={resetCounter}
                                                  itemName={item.name}
                                                  name={planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type}
                                                  showItemCount={checkShowItemCount(slot.type)}
                                                  currentTab={currentSlotTab}
                                                  disableCounter={editBooking ? true : false}
                                                  counterCount={getCount(planDetail.packageStatus ? slot.guest : currentSlotTab === hours ? `${details.perHourAsGuest === 'slot' ? defaultName.slot : defaultName.guest}` : slot.type, item.name, true)} />
                                              </Grid> : <Grid item md={4} style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}></Grid>
                                            }
                                            )}
                                          </Grid>
                                        )}
                                      </>
                                    ) : (
                                      <>
                                        {guestDetail && guestDetail.map((slot) =>
                                          <Grid container spacing={2} md={12} sx={{ mt: 0, ml: '-8px' }} style={{ flexWrap: 'nowrap' }}>
                                            {guestDetail && guestDetail.length > 1 && (guestDetail[1].price >= 0) ?
                                              <Grid
                                                item
                                                md={4}
                                                sm={4}
                                                style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                              >
                                                {slot.price ? (
                                                  <Typography variant="subtitle1" color="textPrimary"
                                                    style={{
                                                      flexWrap: 'wrap',
                                                      whiteSpace: 'normal',
                                                      textAlign: 'center',
                                                      // paddingLeft: '16px',
                                                      lineHeight: 1.2
                                                    }}>
                                                    <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                                      {titleCase(planDetail.packageStatus ? slot.guest : slot.type)}
                                                    </div>
                                                    <div style={{ fontSize: '13px', marginTop: 0 }}>
                                                      {slot.currencySymbol ? slot.currencySymbol : '$'}{Utils.formatPrice(slot.price)}
                                                    </div>
                                                  </Typography>
                                                ) : null}
                                              </Grid>
                                              : null
                                            }
                                            <Grid
                                              item
                                              md={4}
                                              sm={4}
                                              style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}
                                            >
                                              {(slot.price >= 0) ? (
                                                <Counter packageCount={packageCount} handleClick={(count) => handleCounterClick(planDetail.packageStatus ? slot.guest : slot.type, "", count, parseFloat(slot.price), parseFloat(slot.tax), undefined, slot.gcItems && slot.gcItems.length ? true : false, slot.gcItems && slot.gcItems.length ? slot.gcItems : undefined)} setResetCounter={setResetCounter} resetCounter={resetCounter} name={slot.type} maxGuest={details.maxGuest} currentTab={currentSlotTab} counterCount={getCount(slot.type, undefined)} disableAdd={checkMaxGuest(details, bookingItem)} />
                                              ) : null}
                                            </Grid>
                                            {details && details.purchaseItems && details.purchaseItems.length && details.purchaseItems[0].name && details.purchaseItems.map((item) => {
                                              return showItems(item, slot.items) && item.name ?
                                                <Grid
                                                  item
                                                  md={4}
                                                  sm={4}
                                                  style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}
                                                >
                                                  <Counter handleClick={(count) => handleCounterClick(planDetail.packageStatus ? slot.guest : slot.type, item.name, count, parseFloat(item.price), parseFloat(item.tax), item.timeFrame)} setResetCounter={setResetCounter} resetCounter={resetCounter} itemName={item.name} name={slot.type} showItemCount={checkShowItemCount(slot.type)} currentTab={currentSlotTab} counterCount={getCount(slot.type, item.name)} />
                                                </Grid> :
                                                <Grid item md={4} sm={4}
                                                  style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}>
                                                </Grid>
                                            }
                                            )}
                                            {planDetail.gameCardStatus && details.showGameCard && details && details.gameCardItems && details.gameCardItems.length ? (
                                              <>
                                                {details.gameCardItems.map((item) => {
                                                  return showItems(item, slot.gcItems ? slot.gcItems : []) && item.name ?
                                                    <Grid
                                                      item
                                                      md={4}
                                                      sm={4}
                                                      style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}
                                                    >
                                                      <Counter handleClick={(count) => handleCounterClick(planDetail.packageStatus ? slot.guest : slot.type, item.name, count, parseFloat(item.price), parseFloat(item.tax), item.timeFrame, true, item)} setResetCounter={setResetCounter} resetCounter={resetCounter} itemName={item.name} name={slot.type} showItemCount={checkShowItemCount(slot.type)} currentTab={currentSlotTab} counterCount={getCount(slot.type, item.name, true)} disableCounter={editBooking ? true : false} />
                                                    </Grid> :
                                                    <Grid item md={4} sm={4}
                                                      style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}>
                                                    </Grid>
                                                }
                                                )}
                                              </>
                                            ) : null
                                            }
                                          </Grid>

                                        )}
                                      </>
                                    )
                                  }
                                  <div><Typography className='bz-italic' sx={{ mt: 1 }} color="error">{(details && slotDetail && editBooking && isPackageExceed) ? `Please reset & select the package again to proceed` : null}</Typography></div>
                                  {(details && slotDetail && editBooking && isPackageExceed) ? <div><Button sx={{ mt: 1 }} color="primary" type='button' variant="outlined" onClick={() => resetPackage()}>Reset</Button></div> : null}
                                  <div><Typography className='bz-italic' sx={{ mt: 1 }} color="error">{(details && slotDetail && checkMinGuest()) ? `${details && details.perHourAsGuest === 'slot' && currentSlotTab === hours ? 'Please Select minimum 1 Slot' : `Please Select Minimum ${details && details.minGuest}  Guest to proceed.`}` : null}</Typography></div>
                                  {/* <Divider />
                                  <Typography variant="subtitle1" color="textPrimary"
                                          style=
                                            flexWrap: 'wrap',
                                            whiteSpace: 'normal',
                                            // textAlign: 'center',
                                            // paddingLeft: '16px',
                                            lineHeight: 1.2,
                                            margin: '16px'
                                          }}>
                                          <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                            Addons
                                          </div>
                                        </Typography> */}
                                  <Divider sx={{ mt: 3 }} />
                                  {bookingItem && bookingItem.addonItems && bookingItem.addonItems.length ? (
                                    bookingItem.addonItems.map((addon) => (
                                      addon.status !== addonStatus.cancelled &&
                                      <Grid container spacing={2} md={12} sx={{ mt: 0, ml: '-8px' }} style={{ flexWrap: 'nowrap' }}>
                                        <Grid
                                          item
                                          md={4}
                                          sm={4}
                                          style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px' }}
                                        >
                                          <Typography variant="subtitle1" color="textPrimary"
                                            style={{
                                              flexWrap: 'wrap',
                                              whiteSpace: 'normal',
                                              textAlign: 'center',
                                              // paddingLeft: '16px',
                                              lineHeight: 1.2
                                            }}>
                                            <div style={{ fontSize: '15px', fontWeight: 'bolder', marginBottom: 0 }}>
                                              {titleCase(addon.name)}
                                            </div>
                                            <div style={{ fontSize: '13px', marginTop: 0 }}>
                                              ${Utils.formatPrice(addon.price !== undefined && addon.price !== "" ? addon.price : addon.basePrice)}
                                            </div>
                                          </Typography>
                                        </Grid>
                                        <Grid
                                          item
                                          md={4}
                                          sm={4}
                                          style={{ minWidth: isMobile || isIpad ? '135px' : '120px', maxWidth: isMobile || isIpad ? '135px' : '120px', flexWrap: 'wrap', whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.2 }}
                                        >
                                          <Counter addon={true} handleClick={(count) => handleAddonClick(addon, count)} item={addon} counterCount={addon.count} />
                                        </Grid>
                                      </Grid>
                                    )))
                                    : null}
                                </Grid> : null}
                            </Box>
                          </Grid>
                        </Grid>
                      ) : (
                        <>
                          <Divider />
                          <Typography
                            color="textPrimary"
                            variant="subtitle1"
                            className='bz-italic'
                            sx={{ m: 2 }}
                          >
                            {planList ? planMsg : null}
                          </Typography>
                        </>
                      )}
                      {(!checkMinGuest() && (currentGame !== null || currentHour !== null)) ? (
                        <>
                          {serviceDescription && serviceDescription.length > 1 ?
                            <>
                              <Box sx={{ mt: 2 }}>
                                <Typography
                                  color="textSecondary"
                                  variant="subtitle1"
                                  sx={{ fontWeight: 'bold' }}
                                >
                                  Description
                                </Typography>
                              </Box>
                              <Box sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap' }}>
                                {serviceDescription && serviceDescription.map((des) => {
                                  console.log('');
                                  return (
                                    <LoadingButton
                                      // variant="outlined"
                                      variant={checkDescription(des.value, serviceDes) ? 'contained' : 'outlined'}
                                      color="primary"
                                      onClick={() => handleChipClick(des, 'des')}
                                      // label={des.value}
                                      style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
                                      sx={{ mb: 1, mt: '4px', mr: 2, px: 2 }}
                                      size="medium"
                                      pending={checkDescription(des.value, serviceDes) && isSubmitting}
                                      type='button'
                                    >
                                      {des.value}
                                    </LoadingButton>
                                  );
                                })}
                              </Box>
                            </> : null}
                        </>
                      ) : null}
                      {planDetail && planDetail.packageStatus && bookingItem && bookingItem.totalGuests && maxAddGuestCount.count !== '' ? <Typography variant="subtitle2" color={maxAddGuestCount.error ? "red" : "textSecondary"} sx={{ fontStyle: "italic" }}>Max Additional Guest count - {maxAddGuestCount.count}</Typography> : null}
                      {editBooking && planDetail && planDetail.gameCardStatus && details.showGameCard && details && details.gameCardItems && details.gameCardItems.length && <Typography variant="subtitle2" color={"textSecondary"} sx={{ fontStyle: "italic" }}>Note: Gamecard counts can not be updated</Typography>}
                      {!checkMinGuest() && venueAvailList ?
                        <>
                          <Grid item md={12} sx={{ mt: 1 }}>
                            <FormControlLabel
                              control={(
                                <Checkbox
                                  onChange={(e) => handleAutoAssign(e.target.checked)}
                                  name="autoAssign"
                                  color="primary"
                                  checked={autoAssign}
                                  value={autoAssign}
                                />
                              )}
                              label="Enable Venue Allocation"
                            />
                          </Grid>
                          {(venueAvailList && venueAvailList.length && ((venueAvailList[0].availability || (!venueAvailList[0].availability && isEdit)) && autoAssign)) ? (
                            <>
                              <Box sx={{ mt: 2 }}>
                                <Typography
                                  color="textSecondary"
                                  variant="subtitle1"
                                  sx={{ fontWeight: 'bold' }}
                                >
                                  Venue Type
                                </Typography>
                              </Box>
                              <Grid item md={12}>
                                {serviceDes && bookingData && bookingData.items && bookingData.items.length ? (<Typography variant="subtitle2" color="textSecondary" sx={{ fontStyle: "italic" }}>Number of lanes to be selected - {bookingData.items[0].venueServiceCount}</Typography>) : null}
                              </Grid>
                              <Box sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap' }}>
                                {isEdit ?
                                  <>
                                    {bookingDetail.status ? (
                                      <>
                                        <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', flexWrap: 'nowrap', WebkitFlexWrap: 'nowrap' }}>
                                          {/* {bookingDetail.venueList && bookingDetail.venueList.length ? (<>
                                            {bookingDetail.venueList.map((resource) => (
                                              <VenueResources resource={resource} currentVenue={currentVenue} updateCurrentVenue={(val) => setCurrentVenue(val)} venueAvailList={venueAvailList} isLaneUpdate={isLaneUpdate} editBooking={editBooking} />
                                            ))}
                                          </>) : null} */}
                                          {isAvialLoading ? <VenueResourceSkeleton /> :
                                            venueResource && venueResource.length ? (
                                              <>
                                                {venueResource.map((resource) => (
                                                  <VenueResources resource={resource} currentVenue={currentVenue} updateCurrentVenue={(val) => setCurrentVenue(val)} venueAvailList={venueAvailList} isLaneUpdate={isLaneUpdate} editBooking={editBooking} />
                                                ))}
                                              </>)
                                              :
                                              <div><Typography variant="body2" color="textSecondary" sx={{ mx: 2 }}>{venueResource && venueResource.length ? null : 'No Venue Resource Available'}</Typography></div>}
                                        </Grid>
                                      </>
                                    ) : <>
                                      <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap', flexWrap: 'nowrap', WebkitFlexWrap: 'nowrap' }}>
                                        {bookingDetail.resourceIds && bookingDetail.resourceIds.length ?
                                          bookingDetail.resourceIds.map((resource) => (
                                            <VenueResources resource={resource} currentVenue={currentVenue} updateCurrentVenue={(val) => setCurrentVenue(val)} venueAvailList={venueAvailList} isLaneUpdate={isLaneUpdate} editBooking={editBooking} />
                                          )) : null}
                                      </Grid>
                                    </>
                                    }
                                  </>
                                  :
                                  <>
                                    {serviceDes && (
                                      <>
                                        {isAvialLoading ? (
                                          <VenueResourceSkeleton />
                                        ) : (
                                          venueResource && venueResource.map((resource) => (
                                            <VenueResources
                                              resource={resource}
                                              currentVenue={currentVenue}
                                              updateCurrentVenue={(val) => setCurrentVenue(val)}
                                              venueAvailList={venueAvailList}
                                              isLaneUpdate={isLaneUpdate}
                                              editBooking={editBooking}
                                            />
                                          ))
                                        )}
                                      </>
                                    )}
                                  </>}
                              </Box>
                            </>) :
                            isAvialLoading ? <VenueResourceSkeleton /> : null
                          }
                          {venueAvailList ? <AddAddon handleAddonPopover={handleAddonPopover} edit={isEdit ? true : false} /> : null}
                          {(serviceDes && serviceDes.length) || (serviceDescription && serviceDescription.length === 1) ? null : <Typography className="bz-italic" variant="body1" color="textSecondary" >{t('reservationMessages.noDescription')}</Typography>}
                        </> : null}
                      {(proceed && serviceDes.length && venueAvailList && venueAvailList.length) ?
                        showAddWaitListView(planDetail, venueAvailList) ?
                          (handleAddWaitlist(values, handleChange, venueAvailList, addWaitlist, handleConfirmWaitlist, handleCancelWaitlist, selectedTheme, externalPalette))
                          : (
                            !venueAvailList[0].availability && checkProceedBtn() ? <Typography className="bz-italic" variant="body1" color="textPrimary" >{t('reservationMessages.noResource')}</Typography> : false
                          )
                        : null}
                    </>
                    : !isFetchingPlanDetail && planList && planList.length ? <Typography sx={{ m: 2 }} className="bz-italic" variant="body1" color="textSecondary" >{t('reservationMessages.NoPlanSelected')}</Typography> : null}
                </Grid>
                : null}
              <Divider />
              <Box
                sx={{
                  alignItems: 'center',
                  // display: 'flex',
                  p: 2
                }}
              >
                <Grid
                  textAlign="center"
                  // sx={{ m: 2 }}
                  md={12}
                >
                  <LoadingButton
                    color="primary"
                    disabled={checkProceedBtn()}
                    size='large'
                    style={{ width: '100%' }}
                    type="button"
                    variant="contained"
                    onClick={() => { editBooking ? handleUpdateReservation() : onProceedClick() }}
                    pending={isFormSubmitted === 'create' || isAvialLoading || onUpdateLoading}
                  >
                    {editBooking ? 'Update Booking' : `Proceed to Pay $${Utils.formatPrice(getTotalPrice(bookingData, totalPrice))}`}
                  </LoadingButton>
                </Grid>
              </Box>
            </Box>
          </form>
        )}
      </Formik>
    </>
  );
};

CreateReservation.propTypes = {
  // @ts-ignore
  // date: PropTypes.Date,
  calendarEvent: PropTypes.object,
  onAddComplete: PropTypes.func,
  onCancel: PropTypes.func,
  onDeleteComplete: PropTypes.func,
  onEditComplete: PropTypes.func,
  handleProceedClick: PropTypes.func,
  isFormSubmitted: PropTypes.string,
  // setBookingData: PropTypes.func,
  // setBookingItem: PropTypes.func,
  // @ts-ignore
  range: PropTypes.object,
  outletId: PropTypes.string,
  businessId: PropTypes.string,
  serviceDetail: PropTypes.object
};

export default CreateReservation;