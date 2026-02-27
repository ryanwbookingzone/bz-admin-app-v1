import { FC, useState, useRef, ChangeEvent, useEffect } from 'react';
import moment from 'moment';
import {
  Box,
  Button,
  Typography,
  Grid,
  Divider,
  TextField,
  IconButton,
  InputAdornment,
  Dialog,
  Radio,
  RadioGroup,
  FormControl,
  FormControlLabel,
  FormLabel,
  DialogContent,
  DialogTitle,
  Tooltip,
  Checkbox,
} from '@material-ui/core';
import { LoadingButton } from '@material-ui/lab';
import { Asf } from 'src/services';
import { useSnackbar } from 'notistack';
import useSettings from 'src/hooks/useSettings';
import CloseIcon from '@material-ui/icons/Close';
import SearchIcon from '@material-ui/icons/Search';
import ArrowCircleIcon from '@material-ui/icons/ArrowDropDownCircle';
import ReportIcon from '@material-ui/icons/AssessmentOutlined';
import NotificationIcon from '@material-ui/icons/Notifications';
import { DesktopDatePicker } from '@material-ui/lab';
import { bookingStatusList, externalPalette } from 'src/constants';
import { setIsMobile } from '../../../slices/calendar';
import { useDispatch, useSelector } from '../../../store';
import { reservationTypeOptions, bookingSortType } from 'src/utils/SelectOptions';
import { QrReader } from 'react-qr-reader';
import ConfirmDialogNew from 'src/components/common/ConfirmDialogNew';
import { Spinner } from 'src/components/common';
import { onScanClose, onScanOpen } from 'src/slices/qrScan';
import PrintIcon from '@material-ui/icons/LocalPrintshopOutlined';
import { StarWebBuilderLayout, checkPrinterConfig } from 'src/utils/printUtils';
import PayIcon from '@material-ui/icons/Paid';
import FullscreenIcon from '@material-ui/icons/Fullscreen';
import FullscreenExitIcon from '@material-ui/icons/FullscreenExit';
import { PowerBIEmbed } from 'src/pages/dashboard/PowerBIEmbed';
import useAuth from 'src/hooks/useAuth';
import Notes from 'src/components/common/Notes';
import { Utils } from 'src/services/Utils';
import html2pdf from 'html2pdf.js';
import { createRef } from 'react';
import Invoice from 'src/pages/bookings/invoice/Invoice';
import ReactDOM from 'react-dom';
import FileDownloadIcon from '@material-ui/icons/FileDownloadOutlined';
import { WaitlistSkeleton } from './Skeletons';
import NimiqQRScanner from './NimiqQRScanner';

const filters = {
  'serviceCat': 1,
  'status': 2,
  'sort': 3,
  'date': 4,
  'search': 5
}

