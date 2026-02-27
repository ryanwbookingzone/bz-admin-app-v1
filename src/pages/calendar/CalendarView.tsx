import { useCallback, useState, useRef, useEffect } from 'react';
import type { FC } from 'react';
import { DateTime } from 'luxon';
import { Helmet } from 'react-helmet-async';
import useIsMountedRef from 'src/hooks/useIsMountedRef';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import resourceTimelinePlugin from '@fullcalendar/resource-timeline';
import timeGridPlugin from '@fullcalendar/timegrid';
import useAuth from 'src/hooks/useAuth';
import ChevronLeft from 'src/icons/ChevronLeft';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Card,
  Button,
  Container,
  Grid,
  TextField,
  Typography,
  CircularProgress
} from '@material-ui/core';
import * as Yup from 'yup';
import SearchIcon from '../../icons/Search';
import UserAddIcon from '../../icons/UserAdd';
import ShareIcon from '../../icons/Share';
import InfoIcon from '@material-ui/icons/Info';
import gtm from '../../lib/gtm';
import {
  selectRange,
  setIsMobile,
  setBookingDetail,
  setLocationDetails,
  setIsIpad,
  setPromoDetails,
  setPlanQuestions,
  setResetCalendar,
  setTipSource,
  setIsTipAddedBefore,
  setAdminHost
} from '../../slices/calendar';
import { useDispatch, useSelector } from '../../store';
import { useSnackbar } from 'notistack';
import { Asf } from '../../services';
import CalendarToolbar from './CalendarToolbar';
import AddonToolbar from './AddonToolbar';
import CalendarSideBar from 'src/components/dashboard/calendar/CalendarSideBar';
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import moment from 'moment';
import { Formik } from 'formik';
import DeleteDialog from 'src/components/common/DeleteDialog';
import { LoadingButton, Skeleton } from '@material-ui/lab';
import WaitlistView from 'src/components/dashboard/calendar/WaitlistView';
import { Utils } from 'src/services/Utils';
import { bookingStatusList } from 'src/constants';
import { updateState, setIsPaymentRefresh, setCustomerDetails } from '../../slices/calendar';
import { setCurrentPerson, setCurrentSplit, setCurrentSplitId, setCurrentSplitIndex, setCurrentSplitTip, setCurrentTip, setCurrentSplitPaid, setIsEdit, setIsSplit, setPayableAmount, setSplitPayDetails, setSplitTipAmount, setTipAmount, setTipBeforeGC } from 'src/slices/payment';
import {
  setCalenderView,
  selectedEventSelector,
  cusDetails,
  FullCalendarWrapper,
  INITIAL_RESOURCES,
  customerDetailValidation
} from './utils';
import Filter from './actions/Filter';
import useCalendarUtils from './useCalendarUtils';
import { getUpdatedSplitDetails } from 'src/components/dashboard/calendar/PayUtils';
import { splitPaymentJson } from 'src/utils/ServicesJson';
import { resetForm } from 'src/slices/calendarForm';
import { checkForAdminHost, getGuestCount, getTimezoneValue } from './bookingUtils';

const SidebarSkeleton: FC = () => (
  <Grid item md={4} sm={12} xs={12}>
    <Box
      sx={{
        width: "100%",
        height: "100%",
        backgroundColor: "background.paper",
        padding: 3,
        borderColor: '#676666',
        border: 1,
        borderRadius: 1,
        boxShadow: 1
      }}
    >
      {/* Header Skeleton */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Skeleton variant="text" width={200} height={32} />
        <Skeleton variant="circular" width={24} height={24} />
      </Box>

      {/* Tabs Skeleton */}
      <Box sx={{ mb: 3 }}>
        <Skeleton variant="rectangular" width="100%" height={48} />
      </Box>

      {/* Content Skeleton */}
      <Box sx={{ mt: 2 }}>
        <Skeleton variant="rectangular" width="100%" height={60} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" width="100%" height={60} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" width="100%" height={60} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" width="100%" height={120} sx={{ mb: 2 }} />
      </Box>
    </Box>
  </Grid>
);

const ResourceLoadingIndicator: FC<{ isLoading: boolean }> = ({ isLoading }) => {
  if (!isLoading) return null;

  return (
    <Box
      sx={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        backgroundColor: 'background.paper',
        borderRadius: 1,
        boxShadow: 2,
        p: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        zIndex: 1000
      }}
    >
      <CircularProgress size={20} />
      <Typography variant="body2">Loading more resources...</Typography>
    </Box>
  );
};

