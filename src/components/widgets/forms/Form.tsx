import type { FC } from 'react';
import React from 'react';
import {
  Button,
  Grid,
  TextField,
  Typography
} from '@material-ui/core';
import { FormProps } from '../../../types/form';

const Form: FC<FormProps> = (props: FormProps) => {
  const { layout, onSubmit } = props;

  const createChildren = ({ type, properties, children }: any, i?: number) => {
    if (type === 'row') {
      return (
        <Grid
          container
          key={i}
          {...properties}
        >
          {children.map((child: any, index: number) => createChildren(child, index))}
        </Grid>
      );
    } if (type === 'column') {
      return (
        <Grid
          item
          key={i}
          {...properties}
        >
          {children.map((child: any, index: number) => createChildren(child, index))}
        </Grid>
      );
    } if (type === 'field') {
      return createField(properties, i);
    } if (type === 'fieldArray') {
      return properties.val.map((p, j) => {
        let color = 'secondary';
        if (j == properties.inputProps.index) {
          color = 'primary';
        }
        const newInputProps = { ...properties.inputProps, id: j, name: j, color };
        return createField({ inputProps: newInputProps, label: `Schedule ${j + 1}` }, i);
      });
    }
  };

  const createField = (formGroup: any, i: number) => (
    <React.Fragment key={i}>
      {
          formGroup.inputProps.type === 'text'
            || formGroup.inputProps.type === 'date'
            || formGroup.inputProps.type === 'number'
            || formGroup.inputProps.type === 'email'
            || formGroup.inputProps.type === 'password'
            || formGroup.inputProps.type === '' ? (
              <TextField {...formGroup.inputProps} />
            ) : null
        }
      {formGroup.inputProps.type === 'textarea'
        ? (
          <TextField
            {...formGroup.inputProps}
            multiline
          />
        ) : null}
      {formGroup.inputProps.type === 'image'
        ? (
          <img
            src={formGroup.inputProps.src}
            className={formGroup.className}
          />
        ) : null}
      {formGroup.inputProps.type === 'file'
        ? <TextField {...formGroup.inputProps} /> : null}
      {formGroup.inputProps.type === 'heading' ? (
        <Typography
          {...formGroup.inputProps}
        >
          {formGroup.label}
        </Typography>
      ) : null}
      {formGroup.inputProps.type === 'button' ? <Button {...formGroup.inputProps}>{formGroup.label}</Button> : null}
      {formGroup.inputProps.type === 'submit' ? <Button {...formGroup.inputProps}>{formGroup.label}</Button> : null}
    </React.Fragment>
  );

  return (
    <form onSubmit={onSubmit}>
      {layout.map((formGroup: any, i: number) => (
        createChildren(formGroup, i)
      ))}
    </form>
  );
};

export default Form;