const WaitlistView: FC<any> = (props) => {
  const { settings } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const {
    onClose,
    outletId,
    resetBookingData,
    isFilter,
    isCalendar,
    getBookingDetails,
    handleOpenStepper,
    isSubmissionList = false,
    region,
  } = props;
  const { isScan, isNavigated } = useSelector((state) => state.qr);
  const { waitlist, venueList, selOutlet: outletDetail, date: calDate, pendingBookings: pendingBookingsState } = useSelector((state) => state.calendar)
  const [serviceCatOptions, setServiceCatOptions] = useState<any>([]);
  const [serviceCategory, setServiceCategory] = useState<string>('');
  const [bookingType, setBookingType] = useState<string>('');
  const [sortType, setSortType] = useState<string>('');
  const [searchKey, setSearchKey] = useState<string>('');
  const [calendarDate, setCalendarDate] = useState<Date>();
  const [searchList, setSearchList] = useState<any>([]);
  const [bookings, setBookings] = useState<any>([]);
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);
  const [loadingScan, setLoadingScan] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [openCheckInDialog, setOpenCheckInDialog] = useState(false);
  const [qrData, setQRData] = useState<any>({});
  const { isMobile } = useSelector((state) => state.calendar);
  const { qrDate } = useSelector((state) => state.qr);
  const [qrErrorMsg, setQRErrorMsg] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [booking, setBooking] = useState<any>({});
  const [showPowerBi, setShowPowerBi] = useState(0);
  const [bookingReporttype, setBookingReportType] = useState('default');
  const [fullscreen, setFullscreen] = useState<boolean>(false);
  const [selectedBookings, setSelectedBookings] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLoadingBookings, setIsLoadingBookings] = useState<boolean>(false);
  const [isBookingsLoaded, setIsBookingsLoaded] = useState<boolean>(false);
  const [pendingBookings, setPendingBookings] = useState<any>([]);
  const reportTypes = [
    { value: 'default', label: 'Default' },
    { value: 'paginated', label: 'Paginated' },
  ];
  console.log("booking", booking)

  useEffect(() => {
    setSelectedTheme(settings.theme);
    setPendingBookings(pendingBookingsState);
  }, [settings.theme]);

  useEffect(() => {
    getBookingListView();
  });

  useEffect(() => {
    if (isNavigated) {
      dispatch(onScanOpen());
    } else {
      dispatch(onScanClose())
    }
  }, [outletId]);

  useEffect(() => {
    const isMobileDev = Utils.checkIsMobile();
    dispatch(setIsMobile(isMobileDev));
    console.log('isMobileDev...', isMobileDev);
  }, []);

  useEffect(() => {
    if (venueList) {
      let serviceCat = venueList.serviceCategory ? venueList.serviceCategory : [];
      setServiceCatOptions(serviceCat);
    }
  }, [waitlist]);

  useEffect(() => {
    if (qrDate && !isCalendar) {
      handleBookings(bookingType, sortType, qrDate, serviceCategory);
    }
  }, [outletId]);

  useEffect(() => {
    setSelectAll(false);
    setSelectedBookings([]);
  }, [searchList]);

  useEffect(() => {
    console.log(searchList);
  }, [searchList, sortType, bookingType, serviceCategory]);

  useEffect(() => {
    if (waitlist) {
      if (isCalendar) {
        // set date of stepper as calendar
        setCalendarDate(calDate);
      } else {
        // set date according to scanned booking via QR
        setCalendarDate(qrDate);
      }
      setSearchList(waitlist);
    }
  }, [waitlist]);

  const checkPastDate = (start) => {
    let now = moment().format('dd HH:mm a');
    let startTime = moment(start).format('dd HH:mm a');
    console.log('now = ' + now + 'startTime = ' + startTime);
    const isPast = moment(start).isBefore(moment().valueOf());
    if (isPast) {
      return true;
    } else {
      return false;
    }
  };

  const checkBalanceRemaining = (booking) => {
    if (booking && booking.paymentDetails && booking.paymentDetails.depositDetails && booking.paymentDetails.depositAmounts.balance > 0) {
      return true;
    }
    return false;
  }

  // const handleAddonFilter = () => {
  //   const addonList = searchList && searchList.filter((list) => !list.serviceConfigId);
  //   setSearchList(addonList);
  // };


  const handleQRCheckin = () => {
    handleCheckIn(booking);
  }

  const handleStartScan = () => {
    dispatch(onScanOpen());
  };

  const handleFilter = (type, val) => {
    // Reset selection whenever filters change
    setSelectAll(false);
    setSelectedBookings([]);
    const category = type == 'serviceCat' ? val : serviceCategory;
    const key = type == 'search' ? val : searchKey;

    if (filters[type] === 1) {
      setServiceCategory(val);
      handleServiceCatFilter(waitlist, category, key);
    } else if (filters[type] === 2) {
      setBookingType(val);
      handleFilterStatus(val);
    } else if (filters[type] === 3) {
      setSortType(val);
      handleBookings(bookingType, val);
    } else if (filters[type] === 4) {
      setCalendarDate(val);
      handleBookings(bookingType, sortType, val);
    } else if (filters[type] === 5) {
      setSearchKey(val);
      handleSearch(searchList, val);
    }
  };

  const handleFilterChange = (type, val) => {
    // Reset selection whenever filters change
    setSelectAll(false);
    setSelectedBookings([]);
    if (filters[type] === 1) {
      setServiceCategory(val);
      handleBookings(bookingType, sortType, calendarDate, val);
    } else if (filters[type] === 2) {
      setBookingType(val);
      handleBookings(val, sortType);
    } else if (filters[type] === 3) {
      setSortType(val);
      handleBookings(bookingType, val);
    } else if (filters[type] === 4) {
      setCalendarDate(val);
      handleBookings(bookingType, sortType, val);
    } else if (filters[type] === 5) {
      val.preventDefault();
      setSearchKey(val.target.value);
      handleBookings(bookingType, sortType, calendarDate, serviceCategory, val.target.value);
      // handleSearch(searchList, val.target.value);
    }
  };

  const handleFilterStatus = (status) => {
    const filteredList = searchList.filter((booking) => booking.status === status);
    setSearchList(filteredList);
  }

  const handleSearch = (bookingList, value, pendingList?: any) => {
    const ogValue = value;
    value = value.toLowerCase();
    const pending = pendingList && pendingList.length ? pendingList : (pendingBookings && pendingBookings.length ? pendingBookings : undefined);
    if (value !== '') {
      // const result = bookingList.filter((booking) => (booking.bookingId && booking.bookingId.toLowerCase().includes(value)) || (booking.waitId && booking.waitId.toLowerCase().includes(value)) || (booking.customerDetails && (booking.customerDetails.name.toLowerCase().includes(value)) || (booking.customerDetails.phone === value) || (booking.customerDetails.email === value)));
      const result = bookingList.filter((booking) => {
        if (booking.bookingId && booking.bookingId.toLowerCase().includes(value)) {
          return booking;
        } else if (booking.waitId && booking.waitId.toLowerCase().includes(value)) {
          return booking;
        } else if (booking.customerDetails) {
          if (booking.customerDetails.name.toLowerCase().includes(value)) {
            return booking;
          } else if (booking.customerDetails.phone.toLowerCase().includes(value)) {
            return booking;
          } else if (booking.customerDetails.email.toLowerCase().includes(value)) {
            return booking;
          } else if (booking.customerDetails?.guestHonorName && booking.customerDetails.guestHonorName.toLowerCase().includes(value)) {
            return booking;
          }
        }
      })
      if (result && result.length) {
        setSearchList(result);
      } else if (isCalendar && pending) {    // show pending booking if bookingId matched on view reservation list
        const pendingResult = pending.find((book: any) => book.bookingId == ogValue);
        if (pendingResult) {
          const tempList = [];
          tempList.push(pendingResult);
          setSearchList(tempList);
        } else {
          setSearchList([]);
        }
      } else {
        setSearchList([]);
      }
    } else {
      setSearchList(bookingList);
    }
  };

  const handleServiceCatFilter = (bookingList, serviceCat, keyword) => {
    if (serviceCat !== '0') {
      const tempSearch = bookingList && bookingList.filter((booking) => (booking.serviceCategory && booking.serviceCategory.toLowerCase() === serviceCat.toLowerCase()));
      setSearchList(tempSearch);
      if (keyword) {
        handleSearch(tempSearch, keyword);
      }
    } else if (keyword) {
      handleSearch(bookingList, keyword);
    }
  };

  /**
   * Fetches all bookings for a specific month using pagination with improved error handling
   */
  const fetchBookingsCurrentDate = async (outletId, date, yearMonth, limit = 100) => {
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
            region: region,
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
      };
    } catch (error) {
      console.error(`Error in fetchAllBookingsForMonth for ${yearMonth}:`, error);
      return [];
    }
  };

  const handleBookings = async (filter: string, sort: string, filterDate?: Date, serviceCat?: string, keyword?: string) => {
    try {
      // Set loading state to true at the beginning
      setIsLoadingBookings(true);
      setIsBookingsLoaded(false);

      let response;
      const tempDate = filterDate ? moment(filterDate).format('YYYY-MM-DD') : moment(calendarDate).format('YYYY-MM-DD');
      const yearMonth = moment(tempDate).format('YYYYMM');
      const req = { date: tempDate, state: filter, sort: sort };
      // response = await Asf.user.getBookings(outletId, req);
      response = await fetchBookingsCurrentDate(outletId, tempDate, yearMonth);
      const pending = response.bookings && response.bookings.length > 0 ? response.bookings.filter((booking) => booking.status === 'pending') : [];
      setPendingBookings(pending);
      const bookingswithoutpending = response.bookings && response.bookings.length > 0 ? response.bookings.filter((booking) => booking.status !== 'pending' && booking.status !== 'cancelled') : [];
      setSearchList(bookingswithoutpending);
      setBookings(bookingswithoutpending);
      const category = serviceCat ? serviceCat : serviceCategory;
      const key = keyword !== undefined ? keyword : searchKey;
      if (category !== '') {
        handleServiceCatFilter(bookingswithoutpending, category, key ? key : null);
      } else {
        handleSearch(bookingswithoutpending, key, pending);
      }
      setIsBookingsLoaded(true);
    } catch (error) {
      console.log('Errors', error);
    } finally {
      // Set loading state to false when done, whether successful or not
      setIsLoadingBookings(false);
    }
  };

  const handleNotification = async (booking) => {
    try {
      let response;
      const req = { name: booking.customerDetails.name, phone: booking.customerDetails.phone, email: booking.customerDetails.email };
      if (req) {
        response = await Asf.user.sendInvitation(req);
        console.log(response);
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
  }

  const checkQRDataValidation = (data) => {
    if (data && typeof data === 'object' && Object.keys(data).length) {
      // validation for logged in PWA user
      if (data.userId && data.bookingId && data.itemId) {
        return true;
      } else if (!data.userId && (data.businessId && data.bookingId && data.itemId && (data.email || data.phone))) { // validation for guest user
        return true;
      } else {
        return false;
      }
    }
    return false;
  };

  const getReservationDetails = async (bookings) => {
    let response;
    setIsLoading(true);
    let details;
    let answers;
    try {
      let req;
      if (bookings.waitId && !bookings.bookingId && !bookings.itemId) {
        req = { date: bookings.start, waitId: bookings.waitId, outletId: bookings.outletId };
        response = await Asf.user.getWaitDetails(req);
        details = response.wait;
        answers = response.answers;
      } else if (!bookings.userId) {
        req = { businessId: bookings.businessId, bookingId: bookings.bookingId, itemId: bookings.itemId, email: bookings.customerDetails.email, phone: bookings.customerDetails.phone };
        response = await Asf.user.getGuestBookingDetail(req);
        details = response.bookingDetails;
        answers = response.answers;
      } else {
        response = await Asf.user.getBookingDetail(bookings.userId, bookings.bookingId, bookings.itemId);
        details = response.booking;
        answers = response?.answers;
        // if returned as array
        if (Array.isArray(details)) {
          details = response.booking[0];
        }
      }
      setIsLoading(false);
      return { details, answers };
    } catch (error) {
      setLoadingScan(false);
      // setQRErrorMsg('Unable to verify QR code. Please try again.');
      console.log('Error', error);
      setIsLoading(false);
      return {};
    }
  };

  // Qr Reader 
  const handleScan = async (scanData) => {
    if (scanData && scanData !== "" && typeof scanData === 'object') {
      // create QR data json
      setQRErrorMsg('');
      setLoadingScan(true);
      let parsedData;
      let isJson = false;

      try {
        parsedData = JSON.parse(scanData.text);
        isJson = typeof parsedData === 'object' && parsedData !== null;
      } catch (e) {
        isJson = false;
        enqueueSnackbar('Invalid QR code. Please try again.', {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'error',
          autoHideDuration: 1800
        });
      }

      if (isJson) {
        console.log("It's a JSON object:", parsedData);
      } else {
        console.log("It's a plain string:", scanData.text);
      }

      let qrData = parsedData;
      // check QR data validation
      if (isJson && checkQRDataValidation(qrData)) {
        let customerDetails = {
          email: qrData.email,
          phone: qrData.phone
        };
        let qrJson = {
          businessId: qrData.businessId,
          itemId: qrData.itemId,
          userId: qrData.userId,
          bookingId: qrData.bookingId,
          customerDetails: customerDetails
        }
        setQRErrorMsg('');
        setQRData(qrJson);
        resetBookingData();
        handleOpenStepper(true);
        setLoadingScan(false);
        const resp = await getBookingDetails(qrJson, undefined, true);
        if (!resp) {
          resetQR();
        }
      } else {
        resetQR();
      }
    } else {
      resetQR();
    }
  };

  const resetQR = () => {
    resetBookingData();
    setLoadingScan(false);
    setQRErrorMsg('Invalid QR code. Please try again.');
    dispatch(onScanClose());
    handleOpenStepper();
  }

  const handleCheckIn = async (qrData) => {
    setIsLoading(true);
    try {
      let response;
      let customerDetails = {
        name: qrData.customerDetails.name,
        email: qrData.customerDetails.email,
        phone: qrData.customerDetails.phone
      }
      const req = {
        outletId: qrData.outletId,
        bookingId: qrData.bookingId,
        itemId: qrData.itemId,
        serviceItemType: "BUY_NOW",
        date: qrData.date,
        bknTimestamp: qrData.bknTimestamp ? qrData.bknTimestamp : qrData.start,
        start: qrData.start,
        region: qrData.region,
        yearMonth: qrData?.yearMonth,
        customerDetails: customerDetails
      }
      response = await Asf.user.checkIn(req);
      setOpenCheckInDialog(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      handleFilterChange('date', booking.date)
      handleBookings(bookingType, sortType, booking.date, serviceCategory);
      resetBookingData();
    } catch (error) {
      console.log('Errors', error);
      resetBookingData();
    }
    setIsLoading(false);
  };

  const getBookingListView = () => {
    if (isMobile) {
      if (!isFilter) {
        setHeight('67vh');
      } else {
        setHeight('42vh');
      }
    } else {
      // if (isScan) {
      //   setHeight('325px')
      // }
      setHeight('586px');
    }
  }

  const handleClose = () => {
    setOpenCheckInDialog(false);
    resetBookingData();
  };

  const RenderSearchList = ({ booking, i }) => {
    const [showJotForm, setShowJotForm] = useState<any>(false);
    const [reportType, setReportType] = useState("default");
    const [showNotes, setShowNotes] = useState(false);

    const updateBooking = (updatedNotes) => {
      const bId = booking.bookingId;
      let list = JSON.parse(JSON.stringify(searchList));
      let index = list.findIndex(b => b.bookingId === bId);
      list[index] = {
        ...list[index],
        notes: updatedNotes
      }
      setSearchList(list);
    }
    return (
      <>
        {isMobile ? (
          <Box width="100%" sx={{ opacity: 1, height: '50px', boxShadow: 1, mb: 1, px: 2, py: 1, mx: '20px', borderRadius: '8px', backgroundColor: booking.status === bookingStatusList.wait ? booking.backgroundColor : selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? externalPalette.highlightDark : externalPalette.highlightLight }}>
            <Grid item md={12} sm={12}
            >
              <Grid item md={12} sm={12}>
                <Typography color={booking.status === bookingStatusList.wait ? externalPalette.textWait : "textPrimary"} sx={{ fontSize: '14px', textAlign: 'left', fontWeight: 600 }}>{booking.index} {booking.title} {" "} {`${booking.serviceConfigId ? (booking.start ? `${moment(booking.start).format('hh:mm a')} - ${moment(booking.end).format('hh:mm a')}` : 'NA') : moment(booking.createdDate).format('hh:mm a')}`}</Typography>
              </Grid>
              {booking.status !== bookingStatusList.pending &&
                <IconButton sx={{ p: 0, mr: 1, float: 'right', bottom: '15px', left: '35px' }}
                  onClick={() => {
                    handleOpenStepper(true);
                    getBookingDetails(booking, true);
                  }}
                  // disabled={checkPastDate(booking.start)}
                  color="primary"
                >
                  <ArrowCircleIcon sx={{ width: '30px', height: '30px', color: booking.checkIn ? "#01ab56" : "#688eff" }} className="waitlist-arrow" />
                </IconButton>
              }
            </Grid>
          </ Box>
        ) : <>
          <Box width="100%"
            sx={{
              borderRadius: '9px',
              opacity: 1,
              boxShadow: 1,
              px: 2,
              py: 1,
              mx: '20px',
              borderTopLeftRadius: '8px',
              borderTopRightRadius: '8px',
              borderBottomLeftRadius: '0px',
              borderBottomRightRadius: '0px',
              backgroundColor: Utils.getBookingColor(booking, selectedTheme)
            }}>
            <Grid container item md={12} alignItems="center">
              <Grid item md={1} sm={1}>
                <Checkbox
                  checked={selectedBookings.includes(booking.bookingId || booking.waitId)}
                  onChange={() => handleSelectBooking(booking.bookingId || booking.waitId)}
                  color="primary"
                  disabled={booking.status === 'pending'}
                />
              </Grid>
              <Grid item md={5} sm={7}>
                <Typography color={booking.status === bookingStatusList.wait ? externalPalette.textWait : "textPrimary"} sx={{ fontSize: '16px', ml: '10px', textAlign: 'left', fontWeight: 600 }}>
                  {booking.index} {booking.title}
                </Typography>
              </Grid>
              <Grid item md={6} sm={4}>
                <Typography color={booking.status === bookingStatusList.wait ? externalPalette.textWait : "textPrimary"} sx={{ fontSize: '16px', fontWeight: 600, textAlign: 'right' }}>
                  {`${booking.bookingId ? 'B.ID:' : 'Wait ID:'} ${booking.bookingId ? booking.bookingId : booking.waitId}`}
                </Typography>
              </Grid>
            </Grid>
          </Box>
          <Divider flexItem /><Box width="100%" sx={{ borderRadius: '9px', opacity: 1, mb: 3, boxShadow: 1, mx: '20px', borderTopLeftRadius: '0px', borderTopRightRadius: '0px', borderBottomLeftRadius: '8px', borderBottomRightRadius: '8px', p: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? externalPalette.highlightDark : externalPalette.highlightLight }}>
            <Grid item md={12}
            >
              <Grid item md={12}>
                <Typography color="textPrimary" variant="subtitle1">Booking Time: {`${booking.serviceConfigId ? (booking.start ? `${moment(booking.start).format('hh:mm a')} - ${moment(booking.end).format('hh:mm a')}` : 'NA') : moment(booking.createdDate).format('hh:mm a')}`}</Typography>
                {booking.status === 'pending' && <Typography color="textPrimary" variant="subtitle1">Booking Created: {`${booking.serviceConfigId ? (booking.createdDate ? `${moment(booking.createdDate).format('MM/DD/YYYY hh:mm a')}` : 'NA') : moment(booking.createdDate).format('DD/MM/YYYY hh:mm a')}`}</Typography>}
              </Grid>
              {booking.serviceConfigId && booking.status === 'wait' ?
                <Grid item md={12}>
                  <Typography color="textPrimary" variant="subtitle1">{`Waiting Time: ${booking.waitTime ? `${booking.waitTime} mins` : 'NA'}`}</Typography>
                </Grid> : null}
              {!booking.serviceConfigId &&
                <Grid item md={12}>
                  <Typography color="textPrimary" variant="subtitle1">{`Total Addon Items: ${booking.addonItems ? `${booking.addonItems.length} ${booking.addonItems.length > 1 ? 'items' : 'item'}` : 'NA'}`}</Typography>
                </Grid>}
              {booking.status !== bookingStatusList.pending &&
                <IconButton sx={{ p: 0, mt: 1, mr: 1, float: 'right', bottom: '25px', left: '35px' }}
                onClick={() => getBookingDetails(booking, true)}
                  // disabled={checkPastDate(booking.start)}
                  color="primary"
                >
                  <ArrowCircleIcon sx={{ width: '34px', height: '34px', color: booking.checkIn ? "#01ab56" : "#688eff" }} className="waitlist-arrow" />
                </IconButton>
              }
              {booking.serviceConfigId && booking.status === 'wait' ?
                <Grid item md={12} xs={12}>
                  <Typography color="textPrimary" variant="subtitle1">{`Estimated Time: ${booking.estimateTime ? `${booking.estimateTime} mins` : 'NA'}`}</Typography>
                </Grid> :
                <Grid item md={12} xs={12}>
                  <Typography color="textPrimary" variant="subtitle1">{`Assigned Resources: ${booking.resourceIds && booking.resourceIds.length ? `${booking.resourceIds.map((resource: any) => resource)}` : 'NA'}`}</Typography>
                  <Typography color="textPrimary" variant="subtitle1">{`Status: ${booking?.status}`}</Typography>
                </Grid>}
              {booking.notes ?
                <>
                  {!showNotes &&
                    <Notes booking={booking} readonly={true} isShowNotes={false} />
                  }
                  {showNotes &&
                    <Notes booking={booking} readonly={false} isShowNotes={true} setShowNotes={setShowNotes} updateBooking={updateBooking} />
                  }
                </> : null}
              {isSubmissionList && showJotForm &&
                <FormControl>
                  <FormLabel>Report Type: </FormLabel>
                  <RadioGroup
                    row
                    aria-label="position"
                  >
                    {reportTypes.map((r) => (
                      <FormControlLabel
                        checked={r.value === reportType ? true : false}
                        value={r.value}
                        control={<Radio color="primary" />}
                        label={r.label}
                        onChange={() => {
                          setReportType(r.value);
                        }}
                        labelPlacement="start"
                        name="reportType"
                      />
                    ))}
                  </RadioGroup>
                </FormControl>
              }
              {showJotForm &&
                <Grid container md={12} sm={12}>
                  <Grid item md={12} xs={12} sm={4}>
                    <PowerBIEmbed reportType={reportType} handleRender={(value) => console.log('value', value)} reportId={reportType === 'default' ? outletDetail.jotform_report_default : outletDetail.jotform_report_paginated} isSubmissionList={isSubmissionList} bookingDetails={booking} type="jotform_report" />
                  </Grid>
                </Grid>
              }
              {booking.status == bookingStatusList.pending ?
                <Grid container md={12}>
                  <Grid item md={12} xs={12} sm={4}>
                    {(() => {
                      const now = moment();
                      const created = moment(booking.createdDate);
                      const diffMinutes = now.diff(created, 'minutes');
                      if (diffMinutes > 15) {
                        return (
                          <Typography mt={1} color="textSecondary" variant="subtitle1" sx={{ fontStyle: 'italic' }}>
                            This booking is expired.
                          </Typography>
                        );
                      } else {
                        return (
                          <Typography mt={1} color="textSecondary" variant="subtitle1" sx={{ fontStyle: 'italic' }}>
                            Make payment from PWA to confirm this booking.
                          </Typography>
                        );
                      }
                    })()}
                  </Grid>
                </Grid> :
                <Grid container md={12}>
                  {booking.serviceConfigId ?
                    <Grid md={4} xs={12} sm={4}>
                      <Button sx={{ p: 0, mt: 1 }} onClick={() => handleNotification(booking)} color="primary" variant="text" startIcon={<NotificationIcon fontSize="medium" className="bell fa fa-bell" />}>
                        Notify Customer
                      </Button>
                    </Grid> : null}
                  {checkPrinterConfig(outletDetail) ?
                    <Grid md={4} xs={12} sm={4}>
                      <Button sx={{ p: 0, mt: 1, pl: 2 }} onClick={() => (StarWebBuilderLayout(booking, outletDetail))} color="primary" variant="text" startIcon={<PrintIcon fontSize="medium" />}>
                        Print Invoice
                      </Button>
                    </Grid> : null}
                  {checkBalanceRemaining(booking) ?
                    <Grid md={4} xs={12} sm={4}>
                      <Button sx={{ p: 0, mt: 1, pl: 2, color: "#ff4d4d" }} variant="text" startIcon={<PayIcon fontSize="medium" />}>
                        {`Bal: $${booking.paymentDetails.depositAmounts.balance.toFixed(2)}`}
                      </Button>
                    </Grid> : null}
                  {outletDetail && (outletDetail.booking_report_default || outletDetail.booking_report_paginated) && !isSubmissionList &&
                    <Grid md={4} xs={12} sm={4}>
                      <Button sx={{ p: 0, mt: 1, pl: 2 }} variant="text" color="primary" onClick={() => setShowPowerBi(i + 1)} startIcon={<ReportIcon fontSize='medium' />}>
                        Report
                      </Button>
                    </Grid>
                  }
                  {isSubmissionList && (outletDetail.jotform_report_default || outletDetail.jotform_report_paginated) &&
                    <Grid md={4} xs={12} sm={4}>
                      <Button sx={{ p: 0, mt: 1, pl: 2 }} variant="text" color="primary"
                        onClick={() => setShowJotForm(!showJotForm)}>
                        {showJotForm ? "Hide Submission" : "Show Submission"}
                      </Button>
                    </Grid>
                  }
                  {isSubmissionList &&
                    <Grid md={4} xs={12} sm={4}>
                      <Button sx={{ p: 0, mt: 1, pl: 2 }} variant="text" color="primary"
                        onClick={() => setShowNotes(!showNotes)}>
                        {showNotes ? "Hide Notes" : "Show Notes"}
                      </Button>
                    </Grid>
                  }
                </Grid>}
            </Grid>
          </Box></>}

      </>
    )
  }

  console.log('serviceCatOptions', serviceCatOptions)

  const handleSelectBooking = (bookingId: string) => {
    // Create a new array based on current selection
    let newSelectedBookings;

    // Check if booking is already selected
    if (selectedBookings.includes(bookingId)) {
      // Remove the booking from selection
      newSelectedBookings = selectedBookings.filter(id => id !== bookingId);

      // If we're deselecting any booking, uncheck "Select All"
      setSelectAll(false);
    } else {
      // Add the booking to selection
      newSelectedBookings = [...selectedBookings, bookingId];

      // Check if all bookings are now selected
      const allSelected = newSelectedBookings.length === searchList.length;
      setSelectAll(allSelected);
    }

    // Update the state with new selection
    setSelectedBookings(newSelectedBookings);
  };

  // Keep handleSelectAll simple
  const handleSelectAll = () => {
    if (selectAll) {
      // Deselect all
      setSelectedBookings([]);
    } else {
      // Select all
      const allBookingIds = searchList.map(booking => booking.bookingId || booking.waitId);
      setSelectedBookings(allBookingIds);
    }
    setSelectAll(!selectAll);
  };

  const handleDownloadAllInvoices = async () => {
    if (selectedBookings.length === 0) {
      enqueueSnackbar('Please select at least one booking', {
        variant: 'warning',
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        }
      });
      return;
    }

    setIsDownloading(true);

    try {
      // Get selected bookings data
      const selectedBookingsData = searchList.filter(booking =>
        selectedBookings.includes(booking.bookingId || booking.waitId)
      );

      // Create a container div to hold all invoices
      const container = document.createElement('div');
      container.style.backgroundColor = '#ffffff';
      container.style.padding = '20px';
      // Don't hide the container during development - we need to see what's happening
      // container.style.display = 'none';
      document.body.appendChild(container);

      // Process each booking one by one
      let successCount = 0;
      for (let i = 0; i < selectedBookingsData.length; i++) {
        const booking = selectedBookingsData[i];

        // Show progress in snackbar
        enqueueSnackbar(`Processing invoice ${i + 1} of ${selectedBookingsData.length}`, {
          variant: 'info',
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          autoHideDuration: 3000
        });

        try {
          // Fetch booking details
          const response = await getReservationDetails(booking);

          const bookingDetails = response.details;
          const answers = response.answers;

          // Create a div for this invoice with proper styling
          const invoiceDiv = document.createElement('div');
          invoiceDiv.className = 'invoice-container';
          invoiceDiv.style.backgroundColor = '#ffffff';
          invoiceDiv.style.padding = '20px';
          invoiceDiv.style.marginBottom = '30px';
          invoiceDiv.style.pageBreakAfter = 'always';
          container.appendChild(invoiceDiv);

          // Render the invoice directly to the container
          const totalRedeemValue = bookingDetails.paymentDetails?.giftCardDetails?.reduce((sum, gc) => sum + gc.amount, 0) || 0;

          // Create a root for React rendering
          ReactDOM.render(
            <Invoice
              invoice={bookingDetails}
              printRef={createRef()}
              totalRedeemValue={totalRedeemValue}
              planQuestions={answers || []}
              bookingDetail={bookingDetails}
            />,
            invoiceDiv
          );

          // Wait for rendering to complete
          await new Promise(resolve => setTimeout(resolve, 500));

          successCount++;
        } catch (error) {
          console.error(`Error fetching details for booking ${booking.bookingId || booking.waitId}:`, error);
          enqueueSnackbar(`Failed to process booking ${booking.bookingId || booking.waitId}`, {
            variant: 'error',
            anchorOrigin: {
              horizontal: 'right',
              vertical: 'top'
            }
          });
        }
      }

      // Wait for all renders to complete
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Generate and download the combined PDF
      if (successCount > 0) {
        enqueueSnackbar(`Generating PDF with ${successCount} invoices...`, {
          variant: 'info',
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          autoHideDuration: 3000
        });

        const pdfOptions = {
          margin: 0.5,
          filename: `invoices_${new Date().toISOString().split('T')[0]}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 1.2 },
          jsPDF: { unit: 'in', format: 'a3', orientation: 'portrait' },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };

        await html2pdf()
          .from(container)
          .set(pdfOptions)
          .save();

        enqueueSnackbar(`Successfully downloaded ${successCount} invoices`, {
          variant: 'success',
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          }
        });
      } else {
        enqueueSnackbar('Failed to generate invoice. Please try again.', {
          variant: 'error',
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          }
        });
      }

      // Clean up
      document.body.removeChild(container);
    } catch (error) {
      console.error('Error generating invoices:', error);
      enqueueSnackbar('Failed to generate invoices', {
        variant: 'error',
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        }
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      {/* <Spinner show={loadingScan} /> */}
      <ConfirmDialogNew
        open={openCheckInDialog}
        title="CheckIn"
        cancelText="Cancel"
        okText='CheckIn'
        handleClose={handleClose}
        handleOk={() => { handleQRCheckin() }}
        isLoading={isLoading}
      >
        <Typography
          color="textPrimary"
        >Name: {booking && booking.customerDetails && booking.customerDetails.name ? booking.customerDetails.name : "NA"}</Typography>
        <Typography
          color="textPrimary"
        >Booking ID: {booking && booking.bookingId}</Typography>
        <Typography
          color="textPrimary"
        >Email: {booking && booking.customerDetails && booking.customerDetails.email ? booking.customerDetails.email : "NA"}</Typography>
        <Typography
          color="textPrimary"
        >Date: {booking && moment(booking.date).format('MM/DD/YYYY')}</Typography>
        <Typography
          color="textPrimary"
        >Booking Time: {booking && booking.start && booking.end ? `{${moment(booking.start).format('hh:mm a')} - ${moment(booking.end).format('hh:mm a')}}` : "NA"}</Typography>
        <Typography
          color="textPrimary"
        >Lane: {booking && booking.resourceIds}</Typography>
      </ConfirmDialogNew>
      <Box width={"100%"}
        sx={{ height: isMobile ? isScan ? '1070px' : '40vh' : null, m: !isMobile ? 2 : 0, border: !isMobile ? 1 : 0, borderColor: '#676666', borderRadius: 1, boxShadow: !isMobile ? 1 : 0 }}
      // className={isMobile ? "waitlist-outline-sm" : "waitlist-outline"}
      >
        {!isMobile ?
          <Grid sx={{ float: "right" }}>
            <IconButton sx={{ p: 0, my: 1, mr: 1 }}
              onClick={onClose}
            >
              <CloseIcon />
            </IconButton>
          </Grid> : null}
        {isScan && outletId ? (
          <>
            <Grid md={12}>
              <Typography variant='h6' color="textPrimary" sx={{ textAlign: "center", fontWeight: 600, pt: '12px' }}>Scan to Checkin</Typography>
            </Grid>
            {/* <QrReader
              onResult={handleScan}
              constraints={{ facingMode: "environment" }}
              className="qr-reader"
            /> */}
            <NimiqQRScanner handleScan={handleScan} onError={(e) => console.error(e)} disabled={isLoadingBookings} />
            <Grid md={12}>
              <Typography variant='body1' color="textSecondary" sx={{ p: 2, py: 0, textAlign: 'center' }}>Hold the QR code inside the frame, it will be scanned automatically.</Typography>
            </Grid>
            <Grid md={12}>
              <Typography variant='body1' color="textSecondary" sx={{ pt: 4, p: 2, textAlign: 'center' }}>{qrErrorMsg}</Typography>
            </Grid>
            <Button onClick={() => dispatch(onScanClose())} sx={{ width: "90%", m: 2, mt: 0 }} variant="contained" color="primary" size="large">Close</Button>
          </>
        ) : null}
        <>
          {(isMobile && isFilter) || !isMobile ?
            <>
              <Grid xs={12} md={12}
                sx={{ pl: 2, pt: 2, pr: 1 }}
              >
                <TextField
                  fullWidth
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  select
                  SelectProps={{ native: true }}
                  value={bookingType}
                  variant="outlined"
                  disabled={!outletId}
                // className='waitlist-title-select'
                >
                  <option
                    key={'All Reservations'}
                    value={''}
                  >
                    All Reservations
                  </option>
                  {reservationTypeOptions.map((type) => (
                    <option
                      key={type.key}
                      value={type.value}
                    >
                      {type.key}
                    </option>
                  ))}
                </TextField>
              </Grid>
              <Grid
                container
                spacing={1}
                md={12}
                sx={{ pl: 2, pt: 2, pb: 0 }}
              >
                <Grid
                  item
                  md={6}
                  xs={6}
                >
                  <TextField
                    fullWidth
                    label="Service Category"
                    onChange={(e) => handleFilterChange('serviceCat', e.target.value)}
                    select
                    SelectProps={{ native: true }}
                    value={serviceCategory}
                    disabled={!outletId}
                    variant="outlined"
                  >
                    <option
                      key={0}
                      value={0}
                    >
                      All
                    </option>
                    {serviceCatOptions.map((category) => (
                      <option
                        key={category.key}
                        value={category.value}
                      >
                        {category.value}
                      </option>
                    ))}
                  </TextField>
                </Grid>
                <Grid item md={6}
                  xs={6}>
                  <DesktopDatePicker
                    onChange={(newDate) => handleFilterChange('date', newDate)}
                    inputFormat={"MMM d, y"}
                    renderInput={(inputProps) => (
                      <TextField
                        fullWidth
                        {...inputProps}
                        variant="outlined"
                        disabled={!outletId}
                        type="date"
                        label="Date"
                        helperText=""
                        error={false}
                      />
                    )}
                    value={calendarDate}
                  />
                </Grid>
                <Grid
                  item
                  md={12}
                  xs={12}
                  sx={{ my: 1 }}
                >
                  <TextField
                    fullWidth
                    disabled={!outletId}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon fontSize="small" />
                        </InputAdornment>
                      )
                    }}
                    onChange={(event): void => handleFilterChange('search', event)}
                    placeholder="Search by Name, Email Id, Phone Number, Booking Id"
                    // value={query}
                    variant="outlined"
                  />
                </Grid>
              </Grid>
              <Grid container sx={{ ml: 2, pl: 0, pt: 0 }}>
                <Grid item xs={12} md sm={12}>
                  <Typography color="textSecondary" variant="h6" sx={{ display: 'inline' }} >Sort By</Typography>
                  <TextField
                    disabled={!outletId}
                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                    select
                    SelectProps={{ native: true }}
                    value={sortType}
                    variant="standard"
                    className='waitlist-title-select'
                    sx={{ display: 'inline' }}
                  >
                    {bookingSortType.map((type) => (
                      <option
                        key={type.key}
                        value={type.value}
                      >
                        {type.key}
                      </option>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
              <Grid container sx={{ ml: 2, mt: 2, alignItems: 'center' }}>
                <Grid item xs={6} md={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={selectAll}
                        color="primary"
                        onChange={handleSelectAll}
                        disabled={!outletId || !searchList || !searchList.length}
                        sx={{
                          padding: '4px',
                          '& .MuiSvgIcon-root': {
                            fontSize: '24px'
                          }
                        }}
                      />
                    }
                    label={
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 500,
                          ml: 0.5
                        }}
                      >
                        Select All
                      </Typography>
                    }
                    sx={{
                      marginLeft: 0,
                      alignItems: 'center'
                    }}
                  />
                </Grid>
                <Grid item xs={6} md={6} sx={{ textAlign: 'right', pr: 2 }}>
                  {isDownloading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', mr: '32px' }}>
                      <FileDownloadIcon
                        color="primary"
                        sx={{
                          mr: 1,
                          animation: 'pulse 1.5s infinite ease-in-out',
                          '@keyframes pulse': {
                            '0%': { opacity: 0.6, transform: 'scale(1)' },
                            '50%': { opacity: 1, transform: 'scale(1.1)' },
                            '100%': { opacity: 0.6, transform: 'scale(1)' }
                          }
                        }}
                      />
                      <Typography variant="body2" color="textSecondary">
                        Downloading invoices...
                      </Typography>
                    </Box>
                  ) : (
                    <Tooltip
                      title={
                        searchList && searchList.length === 0
                          ? "ℹ️ No bookings available to download invoices"
                          : serviceCategory === '0' || serviceCategory === ''
                            ? "ℹ️ Please select a specific Service Category"
                            : selectedBookings.length === 0
                              ? "ℹ️ Please select at least one booking to download"
                              : "Download invoices for selected bookings"
                      }
                      placement="top"
                    >
                      <span> {/* Wrapper needed for disabled buttons */}
                        <LoadingButton
                          variant="outlined"
                          color="primary"
                          startIcon={<FileDownloadIcon />}
                          disabled={serviceCategory === '0' || serviceCategory === '' || selectedBookings.length === 0}
                          onClick={handleDownloadAllInvoices}
                          pending={isDownloading}
                          size="medium"
                          sx={{ mr: '32px' }}
                        >
                          Download Invoice
                        </LoadingButton>
                      </span>
                    </Tooltip>
                  )}
                </Grid>
              </Grid>
            </> : null}
          <Box sx={{ overflow: 'auto', mt: 2, height: height }} >
            {isLoadingBookings ? (
              <WaitlistSkeleton />
            ) : (
              <Grid container spacing={1} sx={{ mt: 1 }} >
                {searchList && searchList.length ? (<>
                  {searchList.map((booking, i) => (
                    <RenderSearchList booking={booking} i={i} />
                  ))}
                </>) : (<Grid md={12} item sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <Typography color="textPrimary" sx={{ fontSize: '16px', fontWeight: 600, ml: 4 }}>{outletId ? 'No bookings found!' : 'Please select an outlet to proceed.'}</Typography>
                </Grid>)}

              </Grid>
            )}
          </Box>
        </>

        {/* ----- qr reader code starts here ----- */}
        {/* {isScan ? null : (<> */}
        {/* <Divider sx={{ mt: "12px", position: 'fixed', bottom: 50 }} /> */}
        {/* <Box
                sx={{ height: 100 }}
                display="flex"
                justifyContent="center"
                alignItems="center"
                className={isMobile ? "qr-icon" : null}
              >
                <IconButton
                  size="medium"
                  onClick={() => handleStartScan()}
                  disabled={!outletId}
                  sx={{ p: 0 }}
                >
                  <QrCodeScannerIcon fontSize='large' />
                </IconButton>
              </Box> */}
        {/* </>)} */}
        {/* ----- qr reader code ends here ----- */}

      </Box >
      {searchList && searchList.length > 0 &&
        <Dialog open={!!showPowerBi} onClose={() => setShowPowerBi(0)} maxWidth="xl" fullWidth={true} fullScreen={fullscreen}>
          <DialogTitle>
            <IconButton
              sx={{
                position: 'absolute',
                top: 10,
                right: 10
              }}
              onClick={() => setShowPowerBi(0)}
            >
              <CloseIcon />
            </IconButton>
            <Tooltip title="Full Screen">
              <IconButton
                sx={{
                  position: 'absolute',
                  top: 10,
                  right: 50
                }}
                onClick={() => setFullscreen(!fullscreen)}
              >
                {fullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
              </IconButton>
            </Tooltip>
          </DialogTitle>
          <DialogContent>
            {!fullscreen ?
              <FormControl>
                <FormLabel>Report Type: </FormLabel>
                <RadioGroup
                  row
                  aria-label="position"
                >
                  {reportTypes.map((r) => (
                    <FormControlLabel
                      checked={r.value === bookingReporttype ? true : false}
                      value={r.value}
                      control={<Radio color="primary" />}
                      label={r.label}
                      onChange={() => {
                        setBookingReportType(r.value);
                      }}
                      labelPlacement="start"
                      name="reportType"
                    />
                  ))}
                </RadioGroup>
              </FormControl>
              : null}
            <PowerBIEmbed reportType={bookingReporttype} handleRender={(value) => console.log('value', value)} isBookingReport={true} reportId={bookingReporttype === 'default' ? outletDetail.booking_report_default : outletDetail.booking_report_paginated} bookingDetails={searchList[showPowerBi - 1]} type="booking_report" fullscreen={fullscreen} />
          </DialogContent>
        </Dialog>
      }
    </>
  );

};

export default WaitlistView;