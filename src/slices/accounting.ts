import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AppThunk } from '../store';

interface AccountingState {
  accountDetails: any;
  isPlanUpdate: { planId: string, isUpdate: boolean, isScheduleUpdate: boolean };
  scheduleIds: any;
  accountingCategories: any;
}

const initialState: AccountingState = {
  accountDetails: {},
  isPlanUpdate: { planId: "", isUpdate: false, isScheduleUpdate: false },
  scheduleIds: [],
  accountingCategories: []
}

const slice = createSlice({
  name: 'acc',
  initialState,
  reducers: {
    setAccountDetails(
      state: AccountingState,
      action: PayloadAction<{ accountDetails: any }>
    ): void {
      const { accountDetails } = action.payload;
      state.accountDetails = accountDetails;
    },
    setPlanUpdate(
      state: AccountingState,
      action: PayloadAction<{ isPlanUpdate: any }>
    ): void {
      const { isPlanUpdate } = action.payload;
      state.isPlanUpdate = isPlanUpdate;
    },
    setScheduleIds(
      state: AccountingState,
      action: PayloadAction<{ scheduleIds: any }>
    ): void {
      const { scheduleIds } = action.payload;
      state.scheduleIds = scheduleIds;
      },
    setAccountingCategories(
      state: AccountingState,
      action: PayloadAction<{ accountingCategories: any }>
    ): void {
      const { accountingCategories } = action.payload;
      state.accountingCategories = accountingCategories;
    }
  }
});

export const { reducer } = slice;

export const setAccountDetails = (accountDetails: any): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setAccountDetails({
    accountDetails: accountDetails
  }));
};

export const setPlanUpdate = (isPlanUpdate: any): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setPlanUpdate({
    isPlanUpdate: isPlanUpdate
  }));
};

export const setScheduleIds = (scheduleIds: any): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setScheduleIds({
    scheduleIds: scheduleIds
  }));
};

export const setAccountingCategories = (accountingCategories: any): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setAccountingCategories({
    accountingCategories: accountingCategories
  }));
};

export default slice;