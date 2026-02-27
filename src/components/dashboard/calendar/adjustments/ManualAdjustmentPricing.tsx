import React, { useState } from "react";
import { useDispatch, useSelector } from 'src/store';
import { setBookingDetail } from '../../../../slices/calendar';
import { ConfirmDialogNew } from "src/components/common";
import { useSnackbar } from "notistack";
import { useTranslation } from "react-i18next";
import { setAdjustmentInitialValues, setOpenMAForm } from 'src/slices/payment';
import IconButtonWithText from "src/components/common/IconButtonText";
import { manualAdjustmentJson } from "src/utils/InitialValues";
import ManualAdjustment from "./ManualAdjustment";
import { Asf } from "src/services";
import { Utils } from "src/services/Utils";

const defaultTips = [5, 10, 15, 20, 25];

const ManualAdjustmentPricing = (props: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { payableAmount, updateTip } = props;
  const { bookingDetail, gcDetails } = useSelector((state) => state.calendar);
  const { maDetails, adjustmentInitialValues, openMAForm, isCurrentTip, tipAmount } = useSelector((state) => state.payment);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showError, setShowError] = useState<boolean>(false);

  const handleCancel = () => {
    dispatch(setAdjustmentInitialValues(manualAdjustmentJson));
    dispatch(setOpenMAForm(false));
  };

  const getAmount = () => {
    let amount = 0;
    let symbol = '';
    if (adjustmentInitialValues && adjustmentInitialValues.adjustmentDirection && adjustmentInitialValues.amount) {
      amount = adjustmentInitialValues.amount;
      symbol = adjustmentInitialValues.adjustmentDirection === 1 ? '+' : '-';
    }

    return `${symbol}$${amount}`;
  };

  const getRequest = () => {
    let req =
    {
      outletId: bookingDetail.outletId,
      bookingId: bookingDetail.bookingId,
      itemId: bookingDetail.itemId,
      items: [adjustmentInitialValues]
    }

    return req;
  };

  const handleAddAdjustment = async () => {
    setIsLoading(true);
    try {
      let request = getRequest();
      if (request && request.items && request.items.length && (request.items[0].bookingTotal === undefined || request.items[0].prevBookingTotal === undefined)) {
        throw new Error("Adjustment not supported for this booking!")
      }
      const response = await Asf.user.createManualAdjustment(request);
      if (response && response.status && response.status === 200 || response.status === 201) {
        enqueueSnackbar(response && response?.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'success',
        });
        dispatch(setOpenMAForm(false));
        dispatch(setAdjustmentInitialValues(manualAdjustmentJson));
        dispatch(setBookingDetail(response.data.bookingDetail));
        updateTip(response.data.bookingDetail, false, true);
      } else {
        enqueueSnackbar(response && response?.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'error',
        });
      }
    } catch (error) {
      console.log(error);
      enqueueSnackbar(error && error?.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
    }
    setIsLoading(false);
  };

  const getGrandTotal = () => {
    let total = 0;
    const depAmounts = bookingDetail.paymentDetails.depositAmounts;
    let gcPool = 0;
    if (bookingDetail.paymentDetails.giftCardDetails && bookingDetail.paymentDetails.giftCardDetails.length) {
      for (let i = 0; i < bookingDetail.paymentDetails.giftCardDetails.length; i++) {
        let amount = bookingDetail.paymentDetails.giftCardDetails[i].giftCardPoolAmount;
        gcPool = gcPool + amount;
      }
    }
    if (depAmounts.balance === 0) {
      total = Utils.getRoundedPrice((depAmounts.poolAmount + gcPool), 2);
    } else if (isCurrentTip) {
      total = Utils.getRoundedPrice(depAmounts.balance === 0 ? (depAmounts.poolAmount + gcPool) : depAmounts.grandTotalWTip - tipAmount, 2);
    } else if (depAmounts.promoAppliedStatus) {
      total = Utils.getRoundedPrice(depAmounts.grandTotalWAddonWTip - depAmounts.maxDiscountApplied, 2);
    } else {
      total = depAmounts.grandTotalWAddonWTip;
    }

    return total;
  };

  const disableConfirm = () => {
    // check if initial values object is not undefined
    if (adjustmentInitialValues) {
      // check if ma amount is not undefined
      if (adjustmentInitialValues.amount) {
        // check if ma discount is applied
        if (adjustmentInitialValues.adjustmentDirection === 2) {
          // get grandTotal for different Scenarios
          const grandTotal = getGrandTotal();
          // check if tip is applied currenty, exclude curent tip while making discount, check: ma discount should not be more than total amount (remove maxdiscount from grandtotal if promo applied)
          if (adjustmentInitialValues.amount > grandTotal) {
            if (!showError) {
              setShowError(true);
            }
            return true;
          } else {
            if (showError) {
              setShowError(false);
            }
            return false;
          }
        } else {
          // allow adjustment
          if (showError) {
            setShowError(false);
          }
          return false
        }
      } else if (!showError && adjustmentInitialValues.adjustmentDirection === 2) { //fix 1881
        setShowError(true);
      }
    }

    return true;
  }

  return (
    <>
      <ConfirmDialogNew
        title="Manual Adjustment"
        okText={`Make Adjustment ${getAmount()}`}
        cancelText="Cancel"
        open={openMAForm}
        handleClose={() => handleCancel()}
        handleOk={() => handleAddAdjustment()}
        disableOkText={disableConfirm()}
        isLoading={isLoading}
      >
        <ManualAdjustment payableAmount={props.payableAmount} showError={showError} />
      </ConfirmDialogNew>
      <IconButtonWithText label="Adjustment" handleClick={() => { dispatch(setOpenMAForm(true)) }} icon="ma" />
    </>
  );
};

export default ManualAdjustmentPricing;