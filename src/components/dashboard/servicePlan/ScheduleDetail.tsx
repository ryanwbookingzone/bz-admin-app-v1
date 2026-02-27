import { Autocomplete, Box, Button, Checkbox, FormControl, FormControlLabel, Grid, IconButton, Radio, RadioGroup, TextField, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'src/store';
import type { FC } from 'react';
import moment from 'moment';
import { setScheduleDetail, setScheduleTypeIndex, setSlotType, setType, setScheduleUpdate, setSingleDateChanges } from 'src/slices/serviceItem';
import TrashIcon from '../../../icons/Trash';
import CheckBoxOutlineBlankIcon from '@material-ui/icons/CheckBoxOutlineBlank';
import CheckBoxIcon from '@material-ui/icons/CheckBox';
import { hours } from 'src/utils/SelectOptions';
import { Utils } from 'src/services/Utils';
import VenueDetailForm from './schedules/VenueDetailForm';
import CustomizationSettingForm from './schedules/CustomizationSettingForm';
import NewGameCardForm from './schedules/NewGameCardForm';
import PurchaseItemForm from './schedules/PurchaseItemForm';
import ReservationForm from './schedules/reservations/ReservationForm';
import DepositDetailForm from './schedules/DepositDetailForm';
import { computeSingleDateChanges, handleScheduleRedux, updateScheduleAccounting } from './BuyNowUtils';
import SpecialDates from './SpecialDates';

interface ScheduleDetailProps {
  venueList: any;
  formProps: any;
  handleSelectChange: any;
  handleTimePickerError: any;
  addonList: any;
}

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = (
  <CheckBoxIcon
    fontSize="small"
    color="primary"
  />
);

const errorJson = {
  bookingDuration: "",
  maxGame: "",
  minGuest: "",
  maxGuest: "",
  guestPerPackage: "",
  maxPackageAllowed: "",
  maxGuestAllowed: ""
}

const ScheduleDetail: FC<ScheduleDetailProps> = (props: ScheduleDetailProps) => {
  const dispatch = useDispatch();
  const { outletRegion, index, scheduleTypeIndex, type, isNewPlan, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const { venueList, formProps, handleSelectChange, handleTimePickerError } = props;
  const { values, handleChange, formRef } = formProps;
  const [scheduleType, setScheduleType] = useState<string>('default');
  const [slotTypeValue, setSlotTypeValue] = useState<any>(['session']);
  const [currentScheduleTypeIndex, setCurrentScheduleTypeIndex] = useState<number>(0);
  const [singleDateIndex, setSingleDateIndex] = useState<number>(0);
  const [formErrors, setFormErrors] = useState(errorJson);
  const schedule = isNewPlan ? (scheduleType === 'single' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];
  const { bookingDuration } = schedule;
  const { isSingleDates, accountingDataSet } = values.schedules[index];
  console.log('scheduleUpdate', scheduleUpdate);

  useEffect(() => {
    if (!isSingleDates) {
      handleSelectedSchedule('default');
    }
  }, [isSingleDates])

  useEffect(() => {
    handleSelectedSchedule('default');
  }, [index]);

  useEffect(() => {
    // Check if buyNowErrors is available and schedule index exists in buyNowErrors
    if (buyNowErrors && buyNowErrors.schedules && buyNowErrors.schedules[index]) {
      const updatedFormErrors = { ...errorJson };  // Create a new object to avoid direct mutation

      // Loop over all keys in errorJson and check if there are any errors in buyNowErrors
      Object.keys(errorJson).forEach((key) => {
        const errorMessage = scheduleType === 'single' ? buyNowErrors?.schedules?.[index]?.singleDates?.[scheduleTypeIndex]?.[key] : buyNowErrors?.schedules?.[index]?.dateRange?.[scheduleTypeIndex]?.[key];
        if (errorMessage) {
          updatedFormErrors[key] = errorMessage;
        } else {
          updatedFormErrors[key] = "";  // If no error, set as empty string
        }
      });

      // Update formErrors state
      setFormErrors(updatedFormErrors);
    }
  }, [buyNowErrors, index, type]);

  useEffect(() => {
    dispatch(setType(scheduleType === 'default' ? 'dateRange' : 'singleDates'));
    dispatch(setScheduleTypeIndex(scheduleType === 'default' ? currentScheduleTypeIndex : singleDateIndex));
    dispatch(setScheduleDetail(schedule));
  }, []);

  const handleSlotTypeChange = (value) => {
    slotTypeValue[index] = value;
    setSlotTypeValue([...slotTypeValue]);
    dispatch(setSlotType([...slotTypeValue]));
  };

  const handleSelectedSchedule = (type: string, ind?: number) => {
    if (type === 'default') {
      setScheduleType(type);
      setCurrentScheduleTypeIndex(0);
      setSingleDateIndex(undefined);
      dispatch(setScheduleDetail(values.schedules[index].dateRange[0]));
    } else if (type === 'single') {
      setScheduleType(type);
      setCurrentScheduleTypeIndex(ind + 1);
      setSingleDateIndex(ind);
      dispatch(setScheduleDetail(values.schedules[index].singleDates[ind]));
    }

    dispatch(setType(type === 'default' ? 'dateRange' : 'singleDates'));
    dispatch(setScheduleTypeIndex(type === 'default' ? 0 : ind));
    // dispatch(setScheduleDetail(schedule));
  };

  const getFieldName = (name) => {
    if (isNewPlan) {
      if (name === 'perHourAsGuest') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perHourAsGuest`;
      } else if (name === 'reservationSlotType') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlotType`;
      } else if (name === 'bookingDuration') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.bookingDuration`;
      } else if (name === 'maxGame') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.maxGame`;
      } else if (name === 'perGameDuration') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perGameDuration`;
      } else if (name === 'minGuest') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.minGuest`;
      } else if (name === 'maxGuest') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.maxGuest`;
      } else if (name === 'guestPerPackage') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.guestPerPackage`;
      } else if (name === 'maxPackageAllowed') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.maxPackageAllowed`;
      } else if (name === 'maxGuestAllowed') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.maxGuestAllowed`;
      } else if (name === 'note') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.note`;
      }
    } else {
      if (name === 'perHourAsGuest') {
        return `schedules.${index}.perHourAsGuest`;
      } else if (name === 'reservationSlotType') {
        return `schedules.${index}.reservationSlotType`;
      } else if (name === 'bookingDuration') {
        return `schedules.${index}.bookingDuration`;
      } else if (name === 'maxGame') {
        return `schedules.${index}.maxGame`;
      } else if (name === 'perGameDuration') {
        return `schedules.${index}.perGameDuration`;
      } else if (name === 'minGuest') {
        return `schedules.${index}.minGuest`;
      } else if (name === 'maxGuest') {
        return `schedules.${index}.maxGuest`;
      } else if (name === 'guestPerPackage') {
        return `schedules.${index}.guestPerPackage`;
      } else if (name === 'maxPackageAllowed') {
        return `schedules.${index}.maxPackageAllowed`;
      } else if (name === 'maxGuestAllowed') {
        return `schedules.${index}.maxGuestAllowed`;
      } else if (name === 'note') {
        return `schedules.${index}.note`;
      }
    }
  };

  const handleBlur = (event, name) => {
    let { value } = event.target;
    value = value ? parseFloat(value) : value;
    let error = "";
    if (name === "bookingDuration") {
      if (schedule.perHour && schedule.perHour.visible) {
        if (values.packageStatus && schedule.reservationSlotType !== 'range') {
          return;
        } else if (schedule && !schedule.bookingDuration || (schedule && schedule.bookingDuration.length === 0)) {
          error = "bookingDuration is required";
        } else {
          error = "";
        }
      }
    }
    if (name === "minGuest") {
      if (!value) {
        error = "minGuest is required";
      } else if (value < 0) {
        error = "minGuest should be positive"
      } else if (schedule.maxGuest && value > schedule.maxGuest) {
        error = "minguest should be less than maxguest"
      } else {
        error = "";
      }
    }
    if (name === "maxGuest") {
      if (!value) {
        error = "maxGuest is required";
      } else if (value < 0) {
        error = "maxGuest should be positive";
      } else if (value < schedule.minGuest) {
        error = "maxGuest should be greater than minguest";
      } else if (schedule.maxGuestAllowed && value > schedule.maxGuestAllowed) {
        error = "maxGuest should be less than maxGuestAllowed";
      } else {
        error = "";
      }
    }
    if (name === "maxGame") {
      if (schedule.perGame && schedule.perGame.visible) {
        if (!value) {
          error = "maxGame is required";
        } else if (value < 0) {
          error = "maxGame should be positive"
        } else {
          error = "";
        }
      }
    }
    if (name === "maxGuestAllowed") {
      if (!value) {
        error = "maxGuestAllowed is required";
      } else if (value < 0) {
        error = "maxGuestAllowed should be positive"
      } else if (value < schedule.maxGuest) {
        error = "maxGuestAllowed should be greater than maxGuest"
      } else {
        error = "";
      }
    }
    if (name === "guestPerPackage") {
      if (schedule.perHour && schedule.perHour.visible && values.packageStatus) {
        if (!value) {
          error = "guestPerPackage is required";
        } else if (value < 0) {
          error = "guestPerPackage should be positive"
        } else if (value < schedule.minGuest) {
          error = "guestPerPackage should be greater than minGuest"
        } else if (value > schedule.maxGuestAllowed) {
          error = "guestPerPackage should be less than maxGuestAllowed"
        } else {
          error = "";
        }
      }
    }

    // Update the formErrors state dynamically
    setFormErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));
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

  const getDatesBtnText = (dates) => {
    let text = '';
    dates.forEach((date) => {
      text = `${text}${text ? ', ' : ''}${date.name ? date.name : moment.tz(date.date, outletRegion).format('ll')}`
    })
    return text;
  }

  const handleDeleteSingleDates = (i) => {
    const ini = Utils.copy(values);
    ini.schedules[index].singleDates.splice(i, 1);
    // check for accounting
    const updatedAccountingData = updateScheduleAccounting(ini.schedules[index]);
    ini.schedules[index].accountingDataSet = updatedAccountingData;
    formProps.handleInitialValues(ini);
    handleScheduleChange();
    handleSelectedSchedule('default');
  };

  return (
    <>
      {/**Schedule Buttons */}
      <SpecialDates
      values={values}
      index={index}
      scheduleType={scheduleType}
      singleDateIndex={singleDateIndex}
      handleSelectedSchedule={handleSelectedSchedule}
      handleDeleteSingleDates={handleDeleteSingleDates}
      getDatesBtnText={getDatesBtnText}
    />
      {/**Schedule Buttons */}

      {/**venue details */}
      <VenueDetailForm venueList={venueList} formProps={formProps} />
      {/**venue details */}

      {/**Buy Now Customization Settings*/}
      <CustomizationSettingForm formProps={formProps} />
      {/**Buy Now Customization Settings*/}

      {/**Guest Settings */}
      {schedule && schedule.perHour && schedule.perHour.visible ? <Box sx={{ mt: 3 }}>
        <Typography
          color="textPrimary"
          variant="subtitle1"
        >
          Price per slot/ per hour calculation should be according to guest or slot?
        </Typography>
        <FormControl>
          <RadioGroup
            row
            id="perHourAsGuest"
            aria-labelledby="demo-radio-buttons-group-label"
            name={getFieldName('perHourAsGuest')}
            onChange={(e) => handleScheduleChange(e)}
            value={schedule.perHourAsGuest}
          >
            <FormControlLabel value="guest" control={<Radio color='primary' />} label="Guest" disabled={values.packageStatus} />
            <FormControlLabel value="slot" control={<Radio color='primary' />} label="Slot" />
          </RadioGroup>
        </FormControl>
        {values.packageStatus ? <>
          <Typography
            color="textPrimary"
            variant="subtitle1"
          >
            Reservation slots should be session or time range?
          </Typography>
          <FormControl>
            <RadioGroup
              row
              id="reservationSlotType"
              aria-labelledby="demo-radio-buttons-group-label"
              name={getFieldName('reservationSlotType')}
              onChange={(event) => { handleScheduleChange(event); handleSlotTypeChange(event.currentTarget.value); }}
              value={schedule.reservationSlotType}
            >
              <FormControlLabel value="session" control={<Radio color='primary' />} label="Session" />
              <FormControlLabel value="range" control={<Radio color='primary' />} label="Time range" />
            </RadioGroup>
          </FormControl>
        </> : null}
        {values.packageStatus && schedule.reservationSlotType === 'session' ? null :
          <Autocomplete
            id="bookingduration"
            multiple
            options={hours}
            disableCloseOnSelect
            getOptionLabel={(option) => option.title}
            getOptionSelected={(option, value) => option.title === value.title}
            value={bookingDuration}
            onChange={(e, val, reason, detail) => handleSelectChange(getFieldName('bookingDuration'), val, reason, detail)}
            renderOption={(prop, option, { selected }) => (
              <li {...prop}>
                <Checkbox
                  icon={icon}
                  checkedIcon={checkedIcon}
                  style={{ marginRight: 8 }}
                  checked={selected}
                />
                {option.title}
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="outlined"
                label="Booking Duration"
                onBlur={(e) => handleBlur(e, 'bookingDuration')} // Custom Handle onBlur
                name="bookingDuration"
                error={!!formErrors?.bookingDuration} // Show error if it exists
                helperText={formErrors?.bookingDuration || ""} // Show error message
              />
            )}
          />

        }
      </Box> : null}
      <Grid
        container
        spacing={1}
        item
        md={12}
        marginBottom={2}
      >
        {schedule && schedule.perGame && schedule.perGame.visible ?
          <>
            <Grid item md={2}>
              <Typography
                color="textSecondary"
                sx={{
                  my: 2
                }}
                variant="subtitle2"
              >
                Max {schedule.gameDesc ? schedule.gameDesc : 'Event'} Allowed
              </Typography>
              <TextField
                fullWidth
                label={schedule.gameDesc ? schedule.gameDesc : 'Event'}
                name={getFieldName('maxGame')}
                onBlur={(e) => handleBlur(e, 'maxGame')}
                error={!!formErrors?.maxGame} // Show error if it exists
                helperText={formErrors?.maxGame} // Show error message
                onChange={(e) => handleScheduleChange(e)}
                value={schedule.maxGame}
                variant="outlined"
                type="number"
                InputProps={{
                  inputProps: {
                    min: 1
                  }
                }}
              />
            </Grid>
            <Grid item md={2}>
              <Typography
                color="textSecondary"
                sx={{
                  my: 2
                }}
                variant="subtitle2"
              >
                Per {schedule.gameDesc ? schedule.gameDesc : 'Event'} Duration
              </Typography>
              <TextField
                fullWidth
                label="Duration (in minutes)"
                // ref={formRef}
                name={getFieldName('perGameDuration')}
                onChange={(e) => handleScheduleChange(e)}
                value={schedule.perGameDuration}
                variant="outlined"
                type="number"
                InputProps={{
                  inputProps: {
                    min: 1
                  }
                }}
              />
            </Grid>
          </>
          : null}
        {(schedule && schedule.perGame && schedule.perGame.visible) || (schedule && schedule.perHour && schedule.perHour.visible) || (schedule && schedule.perPerson && schedule.perPerson.visible) ? <>
          <Grid
            item
            md={2}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Min Guests Allowed
            </Typography>
            <TextField
              fullWidth
              label="Guests"
              name={getFieldName('minGuest')}
              onChange={(e) => handleScheduleChange(e)}
              onBlur={(e) => handleBlur(e, 'minGuest')}
              defaultValue="1"
              error={!!formErrors?.minGuest} // Show error if it exists
              helperText={formErrors?.minGuest} // Display error message
              type="number"
              value={schedule.minGuest}
              variant="outlined"
              InputProps={{
                inputProps: {
                  min: 1
                }
              }}
              disabled={values.sessionStatus || values.packageStatus}
            />
          </Grid>
          <Grid
            item
            md={2}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Max Guest Per Slot
            </Typography>
            <TextField
              fullWidth
              label="Guests"
              name={getFieldName('maxGuest')}
              error={!!formErrors?.maxGuest} // Show error if it exists
              helperText={formErrors?.maxGuest} // Display error message
              onChange={(e) => handleScheduleChange(e)}
              onBlur={(e) => handleBlur(e, 'maxGuest')}
              type="number"
              value={schedule.maxGuest}
              variant="outlined"
              InputProps={{
                inputProps: {
                  min: schedule.minGuest
                  // min: 1
                }
              }}
              disabled={values.sessionStatus}
            />
          </Grid>
          <Grid
            item
            md={2}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Max Guests Allowed
            </Typography>
            <TextField
              fullWidth
              label="Guests"
              name={getFieldName('maxGuestAllowed')}
              onChange={(e) => handleScheduleChange(e)}
              onBlur={(e) => handleBlur(e, 'maxGuestAllowed')}
              error={!!formErrors?.maxGuestAllowed} // Show error if it exists
              helperText={formErrors?.maxGuestAllowed} // Display error message
              defaultValue="1"
              type="number"
              value={schedule.maxGuestAllowed}
              variant="outlined"
              InputProps={{
                inputProps: {
                  min: 1
                }
              }}
            />
          </Grid>
        </> : null}
        {(values.packageStatus && schedule && schedule.perHour && schedule.perHour.visible) ? <>
          <Grid
            item
            md={2}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Guest Per Package
            </Typography>
            <TextField
              fullWidth
              label="Guests"
              name={getFieldName('guestPerPackage')}
              error={!!formErrors?.guestPerPackage} // Show error if it exists
              helperText={formErrors?.guestPerPackage} // Display error message
              onChange={(e) => handleScheduleChange(e)}
              onBlur={(e) => handleBlur(e, 'guestPerPackage')}
              type="number"
              value={schedule.guestPerPackage}
              variant="outlined"
              InputProps={{
                inputProps: {
                  min: schedule.minGuest
                  // min: 1
                }
              }}
            />
          </Grid>
          <Grid
            item
            md={2}>
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Max Packages Allowed
            </Typography>
            <TextField
              fullWidth
              autoComplete="off"
              name={getFieldName('maxPackageAllowed')}
              value={schedule.maxPackageAllowed}
              label="Package Count"
              error={!!formErrors?.maxPackageAllowed} // Show error if it exists
              helperText={formErrors?.maxPackageAllowed} // Display error message
              onChange={(e) => handleScheduleChange(e)}
              onBlur={(e) => handleBlur(e, 'maxPackageAllowed')}
              type="number"
              InputProps={{
                inputProps: {
                  min: 1
                }
              }}
            />
          </Grid>
        </> : null}

      </Grid>
      {/**Guest Settings */}

      {/**GameCard Form */}
      {values.gameCardStatus && schedule.showGameCard &&
        <NewGameCardForm schedule={schedule} index={index} formProps={formProps} type={type} scheduleTypeIndex={scheduleTypeIndex} />}
      {/**GameCard Form */}

      {/**Purchase Items Form */}
      <PurchaseItemForm schedule={schedule} index={index} formProps={formProps} type={type} scheduleTypeIndex={scheduleTypeIndex} />
      {/**Purchase Items Form */}

      {/** Reservation Slot Details */}
      <ReservationForm formProps={formProps} handleTimePickerError={handleTimePickerError} handleSelectChange={handleSelectChange} />
      {/** Reservation Slot Details */}

      {/** Notes */}
      <Box sx={{ mt: 2 }}>
        <TextField
          fullWidth
          multiline
          rows={2}
          label="Add Notes"
          name={getFieldName('note')}
          onChange={(e) => handleScheduleChange(e)}
          value={schedule.note}
          variant="outlined"
        />
      </Box>
      {/** Notes */}

      {/** deposit detail form */}
      {!!type && <>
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
              Refund & Upfront Deposit Details
            </Typography>
          </Grid>
        </Grid>
        <Box
          sx={{
            border: 1,
            borderRadius: 1,
            borderColor: '#E0E0E0',
            mt: 2,
            p: 2
          }}
        >
          <DepositDetailForm formProps={formProps} />
        </Box>
      </>}
      {/** deposit detail form */}

    </>
  );
};

export default ScheduleDetail;