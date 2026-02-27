import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AppThunk } from '../store';

interface ServiceItemState {
  isEdit: boolean;
  isNewPlan: boolean;
  timeframeError: boolean;
  sameTimeFrameValidation: boolean;
  outletRegion: string | undefined;
  schedule: any;
  index: number;
  type: string;
  scheduleTypeIndex: number;
  scheduleDetail: any;
  serviceItemType: string;
  slotType: any;
  buyNowErrors: any;
  frequencyError: boolean;
  scheduleUpdate: {
    isUpdated: boolean,
    index: any,
    schedules: any,
    isAutoUpdated: boolean
  };
  // Tracks single-date changes per schedule index
  singleDateChanges: {
    [scheduleIndex: number]: {
      added: string[];
      modified: Array<{ from: string; to: string }>;
      deleted: string[];
    }
  };
  buyNowUpdate: boolean;
  maxIndex: number;
};

const initialState: ServiceItemState = {
  isEdit: false,
  isNewPlan: false,
  timeframeError: false,
  sameTimeFrameValidation: false,
  outletRegion: '',
  schedule: {},
  index: null,
  type: '',
  scheduleTypeIndex: null,
  scheduleDetail: {},
  serviceItemType: '',
  slotType: ['session'],
  buyNowErrors: [],
  frequencyError: true,
  scheduleUpdate: {
    isUpdated: false,
    index: [],
    schedules: [],
    isAutoUpdated: false
  },
  singleDateChanges: {},
  buyNowUpdate: false,
  maxIndex: -1
}

const slice = createSlice({
  name: 'serviceItem',
  initialState,
  reducers: {
    setIsEdit(
      state: ServiceItemState,
      action: PayloadAction<{ isEdit: boolean }>
    ): void {
      const { isEdit } = action.payload;
      state.isEdit = isEdit;
    },
    setNewPlan(
      state: ServiceItemState,
      action: PayloadAction<{ isNewPlan: boolean }>
    ): void {
      const { isNewPlan } = action.payload;
      state.isNewPlan = isNewPlan;
    },
    setTimeframeError(
      state: ServiceItemState,
      action: PayloadAction<{ timeframeError: boolean }>
    ): void {
      const { timeframeError } = action.payload;
      state.timeframeError = timeframeError;
    },
    setSameTimeFrameValidation(
      state: ServiceItemState,
      action: PayloadAction<{ sameTimeFrameValidation: boolean }>
    ): void {
      const { sameTimeFrameValidation } = action.payload;
      state.sameTimeFrameValidation = sameTimeFrameValidation;
    },
    setOutletRegion(
      state: ServiceItemState,
      action: PayloadAction<{outletRegion : string }>
    ): void {
      const { outletRegion } = action.payload;
      state.outletRegion = outletRegion;
    },
    setSchedule(
      state: ServiceItemState,
      action: PayloadAction<{schedule : any }>
    ): void {
      const { schedule } = action.payload;
      state.schedule = schedule;
    },
    setIndex(
      state: ServiceItemState,
      action: PayloadAction<{index : number }>
    ): void {
      const { index } = action.payload;
      state.index = index;
    },
    setType(
      state: ServiceItemState,
      action: PayloadAction<{type : string }>
    ): void {
      const { type } = action.payload;
      state.type = type;
    },
    setScheduleTypeIndex(
      state: ServiceItemState,
      action: PayloadAction<{scheduleTypeIndex : number }>
    ): void {
      const { scheduleTypeIndex } = action.payload;
      state.scheduleTypeIndex = scheduleTypeIndex;
    },
    setScheduleDetail(
      state: ServiceItemState,
      action: PayloadAction<{scheduleDetail : number }>
    ): void {
      const { scheduleDetail } = action.payload;
      state.scheduleDetail = scheduleDetail;
    },
    setServiceItemType(
      state: ServiceItemState,
      action: PayloadAction<{serviceItemType : string }>
    ): void {
      const { serviceItemType } = action.payload;
      state.serviceItemType = serviceItemType;
    },
    setSlotType(
      state: ServiceItemState,
      action: PayloadAction<{slotType : any }>
    ): void {
      const { slotType } = action.payload;
      state.slotType = slotType;
    },
    setBuyNowErrors(
      state: ServiceItemState,
      action: PayloadAction<{buyNowErrors : any }>
    ): void {
      const { buyNowErrors } = action.payload;
      state.buyNowErrors = buyNowErrors;
    },
    setFrequencyError(
      state: ServiceItemState,
      action: PayloadAction<{ frequencyError: boolean }>
    ): void {
      const { frequencyError } = action.payload;
      state.frequencyError = frequencyError;
    },
    setScheduleUpdate(
      state: ServiceItemState,
      action: PayloadAction<{scheduleUpdate : any }>
    ): void {
      const { scheduleUpdate } = action.payload;
      state.scheduleUpdate = scheduleUpdate;
    },
    setBuyNowUpdate(
      state: ServiceItemState,
      action: PayloadAction<{buyNowUpdate : any }>
    ): void {
      const { buyNowUpdate } = action.payload;
      state.buyNowUpdate = buyNowUpdate;
    },
    setMaxIndex(
      state: ServiceItemState,
      action: PayloadAction<{maxIndex : number }>
    ): void {
      const { maxIndex } = action.payload;
      state.maxIndex = maxIndex;
    },
    setSingleDateChanges(
      state: ServiceItemState,
      action: PayloadAction<{ scheduleIndex: number, changes: { added: string[], modified: Array<{ from: string, to: string }>, deleted: string[] } }>
    ): void {
      const { scheduleIndex, changes } = action.payload;
      const existing = state.singleDateChanges[scheduleIndex] || { added: [], modified: [], deleted: [] };

      const uniq = <T,>(arr: T[], toKey?: (v: T) => string): T[] => {
        const seen = new Set<string>();
        const out: T[] = [];
        arr.forEach((v) => {
          const k = toKey ? toKey(v) : (v as unknown as string);
          if (!seen.has(k)) {
            seen.add(k);
            out.push(v);
          }
        });
        return out;
      };

      const mergedAdded = uniq<string>([...existing.added, ...(changes.added || [])]);
      const mergedDeleted = uniq<string>([...existing.deleted, ...(changes.deleted || [])]);
      const mergedModified = uniq<{ from: string; to: string }>(
        [...existing.modified, ...(changes.modified || [])],
        (m) => `${m.from}->${m.to}`
      );

      state.singleDateChanges[scheduleIndex] = {
        added: mergedAdded,
        modified: mergedModified,
        deleted: mergedDeleted
      };
    },
    clearSingleDateChanges(
      state: ServiceItemState
    ): void {
      state.singleDateChanges = {};
    },
  }
});

