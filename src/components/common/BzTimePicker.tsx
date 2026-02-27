import { Autocomplete, Box, Paper, TextField, Typography } from '@material-ui/core';
import moment from 'moment-timezone';
import React, { FC, useEffect, useState } from 'react';
import { defaultRegion } from 'src/constants';
import { Utils } from 'src/services/Utils';

interface BzTimePickerProps {
  currentMin?: number;
  currentHour?: number;
  handleTimePickerChange: any;
  bookingStartTime?: any;
  fieldName?: any;
  value?: any;
  error?: string;
  borderStyle: string;
  region?: string;
  valueMin?: any;
  disableFlag?: boolean;
}

const hours = [
  { label: '01', hour: 1 },
  { label: '02', hour: 2 },
  { label: '03', hour: 3 },
  { label: '04', hour: 4 },
  { label: '05', hour: 5 },
  { label: '06', hour: 6 },
  { label: '07', hour: 7 },
  { label: '08', hour: 8 },
  { label: '09', hour: 9 },
  { label: '10', hour: 10 },
  { label: '11', hour: 11 },
  { label: '12', hour: 12 }
];

const minutes = [
  { label: '00', hour: 0 },
  { label: '01', hour: 1 },
  { label: '02', hour: 2 },
  { label: '03', hour: 3 },
  { label: '04', hour: 4 },
  { label: '05', hour: 5 },
  { label: '06', hour: 6 },
  { label: '07', hour: 7 },
  { label: '08', hour: 8 },
  { label: '09', hour: 9 },
  { label: '10', hour: 10 },
  { label: '11', hour: 11 },
  { label: '12', hour: 12 },
  { label: '13', hour: 13 },
  { label: '14', hour: 14 },
  { label: '15', hour: 15 },
  { label: '16', hour: 16 },
  { label: '17', hour: 17 },
  { label: '18', hour: 18 },
  { label: '19', hour: 19 },
  { label: '20', hour: 20 },
  { label: '21', hour: 21 },
  { label: '22', hour: 22 },
  { label: '23', hour: 23 },
  { label: '24', hour: 24 },
  { label: '25', hour: 25 },
  { label: '26', hour: 26 },
  { label: '27', hour: 27 },
  { label: '28', hour: 28 },
  { label: '29', hour: 29 },
  { label: '30', hour: 30 },
  { label: '31', hour: 31 },
  { label: '32', hour: 32 },
  { label: '33', hour: 33 },
  { label: '34', hour: 34 },
  { label: '35', hour: 35 },
  { label: '36', hour: 36 },
  { label: '37', hour: 37 },
  { label: '38', hour: 38 },
  { label: '39', hour: 39 },
  { label: '40', hour: 40 },
  { label: '41', hour: 41 },
  { label: '42', hour: 42 },
  { label: '43', hour: 43 },
  { label: '44', hour: 44 },
  { label: '45', hour: 45 },
  { label: '46', hour: 46 },
  { label: '47', hour: 47 },
  { label: '48', hour: 48 },
  { label: '49', hour: 49 },
  { label: '50', hour: 50 },
  { label: '51', hour: 51 },
  { label: '52', hour: 52 },
  { label: '53', hour: 53 },
  { label: '54', hour: 54 },
  { label: '55', hour: 55 },
  { label: '56', hour: 56 },
  { label: '57', hour: 57 },
  { label: '58', hour: 58 },
  { label: '59', hour: 59 }
];

const ampm = [
  { label: 'AM', hour: 'am' },
  { label: 'PM', hour: 'pm' }
]

