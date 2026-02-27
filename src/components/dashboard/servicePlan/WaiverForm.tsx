import { Grid, FormControlLabel, Checkbox, TextField } from '@material-ui/core';
import React, { useState, useEffect } from 'react';

const WaiverForm = (props: any) => {
  const { handleChange, handleBlur, touched, errors, wForm, ind } = props;

  return (
    <Grid
        container
        spacing={1}
        sx={{
            mb:2
        }}
        >
        <Grid item md={2}>
            <FormControlLabel
            control={(
                <Checkbox
                onChange={handleChange}
                name={`waiver.${ind}.status`}
                color="primary"
                checked={wForm.status}
                value={wForm.status}
                />
            )}
            label={wForm.name}
            />
        </Grid>
        <Grid item md={2}>
            <TextField
            fullWidth
            autoComplete="off"
            label="Form title"
            name={`waiver.${ind}.title`}
            value={wForm.title ? wForm.title : ''}
            variant="outlined"
            onChange={handleChange}
            onBlur={handleBlur}
            error={Boolean(touched && touched.title && errors && errors.title)}
            helperText={touched && touched.title && errors && errors.title}
            />
        </Grid>
        <Grid item md={8}>
            <TextField
            fullWidth
            autoComplete="off"
            label="Form URL"
            name={`waiver.${ind}.url`}
            value={wForm.url}
            variant="outlined"
            onChange={handleChange}
            onBlur={handleBlur}
            error={Boolean(touched && touched.url && errors && errors.url)}
            helperText={touched && touched.url && errors && errors.url}
            />
        </Grid>
        </Grid>
  );
};

export default WaiverForm;
