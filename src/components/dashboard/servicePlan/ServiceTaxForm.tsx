import React, { FC, useEffect, useState } from 'react';
import {
  TextField,
  Typography,
  Grid,
  Checkbox,
  Divider,
  Autocomplete,
  Button,
  FormControlLabel
} from '@material-ui/core';
import { serviceTaxJson } from '../../../utils/ServicesJson';
import { timeAdvanceOptions, serviceTaxType, serviceTaxOptions, buyNowFrequencyOptions } from '../../../utils/SelectOptions';
import { useSelector, useDispatch } from 'src/store';
import { setBuyNowUpdate } from 'src/slices/serviceItem';

interface ServiceTaxFormProps {
  formProps: any;
  addonList: any;
  venueList: any;
}

const ServiceTaxForm: FC<ServiceTaxFormProps> = (props: ServiceTaxFormProps) => {
  const dispatch = useDispatch();
  const { formProps, addonList, venueList } = props;
  const { handleChange, handleBlur, touched, errors, values, setFieldValue } = formProps;
  const [count, setCount] = useState<number>(0);
  const [serviceOptions, setServiceOptions] = useState<any>([]);
  const { isEdit, buyNowUpdate } = useSelector((state) => state.serviceItem);

  const handlePlanChange = (e?: any) => {
    if (e) {
      handleChange(e);
    }
    if (isEdit && values.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
  };

  const handleSelectChange = (name, value, reason, detail) => {
    value.sort((a, b) => parseFloat(a.value) - parseFloat(b.value));
    setFieldValue(name, value);
    handlePlanChange();
  };

  const getServiceCategoryOptions = () => {
    const bo: string[] = [];
    venueList.bookingType && venueList.bookingType.forEach((vc) => {
      if (bo.findIndex((b) => b === vc.serviceCategory) === -1) {
        bo.push(vc.serviceCategory);
      }
    })
    let bookO;
    bo.forEach((b) => {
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
  }

  const handlePriceChange = (name, value) => {
    // decimal to 2 places
    let decimalVal;
    const numStr = String(value);
    // String Contains Decimal
    let len = 0;
    if (numStr.includes('.')) {
      len = numStr.split('.')[1].length;
    };
    if (numStr.split('.')[1] === "") {
      decimalVal = value;
    } else if (len <= 2) {
      decimalVal = value;
    } else {
      const val = (Math.floor(parseFloat(value) * 100) / 100).toFixed(2);
      decimalVal = parseFloat(val);
    }
    console.log(decimalVal);
    // handleChange
    const e = {
      target: {
        name,
        value: parseFloat(decimalVal)
      }
    };
    handlePlanChange(e);
  };

  const getTaxType = (i) => {
    if (parseInt(i) === 0) {
      return 'book_total';
    } else if (parseInt(i) === 1) {
      return 'book_quantity';
    } else if (parseInt(i) === 2) {
      return 'item_quantity';
    }
  };

  const handleAdd = () => {
    values.processingFeeDetails.details.push(serviceTaxJson);
    setCount(count + 1);
  };

  const getOptions = (detail) => {
    let option = [];
    if (detail.type === 'book_total') {
      return serviceTaxOptions;
    } else if (detail.type === 'item_quantity' && addonList && addonList.length) {
      return addonList;
    } else if (detail.type === 'book_quantity') {
      return buyNowFrequencyOptions;
    } else {
      return option;
    }
  };

  const getDisabledOptions = (option, detail, i) => {
    const isBase = detail.taxApplied && detail.taxApplied.findIndex((fee) => fee.value === 'base_total');
    const isTotal = detail.taxApplied && detail.taxApplied.findIndex((fee) => fee.value === 'total');
    if (isBase !== -1) {
      return true;
    } else if (isTotal !== -1) {
      if (option.value === 'base_total') {
        return true;
      }
    } else if (isTotal === -1) {
      if (option.value === 'tax') {
        return true;
      }
    }
    return false;
  }

  return (
    <>
      <Grid
        item
        md
        sx={{ mb: 2 }}
      >
        <Typography
          color="textSecondary"
          variant="subtitle1"
          sx={{ fontWeight: 500 }}
        >
          Processing Fee
        </Typography>
      </Grid>
      {values && values.processingFeeDetails && values.processingFeeDetails.details && values.processingFeeDetails.details.length && values.processingFeeDetails.details.map((detail, i) => (
        <>
            <Grid container md spacing={2} sx={{ mb: 2 }}>
            <Grid item sx={{ mt: 2 }} >
              <Checkbox
                onChange={(e) => handlePlanChange(e)}
                name={`processingFeeDetails.details.${i}.status`}
                color="primary"
                checked={detail.status}
                value={detail.status}
                sx={{ p: 0, m: 0 }}
              />
            </Grid>
            <Grid item md={2}>
              <TextField
                fullWidth
                label="Fee Per"
                name={`processingFeeDetails.details.${i}.type`}
                select
                SelectProps={{ native: true }}
                value={detail.type}
                variant="outlined"
                onChange={(e) => handlePlanChange(e)}
                defaultValue={getTaxType(i)}
                onBlur={handleBlur}
                error={(errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i]) ? (Boolean(touched.processingFeeDetails.details[i].type && errors.processingFeeDetails.details[i].type)) : undefined}
                helperText={errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i] ? touched.processingFeeDetails.details[i].type && errors.processingFeeDetails.details[i].type : null}
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {serviceTaxType.map((fee) => (
                  <option
                    key={fee.key}
                    value={fee.value}
                  >
                    {fee.key}
                  </option>
                ))}
              </TextField>
            </Grid>
            {detail.type === 'book_quantity' ?
              <Grid item md={2}>
                <TextField
                  fullWidth
                  label="Service"
                  name={`processingFeeDetails.details.${i}.serviceCategory`}
                  select
                  SelectProps={{ native: true }}
                  value={detail.serviceCategory}
                  variant="outlined"
                  onChange={(e) => handlePlanChange(e)}
                  onBlur={handleBlur}
                  error={(errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i]) ? (Boolean(touched.processingFeeDetails.details[i].serviceCategory && errors.processingFeeDetails.details[i].serviceCategory)) : undefined}
                  helperText={errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i] ? touched.processingFeeDetails.details[i].serviceCategory && errors.processingFeeDetails.details[i].serviceCategory : null}
                >
                  <option
                    key={0}
                    value={0}
                  >
                    Select
                  </option>
                  {getServiceCategoryOptions()}
                </TextField>
              </Grid>
              : null}
            <Grid item md={detail.type === 'book_quantity' ? 2 : 4}>
              <Autocomplete
                multiple
                id="taxapplied"
                options={getOptions(detail)}
                getOptionLabel={(option) => option.name}
                getOptionSelected={(option, value) => option.name === value.name}
                disableCloseOnSelect
                value={detail.taxApplied}
                onChange={(e, val, detail, reason) => handleSelectChange(`processingFeeDetails.details.${i}.taxApplied`, val, detail, reason)}
                renderOption={(prop, option, { selected }) => (
                  <li {...prop} className={getDisabledOptions(option, detail, i) ? "disabledLi" : ""}>
                    {option.name ? (
                      <Checkbox
                        style={{ marginRight: 8 }}
                        checked={selected}
                        color="primary"
                        key={option.name}
                        disabled={getDisabledOptions(option, detail, i)}
                      />
                    ) : null}
                    {option.name}
                  </li>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    // InputLabelProps={{ shrink: !!g.items }}
                    label="Based On"
                    name={`processingFeeDetails.details.${i}.taxApplied`}
                    onBlur={handleBlur}
                    error={(errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i]) ? (Boolean(touched.processingFeeDetails.details[i].taxApplied && errors.processingFeeDetails.details[i].taxApplied)) : undefined}
                    helperText={errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i] ? touched.processingFeeDetails.details[i].taxApplied && errors.processingFeeDetails.details[i].taxApplied : null}
                  />
                )}
              />
            </Grid>
            {detail.type === 'book_quantity' || detail.type === 'item_quantity' ?
              <Grid item md={2}>
                <TextField
                  fullWidth
                  label="Fee Based On"
                  name={`processingFeeDetails.details.${i}.feeBasedOn`}
                  select
                  SelectProps={{ native: true }}
                  value={detail.feeBasedOn}
                  variant="outlined"
                  onChange={(e) => handlePlanChange(e)}
                  onBlur={handleBlur}
                  error={(errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i]) ? (Boolean(touched.processingFeeDetails.details[i].feeBasedOn && errors.processingFeeDetails.details[i].feeBasedOn)) : undefined}
                  helperText={errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i] ? touched.processingFeeDetails.details[i].feeBasedOn && errors.processingFeeDetails.details[i].feeBasedOn : null}
                >
                  <option
                    key={1}
                    value={1}
                  >
                    Flat
                  </option>
                  <option
                    key={2}
                    value={2}
                  >
                    Count
                  </option>
                </TextField>
              </Grid>
              : null}
            <Grid item md={2}>
              <TextField
                fullWidth
                autoComplete="off"
                name={`processingFeeDetails.details.${i}.name`}
                onChange={(e) => handlePlanChange(e)}
                value={detail.name}
                variant="outlined"
                label="Fee Name"
                onBlur={handleBlur}
                error={(errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i]) ? (Boolean(touched.processingFeeDetails.details[i].name && errors.processingFeeDetails.details[i].name)) : undefined}
                helperText={errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i] ? touched.processingFeeDetails.details[i].name && errors.processingFeeDetails.details[i].name : null}
              />
            </Grid>
            {detail.type === 'book_quantity' || detail.type === 'item_quantity' ?
              <Grid item md sx={{ mt: 1 }} >
                <FormControlLabel
                  control={(
                    <Checkbox
                      onChange={(e) => handlePlanChange(e)}
                      name={`processingFeeDetails.details.${i}.taxFlag`}
                      color="primary"
                      checked={detail.taxFlag}
                      value={detail.taxFlag}
                    />
                  )}
                  label="Include Tax"
                />
              </Grid>
              : <Grid item md={2}></Grid>}
            <Grid item md={2} sx={{ ml: 5 }}>
              <TextField
                fullWidth
                autoComplete="off"
                name={`processingFeeDetails.details.${i}.amountFlat`}
                label="Fee Amount($)"
                onChange={(e) => handlePriceChange(`processingFeeDetails.details.${i}.amountFlat`, e.target.value)}
                value={detail.amountFlat}
                variant="outlined"
                type="number"
                InputProps={{
                  inputProps: {
                    min: 0, step: 'any'
                  }
                }}
                onBlur={handleBlur}
                error={(errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i]) ? (Boolean(touched.processingFeeDetails.details[i].amountFlat && errors.processingFeeDetails.details[i].amountFlat)) : undefined}
                helperText={errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i] ? touched.processingFeeDetails.details[i].amountFlat && errors.processingFeeDetails.details[i].amountFlat : null}
              />
            </Grid>
            <Grid item md={2}>
              <TextField
                fullWidth
                autoComplete="off"
                name={`processingFeeDetails.details.${i}.amountPer`}
                label="Fee Amount(%)"
                onChange={(e) => handlePriceChange(`processingFeeDetails.details.${i}.amountPer`, e.target.value)}
                value={detail.amountPer}
                variant="outlined"
                type="number"
                InputProps={{
                  inputProps: {
                    min: 0, step: 'any'
                  }
                }}
                onBlur={handleBlur}
                error={(errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i]) ? (Boolean(touched.processingFeeDetails.details[i].amountPer && errors.processingFeeDetails.details[i].amountPer)) : undefined}
                helperText={errors.processingFeeDetails && errors.processingFeeDetails.details && errors.processingFeeDetails.details[i] && touched.processingFeeDetails && touched.processingFeeDetails.details && touched.processingFeeDetails.details[i] ? touched.processingFeeDetails.details[i].amountPer && errors.processingFeeDetails.details[i].amountPer : null}
              />
            </Grid>
            <Grid item md={2}>
              <TextField
                fullWidth
                autoComplete="off"
                name={`processingFeeDetails.details.${i}.description`}
                onChange={(e) => handlePlanChange(e)}
                value={detail.description}
                variant="outlined"
                label="Description"
              />
            </Grid>
            <Grid item md={1}>
              <TextField
                fullWidth
                autoComplete="off"
                name={`processingFeeDetails.details.${i}.refundAmountFlat`}
                label="Refund Amount($)"
                onChange={(e) => handlePriceChange(`processingFeeDetails.details.${i}.refundAmountFlat`, e.target.value)}
                value={detail.refundAmountFlat}
                variant="outlined"
                type="number"
                disabled
                InputProps={{
                  inputProps: {
                    min: 0, step: 'any'
                  }
                }}
              />
            </Grid>
            <Grid item md={1}>
              <TextField
                fullWidth
                autoComplete="off"
                name={`processingFeeDetails.details.${i}.refundAmountPer`}
                label="Refund Amount(%)"
                onChange={(e) => handlePriceChange(`processingFeeDetails.details.${i}.refundAmountPer`, e.target.value)}
                value={detail.refundAmountPer}
                variant="outlined"
                type="number"
                disabled
                InputProps={{
                  inputProps: {
                    min: 0, step: 'any'
                  }
                }}
              />
            </Grid>
            <Grid item md={1}>
              <TextField
                fullWidth
                autoComplete="off"
                label="Time in Advance"
                name={`processingFeeDetails.details.${i}.timeAdvance`}
                onChange={(e) => handlePlanChange(e)}
                value={detail.timeAdvance}
                variant="outlined"
                disabled
                type="number"
              />
            </Grid>
            <Grid item md={1}>
              <TextField
                fullWidth
                name={`processingFeeDetails.details.${i}.timeAdvanceSymbol`}
                select
                SelectProps={{ native: true }}
                value={detail.timeAdvanceSymbol}
                variant="outlined"
                onChange={(e) => handlePlanChange(e)}
                disabled
              >
                {timeAdvanceOptions.map((option) => (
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
          {(i !== values.processingFeeDetails.details.length - 1) ?
            <Divider sx={{ mb: 4, mt: 4 }} />
            : null}
        </>
      ))}
      <Button variant="outlined" type="button" sx={{ float: 'right', my: 4 }} onClick={handleAdd} >Add More</Button>
    </>
  );
};

export default ServiceTaxForm;