const BzTimePicker: FC<BzTimePickerProps> = (props: BzTimePickerProps) => {
  const { currentHour, currentMin, handleTimePickerChange, bookingStartTime, fieldName, value, error, borderStyle, region, valueMin, disableFlag } = props;
  const [time, setTime] = useState<any>(new Date());
  const [hour, setHour] = useState<any>(hours[0]);
  const [min, setMin] = useState<any>(minutes[0]);
  const [ampmVal, setAmpmVal] = useState<any>({ label: 'AM', hour: 'am' });
  const [border, setBorder] = useState<string>('square');

  const setCurrentValues = (currHour, currMin) => {
    const minOp = minutes.find((min) => parseInt(min.label) === parseInt(currMin));
    setMin(minOp);
    if (currHour >= 12) {
      setAmpmVal({ label: 'PM', hour: 'pm' });
    } else {
      setAmpmVal({ label: 'AM', hour: 'am' });
    }
    const hh = currHour % 12;
    if (hh) {
      const hourOp = hours.find((ho) => ho.hour === hh);
      setHour(hourOp);
    } else {
      const hourOp = hours.find((ho) => ho.hour === 12);
      setHour(hourOp);
    }
  }

  useEffect(() => {
    if (currentHour || currentMin) {
      setCurrentValues(currentHour, currentMin);
    }
    if (bookingStartTime) {
      const d = bookingStartTime.split('T');
      const t = d[1].split('+');
      const h = t[0].split(':');
      const newD = new Date(bookingStartTime);
      newD.setHours(h[0]);
      newD.setMinutes(h[1]);
      setTime(moment(bookingStartTime).tz(region ? region : defaultRegion));
    } else if ((value === null || value === "") && !currentHour && !currentMin) {
      const t = new Date();
      const hr = t.getHours();
      const min = t.getMinutes();
      setCurrentValues(hr, min);
      setTime(moment().tz(region ? region : defaultRegion));
    } else {
      // let outletRegion = region;
      // if (!outletRegion) {
      //   let re = sessionStorage.getItem('region');
      //   outletRegion = re;
      // }
      // let defaultMoment = moment().tz(outletRegion ? outletRegion : defaultRegion);
      // defaultMoment.set('hour', 0);
      // defaultMoment.set('minute', 0);
      // setTime(defaultMoment);
    }
  }, []);

  useEffect(() => {
    if (value) {

      if (valueMin !== undefined && valueMin !== null) {
        const newD = new Date();
        newD.setHours(Utils.getHH(valueMin));
        newD.setMinutes(Utils.getMM(valueMin));
        setTime(moment(newD).tz(region ? region : defaultRegion));
        setCurrentValues(Utils.getHH(valueMin), Utils.getMM(valueMin));
      } else {
        let outletRegion = region;
        if (!outletRegion) {
          let re = sessionStorage.getItem('region');
          outletRegion = re;
        }
        let isotoT = moment(value).tz(outletRegion ? outletRegion : defaultRegion);
        const formattedVal = moment(value).format();
        const d = formattedVal.split('T');
        const h: any[] = d[1].split(':');
        const newD = new Date();
        newD.setHours(isotoT.hour());
        newD.setMinutes(isotoT.minute());
        setTime(isotoT);
        setCurrentValues(isotoT.hour(), isotoT.minute());
      }

    } else {
      // setCurrentValues(0,0);
    }
  }, [value]);

  useEffect(() => {
    console.log('error', error);
  }, [error]);

  useEffect(() => {
    if (borderStyle === 'square') {
      setBorder('5px');
    } else {
      setBorder('16px');
    }
  }, []);

  const getHourAmPm = (ho, ampm) => {
    let t = 0;
    if (ho === 12 && ampm === 'am') {
      t = 0;
    } else if (ho > 12 && ampm === 'am') {
      t = ho - 12;
    } else if (ampm === 'am' || (ampm === 'pm' && ho === 12)) {
      t = ho;
    } else {
      t = ho + 12;
    }
    return t;
  }

  const handleTimeChange = (newHour: number, newMinute: number) => {
    // Create a moment object in the outlet timezone
    const momentTime = moment().tz(region ? region : defaultRegion)
      .set('hour', newHour)
      .set('minute', newMinute)
      .set('second', 0);

    const iso = momentTime.toISOString();
    const timeMin = Utils.getTimeInMinutes(newHour, newMinute);
    handleTimePickerChange(iso, timeMin);
    setTime(momentTime);
  };

  const handleChange = (e: any, val: any, name: string) => {
    if (name === 'hour' && val) {
      const newHour = getHourAmPm(val.hour, ampmVal.hour);
      setHour(val);
      handleTimeChange(newHour, min.hour);
    } else if (name === 'minute' && val) {
      setMin(val);
      const currentHour = getHourAmPm(hour.hour, ampmVal.hour);
      handleTimeChange(currentHour, val.hour);
    } else if (name === 'ampm' && val) {
      setAmpmVal(val);
      const newHour = getHourAmPm(hour.hour, val.hour);
      handleTimeChange(newHour, min.hour);
    }
  };

  const handleTimeInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, name: string) => {
    const value = parseInt(e.currentTarget.value);
    if (isNaN(value)) return;

    if (name === 'hour') {
      const val = hours.find((hr) => hr.hour === value);
      if (val) {
        setHour(val);
        const newHour = getHourAmPm(val.hour, ampmVal.hour);
        handleTimeChange(newHour, min.hour);
      }
    } else if (name === 'minute') {
      const val = minutes.find((min) => min.hour === value);
      if (val) {
        setMin(val);
        const currentHour = getHourAmPm(hour.hour, ampmVal.hour);
        handleTimeChange(currentHour, val.hour);
      }
    }
  };

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column'
    }}>
      <Paper
        variant="outlined"
        component="form"
        sx={{
          display: 'flex',
          alignItems: 'center',
          p: 1,
          borderRadius: border,
          height: '56px'
        }}
      >
        <Autocomplete
          disablePortal
          id="combo-box-demo"
          options={hours}
          sx={{ width: '33%' }}
          className="bz-time-picker, bz-timepicker-arrow"
          renderInput={(params) => <TextField className="no-border" onChange={(e) => handleTimeInput(e, 'hour')} {...params} label="Hour" variant='standard' sx={{ mr: 1 }} />}
          onChange={(e, val) => handleChange(e, val, 'hour')}
          value={hour}
          disabled={disableFlag}
        />
        <Autocomplete
          disablePortal
          id="combo-box-demo"
          options={minutes}
          sx={{ width: '33%' }}
          className="bz-time-picker, bz-timepicker-arrow"
          renderInput={(params) => <TextField className="no-border" onChange={(e) => handleTimeInput(e, 'minute')} {...params} label="Minute" variant='standard' />}
          onChange={(e, val) => handleChange(e, val, 'minute')}
          value={min}
          disabled={disableFlag}
        />
        <Autocomplete
          disablePortal
          id="combo-box-demo"
          options={ampm}
          sx={{ width: '33%' }}
          className="bz-time-picker, bz-timepicker-arrow"
          renderInput={(params) => <TextField className="no-border" {...params} label=" " variant='standard' />}
          onChange={(e, val) => handleChange(e, val, 'ampm')}
          value={ampmVal}
          disabled={disableFlag}
          disableClearable={true}
        />
      </Paper>
      {error ? <Typography color="error" sx={{ mb: 1 }}>{error}</Typography> : null}
    </Box>
  );
};

export default BzTimePicker;
