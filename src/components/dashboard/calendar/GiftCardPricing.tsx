import { Box, Button, Grid, TextField, Typography } from "@material-ui/core";
import { LoadingButton } from "@material-ui/lab";
import React, { FC, useEffect, useState, useCallback } from "react";
import { Asf } from "src/services";
import { formatPrice } from "./PayUtils";
import { useDispatch, useSelector } from 'src/store';
import { setGCDetails } from "src/slices/calendar";
import { useTranslation } from "react-i18next";
import { Utils } from "src/services/Utils";
import { bookingStatusList, defaultGC } from "src/constants";
import { useSnackbar } from "notistack";
import BookingDetail from "src/pages/bookings/BookingDetail";
import IconButtonWithText from "src/components/common/IconButtonText";

interface GiftCardProps {
  booking: any;
  updateBookingDetails: (any) => void;
  editBooking: boolean;
  selectedTheme: string;
  setConfirmPay?: any;
  isFullPay?: any;
  handleAllowPayment: any;
};



const GiftCardPricing: FC<GiftCardProps> = (props: GiftCardProps) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { gcDetails, isIpad, isMobile } = useSelector((state) => state.calendar);
  const { isCurrentSplit, isCurrentTip, tipAmount } = useSelector((state) => state.payment);
  const { booking, updateBookingDetails, editBooking, selectedTheme, setConfirmPay, isFullPay, handleAllowPayment } = props;
  const [isApplyGC, setIsApplyGC] = useState(false);
  const [giftCardCode, setGiftCardCode] = useState<string>("");
  const [giftCardValue, setGiftCardValue] = useState<any>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    console.log('gcDetails', gcDetails);
    if (booking && booking.paymentDetails && (!booking.paymentDetails.giftCardDetails || !booking.paymentDetails.giftCardDetails.length)) {
      resetGCData();
    }
  }, [booking]);

  useEffect(() => {
    if (gcDetails && gcDetails.isGCApplied) {
      setIsApplyGC(true);
    }
  }, [])

  // this function is to reset gc details
  const resetGCData = () => {
    dispatch(setGCDetails(defaultGC));
    setGiftCardCode("");
    setGiftCardValue("");
    setIsApplyGC(false);
  };

  // this function is to update the payment details in the booking data
  const updateBookingData = (serviceDetail: any) => {
    let payDetails = booking.paymentDetails;
    payDetails = { ...payDetails, depositAmounts: serviceDetail.depositAmounts, processingFeeDetails: serviceDetail.processingFeeDetails, giftCardDetails: serviceDetail.giftCardDetails, isGiftCardApplied: serviceDetail.isGiftCardApplied };
    updateBookingDetails({ ...booking, paymentDetails: payDetails });
    if (serviceDetail.depositAmounts.paymentAmount === 0) {
      setConfirmPay(true);
    }
  };

  // set gc redeem amount
  const setGCValue = (val: number | string, gc?: any) => {
    let price;
    if (editBooking && !booking.paymentDetails.status && booking.status === bookingStatusList.holding) {
      price = booking.paymentDetails.depositAmounts.paymentAmount;
    } else if (editBooking && !isCurrentTip) {
      price = booking.paymentDetails.depositAmounts.balance;
    } else if (editBooking && isCurrentTip) {
      price = booking.paymentDetails.depositAmounts.paymentAmount + tipAmount;
    } else {
      price = booking.paymentDetails.depositAmounts.paymentAmount;
    }
    if (price < val) {
      setError('Gift card amount is more than payable amount');
      enqueueSnackbar('Gift card amount is more than payable amount', {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
      return;
    } else {
      setError('');
    }
    let gcUpdates = gc ? gc : gcDetails;
    const temp = JSON.parse(JSON.stringify(gcUpdates));
    temp.redeemAmount = val;
    setGiftCardValue(val);
    dispatch(setGCDetails(temp));
  };

  // this API is to check gift card validity
  const checkValidGC = async () => {
    setIsLoading(true);
    const temp = JSON.parse(JSON.stringify(gcDetails));
    try {
      let fetchGiftCardReq = {
        businessId: booking.businessId,
        outletId: booking.outletId,
        giftCardCode: giftCardCode
      }
      let response = await Asf.user.checkGiftCard(fetchGiftCardReq);
      console.log('validGiftCard', response)
      let giftCard = response.giftCardDetails
      if (response.status === 200) {
        temp.details = giftCard;
        temp.isValid = true;
        temp.availableBalance = giftCard.transactions[0].availableValue;
        temp.gcCode = giftCardCode;
      } else {
        temp.isError = true;
      }
    } catch (error) {
      console.log("error", error);
      temp.isError = true;
    }
    dispatch(setGCDetails(temp));
    setIsLoading(false);
  };

  // this API is to apply GC to the booking
  const handleApplyGiftCard = async () => {
    try {
      setError('');
      let request = Utils.getFeeCalData(booking, '', booking.customerDetails, giftCardCode, giftCardValue, 1);
      if (editBooking) {
        request.edit = editBooking;
      }
      if (booking && booking.status === bookingStatusList.holding && Utils.getBoolean(booking.paymentDetails.depositDetails.upfrontDepositStatus) && booking.paymentDetails.depositAmounts.paidAmount === 0) {
        request.upfrontGc = true;
      }
      // if applying tip before applying gc, include tip in balance in apply GC payload : Bug 1951
      if (booking && booking.paymentDetails && isCurrentTip) {
        const depAmounts = booking.paymentDetails.depositAmounts;
        if (depAmounts.paidAmount > 0 && depAmounts.balance > 0 && !!tipAmount) {
          request.items[0].depositAmounts.balance = depAmounts.balance + tipAmount;
        }
      }
      // if applying tip before applying gc, include tip in balance in apply GC payload : Bug 1951

      let response = await Asf.user.applyGiftCard(request);
      // API Call
      if (response && response.status && response.status === 200) {
        let serviceDetail = Utils.copy(response.serviceFeeDetails[0]);
        const gData = serviceDetail.giftCardDetails && serviceDetail.giftCardDetails.find((gift: any) => gift.giftCardCode === giftCardCode);
        if (gData) {
          dispatch(setGCDetails({ ...gcDetails, isGCApplied: serviceDetail.depositAmounts.isGiftCardApplied, redeemAmount: request.giftCardAmount, gcCode: giftCardCode, isCurrentlyApplied: true, isApplyingGC: false }));
          // if applying tip before applying gc, tip is included in paymentAmount in response
          // if (isCurrentTip) {
          //   serviceDetail.depositAmounts.paymentAmount = serviceDetail.depositAmounts.paymentAmount + tipAmount;
          // }
          // if applying tip before applying gc, tip is included in paymentAmount in response
          updateBookingData({ ...serviceDetail, isGiftCardApplied: true });
          if (request.items[0].depositAmounts.paymentAmount === gData.redeemedAmount) {
            handleAllowPayment(true);
          }
        }

      }
    } catch (error) {
      console.log('error', error);
      enqueueSnackbar(error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  };

  // this API is to remove GC from the booking
  const handleRemoveGiftCard = async () => {
    try {
      let request = Utils.getFeeCalData(booking, '', booking.customerDetails, giftCardCode, giftCardValue, 1);
      if (editBooking) {
        request.edit = true;
      }
      let response = await Asf.user.removeGiftCard(request);
      // API Call
      if (response && response.status && response.status === 200) {
        resetGCData();
        const serviceDetail = response.serviceFeeDetails[0];
        updateBookingData(serviceDetail);
      }
    } catch (error) {
      console.log('error', error);
      resetGCData();
    }
  };

  const enableGC = () => {
    if (!isFullPay && !editBooking && booking && booking.paymentDetails && booking.paymentDetails.depositDetails.upfrontDepositAmount === 0 && booking.paymentDetails.depositDetails.upfrontDepositStatus) {
      return false;
    }
    if (!isApplyGC) {
      return true;
    }
  }

  const handleGCCode = ({ target: { value } }) => {
    if (!value) {
      let updatedGC = {
        ...gcDetails,
        isError: false,
      }
      setGCValue('', updatedGC);
    }
    setGiftCardCode(value);
  }

  const handleGCClick = () => {
    let gc = Utils.copy(gcDetails);
    gc.isApplyingGC = true;
    dispatch(setGCDetails(gc));
    setIsApplyGC(true);
  }

  return (
    // gift card UI
    <>
      {/* <Box sx={{ m: 1 }}> */}
      {enableGC() ? (<>
        {/* <Button
            variant="text"
            type="button"
            onClick={() => setIsApplyGC(true)}
            disabled={isCurrentSplit}
            size="large"
          >
            Pay Via Gift Card
          </Button> */}
        <IconButtonWithText label="Gift Card" handleClick={() => handleGCClick()} icon="gc" disabled={isCurrentSplit} />
      </>) : null}
      {/* </Box> */}
      {isApplyGC && gcDetails && !gcDetails.isGCApplied ?
        <Box sx={{ mb: 1, mt: '16px', mx: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1 }}>
          <Grid container md={10} sx={{ ml: 2 }}>
            <Grid item md={12} sm={12} sx={{ mt: 2 }}>
              <Typography
                variant="body1"
                color="textPrimary"
              >
                Apply Gift Card
              </Typography>
            </Grid>
            <Grid item md={12} sm={12} sx={{ m: 2, ml: 0 }}>
              <TextField
                fullWidth
                onChange={handleGCCode}
                variant="outlined"
                placeholder="Enter Gift Card Code"
                name="giftcardCode"
                value={giftCardCode}
              />
              {!gcDetails.isError ? <>
                {gcDetails.availableBalance !== '' ? <Typography sx={{ mx: 2, fontSize: '0.8rem' }}>Available Balance - ${gcDetails.availableBalance}</Typography> : <Button
                  variant="text"
                  type="button"
                  onClick={() => checkValidGC()}
                >
                  Check Balance
                </Button>}
              </> : <Typography sx={{ mx: 2, mt: 1, }} color="danger">{t('invalid')}</Typography>
              }
            </Grid>
            {isIpad ?
              <Grid item md={3} sm={3} sx={{ mt: isMobile || isIpad ? 1 : 0 }}>
                <LoadingButton
                  fullWidth
                  type="button"
                  variant="contained"
                  size="small"
                  disabled={giftCardValue === 0 || !!error}
                  onClick={() => handleApplyGiftCard()}
                  sx={{ mx: 2, mt: 2, mr: 0 }}>
                  Apply
                </LoadingButton>
              </Grid>
              : null}
            <Grid item md={12} sm={12}>
              <TextField
                fullWidth
                onChange={(event) => { setGCValue(event.target.value) }}
                variant="outlined"
                type="number"
                label="Enter a Value To Redeem $"
                name="giftCardValue"
                value={giftCardValue}
              >
              </TextField>
              {editBooking && booking.paymentDetails.status ? (
                <Typography variant="body2" color="textPrimary" sx={{ mx: 2, fontSize: '0.8rem' }}>Max Applicable Amount - ${formatPrice(!isCurrentTip ? booking.paymentDetails.depositAmounts.balance : (booking.paymentDetails.depositAmounts.paymentAmount + (tipAmount ? tipAmount : 0)))}</Typography>
              ) : (
                <Typography variant="body2" color="textPrimary" sx={{ mx: 2, fontSize: '0.8rem' }}>Max Applicable Amount - ${formatPrice(booking.paymentDetails.depositAmounts.paymentAmount)}</Typography>
              )}
            </Grid>
            {!isIpad && <Grid item md={6} sx={{ pr: 1 }}>
              <LoadingButton
                fullWidth
                type="button"
                variant="contained"
                // size="small"
                disabled={giftCardValue === 0 || !!error}
                onClick={() => handleApplyGiftCard()}
                sx={{ my: 2 }}>
                Apply
              </LoadingButton>
            </Grid>}
            <Grid item md={6} sm={6} sx={{ ml: isIpad ? 2 : 0, pl: 1 }}>
              <Button
                fullWidth
                type="button"
                variant="contained"
                // size="small"
                onClick={resetGCData}
                sx={{ my: 2 }}>
                Cancel
              </Button>
            </Grid>
          </Grid>
        </Box> : null
      }
      {gcDetails && gcDetails.isGCApplied && booking && booking.paymentDetails && booking.paymentDetails.giftCardDetails && gcDetails.isCurrentlyApplied ? (
        <Box sx={{ mb: 1, mt: '16px', mx: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1 }}>

          <Grid sx={{ mt: 1, }}>
            <Grid item md={12}>
              <Typography
                sx={{ mt: 1, }}
                variant="body2"
                color="textPrimary"
              >
                {`Gift Card Code - ${giftCardCode}`}
              </Typography>
            </Grid>
            {booking && booking.paymentDetails && booking.paymentDetails.giftCardDetails && booking.paymentDetails.giftCardDetails.length ?
              <>
                <Grid item md={12}>
                  <Typography variant="body2" color="textPrimary">Gift Card Available Value ${formatPrice(booking.paymentDetails.giftCardDetails[0] && booking.paymentDetails.giftCardDetails[0].giftCardValueAfterRedeem)}</Typography>
                </Grid>
                <Grid item md={12}>
                  <Typography variant="body2" color="textPrimary">Gift Card Reedemed Amount ${booking.paymentDetails.giftCardDetails[0] && booking.paymentDetails.giftCardDetails[0].redeemedAmount}</Typography>
                </Grid>
              </>
              : null}
            <Grid item md={12}>
              <Typography variant="body2" color="textPrimary">Remaining Amount to pay ${formatPrice(booking.paymentDetails.depositAmounts.paymentAmount)}</Typography>
            </Grid>
            <Grid item md={12}>
              <LoadingButton
                type="button"
                variant="contained"
                size="small"
                onClick={() => handleRemoveGiftCard()}
                sx={{ mx: 2, mt: 2, mr: 0 }}>
                Remove
              </LoadingButton>
            </Grid>
          </Grid>
        </Box>) : null
      }
    </>
  );
};

export default GiftCardPricing;