import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AppThunk } from '../store';
import { splitPaymentJson } from 'src/utils/ServicesJson';

interface PaymentState {
  splitPayDetails: any;
  isSplit: boolean;
  currentPerson: any;
  isEdit: boolean;
  isCurrentSplit: boolean;
  payableAmount: number;
  currentSplitId: string;
  currentSplitIndex: number;
  openTipForm: boolean;
  isCurrentTip: boolean;
  tipAmount: number;
  isTipForUpfront: boolean;
  maDetails: any;
  adjustmentInitialValues: any;
  openMAForm: boolean;
  splitTipAmount: number;
  isCurrentSplitTip: boolean;
  isTipBeforeGC: boolean;
  newSplitBalance: number;
  isCurrentSplitPaid: boolean;
  deleteArray: any;
}

const maDetailsJson = {
  isCurrentlyApplied: false,
  isApplied: false,
}

const maJson = {
  name: "",
  desc: "",
  amount: undefined,
  adjustedValue: undefined,
  adjustmentType: 2,        //adjustmentType => 1,2  //perc, flat,
  adjustmentDirection: 1,   //adjustmentDirection => 1,2  //add, substract,
  prevBalance: undefined,
  prevBookingTotal: undefined,
  balance: undefined,
  bookingTotal: undefined
}

const initialState: PaymentState = {
  splitPayDetails: {
    splitPayments: [splitPaymentJson]
  },
  isSplit: false,
  currentPerson: {},
  isEdit: false,
  isCurrentSplit: false,
  payableAmount: 0,
  currentSplitId: "",
  currentSplitIndex: -1,
  openTipForm: false,
  isCurrentTip: false,
  tipAmount: null,
  isTipForUpfront: false,
  maDetails: maDetailsJson,
  adjustmentInitialValues: maJson,
  openMAForm: false,
  splitTipAmount: null,
  isCurrentSplitTip: false,
  isTipBeforeGC: false,
  newSplitBalance: 0,
  isCurrentSplitPaid: false,
  deleteArray: []
}

const slice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    setSplitPayDetails(
      state: PaymentState,
      action: PayloadAction<{ splitPayDetails: any }>
    ): void {
      const { splitPayDetails } = action.payload;
      state.splitPayDetails = splitPayDetails;
    },
    onSplitPay(state: PaymentState): void {
      state.isSplit = true;
    },
    onClose(state: PaymentState): void {

      state.isSplit = false;
    },
    setIsSplit(
      state: PaymentState,
      action: PayloadAction<{ isSplit: boolean }>
    ): void {
      const { isSplit } = action.payload;
      state.isSplit = isSplit;
    },
    setCurrentPerson(
      state: PaymentState,
      action: PayloadAction<{ currentPerson: any }>
    ): void {
      const { currentPerson } = action.payload;
      state.currentPerson = currentPerson;
    },
    setIsEdit(
      state: PaymentState,
      action: PayloadAction<{ isEdit: boolean }>
    ): void {
      const { isEdit } = action.payload;
      state.isEdit = isEdit;
    },
    setCurrentSplit(
      state: PaymentState,
      action: PayloadAction<{ isCurrentSplit: boolean }>
    ): void {
      const { isCurrentSplit } = action.payload;
      state.isCurrentSplit = isCurrentSplit;
    },
    setPayableAmount(
      state: PaymentState,
      action: PayloadAction<{ payableAmount: number }>
    ): void {
      const { payableAmount } = action.payload;
      state.payableAmount = payableAmount;
    },
    setCurrentSplitId(
      state: PaymentState,
      action: PayloadAction<{ currentSplitId: string }>
    ): void {
      const { currentSplitId } = action.payload;
      state.currentSplitId = currentSplitId;
    },
    setCurrentSplitIndex(
      state: PaymentState,
      action: PayloadAction<{ currentSplitIndex: number }>
    ): void {
      const { currentSplitIndex } = action.payload;
      state.currentSplitIndex = currentSplitIndex;
    },
    setOpenTipForm(
      state: PaymentState,
      action: PayloadAction<{ openTipForm: boolean }>
    ): void {
      const { openTipForm } = action.payload;
      state.openTipForm = openTipForm;
    },
    setCurrentTip(
      state: PaymentState,
      action: PayloadAction<{ isCurrentTip: boolean }>
    ): void {
      const { isCurrentTip } = action.payload;
      state.isCurrentTip = isCurrentTip;
    },
    setCurrentSplitTip(
      state: PaymentState,
      action: PayloadAction<{ isCurrentSplitTip : boolean }>
    ): void {
      const { isCurrentSplitTip } = action.payload;
      state.isCurrentSplitTip = isCurrentSplitTip;
    },
    setTipAmount(
      state: PaymentState,
      action: PayloadAction<{ tipAmount: number }>
    ): void {
      const { tipAmount } = action.payload;
      state.tipAmount = tipAmount;
    },
    setSplitTipAmount(
      state: PaymentState,
      action: PayloadAction<{ splitTipAmount: number }>
    ): void {
      const { splitTipAmount } = action.payload;
      state.splitTipAmount = splitTipAmount;
    },
    setMaDetails(
      state: PaymentState,
      action: PayloadAction<{ maDetails: any }>
    ): void {
      const { maDetails } = action.payload;
      state.maDetails = maDetails;
    },
    setAdjustmentInitialValues(
      state: PaymentState,
      action: PayloadAction<{ adjustmentInitialValues: any }>
    ): void {
      const { adjustmentInitialValues } = action.payload;
      state.adjustmentInitialValues = adjustmentInitialValues;
    },
    setOpenMAForm(
      state: PaymentState,
      action: PayloadAction<{ openMAForm: boolean }>
    ): void {
      const { openMAForm } = action.payload;
      state.openMAForm = openMAForm;
    },
    setTipBeforeGC(
      state: PaymentState,
      action: PayloadAction<{ isTipBeforeGC: boolean }>
    ): void {
      const { isTipBeforeGC } = action.payload;
      state.isTipBeforeGC = isTipBeforeGC;
    },
    setCurrentSplitPaid(
      state: PaymentState,
      action: PayloadAction<{ isCurrentSplitPaid: boolean }>
    ): void {
      const { isCurrentSplitPaid } = action.payload;
      state.isCurrentSplitPaid = isCurrentSplitPaid;
    },
    setNewSplitBalance(
      state: PaymentState,
      action: PayloadAction<{ newSplitBalance: number }>
    ): void {
      const { newSplitBalance } = action.payload;
      state.newSplitBalance = newSplitBalance;
    },
    setDeleteArray(
      state: PaymentState,
      action: PayloadAction<{ deleteArray: any }>
    ): void {
      const { deleteArray } = action.payload;
      state.deleteArray = deleteArray;
    }
  }
});

