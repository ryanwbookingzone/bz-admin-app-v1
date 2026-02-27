import { FC, useEffect, useState } from 'react';
import moment from 'moment-timezone';
import {
  Box,
  Typography,
  Grid,
  Divider,
  TextField,
  Skeleton
} from '@material-ui/core';
import CreateReservation from 'src/pages/calendar/CreateReservation';
import { DesktopDatePicker, LoadingButton } from '@material-ui/lab';
import { defaultRegion } from 'src/constants';
import BzTimePicker from 'src/components/common/BzTimePicker';
import { Utils } from 'src/services/Utils';
import BookingInfo from './BookingInfo';
import AddonPopover from './AddonPopover';
import { Asf } from 'src/services';
import Counter from '../reservation/Counter';
import { useDispatch, useSelector } from '../../../store';
import { updateState } from '../../../slices/calendar';
import { updateFormField } from 'src/slices/calendarForm';

const CustomerDetail = (props) => {
  const {
    currentTab, setCurrentTab,
    isUpdateError,
    openAddonPopover,
    businessId,
    handleProceedClick,
    isFormSubmitted,
    setOpenAddonPopover,
    handleDateChange,
    onstartTimeChange,
    calendarEvent,
    range,
    outletId,
    bookingId,
    setOpenDialog,
    region,
    count,
    hrs, setHrs,
    mins, setMins,
    setCurrentVenue, currentVenue,
    setBookingStartTime, bookingStartTime,
    handleVenueAvailability,
    newTimings, setNewTimings,
    getPlanTimeSlots,
    currentSession, setCurrentSession, isPending,
    selectedTheme,
    serviceCat,
    handleChipClick, getReservationDetails,
    handleUpdateReservation,
    availableResources, setAvailableResources,
    handleExtraGuest, getServiceFee,
    isCalendar, handleAddonPayment, handleBookingList,
    isLoading
  } = props;
  const dispatch = useDispatch();
  const {
    bookingData,
    bookingDetail,
    serviceDetail,
    resourceDetail,
    venueResource,
    venueAvailList,
    edit,
    venueList,
    selOutlet: outletDetail,
    openAddon,
    timeSlots,
    date,
    customerDetails
  } = useSelector((state) => state.calendar);
  const calendarValues = useSelector((state) => state.calendarForm);
  const [planDetails, setPlanDetails] = useState<any>();
  const [plan, setPlan] = useState<any>();
  const [extraGuest, setExtraGuest] = useState<any>({});
  const [iniExtraGuestCount, setIniExtraGuestCount] = useState<any>({});

  useEffect(() => {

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
      // handleDateChange(bookingDetail.date);

      if (bookingDetail.packageStatus && bookingDetail.guests[1] && bookingDetail.guests[1].count) {
        setExtraGuest({
          name: bookingDetail.guests[1].name,
          count: bookingDetail.guests[1].count,
          price: bookingDetail.guests[1].price,
          tax: bookingDetail.guests[1].tax,
          amount: bookingDetail.guests[1].amount,
          itemsIncluded: bookingDetail.guests[1].itemsIncluded
        })
        setIniExtraGuestCount(bookingDetail.guests[1].count);
      }
    }
  }, []);

  useEffect(() => {
    // console.log('')
  }, [bookingDetail])

  function formatPhoneNumber(value) {
    if (!value) return value;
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
  }

  const handleFormField = (e, name) => {
    const formattedValue = e.target.name === 'bookingPhone' ? formatPhoneNumber(e.target.value) : e.target.value;
    dispatch(updateFormField({
      field: name,
      value: formattedValue
    }));
  };

  const handleStartTime = (key, val, timeMin) => {
    const temphrs = moment(val).hour();
    const tempmins = moment(val).minute();
    setHrs(temphrs);
    setMins(tempmins);
    const date1 = moment(date).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
    const val1 = moment(val).format('hh:mm A');
    const startTime = moment(`${date1} ${val1}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);
    setBookingStartTime(startTime.toISOString());
    onstartTimeChange(val);
    if (getPlanSchedule(plan, startTime.toISOString()), date1) {
      handleVenueAvailability(startTime.toISOString());
    } else {
      dispatch(updateState('venueResource', undefined))
      setAvailableResources(undefined);
      setCurrentVenue([]);
      setPlanDetails(undefined);
    }

  };

  const handleTimePickerChange = (time, timeMin) => {
    setCurrentVenue([]);
    // booking.resourceIds = [];
    handleStartTime('start', time, timeMin);
  };

  const handleCalendarDate = (newDate) => {
    setCurrentVenue([]);
    handleDateChange(newDate);
    const date1 = moment(newDate).format("YYYY-MM-DD");
    const time = moment(bookingStartTime).tz(region ? region : defaultRegion).format('hh:mm A');
    const startTime = moment(`${date1} ${time}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);
    setBookingStartTime(startTime.toISOString()); //tsetVenueResources(undefined);
    dispatch(updateState('venueResource', undefined))
    setAvailableResources(undefined);
    setCurrentVenue([]);
    // setPlanDetails(undefined);
    if (bookingDetail && (Utils.getBoolean(bookingDetail.sessionStatus) || Utils.getBoolean(bookingDetail.isPackageSession)) && getPlanSchedule(plan, startTime.toISOString(), date1, true)) {
      setCurrentSession(undefined);
      getPlanTimeSlots(bookingDetail, startTime.toISOString());
    } else {
      if (getPlanSchedule(plan, startTime.toISOString(), date1)) {
        handleVenueAvailability(startTime.toISOString());
      } else {
        dispatch(updateState('venueResource', undefined))
        setAvailableResources(undefined);
        setCurrentVenue([]);
        setPlanDetails(undefined);
      }
    }
    onstartTimeChange(startTime.toISOString());
  };

  const getPlanSchedule = (plan, startTime?: string, date1?: string, isSession?: boolean) => {
    let details: any;
    const tempTime = date1 ? date1 : moment(bookingStartTime).format("YYYY-MM-DD");
    const schedule = plan && plan.schedules.find((sc: any) => {
      if (sc.days.findIndex((d: any) => d.title === moment(tempTime).format('dddd')) !== -1) {
        return sc;
      }
    });
    if (schedule && !isSession) {
      details = (getPlanSlot(schedule, startTime));
      setPlanDetails(details);
      return details;
    } else {
      return schedule;
    }

  };

  const getPlanList = async (booking) => {
    try {
      const response = await Asf.user.getServicePlanList(booking.outletId, booking.serviceId, booking.serviceConfigId, booking.serviceItemType, '', '', '', '');
      let plan = response.serviceItems.find((item) => item.id === booking.serviceItemId);
      if (plan) {
        getPlanSchedule(plan);
        setPlan(plan);
      }
      console.log('planList = ', response.serviceItems);
    } catch (error) {
      console.log('Error', error);
    }
  };

  const getPlanSlot = (plan, startTime?: string, time1?: string) => {
    if (plan) {
      const selectedTimePlan = plan && plan.reservationSlots.find((slot: any) => {
        let startHourMin;
        let endHourMin;
        if (slot.fromMin !== undefined && slot.fromMin !== null && slot.toMin !== undefined && slot.toMin !== null) {
          startHourMin = slot.fromMin;
          endHourMin = slot.toMin;
        } else {
          startHourMin = (moment(slot.from).tz(bookingDetail.region).hour() * 60) + moment(slot.from).tz(bookingDetail.region).minute();
          endHourMin = (moment(slot.to).tz(bookingDetail.region).hour() * 60) + moment(slot.to).tz(bookingDetail.region).minute();
        }
        const timeMin = (moment(startTime ? startTime : bookingStartTime).tz(bookingDetail.region).hour() * 60) + moment(startTime ? startTime : bookingStartTime).tz(bookingDetail.region).minute(); //t
        console.log('startHourMin', startHourMin, 'endHourMin', endHourMin, 'timeMin', timeMin);
        let isFutureTime = false;
        if (plan.endDate) { // if end date is set on plan
          const currentDate = moment(startTime ? startTime : bookingStartTime).tz(bookingDetail.region).format("YYYY-MM-DD")
          const endDate = moment(plan.endDate).tz(bookingDetail.region).format("YYYY-MM-DD");
          const end = moment(`${endDate} ${Utils.getHHMMA(endHourMin)}`, 'YYYY-MM-DD hh:mm A').tz(bookingDetail.region, true).valueOf();
          isFutureTime = moment(currentDate).isAfter(endDate);
          console.log('isfuture', isFutureTime);
        }
        let checkIsOvernight = false;
        if ((endHourMin < startHourMin) && (timeMin <= endHourMin)) {
          checkIsOvernight = true;
        }
        if (Utils.getHH(endHourMin) < Utils.getHH(startHourMin)) {
          endHourMin = Utils.getTimeInMinutes(24 + Utils.getHH(endHourMin), Utils.getMM(endHourMin));
        }
        if (timeMin >= startHourMin && timeMin <= endHourMin && !isFutureTime) {
          return slot;
        }

        if (checkIsOvernight) {
          return slot;
        }
      });
      return selectedTimePlan;
    }
  };

  const handleSessionTime = (session, i) => {
    setCurrentSession(i);
    // get booking start time
    if (session.startTimeStamp) {
      const start = session.startTimeStamp;
      const val1 = moment(start).format(); //d
      const val = moment(start).tz(region ? region : defaultRegion).format('hh:mm A');
      const date1 = moment(date).tz(region ? region : defaultRegion).format("YYYY-MM-DD");
      const parts = val1.slice(0, -1).split('T'); //d
      const startTime = moment(`${date1} ${val}`, 'YYYY-MM-DD hh:mm A').tz(region ? region : defaultRegion, true);

      setHrs(startTime.hour());
      setMins(startTime.minute());
      console.log('hour', startTime.hour(), 'min', startTime.minute());

      setBookingStartTime(startTime.toISOString()); //t
      onstartTimeChange(startTime.toISOString());
    }
    let timings = { ...newTimings, start: session.startTimeStamp, end: session.endTimeStamp, date: session.startTimeStamp }
    setNewTimings(timings);
    handleVenueAvailability(session.startTimeStamp, session, i);
  };

  const getTimeSlots = () => {
    let slots = [];
    if ((bookingDetail.sessionStatus || bookingDetail.isPackageSession) && timeSlots) {
      for (let i = 0; i < timeSlots.length; i++) {
        slots.push(
          <LoadingButton
            sx={{ mt: '4px', mr: 2 }}
            onClick={() => handleSessionTime(timeSlots[i], i)}
            variant={i === currentSession ? 'contained' : 'outlined'}
            color="primary"
            style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
            type="button"
            pending={isPending === i}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <p>{`${timeSlots[i].time} - ${timeSlots[i].endTime}`}</p>
              {timeSlots[i].musicDes ? <p>{timeSlots[i].musicDes}</p> : null}
            </div>
          </ LoadingButton>
        );
      }
    }
    return slots;
  };

  function stripValues(str) {
    const value = str.replace(/\D/g, '');
    return value;
  };

  const isUpdateDisable = () => {
    if (edit && bookingDetail && Object.keys(bookingDetail).length) {
      if (bookingDetail.status === 'inprogress' || bookingDetail.status === 'done') { //check booking state
        return false;
      } else if (extraGuest && extraGuest.count && extraGuest.count !== iniExtraGuestCount) { //check additional guest update
        return true;
      } else if (calendarValues && (customerDetails.name !== calendarValues.name || customerDetails.email !== calendarValues.bookingEmail || customerDetails.phone !== calendarValues.bookingEmail)) { //check customer detail update
        return true;
      } else if (bookingDetail && venueAvailList && venueAvailList.length && venueAvailList[0].availability && (availableResources && availableResources.length)) { //check venue availability
        if (bookingDetail.venueServiceCount === currentVenue.length) {  //check venue count
          return true;
        } else {
          return false;
        }
      } else return false;
    }
  };

  const handleCounterClick = (name: string, itemName: string, count: number, price: number, tax?: number) => {
    setExtraGuest({
      name: name,
      count: count,
      price: price,
      tax: tax ? tax : 0,
      amount: count * price,
      itemsIncluded: []
    })
  }

  const getUpdateBookingWithExtraGuest = async () => {
    const updatedBooking = bookingDetail;
    const index = updatedBooking.guests.findIndex((guest) => guest.name === extraGuest.name);
    if (index !== -1) {
      updatedBooking.guests[index].count = updatedBooking.guests[index].count + extraGuest.count;
      updatedBooking.guests[index].amount = updatedBooking.guests[index].count * extraGuest.price;
    } else {
      updatedBooking.guests.push(extraGuest);
    }
    updatedBooking.paymentDetails.depositAmounts = {
      ...updatedBooking.paymentDetails.depositAmounts,
      dealAmount: updatedBooking.paymentDetails.depositAmounts.dealAmount + extraGuest.amount,
      dealTax: updatedBooking.paymentDetails.depositAmounts.dealTax + ((extraGuest.tax * extraGuest.amount) / 100)
    }
    const feePayload = Utils.getFeeCalData(updatedBooking);
    try {
      const response = await Asf.user.getServiceFeeDetail(feePayload);
      updatedBooking.paymentDetails.depositAmounts = response.serviceFeeDetails[0].depositAmounts;
      updatedBooking.paymentDetails.processingFeeDetails = response.serviceFeeDetails[0].processingFeeDetails;
    } catch (e) {
      console.log('Errors', e);
    }

    return updatedBooking;
  }

  const proceedToPayment = async () => {
    if (extraGuest && Object.keys(extraGuest).length && extraGuest.count !== iniExtraGuestCount) {
      handleExtraGuest(extraGuest);
    } else {
      handleUpdateReservation();
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        <Skeleton variant="rectangular" height={40} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={40} sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={40} sx={{ mb: 2 }} />
        {/* Add more skeleton items as needed */}
      </Box>
    );
  }

  return (
    <>
      {count == 0 ?
        <>
          {openAddonPopover ?
            <AddonPopover
              date={date}
              outletDetail={outletDetail}
              businessId={businessId}
              bookingData={!edit ? bookingData : bookingData.items[0]}
              openAddon={openAddon}
              customerValues={calendarValues}
              openAddonPopover={openAddonPopover}
              handleProceedClick={handleProceedClick}
              isFormSubmitted={isFormSubmitted}
              handleAddonPopover={(val) => setOpenAddonPopover(val)}
              isEdit={edit}
              handleAddonPayment={handleAddonPayment}
              getReservationDetails={getReservationDetails}
            /> : null}
        </>
        : null}
      {(!edit && !openAddon) || (edit && currentTab === 'edit') ?
        <CreateReservation
          openAddonPopover={openAddonPopover}
          date={date}
          handleDateChange={(newDate) => handleDateChange(newDate)}
          calendarEvent={calendarEvent}
          onStartTimeChange={onstartTimeChange}
          isFormSubmitted={isFormSubmitted}
          range={range}
          outletId={outletId}
          businessId={businessId}
          serviceDetail={serviceDetail}
          resourceDetail={resourceDetail}
          handleProceedClick={handleProceedClick}
          venueList={venueList}
          onClose={() => setOpenDialog(true)}
          region={region}
          handleAddonPopover={(val) => setOpenAddonPopover(val)}
          getServiceFee={getServiceFee}
          editBooking={edit && currentTab === 'edit' ? true : false}
          // booking={(edit && currentTab === 'edit') ? booking : undefined}         
          availableResources={availableResources}
          handleBookingList={handleBookingList}
          navigateStepperTab={(value) => setCurrentTab(value)}
          getReservationDetails={getReservationDetails}
        /> : null}
      {(edit && currentTab === 'edit') ?
        null :
        <>
          {(count > 0 || bookingId !== '' && !openAddonPopover) ? (
            <>
              <Grid
                container
                spacing={1}
                sx={{ mx: 1, pr: 4 }}
              >
                 <Grid
                  item
                  md={6}
                  sm={6}
                  sx={{ mt: 2 }}
                >
                  <TextField
                    // fullWidth
                    autoComplete="off"
                    label="Guest Honor Name"
                    name="guestHonorName"
                    onChange={(e) => handleFormField(e, 'guestHonorName')}
                    value={calendarValues.guestHonorName}
                    variant="standard"
                    disabled={edit && currentTab === 'customer' && bookingDetail.checkIn === false ? false : bookingId !== ''}
                  />
                </Grid>
                <Grid
                  item
                  md={6}
                  sm={6}
                  sx={{ mt: 2 }}
                >
                  <TextField
                    // fullWidth
                    autoComplete="off"
                    label="Guest Honor Age or DOB"
                    name="guestHonorAge"
                    onChange={(e) => handleFormField(e, 'guestHonorAge')}
                    value={calendarValues.guestHonorAge}
                    variant="standard"
                    disabled={edit && currentTab === 'customer' && bookingDetail.checkIn === false ? false : bookingId !== ''}
                  />
                </Grid>
                <Grid
                  item
                  md={6}
                  sm={6}
                  sx={{ mt: 2 }}
                >
                  <TextField
                    autoComplete="off"
                    label="Customer Name"
                    name="name"
                    onChange={(e) => handleFormField(e, 'name')}
                    value={calendarValues.name}
                    variant="standard"
                    disabled={edit && currentTab === 'customer' && bookingDetail.checkIn === false ? false : bookingId !== ''}
                  />
                </Grid>
                <Grid
                  item
                  md={6}
                  sm={6}
                  sx={{ mt: 2 }}
                >
                  <TextField
                    autoComplete="off"
                    label="Contact Number"
                    name={edit ? "phone" : "bookingPhone"}
                    onChange={(e) => handleFormField(e, 'bookingPhone')}
                    value={calendarValues.bookingPhone}
                    variant="standard"
                    disabled={edit && currentTab === 'customer' && bookingDetail.checkIn === false ? false : bookingId !== ''}
                  />
                </Grid>
                <Grid
                  item
                  md={12}
                  sm={12}
                  sx={{ mt: 1 }}
                >
                  <TextField
                    fullWidth
                    variant="standard"
                    autoComplete="off"
                    label="Email ID"
                    name={edit ? "email" : "bookingEmail"}
                    onChange={(e) => handleFormField(e, 'bookingEmail')}
                    value={calendarValues.bookingEmail}
                    disabled={edit && currentTab === 'customer' && bookingDetail.checkIn === false ? false : bookingId !== ''}
                  />
                </Grid>
                {bookingDetail && bookingDetail.start && edit ?
                  <>
                    <Grid item md={8}>
                      <Typography sx={{ my: 1, fontWeight: 'bold' }} variant="body2" color="textPrimary" >Time & Date</Typography>
                    </Grid>
                    <Grid
                      item
                      md={6}
                      sx={{ mb: 1 }}
                    >
                      {bookingDetail && bookingDetail.start ?
                        <BzTimePicker
                          currentHour={hrs}
                          currentMin={mins}
                          handleTimePickerChange={handleTimePickerChange}
                          bookingStartTime={bookingStartTime}
                          borderStyle='square'
                          region={region}
                          disableFlag={bookingDetail && (Utils.getBoolean(bookingDetail.sessionStatus) || Utils.getBoolean(bookingDetail.isPackageSession))}
                        />
                        : null}
                    </Grid>
                    <Grid
                      item
                      md={6}
                      sx={{ mb: 1 }}
                    >
                      {bookingDetail && bookingDetail.start ?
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
                        /> : null}
                    </Grid>
                  </> : null}
              </Grid>
              <Grid>
                {bookingDetail && (bookingDetail.sessionStatus || bookingDetail.isPackageSession) && edit ?
                  <Grid item md={12} sx={{ mt: 1, ml: 2 }}>
                    <Grid item md={12}>
                      <Typography sx={{ my: 2, fontWeight: 'bold' }} variant="body2" color="textPrimary" >Duration</Typography>
                    </Grid>
                    <Grid sx={{ width: '100%', overflow: 'auto', whiteSpace: 'nowrap' }}>
                      <Box sx={{ mb: 1 }}>
                        {getTimeSlots()}
                      </Box>
                    </Grid>
                  </Grid>
                  : null}
              </ Grid>
              {edit && bookingDetail.additionalGuestData && bookingDetail.additionalGuestData.price ? <Grid container><Grid
                item
                md={6}
                sx={{ mb: 1 }}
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
                    {bookingDetail.additionalGuestData.guest}
                  </div>
                  <div style={{ fontSize: '13px', marginTop: 0 }}>
                    {bookingDetail.additionalGuestData.currencySymbol}{Utils.formatPrice(bookingDetail.additionalGuestData.price)}
                  </div>
                </Typography>
              </Grid>
                <Grid
                  item
                  md={6}
                  sx={{ mb: 1 }}
                >
                  <Counter
                    handleClick={(count) => handleCounterClick(bookingDetail.additionalGuestData.guest, "", count, parseFloat(bookingDetail.additionalGuestData.price), parseFloat(bookingDetail.additionalGuestData.tax))}
                    name={bookingDetail.additionalGuestData.guest}
                    currentTab={'PER_HOUR'}
                    counterCount={extraGuest.count ? extraGuest.count : 0}
                  />
                </Grid></Grid> : null}
              <Grid item md={8} sx={{ mt: 3 }}>
                <Typography sx={{ m: 2, mb: 0, fontWeight: 'bold' }} variant="body2" color="textPrimary" >Booking Detail</Typography>
              </Grid>
              {bookingDetail ?
                <BookingInfo
                  isCalendar={isCalendar}
                  isUpdateError={isUpdateError}
                  availableResources={availableResources}
                  currentTab={currentTab}
                  handleProceedClick={handleProceedClick}
                  isFormSubmitted={isFormSubmitted}
                  edit={edit}
                  // booking={booking}
                  currentVenue={currentVenue}
                  selectedTheme={selectedTheme}
                  serviceCat={serviceCat}
                  handleChipClick={handleChipClick}
                  venueResources={venueResource}
                  handleUpdateReservation={handleUpdateReservation}
                  planDetails={planDetails}
                  extraGuest={extraGuest}
                  handleAddonPopover={(val) => setOpenAddonPopover(val)}
                />
                : null}
            </>
          ) : null}
          {!openAddonPopover && edit ?
            <Grid textAlign="center" md={12} sx={{ p: 2 }}>
              <Divider flexItem sx={{ mb: 2 }} />
              <LoadingButton
                style={{ width: '100%' }}
                size="large"
                type="button"
                onClick={bookingDetail && (bookingDetail.waitId && !bookingDetail.bookingId) ? handleProceedClick : proceedToPayment}
                variant="contained"
                disabled={!isUpdateDisable()}
                pending={isFormSubmitted === 'update' || isFormSubmitted === 'create'}
              >
                {edit ? 'Update Reservation' : 'Proceed to Pay'}
              </LoadingButton>
            </Grid> : null}
        </>}
    </>
  );
};

export default CustomerDetail;