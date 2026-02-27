import React, { useState } from "react";
import { useDispatch, useSelector } from 'src/store';
import { ConfirmDialogNew } from "src/components/common";
import { useTranslation } from "react-i18next";
import { setCurrentPerson, setOpenTipForm, setSplitTipAmount, setTipAmount } from 'src/slices/payment';
import Tipping from "./Tipping";
import IconButtonWithText from "src/components/common/IconButtonText";
import { Utils } from "src/services/Utils";
import { setTipSource } from "src/slices/calendar";

const defaultTips = [5, 10, 15, 20, 25];

const TippingPricing = (props: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { handleConfirm, isEMV, handlePayChange } = props;
  const { openTipForm, splitTipAmount, currentPerson, isCurrentSplit } = useSelector((state) => state.payment);
  const calendarValues = useSelector((state) => state.calendarForm);

  const resetTip = () => {

    // split-tip dispatch split person redux with updated amounts
    if (currentPerson && splitTipAmount) {
      const person1 = Utils.copy(currentPerson);
      person1.amount = person1.amount - splitTipAmount;
      person1.splitAmt = person1.prevSplitAmt;
      delete person1.prevSplitAmt;
      delete person1.tip;
      dispatch(setCurrentPerson(person1));
    }

    // Reset state
    dispatch(setTipAmount(undefined));
    dispatch(setOpenTipForm(false));
    dispatch(setSplitTipAmount(undefined));

    // open EMV once tip popup is closed
    if (isEMV) {
      handlePayChange('emv');
    }
  };

  const isCurrentPerson = () => {
    if (isCurrentSplit && currentPerson && Object.keys(currentPerson).length) {
      return true;
    } else {
      return false;
    }
  };

  const isHideTipButton = () => {
    if (!isCurrentSplit && calendarValues && calendarValues.paymentMethod === 'mppg') {
      return true;
    } else if (isCurrentPerson() && currentPerson.paymentMethod === 'mppg') {
      return true;
    } else if (isCurrentPerson() && currentPerson.paymentMethod === 'sms') {
      return true;
    } else if (isCurrentPerson() && currentPerson.paymentMethod === 'email') {
      return true;
    } else {
      return false;
    }
  };

  return (
    <>
      <ConfirmDialogNew
        title="Tip"
        okText="Confirm"
        cancelText="Cancel"
        open={openTipForm}
        handleClose={() => resetTip()}
        handleOk={() => handleConfirm()}
      >
        <Tipping />
      </ConfirmDialogNew>
      {isHideTipButton() ? null : 
      <IconButtonWithText label="Tip" handleClick={() => { dispatch(setOpenTipForm(true)); dispatch(setTipSource('tipButton')); }} icon="tip" />}
    </>
  );
};

export default TippingPricing;