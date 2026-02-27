import { FC, useState, useRef, ChangeEvent, useEffect } from 'react';
import useAuth from 'src/hooks/useAuth';
import WaitlistView from 'src/components/dashboard/calendar/WaitlistView';
import { Asf } from '../../services';
import moment from 'moment';
import { Button, Divider, Grid, IconButton, TextField, Typography } from '@material-ui/core';
import FilterIcon from '@material-ui/icons/FilterAlt';
import { useDispatch, useSelector } from 'src/store';
import useSettings from 'src/hooks/useSettings';
import Checkin from './Checkin';
import ChevronLeft from 'src/icons/ChevronLeft';
import { useSnackbar } from 'notistack';
import { onOutletSelect, setOutletId, setQRDate } from 'src/slices/qrScan';
import { setBookingDetail, setPlanQuestions } from 'src/slices/calendar';
import { CreateReservationSkeleton } from 'src/components/dashboard/calendar/Skeletons';

const BookingsTab: FC<any> = () => {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const { isMobile, bookingDetail } = useSelector((state) => state.calendar);
  const [isLoading, setIsLoading] = useState<Boolean>(false);
  const [isFilter, setIsFilter] = useState<Boolean>(false);
  const [businessId, setBusinessId] = useState<string>("");
  const [outlets, setOutlets] = useState<any>();
  const [bookingList, setBookingList] = useState<any>();
  const [date, setDate] = useState<Date>(new Date());
  const [qrErrorMsg, setQRErrorMsg] = useState<string>("");
  // const [bookingDetail, setBookingDetail] = useState<any>();
  const [venueList, setVenueList] = useState<any>();
  const [isStepperOpen, setIsStepperOpen] = useState<boolean>(false);
  const [booking, setBooking] = useState<any>();
  const [bookingState, setBookingState] = useState<string>("");
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);
  const [isCheckin, setIsCheckin] = useState<Boolean>(false);
  const [outletDetails, setOutletDetails] = useState({});
  const { isScan, outletId, qrDate } = useSelector((state) => state.qr);

  useEffect(() => {
    getOutlets();
  }, []);

  useEffect(() => {
    if (outletId && outlets && outlets.length > 0) {
      getOutletDetail();
    }
  }, [outletId, outlets]);

  useEffect(() => {
    setSelectedTheme(settings.theme);
  }, [settings.theme]);

  const resetBookingData = () => {
    dispatch(setBookingDetail(undefined));
  }

  const handleOutletChange = (e, bizId?: string) => {
    if (e !== '0') {
      dispatch(setOutletId(e));
      setBusinessId(bizId);
      // handleBookingList(e);
      getVenueConfig(e);
    } else {
      dispatch(setOutletId(''));
      setBookingList(undefined);
    }
    dispatch(onOutletSelect());
  };

  const handleBookingList = async (outletId, calendarDate?: Date, filter?: string): Promise<void> => {
    setIsLoading(true);
    try {
      let response;
      const tempDate = moment(qrDate).format('YYYY-MM-DD');
      console.log(tempDate);
      const req = {
        date: tempDate,
        state: '',
        sort: ''
      }
      response = await Asf.user.getBookings(outletId, req);
      setBookingList(response.bookings);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const getOutletDetail = async () => {
    if (user.role === 'MGR') {
      return;
    }
    let response;
    try {
      response = await Asf.user.getOutletDetail(user.id, outletId);
      setOutletDetails(response.outlet);
    } catch (error) {
      console.log('Error', error);
    }
  }

  console.log('outletDetail', outletDetails)

  const getOutlets = async (): Promise<void> => {
    setIsLoading(true);
    let response;
    try {
      if (user.role === 'MGR') {
        response = await Asf.user.getManagerOutletList(user.id);
        setOutletDetails(response.outlets[0]);
      } else {
        response = await Asf.user.getBusinessOutlets(user.id, true);
      }
      console.log(response);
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

  const getVenueConfig = async (outletId): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getVenueDetailList(outletId);
      setVenueList(response.venueList);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const handleFilter = () => {
    if (isFilter) {
      setIsFilter(false);
    } else {
      setIsFilter(true);
    }
  };

  const handleCheckIn = async (qrData) => {
    setIsCheckin(true);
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
      // setOpenCheckInDialog(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      // handleFilterChange('date', booking.date)
      // handleBookings(bookingType, sortType, booking.date, serviceCategory);
      // resetBookingData();
      getReservationDetails(qrData);
    } catch (error) {
      console.log('Errors', error);
      resetBookingData();
    }
    setIsCheckin(false);
  };

  const handleOutletValidation = async (bookingOutletId) => {
    if (outletId !== bookingOutletId) {
      enqueueSnackbar('Booking not valid for this outlet.', {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
      setIsStepperOpen(false)
      return false;
    } else {
      return true;
    }
  }

  const getReservationDetails = async (bookings, fromWaitlist?: boolean, isFromQR?: boolean) => {
    let response;
    setIsLoading(true);
    let details, answers;
    try {
      let req;
      if (bookings.waitId && !bookings.bookingId && !bookings.itemId) {
        req = { date: bookings.start, waitId: bookings.waitId, outletId: bookings.outletId };
        response = await Asf.user.getWaitDetails(req);
        details = response.wait;
      } else if (!bookings.userId) {
        req = { businessId: bookings.businessId, bookingId: bookings.bookingId, itemId: bookings.itemId, email: bookings.customerDetails.email, phone: bookings.customerDetails.phone };
        response = await Asf.user.getGuestBookingDetail(req);
        details = response.bookingDetails;
        answers = response.answers; 
      } else {
        response = await Asf.user.getBookingDetail(bookings.userId, bookings.bookingId, bookings.itemId);
        details = response.booking;
        answers = response.answers;
        // if returned as array
        if (Array.isArray(details)) {
          details = response.booking[0];
          answers = [];
          // answers = response.booking[0].answers;
        }
      }
      if (!handleOutletValidation(details.outletId)) {
        setIsStepperOpen(false);
        if (isFromQR) {
          return undefined;
        }
      } else {
        setBooking(details);
        setBookingState(details.status);
        dispatch(setBookingDetail(details));
        dispatch(setPlanQuestions(answers));
        dispatch(setQRDate(details.date));
        setIsLoading(false);
        if (isFromQR) {
          return true;
        } else {
          setIsStepperOpen(true);
        }
      }
    } catch (error) {
      console.log('Error', error);
      setIsStepperOpen(false);
      setIsLoading(false);
      if (isFromQR) {
        return undefined;
      }
    }
  };

  return (
    <>
      {!isStepperOpen ?
        <Grid container>
          <Grid
            item
            md={2}
            xs={9}
            sx={{ mt: 2, ml: '8px' }}
          >
            <TextField
              fullWidth
              sx={{ width: '93%', mt: 1, ml: 1 }}
              onChange={(e) => handleOutletChange(e.target.value)}
              select
              SelectProps={{ native: true }}
              value={outletId}
              variant="outlined"
            >
              <option
                key={0}
                value={0}
              >
                Choose an Outlet
              </option>
              {outlets && outlets.map((out) => (
                <option
                  key={out.id}
                  value={out.id}
                >
                  {out.name}
                </option>
              ))}
            </TextField>
          </Grid>
          {isMobile ?
            <Grid
              item
              md={2}
              xs={2}
            >
              <IconButton
                size="medium"
                onClick={handleFilter}
                disabled={!outletId}
                sx={{ mt: 2 }}
              >
                <FilterIcon fontSize='large' />
              </IconButton>
            </Grid> : null}
        </Grid>
        : <Grid container>
          <Grid md xs={3} sx={{ mt: '4px' }}>
            <Button
              size="large"
              onClick={() => setIsStepperOpen(false)}
              disabled={!outletId}
              startIcon={<ChevronLeft fontSize='large' />}
            >
              Back
            </Button>
          </Grid>
          <Grid md xs sx={{ mt: 1 }}>
            <Typography variant='h5' color="textPrimary">Check In</Typography>
          </Grid>
          <Grid
            item
            md={2}
            xs={2}
          >
          </Grid>
        </Grid>}
      {!isStepperOpen ?
        <WaitlistView
          calDate={date}
          waitlist={bookingList}
          outletId={outletId}
          qrError={qrErrorMsg}
          booking={bookingDetail}
          venueList={venueList}
          resetBookingData={resetBookingData}
          isFilter={isFilter}
          isCalendar={false}
          getBookingDetails={getReservationDetails}
          handleOpenStepper={(value) => setIsStepperOpen(value)}
          isSubmissionList={true}
          outletDetail={outletDetails}
        />
        :
        (isLoading || !bookingDetail
          ? <CreateReservationSkeleton />
          : <Checkin
            isCalendar={false}
            getReservationDetails={getReservationDetails}
            currentTab={'booking'}
            values={booking && booking.customerDetails}
            customerValues={booking && booking.customerDetails}
            bookingId={booking.bookingId}
            edit={true}
            booking={booking}
            selectedTheme={selectedTheme}
            serviceCat={booking.serviceCategory}
            status={booking.checkIn ? "Checked in" : "Not Checked in"}
            setBookingState={setBookingState}
            bookingState={bookingState}
            onStepperClose={() => setIsStepperOpen(false)}
            handleCheckIn={handleCheckIn}
            isCheckin={isCheckin}
            outletId={outletId}
          />
        )}
    </>
  );
};

export default BookingsTab;