const CalendarReservation: FC<any> = () => {
  const isMountedRef = useIsMountedRef();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { t } = useTranslation();
  const calendarRef = useRef<FullCalendar | null>(null);
  const {
    isSidebarOpen,
    isMobile,
    selectedRange,
    bookingDetail,
    date,
    edit,
    venueList,
    blockedSlotList,
    isIpad,
    view,
    isLimitExceed
  } = useSelector((state) => state.calendar);
  const { handleViewChange } = useCalendarUtils();
  const formRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();
  const calendarFormValues = useSelector((state) => state.calendarForm);
  const [openSidebar, setOpenSidebar] = useState<boolean>(false);
  const [openWaitlistView, setOpenWaitlistView] = useState<boolean>(false);
  const selectedEvent = useSelector(selectedEventSelector);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpinner, setIsSpinner] = useState<boolean>(false);
  const [bookingFoundMsg, setBookingFoundMsg] = useState<string>('');
  const [outlets, setOutlets] = useState<any>([]);
  const [outletId, setOutletId] = useState<string>('');
  const [businessId, setBusinessId] = useState<string>('');
  const [bookingList, setBookingList] = useState<any>();
  const [openDialog, setOpenDialog] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [eventDetail, setEventDetail] = useState<any>();
  const [isPastTime, setIsPastTime] = useState<boolean>(false); //
  const [dialogMsg, setDialogMsg] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<boolean>(false);
  const [refreshCalendar, setRefreshCalendar] = useState<boolean>(false);
  const currentTime = moment(new Date()).format('hh:mm A');
  const [scrollTime, setScrollTime] = useState<string>(currentTime);
  const [isFormSubmitted, setIsFormSubmitted] = useState<string>('');
  const [slotDetails, setSlotDetails] = useState<any>();
  const [calendarBlocks, setCalendarBlocks] = useState<any>([]);
  const [eventList, setEventList] = useState<any>([]);
  const [blockTimes, setBlockTimes] = useState<any>({});
  const [deleteLoader, setDeleteLoader] = useState<any>(-1);
  const [description, setDescription] = useState<string>('');
  const [isBlocksLoading, setIsBlocksLoading] = useState<boolean>(false);
  const [isQRCheckin, setIsQRCheckin] = useState<boolean>(false);
  const [isSidebarLoading, setIsSidebarLoading] = useState<boolean>(false);
  const [isLoadingSeletcedDayBookings, setIsLoadingSeletcedDayBookings] = useState<boolean>(false);
  const [outletTZ, setOutletTZ] = useState<string>('');
  const [fetchedMonths, setFetchedMonths] = useState<string[]>([]);
  const [isFetchingBookings, setIsFetchingBookings] = useState<boolean>(false);
  const [paginatedResources, setPaginatedResources] = useState<any[]>([]);
  const [resourcePagination, setResourcePagination] = useState<{ [key: string]: number }>({});
  const [isLoadingMoreResources, setIsLoadingMoreResources] = useState<boolean>(false);
  const [hasMoreResources, setHasMoreResources] = useState<{ [key: string]: boolean }>({});
  const [isRowsCollapsed, setIsRowsCollapsed] = useState<boolean>(false);
  const [calendarRegion, setCalendarRegion] = useState<string>('');
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  let outletTimeZone;
  const isMenuOpen = isSidebarOpen;

  // Helpers to compute dynamic colors for events
  const clamp = (num: number, min: number, max: number): number => Math.min(Math.max(num, min), max);

  const parseColorToRgb = (input?: string): { r: number; g: number; b: number } | null => {
    if (!input) return null;
    let color = input.trim();

    // Handle hex formats: #RRGGBB or #RGB
    if (color.startsWith('#')) {
      const hex = color.slice(1);
      if (hex.length === 3) {
        const r = parseInt(hex[0] + hex[0], 16);
        const g = parseInt(hex[1] + hex[1], 16);
        const b = parseInt(hex[2] + hex[2], 16);
        return { r, g, b };
      }
      if (hex.length === 6) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        return { r, g, b };
      }
    }

    // Handle rgb() / rgba()
    const rgbMatch = color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (rgbMatch) {
      const r = parseInt(rgbMatch[1], 10);
      const g = parseInt(rgbMatch[2], 10);
      const b = parseInt(rgbMatch[3], 10);
      return { r, g, b };
    }

    return null;
  };

  const rgbToHex = (r: number, g: number, b: number): string => {
    const toHex = (n: number) => clamp(n, 0, 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  const darkenRgb = (rgb: { r: number; g: number; b: number }, amount = 0.15): { r: number; g: number; b: number } => {
    // darken by multiplying by (1 - amount)
    const factor = 1 - clamp(amount, 0, 1);
    return {
      r: Math.round(rgb.r * factor),
      g: Math.round(rgb.g * factor),
      b: Math.round(rgb.b * factor),
    };
  };

  const computeEventColors = (colorStr?: string): { bg: string; border: string } | null => {
    const rgb = parseColorToRgb(colorStr || '');
    if (!rgb) return null;
    const darker = darkenRgb(rgb, 0.2);
    return {
      bg: rgbToHex(rgb.r, rgb.g, rgb.b),
      border: rgbToHex(darker.r, darker.g, darker.b),
    };
  };

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    dispatch(updateState('isLimitExceed', false));
    getOutlets();
  }, []);

  useEffect(() => {
    setDescription('');
  }, [blockTimes]);

  useEffect(() => {
    if (bookingList && calendarBlocks) {
      const events = [...bookingList, ...calendarBlocks];
      setEventList(events);
    } else if (bookingList && !calendarBlocks) {
      setEventList(bookingList);
    } else if (!bookingList && calendarBlocks) {
      setEventList(calendarBlocks);
    } else if (!calendarBlocks && !bookingList) {
      setEventList([]);
    }
  }, [bookingList, blockedSlotList, calendarBlocks]);

  useEffect(() => {
    if (outlets.length === 1) {
      const outId = outlets && outlets.length && outlets[0].id;
      setOutletId(outId);
      getServiceList(outId);
      getOutDetails(outId);
      handleBookingList(outId);
      getBlockedSlotList(outId, true);
      handleViewChange('resourceTimelineDay', calendarRef);
    }
  }, []);

  function toggleExpand(collapseRowFlag) {
    if (collapseRowFlag) {
      const fcDatagridExpander = document.querySelectorAll('span.fc-icon.fc-icon-minus-square');
      if (fcDatagridExpander && fcDatagridExpander.length) {
        fcDatagridExpander.forEach((v: any) => {
          v.click();
        })
      }
    }
  }

  useEffect(() => {
    // dispatch(getEvents());
  }, [bookingList]);

  useEffect(() => {
    const isMobileDev = Utils.checkIsMobile();
    dispatch(setIsMobile(isMobileDev));
    const isIpadDev = Utils.checkIsTab();
    dispatch(setIsIpad(isIpadDev));
  }, []);

  useEffect(() => {
    // React.render();
  }, [isMenuOpen]);

  useEffect(() => {
  }, [scrollTime]);

  useEffect(() => {
    setCalenderView(calendarRef, outletId, dispatch);
  }, [outletId]);

  const getOutDetails = async (outId, bizId?: string) => {
    try {
      const response = await getOutletDetail(outId, bizId);
      if (response) {
        outletTimeZone = response.outlet.region;
        setOutletTZ(response.outlet.region);
        setIsRowsCollapsed(response.outlet.collapseRowFlag);
        dispatch(setLocationDetails(response.outlet));
        return { timezone: response.outlet.region, collapseRowFlag: response.outlet.collapseRowFlag };
      }
    } catch (error) {
      console.log('error', error);
    }
  };

  const handleDatePrev = (): void => {
    const calendarEl = calendarRef.current;

    if (calendarEl) {
      const calendarApi = calendarEl.getApi();

      calendarApi.prev();
      dispatch(updateState('date', calendarApi.getDate()))
      fetchDataOnDateChange(calendarApi.getDate());
    }
  };

  const handleDateChange = (val) => {
    const calendarEl = calendarRef.current;

    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.gotoDate(val);
      const newDate = calendarApi.getDate();
      dispatch(updateState('date', newDate));
      fetchDataOnDateChange(newDate);
    }
  };


  const handleDateNext = (): void => {
    const calendarEl = calendarRef.current;

    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      calendarApi.next();
      const newDate = calendarApi.getDate();
      dispatch(updateState('date', newDate))
      fetchDataOnDateChange(newDate);
    }
  };

  const fetchDataOnDateChange = (calDate) => {
    const currentDate = date;
    const newDate = calDate;
    const newMonth = newDate.getMonth();
    const currentMonth = currentDate.getMonth();
    const newYear = newDate.getFullYear();
    const currentYear = currentDate.getFullYear();

    // if change in month or year then get booking list
    if (currentMonth != newMonth || currentYear != newYear) {
      handleBookingList(outletId, newDate);
    } else if (isLimitExceed && (currentMonth === newMonth)) {
      const tempDate = moment(newDate).format('YYYY-MM-DD');
      handleBookingDayWise(outletId, tempDate);
    }

    // if change in date then get blocked slot list
    if (view !== 'dayGridMonth' && !moment(currentDate).isSame(moment(newDate), 'day')) {
      getBlockedSlotList(outletId, true, newDate);
    }
  }

  const handleCloseStepper = () => {
    resetFormValues();
    resetRedux();
  }

  const resetFormValues = () => {
    formRef.current?.resetForm();
    dispatch(resetForm());
    dispatch(setResetCalendar(true));
  };

  const resetRedux = () => {
    dispatch(setPromoDetails({
      isPromoApplied: false,
      promoCode: "",
      discountApplied: 0,
      isCurrentlyApplied: false
    }));
    dispatch(setCustomerDetails({}));
    dispatch(setIsSplit(false));
    dispatch(setIsEdit(false));
    dispatch(setSplitPayDetails({ splitPayments: [splitPaymentJson] }));
    dispatch(setCurrentPerson({}));
    dispatch(setPayableAmount(0));
    dispatch(setCurrentSplit(false));
    dispatch(setCurrentSplitIndex(-1));
    dispatch(setCurrentTip(false));
    dispatch(setCurrentSplitTip(false));
    dispatch(setSplitTipAmount(null));
    dispatch(setTipAmount(null));
    dispatch(setTipBeforeGC(false));
    dispatch(setCurrentSplitPaid(false));
    dispatch(setTipSource(''));
    dispatch(setIsTipAddedBefore(false));
    dispatch(setPlanQuestions([]));
    dispatch(setAdminHost(false));
  };

  const handleAddClick = (): void => {
    // if (customerDetailValidation(calendarFormValues)) {
    dispatch(updateState('resourceDetail', {}))
    dispatch(selectRange(null, null));
    dispatch(updateState('edit', false))
    setOpenSidebar(true);
    // } else {
    //   setOpenDialog(true);
    //   setDialogMsg(t('noCustomerText'));
    // }
  };

  const handleCloseWaitlistView = () => {
    setOpenWaitlistView(false);
  };

  const handleStartTime = (startTime) => {
    const calendarScrollTime = moment(startTime).format('hh:mm A');
    let calendarApi = calendarRef && calendarRef.current && calendarRef.current.getApi();
    if (calendarApi) {
      calendarApi.scrollToTime(calendarScrollTime);
    }
  };

  const handleRangeSelect = (arg: any): void => {
    const calendarEl = calendarRef.current;
    const detail = arg.resource._resource;
    const startMins = Utils.getTimeInMinutes(moment(arg.start).hour(), moment(arg.start).minute());
    let endMins = Utils.getTimeInMinutes(moment(arg.end).hour(), moment(arg.end).minute());
    let blocked = -1;
    if (endMins === 0) {
      endMins = 1439;
    }

    if (calendarBlocks && calendarBlocks.length > 0) {
      const date1 = moment(date).format("YYYYMMDD");
      const blockList = calendarBlocks.filter((block) => moment(block.date).isSame(date1));
      if (blockList && blockList.length) {
        blocked = blockList.findIndex((slot) => slot.resourceId.toLowerCase() === detail.id.toLowerCase() && ((startMins >= slot.startMin && startMins < slot.endMin) || (endMins > slot.startMin && endMins <= slot.endMin)));
      }
    }
    if (blocked !== -1) {
      if (calendarEl) {
        const calendarApi = calendarEl.getApi();
        calendarApi.unselect();
        enqueueSnackbar("This slot is blocked!", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error'
        });
      }
    } else {
      dispatch(updateState('resourceDetail', detail))
      const timeDiff = endMins - startMins;
      if (timeDiff <= 30) {
        if (calendarEl) {
          const calendarApi = calendarEl.getApi();
          calendarApi.unselect();
          dispatch(selectRange(arg.start, arg.end));
          setOpenSidebar(true);
        }
      } else {
        const blockStart = moment(arg.start).format('hh:mm A');
        const blockEnd = moment(arg.end).format('hh:mm A');
        handleSlotSelect(arg, detail);
        setBlockTimes({ start: blockStart, end: blockEnd })
        setOpenConfirmDialog(true);

      }
    }
  };

  const handleEventSelect = (event) => {
    setIsSidebarLoading(true); // Start loading
    setOpenSidebar(true); // Show sidebar immediately

    if (openSidebar) {
      dispatch(setIsPaymentRefresh(false));
      dispatch(setBookingDetail(undefined));
    }
    setOpenWaitlistView(false);

    const detail = event.extendedProps;
    if (detail && !detail.serviceConfigId) {
      dispatch(updateState('openAddon', true))
    }
    dispatch(updateState('edit', true));

    // Get reservation details and handle loading state
    getReservationDetails(detail)
      .finally(() => {
        setIsSidebarLoading(false);
      });
  };

  const handleOutletChange = async (e: string, bizId?: string) => {
    try {
      // Clear the booking cache when changing outlets
      clearBookingCache();
      setBookingList(undefined);

      // Reset resource pagination
      setResourcePagination({});
      setPaginatedResources([]);
      setHasMoreResources({});

      // Rest of the existing code...
      const selectedBizId = bizId || outlets?.[0]?.businessId;
      if (!selectedBizId) return;

      // UI + State Reset
      setOpenSidebar(false);
      setBookingFoundMsg('');
      setOutletId(e);
      setBusinessId(selectedBizId);
      resetFormValues();
      resetRedux();
      dispatch(setIsPaymentRefresh(false));
      dispatch(updateState('isLimitExceed', false));

      // Handle view early
      handleViewChange(
        e === '0' ? 'timeGridWeek' : 'resourceTimelineDay',
        calendarRef
      );

      // Run the first three API calls in parallel
      await getVenueDetailList(e);
      setIsLoading(false);

      // Finally fetch booking list
      handleBookingList(e, undefined, undefined, selectedBizId);

      // call other APIs in background
      await Promise.all([
        getServiceList(e),
        getBlockedSlotList(e, true),
      ]);

    } catch (err) {
      console.error('Error in handleOutletChange:', err);
      enqueueSnackbar('Failed to switch outlet. Please try again.', {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getOutletDetail = useCallback(async (outId, bizId?: string) => {
    setIsLoading(true);
    let response;
    try {
      if (user.role === 'MGR') {
        response = await Asf.user.getOutletDetail(bizId, outId);
      } else {
        response = await Asf.user.getOutletDetail(user.id, outId);
      }
      if (isMountedRef.current) {
        dispatch(updateState('selOutlet', response.outlet))
        sessionStorage.setItem('region', response.outlet.region);
        return response;
      }
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
    setIsLoading(false);
  }, [isMountedRef]);

  const updateBookingList = (bList, timezone?: string) => {
    setIsLoading(false);
    const tz = timezone || outletTZ;
    let newList = JSON.parse(JSON.stringify(bList));
    bList.forEach((booking, i) => {
      if (booking.planType === 'PER_GAME' && booking.resourceList && booking.resourceList.length > 1) {
        booking.resourceList.forEach((resource, j) => {
          if (j === 0) {
            newList[i].resourceIds = [resource.resource];
            newList[i].end = resource.end;
            newList[i].resourceList = [resource];
          } else {
            newList.push({ ...booking, resourceIds: [resource.resource], end: resource.end, resourceList: [resource] })
          }
        })
      }
    })

    // remove cancelled bookings for month view
    let finalList = [];
    newList.forEach((booking, i) => {
      if (booking.status !== 'cancelled' && booking.status !== 'pending') {

        // Convert the timestamp to a properly formatted local ISO string in the outlet region
        if (booking.start && booking.end && tz) {
          const formattedStart = DateTime.fromMillis(booking.start, { zone: tz }).toFormat("yyyy-MM-dd'T'HH:mm:ss");
          const formattedEnd = DateTime.fromMillis(booking.end, { zone: tz }).toFormat("yyyy-MM-dd'T'HH:mm:ss");
          booking.start = formattedStart;
          booking.end = formattedEnd;
        }

        // Build multi-line title: customer name, plan name, total guests (numeric)
        const customerName = booking.title ? String(booking.title).trim() : '';
        const planName = booking.planName ? String(booking.planName).trim() : '';
        const totalGuests = booking.totalGuests ? String(booking.totalGuests) : 0;
        const startTime = booking.start ? moment(booking.start).format('hh:mm A') : '';
        const endTime = booking.end ? moment(booking.end).format('hh:mm A') : '';
        // let totalGuests = getGuestCount(booking);
        // let totalGuests = 0;
        booking.title = [customerName, planName, totalGuests, startTime, endTime].filter(Boolean).join('\n');

        finalList.push(booking);
      }
    })
    setBookingList(finalList);
  };

  const handleBookingDayWise = async (outletId: string, bookingDate: string): Promise<void> => {
    setRefreshCalendar(true);
    setIsLoadingSeletcedDayBookings(true);
    try {
      let response;
      const req = {
        date: bookingDate,
        state: '',
        sort: '',
        source: 'calendar'
      }
      response = await Asf.user.getBookings(outletId, req);
      if (response && response.status && response.status === 200 || response.status === 201) {
        dispatch(updateState('waitlist', undefined));
        dispatch(updateState('isLimitExceed', true));
        updateBookingList(response.bookings);
      } else {
        setBookingList(undefined);
      }
    } catch (error) {
      console.log('Error', error);
    }
    setRefreshCalendar(false);
    setIsLoadingSeletcedDayBookings(false);
  };

  // Fetches bookings for previous, current, and next months with pagination and improved caching
  const fetchBookingsForMonths = async (outletId, baseDate, currentMonthBookings, tz, limit = 500) => {
    try {
      // Create date objects for previous, current, and next months
      const currentDate = moment(baseDate).startOf('day').toDate();
      const prevDate = moment(currentDate).subtract(1, 'month').toDate();
      const nextDate = moment(currentDate).add(1, 'month').toDate();

      // Fetch all bookings for each month (with pagination)
      const [prevMonthBookings, nextMonthBookings] = await Promise.all([
        fetchPaginatedBookings(outletId, prevDate, limit),
        fetchPaginatedBookings(outletId, nextDate, limit)
      ]);

      // Combine all bookings
      const combinedBookings = [
        ...prevMonthBookings,
        ...nextMonthBookings,
        ...currentMonthBookings
      ];

      updateBookingList(combinedBookings, tz);
    } catch (error) {
      console.error("Error fetching bookings for multiple months:", error);
      return {
        status: error.status || 500,
        message: error.message || "Failed to fetch bookings"
      };
    }
  };

  // Fetches all bookings for a specific date (on view reservation button click) using pagination with improved error handling
  const fetchBookingsCurrentDate = async (outletId, date, yearMonth, limit = 500) => {
    let allBookings = [];
    let lastEvaluatedKey = null;
    let hasMoreData = true;

    try {
      // Continue fetching until all pages are retrieved
      while (hasMoreData) {
        try {
          // Prepare request params
          const params = {
            isCalendar: false,
            yearMonth: yearMonth,
            limit: limit,
            date: date,
            region: outletTimeZone ? outletTimeZone : outletTZ,
            ...(lastEvaluatedKey && { lastEvaluatedKey })
          };

          // Make API call
          const response = await Asf.user.paginatedBookingList(params, outletId);

          // Add bookings to our collection
          if (response?.data?.bookings && response.data.bookings.length > 0) {
            allBookings = [...allBookings, ...response.data.bookings];
          }

          // Check if there are more pages
          if (response?.data?.lastEvaluatedKey) {
            lastEvaluatedKey = response.data.lastEvaluatedKey;
          } else {
            // No more data to fetch
            hasMoreData = false;
          }
        } catch (error) {
          console.error(`Error fetching bookings for ${yearMonth}:`, error);
          hasMoreData = false; // Stop on error
        }
      }

      return {
        status: 200,
        bookings: allBookings
      };;
    } catch (error) {
      console.error(`Error in fetchAllBookingsForMonth for ${yearMonth}:`, error);
      return {
        status: error.status || 500,
        message: error.message || "Failed to fetch bookings",
        bookings: []
      };
    }
  };

  // Fetches bookings for current month with pagination and improved caching
  const fetchBookingsForCurrentMonth = async (outletId, baseDate, limit = 500) => {
    setIsLoading(false);
    setIsFetchingBookings(true);
    try {
      // fetch current month bookings
      const currentDate = moment(baseDate).startOf('day').toDate();
      const currentMonthBookings = await fetchPaginatedBookings(outletId, currentDate, limit);

      // Return current month bookings first
      const initialResult = {
        status: 200,
        bookings: [...currentMonthBookings] // Create a copy of the array
      };

      return initialResult;
    } catch (error) {
      // setIsLoading(false);
      console.error("Error fetching bookings for multiple months:", error);
      return {
        status: error.status || 500,
        message: error.message || "Failed to fetch bookings"
      };
    } finally {
      setIsFetchingBookings(false);
    }
  };

  // Fetches all bookings for a specific month using paginated booking list v2 API
  const fetchPaginatedBookings = async (outletId, date, limit = 500) => {
    // Ensure consistent date formatting using moment
    const yearMonth = moment(date).format('YYYYMM');
    let allBookings = [];
    let lastEvaluatedKey = null;
    let hasMoreData = true;

    try {
      // Continue fetching until all pages are retrieved
      while (hasMoreData) {
        try {
          // Prepare request params
          const params = {
            isCalendar: true,
            yearMonth: yearMonth,
            limit: limit,
            region: outletTimeZone ? outletTimeZone : outletTZ,
            ...(lastEvaluatedKey && { lastEvaluatedKey })
          };

          // Make API call
          const response = await Asf.user.paginatedBookingList(params, outletId);

          // Add bookings to our collection
          if (response?.data?.bookings && response.data.bookings.length > 0) {
            allBookings = [...allBookings, ...response.data.bookings];
          }

          // Check if there are more pages
          if (response?.data?.lastEvaluatedKey) {
            lastEvaluatedKey = response.data.lastEvaluatedKey;
          } else {
            // No more data to fetch
            hasMoreData = false;
          }
        } catch (error) {
          console.error(`Error fetching bookings for ${yearMonth}:`, error);
          hasMoreData = false; // Stop on error
        }
      }

      return allBookings;
    } catch (error) {
      console.error(`Error in fetchAllBookingsForMonth for ${yearMonth}:`, error);
      return [];
    }
  };

  const handleBookingList = async (outletId, calendarDate?: Date, filter?: string, businessId?: string): Promise<void> => {
    setRefreshCalendar(true);
    let tempDate;
    try {
      let response;
      let outletResponse;
      let tz;
      let collapseRow;
      // fetch outlet details for timezone & collapse row
      if (!outletTZ) {
        outletResponse = await getOutDetails(outletId, businessId);
        tz = outletResponse.timezone;
        collapseRow = outletResponse.collapseRowFlag;
      } else {
        tz = outletTZ ? outletTZ : outletTimeZone;
        collapseRow = isRowsCollapsed;
      }
      tempDate = calendarDate ? moment(calendarDate).format('YYYY-MM-DD') : moment(date).format('YYYY-MM-DD');
      const yearMonth = moment(tempDate).format('YYYYMM');
      if (filter && filter === bookingStatusList.wait) {
        // response = await Asf.user.getBookings(outletId, req);
        response = await fetchBookingsCurrentDate(outletId, tempDate, yearMonth);
      } else {
        // response = await Asf.user.getBookingList(outletId, tempDate, filter ? filter : '');
        response = await fetchBookingsForCurrentMonth(outletId, tempDate);
      }
      if (filter && filter === bookingStatusList.wait) {
        const pendingBookings = response.bookings && response.bookings.length > 0 ? response.bookings.filter((booking) => booking.status === 'pending') : [];
        const bookingswithoutpending = response.bookings && response.bookings.length > 0 ? response.bookings.filter((booking) => booking.status !== 'pending') : [];
        dispatch(updateState('pendingBookings', pendingBookings));
        dispatch(updateState('waitlist', bookingswithoutpending))
        setOpenWaitlistView(true);
        setOpenSidebar(false);
        resetFormValues();
        dispatch(setIsPaymentRefresh(false));
        setIsSpinner(false);
      } else if (response && response.status && response.status === 200 || response.status === 201) {
        dispatch(updateState('waitlist', undefined));
        dispatch(updateState('isLimitExceed', false));
        setIsFetchingBookings(false);
        toggleExpand(collapseRow);
        updateBookingList(response.bookings, tz);
        // fetch bookings for previous and next months to show in calendar
        fetchBookingsForMonths(outletId, tempDate, response.bookings ? response.bookings : [], tz);
      } else if (response && response.status && response.status === 502) {
        // fetch bookings for selected day
        handleBookingDayWise(outletId, tempDate);
      } else {
        setBookingList(undefined);
      }
    } catch (error) {
      console.log('Error', error);
      if (filter && filter === bookingStatusList.wait) {
        // setWaitlist(error.bookings);
        dispatch(updateState('waitlist', error.bookings))
        setOpenWaitlistView(true);
        setOpenSidebar(false);
        resetFormValues();
        dispatch(setIsPaymentRefresh(false));
        setIsSpinner(false);
      } else {
        // fetch bookings for selected day
        // handleBookingDayWise(outletId, tempDate);
      }
    }
    setRefreshCalendar(false);
  };

  const getVenueDetailList = async (outletId): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getVenueDetailList(outletId);
      dispatch(updateState('venueList', response.venueList));
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const getOutlets = async (): Promise<void> => {
    setIsLoading(true);
    let response;
    try {
      if (user.role === 'MGR') {
        response = await Asf.user.getManagerOutletList(user.id);
      } else {
        response = await Asf.user.getBusinessOutlets(user.id, true);
      }
      setOutlets(response.outlets);
      if (response.outlets.length === 1) {
        const outId = response.outlets[0].id;
        const bizId = response.outlets[0].businessId;
        setBusinessId(bizId);
        handleOutletChange(outId, bizId);
      }
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const getServiceList = useCallback(async (outletId) => {
    // setIsLoading(true);
    try {
      // if (managerId) {
      //   const response = await Asf.user.getManagerOutletList(managerId);
      //   console.log('ServiceList', response.services);
      // } else {
      //   const response = await Asf.user.getOutletServiceList(outletId);
      //   console.log('ServiceList', response.services);
      // }
      const response = await Asf.user.getOutletServiceList(outletId);
      if (isMountedRef.current) {
        const index = response.services.findIndex((ind) => ind.serviceId === 'BOWLING');
        dispatch(updateState('serviceDetail', response.services[index]))
      }
    } catch (error) {
      console.log('Error', error);
    }
    // setIsLoading(false);
  }, [isMountedRef]);

  const getReservationDetails = async (bookings, fromWaitlist?: boolean) => {
    let response;
    // setIsSpinner(true);
    setIsSidebarLoading(true);
    let details;
    try {
      if (fromWaitlist) {
        setOpenWaitlistView(false);
        setOpenSidebar(true);
        // for only addon update
        if (details && !details.serviceConfigId) {
          dispatch(updateState('openAddon', true));
        }
      }
      let req;
      if (bookings.waitId && !bookings.bookingId && !bookings.itemId) {
        req = { date: bookings.start, waitId: bookings.waitId, outletId: bookings.outletId };
        response = await Asf.user.getWaitDetails(req);
        details = response.wait;
      } else if (!bookings.userId) {
        req = { businessId: bookings.businessId, bookingId: bookings.bookingId, itemId: bookings.itemId, email: bookings.customerDetails.email, phone: bookings.customerDetails.phone };
        response = await Asf.user.getGuestBookingDetail(req);
        details = response.bookingDetails;
      } else {
        response = await Asf.user.getBookingDetail(bookings.userId, bookings.bookingId, bookings.itemId);
        details = Array.isArray(response.booking) ? response.booking[0] : response.booking;
      }
      dispatch(updateState('edit', true));
      if (typeof details.serviceDescription === "string") {
        details.serviceDescription = [details.serviceDescription];
      }
      if (!!details.splitPayment) {
        fetchSplitPaymentDetails(details);
      }
      setBookingDetail(details);
      dispatch(setCustomerDetails(details.customerDetails));
      dispatch(setBookingDetail(details));
      if (response.answers) {
        dispatch(setPlanQuestions(response.answers));
        const hasAdminHost = checkForAdminHost(response.answers);
        dispatch(setAdminHost(hasAdminHost));
      } else {
        dispatch(setPlanQuestions([]));
        dispatch(setAdminHost(false));
      }

      setEventDetail(details);
      handleStartTime(details.start);
      setCalendarRegion(getTimezoneValue(outletTZ ? outletTZ : details.region));
      // handle date according to new region
      const formattedStart = DateTime.fromMillis(details.date, { zone: outletTZ ? outletTZ : details.region }).toFormat("yyyy-MM-dd'T'HH:mm:ss");
      handleDateChange(formattedStart);
    } catch (error) {
      console.log('Error', error);
    }
    setIsSidebarLoading(false);
  };

  /**
* Fetches and updates split payment details for a booking.
*/
  const fetchSplitPaymentDetails = async (details: any) => {
    try {
      // Fetch split payment details using the provided parameters
      const customerList = await Asf.user.getSplitCustomerList({ bookingId: details.bookingId, itemId: details.itemId, outletId: details.outletId });

      // Update Redux with the fetched split payment details
      dispatch(setIsSplit(true));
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

      // set currentsplit to true, if split not yet paid
      if (!updatedSplitDetail.isTotalAmountPaid) {
        dispatch(setCurrentSplit(true));
      } else {
        dispatch(setCurrentPerson({})); //fix 1896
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


  const handleCheckIn = async (book?: any) => {
    setIsFormSubmitted('checkIn');
    try {
      let currentBooking = book ? book : eventDetail;
      let response;
      const req = {
        outletId: outletId,
        bookingId: currentBooking.bookingId,
        itemId: currentBooking.itemId,
        serviceItemType: currentBooking.serviceItemType,
        date: currentBooking.date,
        bknTimestamp: currentBooking.bknTimestamp ? currentBooking.bknTimestamp : currentBooking.start,
        start: currentBooking.start,
        region: currentBooking.region,
        yearMonth: currentBooking?.yearMonth,
        customerDetails: currentBooking.customerDetails
      }
      response = await Asf.user.checkIn(req);
      dispatch(updateState('status', 'Checked in'));
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      handleBookingList(outletId);
      setOpenSidebar(false);
      dispatch(setIsPaymentRefresh(false));
      resetFormValues();
    } catch (error) {
      console.log('Errors', error);
    }
    setIsFormSubmitted('');
  };

  const handleSendBookingPage = async () => {
    try {
      setIsFormSubmitted('sendBooking');
      let response;
      let req;
      // const formValues = formRef.current?.values;
      const formValues = calendarFormValues;
      const outletInfo = outlets && outlets.find((out) => out.id === outletId);
      const pluginUrl = (`${process.env.REACT_APP_PWA_URL}/category/bowling/bowlingDetails?outletId=${outletInfo.id}&businessId=${user.id}&country=${outletInfo.address.country}&state=${outletInfo.address.state}&city=${outletInfo.address.city}`);
      if (formValues.bookingPhone === '' && formValues.bookingEmail === '') {
        setOpenDialog(true);
        setDialogMsg('Please enter customer phone number/email to proceed.');
      } else {
        req = { url: pluginUrl, phone: formValues.bookingPhone, prefix: formValues.prefix, email: formValues.bookingEmail };
        response = await Asf.user.sendBookingPage(req);
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
      }
    } catch (error) {
      console.log('Errors', error);
    }
    setIsFormSubmitted('');
    resetFormValues();
  };

  const handleViewWaitlist = () => {
    setIsSpinner(true);
    dispatch(updateState('edit', false))
    handleBookingList(outletId, date, bookingStatusList.wait);
    setSearchFilter(false);
    resetFormValues();
  };

  const handleFreeResource = async () => {
    try {
      setIsSpinner(true);
      let response = await Asf.user.unlockFreeResources({ outletId: outletId, date: moment(date).format('YYYYMMDD') });
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: response.status === 200 ? 'success' : 'error'
      });
      setIsSpinner(false);
    } catch (error) {
      console.log('error', error);
      setIsSpinner(false);
    }
  }

  const handleSearchFilter = (filter) => {
    setIsLoading(true);
    dispatch(updateState('edit', false))
    setOpenSidebar(false);
    dispatch(setIsPaymentRefresh(false));
    handleBookingList(outletId);
    setSearchFilter(false);
    resetFormValues();
  };

  const updateBookingDetails = (booking: any) => {
    dispatch(setBookingDetail(booking));
  }

  var phoneRegex = /^\(?(\d{3})\)?[- ]?(\d{3})[- ]?(\d{4})$/;

  let venueResources = INITIAL_RESOURCES;
  if (venueList && venueList.venueResource) {
    venueResources = venueList.venueResource.map((v, i) => {
      if (v.index === undefined) {
        const splitVenue = v.id.split("-");
        v.venueType = splitVenue[0];
        v.index = parseInt(splitVenue[1]);
      }
      return v;
    })
  }

  const handleSearchBookings = async () => {
    setIsFormSubmitted('search');
    try {
      let response;
      let req;
      // const formValues = formRef.current?.values;
      const formValues = calendarFormValues;
      if (formValues.bookingPhone === '' && formValues.bookingEmail === '' && formValues.bookingId === '') {
        setOpenDialog(true);
        setDialogMsg('Please enter atleast phone number/ email/ Booking Id to search the bookings.')
      } else {
        const utc = moment(date, "YYYY-MM-DDTHH:mm").utc();
        const bookingDate = moment(utc).valueOf();
        if (formValues.bookingPhone !== '') {
          req = { outletId: outletId, phone: formValues.bookingPhone, email: formValues.bookingEmail, bookingId: formValues.bookingId, businessId: user.id };
        } else if (formValues.bookingEmail !== '') {
          req = { outletId: outletId, email: formValues.bookingEmail, bookingId: formValues.bookingId, businessId: user.id };
        } else if (formValues.bookingId !== '') {
          req = { outletId: outletId, date: bookingDate, bookingId: formValues.bookingId, businessId: user.id };
        }
        response = await Asf.user.searchBookings(req);
        updateBookingList(response.bookings);
        setBookingFoundMsg('');
        if (response.bookings.length === 1) {
          dispatch(updateState('edit', true))
          setOpenSidebar(true);
          setBookingDetail(response.bookings[0])
        }
        setSearchFilter(true);
      }
    } catch (error) {
      console.log('Errors', error);
      setBookingFoundMsg('No Bookings Found!');
    }
    setIsFormSubmitted('');
  }

  const handleConfirm = () => {
    handleAddBlockedSlots();
    setOpenConfirmDialog(false);
  };

  const handleSlotSelect = (arg, detail) => {
    const currentDate = moment(arg.start).format('YYYYMMDD');
    const startMins = Utils.getTimeInMinutes(moment(arg.start).hour(), moment(arg.start).minute());
    const endMins = Utils.getTimeInMinutes(moment(arg.end).hour(), moment(arg.end).minute());
    const request = {
      outletId: outletId,
      start: arg.start,
      end: arg.end,
      resourceId: detail.id,
      title: description,
      blockFlag: true,
      date: currentDate,
      startMin: startMins,
      endMin: endMins,
      serviceCategory: detail.title
    };
    setSlotDetails(request);
  };

  const handleCancel = () => {
    setOpenDialog(false);
  };

  const handleAddBlockedSlots = async () => {
    try {
      let req = slotDetails;
      req.title = description;
      const response = await Asf.user.addBlockedSlots(req);
      getBlockedSlotList(outletId, true);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (error) {
      console.log('error =', error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
  };

  const getBlockedSlotList = async (outId, isCalendar: boolean, newDate?: Date) => {
    setIsBlocksLoading(true);
    try {
      const currentDate = newDate ? moment(newDate).format('YYYYMMDD') : moment(date).format('YYYYMMDD');
      const response = await Asf.user.getBlockedSlots({ date: currentDate, isCalendar: isCalendar }, outId);
      if (isCalendar) {
        setCalendarBlocks(response.blockList);
      } else {
        dispatch(updateState('blockedSlotList', response.blockList))
      }
    } catch (error) {
      console.log('error = ', error);
      if (isCalendar) {
        setCalendarBlocks([]);
      } else {
        dispatch(updateState('blockedSlotList', []))
      }
    }
    setIsBlocksLoading(false);
  };

  const handleUnblockSlots = async (slot, index) => {
    setDeleteLoader(index);
    try {
      const tempDate = moment(date).format('YYYYMMDD');
      const req = { outletId: outletId, resourceId: slot.resourceId, date: tempDate, serviceCategory: slot.serviceCategory, id: slot.id };
      const response = await Asf.user.deleteBlockedSlot(req);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      getBlockedSlotList(outletId, true);
    } catch (error) {
      console.log(error);
    }
    setDeleteLoader(-1);
  };

  const getPlanTimeSlots = async (plan, newDate?: Date) => {
    setIsLoading(true);
    try {
      const req = { outletId: plan.outletId, businessId: plan.businessId, serviceId: plan.serviceId, serviceConfigId: plan.serviceConfigId, serviceItemType: plan.serviceItemType, serviceItemId: plan.serviceItemId, itemEntityType: 'SERVICE_ITEMS', date: newDate ? newDate : date };
      const res = await Asf.user.getPlanTimeSlots(req);
      dispatch(updateState('timeSlots', res.timeSlots))
    } catch (error) {
      console.log('Error', error);
      dispatch(updateState('timeSlots', undefined))
    }
    setIsLoading(false);
  };

  // Update the sidebar render logic
  const renderSidebar = () => {
    if (!openSidebar) return null;

    if (isSidebarLoading) {
      return <SidebarSkeleton />;
    }

    return (
      <Grid item md={4} sm={12} xs={12}>
        <CalendarSideBar
          sideBarLoading={isSidebarLoading}
          handleCheckIn={handleCheckIn}
          isQRCheckin={isQRCheckin}
          updateBookingDetails={(booking) => updateBookingDetails(booking)}
          onClose={handleCloseStepper}
          handleDateChange={(newDate) => handleDateChange(newDate)}
          calendarEvent={selectedEvent}
          setOpenSidebar={setOpenSidebar}
          range={selectedRange}
          bookingDetail={bookingDetail}
          handleBookingList={handleBookingList}
          outletId={outletId}
          onstartTimeChange={(startTime) => handleStartTime(startTime)}
          businessId={businessId}
          isPast={isPastTime}
          getPlanTimeSlots={getPlanTimeSlots}
        />
      </Grid>
    );
  };

  // Add this function to clear the cache when needed
  const clearBookingCache = () => {
    setFetchedMonths([]);
  };

  // Update the paginateResourcesByTitle function to add dummy "Load More" resources
  const paginateResourcesByTitle = useCallback((allResources: any[], pagination: { [key: string]: number }) => {
    if (!allResources || allResources.length === 0) {
      setHasMoreResources({});
      return [];
    }

    // Group resources by title
    const groupedResources = allResources.reduce((acc, resource) => {
      const title = resource.title || 'Unknown';
      if (!acc[title]) {
        acc[title] = [];
      }
      acc[title].push(resource);
      return acc;
    }, {} as { [key: string]: any[] });

    // Apply pagination to each group and add dummy "Load More" resources
    const paginatedResources: any[] = [];
    const updatedHasMore: { [key: string]: boolean } = {};

    Object.keys(groupedResources).forEach(title => {
      const currentPage = pagination[title] || 1;
      const startIndex = 0;
      const endIndex = currentPage * 50;

      const titleResources = groupedResources[title].slice(startIndex, endIndex);
      paginatedResources.push(...titleResources);

      // Check if there are more resources for this title
      const hasMoreForTitle = groupedResources[title].length > endIndex;
      updatedHasMore[title] = hasMoreForTitle;

      // Add dummy "Load More" resource if there are more resources available
      if (hasMoreForTitle) {
        // Get the last index of the current title resources to set the next sequential index
        const lastResource = titleResources[titleResources.length - 1];
        const nextIndex = lastResource ? lastResource.index + 1 : titleResources.length + 1;

        const loadMoreResource = {
          id: `load-more-${title}`,
          title: title, // Same title so it groups with the service category
          venue: "Load More",
          booking: "Load More",
          venueType: "z_LoadMore",
          index: nextIndex, // Sequential index instead of 999
          description: "Load More",
          isLoadMore: true,
          serviceCategory: title
        };
        paginatedResources.push(loadMoreResource);
      }
    });

    // Set hasMoreResources immediately
    setTimeout(() => setHasMoreResources(updatedHasMore), 0);

    return paginatedResources;
  }, []);

  // Add function to handle load more button click
  const handleLoadMoreClick = useCallback((serviceCategory: string) => {

    setIsLoadingMoreResources(true);

    setTimeout(() => {
      setResourcePagination(prev => {
        const updated = { ...prev };
        updated[serviceCategory] = (updated[serviceCategory] || 1) + 1;
        return updated;
      });

      setIsLoadingMoreResources(false);
    }, 300);
  }, []);

  // Update paginatedResources when venueList or pagination changes
  useEffect(() => {
    if (venueList?.venueResource) {
      const paginated = paginateResourcesByTitle(venueList.venueResource, resourcePagination);
      setPaginatedResources(paginated);
    }
  }, [venueList, resourcePagination, paginateResourcesByTitle]);

  // Initialize pagination when venueList changes
  useEffect(() => {
    if (venueList?.venueResource) {
      // Group resources by title to initialize pagination
      const groupedResources = venueList.venueResource.reduce((acc, resource) => {
        const title = resource.title || 'Unknown';
        if (!acc[title]) {
          acc[title] = [];
        }
        acc[title].push(resource);
        return acc;
      }, {} as { [key: string]: any[] });

      // Initialize pagination for each title
      const initialPagination: { [key: string]: number } = {};
      Object.keys(groupedResources).forEach(title => {
        initialPagination[title] = 1;
      });

      setResourcePagination(initialPagination);
    }
  }, [venueList?.venueResource]);

  // Function to load more resources for a specific title or all titles
  const loadMoreResources = useCallback((specificTitle?: string) => {
    if (isLoadingMoreResources || !specificTitle) return;

    setIsLoadingMoreResources(true);

    setTimeout(() => {
      setResourcePagination(prev => {
        const updated = { ...prev };

        if (specificTitle && hasMoreResources[specificTitle]) {
          updated[specificTitle] = (updated[specificTitle] || 1) + 1;
        }

        return updated;
      });

      setIsLoadingMoreResources(false);
    }, 300);
  }, [isLoadingMoreResources, hasMoreResources]);

  // Add custom resource render function for FullCalendar
  const resourceLabelContent = useCallback((arg: any) => {
    const resource = arg.resource;

    // If this is a "Load More" dummy resource, render a button
    if (resource.extendedProps?.isLoadMore) {
      return {
        html: `
          <div style="padding: 8px; text-align: center;">
            <button 
              class="load-more-btn" 
              data-category="${resource.extendedProps.serviceCategory}"
              style="
                background-color: #1976d2; 
                color: white; 
                border: none; 
                padding: 6px 12px; 
                border-radius: 4px; 
                cursor: pointer;
                font-size: 12px;
              "
            >
              Load More
            </button>
          </div>
        `
      };
    }

    // Default resource label - return just the text, not an object
    return resource.extendedProps?.index || resource.index || '';
  }, []);

  // Add event listener for load more button clicks
  useEffect(() => {
    const handleLoadMoreButtonClick = (event: Event) => {
      const target = event.target as HTMLElement;
      if (target.classList.contains('load-more-btn')) {
        const category = target.getAttribute('data-category');
        if (category) {
          handleLoadMoreClick(category);
        }
      }
    };

    document.addEventListener('click', handleLoadMoreButtonClick);

    return () => {
      document.removeEventListener('click', handleLoadMoreButtonClick);
    };
  }, [handleLoadMoreClick]);

  // Tooltip helpers
  const ensureTooltipEl = (): HTMLDivElement => {
    if (!tooltipRef.current) {
      const tip = document.createElement('div');
      tip.className = 'bz-fc-tooltip';
      tip.style.display = 'none';
      tip.setAttribute('role', 'tooltip');
      document.body.appendChild(tip);
      tooltipRef.current = tip;
    }
    return tooltipRef.current;
  };

  const hideTooltip = () => {
    if (tooltipRef.current) {
      tooltipRef.current.style.display = 'none';
    }
  };

  const showTooltip = (contentHtml: string, x: number, y: number) => {
    const tip = ensureTooltipEl();
    tip.innerHTML = contentHtml;
    tip.style.display = 'block';

    // Position with basic viewport clamping
    const offset = 12;
    const maxWidth = tip.offsetWidth || 240;
    const maxHeight = tip.offsetHeight || 80;
    let left = x + offset;
    let top = y + offset;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (left + maxWidth + 8 > vw) {
      left = Math.max(8, x - maxWidth - offset);
    }
    if (top + maxHeight + 8 > vh) {
      top = Math.max(8, y - maxHeight - offset);
    }

    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  };

  useEffect(() => {
    return () => {
      if (tooltipRef.current) {
        tooltipRef.current.remove();
        tooltipRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <Helmet>
        <title>Calendar</title>
      </Helmet>
      <Spinner show={isSpinner} />

      <ConfirmDialogNew
        cancelText="No, Don't Block the slots"
        okText="Yes, Block the slots"
        open={openConfirmDialog}
        title="Blocked Slots"
        handleClose={() => setOpenConfirmDialog(false)}
        handleOk={handleConfirm}
      >
        <Grid md={12}>Are you sure you want to block the slots from <b>{blockTimes && blockTimes.start} to {blockTimes && blockTimes.end}</b>?</Grid>
        <Grid md={12} sx={{ m: 2, ml: 0 }}>
          <TextField
            fullWidth
            variant='outlined'
            label='Description'
            placeholder='Type Description...'
            name='description'
            value={description}
            onChange={(e) => setDescription(e.currentTarget.value)}
          />
        </Grid>
        <Grid md={12}>Note: If you want to remove blocked slots you can do it by clicking on the view blocked slots.</Grid>
      </ConfirmDialogNew>
      <DeleteDialog
        cancelText="OK"
        // color="error"
        // okText="OK"
        open={openDialog}
        title="Booking can not be created"
        handleClose={handleCancel}
        // handleOk={handleConfirm}
        icon
      >
        <Grid>{dialogMsg ? dialogMsg : t('noCustomerText')}</Grid>
      </DeleteDialog>
      <Formik
        enableReinitialize
        initialValues={cusDetails}
        innerRef={formRef}
        validationSchema={
          Yup
            .object()
            .shape({
              name: Yup.string()
                .trim('Name cannot include leading and trailing spaces')
                .strict(true)
                .min(2, 'Must be 2 characters or more')
                .required('Name is required'),
              paymentPhone: Yup.string()
                .matches(phoneRegex, 'Please enter valid mobile number')
                .required('Phone Number is required'),
              bookingEmail: Yup.string().email('Invalid email').when(['bookingPhone'], {
                is: (bookingPhone) => !bookingPhone,
                then: Yup.string().required('Email is required')
              }),
              bookingPhone: Yup.string().matches(phoneRegex, 'Please enter valid mobile number').when(['bookingEmail'], {
                is: (bookingEmail) => !bookingEmail,
                then: Yup.string().required('Phone Number is required')
              }),
            }, [['bookingPhone', 'bookingEmail'], ['bookingEmail', 'bookingPhone']])
        }
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          try {
            // NOTE: Make API request
            // if (!openWaitlistView) {
            //   handleAddClick();
            // }
          } catch (err) {
            console.error(err);
            // setStatus({ success: false });
            // setErrors({ submit: err && err.message });
            setSubmitting(false);
          }
        }}
      >
        {({
          errors,
          handleBlur,
          setFieldValue,
          handleChange,
          handleSubmit,
          isSubmitting,
          touched,
          values
        }): JSX.Element => (
          <form
            onSubmit={handleSubmit}
          >
            <Container className="bz-container" id='bz-calendar-h' sx={{ flexGrow: 1, p: 2, pr: 0 }}>
              <Filter
                outletId={outletId}
                outlets={outlets}
                handleOutletChange={handleOutletChange}
              />
              <Grid
                container
                spacing={2}
                md={12}
                sx={{
                  mb: 2
                }}
              >
                {!isMobile && !isIpad && <Grid item md={4}></Grid>}
                <Grid
                  item
                  md={2}
                  xs={12}
                  sm={6}
                >
                  <LoadingButton
                    color="primary"
                    endIcon={<ShareIcon fontSize="small" />}
                    onClick={handleSendBookingPage}
                    type='button'
                    pending={isFormSubmitted === 'sendBooking'}
                    sx={{ mt: 2, py: isMobile || isIpad ? 1 : 0 }}
                    disabled={(!outletId || outletId === "0")}
                    style={{ backgroundColor: '#5664d2' }}
                    variant="contained"
                    size='small'
                    className='calendar-button'
                  >
                    Send Booking Page
                  </LoadingButton>
                </Grid>
                <Grid
                  item
                  md={2}
                  xs={12}
                  sm={6}
                >
                  <LoadingButton
                    color="primary"
                    // component={RouterLink}
                    endIcon={<UserAddIcon fontSize="small" />}
                    onClick={handleAddClick}
                    sx={{ mt: 2, py: isMobile || isIpad ? 1 : 0 }}
                    disabled={(!outletId || outletId === "0") || (openSidebar === true && edit === false)}
                    type="button"
                    variant="contained"
                    size='small'
                    // pending={isFormSubmitted === 'createReservation'}
                    style={{ backgroundColor: '#2E97C2' }}
                    className='calendar-button'
                  >
                    Create Reservation
                  </LoadingButton>
                </Grid>
                <Grid
                  item
                  md={2}
                  xs={12}
                  sm={6}
                >
                  <LoadingButton
                    color="secondary"
                    // component={RouterLink}
                    endIcon={<UserAddIcon fontSize="small" />}
                    onClick={handleCheckIn}
                    sx={{ mt: isMobile || isIpad ? 0 : 2, p: 1, width: '100%' }}
                    disabled={edit === false}
                    type='button'
                    // to="/app/outlets/new"
                    style={{ backgroundColor: '#e31b72' }}
                    variant="contained"
                    size='small'
                    pending={isFormSubmitted === 'checkIn'}
                    className='calendar-button'
                  >
                    Check In
                  </LoadingButton>
                </Grid>
                <Grid
                  item
                  md={2}
                  xs={12}
                  sm={6}
                >
                  <LoadingButton
                    color="primary"
                    // component={RouterLink}
                    endIcon={<SearchIcon fontSize="small" />}
                    onClick={handleSearchBookings}
                    sx={{ mt: isMobile || isIpad ? 0 : 2, p: 1, width: '100%' }}
                    disabled={(!outletId || outletId === "0") || (openSidebar === true && edit === false)}
                    // to="/app/outlets/new"
                    type='button'
                    variant="contained"
                    style={{ backgroundColor: '#38BFD8' }}
                    size='small'
                    pending={isFormSubmitted === 'search'}
                    className='calendar-button'
                  >
                    Search
                  </LoadingButton>
                  {bookingFoundMsg !== '' ? <Typography sx={{ mt: 2, fontStyle: "italic", textAlign: 'center' }} variant="body1" color="error" >{bookingFoundMsg}</Typography> : null}
                </Grid>
              </Grid>
              <Grid container spacing={2} md={12}>
                {(isIpad || isMobile) && renderSidebar()}
                {openWaitlistView && (isIpad || isMobile) ?
                  <Grid item md={4}>
                    {isMobile &&
                      <Button
                        size="large"
                        onClick={handleCloseWaitlistView}
                        startIcon={<ChevronLeft fontSize='large' />}
                      >
                        Back
                      </Button>
                    }
                    <WaitlistView
                      onClose={handleCloseWaitlistView}
                      outletId={outletId}
                      getBookingDetails={getReservationDetails}
                      isCalendar={true}
                      region={outletTimeZone ? outletTimeZone : outletTZ}
                    />
                  </Grid>
                  : null}
                <Grid item md={openSidebar || openWaitlistView ? 8 : 12}>
                  {isLoading && !isIpad && !isMobile ? <Skeleton variant="rectangular" width="100%" height={100} style={{ 'marginBottom': '10px' }} />
                    :
                    <Box sx={{ mt: 1, mb: 3 }}>
                      <AddonToolbar
                        handleAddon={(addon) => {
                          dispatch(updateState('openAddon', addon))
                          setOpenSidebar(true);
                        }}
                        outletId={outletId}
                        handleOpenDialog={() => { setOpenDialog(true) }}
                        customerValues={calendarFormValues}
                      />
                    </Box>
                  }
                  {isLoading && !isIpad && !isMobile
                    ? <Skeleton variant="rectangular" width="100%" height={100} style={{ 'marginBottom': '10px' }} />
                    : <Box sx={{ mt: 1 }}>
                      <CalendarToolbar
                        ref={calendarRef}
                        deleteLoader={deleteLoader}
                        isMenuOpen={isMenuOpen}
                        outletId={outletId}
                        openSidebar={openSidebar}
                        openWaitlistView={openWaitlistView}
                        onDateNext={handleDateNext}
                        onDatePrev={handleDatePrev}
                        onDateChange={handleDateChange}
                        handleViewWaitlist={handleViewWaitlist}
                        searchFilter={searchFilter}
                        onFilterChange={(filter) => handleSearchFilter(filter)}
                        getBookingList={(outletId) => handleBookingList(outletId)}
                        getBlockedSlotList={(outletId, isCalendar) => getBlockedSlotList(outletId, isCalendar)}
                        refreshCalendar={refreshCalendar}
                        handleUnblockSlots={handleUnblockSlots}
                        isBlocksLoading={isBlocksLoading}
                        handleFreeResource={handleFreeResource}
                      />
                    </Box>
                  }
                  {isLimitExceed && (
                    <Box
                      sx={{
                        backgroundColor: 'info.lighter',
                        color: 'info.dark',
                        p: 1.5,
                        borderRadius: 1,
                        mb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 1
                      }}
                    >
                      <InfoIcon sx={{ mr: 1, fontSize: '1.2rem' }} />
                      <Typography variant="body2">
                        {view === 'dayGridMonth' ? (
                          // Message for month view
                          "For this month, bookings will be visible day wise. Select a date to view its bookings."
                        ) : null}
                      </Typography>
                    </Box>
                  )}
                  {isLoadingSeletcedDayBookings && (
                    <Box
                      sx={{
                        backgroundColor: 'warning.lighter',
                        color: 'warning.dark',
                        p: 1.5,
                        borderRadius: 1,
                        mb: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 1
                      }}
                    >
                      <CircularProgress
                        size={24}
                        sx={{ mr: 1.5 }}
                      />
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontSize: '0.95rem',
                          fontWeight: 500
                        }}
                      >
                        Fetching bookings specifically for {moment(date).format('MMMM D, YYYY')}. This may take a moment.
                      </Typography>
                    </Box>
                  )}
                  {(isLoading || isFetchingBookings) && !isIpad && !isMobile ? <Skeleton variant="rectangular" width="100%" height={300} />
                    :
                    <Card
                      sx={{
                        mt: 3,
                        p: 2,
                        position: 'relative'
                      }}
                    >
                      {scrollTime ?
                        <FullCalendarWrapper>
                          <FullCalendar
                            dayMaxEventRows={12}
                            eventClick={(e) => handleEventSelect(e.event._def)}
                            eventDisplay="block"
                            headerToolbar={false}
                            height={610}
                            events={eventList}
                            resources={outletId !== '0' ? paginatedResources : INITIAL_RESOURCES}
                            resourceAreaWidth='20%'
                            resourceGroupField='title'
                            // timeZone={calendarRegion ? calendarRegion : 'America/New_York'}
                            resourceAreaColumns={[
                              {
                                field: 'title',
                                headerContent: 'Service Category',
                                width: 70
                              },
                              {
                                field: 'index',
                                headerContent: 'Slot',
                                width: 30,
                                cellContent: resourceLabelContent
                              }
                            ]}
                            initialDate={date}
                            initialView={(!outletId || outletId === '0') ? 'timeGridWeek' : 'resourceTimelineDay'}
                            plugins={[
                              dayGridPlugin,
                              interactionPlugin,
                              timeGridPlugin,
                              resourceTimelinePlugin,
                            ]}
                            ref={calendarRef}
                            rerenderDelay={10}
                            select={handleRangeSelect}
                            selectable
                            firstDay={1}
                            resourceOrder='title,venueType,index'
                            scrollTime={scrollTime}
                            eventClassNames={(arg) => {
                              const classes = ['bz-fc-event'];
                              if ((arg.event as any).display === 'background') classes.push('bz-fc-block');
                              return classes;
                            }}
                            eventContent={(arg) => {
                              const [customerName, planName, guestsLine, startTime, endTime] = String(arg.event.title).split('\n');
                              const timeDisplay = view === 'dayGridMonth'
                                ? [startTime, endTime].filter(Boolean).join(' - ')
                                : '';
                              // Render blocks (background events) without guests, only title + time
                              if ((arg.event as any).display === 'background') {
                                return (
                                  <div className="bz-block">
                                    <div className="bz-evt-line bz-block-title">{arg.event.title || 'Blocked'}</div>
                                  </div>
                                );
                              }
                              return (
                                <div className="bz-evt">
                                  <div className="bz-evt-line bz-evt-title">{customerName}</div>
                                  <div className="bz-evt-line bz-evt-plan">{planName}</div>
                                  <div className="bz-evt-line bz-evt-guests">{`${guestsLine} ${parseInt(guestsLine) === 1 ? 'Guest' : 'Guests'}`}</div>
                                  {timeDisplay && <div className="bz-evt-line bz-evt-time">{timeDisplay}</div>}
                                </div>
                              );
                            }}
                            eventDidMount={(info) => {
                              try {
                                const [customerName, planName, guestsLine, startTime] = String(info.event.title).split('\n');
                                const guestsCount = parseInt(guestsLine);
                                const guestsLabel = `${guestsLine} ${isNaN(guestsCount) || guestsCount !== 1 ? 'Guests' : 'Guest'}`;
                                const tooltipParts = (info.event as any).display === 'background'
                                  ? [info.event.title]
                                  : [customerName, planName, guestsLabel];
                                if (view === 'dayGridMonth' && startTime) {
                                  tooltipParts.push(startTime);
                                }
                                const tooltipText = tooltipParts.filter(Boolean).join('\n');
                                info.el.setAttribute('aria-label', tooltipText);
                                // Ensure native browser tooltip is not shown
                                info.el.removeAttribute('title');

                                // Derive colors from event props (status/background color)
                                const ext = info.event.extendedProps || {};
                                const baseColor =
                                  (info.event as any).backgroundColor ||
                                  (ext.backgroundColor as string) ||
                                  (ext.backgroundColour as string) ||
                                  (ext.backgroundcolour as string) ||
                                  (info.el as HTMLElement).style.backgroundColor ||
                                  undefined;

                                const colors = computeEventColors(baseColor);
                                if (colors) {
                                  info.el.style.setProperty('--fc-event-bg-color', colors.bg);
                                  info.el.style.setProperty('--fc-event-border-color', colors.border);
                                }
                                // Block-specific ARIA label
                                if ((info.event as any).display === 'background') {
                                  const blockStart = info.event.start ? moment(info.event.start).format('HH:mm A') : '';
                                  const blockEnd = info.event.end ? moment(info.event.end).format('HH:mm A') : '';
                                  const blockTime = [blockStart, blockEnd].filter(Boolean).join(' - ');
                                  const a11y = [`Blocked`, info.event.title, blockTime].filter(Boolean).join('\n');
                                  info.el.setAttribute('aria-label', a11y);
                                }
                              } catch (e) {
                                // ignore tooltip errors
                              }
                            }}
                            eventMouseEnter={(info) => {
                              try {
                                // Blocks: no guests in tooltip, only title + time
                                if ((info.event as any).display === 'background') {
                                  const mouse = info.jsEvent as MouseEvent;
                                  info.el && info.el.removeAttribute('title');

                                  const accent =
                                    (info.el as HTMLElement).style.getPropertyValue('--fc-event-border-color') ||
                                    (info.el as HTMLElement).style.getPropertyValue('--fc-event-bg-color') ||
                                    '#ef4444';
                                  const tipEl = ensureTooltipEl();
                                  tipEl.style.setProperty('--bz-tip-accent', accent);
                                  const accentRgb = parseColorToRgb(accent);
                                  if (accentRgb) {
                                    tipEl.style.background = 'hsla(217, 4.80%, 32.50%, 0.90)';
                                    tipEl.style.borderColor = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.65)`;
                                  }
                                  const blockStart = info.event.start ? moment(info.event.start).format('hh:mm A') : '';
                                  const blockEnd = info.event.end ? moment(info.event.end).format('hh:mm A') : '';
                                  const blockTime = [blockStart, blockEnd].filter(Boolean).join(' - ');
                                  const content = [
                                    `<div class="bz-fc-tip-header">`,
                                    `  <span class="bz-fc-tip-dot"></span>`,
                                    `  <div class="bz-fc-tip-title">Blocked</div>`,
                                    `  <div class="bz-fc-tip-meta">Resource unavailable</div>`,
                                    `</div>`,
                                    `<div class="bz-fc-tip-sep"></div>`,
                                    info.event.title ? `<div class="bz-fc-tip-row"><span class="bz-fc-tip-label">Reason</span><span class="bz-fc-tip-value">${info.event.title}</span></div>` : ``,
                                    blockTime ? `<div class="bz-fc-tip-row"><span class="bz-fc-tip-label">Time</span><span class="bz-fc-tip-value">${blockTime}</span></div>` : ``,
                                  ].filter(Boolean).join('');
                                  showTooltip(content, mouse.clientX, mouse.clientY);
                                  return;
                                }

                                const [customerName, planName, guestsLine, startTime, endTime] = String(info.event.title).split('\n');
                                const guestsCount = parseInt(guestsLine);
                                const guestsLabel = `${guestsLine} ${isNaN(guestsCount) || guestsCount !== 1 ? 'Guests' : 'Guest'}`;
                                const mouse = info.jsEvent as MouseEvent;
                                // Remove any native title to avoid double tooltip
                                info.el && info.el.removeAttribute('title');

                                // Set tooltip accent color from event's computed border/bg color
                                const accent =
                                  (info.el as HTMLElement).style.getPropertyValue('--fc-event-border-color') ||
                                  (info.el as HTMLElement).style.getPropertyValue('--fc-event-bg-color') ||
                                  '#38BFD8';
                                const tipEl = ensureTooltipEl();
                                tipEl.style.setProperty('--bz-tip-accent', accent);

                                // Dynamic tinted tooltip background + border from accent color
                                const accentRgb = parseColorToRgb(accent);
                                if (accentRgb) {
                                  // Neutral grey background with higher opacity for readability
                                  tipEl.style.background = 'hsla(217, 4.80%, 32.50%, 0.90)';
                                  // Keep border accented to status color
                                  tipEl.style.borderColor = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.65)`;
                                }

                                // Build structured tooltip content with header and labeled rows
                                const content = [
                                  `<div class="bz-fc-tip-header">`,
                                  `  <span class="bz-fc-tip-dot"></span>`,
                                  `  <div class="bz-fc-tip-title">${customerName || ''}</div>`,
                                  `  <div class="bz-fc-tip-meta">Booking details</div>`,
                                  `</div>`,
                                  `<div class="bz-fc-tip-sep"></div>`,
                                  planName ? `<div class="bz-fc-tip-row"><span class="bz-fc-tip-label">Plan</span><span class="bz-fc-tip-value">${planName}</span></div>` : ``,
                                  guestsLabel ? `<div class="bz-fc-tip-row"><span class="bz-fc-tip-label">Guests</span><span class="bz-fc-tip-value">${guestsLabel}</span></div>` : ``,
                                  startTime && endTime ? `<div class="bz-fc-tip-row"><span class="bz-fc-tip-label">Time</span><span class="bz-fc-tip-value">${startTime} - ${endTime}</span></div>` : ``,
                                ].filter(Boolean).join('');

                                showTooltip(content, mouse.clientX, mouse.clientY);
                              } catch (e) {
                                // ignore
                              }
                            }}
                            eventMouseLeave={() => hideTooltip()}
                            loading={(isLoading) => {
                              if (isLoading && isLoadingMoreResources) {
                                console.log('Loading more resources...');
                              }
                            }}
                          />
                          <ResourceLoadingIndicator isLoading={isLoadingMoreResources} />
                        </FullCalendarWrapper>
                        : null}
                    </Card>
                  }
                </Grid>
                {!isIpad && !isMobile && renderSidebar()}
                {openWaitlistView && !isIpad && !isMobile ?
                  <Grid item md={4}>
                    {isMobile &&
                      <Button
                        size="large"
                        onClick={handleCloseWaitlistView}
                        startIcon={<ChevronLeft fontSize='large' />}
                      >
                        Back
                      </Button>
                    }
                    <WaitlistView
                      onClose={handleCloseWaitlistView}
                      outletId={outletId}
                      getBookingDetails={getReservationDetails}
                      isCalendar={true}
                    />
                  </Grid>
                  : null}
              </Grid>
            </Container>
          </form>
        )}
      </Formik>
    </>
  );
};

export default CalendarReservation;

