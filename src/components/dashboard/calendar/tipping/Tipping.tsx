import React, { useState } from "react";
import { Box, Button, Grid, TextField, Typography } from "@material-ui/core";
import { useDispatch, useSelector } from 'src/store';
import { setBookingDetail } from '../../../../slices/calendar';
import { setCurrentPerson, setCurrentTip, setSplitTipAmount, setTipAmount, setCurrentSplitTip, setSplitPayDetails } from "src/slices/payment";
import * as _ from "lodash";
import { Utils } from "src/services/Utils";

const defaultTips = [5, 10, 15, 20, 25];

const TippingPricing = (props: any) => {
  const dispatch = useDispatch();
  const { bookingDetail, promoDetails } = useSelector((state) => state.calendar);
  const { currentPerson, isCurrentSplit, splitPayDetails } = useSelector((state) => state.payment);
  const [tipPer, setTipPer] = useState<number>();
  const [showCustomTip, setShowCustomTip] = useState<boolean>(false);
  const [tipAmt, setTipAmt] = useState<number>();

  const isSplitCheck = () => {
    if (isCurrentSplit && currentPerson && Object.keys(currentPerson).length) {
      return true;
    } else {
      return false;
    }
  };

  const calculateTip = (index: number, type: string, value?: number) => {
    let tip;
    if (type === "per") {
      setShowCustomTip(false);
      const tipPercent = index === -1 ? 0 : defaultTips[index];
      // split-tip
      if (isSplitCheck()) {
        tip = (tipPercent * (currentPerson.prevSplitAmt ? currentPerson.prevSplitAmt : currentPerson.splitAmt)) / 100;
      }
      // promo
      else if (promoDetails.isPromoApplied) {
        tip = (tipPercent * bookingDetail.paymentDetails.depositAmounts.grandTotalWDiscount) / 100;
      }
      // normal case
      else {
        tip = (tipPercent * bookingDetail.paymentDetails.depositAmounts.grandTotalWAddon) / 100;
      }
      // format tip upto 2 decimal places
      tip = Utils.getRoundedPrice(tip, 2);
      setTipPer(tipPercent);
      setTipAmt(tip);
    } else if (type === "custom") {
      tip = value;
      setTipPer(undefined);
      setTipAmt(value);
    }
    // dispatch tipAmount redux
    if (isSplitCheck()) {
      dispatch(setSplitTipAmount(_.round(tip, 2)));
    } else {
      dispatch(setTipAmount(_.round(tip, 2)));
    }

    // dispatch split person redux with updated amounts
    if (isSplitCheck()) {
      const person1 = Utils.copy(currentPerson);
      // check for no tip //if tip added then remove; if tip not present, ignore
      if (type === "per" && index === -1 && person1.tip) {
        person1.amount = person1.amount - person1.tip;
        person1.splitAmt = person1.prevSplitAmt;
        delete person1.prevSplitAmt;
        delete person1.tip;
      // otherwise update currentperson with tip
      } else {
        person1.prevSplitAmt = person1.prevSplitAmt ? person1.prevSplitAmt : person1.splitAmt;
        person1.splitAmt = person1.prevSplitAmt + tip;
        person1.tip = tip;
      }

      dispatch(setCurrentPerson(person1));
    }
  };

  const getTipAmountForPercent = (tipPercent: number) => {
    let baseAmount;
  
    if (isSplitCheck()) {
      baseAmount = currentPerson.prevSplitAmt ?? currentPerson.splitAmt;
    } else if (promoDetails.isPromoApplied) {
      baseAmount = bookingDetail.paymentDetails.depositAmounts.grandTotalWDiscount;
    } else {
      baseAmount = bookingDetail.paymentDetails.depositAmounts.grandTotalWAddon;
    }
  
    const tip = (tipPercent * baseAmount) / 100;
    return Utils.getRoundedPrice(tip, 2);
  };
  
  const getDefaultTips = () => {
    let tips = [];
    for (let i = 0; i < defaultTips.length; i++) {
      tips.push(
        <Button
          sx={{ mt: "4px", mr: 2 }}
          onClick={() => {
            calculateTip(i, "per");
          }}
          variant={defaultTips[i] === tipPer ? "contained" : "outlined"}
          color="primary"
          style={{
            borderRadius: "6px",
            fontSize: "15.5px",
            height: "58px",
            fontWeight: "normal",
          }}
          type="button"
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Typography sx={{ fontSize: "18px" }}>
              {`${defaultTips[i]} %`}
            </Typography>
            <Typography variant="body2" sx={{ fontSize: "12px" }}>
              ${getTipAmountForPercent(defaultTips[i])}
            </Typography>
          </Box>
        </Button>
      );
    }
    if (tips.length > 1) {
      return tips;
    }
  };

  return (
    <div>
      <Grid sx={{ width: '100%', overflowX: 'auto', whiteSpace: 'nowrap' }}>
        <Grid item sx={{ mx: 2 }}>
          <Typography variant="body1" color="textPrimary">
            Do you want to add Tip?
          </Typography>
        </Grid>
        <Box sx={{ my: 1, ml: 2 }}>
          {getDefaultTips()}
        </Box>
      </Grid>
      <Grid container md={12} sm={12} xs={12} spacing={2} sx={{ pl: 2 }}>
        <Grid item md={6} sm={6} xs={6}>
          {!showCustomTip ?
            <Button
              fullWidth
              sx={{ mt: '4px' }}
              onClick={() => { { setShowCustomTip(true); setTipPer(undefined) } }}
              variant='outlined'
              color="primary"
              style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
              type="button"
            >
              Add Custom Tip
            </ Button>
            :
            <TextField
              fullWidth
              onChange={(event) => { calculateTip(-1, "custom", parseFloat(event.target.value)) }}
              variant="outlined"
              type="number"
              // label="Custom Tip"
              name="tipAmount"
              value={tipAmt}
              sx={{ borderRadius: '6px', mt: '4px' }}
            >
            </TextField>}
        </Grid>
        <Grid item md={6} sm={6} xs={6}>
          <Button
            fullWidth
            sx={{ mt: '4px' }}
            onClick={() => { calculateTip(-1, "per") }}
            variant={tipPer === 0 ? 'contained' : 'outlined'}
            color="primary"
            style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
            type="button"
          >
            No Tip
          </ Button>
        </Grid>
      </Grid>
    </div>
  );
};

export default TippingPricing;