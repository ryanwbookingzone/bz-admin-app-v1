import React, { useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import { Grid, TextField, Box, Typography, Tooltip, IconButton, FormControlLabel, Checkbox } from "@material-ui/core";
import InfoIcon from '../../../icons/InformationCircle';
import { packageJson, reservationJson } from 'src/utils/ServicesJson';
import { useSelector, useDispatch } from 'src/store';
import { pricePerHoursJson, pricePerPersonJson } from 'src/utils/InitialValues';
import { scheduleType } from 'src/constants';
import { setBuyNowUpdate } from 'src/slices/serviceItem';
import { minmaxTimeAdvanceOptions, postStartTimeWindowOptions } from 'src/utils/SelectOptions';

interface BuyNowSettingsProps {
  values: any;
  handleChange: any;
}

const BuyNowSettings: FC<BuyNowSettingsProps> = (props: BuyNowSettingsProps) => {
  const dispatch = useDispatch();
  const { values, handleChange } = props;
  let { type, isNewPlan, buyNowErrors, buyNowUpdate, isEdit } = useSelector((state) => state.serviceItem);

  const getFieldName = (name: string, index: number, i?: number, j?: number, scheduleType?: string) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (scheduleType) {
        type = scheduleType;
      }
      if (name === 'perGameVisible') {
        return `schedules.${index}.${type}.${i}.perGame.visible`;
      } else if (name === 'minGuest') {
        return `schedules.${index}.${type}.${i}.minGuest`;
      } else if (name === 'perHourVisible') {
        return `schedules.${index}.${type}.${i}.perHour.visible`;
      } else if (name === 'maxGuest') {
        return `schedules.${index}.${type}.${i}.maxGuest`;
      } else if (name === 'pricePerPerson') {
        return `schedules.${index}.${type}.${i}.reservationSlots.${j}.pricePerPerson`;
      } else if (name === 'pricePerHours') {
        return `schedules.${index}.${type}.${i}.reservationSlots.${j}.pricePerHours`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.${type}.${i}.purchaseItems.${j}.timeFrame`;
      } else if (name === 'perPersonVisible') {
        return `schedules.${index}.${type}.${i}.perPerson.visible`;
      } else if (name === 'perHourAsGuest') {
        return `schedules.${index}.${type}.${i}.perHourAsGuest`;
      } else if (name === 'reservationSlotType') {
        return `schedules.${index}.${type}.${i}.reservationSlotType`;
      } else if (name === 'guestPerPackage') {
        return `schedules.${index}.${type}.${i}.guestPerPackage`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'perGameVisible') {
        return `schedules.${index}.perGame.visible`;
      } else if (name === 'minGuest') {
        return `schedules.${index}.minGuest`;
      } else if (name === 'perHourVisible') {
        return `schedules.${index}.perHour.visible`;
      } else if (name === 'maxGuest') {
        return `schedules.${index}.maxGuest`;
      } else if (name === 'pricePerPerson') {
        return `schedules.${index}.reservationSlots.${j}.pricePerPerson`;
      } else if (name === 'pricePerHours') {
        return `schedules.${index}.reservationSlots.${j}.pricePerHours`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.purchaseItems.${j}.timeFrame`;
      } else if (name === 'perPersonVisible') {
        return `schedules.${index}.perPerson.visible`;
      } else if (name === 'perHourAsGuest') {
        return `schedules.${index}.perHourAsGuest`;
      } else if (name === 'reservationSlotType') {
        return `schedules.${index}.reservationSlotType`;
      } else if (name === 'guestPerPackage') {
        return `schedules.${index}.guestPerPackage`;
      }
    }
  };

  const onChange = (name, value, checked?: boolean, checkedValue?: string | boolean) => {
    if (isEdit && values.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
    if (checkedValue) {
      handleChange({
        target: {
          name: name,
          checked: checkedValue,
          value: value
        }
      });
    } else if (checked) {
      handleChange({
        target: {
          name: name,
          checked: value
        }
      });
    } else {
      handleChange({
        target: {
          name: name,
          value: value
        }
      });
    }
  };

  const handleChecked = (e, index, schedule, j?: number, scheduleType?: string) => {
    onChange(getFieldName('perGameVisible', index, j, null, scheduleType), false, true, "false");
    onChange(getFieldName('minGuest', index, j, null, scheduleType), 1, false);
    if (e.target.name === 'sessionStatus') {
      onChange(getFieldName('perHourVisible', index, j, null, scheduleType), false, true, "false");
      onChange(getFieldName('maxGuest', index, j, null, scheduleType), 1, false);
      onChange('packageStatus', false, true, "false");
      schedule.reservationSlots.map((slot, i) => {
        onChange(getFieldName('pricePerPerson', index, j, i, scheduleType), [pricePerPersonJson], false);
      })
      schedule.purchaseItems.map((item, i) => {
        if (item.name) {
          onChange(getFieldName('timeFrame', index, j, i, scheduleType), 'ALL', false);
        }
      })
    } else {
      onChange(getFieldName('perPersonVisible', index, j, null, scheduleType), false, true, "false");
      onChange(getFieldName('perHourAsGuest', index, j, null, scheduleType), 'slot', false);
      onChange('sessionStatus', false, true, "false");
      onChange(getFieldName('reservationSlotType', index, j, null, scheduleType), 'session', false);
      onChange(getFieldName('guestPerPackage', index, j, null, scheduleType), 1, false);
      schedule.reservationSlots.map((slot, i) => {
        onChange(getFieldName('pricePerHours', index, j, i, scheduleType), packageJson);
      });
    }
  };

  const handleSessionChange = (e: any, handleChange: any, values) => {
    if (isEdit && values.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
    handleChange(e);
    if (e.target.checked) {
      values.schedules.forEach((schedule, index) => {
        if (!isNewPlan) {
          handleChecked(e, index, schedule);
        } else {
          if (schedule.isSingleDates) {
            schedule.singleDates.forEach((sd, i) => {
              handleChecked(e, index, sd, i, scheduleType.single)
            })
          }
          schedule.dateRange.forEach((dr, i) => {
            handleChecked(e, index, dr, i, scheduleType.date)
          })
        }
      })
    } else {
      if (e.target.name.includes('package') && values.sessionStatus) {
        values.schedules.forEach((schedule, index) => {
          if (!isNewPlan) {
            onChange(getFieldName('perPersonVisible', index), true, true, "true");
            onChange(getFieldName('perHourVisible', index), false, true, "false");
          } else {
            if (schedule.isSingleDates) {
              schedule.singleDates.forEach((sd, i) => {
                onChange(getFieldName('perPersonVisible', index, i, null, scheduleType.single), true, true, "true");
                onChange(getFieldName('perHourVisible', index, i, null, scheduleType.single), false, true, "false");
              })
            }
            schedule.dateRange.forEach((dr, i) => {
              onChange(getFieldName('perPersonVisible', index, i, null, scheduleType.date), true, true, "true");
              onChange(getFieldName('perHourVisible', index, i, null, scheduleType.date), false, true, "false");
            })
          }
        })
      } else if (e.target.name.includes('session') && values.packageStatus) {
        values.schedules.forEach((schedule, index) => {
          if (!isNewPlan) {
            schedule.reservationSlots.map((slot, i) => {
              onChange(getFieldName('pricePerHours', index, undefined, i), packageJson)
            })
            onChange(getFieldName('perHourVisible', index), true, true, "true");
            onChange(getFieldName('perPersonVisible', index), false, true, "false");
          } else {
            if (schedule.isSingleDates) {
              schedule.singleDates.forEach((sd, i) => {
                sd.reservationSlots.map((slot, j) => {
                  onChange(getFieldName('pricePerHours', index, i, j, scheduleType.single), packageJson)
                })
                onChange(getFieldName('perHourVisible', index, i, null, scheduleType.single), true, true, "true");
                onChange(getFieldName('perPersonVisible', index, i, null, scheduleType.single), false, true, "false");
              })
            }
            schedule.dateRange.forEach((sd, i) => {
              sd.reservationSlots.map((slot, j) => {
                onChange(getFieldName('pricePerHours', index, i, j, scheduleType.date), packageJson)
              })
              onChange(getFieldName('perHourVisible', index, i, null, scheduleType.date), true, true, "true");
              onChange(getFieldName('perPersonVisible', index, i, null, scheduleType.date), false, true, "false");
            })
          }

        })
      } else if (e.target.name.includes('package')) {
        values.schedules.forEach((schedule, index) => {
          if (!isNewPlan) {
            onChange(getFieldName('guestPerPackage', index), 1);
            schedule.reservationSlots.map((slot, i) => {
              onChange(getFieldName('pricePerHours', index, undefined, i), [pricePerHoursJson]);
            })
          } else {
            if (schedule.isSingleDates) {
              schedule.singleDates.forEach((sd, i) => {
                onChange(getFieldName('guestPerPackage', index, i, null, scheduleType.single), 1);
                sd.reservationSlots.map((slot, j) => {
                  onChange(getFieldName('pricePerHours', index, i, j, scheduleType.single), [pricePerHoursJson]);
                })
              })
            }
            schedule.dateRange.forEach((sd, i) => {
              onChange(getFieldName('guestPerPackage', index, i, null, scheduleType.date), 1);
              sd.reservationSlots.map((slot, j) => {
                onChange(getFieldName('pricePerHours', index, i, j, scheduleType.date), [pricePerHoursJson]);
              })
            })
          }

        })
      }
    }
  };

  const handlePlanChange = (e) => {
    handleChange(e);
    if (isEdit && values.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === '-' || e.key === 'e') {
      e.preventDefault(); // blocks negative sign and exponent input
    }
  };

  return (
    <>
      <Grid container>
        <Grid item>
          <Box sx={{ mt: 1 }}>
            <Typography
              color="textPrimary"
              variant="subtitle1"
            >
              Select option to enable this plan
            </Typography>
          </Box>
        </Grid>
        <Grid item>
          <Tooltip title="By Default plan is enabled for both PWA and Admin, to disable any of them, please deselect them.">
            <IconButton
              // onClick
              sx={{ float: 'right' }}
            >
              <InfoIcon />
            </IconButton>
          </Tooltip>
        </Grid>
      </Grid>
      <Box>
        <Grid
          container
          spacing={1}
        >
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="pwaStatus"
                  color="primary"
                  checked={values.pwaStatus}
                  value={values.pwaStatus}
                // disabled
                />
              )}
              label="Enable for PWA"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="adminStatus"
                  color="primary"
                  checked={values.adminStatus}
                  value={values.adminStatus}
                // disabled
                />
              )}
              label="Enable for Admin"
            />
          </Grid>
          <Grid item md={4}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="adminAutoAssignStatus"
                  color="primary"
                  checked={values.adminAutoAssignStatus}
                  value={values.adminAutoAssignStatus}
                />
              )}
              label="Enable Admin Auto Lane Assignment"
            />
          </Grid>
          <Grid item md={4}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="pwaAutoAssignStatus"
                  color="primary"
                  checked={values.pwaAutoAssignStatus}
                  value={values.pwaAutoAssignStatus}
                />
              )}
              label="Enable PWA Auto Lane Assignment"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="walkinStatus"
                  color="primary"
                  checked={values.walkinStatus}
                  value={values.walkinStatus}
                />
              )}
              label="Enable for Walk-in"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="waiverStatus"
                  color="primary"
                  checked={values.waiverStatus}
                  value={values.waiverStatus}
                />
              )}
              label="Enable Form"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handleSessionChange(e, handleChange, values)}
                  name="sessionStatus"
                  color="primary"
                  checked={values.sessionStatus}
                  value={values.sessionStatus}
                />
              )}
              label="Enable Session"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handleSessionChange(e, handleChange, values)}
                  name="packageStatus"
                  color="primary"
                  checked={values.packageStatus}
                  value={values.packageStatus}
                />
              )}
              label="Enable Package"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="waitlistStatus"
                  color="primary"
                  checked={values.waitlistStatus}
                  value={values.waitlistStatus}
                />
              )}
              label="Enable Join Waitlist"
            />
          </Grid>

          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="allowCustomerEdit"
                  color="primary"
                  checked={values.allowCustomerEdit}
                  value={values.allowCustomerEdit}
                />
              )}
              label="Allow Customer Edit"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="enableImmediatePayment"
                  color="primary"
                  checked={values.enableImmediatePayment}
                  value={values.enableImmediatePayment}
                />
              )}
              label="Enable Immediate Payment"
            />
          </Grid>

          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="isProfilePicRequired"
                  color="primary"
                  checked={values.isProfilePicRequired}
                  value={values.isProfilePicRequired}
                // disabled
                />
              )}
              label="Profile Pic Required"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="gameCardStatus"
                  color="primary"
                  checked={values.gameCardStatus}
                  value={values.gameCardStatus}
                />
              )}
              label="Enable Game Card"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="enableTopEditor"
                  color="primary"
                  checked={values.enableTopEditor}
                  value={values.enableTopEditor}
                />
              )}
              label="Enable Second Editor"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={(
                <Checkbox
                  onChange={(e) => handlePlanChange(e)}
                  name="hideSingleTime"
                  color="primary"
                  checked={values.hideSingleTime}
                  value={values.hideSingleTime}
                />
              )}
              label="Hide Single Time"
            />
          </Grid>
        </Grid>
        <Grid container spacing={2}>
          <Grid
            item
            container
            md={3}
            spacing={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Minimum Time In Advance Value
            </Typography>
            <Grid
              item
              md={8}
            >
              <TextField
                fullWidth
                name={`minimumTimeAdvance.value`}
                onChange={(e) => handlePlanChange(e)}
                error={!!buyNowErrors?.minimumTimeAdvance}
                helperText={buyNowErrors?.minimumTimeAdvance || ""}
                type="number"
                value={values.minimumTimeAdvance.value}
                variant="outlined"
                inputProps={{
                  min: 0
                }}
                onKeyDown={handleKeyDown}
              />
            </Grid>
            <Grid
              item
              md={4}
            >
              <TextField
                fullWidth
                name={`minimumTimeAdvance.symbol`}
                select
                SelectProps={{ native: true }}
                value={values.minimumTimeAdvance.symbol}
                variant="outlined"
                onChange={(e) => handlePlanChange(e)}
              >
                {minmaxTimeAdvanceOptions.map((option) => (
                  <option
                    key={option.key}
                    value={option.value}
                  >
                    {option.key}
                  </option>
                ))}
              </TextField>
            </Grid>
          </Grid>
          <Grid
            item
            md={3}
            container
            spacing={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Maximum Time In Advance Value
            </Typography>
            <Grid
              item
              md={8}
            >
              <TextField
                fullWidth
                name={`maximumTimeAdvance.value`}
                error={!!buyNowErrors?.maximumTimeAdvance}
                helperText={buyNowErrors?.maximumTimeAdvance || ""}
                onChange={(e) => handlePlanChange(e)}
                type="number"
                value={values.maximumTimeAdvance.value}
                variant="outlined"
                inputProps={{
                  min: 0
                }}
                onKeyDown={handleKeyDown}
              />
            </Grid>
            <Grid
              item
              md={4}
            >
              <TextField
                fullWidth
                name={`maximumTimeAdvance.symbol`}
                select
                SelectProps={{ native: true }}
                value={values.maximumTimeAdvance.symbol}
                variant="outlined"
                onChange={(e) => handlePlanChange(e)}
              >
                {minmaxTimeAdvanceOptions.map((option) => (
                  <option
                    key={option.key}
                    value={option.value}
                  >
                    {option.key}
                  </option>
                ))}
              </TextField>
            </Grid>
          </Grid>
          {(values.sessionStatus || values.packageStatus) &&
            <>
              <Grid
                item
                md={2}
                container
              ></Grid>
              <Grid
                item
                md={3}
                container
                spacing={1}
              >
                <Box
                  sx={{
                    my: 1.5,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <Typography
                    color="textSecondary"
                    variant="subtitle2"
                  >
                    Post Start Time Window
                  </Typography>
                  <Tooltip title="This feature works for package session & session type plans only">
                    <IconButton size="small" aria-label="Post Start Time Window info">
                      <InfoIcon />
                    </IconButton>
                  </Tooltip>
                </Box>
                <Grid
                  item
                  md={8}
                >
                  <TextField
                    fullWidth
                    name={`postStartTimeWindow.value`}
                    error={!!buyNowErrors?.postStartTimeWindow}
                    helperText={buyNowErrors?.postStartTimeWindow || ""}
                    onChange={(e) => handlePlanChange(e)}
                    type="number"
                    value={values.postStartTimeWindow.value}
                    variant="outlined"
                    inputProps={{
                      min: 0,
                      step: 0.01
                    }}
                    onKeyDown={handleKeyDown}
                  />
                </Grid>
                <Grid
                  item
                  md={4}
                >
                  <TextField
                    fullWidth
                    name={`postStartTimeWindow.symbol`}
                    select
                    SelectProps={{ native: true }}
                    value={values.postStartTimeWindow.symbol}
                    variant="outlined"
                    onChange={(e) => handlePlanChange(e)}
                  >
                    {postStartTimeWindowOptions.map((option) => (
                      <option
                        key={option.key}
                        value={option.value}
                      >
                        {option.key}
                      </option>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
            </>
          }
        </Grid>
      </Box>
    </>
  );
}

export default BuyNowSettings;