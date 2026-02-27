import { Box, Button, Divider, Grid, TextField, Typography } from "@material-ui/core";
import { LoadingButton } from "@material-ui/lab";
import React, { FC, useEffect, useState, useCallback } from "react";
import { Asf } from "src/services";
import { useSnackbar } from "notistack";
import useSettings from "src/hooks/useSettings";
import { dollarSymbol, formatPrice, serviceFeeRequestForPromo } from "./PayUtils";
import { useDispatch, useSelector } from 'src/store';
import { setPromoDetails, setBookingDetail } from "src/slices/calendar";
import { setTipAmount, setCurrentTip, setPayableAmount,  } from "src/slices/payment";
import { Utils } from "src/services/Utils";
import IconButtonWithText from "src/components/common/IconButtonText";
import { ConfirmDialogNew } from "src/components/common";

interface PromoCodeProps {
  booking: any;
  editBooking: boolean;
  updateBookingDetails: (any) => void;
  showPaymentGateway: boolean;
  customerValues: any;
  updatePromoStatus: (boolean) => void;
  isFullPay: boolean;
  setPayableAmount: any;
};

const PromoCodePricing: FC<PromoCodeProps> = (props: PromoCodeProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const { settings } = useSettings();
  const dispatch = useDispatch();
  const { promoDetails } = useSelector((state) => state.calendar);
  const { isCurrentSplit, isCurrentTip, tipAmount } = useSelector((state) => state.payment);
  const { booking, updateBookingDetails, editBooking, showPaymentGateway, customerValues, updatePromoStatus, isFullPay, setPayableAmount } = props;
  const [promoCode, setPromoCode] = useState<string>("");
  const [showPromoForm, setShowPromoForm] = useState<boolean>(false);
  const [promoErrorMsg, setPromoErrorMsg] = useState<string>("");
  const [isPromoApplied, setIsPromoApplied] = useState<boolean>(false);
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [promoMap, setPromoMap] = useState<any>();
  const [promoResponse, setPromoResponse] = useState<any>([]);
  const [openDialog, setOpenDialog] = useState<boolean>(false);

  useEffect(() => {
    if (booking && booking.paymentDetails && booking.paymentDetails.depositAmounts && booking.paymentDetails.depositAmounts.promoAppliedStatus) {
      updatePromoDetails(booking);
    }
  }, [booking]);

  useEffect(() => {
    console.log(promoDetails);
  }, [promoDetails]);

  useEffect(() => {
    let promo = JSON.parse(JSON.stringify(promoDetails));
    promo.isPromoApplied = isPromoApplied;
    dispatch(setPromoDetails(promo));
  }, [isPromoApplied])

  // this function is to update the promo redux with latest promo values
  const updatePromoDetails = (booking: any) => {
    let promo = JSON.parse(JSON.stringify(promoDetails));
    promo.isPromoApplied = true;
    promo.promoCode = booking.paymentDetails.depositAmounts.promoDetails && booking.paymentDetails.depositAmounts.promoDetails.appliedCode;
    promo.discountApplied = booking.paymentDetails.depositAmounts.discountAmount;
    setIsPromoApplied(true);
    setPromoCode(booking.paymentDetails.depositAmounts.promoDetails && booking.paymentDetails.depositAmounts.promoDetails.appliedCode);
    dispatch(setPromoDetails(promo));
  };

  // this function is to handle promo validation
  const invalidPromo = async () => {
    handleResetPromo();
    setPromoErrorMsg("");
  };

  // this function is to handle click on remove promo
  const handleRemovePromoClick = () => {
    const promo = JSON.parse(JSON.stringify(promoDetails));
    promo.isPromoApplied = false;
    promo.isCurrentlyApplied = false;
    dispatch(setPromoDetails(promo));
    invalidPromo();
  };

  const handlePromoCodeValue = (event) => {
    promoDetails.promoCode = event.currentTarget.value;
    setPromoDetails(promoDetails);
  };

  // handle apply promo click
  const onPromoClick = () => {
    // check if tip is currently applied, show popup to remove tip or continue without promo
    if (isCurrentTip) {
      setOpenDialog(true);
    } else {
      const promo = Utils.copy(promoDetails);
      promo.isApplyingPromo = true;
      dispatch(setPromoDetails(promo));
      setShowPromoForm(true);
    }
  }

  // apply promo API
  const handleApplyPromo = async (response: any, payDetails: any) => {
    setIsLoading(true);
    try {
      let applyPromoReq = {
        businessId: booking.businessId,
        customerDetails: {
          email: customerValues.email,
          name: customerValues.name,
          phoneNo: customerValues.phone
        },
        bookingId: booking.bookingId ? booking.bookingId : "",
        waitId: booking.waitId ? booking.waitId : "",
        outletId: booking.outletId,
        itemId: booking.itemId,
        promoId: response.serviceFeeDetails[0].depositAmounts.promoDetails.promoId,
        promoDetails: response.serviceFeeDetails[0].depositAmounts.promoDetails,
        paymentDetails: payDetails,
        region: booking.region,
        bknTimestamp: booking.bknTimestamp ? booking.bknTimestamp : booking.start,
        date: booking.date,
        start: booking.start
        // promoCode:response.serviceFeeDetails[0].depositAmounts.promoDetails.appliedCode[0]
      }
      let promoMap = await Asf.user.applyPromoMap(applyPromoReq)
      if (promoMap.status === 200) {
        let data = {
          promoId: response.serviceFeeDetails[0].depositAmounts.promoDetails.promoId,
          outletId: booking.outletId,
          businessId: booking.businessId,
          isPromoUsedId: promoMap.isPromoUsedId,
          paymentDetails: payDetails,
          itemId: booking.itemId
        }
        setPromoMap(data);
        let promo = JSON.parse(JSON.stringify(promoDetails));
        promo.isCurrentlyApplied = true;
        promo.isApplyingPromo = false;
        dispatch(setPromoDetails(promo));
        dispatch(setBookingDetail({ ...booking, paymentDetails: payDetails }));
      }
      enqueueSnackbar(response && "Promo Code has been applied successfully!", {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "success",
      });
      setIsPromoApplied(true);
      setShowPromoForm(false);
      updatePromoStatus(true);
    } catch (error) {
      console.log("error", error);
    }
    setIsLoading(false);
  };

  // remove promo API
  const removePromoMap = async (response?: any) => {
    try {
      let req: any;
      // let details = payDetails ? payDetails : booking.paymentDetails;
      req = promoMap;
      req.region = booking.region;
      let response = await Asf.user.removePromoMap(req);
      promoDetails.promoApplied = false;
      promoDetails.promoCode = "";
      setPromoDetails(promoDetails);
    } catch (error) {
      console.log('error', error);
    }
  }

  // this function is to handle promo-remove from booking
  const handleRemovePromo = () => {
    let promo = JSON.parse(JSON.stringify(promoDetails));
    promo.isCurrentlyApplied = false;
    promo.isApplyingPromo = false;
    dispatch(setPromoDetails(promo));
    setPromoCode('');
    setIsPromoApplied(false);
    setShowPromoForm(false);
    getServiceFee(true);
  };

  // this function is to reset promo before applying
  const handleResetPromo = () => {
    let promo = Utils.copy(promoDetails);
    promo.isApplyingPromo = false;
    dispatch(setPromoDetails(promo));
    setShowPromoForm(false);
  }

  // service fee API
  const getServiceFee = async (isRemovePromo?: boolean) => {
    setIsLoading(true);
    try {
      let response;
      // let req = serviceFeeRequestForPromo(booking, promoCode, isPromoApplied, customerValues);
      let req = Utils.getFeeCalData(booking, isRemovePromo ? '' : promoCode, booking.customerDetails);
      if (isRemovePromo) {
        req.isRemovePromo = true;
        delete req.items[0].isExtraGuest; // causing promo to apply again
      }
      console.log('req', req);
      response = await Asf.user.getServiceFeeDetail(req);
      setPromoResponse(response.serviceFeeDetails[0]);

      // updating booking with latest payment details
      const serviceDetail = response.serviceFeeDetails[0];
      let payDetails = booking.paymentDetails;
      payDetails = { ...payDetails, depositAmounts: serviceDetail.depositAmounts, processingFeeDetails: serviceDetail.processingFeeDetails, giftCardDetails: [] };
      updateBookingDetails({ ...booking, paymentDetails: payDetails });

      // check for apply promo API
      if (!editBooking && response.serviceFeeDetails[0].depositAmounts.promoAppliedStatus) {
        handleApplyPromo(response, payDetails);
      }
    } catch (error) {
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
      setPromoErrorMsg(error.message);
      console.log("Errors", error);
    }
    setIsLoading(false);
  };

  const handleRemoveTipOnPromo = () => {
    const temp = JSON.parse(JSON.stringify(booking));
    temp.paymentDetails.depositAmounts.tip = 0;
    temp.paymentDetails.depositAmounts.tipTotal = 0;
    temp.paymentDetails.depositAmounts.tipIncluded = false;
    temp.paymentDetails.depositAmounts.grandTotalWTip = temp.paymentDetails.depositAmounts.bookingTotal;
    temp.paymentDetails.depositAmounts.grandTotalWAddonWTip = temp.paymentDetails.depositAmounts.grandTotalWAddonWTip - tipAmount;
    temp.paymentDetails.depositAmounts.paymentAmount = temp.paymentDetails.depositAmounts.paymentAmount - tipAmount;

    setPayableAmount(temp.paymentDetails.depositAmounts.paymentAmount);
    updateBookingDetails(temp);
    dispatch(setTipAmount(0));
    dispatch(setCurrentTip(false));

    // close the dialog box and show promo apply UI
    setOpenDialog(false);
    setShowPromoForm(true);
  };

  return (
    // promo code UI
    <>
      <ConfirmDialogNew
        title="Apply Promo on Tip"
        okText="Confirm"
        cancelText="Cancel"
        open={openDialog}
        handleClose={() => setOpenDialog(false)}
        handleOk={() => handleRemoveTipOnPromo()}
        isLoading={isLoading}
      >
        <div>
          <Typography>Once you apply promo code, tip will be removed!</Typography>
        </div>
        <div>
          <Typography>Do you want to continue?</Typography>
        </div>
      </ConfirmDialogNew>
      {isPromoApplied && promoDetails.isCurrentlyApplied && !showPaymentGateway ? (
        <Box sx={{ mb: 4, mt: '16px', mx: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1 }}>
          <Grid container spacing={1} md={12}>
            <Grid item md sm={8}>
              <Typography
                sx={{ mt: 1, }}
                variant="body2"
                color="textPrimary"

              >
                Promo Code "{promoCode}"
              </Typography>
            </Grid>
            <Grid item md sm={4}>
              <Typography sx={{ mx: 2, mt: 1, float: "right" }} color="textPrimary">
                {dollarSymbol}{formatPrice(booking.paymentDetails.depositAmounts.maxDiscountApplied ? booking.paymentDetails.depositAmounts.maxDiscountApplied : promoResponse.depositAmounts.maxDiscountApplied)}
              </Typography>
            </Grid>
          </Grid>
          <Grid item md={12}>
            <Typography variant="body2" color="textSecondary" sx={{ fontStyle: "italic" }}>(Applied Successfully)</Typography>
          </Grid>
          {!booking.paymentDetails.status || (!editBooking && booking.paymentDetails.depositDetails.upfrontDepositAmount === 0) ?
            <Grid item md>
              <Button
                variant="contained"
                size="small"
                type="button"
                onClick={() => handleRemovePromo()}
                sx={{ mx: 2, mt: 2, mr: 0, textAlign: "right" }}>
                Remove
              </Button>
            </Grid>
            : null}
        </Box>
      ) : null}
      {!editBooking ?
        <>
          {!isPromoApplied && !showPromoForm ?
            // <Box sx={{ m: 1 }}>
            //   <Button
            //     variant="text"
            //     type="button"
            //     onClick={() => { setShowPromoForm(true) }}
            //     size="large"
            //     disabled={isCurrentSplit}
            //   >
            //     Have a Promo Code?
            //   </Button>
            // </Box>

            <IconButtonWithText label="Promo" handleClick={() => onPromoClick()} icon="promo" disabled={isCurrentSplit} />
            : null}
          {showPromoForm && (!booking.paymentDetails.status || (booking.paymentDetails.status && !editBooking && booking.paymentDetails.depositDetails.upfrontDepositAmount === 0)) ? (
            <Box sx={{ mb: 1, mt: '16px', mx: 2, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', p: 1 }}>
              <Grid item sx={{ mx: 2, mt: 2 }}>
                <Typography
                  variant="body1"
                  color="textPrimary"
                >
                  Apply Promotion or Voucher Code
                </Typography>
              </Grid>
              <Grid container md={10} sx={{ ml: 2 }}>
                <Grid item md={12} sm={12} sx={{ my: 2, mx: 0 }}>
                  <TextField
                    fullWidth
                    placeholder="Enter Code"
                    onChange={(event) => setPromoCode(event.currentTarget.value)}
                  />
                </Grid>
                {!promoErrorMsg ? (
                  <>
                    <Grid item md={6} sm={6} sx={{ pr: 1, mb: 2 }} >
                      <LoadingButton
                        fullWidth
                        variant="contained"
                        type="button"
                        onClick={() => getServiceFee()}
                        pending={isLoading}
                        disabled={!promoCode}
                        // sx={{ width: "100px" }}
                      >
                        Apply
                      </LoadingButton>
                    </Grid>
                    <Grid item md={6} sm={6} sx={{ pl: 1, mb: 2 }} >
                      <LoadingButton
                        fullWidth
                        variant="contained"
                        type="button"
                        onClick={() => handleResetPromo()}
                        pending={isLoading}
                        // sx={{ width: "100px" }}
                      >
                        Cancel
                      </LoadingButton>
                    </Grid>
                  </>
                ) : (
                  <>
                    <Grid item md={3} sm={3} sx={{ mt: 0, mr: 0 }}>
                      <Button
                        variant="text"
                        size="small"
                        type="button"
                        onClick={() => handleRemovePromoClick()}
                        sx={{ mt: 3 }}
                      >
                        Remove
                      </Button>
                    </Grid>
                    <Typography
                      variant="body1"
                      color="error"
                      fontStyle="italic"
                      sx={{ ml: 3 }}
                    >
                      {promoErrorMsg}
                    </Typography>
                  </>
                )}
              </Grid>
            </Box>
          ) : null}
          {showPromoForm ? (
            <Divider sx={{ mt: 1 }} />
          ) : null}
        </>
        : null}
    </>
  );
};

export default PromoCodePricing;