export const { reducer } = slice;

export const setIsEdit = (
  isEdit: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIsEdit({
    isEdit: isEdit
  }));
};

export const setNewPlan = (
  isNewPlan: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setNewPlan({
    isNewPlan: isNewPlan
  }));
};

export const setTimeframeError = (
  timeframeError: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setTimeframeError({
    timeframeError: timeframeError
  }));
};

export const setSameTimeFrameValidation = (
  sameTimeFrameValidation: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setSameTimeFrameValidation({
    sameTimeFrameValidation: sameTimeFrameValidation
  }));
};

export const setOutletRegion = (
  outletRegion: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setOutletRegion({
    outletRegion: outletRegion
  }));
};

export const setSchedule = (
  schedule: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setSchedule({
    schedule: schedule
  }));
};

export const setIndex = (
  index: number
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIndex({
    index: index
  }));
};

export const setType = (
  type: string
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setType({
    type: type
  }));
};

export const setScheduleTypeIndex = (
  scheduleTypeIndex: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setScheduleTypeIndex({
    scheduleTypeIndex: scheduleTypeIndex
  }));
};

export const setScheduleDetail = (
  scheduleDetail: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setScheduleDetail({
    scheduleDetail: scheduleDetail
  }));
};

export const setServiceItemType = (
  serviceItemType: string
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setServiceItemType({
    serviceItemType: serviceItemType
  }));
};

export const setSlotType = (
  slotType: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setSlotType({
    slotType: slotType
  }));
};

export const setBuyNowErrors = (
  buyNowErrors: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setBuyNowErrors({
    buyNowErrors: buyNowErrors
  }));
};

export const setFrequencyError = (
  frequencyError: boolean
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setFrequencyError({
    frequencyError: frequencyError
  }));
};

export const setScheduleUpdate = (
  scheduleUpdate: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setScheduleUpdate({
    scheduleUpdate: scheduleUpdate
  }));
};

export const setBuyNowUpdate = (
  buyNowUpdate: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setBuyNowUpdate({
    buyNowUpdate: buyNowUpdate
  }));
};

export const setMaxIndex = (
  maxIndex: number
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setMaxIndex({
    maxIndex: maxIndex
  }));
};

export const setSingleDateChanges = (
  scheduleIndex: number,
  changes: { added: string[], modified: Array<{ from: string, to: string }>, deleted: string[] }
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setSingleDateChanges({
    scheduleIndex,
    changes
  }));
};

export const clearSingleDateChanges = (
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.clearSingleDateChanges());
};

export default slice;