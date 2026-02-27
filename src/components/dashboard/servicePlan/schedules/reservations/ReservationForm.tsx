import { Grid, FormControlLabel, Checkbox, TextField, Typography, Box, Button, IconButton, Divider, Autocomplete } from '@material-ui/core';
import React, { useState, useEffect, FC } from 'react';
import PlusIcon from '../../../../../icons/Plus';
import { pricePerGameJson, pricePerHoursJson, pricePerPersonJson } from 'src/utils/InitialValues';
import TrashIcon from '../../../../../icons/Trash';
import { useDispatch, useSelector } from 'src/store';
import { setScheduleUpdate, setTimeframeError } from "src/slices/serviceItem";
import { Utils } from 'src/services/Utils';
import { packageJson, reservationJson } from 'src/utils/ServicesJson';
import BzTimePicker from 'src/components/common/BzTimePicker';
import { defaultRegion } from 'src/constants';
import moment from 'moment';
import { timeincrements } from 'src/utils/SelectOptions';
import PerPersonForm from './PerPersonForm';
import PerHourForm from './PerHourForm';
import PerGameForm from './PerGameForm';
import { ITEMS } from 'src/types/accounting';
import { handleScheduleRedux, getReservationTimes } from '../../BuyNowUtils';
import momentTz from 'moment-timezone';

interface ReservationFormProps {
  formProps: any;
  handleTimePickerError: any;
  handleSelectChange: any;
}

const errorJson = {
  increment: ""
}

