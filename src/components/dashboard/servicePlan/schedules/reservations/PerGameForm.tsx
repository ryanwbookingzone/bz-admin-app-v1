import { Autocomplete, Button, Checkbox, Grid, IconButton, TextField, Typography } from '@material-ui/core';
import React, { FC, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'src/store';
import PlusIcon from '../../../../../icons/Plus';
import TrashIcon from '../../../../../icons/Trash';
import { Utils } from 'src/services/Utils';
import { pricePerGameJson } from 'src/utils/InitialValues';
import { setScheduleUpdate } from 'src/slices/serviceItem';
import { ITEMS } from 'src/types/accounting';
import { handleScheduleRedux } from '../../BuyNowUtils';

interface PerGameFormProps {
  formProps: any;
  slotIndex: number;
  reservation: any;
  handleAdd: any;
};

const errorJson = {
  type: "",
  price: ""
}

const PerGameForm: FC<PerGameFormProps> = (props: PerGameFormProps) => {
  const dispatch = useDispatch();
  const { formProps, slotIndex, reservation, handleAdd } = props;
  const { values, handleChange, handleInitialValues, setFieldValue } = formProps;
  const { index, scheduleTypeIndex, type, isNewPlan, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const [addCustomer, setAddCustomer] = useState(false);
  const schedule = isNewPlan ? (type === 'singleDates' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];
  const { purchaseItems, gameCardItems, customerTypes } = schedule;
  const [formErrors, setFormErrors] = useState([errorJson]);

  useEffect(() => {
    if (addCustomer) {
      handleAdd('customerType', '', undefined, customerTypes);
      setAddCustomer(false);
    }
  }, [customerTypes]);

  useEffect(() => {
    if (buyNowErrors && Object.keys(buyNowErrors).length) {
      if (type === 'dateRange') {
        setFormErrors(buyNowErrors?.schedules[index]?.dateRange[0]?.reservationSlots?.[slotIndex]?.pricePerGame);
      } else if (type === 'singleDates') {
        setFormErrors(buyNowErrors?.schedules[index]?.singleDates[scheduleTypeIndex]?.reservationSlots?.[slotIndex]?.pricePerGame);
      }
    } else {
      setFormErrors([errorJson]);
    }
  }, [buyNowErrors, index, type]);

  const handleSelectChange = (name, value, reason, detail) => {
    setFieldValue(name, value);
    handleScheduleReduxUpdate();
  };

  const getFieldName = (name: string, j?: number) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (name === 'personTypes') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.customerTypes`;
      } else if (name === 'personTyp') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerGame.${j}.type`;
      } else if (name === 'price') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerGame.${j}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerGame.${j}.tax`;
      } else if (name === 'items') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerGame.${j}.items`;
      } else if (name === 'gcItems') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerGame.${j}.gcItems`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'personTypes') {
        return `schedules.${index}.customerTypes`;
      } else if (name === 'personTyp') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerGame.${j}.type`;
      } else if (name === 'price') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerGame.${j}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerGame.${j}.tax`;
      } else if (name === 'items') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerGame.${j}.items`;
      } else if (name === 'gcItems') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerGame.${j}.gcItems`;
      }
    }
  };

  const handleBlur = (event, type, j) => {
    let { value } = event.target;
    let error = "";
    if (schedule.perGame && schedule.perGame.visible) {
      if (type === "type") {
        if (!value || value.length === 0) {
          error = "Customer Type is required";
        } else {
          error = "";
        }
      }
      if (type === "price") {
        if (value === "" || value === undefined) {
          error = "Price is required";
        } else if (value < 0) {
          error = "Price should be positive"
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

  // update the change the in form and update redux to alert user
  const handleScheduleReduxUpdate = () => {
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }
  };

  const handleAddCustomer = () => {
    let name = getFieldName('personTypes');
    const e = {
      target: {
        name: name,
        value: [...customerTypes, '']
      }
    };
    handleScheduleChange(e);
    setAddCustomer(true);

    // update initial values
    const ini = Utils.copy(values);
    let reser;
    if (isNewPlan) {
      if (type === 'dateRange') {
        reser = ini.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
      } else if (type === 'singleDates') {
        reser = ini.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
      }
    } else {
      reser = ini.schedules[index].reservationSlots;
    }
    reser.forEach((re) => {
      re.pricePerGame.push({ ...pricePerGameJson, id: Utils.getuuId() });
    });
    handleInitialValues(ini);
  };

  const handleDeleteCustomer = (j, items) => {
    let tempCustomer = Utils.copy(customerTypes);
    tempCustomer.splice(j, 1);
    let name = getFieldName('personTypes');
    const e = {
      target: {
        name: name,
        value: [...tempCustomer]
      }
    };
    handleScheduleChange(e);

    // update initial values
    const ini = Utils.copy(values);
    let reser;

    // update accounting Data Set
    const accounting = Utils.copy(values.schedules[index].accountingDataSet ? values.schedules[index]?.accountingDataSet : []);
    if (accounting && accounting.length) {
      const accIndex = accounting.findIndex((acc: any) => acc.id === items.id && acc.name === items.type);
      if (accIndex !== -1) {
        accounting.splice(accIndex, 1);
      }

      ini.schedules[index].accountingDataSet = accounting;
    }
    if (isNewPlan) {
      reser = ini.schedules[index][type][scheduleTypeIndex].reservationSlots;
      ini.schedules[index][type][scheduleTypeIndex].customerTypes = tempCustomer;
    } else {
      reser = ini.schedules[index].reservationSlots;
      ini.schedules[index].customerTypes = tempCustomer;
    }
    reser.forEach((re) => {
      re.pricePerGame.splice(j, 1);
    });
    handleInitialValues(ini);
  };

  const customerTypeOnChange = (e, i, name, items) => {
    if (name === 'customerType') {
      // const ini = Utils.copy(values);
      const cust = Utils.copy(isNewPlan ? (type === 'dateRange' ? values.schedules[index].dateRange[scheduleTypeIndex].customerTypes : values.schedules[index].singleDates[scheduleTypeIndex].customerTypes) : values.schedules[index].customerTypes);
      cust[i] = e.target.value;
      handleChange({
        target: {
          name: getFieldName('personTypes'),
          value: cust
        }
      });
      handleChange({
        target: {
          name: getFieldName('personTyp', i),
          value: e.target.value
        }
      });

      handleScheduleReduxUpdate();
      handleAdd('customerType', e.target.value, i, cust, items);

    }
  };

  const getInputField = (customer, reservation, i, custI) => {
    const pg = reservation.pricePerGame;
    let abc = null;
    pg.forEach((g, j) => {
      if (g.type === customer && j === custI) {
        abc = (
          <>
            <Grid
              container
              item
              md={12}
              spacing={1}
              sx={{
                mb: 2
              }}
            >
              <Grid
                item
                md={2}
              // sx={{ ml: 1 }}
              >
                <TextField
                  autoComplete="off"
                  onChange={(e) => customerTypeOnChange(e, j, 'customerType', g)}
                  label={`Customer ${j + 1}`}
                  fullWidth
                  onBlur={(e) => handleBlur(e, 'type', j)}
                  error={!!formErrors?.[j]?.type} // Show error if it exists
                  helperText={formErrors?.[j]?.type || ""} // Show error message
                  value={customer}
                />
              </Grid>
              <Grid
                item
                md={2}
              >
                <TextField
                  fullWidth
                  autoComplete="off"
                  name={getFieldName('price', j)}
                  onBlur={(e) => handleBlur(e, 'price', j)}
                  error={!!formErrors?.[j]?.price} // Show error if it exists
                  helperText={formErrors?.[j]?.price || ""} // Show error message
                  value={g.price}
                  onChange={(e) => handleScheduleChange(e)}
                  type="number"
                  onWheel={(event) => { event.preventDefault(); }}
                  variant="outlined"
                  label="Price"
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
                  name={getFieldName('tax', j)}
                  value={g.tax}
                  onChange={(e) => handleScheduleChange(e)}
                  type="number"
                  onWheel={(event) => { event.preventDefault(); }}
                  variant="outlined"
                  label="Amount"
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
                  id="pricepergame"
                  options={purchaseItems}
                  getOptionLabel={(option) => option.name}
                  getOptionSelected={(option, value) => option.name === value.name}
                  disableCloseOnSelect
                  value={g.items}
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
                      InputLabelProps={{ shrink: !!g.items }}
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
                    id="pricepergame1"
                    options={gameCardItems}
                    getOptionLabel={(option) => option.name}
                    getOptionSelected={(option, value) => option.name === value.name}
                    disableCloseOnSelect
                    value={g.gcItems}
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
                        InputLabelProps={{ shrink: !!g.gcItems }}
                        label="Items Included"
                        name={getFieldName('gcItems', j)}
                      />
                    )}
                  />
                </Grid>
                : null}
              {j !== 0 ? (
                <Grid
                  item
                  md={1}
                // style={{
                //   display: 'flex'
                // }}
                >
                  <IconButton
                    onClick={() => handleDeleteCustomer(j, g)}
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
              {(j === 0) ? (
                <Grid
                  item
                  md={2}
                >
                  <Button
                    color="primary"
                    size="small"
                    startIcon={<PlusIcon />}
                    variant="contained"
                    type="button"
                    onClick={handleAddCustomer}
                    sx={{
                      mt: 2
                    }}
                  >
                    Add Customer
                  </Button>
                </Grid>
              ) : null}
            </Grid>
          </>
        );
      }
    });
    return abc;
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e) => {
    handleChange(e);
    handleScheduleReduxUpdate();
  };

  return (
    <Grid
      container
      item
      md={12}
      spacing={1}
      sx={{
        mt: 1
      }}
    >
      <Grid
        container
        item
        md={12}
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
            {`Price Per ${schedule.gameDesc ? schedule.gameDesc : 'Event'}/Per Person`}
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
          </Grid>
          : null}
      </Grid>
      {customerTypes && customerTypes.map((customer, custI) => getInputField(customer, reservation, slotIndex, custI))}
    </Grid>
  );
};

export default PerGameForm;