import React, { useEffect, useState } from 'react';
import type { FC } from 'react';
import dayjs from 'dayjs';
import {
  Box,
  Autocomplete,
  TextField,
  Typography,
  Grid,
  Button,
  Divider,
  IconButton,
  Checkbox,
  FormControlLabel,
  FormControl,
  Radio,
  RadioGroup
} from '@material-ui/core';
import DesktopDatePicker from '@material-ui/lab/DesktopDatePicker';
import PencilIcon from 'src/icons/PencilAlt'
import { alldays } from 'src/utils/SelectOptions';
import { Utils } from 'src/services/Utils';
import { defaultRegion } from 'src/constants';
import moment from 'moment';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { ConfirmDialogNew } from 'src/components/common';
import ScheduleDetail from './ScheduleDetail';
import { useSelector, useDispatch } from 'src/store';
import ServiceTaxForm from './ServiceTaxForm';
import SingleDateDialogContent from './SingleDateDialogContent';
import { setType } from 'src/slices/serviceItem';
import { checkSingleDay, handleScheduleRedux, isDateEnabled, isDatesValid, updateScheduleAccounting, computeSingleDateChanges, getMaxSingleDate } from './BuyNowUtils';
import { setScheduleUpdate, setSingleDateChanges } from 'src/slices/serviceItem';
import { useTranslation } from 'react-i18next';

dayjs.extend(utc);
dayjs.extend(timezone);

interface ScheduleFormProps {
  schedule: any;
  handleChange?: any;
  handleBlur?: any;
  touched?: any;
  errors?: any;
  selectChange?: any;
  setFieldValue?: any;
  onAdd?: any;
  onDelete?: any;
  remainingDays?: any;
  values?: any;
  venueList?: any;
  handleTimePickerError?: any;
  formRef: any;
  isPackage?: boolean;
  addonList?: any;
  handleSlotError?: any;
  slotError?: any;
  setSlotError?: any;
  updateSlotSetting?: any
  handleInitialValues: any;
  detail: any
}

