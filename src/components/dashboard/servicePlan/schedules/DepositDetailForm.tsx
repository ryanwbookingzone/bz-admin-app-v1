import React, { FC, useEffect, useState } from 'react';
import {
  TextField,
  Typography,
  Grid,
  Checkbox,
  FormControlLabel,
  FormControl,
  Radio,
  RadioGroup,
  InputAdornment,
  Divider
} from '@material-ui/core';
import { refundTypeOptions, amountType, timeAdvanceOptions } from '../../../../utils/SelectOptions';
import { useSelector, useDispatch } from 'src/store';
import { Utils } from 'src/services/Utils';
import { setScheduleUpdate } from 'src/slices/serviceItem';
import { handleScheduleRedux } from '../BuyNowUtils';

interface DepositDetailFormProps {
  formProps: any;
};

const errorJson = {
  refundAmount: "",
  timeAdvanceValue: "",
  refundStatus: "",
  upfrontDepositStatus: "",
  depositAmount: "",
  refundType: "",
  waitrefundAmount: "",
  waittimeAdvanceValue: "",
  waitdepositAmount: "",
  waitrefundType: ""
}

const DepositDetailForm: FC<DepositDetailFormProps> = (props: DepositDetailFormProps) => {
  const dispatch = useDispatch()
  const { index, type, scheduleTypeIndex, isNewPlan, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const { formProps } = props;
  const { handleChange, values, handleInitialValues } = formProps;
  const schedule = isNewPlan ? (type === 'singleDates' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];
  const [formErrors, setFormErrors] = useState(errorJson);

  useEffect(() => {
    let errors = errorJson;
    if (type === 'dateRange') {
      errors = (buyNowErrors?.schedules?.[index]?.dateRange?.[0]?.bookingDepositDetails);
    } else if (type === 'singleDates') {
      errors = (buyNowErrors?.schedules?.[index]?.singleDates?.[0]?.bookingDepositDetails);
    }
    if (type === 'dateRange') {
      errors = { ...errors, ...buyNowErrors?.schedules?.[index]?.dateRange?.[0]?.waitDepositDetails };
    } else if (type === 'singleDates') {
      errors = { ...errors, ...buyNowErrors?.schedules?.[index]?.singleDates?.[0]?.waitDepositDetails };
    }
    setFormErrors(errors);
  }, [buyNowErrors, index]);

  const getFieldName = (name: string) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (name === 'refundStatus') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.refundStatus`;
      } else if (name === 'refundType') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.refundType`;
      } else if (name === 'refundAmount') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.refundAmount`;
      } else if (name === 'refundSymbol') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.refundSymbol`;
      } else if (name === 'timeAdvanceValue') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.timeAdvanceValue`;
      } else if (name === 'period') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.period`;
      } else if (name === 'upfrontDepositStatus') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.upfrontDepositStatus`;
      } else if (name === 'depositAmount') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.depositAmount`;
      } else if (name === 'depositSymbol') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDepositDetails.depositSymbol`;
      } else if (name === 'waitrefundStatus') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.refundStatus`;
      } else if (name === 'waitrefundType') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.refundType`;
      } else if (name === 'waitrefundAmount') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.refundAmount`;
      } else if (name === 'waitrefundSymbol') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.refundSymbol`;
      } else if (name === 'waittimeAdvanceValue') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.timeAdvanceValue`;
      } else if (name === 'waitperiod') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.period`;
      } else if (name === 'waitupfrontDepositStatus') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.upfrontDepositStatus`;
      } else if (name === 'waitdepositAmount') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.depositAmount`;
      } else if (name === 'waitdepositSymbol') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.waitDepositDetails.depositSymbol`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'refundStatus') {
        return `schedules.${index}.bookingDepositDetails.refundStatus`;
      } else if (name === 'refundType') {
        return `schedules.${index}.bookingDepositDetails.refundType`;
      } else if (name === 'refundAmount') {
        return `schedules.${index}.bookingDepositDetails.refundAmount`;
      } else if (name === 'refundSymbol') {
        return `schedules.${index}.bookingDepositDetails.refundSymbol`;
      } else if (name === 'timeAdvanceValue') {
        return `schedules.${index}.bookingDepositDetails.timeAdvanceValue`;
      } else if (name === 'period') {
        return `schedules.${index}.bookingDepositDetails.period`;
      } else if (name === 'upfrontDepositStatus') {
        return `schedules.${index}.bookingDepositDetails.upfrontDepositStatus`;
      } else if (name === 'depositAmount') {
        return `schedules.${index}.bookingDepositDetails.depositAmount`;
      } else if (name === 'depositSymbol') {
        return `schedules.${index}.bookingDepositDetails.depositSymbol`;
      } else if (name === 'waitrefundStatus') {
        return `schedules.${index}.waitDepositDetails.refundStatus`;
      } else if (name === 'waitrefundType') {
        return `schedules.${index}.waitDepositDetails.refundType`;
      } else if (name === 'waitrefundAmount') {
        return `schedules.${index}.waitDepositDetails.refundAmount`;
      } else if (name === 'waitrefundSymbol') {
        return `schedules.${index}.waitDepositDetails.refundSymbol`;
      } else if (name === 'waittimeAdvanceValue') {
        return `schedules.${index}.waitDepositDetails.timeAdvanceValue`;
      } else if (name === 'waitperiod') {
        return `schedules.${index}.waitDepositDetails.period`;
      } else if (name === 'waitupfrontDepositStatus') {
        return `schedules.${index}.waitDepositDetails.upfrontDepositStatus`;
      } else if (name === 'waitdepositAmount') {
        return `schedules.${index}.waitDepositDetails.depositAmount`;
      } else if (name === 'waitdepositSymbol') {
        return `schedules.${index}.waitDepositDetails.depositSymbol`;
      }
    }
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e?: any) => {
    if (e) {
      handleChange(e);
    }
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }

  };

  const handlePriceChange = (name, value) => {
    // decimal to 2 places
    let decimalVal;
    const numStr = String(value);
    // String Contains Decimal
    let len = 0;
    if (numStr.includes('.')) {
      len = numStr.split('.')[1].length;
    };
    if (numStr.split('.')[1] === "") {
      decimalVal = value;
    } else if (len <= 2) {
      decimalVal = value;
    } else {
      const val = (Math.floor(parseFloat(value) * 100) / 100).toFixed(2);
      decimalVal = parseFloat(val);
    }
    console.log(decimalVal);
    const e = ({
      target: {
        name,
        value: decimalVal
      }
    });
    handleScheduleChange(e);

  };

  const handleRefundStatus = (value: string, isWait?: boolean) => {
    const ini = Utils.copy(values);
    if (isNewPlan) {
      if (type === 'dateRange') {
        if (isWait) {
          ini.schedules[index].dateRange[scheduleTypeIndex].waitDepositDetails.refundStatus = value;
        } else {
          ini.schedules[index].dateRange[scheduleTypeIndex].bookingDepositDetails.refundStatus = value;
        }
      } else {
        if (isWait) {
          ini.schedules[index].singleDates[scheduleTypeIndex].waitDepositDetails.refundStatus = value;
        } else {
          ini.schedules[index].singleDates[scheduleTypeIndex].bookingDepositDetails.refundStatus = value;
        }
      }
    } else {
      if (isWait) {
        ini.schedules[index].waitDepositDetails.refundStatus = value;
      } else {
        ini.schedules[index].bookingDepositDetails.refundStatus = value;
      }
    }
    const event = {
      target: {
        name: getFieldName('refundStatus'),
        value: value
      }
    }
    handleInitialValues(ini);
    handleScheduleChange(event);
  };

  const handleUpfrontStatus = (value: string, isWait?: boolean) => {
    const ini = Utils.copy(values);
    if (isNewPlan) {
      if (type === 'dateRange') {
        if (isWait) {
          ini.schedules[index].dateRange[scheduleTypeIndex].waitDepositDetails.upfrontDepositStatus = value;
        } else {
          ini.schedules[index].dateRange[scheduleTypeIndex].bookingDepositDetails.upfrontDepositStatus = value;
        }
      } else {
        if (isWait) {
          ini.schedules[index].singleDates[scheduleTypeIndex].waitDepositDetails.upfrontDepositStatus = value;
        } else {
          ini.schedules[index].singleDates[scheduleTypeIndex].bookingDepositDetails.upfrontDepositStatus = value;
        }
      }
    } else {
      if (isWait) {
        ini.schedules[index].waitDepositDetails.upfrontDepositStatus = value;
      } else {
        ini.schedules[index].bookingDepositDetails.upfrontDepositStatus = value;
      }
    }
    const event = {
      target: {
        name: getFieldName('upfrontDepositStatus'),
        value: value
      }
    }
    handleInitialValues(ini);
    handleScheduleChange(event);
  };

  const handleBlur = (event, type, item) => {
    let { value } = event.target;  // This will get the latest value from the event
    let error = "";

    const { refundStatus, upfrontDepositStatus, depositSymbol, refundType } = item;

    // Refund Amount validation
    if (type === "refundAmount") {
      if (refundStatus === 'true' && refundType === 'partial' && value < 1) {
        error = 'Refund Amount must be greater than zero';
      } else if (refundStatus === 'true' && refundType === 'partial' && !value) {
        error = 'Refund Amount is required';
      }
    }

    // commented it because there was no validation on previous implementation 3653
    // Time Advance Value validation
    // if (type === "timeAdvanceValue") {
    //   if (value < 1) {
    //     error = 'Time in Advance must be greater than zero';
    //   }
    // }

    // Refund Status validation
    if (type === "refundStatus" && !value) {
      error = 'Refund Amount Status is required';
    }

    // Upfront Deposit Status validation
    if (type === "upfrontDepositStatus" && !value) {
      error = 'Upfront Amount Status is required';
    }

    // Deposit Amount validation
    if (type === "depositAmount") {
      if (value < 0) {
        error = 'Deposit Amount must be greater than or equal to 0';
      } else if (upfrontDepositStatus === 'true' && (value === undefined || value === '')) {
        error = 'Deposit Amount is required';
      }
      if (depositSymbol === 'perc' && value > 100) {
        error = 'Invalid Deposit %';
      }
    }

    // Refund Type validation
    if (type === "refundType" && refundStatus === 'true') {
      if (!value || value === "0") {
        error = 'Refund Type is required';
      }
    }

    // Refund Amount validation
    if (type === "waitrefundAmount") {
      if (refundStatus === 'true' && refundType === 'partial' && value < 1) {
        error = 'Refund Amount must be greater than zero';
      } else if (refundStatus === 'true' && refundType === 'partial' && !value) {
        error = 'Refund Amount is required';
      }
    }

    // commented it because there was no validation on previous implementation 3653
    // Time Advance Value validation
    // if (type === "waittimeAdvanceValue") {
    //   if (value < 1) {
    //     error = 'Time in Advance must be greater than zero';
    //   }
    // }

    // Refund Status validation
    if (type === "waitrefundStatus" && !value) {
      error = 'Refund Amount Status is required';
    }

    // Upfront Deposit Status validation
    if (type === "waitupfrontDepositStatus" && !value) {
      error = 'Upfront Amount Status is required';
    }

    // Deposit Amount validation
    if (type === "waitdepositAmount") {
      if (value < 0) {
        error = 'Deposit Amount must be greater than or equal to 0';
      } else if (upfrontDepositStatus === 'true' && (value === undefined || value === '')) {
        error = 'Deposit Amount is required';
      }
      if (depositSymbol === 'perc' && value > 100) {
        error = 'Invalid Deposit %';
      }
    }

    // Refund Type validation
    if (type === "waitrefundType" && refundStatus === 'true') {
      if (!value || value === "0") {
        error = 'Refund Type is required';
      }
    }

    // Update the formErrors state dynamically
    setFormErrors((prevErrors) => ({
      ...prevErrors,
      [type]: error,
    }));
  };


  return (
    schedule && Object.keys(schedule).length &&
    <>
      <Grid
        item
        md
      >
        <Typography
          color="textSecondary"
          variant="subtitle1"
          sx={{ fontWeight: 500 }}
        >
          Booking
        </Typography>
      </Grid>
      <Grid container spacing={1} md={12}>
        <Grid container spacing={1} md={4} sx={{ mt: 2 }} >
          <Grid item md={5}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', ml: 1 }}
            >
              Refund Allowed
            </Typography>
          </Grid>
          <Grid item md={7}>
            <FormControl>
              <RadioGroup
                row
                aria-labelledby="demo-radio-buttons-group-label"
                name={getFieldName('refundStatus')}
                value={schedule?.bookingDepositDetails?.refundStatus}
                onChange={(e) => handleScheduleChange(e)}
              >
                <FormControlLabel value={'true'} control={<Radio color='primary' onChange={() => handleRefundStatus("true")} />} label="Yes" />
                <FormControlLabel value={'false'} control={<Radio color='primary' onChange={() => handleRefundStatus("false")} />} label="No" />
              </RadioGroup>
            </FormControl>
            {formErrors?.refundStatus ? <Typography color="error">{formErrors.refundStatus}</Typography> : null}
          </Grid>
        </Grid>
      </Grid>
      <Grid container spacing={1} md={12} sx={{ mt: 1 }}>
        <Grid container spacing={1} md={4}>
          <Grid item md={5} sx={{ mt: 2 }} >
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', ml: 1 }}
            >
              Refund Type
            </Typography>
          </Grid>
          <Grid item md={7} sx={{ mt: 1 }} >
            <TextField
              fullWidth
              // label="Refund Type"
              name={getFieldName('refundType')}
              select
              SelectProps={{ native: true }}
              value={schedule?.bookingDepositDetails?.refundType}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
              defaultValue='partial'
              disabled={schedule?.bookingDepositDetails?.refundStatus === 'false' || schedule?.bookingDepositDetails?.refundStatus === ''}
              onBlur={(e) => { handleBlur(e, 'refundType', schedule?.bookingDepositDetails) }}
              error={!!formErrors?.refundType}
              helperText={formErrors?.refundType || ""}
            >
              <option
                key={0}
                value={0}
              // disabled
              >
                Select
              </option>
              {refundTypeOptions.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
        <Grid container spacing={1} md={4}>
          <Grid item md={5} sx={{ mt: 3 }}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ float: 'right', mr: 2 }}
            >
              Refund Amount
            </Typography>
          </Grid>
          <Grid item md={4} sx={{ mt: 1 }}>
            <TextField
              autoComplete="off"
              name={getFieldName('refundAmount')}
              onChange={(e) => handlePriceChange(getFieldName('refundAmount'), e.target.value)}
              value={schedule?.bookingDepositDetails?.refundAmount}
              variant="outlined"
              type="number"
              disabled={schedule?.bookingDepositDetails?.refundStatus === 'false' || schedule?.bookingDepositDetails?.refundStatus === '' || schedule?.bookingDepositDetails?.refundType === "full"}
              onBlur={(e) => { handleBlur(e, 'refundAmount', schedule?.bookingDepositDetails) }}
              error={!!formErrors?.refundAmount}
              helperText={formErrors?.refundAmount || ""}
              InputProps={{
                inputProps: {
                  min: 0, step: 'any'
                }
              }}
            />
          </Grid>
          <Grid item md={3} sx={{ mt: 1 }}>
            <TextField
              name={getFieldName('refundSymbol')}
              select
              SelectProps={{ native: true }}
              value={schedule?.bookingDepositDetails?.refundSymbol}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
              disabled={schedule?.bookingDepositDetails?.refundStatus === 'false' || schedule?.bookingDepositDetails?.refundStatus === '' || schedule?.bookingDepositDetails?.refundType === "full"}
            >
              {amountType.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
        <Grid container spacing={1} md={4}>
          <Grid item md={5} sx={{ mt: 3 }}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ float: 'right', mr: 2 }}
            >
              Time in Advance
            </Typography>
          </Grid>
          <Grid item md={4} sx={{ mt: 1 }}>
            <TextField
              autoComplete="off"
              name={getFieldName('timeAdvanceValue')}
              onChange={(e) => handleScheduleChange(e)}
              value={schedule?.bookingDepositDetails?.timeAdvanceValue}
              variant="outlined"
              disabled={schedule?.bookingDepositDetails?.refundStatus === 'false' || schedule?.bookingDepositDetails?.refundStatus === ''}
              onBlur={(e) => { handleBlur(e, 'timeAdvanceValue', schedule?.bookingDepositDetails) }}
              error={!!formErrors?.timeAdvanceValue}
              helperText={formErrors?.timeAdvanceValue || ""}
              type="number"
              InputProps={{
                inputProps: {
                  min: 0, step: 'any'
                }
              }}

            />
          </Grid>
          <Grid item md={3} sx={{ mt: 1 }}>
            <TextField
              name={getFieldName('period')}
              select
              SelectProps={{ native: true }}
              value={schedule?.bookingDepositDetails?.period}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
              disabled={schedule?.bookingDepositDetails?.refundStatus === 'false' || schedule?.bookingDepositDetails?.refundStatus === ''}
            >
              {timeAdvanceOptions.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Grid>
      <Grid container spacing={1} md={12} sx={{ mt: 3 }}>
        <Grid container spacing={1} md={4} >
          <Grid item md={5}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', ml: 1 }}
            >
              Upfront Deposit
            </Typography>
          </Grid>
          <Grid item md={7}>
            <FormControl>
              <RadioGroup
                row
                id="upfrontDepositStatus"
                aria-labelledby="demo-radio-buttons-group-label"
                name={getFieldName('upfrontDepositStatus')}
                value={schedule?.bookingDepositDetails?.upfrontDepositStatus}
                onChange={(e) => handleScheduleChange(e)}
              >
                <FormControlLabel value={'true'} control={<Radio color='primary' onChange={() => handleUpfrontStatus("true")} />} label="Yes" />
                <FormControlLabel value={'false'} control={<Radio color='primary' onChange={() => handleUpfrontStatus("false")} />} label="No" />
              </RadioGroup>
            </FormControl>
            {formErrors && formErrors.upfrontDepositStatus ? <Typography color="error">{(formErrors.upfrontDepositStatus)}</Typography> : null}
          </Grid>
        </Grid>
        <Grid container spacing={1} md={4}>
          <Grid item md={5}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', float: 'right', mr: 2 }}
            >
              Deposit Amount
            </Typography>
          </Grid>
          <Grid item md={4}>
            <TextField
              autoComplete="off"
              name={getFieldName('depositAmount')}
              onChange={(e) => handleScheduleChange(e)}
              value={schedule?.bookingDepositDetails?.depositAmount}
              variant="outlined"
              disabled={schedule?.bookingDepositDetails?.upfrontDepositStatus === 'false' || schedule?.bookingDepositDetails?.upfrontDepositStatus === ''}
              onBlur={(e) => { handleBlur(e, 'depositAmount', schedule?.bookingDepositDetails) }}
              error={!!formErrors?.depositAmount}
              helperText={formErrors?.depositAmount || ""}
              type="number"
            />
          </Grid>
          <Grid item md={3}>
            <TextField
              name={getFieldName('depositSymbol')}
              select
              SelectProps={{ native: true }}
              value={schedule?.bookingDepositDetails?.depositSymbol}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
              disabled={schedule?.bookingDepositDetails?.upfrontDepositStatus === 'false' || schedule?.bookingDepositDetails?.upfrontDepositStatus === ''}
              defaultValue='flat'
            >
              {amountType.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Grid>
      <Divider flexItem sx={{ m: 2 }} />
      <Grid
        item
        md
      >
        <Typography
          color="textSecondary"
          variant="subtitle1"
          sx={{ fontWeight: 500 }}
        >
          Waitlist
        </Typography>
      </Grid>
      <Grid
        container
        spacing={1}
      >
        <Grid item md={12} >
          <FormControlLabel
            control={(
              <Checkbox
                onChange={(e) => handleScheduleChange(e)}
                // name=""
                color="primary"
                // checked={confirmPay}
                // value={values.paymentReceived}
                disabled
              />
            )}
            label="Do you want to apply same information as 'Refund to Booking'"
          />
        </Grid>
      </Grid>
      <Grid container spacing={1} md={12}>
        <Grid container spacing={1} md={4} sx={{ mt: 2 }} >
          <Grid item md={5}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', ml: 1 }}
            >
              Refund Allowed
            </Typography>
          </Grid>
          <Grid item md={7}>
            <FormControl>
              <RadioGroup
                row
                aria-labelledby="demo-radio-buttons-group-label"
                name={getFieldName('waitrefundStatus')}
                value={schedule?.waitDepositDetails?.refundStatus}
                onChange={(e) => handleScheduleChange(e)}
              >
                <FormControlLabel value={'true'} control={<Radio color='primary' onChange={() => handleRefundStatus("true", true)} />} label="Yes" />
                <FormControlLabel value={'false'} control={<Radio color='primary' onChange={() => handleRefundStatus("false", true)} />} label="No" />
              </RadioGroup>
            </FormControl>
            {/* take care */}
            {/* {(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && errors.schedules[index].waitDepositDetails && touched.schedules[index] && touched.schedules[index].waitDepositDetails) ? <Typography color="error">{(errors.schedules[index].waitDepositDetails.refundStatus)}</Typography> : null} */}
            {/* take care */}
          </Grid>
        </Grid>
      </Grid>
      <Grid container spacing={1} md={12} sx={{ mt: 1 }}>
        <Grid container spacing={1} md={4} >
          <Grid item md={5} sx={{ mt: 2 }}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', ml: 1 }}
            >
              Refund Type
            </Typography>
          </Grid>
          <Grid item md={7} sx={{ mt: 1 }} >
            <TextField
              fullWidth
              name={getFieldName('waitrefundType')}
              select
              SelectProps={{ native: true }}
              value={schedule?.waitDepositDetails?.refundType}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
              disabled={schedule?.waitDepositDetails?.refundStatus === 'false' || schedule?.waitDepositDetails?.refundStatus === ''}
              error={!!formErrors?.waitrefundType}
              helperText={formErrors?.waitrefundType || ""}
              onBlur={(e) => { handleBlur(e, 'waitrefundType', schedule?.waitDepositDetails) }}
              defaultValue='partial'
            >
              <option
                key={0}
                value={0}
              >
                Select
              </option>
              {refundTypeOptions.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
        <Grid container spacing={1} md={4}>
          <Grid item md={5} sx={{ mt: 2 }}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', float: 'right', mr: 2 }}
            >
              Refund Amount
            </Typography>
          </Grid>
          <Grid item md={4} sx={{ mt: 1 }}>
            <TextField
              autoComplete="off"
              name={getFieldName('waitrefundAmount')}
              onChange={(e) => handlePriceChange(getFieldName('waitrefundAmount'), e.target.value)}
              value={schedule?.waitDepositDetails?.refundAmount}
              variant="outlined"
              type="number"
              onBlur={(e) => { handleBlur(e, 'waitrefundAmount', schedule?.waitDepositDetails) }}
              error={!!formErrors?.waitrefundAmount}
              helperText={formErrors?.waitrefundAmount || ""}
              disabled={schedule?.waitDepositDetails?.refundStatus === 'false' || schedule?.waitDepositDetails?.refundStatus === '' || schedule?.waitDepositDetails?.refundType === "full"}
              InputProps={{
                inputProps: {
                  min: 0, step: 'any'
                }
              }}
            />
          </Grid>
          <Grid item md={3} sx={{ mt: 1 }}>
            <TextField
              name={getFieldName('waitrefundSymbol')}
              select
              SelectProps={{ native: true }}
              value={schedule?.waitDepositDetails?.refundSymbol}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
              disabled={schedule?.waitDepositDetails?.refundStatus === 'false' || schedule?.waitDepositDetails?.refundStatus === '' || schedule.waitDepositDetails?.refundType === "full"}
            >
              {amountType.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
        <Grid container spacing={1} md={4}>
          <Grid item md={5} sx={{ mt: 2 }}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', float: 'right', mr: 2 }}
            >
              Time in Advance
            </Typography>
          </Grid>
          <Grid item md={4} sx={{ mt: 1 }}>
            <TextField
              autoComplete="off"
              name={getFieldName('waittimeAdvanceValue')}
              onChange={(e) => handleScheduleChange(e)}
              value={schedule?.waitDepositDetails?.timeAdvanceValue}
              variant="outlined"
              disabled={schedule?.waitDepositDetails?.refundStatus === 'false' || schedule?.waitDepositDetails?.refundStatus === ''}
              error={!!formErrors?.waittimeAdvanceValue}
              helperText={formErrors?.waittimeAdvanceValue || ""}
              onBlur={(e) => { handleBlur(e, 'waittimeAdvanceValue', schedule?.waitDepositDetails) }}
              type="number"
              InputProps={{
                inputProps: {
                  min: 0, step: 'any'
                }
              }}
            />
          </Grid>
          <Grid item md={3} sx={{ mt: 1 }}>
            <TextField
              name={getFieldName('waitperiod')}
              select
              SelectProps={{ native: true }}
              value={schedule?.waitDepositDetails?.period}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
            // take care
            // disabled={schedule.waitDepositDetails.refundStatus === 'false' || schedule.waitDepositDetails.refundStatus === ''}
            // take care
            >
              {timeAdvanceOptions.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Grid>
      <Grid container spacing={1} md={12} sx={{ mt: 3 }}>
        <Grid container spacing={1} md={4} >
          <Grid item md={5}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', ml: 1 }}
            >
              Upfront Deposit
            </Typography>
          </Grid>
          <Grid item md={7}>
            <FormControl>
              <RadioGroup
                row
                id="waitupfrontDepositStatus"
                aria-labelledby="demo-radio-buttons-group-label"
                name={getFieldName('waitupfrontDepositStatus')}
                value={schedule?.waitDepositDetails?.upfrontDepositStatus}
                onChange={(e) => handleScheduleChange(e)}
              >
                <FormControlLabel value={'true'} control={<Radio color='primary' onChange={() => handleUpfrontStatus("true", true)} />} label="Yes" />
                <FormControlLabel value={'false'} control={<Radio color='primary' onChange={() => handleUpfrontStatus("false", true)} />} label="No" />
              </RadioGroup>
            </FormControl>
            {/* take care */}
            {/* {(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && errors.schedules[index].waitDepositDetails && touched.schedules[index] && touched.schedules[index].waitDepositDetails) ? <Typography color="error">{(errors.schedules[index].waitDepositDetails.upfrontDepositStatus)}</Typography> : null} */}
          </Grid>
        </Grid>
        <Grid container spacing={1} md={4}>
          <Grid item md={5}>
            <Typography
              color="textSecondary"
              variant="subtitle2"
              sx={{ mt: '11px', float: 'right', mr: 2 }}
            >
              Deposit Amount
            </Typography>
          </Grid>
          <Grid item md={4}>
            <TextField
              autoComplete="off"
              name={getFieldName('waitdepositAmount')}
              onChange={(e) => handleScheduleChange(e)}
              value={schedule?.waitDepositDetails?.depositAmount}
              variant="outlined"
              disabled={schedule?.waitDepositDetails?.upfrontDepositStatus === 'false' || schedule?.waitDepositDetails?.upfrontDepositStatus === ''}
              error={!!formErrors?.waitdepositAmount}
              helperText={formErrors?.waitdepositAmount || ""}
              onBlur={(e) => { handleBlur(e, 'waitdepositAmount', schedule?.waitDepositDetails) }}
              type="number"
              InputProps={{
                inputProps: {
                  min: 0, step: 'any'
                }
              }}
            />
          </Grid>
          <Grid item md={3}>
            <TextField
              name={getFieldName('waitdepositSymbol')}
              select
              SelectProps={{ native: true }}
              value={schedule?.waitDepositDetails?.depositSymbol}
              variant="outlined"
              onChange={(e) => handleScheduleChange(e)}
              //take care
              // disabled={schedule.waitDepositDetails.upfrontDepositStatus === 'false' || schedule.waitDepositDetails.upfrontDepositStatus === ''}
              defaultValue='flat'
            >
              {amountType.map((refund) => (
                <option
                  key={refund.key}
                  value={refund.value}
                >
                  {refund.key}
                </option>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

export default DepositDetailForm;
