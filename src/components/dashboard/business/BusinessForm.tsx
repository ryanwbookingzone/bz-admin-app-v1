import React, { useEffect, useState, useRef } from 'react';
import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import * as Yup from 'yup';
import { Formik, useFormikContext } from 'formik';
import { useSnackbar } from 'notistack';
import {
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
// import { DesktopDatePicker } from '@material-ui/lab';
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import { Asf } from 'src/services';
import { useTranslation } from 'react-i18next';
import { LoadingButton } from '@material-ui/lab';

const statusOptions = [
  {
    value: 'true',
    label: 'Active'
  },
  {
    label: 'Inactive',
    value: 'false'
  }
];
const countryOption = [
  { value: 'USA', label: 'America' },
];
const ini = {
  id: '',
  businessName: '',
  domainName: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  websiteUrl: '',
  toAddressesList: [],
  senderAddress: 'no-reply@bz-email.com',
  ReplyAddress: [
    'no-reply@bz-email.com'
  ],
  address: {
    street: '',
    route: '',
    city: '',
    country: '',
    state: '',
    zip: '',
  },
  status: true,
  submit: null,
  reportId:'',
  paginatedReportId:''
};

interface BusinessFormProps {
  businessId?: string;
  businessDetail?: any;
}

const BusinessForm: FC<BusinessFormProps> = (props: BusinessFormProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [businessImg, setBusinessImg] = useState('');
  const [uploadImage, setUploadImage] = useState<any>();
  const [initialValue, setInitialValue] = useState(ini);
  const formik = useFormikContext();
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [invalidImg, setInvalidImg] = useState<boolean>(false);
  const [edit, setEdit] = useState<boolean>(false);
  const { businessDetail } = props;
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { t } = useTranslation();
  const formRef = useRef(null);

  useEffect(() => {
    if (businessDetail) {
      if (!businessDetail.websiteUrl) {
        setInitialValue({ ...businessDetail, websiteUrl: '' });
      } else {
        setInitialValue(businessDetail);
      }
      // setInitialValue(businessDetail);
      setBusinessImg(businessDetail.imageUrl);
      setEdit(true);
    }
  }, [businessDetail]);

  const checkImageWidth = async (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event: any) => {
      const image = new Image();
      image.src = event.target.result;
      image.onload = () => {
        resolve(image.width);
        return image.width;
      };
      reader.onerror = (err) => reject(err);
    };
  });

  function formatPhoneNumber(value) {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(
      3,
      6
    )}-${phoneNumber.slice(6, 10)}`;
  }

  const handlePhoneNum = (e, setFieldValue) => {
    const formattedPhoneNumber = formatPhoneNumber(e.target.value);
    const event = {
      name: 'phone',
      value: formattedPhoneNumber
    };
    setFieldValue('phone', formattedPhoneNumber);
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    if (formik) {
      formik.resetForm();
    } else {
      formRef.current?.resetForm();
    }
    setInitialValue(ini);
    setBusinessImg('');
  };

  const handleCancel = () => {
    setOpenDialog(false);
    navigate('/app/businesses');
  };

  const handleImgSelect = async (e: any) => {
    if (e.target.files[0].name.match(/\.(jpg|jpeg|png|PNG|JPG|JPEG)$/)) {
      setInvalidImg(false);
      const objectUrl = URL.createObjectURL(e.target.files[0]);
      const width = await checkImageWidth(e.target.files[0]);
      setBusinessImg(objectUrl);
      setUploadImage(e.target.files[0]);
      console.log(width);
    } else {
      setInvalidImg(true);
    }
  };

  const getImage = () => {
    if (businessImg) {
      return (
        <Box
          boxShadow={2}
          sx={{ height: '180px', width: '260px' }}
          borderRadius={1}
        >
          <Avatar
            variant="rounded"
            sx={{ height: '180px', width: '260px' }}
          >
            <img
              src={businessImg}
              alt="Business"
              style={{ height: '180px', width: '260px' }}
            />
          </Avatar>
        </Box>
      );
    }
    return (
      <Box
        sx={{
          width: 260,
          height: 180,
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
          Upload Image with min 1024*768
        </Typography>
      </Box>
    );
  };
  const handleAddBusiness = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      let response;
      console.log('values', values);
      if (values.id) {
        response = await Asf.user.updateBusiness(values, values.businessId, values.id);
      } else {
        response = await Asf.user.addBusiness(values);
        setOpenDialog(true);
      }
      setStatus({ success: true });
      setSubmitting(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (error) {
      console.log('Error = ', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
    }
    setIsLoading(false);
  };

  const handleAttachmentUpload = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      if (uploadImage) {
        const res = await Asf.user.getUploadUrl({ fileName: `BIZ_${values.email.replace('.com', '')}.jpg` });
        // .then(async (res) => {
        //   console.log('res', res);
        //   await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        //   handleAddBusiness({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
        // });
        await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        handleAddBusiness({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
      } else {
        handleAddBusiness(values, setStatus, setSubmitting, setErrors);
      }
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <ConfirmDialogNew
        cancelText="No"
        okText="Yes"
        open={openDialog}
        title="Add Business"
        handleClose={handleCancel}
        handleOk={handleConfirm}
      >
        <Grid>Do you want to add another business ?</Grid>
      </ConfirmDialogNew>
      <Formik
        enableReinitialize
        initialValues={initialValue}
        innerRef={formRef}
        validationSchema={
          Yup
            .object()
            .shape({
              businessName: Yup.string()
                .trim('Name cannot include leading and trailing spaces')
                .strict(true)
                .min(2, 'Must be 2 characters or more'),
              // .required('Business Name is required'),
              firstName: Yup.string()
                .trim('Name cannot include leading and trailing spaces')
                .strict(true)
                .min(2, 'Must be 2 characters or more')
                .required('First Name is required'),
              lastName: Yup.string()
                .trim('Name cannot include leading and trailing spaces')
                .strict(true)
                .min(2, 'Must be 2 characters or more')
                .required('Last Name is required'),
              email: Yup.string().email('Invalid email').required('Email is required'),
              // phone: Yup.string()
              //   .min(2, 'Must be 2 numbers or more')
              //   .required('Contact number is required'),
              address: Yup.object({
                street: Yup.string().required('Flat/House no. is required'),
                city: Yup.string().required('City is required'),
                country: Yup.string().required('Country is required'),
                state: Yup.string().required('State is required'),
                zip: Yup.string().required('Zip Code is required')
                  .matches(/^[0-9]+$/, "Zip Code must contain only digits")
                  .min(5, 'Zip Code must contain 5 digits')
                  .max(5, 'Zip Code must contain 5 digits')
              }),
              websiteUrl: Yup.string()
                .matches(
                  /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
                  'Enter correct url'
                )
            })
        }
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          try {
            console.log(values);
            if (!values.id) {
              values.toAddressesList.push(values.email);
            }
            // values.toAddressesList.push(values.email);
            console.log(values);
            handleAttachmentUpload(values, setStatus, setSubmitting, setErrors);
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
          setFieldValue,
          isSubmitting,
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
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    item
                    md={6}
                  >
                    <Box
                      sx={{
                        width: 260,
                        height: 180
                      }}
                      marginBottom={2}
                    >
                      {getImage()}
                    </Box>
                    <Box
                      sx={{
                        my: 2,
                        textAlign: 'center',
                        width: 260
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
                          {t('button.uploadImage')}
                        </Button>
                      </label>
                      {invalidImg ? (
                        <Typography color="error" variant="body2">
                          Invalid File Format
                        </Typography>
                      ) : null}
                    </Box>
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box
                      sx={{
                        float: 'right'
                      }}
                    >
                      {/* <Button
                        color="primary"
                        disabled={isSubmitting}
                        type="submit"
                        size="medium"
                        variant="contained"
                      >
                        {businessDetail ? `${t('button.update')} Business` : `${t('button.create')} Business`}
                      </Button> */}
                      <LoadingButton
                        color="primary"
                        disabled={isSubmitting}
                        size="medium"
                        type="submit"
                        variant="contained"
                        pending={isLoading}
                      >
                        {businessDetail ? `${t('button.update')} Business` : `${t('button.create')} Business`}
                      </LoadingButton>
                    </Box>
                  </Grid>
                </Grid>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean(touched.businessName && errors.businessName)}
                      fullWidth
                      autoComplete="off"
                      helperText={touched.businessName && errors.businessName}
                      label="Business Name"
                      name="businessName"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.businessName}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      fullWidth
                      autoComplete="off"
                      label="Business Domain Name"
                      name="domainName"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.domainName}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={12}
                  >
                    <TextField
                      fullWidth
                      label="Website URL"
                      name="websiteUrl"
                      value={values.websiteUrl}
                      onChange={handleChange}
                      variant="outlined"
                      error={Boolean(touched.websiteUrl && errors.websiteUrl)}
                      helperText={touched.websiteUrl && errors.websiteUrl}
                      onBlur={handleBlur}
                    />
                  </Grid>
                </Grid>
                <Typography
                  color="textSecondary"
                  sx={{
                    mb: 2,
                    mt: 3
                  }}
                  variant="subtitle2"
                >
                  {t('businessForm.businessOwnerDetail')}
                </Typography>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean(touched.firstName && errors.firstName)}
                      fullWidth
                      autoComplete="off"
                      helperText={touched.firstName && errors.firstName}
                      label="First Name"
                      name="firstName"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.firstName}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean(touched.lastName && errors.lastName)}
                      fullWidth
                      autoComplete="off"
                      helperText={touched.lastName && errors.lastName}
                      label="Last Name"
                      name="lastName"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.lastName}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      <TextField
                        error={Boolean(touched.email && errors.email)}
                        fullWidth
                        autoComplete="off"
                        helperText={touched.email && errors.email}
                        label="Email"
                        name="email"
                        onBlur={handleBlur}
                        disabled={edit}
                        onChange={handleChange}
                        value={values.email}
                        variant="outlined"
                      />
                    </Box>
                    <Box sx={{ mt: 2 }}>
                      <TextField
                        fullWidth
                        label="Status"
                        name="status"
                        onChange={handleChange}
                        select
                        SelectProps={{ native: true }}
                        value={values.status}
                        variant="outlined"
                      >
                        {statusOptions.map((status) => (
                          <option
                            key={status.value}
                            value={status.value}
                          >
                            {status.label}
                          </option>
                        ))}
                      </TextField>
                    </Box>
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      <TextField
                        error={Boolean(touched.phone && errors.phone)}
                        fullWidth
                        autoComplete="off"
                        helperText={touched.phone && errors.phone}
                        label="Phone"
                        name="phone"
                        // type="number"
                        onBlur={handleBlur}
                        onChange={(e) => handlePhoneNum(e, setFieldValue)}
                        value={values.phone}
                        variant="outlined"
                      />
                    </Box>
                  </Grid>
                </Grid>
                <Typography
                  color="textSecondary"
                  sx={{
                    mb: 2,
                    mt: 3
                  }}
                  variant="subtitle2"
                >
                  {t('address')}
                </Typography>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean((touched.address && touched.address.street) && (errors.address && errors.address.street))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.address && touched.address.street) && (errors.address && errors.address.street)}
                      label="Flat no., House no., Building, Street"
                      name="address.street"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.address.street}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean((touched.address && touched.address.route) && (errors.address && errors.address.route))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.address && touched.address.route) && (errors.address && errors.address.route)}
                      label="Area, Route"
                      name="address.route"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.address.route}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      <TextField
                        error={Boolean((touched.address && touched.address.city) && (errors.address && errors.address.city))}
                        fullWidth
                        autoComplete="off"
                        helperText={(touched.address && touched.address.city) && (errors.address && errors.address.city)}
                        label="City"
                        name="address.city"
                        onBlur={handleBlur}
                        onChange={handleChange}
                        value={values.address.city}
                        variant="outlined"
                      />
                    </Box>
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      <TextField
                        fullWidth
                        label="Country"
                        name="address.country"
                        onChange={handleChange}
                        select
                        SelectProps={{ native: true }}
                        value={values.address.country}
                        variant="outlined"
                      >
                        <option
                          key={0}
                          value={0}
                        >
                          Select
                        </option>
                        {countryOption.map((country) => (
                          <option
                            key={country.value}
                            value={country.value}
                          >
                            {country.label}
                          </option>
                        ))}
                      </TextField>
                    </Box>
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean((touched.address && touched.address.state) && (errors.address && errors.address.state))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.address && touched.address.state) && (errors.address && errors.address.state)}
                      label="State"
                      name="address.state"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.address.state}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      <TextField
                        error={Boolean((touched.address && touched.address.zip) && (errors.address && errors.address.zip))}
                        fullWidth
                        // type="number"
                        autoComplete="off"
                        helperText={(touched.address && touched.address.zip) && (errors.address && errors.address.zip)}
                        label="Zip"
                        name="address.zip"
                        onBlur={handleBlur}
                        onChange={handleChange}
                        value={values.address.zip}
                        variant="outlined"
                      />
                    </Box>
                  </Grid>
                </Grid>

                <Typography
                  color="textSecondary"
                  sx={{
                    mb: 2,
                    mt: 3
                  }}
                  variant="subtitle2"
                >
                  {t('Reports')}
                </Typography>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean((touched.reportId) && (errors.reportId))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.reportId) && (errors.reportId)}
                      label="Report ID"
                      name="reportId"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.reportId}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean((touched.paginatedReportId) && (errors.paginatedReportId))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.paginatedReportId) && (errors.paginatedReportId)}
                      label="Paginated Report ID"
                      name="paginatedReportId"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.paginatedReportId}
                      variant="outlined"
                    />
                  </Grid>
                 
                </Grid>
              </CardContent>
            </Card>
          </form>
        )}
      </Formik>
    </>
  );
};

export default BusinessForm;
