import { FC, useEffect, useState } from 'react';
import {
  Typography,
  Grid,
  TextField,
  Divider,
  Button,
  Box
} from '@material-ui/core';
import BookingInfo from './BookingInfo';
import { cancelState, addonBookingState, defaultBookingStates, initiatedStates, successStates, inprogressStates, doneState, holdingStates } from 'src/utils/SelectOptions'
import LoadingButton from '@material-ui/lab/LoadingButton';
import moment from 'moment';
import { bookingStatusList, serviceItemTypes } from 'src/constants';
import { useDispatch, useSelector } from 'src/store';
import BookingMenu from './BookingMenu';
import { ConfirmDialogNew } from 'src/components/common';
import { useTranslation } from 'react-i18next';

const BookingSummary: FC<any> = (props) => {
  const {
    currentTab,
    values,
    customerValues,
    handleProceedClick,
    isFormSubmitted,
    bookingId,
    edit,
    handleChange,
    currentVenue,
    selectedTheme,
    serviceCat,
    handleChipClick,
    venueResources,
    handleUpdateReservation,
    status,
    setBookingState,
    bookingState,
    handleCancelClick,
    handleUpdateStatus,
    setIsRefund,
    availableResources,
    getReservationDetails,
    onStepperClose,
    isMobile, isCalendar, handleCheckIn, isCheckin,
    outletId, handleCancel
  } = props;
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { promoDetails, bookingDetail, planQuestions } = useSelector((state) => state.calendar);
  const [bookingStates, setBookingStates] = useState(defaultBookingStates);
  const [openDialog, setOpenDialog] = useState<boolean>(false);

  useEffect(() => {
    if (bookingDetail && Object.keys(bookingDetail).length) {

      if (bookingDetail.serviceItemType === serviceItemTypes.BN) {
        if (bookingDetail.status === bookingStatusList.initiated) {
          if (bookingDetail.paymentDetails.depositAmounts.balance === 0 && !bookingDetail.splitPayment) {
            setBookingStates(successStates);
            setBookingState(bookingStatusList.success);
          } else {
            setBookingStates(initiatedStates);
            setBookingState(bookingDetail.status);
          }
        } else if (bookingDetail.status === bookingStatusList.inProgress) {
          setBookingStates(inprogressStates);
          setBookingState(bookingDetail.status);
        } else if (bookingDetail.status === bookingStatusList.done) {
          setBookingStates(doneState);
          setBookingState(bookingDetail.status);
        } else if (bookingDetail.status === bookingStatusList.holding) {
          if (bookingDetail.paymentDetails.status === false || bookingDetail.paymentDetails.status === 'false') {
            setBookingStates(holdingStates);
            setBookingState(bookingDetail.status);
          } else if (bookingDetail.paymentDetails.status && bookingDetail.paymentDetails.depositAmounts.balance === 0) {
            setBookingStates(successStates);
            setBookingState(bookingStatusList.success);
          } else {
            setBookingStates(initiatedStates);
            setBookingState(bookingStatusList.initiated);
          }
        } else if (bookingDetail.status === bookingStatusList.success || bookingDetail.paymentDetails.depositAmounts.balance === 0) {
          setBookingStates(successStates);
          setBookingState(bookingStatusList.success);
        }
      } else if (bookingDetail.serviceItemType === serviceItemTypes.GC) {
        setBookingStates(doneState);
        setBookingState(bookingDetail.status);
      }

    }
  }, [bookingDetail]);

  const checkRefundTime = () => {
    let refundTime;
    const currentTime = new Date().valueOf();
    if (bookingDetail && bookingDetail.paymentDetails.depositDetails.refundStatus === true || bookingDetail.paymentDetails.depositDetails.refundStatus === 'true') {
      if (bookingDetail.paymentDetails.depositDetails.period === 'hrs' && bookingDetail.paymentDetails.depositDetails.timeAdvanceValue) {
        refundTime = moment(bookingDetail.start).add(-bookingDetail.paymentDetails.depositDetails.timeAdvanceValue, 'hours').valueOf();
      } else {
        refundTime = moment(bookingDetail.start).add(-bookingDetail.paymentDetails.depositDetails.timeAdvanceValue, 'days').valueOf();
      }
      console.log(refundTime, currentTime);
      if (currentTime < refundTime) {
        setIsRefund(true);
      } else {
        setIsRefund(false);
      }
    }
  };

  const handleStatusChange = () => {
    if (bookingState === 'cancel') {
      checkRefundTime();
      handleCancelClick('button');
    } else if (bookingState === bookingStatusList.inProgress) {
      handleCancelClick('button', bookingStatusList.inProgress);
    } else if (bookingState === 'checkin') {
      handleCheckIn(bookingDetail);
    } else {
      handleUpdateStatus();
    }
  };

  const isValidCheckin = (data) => {
    if (data && (data.outletId === outletId && data.status === bookingStatusList.success && !data.checkIn)) {
      return true;
    } else {
      return false;
    }
  };

  const showMessage = (data) => {
    if (data && (data.status === bookingStatusList.success || data.status === bookingStatusList.done)) {
      return false;
    }
    return true;
  };

  const showHonorAndAge = (type?: number) => {
    let honor = planQuestions && planQuestions.length && planQuestions.find((pq: any) => pq.type === 1);
    let age = planQuestions && planQuestions.length && planQuestions.find((pq: any) => pq.type === 2);
    if (bookingDetail.customerDetails.guestHonorName || bookingDetail.customerDetails.guestHonorAge || honor || age) {
      if (!type) {
        return true;
      } else if (type === 1 && (bookingDetail.customerDetails.guestHonorName || honor)) {
        return bookingDetail.customerDetails.guestHonorName !== undefined ? bookingDetail.customerDetails.guestHonorName : honor.answer;
      } else if (type === 2 && (bookingDetail.customerDetails.guestHonorAge || age)) {
        return bookingDetail.customerDetails.guestHonorAge !== undefined ? bookingDetail.customerDetails.guestHonorAge : age.answer;
      }
    }
    return false;
  }

  return (
    <>
      <ConfirmDialogNew
        cancelText="No, Don't Cancel it"
        color="error"
        okText="Yes, Cancel it"
        open={openDialog}
        title="Cancel Reservation"
        handleClose={() => { setOpenDialog(false) }}
        handleOk={() => { setOpenDialog(true); handleCancel(true); }}
      >
        <Box width="430px">
          <Typography variant="h6" color="textPrimary" >{t(`warningMsg`)}</Typography>
        </Box>
      </ConfirmDialogNew>
      <Grid container md={12} xs={12}>
        <Grid item md={5} xs={6}>
          <Typography
            variant="body2"
            color="textSecondary"
            sx={{ mt: 2, mx: 2 }}
          >
            {bookingDetail.bookingId ? "Booking Id" : "Wait Id"}
          </Typography>
        </Grid>
        {bookingDetail && bookingDetail.serviceConfigId && isCalendar ? (
          <Grid
            item
            md={7}
            xs={6}
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'center',
              // mt: 2,
              // mr: 4
            }}
          >
            {/* <Typography
                variant="body2"
                color="primary"
                sx={{ mr: 2, mt: 1 }}
              >
                {`Status - ${status}`}
              </Typography> */}
            <Button
              onClick={() => { setOpenDialog(true) }}
              variant='text'
              sx={{ color: 'red', mr: 2, mt: 1 }}
              type='button'
            >
              Cancel Booking
            </Button>
            {/** More Booking Oparions dropdown menu */}
            {/* <BookingMenu handleCancel={handleCancel} /> */}
            {/** More Booking Oparions dropdown menu */}
          </Grid>
        ) : null}
      </Grid>
      {currentTab === "booking" ? (
        <>
          <Grid container spacing={1} xs={12} sx={{ pr: 4, pl: 2 }}>
            <Grid item md={12} xs={12}>
              <TextField
                fullWidth
                defaultValue={
                  bookingDetail.bookingId
                    ? bookingDetail.bookingId
                    : bookingDetail.waitId
                }
                name="id"
                variant="standard"
                disabled
              />
            </Grid>
            {showHonorAndAge() && (
              <>
                <Grid item md={6} xs={6} sx={{ mt: 2 }}>
                  <TextField
                    // fullWidth
                    autoComplete="off"
                    label="Guest Honor Name"
                    name="guestHonorName"
                    value={showHonorAndAge(1)}
                    variant="standard"
                    disabled={bookingId !== ""}
                  />
                </Grid>
                <Grid item md={6} xs={6} sx={{ mt: 2 }}>
                  <TextField
                    // fullWidth
                    autoComplete="off"
                    label="Guest Honor Age or DOB"
                    name="guestHonorAge"
                    // type="number"
                    value={showHonorAndAge(2)}
                    variant="standard"
                    disabled={bookingId !== ""}
                  />
                </Grid>
              </>
            )}
            <Grid item md={6} xs={6} sx={{ mt: 2 }}>
              <TextField
                // fullWidth
                autoComplete="off"
                label="Customer Name"
                name="name"
                value={bookingDetail.customerDetails.name}
                variant="standard"
                disabled={bookingId !== ""}
              />
            </Grid>
            <Grid item md={6} xs={6} sx={{ mt: 2 }}>
              <TextField
                autoComplete="off"
                label="Contact Number"
                name={edit ? "phone" : "bookingPhone"}
                value={bookingDetail.customerDetails.phone}
                variant="standard"
                disabled={bookingId !== ""}
              />
            </Grid>
            <Grid item md={12} xs={12} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                variant="standard"
                autoComplete="off"
                label="Email ID"
                name={edit ? "email" : "bookingEmail"}
                value={bookingDetail.customerDetails.email}
                disabled={bookingId !== ""}
              />
            </Grid>
          </Grid>
          <Grid item md={8} sx={{ mt: 3 }}>
            <Typography
              sx={{ m: 2, mb: 0, fontWeight: "bold" }}
              variant="body2"
              color="textPrimary"
            >
              Booking Detail
            </Typography>
          </Grid>
          {bookingDetail && Object.keys(bookingDetail).length ? (
            <>
              <BookingInfo
                currentTab={currentTab}
                availableResources={availableResources}
                handleProceedClick={handleProceedClick}
                isFormSubmitted={isFormSubmitted}
                edit={edit}
                booking={bookingDetail}
                currentVenue={currentVenue}
                selectedTheme={selectedTheme}
                serviceCat={serviceCat}
                handleChipClick={handleChipClick}
                venueResources={venueResources}
                handleUpdateReservation={handleUpdateReservation}
                getReservationDetails={getReservationDetails}
                isCalendar={isCalendar}
                planQuestions={planQuestions}
              />
            </>
          ) : null}
          {isCalendar ? <Divider flexItem sx={{ mb: 2 }} /> : null}
          {bookingDetail && isCalendar ? (
            <>
              <Grid textAlign="center" md={12} sx={{ px: 2 }}>
                <TextField
                  fullWidth
                  label=""
                  name="status"
                  onChange={(e) => setBookingState(e.target.value)}
                  select
                  className="bz-state-selector"
                  disabled={
                    bookingDetail.status === bookingStatusList.wait ||
                    bookingDetail.status === bookingStatusList.done
                  }
                  SelectProps={{ native: true }}
                  value={bookingState}
                  variant="outlined"
                  style={{ textAlign: "center" }}
                >
                  {bookingDetail && !bookingDetail.serviceConfigId
                    ? addonBookingState &&
                    addonBookingState.map((status) => (
                      <option key={status.value} value={status.value}>
                        {status.key}
                      </option>
                    ))
                    : bookingStates &&
                    bookingStates.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                        disabled={
                          status.value === "checkin" && bookingDetail.checkIn
                        }
                      >
                        {status.key}
                      </option>
                    ))}
                </TextField>
              </Grid>
              {bookingDetail &&
                Object.keys(bookingDetail).length &&
                bookingDetail.serviceConfigId ? (
                <>
                  <Grid textAlign="center" sx={{ m: 2 }}>
                    <LoadingButton
                      sx={{ width: "100%" }}
                      color="primary"
                      size="medium"
                      variant="contained"
                      type="button"
                      disabled={
                        bookingDetail.status === bookingStatusList.wait ||
                        bookingDetail.status === bookingStatusList.done
                      }
                      pending={
                        isFormSubmitted === "status" ||
                        isFormSubmitted === "checkin"
                      }
                      // onClick={() => handleCancelClick('button')}
                      onClick={handleStatusChange}
                    >
                      Submit
                    </LoadingButton>
                  </Grid>
                  {/* <Grid textAlign="center" sx={{ m: 2 }}>
                    <LoadingButton
                      sx={{ width: "100%" }}
                      color="secondary"
                      size="medium"
                      variant="contained"
                      type="button"
                      disabled={
                        bookingDetail.status === bookingStatusList.wait ||
                        bookingDetail.status === bookingStatusList.done
                      }
                      pending={isFormSubmitted === "cancel"}
                      onClick={() => handleCancelClick('button')}
                    // onClick={handleStatusChange}
                    >
                      Cancel Booking
                    </LoadingButton>
                  </Grid> */}
                </>
              ) : (
                <Grid textAlign="center" sx={{ m: 2 }}>
                  <LoadingButton
                    sx={{ width: "100%" }}
                    color="primary"
                    size="medium"
                    variant="contained"
                    type="button"
                    onClick={() => onStepperClose()}
                  >
                    Close
                  </LoadingButton>
                </Grid>
              )}{" "}
            </>
          ) : null}
          {!isCalendar ? (
            <Grid
              container
              xs={12}
              md={12}
              sx={{ position: "fixed", bottom: '2px', bgcolor: 'background.paper' }}
            >
              <Divider />
              <Grid xs={12} sx={{ p: 1 }}>
                <Typography color="textSecondary" variant="body2">
                  {showMessage(bookingDetail) ? "Please complete the payment to checkin." : ""}
                </Typography>
              </Grid>
              <Grid xs={6} sx={{ pl: 1 }}>
                <LoadingButton
                  sx={{ width: "90%" }}
                  color="primary"
                  size="medium"
                  variant="contained"
                  type="button"
                  disabled={!isValidCheckin(bookingDetail)}
                  pending={isCheckin}
                  // onClick={() => handleCancelClick('button')}
                  onClick={() => handleCheckIn(bookingDetail)}
                >
                  {bookingDetail.checkIn ? "Checked-in" : "Check in"}
                </LoadingButton>
              </Grid>
              <Grid xs={6} sx={{ pl: 1 }}>
                <LoadingButton
                  sx={{ width: "90%" }}
                  color="primary"
                  size="medium"
                  variant="outlined"
                  type="button"
                  onClick={() => onStepperClose()}
                >
                  Cancel
                </LoadingButton>
              </Grid>
            </Grid>
          ) : null}
        </>
      ) : null}
    </>
  );
};

export default BookingSummary;