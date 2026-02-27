import { Autocomplete, Button, Checkbox, Divider, Grid, IconButton, TextField, Typography } from '@material-ui/core';
import React, { FC, useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'src/store';
import { setSameTimeFrameValidation, setScheduleUpdate } from 'src/slices/serviceItem';
import { Utils } from 'src/services/Utils';
import { timeFramesPerPerson } from 'src/utils/SelectOptions';
import PlusIcon from '../../../../../icons/Plus';
import TrashIcon from '../../../../../icons/Trash';
import { ITEMS } from 'src/types/accounting';
import { handleScheduleRedux } from '../../BuyNowUtils';

interface PerPersonFormProps {
  formProps: any;
  slotIndex: number;
  reservation: any;
  handleAddNew: any;
};

const errorJson = {
  type: "",
  timeFrame: [{
    price: "",
    tax: "",
    time: ""
  }]
}

const PerPersonForm: FC<PerPersonFormProps> = (props: PerPersonFormProps) => {
  const { formProps, handleAddNew, slotIndex, reservation } = props;
  const { values, setFieldValue, handleInitialValues, handleChange } = formProps;
  const { isNewPlan, index, type, scheduleTypeIndex, serviceItemType, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const dispatch = useDispatch();
  const [sameTimeFrame, setSameTimeFrame] = useState<boolean>(false);
  const [counter, setCounter] = useState<number>(0);
  const [addPerson, setAddPerson] = useState(false);
  const [slotError, setSlotError] = useState<any[]>([]);
  const [formErrors, setFormErrors] = useState([errorJson]);
  const schedule = isNewPlan ? (type === 'singleDates' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];
  const { purchaseItems, gameCardItems, personTypes } = schedule;

  useEffect(() => {
    if (addPerson) {
      handleAdd('personType', '', undefined);
      setAddPerson(false);
    }
  }, [personTypes]);

  useEffect(() => {
    console.log('perPerson');
  }, [counter]);

  useEffect(() => {
    if (buyNowErrors && Object.keys(buyNowErrors).length) {
      if (type === 'dateRange') {
        setFormErrors(buyNowErrors?.schedules[index]?.dateRange[0]?.reservationSlots?.[slotIndex]?.pricePerPerson);
      } else if (type === 'singleDates') {
        if (buyNowErrors?.schedules[index]?.singleDates) {
          setFormErrors(buyNowErrors?.schedules[index]?.singleDates?.[scheduleTypeIndex]?.reservationSlots?.[slotIndex]?.pricePerPerson);
        }
      }
    } else {
      setFormErrors([errorJson]);
    }
  }, [buyNowErrors, index, type]);

  const handleSelectChange = (name, value, reason, detail) => {
    setFieldValue(name, value);
    handleScheduleReduxUpdate();
  };

  const getFieldName = (name: string, j?: number, k?: number) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (name === 'personTypes') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.personTypes`;
      } else if (name === 'personTyp') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.type`;
      } else if (name === 'price') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.tax`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.time`;
      } else if (name === 'items') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.items`;
      } else if (name === 'gcItems') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.gcItems`;
      } else if (name === 'slotCount') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.slotCount`;
      } else if (name === 'minGuest') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.minGuest`;
      } else if (name === 'maxGuest') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.maxGuest`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'personTypes') {
        return `schedules.${index}.personTypes`;
      } else if (name === 'personTyp') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.type`;
      } else if (name === 'price') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.price`;
      } else if (name === 'tax') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.tax`;
      } else if (name === 'timeFrame') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.time`;
      } else if (name === 'items') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.items`;
      } else if (name === 'gcItems') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.gcItems`;
      } else if (name === 'slotCount') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.slotCount`;
      } else if (name === 'minGuest') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.minGuest`;
      } else if (name === 'maxGuest') {
        return `schedules.${index}.reservationSlots.${slotIndex}.pricePerPerson.${j}.timeFrame.${k}.maxGuest`;
      }
    }
  };

  // update the change the in form and update redux to alert user
  const handleScheduleReduxUpdate = () => {
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }
  };

  const getReservationPath = (ini) => {
    if (isNewPlan) {
      if (type === 'dateRange') {
        return ini.schedules[index].dateRange[scheduleTypeIndex].reservationSlots;
      } else if (type === 'singleDates') {
        return ini.schedules[index].singleDates[scheduleTypeIndex].reservationSlots;
      }
    } else {
      return ini.schedules[index].reservationSlots;
    }
  };

  const handlePersonError = (error) => {
    dispatch(setSameTimeFrameValidation(error));
    handleScheduleReduxUpdate();
  };

  const handlePersonTimeFrame = (name, value, person) => {
    let error = false;
    let position = name.split('.');
  
    // Deep clone to avoid mutating frozen object
    const updatedPerson = JSON.parse(JSON.stringify(person));
    updatedPerson.timeFrame[position[9]].time = value;
  
    // Deduplication check
    const ids = updatedPerson.timeFrame.map(obj => obj.time);
    const set = new Set(ids);
    error = set.size < updatedPerson.timeFrame.length;
  
    if (error && !updatedPerson.isSlotSetting) {
      setSameTimeFrame(true);
      handlePersonError(true);
    } else {
      setSameTimeFrame(false);
      handlePersonError(false);
    }
  
    handleScheduleReduxUpdate();
    setFieldValue(name, value);
  };
  
  const checkPerPersonSlotError = (sch) => {
    let error = true, minError = true;
    sch.reservationSlots.forEach((reser, j) => {
      reser.pricePerPerson.forEach((pp) => {
        if (pp.isSlotSetting) {
          pp.timeFrame.map((tf, k) => {
            if (parseInt(tf.maxGuest) === sch.maxGuestAllowed) {
              error = false;
            }
            if (parseInt(tf.minGuest) === sch.minGuest) {
              minError = false;
            }
          })
        } else {
          error = false;
          minError = false;
        }
      })
    })
    return (error || minError) ? true : false;
  };

  const handlePersonMinMax = (reservIndex, tfIndex, name, value) => {
    let error = false;
    let minGuestError = false;
  
    // Deep clone the schedule so we don't mutate frozen state
    const updatedSchedule = Utils.copy(schedule); // or lodash.cloneDeep, JSON.parse(JSON.stringify(...))
    const perPerson = updatedSchedule.reservationSlots[reservIndex].pricePerPerson;
    let minMax = [];
  
    perPerson.forEach((pp) => {
      if (name.includes('minGuest')) {
        pp.timeFrame[tfIndex].minGuest = value;
      } else if (name.includes('maxGuest')) {
        pp.timeFrame[tfIndex].maxGuest = value;
      }
  
      pp.timeFrame.forEach((tf, i) => {
        const ind = minMax.findIndex(
          (miMa) =>
            (miMa.min >= parseInt(tf.minGuest) && miMa.min <= parseInt(tf.maxGuest)) ||
            (miMa.max >= parseInt(tf.minGuest) && miMa.max <= parseInt(tf.maxGuest))
        );
        if (ind !== -1) {
          error = true;
        }
        minMax.push({
          min: parseInt(tf.minGuest),
          max: parseInt(tf.maxGuest),
          ind: i,
        });
      });
    });
  
    minMax.forEach((miMa) => {
      if (tfIndex !== miMa.ind && value >= miMa.min && value <= miMa.max) {
        error = true;
      }
      if (miMa.min < updatedSchedule.minGuest) {
        minGuestError = true;
      }
    });
  
    const e = { target: { name, value } };
    let slError = Utils.copy(slotError);
    let sError = slError[index] && slError[index].slot ? Utils.copy(slError[index].slot) : [];
  
    if (minGuestError) {
      sError[reservIndex] = 'Guest count should start from min guest allowed';
    } else if (error) {
      sError[reservIndex] = 'Guest Count Overlap Error';
    } else {
      if (checkPerPersonSlotError(updatedSchedule)) {
        sError[reservIndex] = `Min/Max guest count is required as specified`;
      } else {
        sError[reservIndex] = '';
      }
    }
  
    if (!value) {
      sError[reservIndex] = 'Please enter min/max value';
    }
  
    if (!slError[index]) {
      slError[index] = {};
    }
    slError[index].slot = sError;
  
    setSlotError(slError);
    handleScheduleChange(e); 
    // Pass updated schedule so the UI updates correctly
    setFieldValue(`schedules.$${index}`, updatedSchedule);
  };
  
  const handleAddPerson = (time: boolean, j?: number, i?: number) => {
    if (time) {
      const name = getFieldName('personTypes');
      const e = {
        target: {
          name: name,
          value: [...personTypes, '']
        }
      };
      handleScheduleChange(e);
      setAddPerson(true);
    } else {
      handleAdd('personTypeTime', "", j);
      setCounter(counter + 1);
    }
  };

  const handleDeletePerson = (j, k?: number, i?: number, items?: any) => {
    if (k) {
      handleDelete(values, 'personTypeTime', j, k);
      setCounter(counter + 1);
      const tempSch = JSON.parse(JSON.stringify(schedule));
      tempSch.reservationSlots[i].pricePerPerson[j].timeFrame.splice(k, 1);
      let slError = JSON.parse(JSON.stringify(slotError));
      let sError = slError[index] && slError[index].slot ? slError[index].slot : [];
      if (checkPerPersonSlotError(tempSch)) {
        // sError[i] = `Schedule's max guest allowed should be entered`;
        sError[i] = `Max guest count is required as specified`;
      } else {
        sError[i] = '';
      }
      if (!slError[index]) {
        slError[index] = {};
      }
      slError[index].slot = sError;
      setSlotError(slError);
      // fix for same time frame for per person
      const timeFrame = tempSch.reservationSlots[i].pricePerPerson[j].timeFrame;
      if (timeFrame && timeFrame.length > 1) {
        const ids = timeFrame.map(obj => obj.time);
        console.log(ids);
        const set = new Set(ids);
        const result = set.size < timeFrame.length;
        if (result) {
          setSameTimeFrame(true);
          handlePersonError(true);
        } else {
          setSameTimeFrame(false);
          handlePersonError(false);
        }
      } else if (sameTimeFrame) {
        setSameTimeFrame(false);
        handlePersonError(false);
      }
      // handleSlotError(slotError);
    } else {
      let tempPerson = Utils.copy(personTypes);
      tempPerson.splice(j, 1);
      const name = getFieldName('personTypes');
      const e = {
        target: {
          name: name,
          value: [...tempPerson]
        }
      };
      handleScheduleChange(e);
      handleDelete(values, 'personType', j, undefined, tempPerson, items);
    }
  };

  const customerTypeOnChange = (e, i, name, items) => {
    if (name === 'personType') {
      const person = Utils.copy(isNewPlan ? values.schedules[index][type][scheduleTypeIndex].personTypes : values.schedules[index].personTypes);
      person[i] = e.target.value;
      handleChange({
        target: {
          name: getFieldName('personTypes'),
          value: personTypes
        }
      });
      handleChange({
        target: {
          name: getFieldName('personTyp', i),
          value: e.target.value
        }
      });
      handleScheduleReduxUpdate();
      handleAddNew('personType', e.target.value, i, person, items);
    }
  };

  const getInputFieldForPerson = (customer, reservation, i, custI) => {
    const pg = reservation.pricePerPerson;
    let abc = null;
    pg.forEach((g, j) => {
      if (g.type === customer && j === custI) {
        abc = (
          <>
            {g.timeFrame && g.timeFrame.map((t, k) => <Grid
              container
              spacing={1}
              item
              md={12}
              sx={{
                mb: 2
              }}
            >
              <Grid
                container
                item
                md={12}
                spacing={1}
                sx={{ mb: 2 }}
              >
                <Grid
                  item
                  md={2}
                // sx={{ ml: 1 }}
                >
                  {k === 0 ? <TextField
                    autoComplete="off"
                    onChange={(e) => customerTypeOnChange(e, j, 'personType', g)}
                    label={`Customer ${j + 1}`}
                    fullWidth
                    onBlur={(e) => { handleBlur(e, 'type', j) }}
                    error={!!formErrors?.[j]?.type} // Show error if it exists
                    helperText={formErrors?.[j]?.type || ""} // Show error message
                    value={customer}
                  /> : null}
                </Grid>
                <Grid
                  item
                  md={1}
                >
                  <TextField
                    fullWidth
                    autoComplete="off"
                    name={getFieldName('price', j, k)}
                    onBlur={(e) => { handleBlur(e, 'price', j, k) }}
                    error={!!formErrors?.[j]?.timeFrame?.[k]?.price} // Show error if it exists
                    helperText={formErrors?.[j]?.timeFrame?.[k]?.price || ""} // Show error message
                    value={t.price}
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
                  md={1}
                >
                  <TextField
                    fullWidth
                    autoComplete="off"
                    name={getFieldName('tax', j, k)}
                    value={t.tax}
                    onChange={(e) => handleScheduleChange(e)}
                    type="number"
                    onWheel={(event) => { event.preventDefault(); }}
                    onBlur={(e) => { handleBlur(e, 'price', j, k) }}
                    error={!!formErrors?.[j]?.timeFrame?.[k]?.tax} // Show error if it exists
                    helperText={formErrors?.[j]?.timeFrame?.[k]?.tax || ""} // Show error message
                    variant="outlined"
                    label="Amount"
                    InputProps={{
                      inputProps: {
                        min: 0, step: 'any'
                      }
                    }}
                  />
                </Grid>
                {!values.sessionStatus ? <Grid
                  container
                  item
                  md={2}
                >
                  <TextField
                    fullWidth
                    onBlur={(e) => { handleBlur(e, 'time', j, k) }}
                    error={!!formErrors?.[j]?.timeFrame?.[k]?.time} // Show error if it exists
                    helperText={formErrors?.[j]?.timeFrame?.[k]?.time} // Show error message
                    label="Time Frame"
                    name={getFieldName('timeFrame', j, k)}
                    onChange={(e) => handlePersonTimeFrame(getFieldName('timeFrame', j, k), e.target.value, g)}
                    select
                    SelectProps={{ native: true }}
                    value={t.time || ' '}
                    // InputLabelProps={{ shrink: !!reservation.increment }}
                    variant="outlined"
                  >
                    <option
                      key={0}
                      value={0}
                    >
                      Select
                    </option>
                    {timeFramesPerPerson.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </TextField>
                </Grid> : null}
                <Grid
                  item
                  md={2}
                >
                  <Autocomplete
                    multiple
                    id="priceperperson"
                    options={purchaseItems}
                    getOptionLabel={(option) => option.name}
                    getOptionSelected={(option, value) => option.name === value.name}
                    disableCloseOnSelect
                    value={t.items}
                    onChange={(e, val, detail, reason) => handleSelectChange(getFieldName('items', j, k), val, detail, reason)}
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
                        InputLabelProps={{ shrink: !!t.items }}
                        label="Items Included"
                        name={getFieldName('items', j, k)}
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
                      id="priceperperson1"
                      options={gameCardItems}
                      getOptionLabel={(option) => option.name}
                      getOptionSelected={(option, value) => option.name === value.name}
                      disableCloseOnSelect
                      value={t.gcItems ? t.gcItems : []}
                      onChange={(e, val, detail, reason) => handleSelectChange(getFieldName('gcItems', j, k), val, detail, reason)}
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
                          InputLabelProps={{ shrink: !!t.gcItems }}
                          label="Items Included"
                          name={getFieldName('gcItems', j, k)}
                        />
                      )}
                    />
                  </Grid>
                  : null}
                {g.isSlotSetting ?
                  <>
                    <Grid
                      item md={values.gameCardStatus && schedule.showGameCard ? 2 : 4}
                    ></Grid>
                    <Grid
                      item md={2}
                    ></Grid>
                    <Grid
                      item
                      md={2}>
                      <TextField
                        fullWidth
                        autoComplete="off"
                        name={getFieldName('slotCount', j, k)}
                        value={t.slotCount}
                        label="Slot Count"
                        onChange={(e) => handleScheduleChange(e)}
                        type="number"
                        InputProps={{
                          inputProps: {
                            min: 0, step: 'any'
                          }
                        }}
                      />
                    </Grid>
                    <Grid
                      item
                      md={2}>
                      <TextField
                        fullWidth
                        autoComplete="off"
                        name={getFieldName('minGuest', j, k)}
                        value={t.minGuest}
                        label="Min Guest"
                        onChange={(e) => handlePersonMinMax(i, k, getFieldName('minGuest', j, k), e.target.value)}
                        type="number"
                        InputProps={{
                          inputProps: {
                            min: schedule.minGuest ? schedule.minGuest : 0, step: 'any'
                          }
                        }}
                      />
                    </Grid>
                    <Grid
                      item
                      md={2}>
                      <TextField
                        fullWidth
                        autoComplete="off"
                        name={getFieldName('maxGuest', j, k)}
                        value={t.maxGuest}
                        label="Max Guest"
                        onChange={(e) => handlePersonMinMax(i, k, getFieldName('maxGuest', j, k), e.target.value)}
                        type="number"
                        InputProps={{
                          inputProps: {
                            min: schedule.minGuest ? schedule.minGuest : 0, step: 'any'
                          }
                        }}
                      />
                    </Grid>
                  </>
                  : null}
                {(j !== 0 && k === 0) ? (
                  <Grid
                    item
                  >
                    <IconButton
                      onClick={() => handleDeletePerson(j, undefined, undefined, g)}
                      color="secondary"
                    >
                      <TrashIcon fontSize="medium" />
                    </IconButton>
                  </Grid>
                ) : null}
                {(k !== 0) ? (
                  <Grid
                    item
                  >
                    <IconButton
                      onClick={() => handleDeletePerson(j, k, i)}
                      color="secondary"
                    >
                      <TrashIcon fontSize="medium" />
                    </IconButton>
                  </Grid>
                ) : null}
                {k === (g.timeFrame.length - 1) && !values.sessionStatus ? <Grid
                  item
                >
                  <Button
                    color="primary"
                    size="small"
                    startIcon={<PlusIcon />}
                    variant="outlined"
                    type="button"
                    onClick={() => handleAddPerson(false, j, i)}
                    sx={{
                      mt: 1
                    }}
                  >
                    Add
                  </Button>
                </Grid> : null}
                <Grid
                  item
                >
                  {(j === 0 && k === 0 && !g.isSlotSetting) ? (
                    <Button
                      color="primary"
                      size="small"
                      startIcon={<PlusIcon />}
                      variant="contained"
                      type="button"
                      onClick={() => handleAddPerson(true)}
                      sx={{
                        // ml: 1,
                        mt: 1
                      }}
                    >
                      Add Customer
                    </Button>
                  ) : null}
                </Grid>
              </Grid>
            </Grid>)
            }
          </>
        );
      }
    });
    return abc;
  };

  const handleAdd = (type, custType: string, custTypeIndex: number) => {
    const ini = Utils.copy(values);
    let reser = getReservationPath(ini);

    if (type === 'personTypeTime') {
      reser[slotIndex].pricePerPerson[custTypeIndex].timeFrame.push({
        time: '',
        price: '',
        items: [],
        gcItems: [],
        currencySymbol: '$'
      });
    } else {
      reser && reser.length && reser.forEach((re) => {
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
              gcItems: [],
              currencySymbol: '$'
            }]
          });
        }
      });
    }
    handleInitialValues(ini);
  };

  const handleDelete = (values, personType, j?: any, k?: number, tempPerson?: any, items?: any) => {
    const ini = Utils.copy(values);
    let reser = getReservationPath(ini);

    if (personType === 'personType') {

      // update accounting Data Set
      const accounting = Utils.copy(values.schedules[index].accountingDataSet ? values.schedules[index]?.accountingDataSet : []);
      if (accounting && accounting.length) {
        const accIndex = accounting.findIndex((acc: any) => acc.id === items.id && acc.name === items.type);
        if (accIndex !== -1) {
          accounting.splice(accIndex, 1);
        }
        ini.schedules[index].accountingDataSet = accounting;
      }
      ini.schedules[index][type][scheduleTypeIndex].personTypes = tempPerson;
      reser && reser.length && reser.forEach((re) => {
        re.pricePerPerson.splice(j, 1);
      });
    } else if (personType === 'personTypeTime') {
      reser[slotIndex].pricePerPerson[j].timeFrame.splice(k, 1);
    }

    handleInitialValues(ini);

  };

  const handleBlur = (event, type, j, k?: number) => {
    let { value } = event.target;
    let error = "";
    if (schedule.perPerson && schedule.perPerson.visible) {
      if (type === "type") {
        if (!value || value.length === 0) {
          error = "Name is required";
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
      if (type === "time") {
        if (!value || value === "0") {
          error = "Time Frame is required";
        } else {
          error = "";
        }
      }
    }

    // Update the formErrors state dynamically
    setFormErrors((prevErrors) => {
      let newErrors = Array.isArray(prevErrors) && [...prevErrors];

      // If the error is related to the `timeFrame` array (price or tax error)
      if (type === "price" || type === "tax") {
        // Ensure the timeFrame array exists and is properly set up
        if (newErrors[j] && !newErrors[j].timeFrame) {
          newErrors[j].timeFrame = [{ price: "", tax: "", time: "" }];
        }
        if (newErrors[j]) {
          newErrors = Utils.copy(newErrors);
          newErrors[j].timeFrame[k] = {
            ...newErrors[j].timeFrame[k],
            [type]: error
          };
        }
      } else {
        // For other types like "type", update the error on the main object
        newErrors[j] = {
          ...newErrors[j],
          [type]: error,
        };
      }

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
      <Divider flexItem sx={{ m: 2 }} />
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
          <Grid container item md={12}>
            <Grid
              item
              md={12}
            >
              <Typography
                color="textSecondary"
                variant="subtitle2"
                sx={{
                  mb: 2,
                  mt: 2
                }}
              >
                {serviceItemType === 'BUY_NOW' ? `Price Per Person/Per ${schedule.laneDesc ? schedule.laneDesc : 'Slot'}` : 'Price Per Guest'}
              </Typography>
            </Grid>
            {sameTimeFrame ?
              <Grid item md={12}>
                <div><Typography color="error" variant='subtitle2' sx={{ mb: 1 }}>Selected Time Frame is already added</Typography></div>
              </Grid>
              : null}
            {slotError && slotError[index] && slotError[index].slot && slotError[index].slot[slotIndex] ?
              <Grid item md={12}>
                <div><Typography color="error" variant='subtitle2' sx={{ mb: 1 }}>{slotError[index].slot[slotIndex]}</Typography></div>
              </Grid>
              : null}
            <Grid item md={2} />
            <Grid
              item
              md={1}
            >
              <Typography
                color="textSecondary"
                variant="subtitle2"
                sx={{
                  mb: 2,
                  mt: 2
                }}
              >
                Price
              </Typography>
            </Grid>
            <Grid
              item
              md={values.sessionStatus ? 1 : 3}
            >
              <Typography
                color="textSecondary"
                variant="subtitle2"
                sx={{
                  mb: 2,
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
                  mb: 2,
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
                    mb: 2,
                    mt: 2
                  }}
                >
                  Game Card Items Included
                </Typography>
              </Grid>
              : null}
          </Grid>
          {/* </Grid> */}
          {personTypes && personTypes.map((customer, custI) => getInputFieldForPerson(customer, reservation, slotIndex, custI))}
        </Grid>
      </Grid>
    </>
  );

};

export default PerPersonForm;