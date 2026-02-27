import React, { useEffect, useRef, useState } from 'react';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import { Box, Grid, TextField, Container } from '@material-ui/core';
import { Asf } from 'src/services';
import { useSnackbar } from 'notistack';
import { LoadingButton } from '@material-ui/lab';
import useSettings from 'src/hooks/useSettings';
import ShortUniqueId from 'short-unique-id';

interface AccountingCategoryFormProps {
  businessId: string;
  category?: any;
}

const iniValues = {
  serviceCatName: '',
  serviceCatDescription: '',
  enable: true,
}

// Define status options for the dropdown
const statusOptions = [
  { value: "true", label: 'Active', key: 1 },
  { value: "false", label: 'Inactive', key: 2 },
];

const AccountingCategoryForm: React.FC<AccountingCategoryFormProps> = (props: AccountingCategoryFormProps) => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const formRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();
  const { businessId, category } = props;
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const isEditMode = Boolean(category);

  useEffect(() => {
    if (isEditMode) {
      setInitialValues(category);
    }
  }, [category]);

  const handleStatusChange = (event: React.ChangeEvent<{ value: unknown }>, values: any) => {
    const selectedStatus = event.target.value === 'true';
    setInitialValues({ ...values, enable: selectedStatus });
  };

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      innerRef={formRef}
      validationSchema={
        Yup.object({
          serviceCatName: Yup.string()
            .trim('Cannot have leading or trailing spaces')
            .strict(true)
            .required('Category name is required')
            .min(2, 'Minimum 2 characters are required')
            .max(30, 'Maximum 30 characters are allowed'),
          serviceCatDescription: Yup.string()
            .trim('Cannot have leading or trailing spaces')
            .strict(true)
            .required('Category description is required')
            .min(2, 'Minimum 2 characters are required'),
          enable: Yup.boolean().required('Enable status is required'),
        })
      }
      onSubmit={async (values, {
        setErrors,
        setStatus,
        setSubmitting
      }): Promise<void> => {
        try {
          console.log('values', values);
          // NOTE: Make API request
          try {
            if (isEditMode) {
              const response = await Asf.user.updateAccountingCategory(values, category.serviceCatId);
              console.log('response', response);
            } else {
              const response = await Asf.user.createAccountingCategory({ ...values, businessId });
              console.log('response', response);
            }
            // Show success message and navigate back
            enqueueSnackbar('Category saved successfully!', {
              anchorOrigin: {
                horizontal: 'right',
                vertical: 'top'
              },
              variant: 'success'
            });
            // Navigate back to AccountingCategory page
            navigate('/app/accounting');
          } catch (error) {
            console.error('Error saving category:', error);
            enqueueSnackbar('Failed to save category. Please try again.', {
              anchorOrigin: {
                horizontal: 'right',
                vertical: 'top'
              },
              variant: 'error'
            });
          } finally {
            setSubmitting(false);
          }
        } catch (err) {
          console.error(err);
          setStatus({ success: false });
          setErrors({ submit: err.message });
          setSubmitting(false);
        }
      }}
    >
      {({
        errors,
        handleBlur,
        handleChange,
        handleSubmit,
        isSubmitting,
        touched,
        values
      }): JSX.Element => (
        <form
          onSubmit={handleSubmit}
          {...props}
        >
          <Container
            maxWidth={settings.compact ? 'xl' : false}
            sx={{ boxShadow: 2, borderRadius: '8px', p: 3, pt: 1, backgroundColor: 'white' }}
          >
            <Box sx={{ p: 2 }}>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                  <LoadingButton
                    color="primary"
                    variant="contained"
                    type="submit"
                    pending={isSubmitting}
                    pendingPosition="start"
                    sx={{ mt: 2, mb: 3 }}
                  >
                    {isEditMode ? 'Update Category' : 'Create Category'}
                  </LoadingButton>
                </Box>
              </Grid>
              <Grid container spacing={2}>
                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    id="serviceCatName"
                    name="serviceCatName"
                    label="Category Name"
                    value={values.serviceCatName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.serviceCatName && Boolean(errors.serviceCatName)}
                    helperText={touched.serviceCatName && errors.serviceCatName}
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    id="serviceCatDescription"
                    name="serviceCatDescription"
                    label="Category Description"
                    value={values.serviceCatDescription}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.serviceCatDescription && Boolean(errors.serviceCatDescription)}
                    helperText={touched.serviceCatDescription && errors.serviceCatDescription}
                  />
                </Grid>
                <Grid item xs={4}>
                  <TextField
                    fullWidth
                    id="enable"
                    name="enable"
                    label="Status"
                    select
                    SelectProps={{ native: true }}
                    value={values.enable}
                    onChange={(event) => handleStatusChange(event, values)}
                    onBlur={handleBlur}
                    error={touched.enable && Boolean(errors.enable)}
                    helperText={touched.enable && errors.enable}
                    sx={{ mb: 2 }}
                  >
                    {statusOptions.map((status) => (
                      <option
                        key={status.key}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
            </Box>
          </Container>
        </form>
      )}
    </Formik>
  );
};

export default AccountingCategoryForm;
