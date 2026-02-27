import { Autocomplete, Box, Button, Checkbox, FormControl, FormControlLabel, Grid, IconButton, Radio, RadioGroup, TextField, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'src/store';
import type { FC } from 'react';
import PlusIcon from '../../../../icons/Plus';
import TrashIcon from '../../../../icons/Trash';
import { purchaseItemsJson } from 'src/utils/InitialValues';
import DeleteDialog from 'src/components/common/DeleteDialog';
import { timeFrame } from 'src/utils/SelectOptions';
import { Utils } from 'src/services/Utils';
import { setScheduleUpdate } from 'src/slices/serviceItem';
import { ITEMS } from 'src/types/accounting';
import { handleScheduleRedux } from '../BuyNowUtils';

interface PurchaseItemFormProps {
  schedule: any;
  formProps: any;
  index: number;
  type: string;
  scheduleTypeIndex: number;
}

const errorJson = {
  name: "",
  price: "",
  tax: "",
  timeFrame: ""
}

const PurchaseItemForm: FC<PurchaseItemFormProps> = (props: PurchaseItemFormProps) => {
  const dispatch = useDispatch();
  const { formProps, index, schedule, type, scheduleTypeIndex } = props;
  const { isNewPlan, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const { purchaseItems, reservationSlots } = schedule;
  const { values, handleChange, setFieldValue, handleInitialValues } = formProps;
  const [purchases, setPurchases] = useState(purchaseItems);
  const [openItemPopup, setOpenItemPopup] = useState<boolean>(false);
  const [formErrors, setFormErrors] = useState([errorJson]);

  useEffect(() => {
    console.log('update ');
    setPurchases(purchaseItems);
    console.log('purchase', purchaseItems);
  }, [purchaseItems]);

  useEffect(() => {
    // Check if buyNowErrors is available and schedule index exists in buyNowErrors
    if (buyNowErrors && buyNowErrors.schedules && buyNowErrors.schedules[index]) {
      if (type === 'dateRange') {
        setFormErrors(buyNowErrors?.schedules[index]?.dateRange[0]?.purchaseItems);
      } else if (type === 'singleDates') {
        setFormErrors(buyNowErrors?.schedules[index]?.singleDates[scheduleTypeIndex]?.purchaseItems);
      }
    } else {
      setFormErrors([errorJson]);
    }
  }, [buyNowErrors]);

  const getFieldName = (name: string, j: number) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (name === 'name') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.purchaseItems.${j}.name`
      } else if (name === 'price') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.purchaseItems.${j}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.purchaseItems.${j}.tax`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.purchaseItems.${j}.timeFrame`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'name') {
        return `schedules.${index}.purchaseItems.${j}.name`;
      } else if (name === 'price') {
        return `schedules.${index}.purchaseItems.${j}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.purchaseItems.${j}.tax`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.purchaseItems.${j}.timeFrame`;
      }
    }
  };

  // update the change the in form and update redux to alert user
  const handleScheduleReduxUpdate = () => {
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }
  };

  const checkItemIncluded = (j) => {

    let isIncluded = false;
    reservationSlots.map((slot) => {
      if (schedule.perHour.visible) {
        slot.pricePerHours.map((pph) => {
          let index = pph.items.findIndex((itm) => itm.name === purchaseItems[j].name);
          if (index !== -1) {
            isIncluded = true;
            return;
          }
        })
      } else if (schedule.perGame.visible) {
        slot.pricePerGame.map((pph) => {
          let index = pph.items.findIndex((itm) => itm.name === purchaseItems[j].name);
          if (index !== -1) {
            isIncluded = true;
            return;
          }
        })
      } else if (schedule.perPerson.visible) {
        slot.pricePerPerson.map((pph) => {
          pph.timeFrame.map((tf) => {
            let index = tf.items.findIndex((itm) => itm.name === purchaseItems[j].name);
            if (index !== -1) {
              isIncluded = true;
              return;
            }
          })
        })
      }
    })
    return isIncluded;
  };

  const handleItemtimeFrame = (ini: any, index: number, i: number) => {
    const iniVal = JSON.parse(JSON.stringify(ini));
    let name;
    if (isNewPlan) {
      name = `schedules.${index}.${type}.${scheduleTypeIndex}.purchaseItems.${i - 1}.timeFrame`;
    } else {
      name = `schedules.${index}.purchaseItems.${i - 1}.timeFrame`;
    }
    handleChange({
      target: {
        name,
        value: 'ALL'
      }
    });

    return iniVal;
  };

  const handleTimeFrame = (name, value, j) => {
    if (value === '0') {
      const isIncluded = checkItemIncluded(j);
      if (isIncluded) {
        setOpenItemPopup(true);
      } else {
        setFieldValue(name, value);
      }
    } else {
      setFieldValue(name, value);
    }

    handleScheduleReduxUpdate();
  };

  const handlePurchaseItemChange = (e: any, handleChange: any, items, i) => {
    handleScheduleChange(e, items, i);

    // if session is enabled, update item timeframe value to ALL DAY
    const ini = Utils.copy(values);
    if (values.sessionStatus) {
      ini.schedules[index][type][scheduleTypeIndex].purchaseItems[i].timeFrame = e.target.value !== '' ? 'ALL' : '';
    }

    // if name update, update accounting Data Set
    let name = e?.target?.name;
    let value = e?.target?.value;
    const accounting = Utils.copy(values.schedules[index].accountingDataSet ? values.schedules[index]?.accountingDataSet : []);

    if (accounting) {
      const accIndex = accounting.findIndex((acc: any) => acc.id === items.id);
      if (accIndex !== -1) {
        if (value) {
          accounting[accIndex].name = value;
        } else {
          accounting.splice(accIndex, 1);
        }
      } else if (value.length) {
        accounting.push({
          name: value,
          id: items.id,
          type: ITEMS.saleItem
        })
      }

      ini.schedules[index].accountingDataSet = accounting;
      ini.schedules[index][type][scheduleTypeIndex].purchaseItems[i].name = value;
      handleInitialValues(ini);
    }
  };

  const handleAddPurchase = () => {
    if (values.sessionStatus) {
      setPurchases([...purchases, { ...purchaseItemsJson, timeFrame: 'ALL', id: Utils.getuuId() }]);
    } else {
      setPurchases([...purchases, { ...purchaseItemsJson, id: Utils.getuuId() }]);
    }
    handleScheduleReduxUpdate();
    handleAddFormValues(index);
  };

  const handleAddFormValues = (index: number) => {
    let ini = Utils.copy(values);
    // set data according to new date schedule data
    if (isNewPlan) {
      if (ini.sessionStatus) {
        if (type === 'dateRange') {
          ini.schedules[index].dateRange[scheduleTypeIndex].purchaseItems.push({ ...purchaseItemsJson, timeFrame: 'ALL', id: Utils.getuuId() });
          ini = handleItemtimeFrame(ini, index, ini.schedules[index].dateRange[scheduleTypeIndex].purchaseItems.length);
        }
        else if (type === 'singleDates') {
          ini.schedules[index].singleDates[scheduleTypeIndex].purchaseItems.push({ ...purchaseItemsJson, timeFrame: 'ALL', id: Utils.getuuId() });
          ini = handleItemtimeFrame(ini, index, ini.schedules[index].purchaseItems.length);
        }
      } else {
        if (type === 'dateRange') {
          ini.schedules[index].dateRange[scheduleTypeIndex].purchaseItems.push({ ...purchaseItemsJson, id: Utils.getuuId() });
        }
        else if (type === 'singleDates') {
          ini.schedules[index].singleDates[scheduleTypeIndex].purchaseItems.push({ ...purchaseItemsJson, id: Utils.getuuId() });
        }
      }
    }
    // set data according to old schedule data
    else {
      if (ini.sessionStatus) {
        ini.schedules[index].purchaseItems.push({ ...purchaseItemsJson, timeFrame: 'ALL', id: Utils.getuuId() });
        ini = handleItemtimeFrame(ini, index, ini.schedules[index].purchaseItems.length);
      } else {
        ini.schedules[index].purchaseItems.push({ ...purchaseItemsJson, id: Utils.getuuId() });
      }
    }

    handleScheduleReduxUpdate();
    handleInitialValues(ini);
  };

  const handleDeletePurchase = (j, items) => {
    const isIncluded = checkItemIncluded(j);
    if (!isIncluded) {
      let tempPurchase = Utils.copy(purchases);
      tempPurchase.splice(j, 1);
      setPurchases([...tempPurchase]);

      handleDeleteFormValues(j, items);
    } else {
      setOpenItemPopup(true);
    }
  };

  const handleDeleteFormValues = (j: number, items: any) => {
    let ini = Utils.copy(values);

    // update accounting Data Set
    const accounting = Utils.copy(values.schedules[index].accountingDataSet ? values.schedules[index]?.accountingDataSet : []);
    if (accounting && accounting.length) {
      const accIndex = accounting.findIndex((acc: any) => acc.id === items.id && acc.name === items.name);
      if (accIndex !== -1) {
        accounting.splice(accIndex, 1);
      }

      ini.schedules[index].accountingDataSet = accounting;
    }

    // set data according to new date schedule data
    if (isNewPlan) {
      if (type === 'dateRange') {
        ini.schedules[index].dateRange[scheduleTypeIndex].purchaseItems.splice(j, 1);
      }
      else if (type === 'singleDates') {
        ini.schedules[index].singleDates[scheduleTypeIndex].purchaseItems.splice(j, 1);
      }
    }
    // set data according to old schedule data
    else {
      ini.schedules[index].purchaseItems.splice(j, 1);
    }

    handleScheduleReduxUpdate();
    handleInitialValues(ini);
  };

  const handleBlur = (event, type, index, item) => {
    let { value } = event.target;
    let { name, price, tax, timeFrame } = item;
    let error = "";
    if (type === "name" && (!!price || !!timeFrame || !!tax)) {
      if (!value || value.length === 0) {
        error = "Name is required";
      } else {
        error = "";
      }
    }
    if (type === "price" && (!!name || !!timeFrame || !!tax)) {
      if (value === undefined || value === null || value === "") {
        error = "Price is required";
      } else if (value < 0) {
        error = "Price should be positive"
      } else {
        error = "";
      }
    }
    if (type === "timeFrame" && (!!name || !!price || !!tax)) {
      if (!value || value === "0") {
        error = "Time Frame is required";
      } else {
        error = "";
      }
    }

    // Update the formErrors state dynamically
    setFormErrors((prevErrors) => {
      const newErrors = [...prevErrors];
      newErrors[index] = {
        ...newErrors[index],
        [type]: error,
      };
      return newErrors;
    });
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e, items?: any, i?: number) => {
    handleChange(e);

    // update schedule redux
    handleScheduleReduxUpdate();

  };

  return (
    <>
      <DeleteDialog
        cancelText="OK"
        color="error"
        open={openItemPopup}
        title='Item is Included'
        handleClose={() => setOpenItemPopup(false)}
        icon
      >
        <Grid>
          <Typography>Can not delete the included item with guests.</Typography>
        </Grid>
      </DeleteDialog>
      <Grid
        item
        container
        md={12}
        spacing={1}
        sx={{ my: 2 }}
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
            Purchase Items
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
            Price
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
            Sale Tax %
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
            Time Frame
          </Typography>
        </Grid>
      </Grid>
      {purchases && purchases.map((items, j) => (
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
            <TextField
              fullWidth
              autoComplete="off"
              label="Item"
              name={getFieldName('name', j)}
              onChange={(e) => handlePurchaseItemChange(e, handleChange, items, j)}
              onBlur={(e) => handleBlur(e, 'name', j, items)}
              error={!!formErrors?.[j]?.name} // Show error if it exists
              helperText={formErrors?.[j]?.name || ""} // Show error message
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
              autoComplete="off"
              label="Price"
              name={getFieldName('price', j)}
              onChange={(e) => handleScheduleChange(e)}
              onBlur={(e) => handleBlur(e, 'price', j, items)}
              error={!!formErrors?.[j]?.price} // Show error if it exists
              helperText={formErrors?.[j]?.price || ""} // Show error message
              value={items.price}
              type="number"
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
              autoComplete="off"
              label="Amount"
              name={getFieldName('tax', j)}
              onChange={(e) => handleScheduleChange(e)}
              value={items.tax}
              type="number"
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
              label="Time Frame"
              name={getFieldName('timeFrame', j)}
              onChange={(e) => handleTimeFrame(getFieldName('timeFrame', j), e.target.value, j)}
              onBlur={(e) => handleBlur(e, 'timeFrame', j, items)}
              error={!!formErrors?.[j]?.timeFrame} // Show error if it exists
              helperText={formErrors?.[j]?.timeFrame} // Show error message
              select
              SelectProps={{ native: true }}
              value={items.timeFrame}
              variant="outlined"
              disabled={values.sessionStatus}
            >
              <option
                key={0}
                value={0}
              >
                Select
              </option>
              {timeFrame.map((status) => (
                <option
                  key={status.value}
                  value={status.value}
                >
                  {status.label}
                </option>
              ))}
            </TextField>
          </Grid>
          {j !== 0 ? (
            <Grid
              item
            >
              <IconButton
                onClick={() => handleDeletePurchase(j, items)}
                color="secondary"
                sx={{
                  mt: 2,
                  py: 0
                }}
              >
                <TrashIcon fontSize="medium" />
              </IconButton>
            </Grid>
          )
            : null}
          <Grid
            item
          >
            {j === purchases.length - 1 ? (
              <Button
                color="primary"
                size="small"
                startIcon={<PlusIcon />}
                variant="contained"
                type="button"
                onClick={handleAddPurchase}
                sx={{
                  mt: 2
                }}
              >
                Add More
              </Button>
            )
              : null}
          </Grid>
        </Grid>
      ))}
    </>
  )
}

export default PurchaseItemForm;