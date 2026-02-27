import { Autocomplete, Checkbox, Grid, TextField, Typography } from '@material-ui/core';
import React, { FC, useState, useEffect } from 'react';
import { Utils } from 'src/services/Utils';
import { setScheduleUpdate } from 'src/slices/serviceItem';
import { useSelector, useDispatch } from 'src/store';
import { handleScheduleRedux } from '../../BuyNowUtils';

interface PerHourFormProps {
  formProps: any;
  slotIndex: number;
  reservation: any;
};

const errorJson = {
  price: "",
  tax: ""
}

const PerHourForm: FC<PerHourFormProps> = (props: PerHourFormProps) => {
  const dispatch = useDispatch();
  const { formProps, slotIndex, reservation } = props;
  const { values, handleChange, setFieldValue } = formProps;
  const { index, type, scheduleTypeIndex, isNewPlan, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const schedule = isNewPlan ? (type === 'singleDates' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];
  const { purchaseItems, gameCardItems } = schedule;
  const [formErrors, setFormErrors] = useState([errorJson]);

  useEffect(() => {
    if (buyNowErrors && Object.keys(buyNowErrors).length) {
      if (type === 'dateRange') {
        setFormErrors(buyNowErrors?.schedules?.[index]?.dateRange[0]?.reservationSlots?.[slotIndex]?.pricePerHours);
      } else if (type === 'singleDates' && buyNowErrors.schedules[index] && buyNowErrors.schedules[index].singleDates.length && buyNowErrors.schedules[index].singleDates?.[scheduleTypeIndex]) {
        setFormErrors(buyNowErrors?.schedules?.[index]?.singleDates[scheduleTypeIndex]?.reservationSlots?.[slotIndex]?.pricePerHours);
      }
    } else {
      setFormErrors([errorJson]);
    }
  }, [buyNowErrors, index, type]);

  const handleSelectChange = (name, value, reason, detail) => {
    setFieldValue(name, value);
    handleScheduleReduxUpdate();
  };

  const handleBlur = (event, type, j) => {
    let { value } = event.target;
    let error = "";
    if (schedule.perHour && schedule.perHour.visible) {
      if (type === "price") {
        if (value === "" || value === undefined) {
          error = "Price is required";
        } else if (value < 0) {
          error = "Price should be positive"
        } else {
          error = "";
        }
      }
      else if (type === "tax") {
        if (value < 0) {
          error = "Tax should be positive"
        } else {
          error = "";
        }
      }
    }

    // Update the formErrors state dynamically
    setFormErrors((prevErrors) => {
      const newErrors = [...prevErrors];
      newErrors[j] = {
        ...newErrors[j],
        [type]: error,
      };
      return newErrors;
    });
  };

  const getFieldName = (name: string, j: number) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (name === 'guest') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerHours.${j}.guest`;
      } else if (name === 'price') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerHours.${j}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerHours.${j}.tax`;
      } else if (name === 'items') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerHours.${j}.items`;
      } else if (name === 'gcItems') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerHours.${j}.gcItems`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'guest') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerHours.${j}.guest`;
      } else if (name === 'price') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerHours.${j}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerHours.${j}.tax`;
      } else if (name === 'items') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerHours.${j}.items`;
      } else if (name === 'gcItems') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerHours.${j}.gcItems`;
      }
    }
  };

  // update the change the in form and update redux to alert user
  const handleScheduleReduxUpdate = () => {
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e) => {
    handleChange(e);
    handleScheduleReduxUpdate();
  };

  return (
    <Grid
      container
      spacing={1}
    >
      {
        <>
          <Grid
            container
            spacing={1}
            item
            md={12}
            sx={{
              mb: 1
            }}
          >
            <Grid
              item
              md={2}
            >
              <Typography
                color="textSecondary"
                variant="subtitle2"
                sx={{
                  mb: 1,
                  mt: 2
                }}
              >
                {values.packageStatus ? `Price Per Package${schedule.reservationSlotType === 'range' ? '/Per Hour' : ''}` : `Price Per ${schedule.laneDesc ? schedule.laneDesc : 'Slot'}/Per Hour`}
              </Typography>
            </Grid>
            <Grid
              item
              md={2}
            >
              <Typography
                color="textSecondary"
                variant="subtitle2"
                sx={{
                  mb: 1,
                  mt: 2
                }}
              >
                Price
              </Typography>
            </Grid>
            <Grid
              item
              md={2}
            >
              <Typography
                color="textSecondary"
                variant="subtitle2"
                sx={{
                  mb: 1,
                  mt: 2
                }}
              >
                Sale Tax %
              </Typography>
            </Grid>
            <Grid
              item
              md={2}
            >
              <Typography
                color="textSecondary"
                variant="subtitle2"
                sx={{
                  mb: 1,
                  mt: 2
                }}
              >
                Items Included
              </Typography>
            </Grid>
            {values.gameCardStatus && schedule.showGameCard ?
              <Grid
                item
                md={2}
              >
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                  sx={{
                    mb: 1,
                    mt: 2
                  }}
                >
                  Game Card Items Included
                </Typography>
              </Grid> : null}
          </Grid>
          {reservation.pricePerHours && reservation.pricePerHours.map((event, j) => (
            <>
              <Grid
                container
                spacing={1}
                item
                md={12}
                sx={{
                  mb: 1
                }}
              >
                <Grid
                  item
                  md={2}
                >
                  <TextField
                    fullWidth
                    label=""
                    name={getFieldName('guest', j)}
                    type="text"
                    variant="outlined"
                    value={event.guest}
                    disabled
                  />
                </Grid>
                <Grid
                  item
                  md={2}
                >
                  <TextField
                    fullWidth
                    label="Price"
                    name={getFieldName('price', j)}
                    type="number"
                    variant="outlined"
                    onChange={(e) => handleScheduleChange(e)}
                    onBlur={(e) => handleBlur(e, 'price', j)}
                    error={!!formErrors?.[j]?.price} // Show error if it exists
                    helperText={formErrors?.[j]?.price || ""} // Show error message
                    value={event.price}
                    InputProps={{
                      inputProps: {
                        min: 0, step: 'any'
                      }
                    }}
                  />
                </Grid>
                <Grid
                  item
                  md={2}
                >
                  <TextField
                    fullWidth
                    label="Amount"
                    name={getFieldName('tax', j)}
                    type="number"
                    variant="outlined"
                    onChange={(e) => handleScheduleChange(e)}
                    onBlur={(e) => handleBlur(e, 'tax', j)}
                    error={!!formErrors?.[j]?.tax} // Show error if it exists
                    helperText={formErrors?.[j]?.tax || ""} // Show error message
                    value={event.tax}
                    InputProps={{
                      inputProps: {
                        min: 0, step: 'any'
                      }
                    }}
                  />
                </Grid>
                <Grid
                  item
                  md={2}
                >
                  <Autocomplete
                    multiple
                    id="pricePerHours"
                    options={purchaseItems}
                    getOptionLabel={(option) => option.name}
                    getOptionSelected={(option, value) => option.name === value.name}
                    disableCloseOnSelect
                    value={event.items}
                    onChange={(e, val, detail, reason) => handleSelectChange(getFieldName('items', j), val, detail, reason)}
                    renderOption={(prop, option, { selected }) => (
                      <li {...prop}>
                        {option.name ? (
                          <Checkbox
                            style={{ marginRight: 8 }}
                            checked={selected}
                            color="primary"
                            key={option.name}
                          />
                        ) : null}
                        {option.name}
                      </li>
                    )}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        variant="outlined"
                        InputLabelProps={{ shrink: !!event.items }}
                        label="Items Included"
                        name={getFieldName('items', j)}
                      />
                    )}
                  />
                </Grid>
                {values.gameCardStatus && schedule.showGameCard ?
                  <Grid
                    item
                    md={2}
                  >
                    <Autocomplete
                      multiple
                      id="pricePerHours1"
                      options={gameCardItems}
                      getOptionLabel={(option) => option.name}
                      getOptionSelected={(option, value) => option.name === value.name}
                      disableCloseOnSelect
                      value={event.gcItems}
                      onChange={(e, val, detail, reason) => handleSelectChange(getFieldName('gcItems', j), val, detail, reason)}
                      renderOption={(prop, option, { selected }) => (
                        <li {...prop}>
                          {option.name ? (
                            <Checkbox
                              style={{ marginRight: 8 }}
                              checked={selected}
                              color="primary"
                              key={option.name}
                            />
                          ) : null}
                          {option.name}
                        </li>
                      )}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          InputLabelProps={{ shrink: !!event.gcItems }}
                          label="Items Included"
                          name={getFieldName('gcItems', j)}
                        />
                      )}
                    />
                  </Grid>
                  : null}
              </Grid>
            </>
          ))}
        </>
      }
    </Grid>
  );
};

export default PerHourForm;