export const { reducer } = slice;

export const setSplitPayDetails = (splitPayDetails): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setSplitPayDetails({
    splitPayDetails: splitPayDetails
  }));
};

export const onSplitPay = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.onSplitPay());
};

export const onClose = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.onClose());
};

export const setIsSplit = (
  isSplit: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIsSplit({
    isSplit: isSplit
  }));
};

export const setCurrentPerson = (currentPerson): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCurrentPerson({
    currentPerson: currentPerson
  }));
};

export const setIsEdit = (
  isEdit: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIsEdit({
    isEdit: isEdit
  }));
};

export const setCurrentSplit = (
  isCurrentSplit: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCurrentSplit({
    isCurrentSplit: isCurrentSplit
  }));
};

export const setPayableAmount = (
  payableAmount: number
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setPayableAmount({
    payableAmount: payableAmount
  }));
};

export const setCurrentSplitId = (
  currentSplitId: string
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCurrentSplitId({
    currentSplitId: currentSplitId
  }));
};

export const setCurrentSplitIndex = (
  currentSplitIndex: number
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCurrentSplitIndex({
    currentSplitIndex: currentSplitIndex
  }));
};

export const setOpenTipForm = (
  openTipForm: boolean
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setOpenTipForm({
    openTipForm: openTipForm
  }));
};

export const setCurrentTip = (
  isCurrentTip: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCurrentTip({
    isCurrentTip: isCurrentTip
  }));
};

export const setCurrentSplitTip = (
  isCurrentSplitTip: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCurrentSplitTip({
    isCurrentSplitTip: isCurrentSplitTip
  }));
};

export const setTipAmount = (
  tipAmount: number
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setTipAmount({
    tipAmount: tipAmount
  }));
};

export const setSplitTipAmount = (
  splitTipAmount: number
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setSplitTipAmount({
    splitTipAmount: splitTipAmount
  }));
};

export const setMaDetails = (maDetails): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setMaDetails({
    maDetails: maDetails
  }));
};

export const setAdjustmentInitialValues = (adjustmentInitialValues): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setAdjustmentInitialValues({
    adjustmentInitialValues: adjustmentInitialValues
  }));
};

export const setOpenMAForm = (
  openMAForm: boolean
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setOpenMAForm({
    openMAForm: openMAForm
  }));
};

export const setTipBeforeGC = (
  isTipBeforeGC: boolean
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setTipBeforeGC({
    isTipBeforeGC: isTipBeforeGC
  }));
};

export const setCurrentSplitPaid = (
  isCurrentSplitPaid: boolean
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCurrentSplitPaid({
    isCurrentSplitPaid: isCurrentSplitPaid
  }));
};

export const setNewSplitBalance = (
  newSplitBalance: number
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setNewSplitBalance({
    newSplitBalance: newSplitBalance
  }));
};

export const setDeleteArray = (deleteArray): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setDeleteArray({
    deleteArray: deleteArray
  }));
};

export default slice;