import React, { useEffect, useState, useRef } from 'react';
import type { FC } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as Yup from 'yup';
import { Formik, useFormikContext } from 'formik';
import { useSnackbar } from 'notistack';
import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  FormHelperText,
  Grid,
  TextField,
  Typography
} from '@material-ui/core';
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import { DesktopTimePicker } from '@material-ui/lab';
import { Asf } from 'src/services';
// import { purchaseItemsJson } from '../../../utils/ServicesJson';

const timeincrements = [
  { value: 15, label: '15 m' },
  { value: 30, label: '30 m' },
  { value: 45, label: '45 m' },
  { value: 60, label: '1 h' }
];

const hours = [
  { value: 1.0, label: '1.0' },
  { value: 1.5, label: '1.5' },
  { value: 2.0, label: '2.0' },
  { value: 2.5, label: '2.5' },
  { value: 3.0, label: '3.0' },
  { value: 3.5, label: '3.5' }
];

const iniValues = {
  id: '',
  serviceItemImage: '',
  title: '',
  description: '',
  time: [{
    from: null,
    to: null,
    increment: ''
  }],
  bookingDuration: [],
  price: '',
  maxGuest: '',
  submit: null
};

interface AddPartyFormProps {
  serviceDetail?: any;
  planDetail?: any;
}