const ReservationForm: FC<ReservationFormProps> = (props: ReservationFormProps) => {
  const { formProps, handleTimePickerError } = props;
  const { isNewPlan, outletRegion, index, type, scheduleTypeIndex, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const { values, handleInitialValues, handleChange, setFieldValue } = formProps;
  const { packageStatus } = values;
  const dispatch = useDispatch();
  const [reservations, setReservation] = useState([]);
  const [sameTimeFrame, setSameTimeFrame] = useState<boolean>(false);
  const [timeIncrement, setTimeIncrement] = useState<string>('');
  const [isSlotSetting, setIsSlotSetting] = useState(false);
  const [timeOverlap, setTimeOverlap] = useState([]);
  const [errorMsgs, setErrorMsgs] = useState({});
  const [formErrors, setFormErrors] = useState([errorJson]);
  const [isSameTimezone, setIsSameTimezone] = useState(false);
  const schedule = isNewPlan ? (type === 'singleDates' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];
  const { customerTypes, personTypes, reservationSlots } = schedule;

  useEffect(() => {
    setReservation(reservationSlots);
    const systemTimezone = momentTz.tz(momentTz.tz.guess()).format('z');
    const outletTimezone = momentTz.tz(outletRegion || defaultRegion).format('z');
    console.log(systemTimezone, outletTimezone);
    if (systemTimezone === outletTimezone) {
      setIsSameTimezone(true);
    }
  }, [reservationSlots]);

  useEffect(() => {
    // Check if buyNowErrors is available and schedule index exists in buyNowErrors
    if (buyNowErrors && buyNowErrors.schedules && buyNowErrors.schedules[index] && buyNowErrors.schedules[index]) {
      let error = [];

      if (type === 'dateRange' && buyNowErrors.schedules[index]?.dateRange?.[scheduleTypeIndex]?.reservationSlots) {
        let reservationErrors = buyNowErrors.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
        reservationErrors.length && reservationErrors.map((reser) => {
          if (!!reser.increment) {
            error.push({ increment: reser.increment })
          }
        })
      } else if (type === 'singleDates' && buyNowErrors.schedules[index]?.singleDates?.[scheduleTypeIndex]?.reservationSlots) {
        let reservationErrors = buyNowErrors.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
        reservationErrors.length && reservationErrors.map((reser) => {
          if (!!reser.increment) {
            error.push({ increment: reser.increment })
          }
        })
      }

      setFormErrors(error);
    }
  }, [buyNowErrors, index, type]);

  const getFieldName = (name: string, i?: number) => {
    if (isNewPlan) {
      if (name === 'customerTypes') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.customerTypes`;
      } else if (name === 'personTypes') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.personTypes`;
      } else if (name === 'isSlotSetting') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${0}.pricePerPerson.${0}.isSlotSetting`;
      } else if (name === 'from') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${i}.from`;
      } else if (name === 'to') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${i}.to`
      } else if (name === 'increment') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${i}.increment`;
      } else if (name === 'musicDes') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${i}.musicDes`;
      }
    } else {
      if (name === 'customerTypes') {
        return `schedules.${index}.customerTypes`
      } else if (name === 'personTypes') {
        return `schedules.${index}.personTypes`;
      } else if (name === 'isSlotSetting') {
        return `schedules.${index}.reservationSlots.${0}.pricePerPerson.${0}.isSlotSetting`;
      } else if (name === 'from') {
        return `schedules.${index}.reservationSlots.${i}.from`
      } else if (name === 'to') {
        return `schedules.${index}.reservationSlots.${i}.to`
      } else if (name === 'increment') {
        return `schedules.${index}.reservationSlots.${i}.increment`;
      } else if (name === 'musicDes') {
        return `schedules.${index}.reservationSlots.${i}.musicDes`;
      }
    }
  };

  // update the change the in form and update redux to alert user
  const handleScheduleReduxUpdate = () => {
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }
  };

  const handleSlotSetting = (name, value) => {
    let slot = schedule.reservationSlots;
    slot.forEach((sl, reserIndex) => {
      sl.pricePerPerson.map((pp, ppIndex) => {
        const e = {
          target: {
            name,
            value: value
          }
        };
        handleScheduleChange(e);
        if (!value && pp.timeFrame && pp.timeFrame.length && pp.timeFrame.length > 1) {
          const ids = pp.timeFrame.map(obj => obj.time);
          console.log(ids);
          const set = new Set(ids);
          const result = set.size < pp.timeFrame.length;
          if (result) {
            setSameTimeFrame(true);
            dispatch(setTimeframeError(true));
          }
        }
      })
    })
    setIsSlotSetting(value);
  };

  const showTimeFrame = () => {
    let status = true;
    if (values.sessionStatus) {
      status = false;
    } else if (values.packageStatus && schedule.reservationSlotType === 'session') {
      status = false;
    }
    return status;
  };

  const handleDateChange = (name, date, isDate?: any) => {
    let jsDate;
    if (isDate) {
      // set date according to outlet's region
      const region = outletRegion ? outletRegion : defaultRegion;
      let options = {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        timeZone: region
      };

      let timeZoneString = date.toLocaleString('en-US', options);
      console.log(timeZoneString);
      let momentDate = moment.tz(timeZoneString, 'M/D/YYYY, h:mm:ss A', outletRegion);
      // Convert to JavaScript Date object
      jsDate = momentDate;
      console.log(jsDate);
    }

    const e = {
      currentTarget: {
        name,
        value: isDate ? jsDate : date
      }
    };
    handleScheduleChange(e);
  };

  const handleTimePickerChange = (name, time, index, key, timeMin) => {
    console.log('time', time);
    handleScheduleReduxUpdate();
    handleDateChange(name, time);
    if (key === 'start') {
      handleDateChange(name.replace('from', 'fromMin'), timeMin);
    } else if (key === 'end') {
      handleDateChange(name.replace('to', 'toMin'), timeMin);
    }
    let times = timeOverlap;
    let fromToList = [];
    if (index === 0 && reservations.length === 1 && (reservations[0].from === null || reservations[0].to === null)) {
      if (key === 'start') {
        fromToList[index] = { from: timeMin, to: reservations[0].toMin }
      } else {
        fromToList[index] = { from: reservations[0].fromMin, to: timeMin }
      }
    } else {
      reservations.forEach((rslot, slotIndex) => {
        fromToList[slotIndex] = { from: rslot.fromMin, to: rslot.toMin };
        if (slotIndex !== index) {
          let finded = 0;
          if (key === 'start') {
            fromToList.forEach((ft: any, ftI: number) => {
              if (ftI <= slotIndex && (ft.from === timeMin || (timeMin > ft.from && timeMin < ft.to) || (ft.to < ft.from && timeMin < ft.to))) {
                finded = 1;
              }
            })
          } else {
            fromToList.forEach((ft: any, ftI: number) => {
              if (ftI <= slotIndex && (timeMin > ft.from && timeMin < ft.to) || (ft.to < ft.from && timeMin > ft.from)) {
                finded = 1;
              }
            })
          }
          if (finded) {
            console.log('overlap');
            times.push(index);
          } else {
            var idx = times.indexOf(index);
            if (idx !== -1) {
              times.splice(idx, 1);
            }

          }
        } else {
          if ((errorMsgs !== null || errorMsgs !== undefined) && errorMsgs[index]) {
            delete errorMsgs[index];
            setErrorMsgs(errorMsgs);
            handleTimePickerError(errorMsgs);
          }
        }
      })
      setTimeOverlap(times);
    }
  };

  const onTimeChange = (timeIncrement) => {
    const ini = Utils.copy(values);
    let reser;
    if (isNewPlan) {
      if (type === 'dateRange') {
        reser = ini.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
      } else {
        reser = ini.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
      }
    } else {
      reser = ini.schedules[index].reservationSlots
    }
    reser && reser.forEach((re) => {
      re.increment = timeIncrement;
    });
    handleScheduleReduxUpdate();
    handleInitialValues(ini);
  }

  const handleTimeIncrement = (name, value, setFieldValue) => {
    setFieldValue(name, value);
    setTimeIncrement(value);
    onTimeChange(value);

    // update initial values
    const ini = values;
    let reser;
    if (isNewPlan) {
      if (type === 'dateRange') {
        reser = ini.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
      } else {
        reser = ini.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
      }
    } else {
      reser = ini.schedules[index].reservationSlots
    }
    reser && reser.forEach((re) => {
      re.increment = value;
    });
    handleScheduleReduxUpdate();
    handleInitialValues(ini);
  };

  const handleAdd = (name, custType: string, custTypeIndex: number, customerTypes?: any, items?: any) => {
    const ini = Utils.copy(values);
    switch (name) {
      case 'customerType':
        let reser;
        if (isNewPlan) {
          if (type === 'dateRange') {
            reser = ini.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
            ini.schedules[index].dateRange[0].customerTypes = customerTypes;
          } else {
            reser = ini.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
            ini.schedules[index].singleDates[scheduleTypeIndex].customerTypes = customerTypes;
          }
        } else {
          reser = ini.schedules[index].reservationSlots;
          ini.values.schedules[index].customerTypes = customerTypes;
        }
        reser && reser.forEach((re) => {
          if ((custTypeIndex === 0 || custTypeIndex) && custTypeIndex !== undefined) {
            re.pricePerGame[custTypeIndex] = { ...re.pricePerGame[custTypeIndex], type: custType };
          } else {
            re.pricePerGame.push({
              id: Utils.getuuId(),
              type: custType,
              price: '',
              items: [],
              currencySymbol: '$',

            });
          }
        });

        // if name update, update accounting Data Set
        const accounting = Utils.copy(values.schedules[index].accountingDataSet ? values.schedules[index]?.accountingDataSet : []);
        if (items && accounting && accounting.length) {
          let name1 = custType;
          const accIndex = accounting.findIndex((acc: any) => acc.id === items.id);
          if (accIndex !== -1) {
            accounting[accIndex].name = name1;
          } else if (name1.length) {
            accounting.push({
              name: name1,
              id: items.id,
              type: ITEMS.guest
            })
          }
          ini.schedules[index].accountingDataSet = accounting;
        }

        handleInitialValues(ini);
        break;
      case 'personType':
        let reser1;
        if (isNewPlan) {
          if (type === 'dateRange') {
            reser1 = ini.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
            ini.schedules[index].dateRange[0].personTypes = customerTypes;
          } else {
            reser1 = ini.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
            ini.schedules[index].singleDates[scheduleTypeIndex].personTypes = customerTypes;
          }
        } else {
          reser = ini.schedules[index].reservationSlots;
          ini.values.schedules[index].personTypes = customerTypes;
        }
        reser1 && reser1.forEach((re) => {
          if ((custTypeIndex === 0 || custTypeIndex) && custTypeIndex !== undefined) {
            re.pricePerPerson[custTypeIndex] = { ...re.pricePerPerson[custTypeIndex], type: custType };
          } else {
            re.pricePerPerson.push({
              type: custType,
              id: Utils.getuuId(),
              timeFrame: [{
                time: '',
                price: '',
                items: [],
                currencySymbol: '$'
              }]
            });
          }
        });

        // if name update, update accounting Data Set
        const accounting2 = Utils.copy(values.schedules[index].accountingDataSet ? values.schedules[index]?.accountingDataSet : []);
        if (items && accounting2 && accounting2.length) {
          let name1 = custType;
          const accIndex = accounting2.findIndex((acc: any) => acc.id === items.id);
          if (accIndex !== -1) {
            accounting2[accIndex].name = name1;
          } else if (name1.length) {
            accounting2.push({
              name: name1,
              id: items.id,
              type: ITEMS.guest
            })
          }
          ini.schedules[index].accountingDataSet = accounting2;
        }
        handleInitialValues(ini);
        break;
      default:
        break;
    }
    handleScheduleReduxUpdate();
  };

  const handleAddReservation = () => {
    let pricePerGame = [];
    let pricePerPerson = [];
    let pricePerHours = [];
    customerTypes.forEach((cust) => {
      pricePerGame.push({ ...pricePerGameJson, type: cust, id: Utils.getuuId() });
    });
    personTypes.forEach((pp) => {
      let perPerson = schedule.reservationSlots[0].pricePerPerson;
      if (perPerson.findIndex((person) => person.isSlotSetting === true || person.isSlotSetting === 'true') !== -1) {
        pricePerPerson.push({ ...pricePerPersonJson, type: pp, isSlotSetting: true, id: Utils.getuuId() });
      } else {
        pricePerPerson.push({ ...pricePerPersonJson, type: pp, id: Utils.getuuId() });
      }
    });
    if (packageStatus) {
      pricePerHours = packageJson;
    } else {
      pricePerHours.push({ ...pricePerHoursJson, id: Utils.getuuId() });
    }

    // Get rounded times based on outlet timezone
    const times = getReservationTimes(outletRegion);

    const newReservation = {
      ...reservationJson,
      from: times.from,
      to: times.to,
      fromMin: times.fromMin,
      toMin: times.toMin,
      pricePerGame,
      pricePerPerson,
      pricePerHours,
      increment: timeIncrement
    };

    setReservation([...reservations, newReservation]);

    // update initial values
    const ini = Utils.copy(values);
    let reser;
    if (isNewPlan) {
      reser = ini.schedules[index][type][scheduleTypeIndex].reservationSlots;
    } else {
      reser = ini.schedules[index].reservationSlots
    }
    reser && reser.push(newReservation);
    handleScheduleReduxUpdate();
    handleInitialValues(ini);
  };

  const handleDeleteReservation = (j) => {
    if (timeOverlap.indexOf(j) !== -1) {
      setTimeOverlap([]);
    }

    // const reserv = Utils.copy(reservations);
    // reserv.splice(j, 1);
    // setReservation([...reserv]);

    // update initial values
    const ini = Utils.copy(values);
    let reser;
    if (isNewPlan) {
      if (type === 'dateRange') {
        reser = ini.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
      } else {
        reser = ini.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
      }
    } else {
      reser = ini.schedules[index].reservationSlots
    }
    reser && reser.splice(j, 1);
    handleInitialValues(ini);
    handleScheduleReduxUpdate();
  };

  const customerTypeOnChange = (e, i, name) => {
    if (name === 'customerType') {
      // const ini = Utils.copy(values);
      const cust = Utils.copy(isNewPlan ? (type === 'dateRange' ? values.schedules[index].dateRange[0].customerTypes : values.schedules[index].singleDates[scheduleTypeIndex].customerTypes) : values.schedules[index].customerTypes);
      cust[i] = e.target.value;
      handleChange({
        target: {
          name: getFieldName('customerTypes'),
          value: cust
        }
      });
      handleAdd('customerType', e.target.value, i, cust);
    } else if (name === 'personType') {
      const person = Utils.copy(isNewPlan ? (type === 'dateRange' ? values.schedules[index].dateRange[0].personTypes : values.schedules[index].singleDates[scheduleTypeIndex].personTypes) : values.schedules[index].personTypes);
      person[i] = e.target.value;
      handleChange({
        target: {
          name: getFieldName('personTypes'),
          value: personTypes
        }
      });
      handleAdd('personType', e.target.value, i, person);
    }

  };

  const handleBlur = (event, type, i) => {
    let { value } = event.target;
    let error = "";
    if (type === "increment") {
      if (!value || value === '0') {
        error = "Increment is required";
      } else {
        error = "";
      }
    }

    // Update the formErrors state dynamically
    setFormErrors((prevErrors) => {
      const newErrors = [...prevErrors];
      newErrors[i] = {
        ...newErrors[i],
        [type]: error,
      };
      return newErrors;
    });
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e) => {
    handleChange(e);
    handleScheduleReduxUpdate();
  };

  return (
    <>
      <Grid
        container
        spacing={1}
      >
        <Grid
          item
          md
        >
          <Typography
            color="textPrimary"
            variant="subtitle1"
          >
            Set Reservation Time And Prices
          </Typography>
          {isSameTimezone ? null : (
            <Typography
              color="textSecondary"
              variant="body2"
              sx={{ mt: 1, mb: 1, fontStyle: "italic" }}
            >
              Times are shown in outlet timezone ({momentTz.tz(outletRegion || defaultRegion).format('z')}).
              Your local timezone is {momentTz.tz(momentTz.tz.guess()).format('z')}.
            </Typography>
          )}
        </Grid>
        {schedule && schedule.perPerson && schedule.perPerson.visible && !values.sessionStatus ?
          <Grid>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(event) => handleSlotSetting(getFieldName('isSlotSetting'), event.target.checked)}
                  name={getFieldName('isSlotSetting')}
                  color="primary"
                  checked={schedule.reservationSlots[0].pricePerPerson[0].isSlotSetting}
                  value={schedule.reservationSlots[0].pricePerPerson[0].isSlotSetting}
                  sx={{ ml: 2 }}
                />
              )}
              label="Add Slot Settings"
            />
          </Grid>
          : null}
        <Grid>
          <Button
            color="primary"
            size="small"
            startIcon={<PlusIcon />}
            variant="contained"
            type="button"
            onClick={handleAddReservation}
            sx={{
              ml: 2
            }}
          >
            Add More
          </Button>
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
        {reservations && reservations.map((reservation, i) => (
          <>
            {i !== 0 ? <Divider sx={{ my: 2 }} /> : null}
            <Grid
              container
              item
              spacing={1}
            >
              <Grid
                container
                item
              >
                <Grid
                  item
                  md
                >
                  <Typography
                    color="textSecondary"
                    variant="subtitle2"
                    sx={{ fontWeight: 500 }}
                  >
                    Reservation Time
                  </Typography>
                </Grid>
                {i !== 0 ? (
                  <Grid>
                    <IconButton
                      onClick={() => handleDeleteReservation(i)}
                      color="secondary"
                      sx={{
                        p: 0
                      }}
                    >
                      <TrashIcon fontSize="medium" />
                    </IconButton>
                  </Grid>
                ) : null}
              </Grid>
              <Grid md={12}><Typography color="error" variant="body1">{timeOverlap && timeOverlap.includes(i) ? 'Reservation slots must not overlap' : null}</Typography></Grid>
              <Grid
                container
                spacing={1}
                md={8}
                sx={{ ml: 0, mt: 0 }}
              >
                <Grid
                  item
                  md={4}
                >
                  <Typography
                    color="textSecondary"
                    variant="subtitle2"
                    sx={{
                      mb: 1,
                      mt: 2
                    }}
                  >
                    Start Time
                  </Typography>
                </Grid>
                <Grid
                  item
                  md={4}
                >
                  <Typography
                    color="textSecondary"
                    variant="subtitle2"
                    sx={{
                      mb: 1,
                      mt: 2
                    }}
                  >
                    End Time
                  </Typography>
                </Grid>
                <Grid
                  item
                  md={4}
                >
                  {showTimeFrame() ? <Typography
                    color="textSecondary"
                    variant="subtitle2"
                    sx={{
                      mb: 1,
                      mt: 2
                    }}
                  >
                    Time Increment
                  </Typography> : null}
                </Grid>
                <Grid
                  item
                  md={4}
                >
                  <BzTimePicker handleTimePickerChange={(time, timeMin) => handleTimePickerChange(getFieldName('from', i), time, i, 'start', timeMin)} value={reservation.from} valueMin={reservation.fromMin} region={outletRegion} borderStyle='rounded' />
                </Grid>
                <Grid
                  item
                  md={4}
                >
                  <BzTimePicker handleTimePickerChange={(time, timeMin) => handleTimePickerChange(getFieldName('to', i), time, i, 'end', timeMin)} value={reservation.to} error={errorMsgs[i]} valueMin={reservation.toMin} region={outletRegion} borderStyle='rounded' />
                </Grid>
                {showTimeFrame() ? <Grid
                  container
                  item
                  md={4}
                >
                  <TextField
                    fullWidth
                    onBlur={(e) => handleBlur(e, 'increment', i)}
                    error={!!formErrors?.[i]?.increment} // Show error if it exists
                    helperText={formErrors?.[i]?.increment || ""} // Show error message
                    name={getFieldName('increment', i)}
                    onChange={(e) => handleTimeIncrement(getFieldName('increment', i), e.target.value, setFieldValue)}
                    select
                    SelectProps={{ native: true }}
                    value={reservation.increment || ''}
                    InputLabelProps={{ shrink: !!reservation.increment }}
                    variant="outlined"
                  >
                    <option
                      key={0}
                      value={0}
                    >
                      Select
                    </option>
                    {timeincrements.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </TextField>
                </Grid> : null}
                {(values.sessionStatus || (values.packageStatus && schedule.reservationSlotType === 'session')) ? <Grid
                  container
                  item
                  md={8}
                >
                  <TextField
                    fullWidth
                    label="Description"
                    name={getFieldName('musicDes', i)}
                    type="text"
                    variant="outlined"
                    onChange={(e) => handleScheduleChange(e)}
                    value={reservation.musicDes}
                  />
                </Grid> : null}
              </Grid>
            </Grid>

            {/** per game form */}
            {schedule && schedule.perGame && schedule.perGame.visible ?
              <PerGameForm formProps={formProps} slotIndex={i} reservation={reservation} handleAdd={handleAdd} />
              : null}
            {/** per game form */}

            {(schedule && schedule.perGame && schedule.perGame.visible) && (schedule && schedule.perHour && schedule.perHour.visible) ? <Divider flexItem sx={{ m: 2 }} /> : null}

            {/** per hour form */}
            {schedule && schedule.perHour && schedule.perHour.visible ?
              <PerHourForm formProps={formProps} slotIndex={i} reservation={reservation} />
              : null}
            {/** per hour form */}

            {/** per person form */}
            {schedule && schedule.perPerson && schedule.perPerson.visible ?
              <PerPersonForm formProps={formProps} handleAddNew={handleAdd} slotIndex={i} reservation={reservation} />
              : null}
            {/** per person form */}

          </>
        ))}
      </Box>
    </>
  );

};

export default ReservationForm;