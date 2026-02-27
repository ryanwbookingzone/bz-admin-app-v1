import { Box, Card, Grid, TextField, Typography, Table, TableHead, TableBody, TableRow, TableCell, Divider, Button, FormControl, FormControlLabel, Radio, RadioGroup, IconButton, Tooltip, Checkbox, Autocomplete } from '@material-ui/core';
import { Formik } from 'formik';
import React, { useState, FC, useRef, useEffect } from 'react';
import DesktopDatePicker from '@material-ui/lab/DesktopDatePicker';
import BzTimePicker from './BzTimePicker';
import { Utils } from 'src/services/Utils';
import moment from 'moment';
import DeleteIcon from '@material-ui/icons/Delete';
import { alldays } from 'src/utils/SelectOptions';
import { useDispatch, useSelector } from 'src/store';

const multiSlot = {
  date: new Date(),
  start: new Date(),
  end: new Date(),
  resource: '',
  startMin: Utils.getTimeInMinutes(moment(new Date()).hours(), moment(new Date()).minutes()),
  endMin: Utils.getTimeInMinutes(moment(new Date()).hours(), moment(new Date()).minutes()),
  from: '',
  to: '',
  serviceCategory: '',
  title: '',
  blockFlag: true,
  isRepeat: false,
  repeat: {
    recurrence: 0,
    frequency: '',
    days: [],
    startDate: new Date(),
    endDate: new Date()
  }
};

