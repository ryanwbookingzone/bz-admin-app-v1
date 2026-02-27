import { Grid, FormControlLabel, Checkbox, TextField, Typography, Box, Button, IconButton } from '@material-ui/core';
import React, { useState, useEffect, FC } from 'react';
import PlusIcon from '../../../../icons/Plus';
import { gameCardItemsJson } from 'src/utils/InitialValues';
import TrashIcon from '../../../../icons/Trash';
import { gameCardTimeFrame, gameCardValueType } from 'src/utils/SelectOptions';
import { v4 as uuidv4 } from 'uuid';
import { useDispatch, useSelector } from 'src/store';
import { Utils } from 'src/services/Utils';
import { setScheduleUpdate } from 'src/slices/serviceItem';
import { handleScheduleRedux } from '../BuyNowUtils';

interface NewGameCardFormProps {
  schedule: any;
  index: any;
  formProps: any;
  type: string;
  scheduleTypeIndex: number;
}

const errorJson = {
  name: "",
  price: "",
  timeFrame: "",
  value: "",
  valueType: ""
}

const NewGameCardForm: FC<NewGameCardFormProps> = (props: NewGameCardFormProps) => {
  const dispatch = useDispatch();
  const { schedule, index, formProps, type, scheduleTypeIndex } = props;
  const { isNewPlan, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const { values, handleInitialValues, handleChange } = formProps;
  const [gcItems, setGcItems] = useState<any>([]);
  const [formErrors, setFormErrors] = useState([errorJson]);
  const { gameCardItems } = schedule;

  useEffect(() => {
    setGcItems(gameCardItems);
  }, []);

  useEffect(() => {
    if (buyNowErrors && Object.keys(buyNowErrors).length) {
      if (type === 'dateRange') {
        setFormErrors(buyNowErrors?.schedules[index]?.dateRange[0]?.gameCardItems);
      } else if (type === 'singleDates') {
        setFormErrors(buyNowErrors?.schedules[index]?.singleDates[scheduleTypeIndex]?.gameCardItems);
      }
    } else {
      setFormErrors([errorJson]);
    }
  }, [buyNowErrors, index, type]);

  const getFieldName = (name, j) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (name === 'name') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.gameCardItems.${j}.name`;
      } else if (name === 'price') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.gameCardItems.${j}.price`;
      } else if (name === 'valueType') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.gameCardItems.${j}.valueType`;
      } else if (name === 'value') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.gameCardItems.${j}.value`;
      } else if (name === 'tax') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.gameCardItems.${j}.tax`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.gameCardItems.${j}.timeFrame`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'name') {
        return `schedules.${index}.gameCardItems.${j}.name`;
      } else if (name === 'price') {
        return `schedules.${index}.gameCardItems.${j}.price`;
      } else if (name === 'valueType') {
        return `schedules.${index}.gameCardItems.${j}.valueType`;
      } else if (name === 'value') {
        return `schedules.${index}.gameCardItems.${j}.value`;
      } else if (name === 'tax') {
        return `schedules.${index}.gameCardItems.${j}.tax`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.gameCardItems.${j}.timeFrame`;
      }
    }
  };

  // update the change the in form and update redux to alert user
  const handleScheduleReduxUpdate = () => {
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }
  };

  const handleAdd = () => {
    const tempGC = JSON.parse(JSON.stringify(gcItems));
    let uuid = uuidv4();
    let uniqueId = `bz-${uuid}`;
    tempGC.push({ ...gameCardItemsJson, id: uniqueId });
    setGcItems(tempGC);
    const iniValues = JSON.parse(JSON.stringify(values));

    if (isNewPlan) {
      if (type === 'singleDates') {
        iniValues.schedules[index].singleDates[scheduleTypeIndex].gameCardItems.push({ ...gameCardItemsJson, id: uniqueId });
      } else {
        iniValues.schedules[index].dateRange[scheduleTypeIndex].gameCardItems.push({ ...gameCardItemsJson, id: uniqueId });
      }
    } else {
      iniValues.schedules[index].gameCardItems.push({ ...gameCardItemsJson, id: uniqueId });
    }

    handleScheduleReduxUpdate();
    handleInitialValues(iniValues);
  };

  const handleDelete = (itemIndex: number) => {
    const tempGC = JSON.parse(JSON.stringify(gcItems));
    tempGC.splice(itemIndex, 1);
    setGcItems(tempGC);
    const iniValues = JSON.parse(JSON.stringify(values));
    if (isNewPlan) {
      if (type === 'singleDates') {
        iniValues.schedules[index].singleDates[scheduleTypeIndex].gameCardItems.splice(itemIndex, 1);
      } else {
        iniValues.schedules[index].dateRange[scheduleTypeIndex].gameCardItems.splice(itemIndex, 1);
      }
    } else {
      iniValues.schedules[index].gameCardItems.splice(itemIndex, 1);
    }

    handleScheduleReduxUpdate();
    handleInitialValues(iniValues);
  };

  const handleBlur = (event, type, gcIndex) => {
    let { value } = event.target;
    let error = "";
    if (schedule.showGameCard) {
      if (type === "name") {
        if (!value || value.length === 0) {
          error = "Name is required";
        } else {
          error = "";
        }
      }
      if (type === "price") {
        if (!value) {
          error = "Price is required";
        } else if (value < 0) {
          error = "Price should be positive"
        } else {
          error = "";
        }
      }
      if (type === "timeFrame") {
        if (!value || value === "0") {
          error = "Time Frame is required";
        } else {
          error = "";
        }
      }
      if (type === "value") {
        if (!value) {
          error = "Value is required";
        } else if (value < 0) {
          error = "Value should be positive"
        } else {
          error = "";
        }
      }
      if (type === "valueType") {
        if (!value || value === "0") {
          error = "Value Type is required";
        } else {
          error = "";
        }
      }
    }

    // Update the formErrors state dynamically
    setFormErrors((prevErrors) => {
      const newErrors = [...prevErrors];
      newErrors[gcIndex] = {
        ...newErrors[gcIndex],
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
      <Box>
        <Grid
          item
          container
          md={12}
          spacing={1}
        >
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
              Game Card Items
            </Typography>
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
              {`Price ($)`}
            </Typography>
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
              Type
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Value
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Sale Tax %
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              TimeFrame
            </Typography>
          </Grid>
        </Grid>
        {gameCardItems && gameCardItems.map((items, j) => (
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Item"
                name={getFieldName('name', j)}
                onChange={(e) => handleScheduleChange(e)}
                onBlur={(e) => handleBlur(e, 'name', j)}
                error={!!formErrors?.[j]?.name} // Show error if it exists
                helperText={formErrors?.[j]?.name} // Show error message
                value={items.name}
                variant="outlined"
              />
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Amount"
                name={getFieldName('price', j)}
                onChange={(e) => handleScheduleChange(e)}
                onBlur={(e) => handleBlur(e, 'price', j)}
                error={!!formErrors?.[j]?.price} // Show error if it exists
                helperText={formErrors?.[j]?.price} // Show error message
                type="number"
                value={items.price}
                variant="outlined"
              />
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Select"
                name={getFieldName('valueType', j)}
                onChange={(e) => handleScheduleChange(e)}
                onBlur={(e) => handleBlur(e, 'valueType', j)}
                error={!!formErrors?.[j]?.valueType} // Show error if it exists
                helperText={formErrors?.[j]?.valueType} // Show error message
                value={items.valueType || ' '}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {gameCardValueType.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid
              item
              md={1}
            >
              <TextField
                fullWidth
                label=""
                name={getFieldName('value', j)}
                onChange={(e) => handleScheduleChange(e)}
                onBlur={(e) => handleBlur(e, 'value', j)}
                error={!!formErrors?.[j]?.value} // Show error if it exists
                helperText={formErrors?.[j]?.value} // Show error message
                type="number"
                value={items.value}
                variant="outlined"
                InputProps={{
                  inputProps: {
                    min: 0
                  }
                }}
              />
            </Grid>
            <Grid
              item
              md={1}
            >
              <TextField
                fullWidth
                label="Amount"
                name={getFieldName('tax', j)}
                onChange={(e) => handleScheduleChange(e)}
                type="number"
                value={items.tax}
                variant="outlined"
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
                label="Select"
                name={getFieldName('timeFrame', j)}
                onChange={(e) => handleScheduleChange(e)}
                onBlur={(e) => handleBlur(e, 'timeFrame', j)}
                error={!!formErrors?.[j]?.timeFrame} // Show error if it exists
                helperText={formErrors?.[j]?.timeFrame} // Show error message
                value={items.timeFrame || ' '}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {gameCardTimeFrame.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>
                ))}
              </TextField>
            </Grid>
            {j === 0 ? (
              <Grid
                item
                md
                style={{
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Button
                  color="primary"
                  size="small"
                  startIcon={<PlusIcon />}
                  variant="contained"
                  type="button"
                  onClick={() => handleAdd()}
                // sx={{
                //   mt: 2,
                //   ml: 2
                // }}
                >
                  Add More
                </Button>
              </Grid>
            ) : null}
            {j !== 0 ? (
              <Grid
                item
                md
              >
                <IconButton
                  onClick={() => handleDelete(j)}
                  color="secondary"
                  sx={{
                    mt: 2,
                    py: 0
                  }}
                >
                  <TrashIcon fontSize="medium" />
                </IconButton>
              </Grid>
            ) : null}
          </Grid>
        ))}
      </Box>
    </>
  )

};

export default NewGameCardForm;