const AddPartyForm: FC<AddPartyFormProps> = (props: AddPartyFormProps) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const params = useParams();
  // const [setFieldValue] = useState();
  // const [time] = useState([]);
  const [initialValues, setInitialValues] = useState(iniValues);
  const [partyImg, setPartyImage] = useState('');
  const [uploadImage, setUploadImage] = useState('');
  const [detail, setDetail] = useState<any>({});
  const formik = useFormikContext();
  const { serviceDetail, planDetail } = props;
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (planDetail) {
      setInitialValues(planDetail);
      setPartyImage(planDetail.imageUrl);
    } else if (serviceDetail.outletId) {
      setDetail(serviceDetail);
      Asf.storage.sessionStore('serviceDetail', serviceDetail);
    } else {
      const data = Asf.storage.sessionRetrieve('serviceDetail');
      if (data) {
        setDetail(data);
      }
    }
  }, [serviceDetail, planDetail]);

  const handleSelectChange = (setFieldValue, name, value) => {
    setFieldValue(name, value);
  };

  const handleDateChange = (handleChange, name, date) => {
    const e = {
      currentTarget: {
        name,
        value: date
      }
    };
    console.log(e);
    handleChange(e);
  };

  // const handleAdd = (values) => {
  //   const ini = values;
  //   setInitialValues(ini);
  // };

  const handleImgSelect = (e: any) => {
    const objectUrl = URL.createObjectURL(e.target.files[0]);
    console.log(objectUrl, uploadImage);
    setPartyImage(objectUrl);
    setUploadImage(e.target.files[0]);
  };

  const getImage = () => {
    if (partyImg) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '360px', height: '200px' }}
          borderRadius={1}
        >
          <Avatar
            variant="rounded"
            sx={{ width: '100%', height: '200px' }}
          >
            <img
              src={partyImg}
              alt="Party Event"
              style={{ width: '100%', height: '200px' }}
            />
          </Avatar>
        </Box>
      );
    }
    return (
      <Box
        sx={{
          width: 360,
          height: 200,
          border: 1,
          borderRadius: 1,
          borderColor: '#E0E0E0',
          display: 'table-cell',
          textAlign: 'center',
          verticalAlign: 'middle'
        }}
      >
        <Typography
          color="textSecondary"
          variant="subtitle2"
        >
          Upload Image with min dimendion of 1024*768
        </Typography>
      </Box>
    );
  };

  const handleAddPartyPlan = async (values: any, setStatus, setSubmitting, setErrors) => {
    try {
      let response;
      if (values.id) {
        response = await Asf.user.updateServiceItemPlan(values, values.outletId, values.id);
      } else {
        response = await Asf.user.addPartyEventPlan({ ...detail, ...values });
        setOpenDialog(true);
      }
      setStatus({ success: true });
      setSubmitting(false);
      setIsLoading(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
      setIsLoading(false);
    }
    setIsLoading(false);
  };

  const handleAttachmentUpload = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      if (uploadImage) {
        const res = await Asf.user.getUploadUrl({ fileName: `ITM_${values.title.replaceAll(' ', '_')}.jpg` });
        // .then(async (res) => {
        //   console.log('res', res);
        //   await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        //   handleAddPartyPlan({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
        // });
        await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        handleAddPartyPlan({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
      } else {
        handleAddPartyPlan(values, setStatus, setSubmitting, setErrors);
      }
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
      setIsLoading(false);
    }
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    if (formik) {
      formik.resetForm();
    } else {
      formRef.current?.resetForm();
    }
    setInitialValues(iniValues);
    setPartyImage('');
  };

  const handleCancel = () => {
    setOpenDialog(false);
    navigate(`/app/outlets/${params.outletId}/service/`);
  };

  return (
    <>
      <Spinner show={isLoading} />
      <ConfirmDialogNew
        cancelText="No"
        okText="Yes"
        open={openDialog}
        title="Add Party Plan"
        handleClose={handleCancel}
        handleOk={handleConfirm}
      >
        <Grid>Do you want to add another plan ?</Grid>
      </ConfirmDialogNew>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validationSchema={
          Yup
            .object()
            .shape({
              title: Yup.string()
                .min(2, 'Must be 2 characters or more')
                .required('Title is required'),
              description: Yup.string()
                .min(2, 'Must be 2 characters or more')
                .required('Desciption is required')
            })
        }
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          try {
            console.log('values', values);
            if (values.id) {
              handleAttachmentUpload(values, setStatus, setSubmitting, setErrors);
            } else if (detail.serviceId && detail.outletId && detail.serviceConfigId && detail.businessId) {
              handleAttachmentUpload(values, setStatus, setSubmitting, setErrors);
            } else {
              throw new Error('Missing required information');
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
          setFieldValue,
          touched,
          values
        }): JSX.Element => (
          <form
            onSubmit={handleSubmit}
            {...props}
          >
            <Card>
              <CardContent sx={{ p: 4, paddingBottom: 2 }}>
                {errors.submit && (
                  <Box sx={{ mt: 3 }}>
                    <FormHelperText error>
                      {errors.submit}
                    </FormHelperText>
                  </Box>
                )}
                <Box
                  sx={{
                    float: 'right'
                  }}
                >
                  <Button
                    color="primary"
                    size="medium"
                    disabled={isSubmitting}
                    type="submit"
                    variant="contained"
                  >
                    {values.id ? 'Update' : 'Create'}
                  </Button>
                </Box>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    item
                    md={5}
                  >
                    <Box
                      sx={{
                        width: 360,
                        height: 200
                      }}
                      marginBottom={2}
                    >
                      {getImage()}
                    </Box>
                    <Box
                      sx={{
                        my: 2,
                        textAlign: 'center',
                        width: 360
                      }}
                    >
                      <label
                        htmlFor="contained-button-file"
                        style={{ width: '100%' }}
                      >
                        <input
                          accept="image/*"
                          id="contained-button-file"
                          multiple
                          type="file"
                          style={{ display: 'none', width: '100%' }}
                          onChange={handleImgSelect}
                        />
                        <Button
                          variant="text"
                          color="primary"
                          component="span"
                          fullWidth
                        >
                          Upload Image
                        </Button>
                      </label>
                    </Box>
                  </Grid>
                  <Grid
                    item
                    md={7}
                  >
                    <TextField
                      error={Boolean(touched.title && errors.title)}
                      fullWidth
                      helperText={touched.title && errors.title}
                      label="Title"
                      name="title"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.title}
                      variant="outlined"
                    />
                    <Box sx={{ mt: 2 }}>
                      <TextField
                        error={Boolean(touched.description && errors.description)}
                        fullWidth
                        multiline
                        rows={4}
                        helperText={touched.description && errors.description}
                        label="Description"
                        name="description"
                        onBlur={handleBlur}
                        onChange={handleChange}
                        value={values.description}
                        variant="outlined"
                      />
                    </Box>
                  </Grid>
                </Grid>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    container
                    item
                    md={6}
                  >
                    <Grid container>
                      <Typography
                        color="textSecondary"
                        sx={{
                          my: 2
                        }}
                        variant="subtitle2"
                      >
                        Reservation Time
                      </Typography>
                    </Grid>
                    {values.time && values.time.map((item, i) => (
                      <>
                        <Grid
                          container
                          spacing={2}
                        >
                          <Grid
                            item
                            md={4}
                          >
                            <DesktopTimePicker
                              label="From"
                              onChange={(newDate) => handleDateChange(handleChange, `time.${i}.from`, newDate)}
                              renderInput={(inputProps) => (
                                <TextField
                                  {...inputProps}
                                  variant="outlined"
                                  helperText=""
                                  error={false}
                                />
                              )}
                              value={item.from}
                            />
                          </Grid>
                          <Grid
                            item
                            md={4}
                          >
                            <DesktopTimePicker
                              label="To"
                              onChange={(newDate) => handleDateChange(handleChange, `time.${i}.to`, newDate)}
                              renderInput={(inputProps) => (
                                <TextField
                                  {...inputProps}
                                  variant="outlined"
                                  helperText=""
                                  error={false}
                                />
                              )}
                              value={item.to}
                            />
                          </Grid>
                          <Grid
                            item
                            md={4}
                          >
                            <TextField
                              fullWidth
                              label="Increment"
                              name={`time.${i}.increment`}
                              onChange={(e) => setFieldValue(`time.${i}.increment`, e.target.value)}
                              select
                              SelectProps={{ native: true }}
                              value={item.increment}
                              variant="outlined"
                            >
                              <option
                                key={0}
                                value={0}
                              >
                                Select
                              </option>
                              {timeincrements.map((status) => (
                                <option
                                  key={status.value}
                                  value={status.value}
                                >
                                  {status.label}
                                </option>
                              ))}
                            </TextField>
                          </Grid>
                        </Grid>
                      </>
                    ))}
                  </Grid>
                  <Grid
                    container
                    item
                    md={3}
                  >
                    <Grid container>
                      <Typography
                        color="textSecondary"
                        sx={{
                          my: 2
                        }}
                        variant="subtitle2"
                      >
                        Price Per Person
                      </Typography>
                    </Grid>
                    <Grid container>
                      <TextField
                        fullWidth
                        label="Price"
                        name="price"
                        onChange={handleChange}
                        type="number"
                        value={values.price}
                        variant="outlined"
                        InputProps={{
                          inputProps: {
                            min: 0, step: 'any'
                          }
                        }}
                      />
                    </Grid>
                  </Grid>
                  <Grid
                    container
                    item
                    md={3}
                  >
                    <Grid container>
                      <Typography
                        color="textSecondary"
                        sx={{
                          my: 2
                        }}
                        variant="subtitle2"
                      >
                        Max Allowed Guest
                      </Typography>
                    </Grid>
                    <Grid container>
                      <TextField
                        fullWidth
                        label="Max Guests"
                        name="maxGuest"
                        onChange={handleChange}
                        type="number"
                        value={values.maxGuest}
                        variant="outlined"
                        InputProps={{
                          inputProps: {
                            min: 0
                          }
                        }}
                      />
                    </Grid>
                  </Grid>
                </Grid>
                <Box sx={{ mt: 2 }}>
                  <Autocomplete
                    multiple
                    id="tags-outlined"
                    options={hours}
                    getOptionLabel={(option) => option.label}
                    filterSelectedOptions
                    value={values.bookingDuration}
                    onChange={(e, val) => handleSelectChange(setFieldValue, 'bookingDuration', val)}
                    renderInput={(param) => (
                      <TextField
                        {...param}
                        variant="outlined"
                        label="Booking Duration"
                        name="bookingDuration"
                      />
                    )}
                  />
                </Box>
              </CardContent>
            </Card>
          </form>
        )}
      </Formik>
    </>
  );
};

export default AddPartyForm;