const ScheduleForm: FC<ScheduleFormProps> = (props: ScheduleFormProps) => {
  const [daysList, setDaysList] = useState([]);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { outletRegion, index, serviceItemType, buyNowErrors, scheduleTypeIndex, scheduleUpdate, isEdit, singleDateChanges } = useSelector((state) => state.serviceItem);
  const { schedule, handleChange, handleBlur, touched, errors, selectChange, setFieldValue, remainingDays, values, onAdd, onDelete, venueList, handleTimePickerError, addonList, handleInitialValues, formRef, detail } = props;
  const { days, isSingleDates } = schedule;
  const [openDatePopup, setOpenDatePopup] = useState<boolean>(false);
  const [openConfirmPopup, setOpenConfirmPopup] = useState<boolean>(false);
  const [openDateWarningPopup, setOpenDateWarningPopup] = useState<boolean>(false);
  const [daysError, setDaysError] = useState<string>("");
  const [dialogMsg, setDialogMsg] = useState<string>("");
  const [singleError, setSingleError] = useState<any>("");
  const [daysData, setDaysData] = useState<any>({});
  const [scheduleSingleDates, setScheduleSingleDates] = useState([]);
  console.log('values', values);
  console.log('schedule', schedule);
  console.log('singleDateChanges', singleDateChanges);

  useEffect(() => {
    if (remainingDays) {
      let d = alldays;
      remainingDays.forEach((element) => {
        d = d.filter((day) => day.value !== element.value);
        console.log('day= ', element.value);
      });
      setDaysList(d);
    }
  }, [remainingDays]);

  useEffect(() => {
    if (!!buyNowErrors && !!buyNowErrors?.schedules?.[index]) {
      setDaysError(buyNowErrors?.schedules?.[index]?.days);
    } else {
      setDaysError("");
    }
  }, [buyNowErrors]);

  const checkHoliday = (name, value, reason, detail, isDaychecked?: boolean) => {
    let error = false;
    if (!isDaychecked) {
      if (reason === "remove-option" && values.schedules[index].isSingleDates) {
        let singleDates = values.schedules[index].singleDates;
        {
          !!singleDates && singleDates.map((single) => {
            const dayIndex = single.dates && single.dates.findIndex((ddd) => (moment(ddd.date).format('dddd') === detail.option.title));
            if (dayIndex !== -1) {
              setDialogMsg("Are you sure you want to remove this day? Removing this will delete the single date schedule");
              setDaysData({ name, value, reason, detail });
              setOpenConfirmPopup(true);
              error = true;
            }
          })
        }
      }
    }
    return error;
  };

  const handleSelectChange = (name, value, reason, detail, isDaychecked?: boolean) => {
    // when removing option, check for single date
    if (!checkHoliday(name, value, reason, detail, isDaychecked)) {
      value.sort((a, b) => parseFloat(a.value) - parseFloat(b.value));
      setFieldValue(name, value);
      setDaysData({});
      if (name.includes('days')) {
        const map = { 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6, 'Sunday': 7 };
        value.sort((a, b) => {
          return map[a.title] - map[b.title];
        });
        console.log('reason=', reason, days);
        selectChange(value, reason, detail && detail.option, values);
      }
      if (name.includes('bookingDuration')) {
        handleScheduleChange();
      }
    }
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e?: any) => {
    if (e) {
      handleChange(e);
    }

    // update schedule redux to alert user
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }

    // if a field inside singleDates changed, recompute and append single-date changes
    if (e && e.currentTarget && e.currentTarget.name) {
      const fieldName: string = e.currentTarget.name;
      const isSingleDatesField = fieldName.includes(`schedules.${index}.singleDates`);
      if (isSingleDatesField) {
        const prevSingleDates = values?.schedules?.[index]?.singleDates ? Utils.copy(values.schedules[index].singleDates) : [];
        // Attempt to read next values from Formik ref after handleChange
        const currentValues = formRef && formRef.current && formRef.current.values ? formRef.current.values : null;
        const nextSingleDates = currentValues && currentValues.schedules && currentValues.schedules[index]
          ? currentValues.schedules[index].singleDates || []
          : prevSingleDates;
        const changes = computeSingleDateChanges(prevSingleDates, nextSingleDates);
        dispatch(setSingleDateChanges(index, changes));
      }
    }

  };

  const handleDateChange = (name, date, isDate?: any, isSingle?: boolean) => {
    let jsDate;
    
    if (isDate) {
      if (!date) {
        jsDate = date;
      } else {
        if ((name.includes('startDate') || name.includes('endDate')) && isSingleDates) {
          let holidayDate = isSingle ? date : getMaxSingleDate(values.schedules[index]);
          if (isDateEnabled(holidayDate, values.schedules[index], true, { name, date })) {
            // set date according to outlet's region
            const region = outletRegion ? outletRegion : defaultRegion;
            
            // Extract date components to avoid time inconsistencies
            const year = date.getFullYear();
            const month = date.getMonth() + 1;
            const day = date.getDate();
            const timeZoneString = `${month}/${day}/${year}, 02:00:00 PM`;          
            console.log(timeZoneString);
            let momentDate = moment.tz(timeZoneString, 'M/D/YYYY, hh:mm:ss A', region);
            // Convert to JavaScript Date object
            jsDate = momentDate;
            console.log(jsDate);
          } else {
            setOpenDateWarningPopup(true);
            return;
          }
        } else {
          // set date according to outlet's region
          const region = outletRegion ? outletRegion : defaultRegion;
          
          // Extract date components to avoid time inconsistencies
          const year = date.getFullYear();
          const month = date.getMonth() + 1;
          const day = date.getDate();
          const timeZoneString = `${month}/${day}/${year}, 02:00:00 PM`;          
          console.log(timeZoneString);
          let momentDate = moment.tz(timeZoneString, 'M/D/YYYY, hh:mm:ss A', region);
          // Convert to JavaScript Date object
          jsDate = momentDate;
          console.log(jsDate);
          console.log("day js", dayjs.tz(jsDate, region));
        }
      }
    }

    const e = {
      currentTarget: {
        name,
        value: isDate ? jsDate : date
      }
    };
    
    // handleChange(e);
    if (isSingle) {
      const abc = name.split('.');
      const efg = Utils.copy(scheduleSingleDates);
      efg[abc[3]].dates[abc[5]].date = isDate ? jsDate : date;
      setScheduleSingleDates(efg);
      // update the change the in form and update redux to alert user
      handleScheduleChange();
    } else {
      handleScheduleChange(e);
      if (name.includes('startDate')) {
        const e = {
          currentTarget: {
            name: `schedules.${index}.dateRange.0.startDate`,
            value: isDate ? jsDate : date
          }
        };
        handleScheduleChange(e);
      } else if (name.includes('endDate')) {
        const e = {
          currentTarget: {
            name: `schedules.${index}.dateRange.0.endDate`,
            value: isDate ? jsDate : date
          }
        };
        handleScheduleChange(e);
      }
    }
  };

  const handleSingleDate = (e, handleChange, values) => {
    let val = e.currentTarget.checked;

    if (!val) {
      setDialogMsg("Are you sure you want to remove single dates? Clicking this will remove all the single dates from this schedule.");
      setOpenConfirmPopup(true);
    } else {
      setOpenDatePopup(true);
    }
    handleScheduleChange();
  };

  const handleSaveDateDetails = () => {
    const ini = Utils.copy(values);
    const isDateValid = isDatesValid(scheduleSingleDates, ini.schedules[index]);

    if (isDateValid) {
      setSingleError("");
      setOpenDatePopup(false);

      if (!ini.schedules[index].isSingleDates) {
        ini.schedules[index].isSingleDates = true;
      }

      // capture previous single dates for change tracking (only if previously enabled)
      const prevSingleDates = values.schedules[index].isSingleDates ? Utils.copy(values.schedules[index].singleDates) : [];

      ini.schedules[index].singleDates = scheduleSingleDates.map((schData) => {
        if (Object.keys(schData).length < 3) {
          let newHolidayData = Utils.copy(ini.schedules[index].dateRange[0]);
          newHolidayData.purchaseItems.forEach((purItem) => {
            purItem.id = Utils.getuuId(); //4256
          })
          newHolidayData.reservationSlots = newHolidayData.reservationSlots.map((reser) => {
            reser.pricePerGame.forEach((pg: any) => {
              pg.id = Utils.getuuId();
            });
            reser.pricePerHours.forEach((ph: any) => {
              ph.id = Utils.getuuId();
            });
            reser.pricePerPerson.forEach((pp: any) => {
              pp.id = Utils.getuuId();
            });
            return reser;
          });
          return { ...schData, ...newHolidayData };
        }
        return schData;
      });

      // compute and store per-schedule single-date changes
      const changes = computeSingleDateChanges(prevSingleDates, ini.schedules[index].singleDates);
      console.log('changes', changes);
      dispatch(setSingleDateChanges(index, changes));

      // check for accounting
      const updatedAccountingData = updateScheduleAccounting(ini.schedules[index]);
      ini.schedules[index].accountingDataSet = updatedAccountingData;
      handleInitialValues(ini);
      handleScheduleChange(); //4262
    } else {
      setSingleError("Please check the date lies within the days of the schedule selected & there are no duplicates");
    }
  };

  const handleRemoveSingleDates = () => {
    const ini = Utils.copy(values);
    // capture previous single dates for change tracking if enabled
    const prevSingleDates = values.schedules[index].isSingleDates ? Utils.copy(values.schedules[index].singleDates) : [];
    ini.schedules[index].isSingleDates = false;
    ini.schedules[index].dateRange[0].isActive = true;
    ini.schedules[index].singleDates = [{
      dates: [{ date: new Date(), name: "" }]
    }];
    // on removing, track all previous dates as deleted
    const changes = computeSingleDateChanges(prevSingleDates, []);
    console.log('changes', changes);
    console.log('changes', { scheduleIndex: index, changes });
    dispatch(setSingleDateChanges(index, changes));
    // check for accounting
    const updatedAccountingData = updateScheduleAccounting(ini.schedules[index]);
    ini.schedules[index].accountingDataSet = updatedAccountingData;
    handleInitialValues(ini);
    setOpenConfirmPopup(false);
    dispatch(setType('dateRange'));

    // check for day handlechange
    if (daysData && Object.keys(daysData).length) {
      const { name, value, reason, detail } = daysData;
      handleSelectChange(name, value, reason, detail, true);
    }
  };

  const customHandleBlur = () => {
    let error = "";
    if (!days || !days.length) {
      error = "Days is required";
    } else {
      error = "";
    }

    // Update the formErrors state dynamically
    setDaysError(error);
  };

  const handleDefaultSchedule = (event) => {
    const { name, checked } = event?.target;
    const ini = Utils.copy(values);
    ini.schedules[index].dateRange[0].isActive = checked;
    handleInitialValues(ini);
    handleScheduleChange();
  }

  return (
    <>
      <ConfirmDialogNew
        cancelText="Cancel"
        color="success"
        okText="Save Details"
        open={openDatePopup}
        title="Holiday Special Dates"
        handleClose={() => { setOpenDatePopup(false); }}
        handleOk={() => { handleSaveDateDetails() }}
      >
        <SingleDateDialogContent schedule={schedule} values={values} handleDateChange={handleDateChange} index={index} handleChange={handleScheduleChange} singleError={singleError} handleInitialValues={handleInitialValues} setScheduleSingleDates={setScheduleSingleDates} scheduleSingleDates={scheduleSingleDates}
          detail={detail} />
      </ConfirmDialogNew>
      <ConfirmDialogNew
        cancelText="Cancel"
        color="error"
        okText="Confirm"
        open={openConfirmPopup}
        title="Holiday Special Dates confirmation"
        handleClose={() => { setOpenConfirmPopup(false); }}
        handleOk={() => { handleRemoveSingleDates() }}
      >
        <Typography variant="body1" color="textPrimary">{dialogMsg}</Typography>
      </ConfirmDialogNew>
      <ConfirmDialogNew
        okText="OK"
        icon
        color="primary"
        isCancelIcon
        open={openDateWarningPopup}
        title="Holiday Special Dates Warning"
        handleOk={() => { setOpenDateWarningPopup(false); }}
        handleIcon={() => { setOpenDateWarningPopup(false); }}
      >
        <Typography variant="body1" color="textPrimary">Please select a date that includes holiday date, or else remove the holiday date to proceed with this date</Typography>
      </ConfirmDialogNew>

      {serviceItemType === 'BUY_NOW' ? (
        <>
          <Box sx={{ mt: 2 }}>
            <Autocomplete
              id="days"
              multiple
              options={daysList}
              getOptionLabel={(option) => option.title}
              disableCloseOnSelect
              filterSelectedOptions
              value={days}
              onChange={(e, val, reason, detail) => handleSelectChange(`schedules.${index}.days`, val, reason, detail)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="outlined"
                  onBlur={customHandleBlur}
                  error={!!daysError}
                  helperText={daysError || ""}
                  label="Select Days"
                  name={`schedules.${index}.days`}
                />
              )}
            />
          </Box>
          <Typography
            color="textSecondary"
            sx={{
              my: 2
            }}
            variant="subtitle2"
          >
            Select Dates
          </Typography>
          <Grid
            container
            spacing={1}
            item
            md={12}
            marginBottom={2}
          >
            <Grid
              item
              md={2}
            >
              <DesktopDatePicker
                disablePast
                label="Start Date"
                onChange={(newDate) => handleDateChange(`schedules.${index}.startDate`, newDate, true)}
                renderInput={(inputProps) => (
                  <TextField
                    {...inputProps}
                    fullWidth
                    variant="outlined"
                    // onBlur={handleBlur}
                    // error={touched.schedules && errors.schedules ? (Boolean(touched.schedules[index].startDate && errors.schedules[index].startDate)) : null}
                    helperText=""
                    error={false}
                  />
                )}
                value={dayjs.tz(schedule.startDate, outletRegion || defaultRegion)}
              />
            </Grid>
            <Grid
              item
              md={2}
            >
              <DesktopDatePicker
                disablePast
                label="End Date"
                minDate={schedule.startDate}
                onChange={(newDate) => handleDateChange(`schedules.${index}.endDate`, newDate, true)}
                renderInput={(inputProps) => (
                  <TextField
                    {...inputProps}
                    fullWidth
                    // onBlur={handleBlur}
                    error={false}
                    helperText=""
                    variant="outlined"
                  />
                )}
                value={dayjs.tz(schedule.endDate, outletRegion || defaultRegion)}
              />
            </Grid>
          </Grid>

          {/** Single Date */}
          <Grid
            item
            container
            md={12}
            spacing={1}
            sx={{ my: 2 }}
          >
            <Grid
              item
              md={12}
            >
              <FormControlLabel
                control={(
                  <Checkbox
                    onChange={(e) => handleSingleDate(e, handleChange, values)}
                    color="primary"
                    value={schedule.isSingleDates}
                    disabled={!days.length || checkSingleDay(schedule)}
                    name={`schedules.${index}.isSingleDates`}
                    checked={schedule.isSingleDates}
                  />
                )}
                label="Do you want to add Holiday Special Dates?"
              />
              {schedule.isSingleDates &&
                <IconButton
                  sx={{
                    justifyContent: "center",
                    alignItems: "center"
                  }}
                  onClick={() => setOpenDatePopup(true)}
                >
                  <PencilIcon fontSize="medium" />
                </IconButton>
              }
            </Grid>
            <Grid item md={12}>
              <FormControlLabel
                control={(
                  <Checkbox
                    onChange={(e) => handleDefaultSchedule(e)}
                    name={`values.schedules.${index}.dateRange.${0}.isActive`}
                    color="primary"
                    checked={schedule.dateRange[0].isActive}
                    value={schedule.dateRange[0].isActive}
                    disabled={!schedule.isSingleDates}
                  />
                )}
                label="Enable Default Schedule"
              />
              <Typography color={"textSecondary"} sx={{ fontStyle: "italic" }}>{schedule.dateRange[0].isActive ? t('buynow.disableDefaultMsg') : t('buynow.enableDefaultMsg')}</Typography>
            </Grid>
          </Grid>
          {/** Single Date */}

          <ScheduleDetail
            venueList={venueList}
            addonList={addonList}
            formProps={{ values, touched, errors, handleChange, handleBlur, setFieldValue, handleInitialValues, onAdd, onDelete, formRef }}
            handleSelectChange={handleSelectChange}
            handleTimePickerError={handleTimePickerError}
          />

          {/** processing fee form */}
          <>
            <Grid
              container
              spacing={1}
              sx={{ my: 1 }}
            >
              <Grid
                item
                md
              >
                <Typography
                  color="textPrimary"
                  variant="subtitle1"
                >
                  Processing Fee
                </Typography>
              </Grid>
            </Grid>
            <Box
              sx={{
                border: 1,
                borderRadius: 1,
                borderColor: '#E0E0E0',
                mt: 2,
                p: 2,
                pr: 0
              }}
            >
              <ServiceTaxForm formProps={{ values, touched, errors, handleChange, handleBlur, setFieldValue, handleInitialValues, onAdd, onDelete, formRef }} addonList={addonList} venueList={venueList} />
            </Box>
          </>
          {/** processing fee form */}
        </>
      ) : null}

    </>
  );
};

export default ScheduleForm;