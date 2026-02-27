import React, { FC, useState, useEffect } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import { useSnackbar } from 'notistack';
import {
  // Autocomplete,
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  FormHelperText,
  Grid,
  TextField,
  Typography
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { useLocation, useParams } from 'react-router';
import { Spinner } from 'src/components/common';
import useAuth from '../../../hooks/useAuth';
import { Asf } from '../../../services';
import  { LoadingButton, Skeleton   } from '@material-ui/lab';
// import countries from './countries';

const countryOption = [
  { value: 'USA', label: 'America' },
];

const AccountGeneralSettings: FC = (props) => {
  const { user } = useAuth();
  const { userChange } = useAuth() as any;
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const [profileImg, setProfileImg] = useState<any>('');
  const [uploadImage, setUploadImage] = useState<any>();
  const location = useLocation();
  const isProfile = location.pathname;
  const params : any = useParams();
  const [initialValues, setInitialValues] = useState<any>({
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: {
      street: '',
      route: '',
      city: '',
      country: '',
      state: '',
      zip: '',
    },
  });
  const [isFormSubmitted, setIsFormSubmitted] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const getProfileData = async () => {
    setIsLoading(true);
    const userType = user.role === 'ADM' ? 'USR' : user.role;
    try {
      const profileData = await Asf.user.getUserDetail(user.id, userType);
      // const userData = {
      //   id: profileData.userInfo.id,
      //   firstName: profileData.userInfo.firstName,
      //   lastName: profileData.userInfo.lastName,
      //   email: profileData.userInfo.email,
      //   phone: profileData.userInfo.phone,
      // };
      setInitialValues(profileData.userInfo);
      setProfileImg(profileData.userInfo.profileImageUrl);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    // setInitialValues(user);
    // setProfileImg(user.profileImageUrl);
    // if (location.pathname === '/app/account/profile') {
    //   setIsProfile(true);
    //   console.log(true);
    // }
    console.log(params, location);
    getProfileData();
  }, []);

  const handleImgSelect = (e: any) => {
    const objectUrl = URL.createObjectURL(e.target.files[0]);
    setProfileImg(objectUrl);
    setUploadImage(e.target.files[0]);
  };
  const userValueChange = async (value, img) => {
    user.firstName = value.firstName;
    user.lastName = value.lastName;
    user.email = value.email;
    user.phone = value.phone;
    user.profileImageUrl = img;
    user.address.street = value.address.street;
    user.address.route = value.address.route;
    user.address.city = value.address.city;
    user.address.country = value.address.country;
    user.address.state = value.address.state;
    user.address.zip = value.address.zip;
    await userChange(user);
  };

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

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <Grid
        container
        spacing={3}
        {...props}
      >
       
        <Grid
          item
          lg={4}
          md={6}
          xl={3}
          xs={12}
        >
          
          {isLoading ?
        <Skeleton variant="rectangular" width={320} height={200} />
         : <Card>
            <CardContent>
              <Box
                sx={{
                  alignItems: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  textAlign: 'center'
                }}
              >
                <Box
                  sx={{
                    p: 1,
                    border: (theme) => `1px dashed ${theme.palette.divider}`,
                    borderRadius: '50%'
                  }}
                >
                  <Avatar
                    src={profileImg}
                    sx={{
                      height: 100,
                      width: 100
                    }}
                  />
                </Box>
                <Typography
                  color="textPrimary"
                  sx={{ mt: 1 }}
                  variant="subtitle2"
                >
                  {user.name}
                </Typography>
                <Typography
                  color="textSecondary"
                  variant="body2"
                >
                  {user.role}
                </Typography>
              </Box>
            </CardContent>
            <CardActions
              sx={{
                textAlign: 'center'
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
                  style={{ display: 'none' }}
                  onChange={handleImgSelect}
                />
                <Button
                  variant="text"
                  color="primary"
                  component="span"
                >
                  {t('button.choosePicture')}
                </Button>
              </label>
            </CardActions>
          </Card>
        }

        </Grid>
      
         <Grid
          item
          lg={8}
          md={6}
          xl={9}
          xs={12}
        >
          {isLoading ?
        <Skeleton variant="rectangular" width={680} height={200} />
        :
          <Formik
            enableReinitialize
            initialValues={initialValues}
            validationSchema={
              Yup
                .object()
                .shape({
                  email: Yup.string().email('Invalid email').required('Email is required'),
                  firstName: Yup
                    .string()
                    .max(255)
                    .required('firstName is required'),
                  phone: Yup.string(),
                  address: Yup.object({
                    street: Yup.string().required('Flat/House no. is required'),
                    city: Yup.string().required('City is required'),
                    country: Yup.string().required('Country is required'),
                    state: Yup.string().required('State is required'),
                    zip: Yup.string().required('Zip is required'),
                  })
                })
            }
            onSubmit={async (values, {
              setErrors,
              setStatus,
              setSubmitting
            }): Promise<void> => {
              setIsFormSubmitted(true);
              try {
                let profileData;
                const userType = user.role === 'ADM' ? 'USR' : user.role;
                let ImageValue;
                if (uploadImage) {
                  const res = await Asf.user.getUploadUrl({ fileName: `USR_${values.email}_${new Date().getTime()}.jpg` });
                  // .then(async (res) => {
                  //   await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
                  //   profileData = await Asf.user.updateUserDetail({ ...values, userType, profileImageUrl: res.targetUrl });
                  //   console.log(values);
                  //   ImageValue = res.targetUrl;
                  //   setIsLoading(false);
                  // });
                  await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
                  profileData = await Asf.user.updateUserDetail({ ...values, userType, profileImageUrl: res.targetUrl });
                  console.log(values);
                  ImageValue = res.targetUrl;
                  setIsFormSubmitted(false);
                } else {
                  profileData = await Asf.user.updateUserDetail({ ...values, userType });
                  ImageValue = values.profileImageUrl;
                  console.log(values);
                  setIsFormSubmitted(false);
                }
                // userValueChange(values, ImageValue);
                setStatus({ success: true });
                setSubmitting(false);
                enqueueSnackbar(profileData.message, {
                  anchorOrigin: {
                    horizontal: 'right',
                    vertical: 'top'
                  },
                  variant: 'success'
                });
              } catch (err) {
                console.error(err);
                setStatus({ success: false });
                setErrors({ submit: err.message });
                setSubmitting(false);
                setIsFormSubmitted(false);
              }
              setIsFormSubmitted(false);
            }}
          >
            {({
              errors,
              handleBlur,
              handleChange,
              setFieldValue,
              handleSubmit,
              isSubmitting,
              touched,
              values
            }): JSX.Element => (
              <form onSubmit={handleSubmit}>
                <Card>
                  <CardHeader title={t('account.profile')} />
                  <Divider />
                  <CardContent>
                    <Grid
                      container
                      spacing={4}
                    >
                      <Grid
                        item
                        md={6}
                        xs={12}
                      >
                        <TextField
                          error={Boolean(touched.firstName && errors.firstName)}
                          fullWidth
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
                        xs={12}
                      >
                        <TextField
                          error={Boolean(touched.lastName && errors.lastName)}
                          fullWidth
                          helperText={touched.lastName && errors.lastName}
                          label="last Name"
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
                        xs={12}
                      >
                        <TextField
                          error={Boolean(touched.email && errors.email)}
                          fullWidth
                          helperText={
                            touched.email && errors.email
                              ? errors.email
                              : 'We will use this email to contact you'
                          }
                          label="Email Address"
                          name="email"
                          onBlur={handleBlur}
                          onChange={handleChange}
                          required
                          type="email"
                          value={values.email}
                          variant="outlined"
                          disabled
                        />
                      </Grid>
                      <Grid
                        item
                        md={6}
                        xs={12}
                      >
                        <TextField
                          error={Boolean(touched.phone && errors.phone)}
                          fullWidth
                          helperText={touched.phone && errors.phone}
                          label="Phone Number"
                          name="phone"
                          onBlur={handleBlur}
                          onChange={(e) => handlePhoneNum(e, setFieldValue)}
                          value={values.phone}
                          variant="outlined"
                        />
                      </Grid>
                      <Grid
                        item
                        md={6}
                        xs={12}
                      >
                        <TextField
                          fullWidth
                          label="Domain Name"
                          name="domainName"
                          onBlur={handleBlur}
                          onChange={handleChange}
                          value={values.domainName}
                          variant="outlined"
                        />
                      </Grid>
                    </Grid>
                    {user.role === 'BIZ' && isProfile !== '/app/account/profile' ? (
                      <Typography
                        color="textSecondary"
                        sx={{
                          mb: 2,
                          mt: 3
                        }}
                        variant="subtitle2"
                      >
                        Address
                      </Typography>
                    ) : (null)}
                    {user.role === 'BIZ' && isProfile !== '/app/account/profile' ? (
                      <Grid
                        container
                        spacing={4}
                      >
                        <Grid
                          item
                          md={6}
                          xs={12}
                        >
                          <TextField
                            // error={Boolean((touched.address && touched.address.street) && (errors.address && errors.address.street))}
                            fullWidth
                            // helperText={(touched.address && touched.address.street) && (errors.address && errors.address.street)}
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
                          xs={12}
                        >
                          <TextField
                            // error={Boolean((touched.address && touched.address.route) && (errors.address && errors.address.route))}
                            fullWidth
                            // helperText={(touched.address && touched.address.route) && (errors.address && errors.address.route)}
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
                          xs={12}
                        >
                          <Box>
                            <TextField
                              // error={Boolean((touched.address && touched.address.city) && (errors.address && errors.address.city))}
                              fullWidth
                              // helperText={(touched.address && touched.address.city) && (errors.address && errors.address.city)}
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
                          xs={12}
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
                          xs={12}
                        >
                          <TextField
                            // error={Boolean((touched.address && touched.address.state) && (errors.address && errors.address.state))}
                            fullWidth
                            // helperText={(touched.address && touched.address.state) && (errors.address && errors.address.state)}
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
                          xs={12}
                        >
                          <Box>
                            <TextField
                              // error={Boolean((touched.address && touched.address.zip) && (errors.address && errors.address.zip))}
                              fullWidth
                              // helperText={(touched.address && touched.address.zip) && (errors.address && errors.address.zip)}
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
                    ) : (null)}
                    {errors.submit && (
                      <Box sx={{ mt: 3 }}>
                        <FormHelperText error>
                          {errors.submit}
                        </FormHelperText>
                      </Box>
                    )}
                  </CardContent>
                  <Divider />
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      p: 2
                    }}
                  >
                  <LoadingButton pending={isFormSubmitted} type="submit" variant="contained">
                    Save Changes
                  </LoadingButton>
                    {/* <Button
                      color="primary"
                      disabled={isSubmitting}
                      type="submit"
                      variant="contained"
                    >
                      Save Changes
                    </Button> */}
                  </Box>
                </Card>
              </form>
            )}
          </Formik>
          }
        </Grid>
        
      </Grid>
    </>
  );
};

export default AccountGeneralSettings;