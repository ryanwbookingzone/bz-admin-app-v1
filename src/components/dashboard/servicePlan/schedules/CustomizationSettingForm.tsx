import { Box, Button, Checkbox, Grid, IconButton, TextField, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import type { FC } from 'react';
import CheckBoxOutlineBlankIcon from '@material-ui/icons/CheckBoxOutlineBlank';
import CheckBoxIcon from '@material-ui/icons/CheckBox';
import { useSelector, useDispatch } from 'src/store';
import { setFrequencyError, setScheduleUpdate } from 'src/slices/serviceItem';
import { Utils } from 'src/services/Utils';
import { handleScheduleRedux } from '../BuyNowUtils';
import { ITEMS } from 'src/types/accounting';

interface CustomizationSettingFormProps {
  formProps: any;
}

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = (
  <CheckBoxIcon
    fontSize="small"
    color="primary"
  />
);

const CustomizationSettingForm: FC<CustomizationSettingFormProps> = (props: CustomizationSettingFormProps) => {
  const { index, scheduleTypeIndex, type, isNewPlan, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const dispatch = useDispatch();
  const { formProps } = props;
  const { values, handleChange, handleBlur, handleInitialValues } = formProps;
  const schedule = isNewPlan ? (type === 'singleDates' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];

  const getFieldName = (name, i?: number) => {
    if (isNewPlan) {
      if (name === 'gameDesc') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.gameDesc`;
      } else if (name === 'laneDesc') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.laneDesc`
      } else if (name === 'perGameVisible') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perGame.visible`;
      } else if (name === 'perHourVisible') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perHour.visible`;
      } else if (name === 'perPersonVisible') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perPerson.visible`;
      } else if (name === 'perGameDesc') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perGame.description`;
      } else if (name === 'perHourDesc') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perHour.description`;
      } else if (name === 'perPersonDesc') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.perPerson.description`;
      } else if (name === 'minMaxGuestStatus') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.minMaxGuestStatus`;
      } else if (name === 'showGameCard') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.showGameCard`;
      } else if (name === 'pricesStatus') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.pricesStatus`;
      }
    } else {
      if (name === 'gameDesc') {
        return `schedules.${index}.gameDesc`;
      } else if (name === 'laneDesc') {
        return `schedules.${index}.laneDesc`
      } else if (name === 'perGameVisible') {
        return `schedules.${index}.perGame.visible`;
      } else if (name === 'perHourVisible') {
        return `schedules.${index}.perHour.visible`;
      } else if (name === 'perPersonVisible') {
        return `schedules.${index}.perPerson.visible`;
      } else if (name === 'perGameDesc') {
        return `schedules.${index}.perGame.description`;
      } else if (name === 'perHourDesc') {
        return `schedules.${index}.perHour.description`;
      } else if (name === 'perPersonDesc') {
        return `schedules.${index}.perPerson.description`;
      } else if (name === 'minMaxGuestStatus') {
        return `schedules.${index}.minMaxGuestStatus`;
      } else if (name === 'showGameCard') {
        return `schedules.${index}.showGameCard`;
      } else if (name === 'pricesStatus') {
        return `schedules.${index}.pricesStatus`;
      }
    }
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e) => {
    handleChange(e);

    // if name update, update accounting Data Set
    let name = e?.target?.name;
    let enabled = e?.target?.checked;
    let pricingType = name.includes("perGame.visible") ? "perGame" : (name.includes("perHour.visible") ? "perHour" : (name.includes("perPerson.visible") ? "perPerson" : ""));

    if (pricingType === "perGame" || pricingType === "perHour" || pricingType === "perPerson") {
      const accounting = Utils.copy(values.schedules[index].accountingDataSet ? values.schedules[index]?.accountingDataSet : []);

      if (accounting) {
        let items: any;
        if (name.includes("perGame.visible")) {
          items = values.schedules[index][type][scheduleTypeIndex].reservationSlots[0].pricePerGame;
        } else if (name.includes("perHour.visible")) {
          items = values.schedules[index][type][scheduleTypeIndex].reservationSlots[0].pricePerHours;
        } else if (name.includes("perPerson.visible")) {
          items = values.schedules[index][type][scheduleTypeIndex].reservationSlots[0].pricePerPerson;
        }

        items && items.length && items.map((guest: any) => {
          const accIndex = accounting.findIndex((acc: any) => acc.id === guest.id);
          const guestName = name.includes("perGame.visible") || name.includes("perPerson.visible") ? guest.type : guest.guest;
          if (accIndex !== -1) {
            if (!enabled) {
              accounting.splice(accIndex, 1);
            } else if (guest.type || guest.guest) {
              accounting[accIndex].name = guestName;
            } else {
              accounting.splice(accIndex, 1);
            }
          } else {
            accounting.push({
              name: guestName,
              id: guest.id,
              type: ITEMS.guest
            })
          }
        });

        const ini = Utils.copy(values);
        ini.schedules[index].accountingDataSet = accounting;
        ini.schedules[index][type][scheduleTypeIndex][pricingType].visible = enabled;
        handleInitialValues(ini);
      }
    }

    // update schedule redux to alert user
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }

  };

  const checkErrorAtleast = () => {
    // Check if at least one of the visibility flags is true
    if (
      (schedule && schedule.perGame && schedule.perGame.visible) ||
      (schedule && schedule.perHour && schedule.perHour.visible) ||
      (schedule && schedule.perPerson && schedule.perPerson.visible)
    ) {
      dispatch(setFrequencyError(false));
      return null; // No error
    }

    dispatch(setFrequencyError(true));
    return "Please select at least one frequency"; // Error message
  };

  return (
    <>
      <Grid
        container
        spacing={1}
        item
        md={8}
        marginBottom={2}
      >
        <Grid item md={12}>
          <Typography
            color="textSecondary"
            sx={{
              my: 2
            }}
            variant="subtitle2"
          >
            Title customization and display setting for reservation
          </Typography>
          {checkErrorAtleast() ? <div><Typography color="error" sx={{ mb: 1, fontStyle: 'italic' }}>{checkErrorAtleast()}</Typography></div> : null}
        </Grid>
        <Grid item md={1}>

        </Grid>
        <Grid item md={5}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Default title"
            name="game"
            value="Event"
            variant="outlined"
          />
        </Grid>
        <Grid item md={6}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Customized title"
            name={getFieldName('gameDesc')}
            onChange={(e) => handleScheduleChange(e)}
            onBlur={handleBlur}
            value={schedule.gameDesc}
            variant="outlined"
            placeholder="Max character length should be 18"
            inputProps={{ maxLength: 18 }}
          />
        </Grid>
        <Grid item md={1}>

        </Grid>
        <Grid item md={5}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Default title"
            name="lane"
            value="Slot"
            variant="outlined"
          />
        </Grid>
        <Grid item md={6}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Customized title"
            name={getFieldName('laneDesc')}
            onChange={(e) => handleScheduleChange(e)}
            onBlur={handleBlur}
            value={schedule.laneDesc}
            variant="outlined"
            placeholder="Max character length should be 18"
            inputProps={{ maxLength: 18 }}
          />
        </Grid>
        <Grid item md={1} style={{ display: 'flex' }}>
          <Checkbox
            icon={icon}
            checkedIcon={checkedIcon}
            name={getFieldName('perGameVisible')}
            onChange={(e) => handleScheduleChange(e)}
            style={{ marginRight: 8 }}
            checked={Boolean(schedule.perGame?.visible)}
            disabled={values.sessionStatus || values.packageStatus}
          />
        </Grid>
        <Grid item md={5}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Booking frequency"
            name="per game"
            value={`Price per ${schedule.gameDesc ? schedule.gameDesc : 'event'}/ per person`}
            variant="outlined"
          />
        </Grid>
        <Grid item md={6}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Customized title"
            name={getFieldName('perGameDesc')}
            onChange={(e) => handleScheduleChange(e)}
            onBlur={handleBlur}
            placeholder="Max character length should be 18"
            value={schedule.perGame && schedule.perGame.description}
            variant="outlined"
            inputProps={{ maxLength: 18 }}
          />
        </Grid>
        <Grid item md={1} style={{ display: 'flex' }}>
          <Checkbox
            icon={icon}
            checkedIcon={checkedIcon}
            name={getFieldName('perHourVisible')}
            onChange={(e) => handleScheduleChange(e)}
            style={{ marginRight: 8 }}
            checked={Boolean(schedule.perHour?.visible)}
            disabled={values.sessionStatus}
          />
        </Grid>
        <Grid item md={5}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Booking frequency"
            name="per hour"
            value={`Price per ${schedule.laneDesc ? schedule.laneDesc : 'slot'}/ per hour`}
            variant="outlined"
          />
        </Grid>
        <Grid item md={6}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Customized title"
            name={getFieldName('perHourDesc')}
            onChange={(e) => handleScheduleChange(e)}
            onBlur={handleBlur}
            placeholder="Max character length should be 18"
            value={schedule.perHour && schedule.perHour.description}
            variant="outlined"
            inputProps={{ maxLength: 18 }}
          />
        </Grid>
        <Grid item md={1} style={{ display: 'flex' }}>
          <Checkbox
            icon={icon}
            checkedIcon={checkedIcon}
            name={getFieldName('perPersonVisible')}
            onChange={(e) => handleScheduleChange(e)}
            style={{ marginRight: 8 }}
            checked={Boolean(schedule.perPerson?.visible)}
            disabled={values.packageStatus}
          />
        </Grid>
        <Grid item md={5}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Booking frequency"
            name="per person"
            value="Price per person"
            variant="outlined"
          />
        </Grid>
        <Grid item md={6}>
          <TextField
            fullWidth
            autoComplete="off"
            label="Customized title"
            name={getFieldName('perPersonDesc')}
            onChange={(e) => handleScheduleChange(e)}
            onBlur={handleBlur}
            placeholder="Max character length should be 18"
            value={schedule.perPerson && schedule.perPerson.description}
            variant="outlined"
            inputProps={{ maxLength: 18 }}
          />
        </Grid>
        <Grid item md={1} style={{ display: 'flex' }}>
          <Checkbox
            icon={icon}
            checkedIcon={checkedIcon}
            name={getFieldName('minMaxGuestStatus')}
            onChange={(e) => handleScheduleChange(e)}
            style={{ marginRight: 8 }}
            checked={Boolean(schedule.minMaxGuestStatus)}
          />
        </Grid>
        <Grid item md={11} style={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            color="textPrimary"
            variant="subtitle1"
          >
            Show min/max guest allowed count to customer
          </Typography>
        </Grid>
        <Grid item md={1} style={{ display: 'flex' }}>
          <Checkbox
            icon={icon}
            checkedIcon={checkedIcon}
            name={getFieldName('pricesStatus')}
            onChange={(e) => handleScheduleChange(e)}
            style={{ marginRight: 8 }}
            checked={Boolean(schedule.pricesStatus)}
          />
        </Grid>
        <Grid item md={11} style={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            color="textPrimary"
            variant="subtitle1"
          >
            Show starting prices to customer
          </Typography>
        </Grid>
        {values.gameCardStatus ? <>
          <Grid item md={1} style={{ display: 'flex' }}>
            <Checkbox
              icon={icon}
              checkedIcon={checkedIcon}
              name={getFieldName('showGameCard')}
              onChange={(e) => handleScheduleChange(e)}
              style={{ marginRight: 8 }}
              checked={schedule.showGameCard}
            />
          </Grid>
          <Grid item md={11} style={{ display: 'flex', alignItems: 'center' }}>
            <Typography
              color="textPrimary"
              variant="subtitle1"
            >
              Show Game Card for current Schedule
            </Typography>
          </Grid>
        </> : null}
      </Grid>
    </>
  );
};

export default CustomizationSettingForm;