const BlockSlotForm: FC<any> = (props) => {
  const { values, handleChange, venueOptions, serviceOptions, bookingType, isSubmitting, date, handleBlur, errors, touched, setFieldValue, edit, handleChangeValues } = props;
  const { outletRegion } = useSelector((state) => state.serviceItem);
  const [indexCounter, setIndexCounter] = useState<number>(0);
  const [days, setDays] = useState([]);
  const { isMobile, isIpad } = useSelector((state) => state.calendar);

  useEffect(() => {
    if (values) {
      let vals = JSON.parse(JSON.stringify(values.blockedSlots[0]));
      if (edit && vals.entityType) {
        const dateObj = moment(vals.date).toDate();
        console.log(dateObj);
        values.blockedSlots[0].date = dateObj;
        let remainingDays = [];
        alldays.forEach((day) => {
          const d = vals.repeat.days.find((d) => d.value === day.value);
          if (!d) {
            remainingDays.push(day);
          }
        });
        setDays(remainingDays);
      } else {
        setDays(alldays);
      }
    }
  }, [values]);

  const handleDateChange = (name: string, newDate: Date, i: number) => {
    //date handlechange
    const e = {
      currentTarget: {
        name,
        value: newDate
      }
    };
    handleChange(e);

    if (!name.includes('repeat')) {

      //time handlechange
      handleTimePickerChange(`blockedSlots.${i}.start`, `blockedSlots.${i}.startMin`, values.blockedSlots[i].start, i, newDate);
      handleTimePickerChange(`blockedSlots.${i}.end`, `blockedSlots.${i}.endMin`, values.blockedSlots[i].end, i, newDate);
    }
  };

  const handleTimePickerChange = (name: string, name2: string, time: string, i: number, newDate?: Date, timeMin?: number) => {
    const date1 = moment(newDate ? newDate : values.blockedSlots[i].date).format("YYYY-MM-DD");
    const val1 = moment(time).format('hh:mm A');
    const newTime = moment(`${date1} ${val1}`, 'YYYY-MM-DD hh:mm A');
    const e = {
      currentTarget: {
        name,
        value: newTime.toISOString()
      }
    };
    handleChange(e);

    const mins = timeMin ? timeMin : Utils.getTimeInMinutes(moment(time).hours(), moment(time).minutes());
    const event = {
      currentTarget: {
        name: name2,
        value: mins
      }
    };
    handleChange(event);
  };

  const getFromToOptions = (value) => {
    const fromTo = [];
    bookingType && bookingType.forEach((vc) => {
      if (vc.serviceCategory === value.serviceCategory && vc.venueType === value.resource) {
        for (let i = vc.from; i <= vc.to; i++) {
          if (fromTo.findIndex((b) => b === i) === -1) {
            fromTo.push(i);
          }
        };
      }
    })
    let bookO = null;
    fromTo.forEach((b) => {
      bookO = (
        <>
          {bookO}
          <option
            key={b}
            value={b}
          >
            {b}
          </option>
        </>
      )
    })
    return bookO;
  };

  const handleAdd = () => {
    values.blockedSlots.push(multiSlot);
    setIndexCounter(indexCounter + 1);
  };

  const handleDelete = (index) => {
    values.blockedSlots.splice(index, 1);
    setIndexCounter(indexCounter + 1);
  };

  return (
    <>
      {values && values.blockedSlots.map((value, i) => (
        <>
          {console.log(values)}
          <Grid container item md={12} sm={12}>
            <Grid
              container
              md={10}
              sm={10}
              spacing={2}
              sx={{ margin: 2, padding: 0, ml: 0 }}
            >
              <Grid
                item
                md={3}
                sm={6}
              >
                <TextField
                  fullWidth
                  label="Service"
                  name={`blockedSlots.${i}.serviceCategory`}
                  onChange={handleChange}
                  select
                  SelectProps={{ native: true }}
                  value={value.serviceCategory}
                  variant="outlined"
                  onBlur={handleBlur}
                  error={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? Boolean(touched.blockedSlots[i].serviceCategory && errors.blockedSlots[i].serviceCategory) : null}
                  helperText={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? touched.blockedSlots[i].serviceCategory && errors.blockedSlots[i].serviceCategory : null}
                >
                  <option
                    key={0}
                    value={0}
                  >
                    Select
                  </option>
                  {serviceOptions && serviceOptions.map((venue) => (
                    <option
                      key={venue.key}
                      value={venue.value}
                    >
                      {venue.key}
                    </option>
                  ))}
                </TextField>
              </Grid>
              <Grid
                item
                md={3}
                sm={6}
              >
                <TextField
                  fullWidth
                  label="Resource"
                  name={`blockedSlots.${i}.resource`}
                  onChange={handleChange}
                  select
                  SelectProps={{ native: true }}
                  value={value.resource}
                  variant="outlined"
                  onBlur={handleBlur}
                  error={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? Boolean(touched.blockedSlots[i].resource && errors.blockedSlots[i].resource) : null}
                  helperText={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? touched.blockedSlots[i].resource && errors.blockedSlots[i].resource : null}
                >
                  <option
                    key={0}
                    value={0}
                  >
                    Select
                  </option>
                  {venueOptions && venueOptions[value.serviceCategory] && venueOptions[value.serviceCategory].map((venue) => (
                    <option
                      key={venue.key}
                      value={venue.value}
                    >
                      {venue.key}
                    </option>
                  ))}
                </TextField>
              </Grid>
              <Grid
                item
                md={3}
                sm={6}>
                <TextField
                  fullWidth
                  label="Resources From"
                  name={`blockedSlots.${i}.from`}
                  onChange={handleChange}
                  select
                  SelectProps={{ native: true }}
                  value={value.from}
                  variant="outlined"
                  error={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? Boolean(touched.blockedSlots[i].from && errors.blockedSlots[i].from) : null}
                  helperText={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? touched.blockedSlots[i].from && errors.blockedSlots[i].from : null}
                >
                  <option
                    key={0}
                    value={0}
                  >
                    Select
                  </option>
                  {getFromToOptions(value)}
                </TextField>
              </Grid>
              <Grid
                item
                md={3}
                sm={6}>
                <TextField
                  fullWidth
                  label="Resources To"
                  name={`blockedSlots.${i}.to`}
                  onChange={handleChange}
                  select
                  SelectProps={{ native: true }}
                  value={value.to}
                  variant="outlined"
                  error={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? Boolean(touched.blockedSlots[i].to && errors.blockedSlots[i].to) : null}
                  helperText={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? touched.blockedSlots[i].to && errors.blockedSlots[i].to : null}
                >
                  <option
                    key={0}
                    value={0}
                  >
                    Select
                  </option>
                  {getFromToOptions(value)}
                </TextField>
              </Grid>
              <Grid
                item
                md={3}
                sm={6}
                >
                <DesktopDatePicker
                  label="Date"
                  disablePast
                  onChange={(newDate) => handleDateChange(`blockedSlots.${i}.date`, newDate, i)}
                  renderInput={(inputProps) => (
                    <TextField
                      fullWidth
                      name={`blockedSlots.${i}.date`}
                      variant="outlined"
                      {...inputProps}
                      onBlur={handleBlur}
                      error={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? Boolean(touched.blockedSlots[i].date && errors.blockedSlots[i].date) : null}
                      helperText={touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] ? touched.blockedSlots[i].date && errors.blockedSlots[i].date : null}
                    />
                  )}
                  value={moment(value.date).toDate()}
                />
              </Grid>
              {isMobile || isIpad ?
                <Grid
                  item md={3} sm={6}
                >
                  <TextField
                    fullWidth
                    autoComplete="off"
                    label="Description"
                    name={`blockedSlots.${i}.title`}
                    onChange={handleChange}
                    value={value.title}
                    variant="outlined"
                  />
                </Grid>
                : null}
              <Grid
                item
                md={3}
                sm={6}
              >
                <BzTimePicker handleTimePickerChange={(newTime, timeMin) => handleTimePickerChange(`blockedSlots.${i}.start`, `blockedSlots.${i}.startMin`, newTime, i, undefined, timeMin)} value={value.start} valueMin={value.startMin} region={outletRegion} borderStyle='rounded' />
              </Grid>
              <Grid
                item
                md={3}
                sm={6}
              >
                <BzTimePicker handleTimePickerChange={(newTime, timeMin) => handleTimePickerChange(`blockedSlots.${i}.end`, `blockedSlots.${i}.endMin`, newTime, i, undefined, timeMin)} value={value.end} valueMin={value.endMin} region={outletRegion} borderStyle='rounded' />
              </Grid>
              {!isMobile && !isIpad ?
                <Grid
                  item md={3}
                >
                  <TextField
                    fullWidth
                    autoComplete="off"
                    label="Description"
                    name={`blockedSlots.${i}.title`}
                    onChange={handleChange}
                    value={value.title}
                    variant="outlined"
                  />
                </Grid>
                : null}
              <Grid
                item
                md={12}
                xs={12}
              >
                <FormControlLabel control={
                  <Checkbox
                    color="primary"
                    // indeterminate={true}
                    name={`blockedSlots.${i}.isRepeat`}
                    checked={value.isRepeat}
                    onChange={handleChange}
                    inputProps={{
                      'aria-label': 'repeat',
                    }}
                  />}
                  label='Add Repeat Schedule'
                />
              </Grid>
              {value.isRepeat ?
                <>
                  <Grid
                    item
                    md={3}
                    xs={4}
                    sm={6}
                  >
                    <DesktopDatePicker
                      label="Start Date"
                      disablePast
                      onChange={(newDate) => handleDateChange(`blockedSlots.${i}.repeat.startDate`, newDate, i)}
                      renderInput={(inputProps) => (
                        <TextField
                          fullWidth
                          name={`blockedSlots.${i}.repeat.startDate`}
                          variant="outlined"
                          {...inputProps}
                          onBlur={handleBlur}
                          error={value.isRepeat && touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] && touched.blockedSlots[i].repeat && errors.blockedSlots[i].repeat ? Boolean(touched.blockedSlots[i].repeat.startDate && errors.blockedSlots[i].repeat.startDate) : null}
                          helperText={value.isRepeat && touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] && touched.blockedSlots[i].repeat && errors.blockedSlots[i].repeat ? touched.blockedSlots[i].repeat.startDate && errors.blockedSlots[i].repeat.startDate : null}
                        />
                      )}
                      value={value.repeat.startDate}
                    />
                  </Grid>
                  <Grid
                    item
                    xs={4}
                    md={3}
                    sm={6}
                  >
                    <DesktopDatePicker
                      label="End Date"
                      disablePast
                      onChange={(newDate) => handleDateChange(`blockedSlots.${i}.repeat.endDate`, newDate, i)}
                      renderInput={(inputProps) => (
                        <TextField
                          fullWidth
                          name={`blockedSlots.${i}.repeat.endDate`}
                          variant="outlined"
                          {...inputProps}
                          onBlur={handleBlur}
                          error={value.isRepeat && touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] && touched.blockedSlots[i].repeat && errors.blockedSlots[i].repeat ? Boolean(touched.blockedSlots[i].repeat.endDate && errors.blockedSlots[i].repeat.endDate) : null}
                          helperText={value.isRepeat && touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] && touched.blockedSlots[i].repeat && errors.blockedSlots[i].repeat ? touched.blockedSlots[i].repeat.endDate && errors.blockedSlots[i].repeat.endDate : null}
                        />
                      )}
                      value={value.repeat.endDate}
                    />
                  </Grid>
                  <Grid
                    item md={3} xs={4} sm={12}
                  >
                    <Autocomplete
                      id="days"
                      multiple
                      options={days}
                      getOptionLabel={(option) => option.title}
                      disableCloseOnSelect
                      filterSelectedOptions
                      value={value.repeat.days}
                      onChange={(e, selectedDays) => {
                        console.log('onChange: selectedDay', selectedDays);
                        setFieldValue(`blockedSlots.${i}.repeat.days`, selectedDays)
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          onBlur={handleBlur}
                          error={value.isRepeat && touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] && touched.blockedSlots[i].repeat && errors.blockedSlots[i].repeat ? Boolean(touched.blockedSlots[i].repeat.days && errors.blockedSlots[i].repeat.days) : null}
                          helperText={value.isRepeat && touched.blockedSlots && errors.blockedSlots && touched.blockedSlots[i] && errors.blockedSlots[i] && touched.blockedSlots[i].repeat && errors.blockedSlots[i].repeat ? touched.blockedSlots[i].repeat.days && errors.blockedSlots[i].repeat.days : null}
                          label="Select Days"
                          name={`blockedSlots.${i}.repeat.days`}
                        />
                      )}
                    />
                  </Grid>
                </> : null}
            </Grid>
            <Grid md={1} sx={{ display: 'block-inline', mt: '70px' }}>
              {i !== 0 ?
                <Tooltip title="Delete Row">
                  <IconButton style={{ float: 'right' }} onClick={() => handleDelete(i)}>
                    <DeleteIcon color="error" />
                  </IconButton>
                </Tooltip> : null}
            </Grid>
          </Grid>
          {i < (values.blockedSlots.length - 1) ?
            <Divider /> : null}
        </>
      ))}
      {!edit ?
        <Button variant="contained" type="button" sx={{ float: 'right' }} onClick={handleAdd}>Add More</Button>
        : null}
      <Divider sx={{ mt: 8 }} />
      <Box sx={{ float: 'right', mt: 4, mb: 1 }}>
        <Button
          type='submit'
          size='medium'
          color='primary'
          sx={{ float: 'right' }}
          variant="contained"
          disabled={isSubmitting}
        >
          {edit ? 'Update' : 'Save'}
        </Button>
      </Box>
    </>
  );
};

export default BlockSlotForm;