import React, { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import Iframe from 'react-iframe';
import { useNavigate } from 'react-router-dom';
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
  Checkbox,
  FormControlLabel,
  FormHelperText,
  Grid,
  Switch,
  TextField,
  Typography
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog, Spinner } from 'src/components/common';
import UploadDialog from 'src/components/common/UploadDialog';
import AddressField from './AddressField';
import { Asf } from '../../../services';
import UploadDialogContent from '../servicePlan/UploadDialogContent';
import { LoadingButton } from '@material-ui/lab';
import useAuth from 'src/hooks/useAuth';
import BzTimePicker from 'src/components/common/BzTimePicker';
import ThemeSetting from './ThemeSetting';
import PrinterConfig from './PrinterConfig';
import { regions } from 'src/utils/SelectOptions';
import FiveStarParksConfig from './FiveStarParksConfig';

const printerConfigJson = {
  isPrintReceipt: false,
  isCashDrawerControl: false,
  url: ""
};

const defaultTheme = {
  primary: '#0AAFFF',
  textPrimary: '#FFFFFF',
  textSecondary: '#A5A5A5',
  bgPrimary: '#000000',
  bgSecondary: '#333333',
  bgTertiary: '#242424',
  bgNav: '#2E2E2E',
  navText: '#FFFFFF',
  errorText: '#E35050',
  btnBorder: '#7A7A7A',
  btnColor: '#FFFFFF',
  btnActiveBg: '#0AAFFF',
  iconPrimary: '#FFFFFF',
  iconSecondary: '#7A7A7A',
  catBorder: '#FFFFFF',
  divider: '#808080',
  flipAccordionIcon: '#FFFFFF'
};

const paymentJson = {
  custCode: '',
  password: '',
  username: '',
  isProd: false,
  base64: ''
};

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

const iniValues = {
  id: '',
  name: '',
  email: [],
  phone: '',
  status: true,
  videoUrl: '',
  address: {
    street: '',
    route: '',
    city: '',
    country: 'United States',
    state: '',
    zip: ''
  },
  websiteUrl: '',
  jotform_report_default: '',
  jotform_report_paginated: '',
  booking_report_default: '',
  booking_report_paginated: '',
  fivestar_siteCode: '',
  fivestar_salespersonEmail: '',
  gaId: '',
  region: '',
  // payment: {
  //   custCode: '',
  //   password: '',
  //   username: '',
  //   base64: '',
  //   appleMerchantId: '',
  //   googlePayId: ''
  // },
  showZipCode: false,
  collapseRowFlag: false,
  printerConfig: {
    isPrintReceipt: false,
    isCashDrawerControl: false,
    url: ""
  },
  customTheme: false,
  theme: defaultTheme,
  submit: null
};

interface OutletFormProps {
  businessId?: string;
  outletDetail?: any;
}

const OutletForm: FC<OutletFormProps> = (props: OutletFormProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [outletImg, setOutletImg] = useState('');
  const [outletVideo, setOutletVideo] = useState('');
  const formik = useFormikContext();
  const [outletAddress, setOutletAddress] = useState<any>({});
  const [outletTime, setOutletTime] = useState<any>([]);
  const [uploadImage, setUploadImage] = useState<any>();
  const { t } = useTranslation();
  const [uploadMedia, setUploadMedia] = useState<any>();
  const [mediaType, setMediaType] = useState('');
  const [initialValues, setInitialValues] = useState(iniValues);
  const [openUploadDialog, setOpenUploadDialog] = useState<boolean>(false);
  const [locationList, setLocationList] = useState<any>([]);
  const [cityList, setCityList] = useState<any>([]);
  const [stateList, setStateList] = useState<any>([]);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const { businessId, outletDetail } = props;
  const [emailError, setEmailError] = useState<boolean>(false);
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>('');
  // const [invalidImg, setInvalidImg] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastBrowsed, setLastBrowsed] = useState({
    mediaType: '',
    uploadImage: '',
    uploadMedia: ''
  });
  var stateOptions = cityList;
  var cityOptions = stateList;
  const formRef = useRef(null);

  useEffect(() => {
    if (outletDetail) {
      let ini = JSON.parse(JSON.stringify(outletDetail));
      if (!outletDetail.websiteUrl) {
        ini = { ...ini, websiteUrl: '' };
      }
      if (!outletDetail.theme) {
        ini = { ...ini, theme: defaultTheme };
      }
      if (outletDetail.collapseRowFlag === undefined) {
        ini = { ...ini, collapseRowFlag: false };
      }
      if (outletDetail.fivestar_siteCode === undefined || outletDetail.fivestar_salespersonEmail === undefined) {
        ini = { ...ini, fivestar_siteCode: '', fivestar_salespersonEmail: '' };
      }
      if (outletDetail.showZipCode === undefined) {
        ini = { ...ini, showZipCode: false };
      }
      setInitialValues(ini);
      if (outletDetail.videoUrl) {
        setMediaType('video');
      } else if (outletDetail.imageUrl) {
        setMediaType('image');
      }
      ini = checkPrinterConfig(ini);
      setOutletImg(outletDetail.imageUrl);
      setOutletVideo(outletDetail.videoUrl);
      setOutletAddress(outletDetail.address);
      setOutletTime([]);
    }
  }, [outletDetail]);

  const checkPrinterConfig = (value) => {
    if (value && !value.printerConfig) {
      value.printerConfig = printerConfigJson;
    }

    return value;
  }

  useEffect(() => {
    getLocationList();
  }, []);

  const handleConfirm = () => {
    setOpenDialog(false);
    if (formik) {
      formik.resetForm();
    } else {
      formRef.current?.resetForm();
    }
    setInitialValues(iniValues);
    setOutletImg('');
    setOutletVideo('');
    setOutletAddress(undefined);
  };

  const handleCancel = () => {
    setOpenDialog(false);
    navigate(`/app/businesses/${businessId}`);
  };

  // const checkImageWidth = async (file) => new Promise((resolve, reject) => {
  //   const reader = new FileReader();
  //   reader.readAsDataURL(file);
  //   reader.onload = (event: any) => {
  //     const image = new Image();
  //     image.src = event.target.result;
  //     image.onload = () => {
  //       resolve(image.width);
  //       return image.width;
  //     };
  //     reader.onerror = (err) => reject(err);
  //   };
  // });

  const handleImgSelect = () => {
    if (mediaType === 'image') {
      setOutletImg(uploadMedia);
    } else if (mediaType === 'video') {
      setOutletImg('');
      setOutletVideo(uploadMedia);
    }
    setOpenUploadDialog(false);
    // const width = await checkImageWidth(e.target.files[0]);
  };

  const countryOption = [
    { value: 'United States', label: 'United States' },
  ];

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

  const getLocationList = async () => {
    try {
      const response = await Asf.user.fetchLocation();
      setLocationList(response.locationList);
      getAddressOptions(response.locationList);
    } catch (error) {
      console.log('error', error);
    }
  };

  const getAddressOptions = (data) => {
    let state = [];
    let filteredCity = [];
    let city = [];
    data.forEach((loc) => {
      if (state.findIndex((state) => state === loc.state) === -1) {
        state.push(loc.state);
      }
    })
    if (outletDetail && outletDetail.address.state !== '') {
      const val = outletDetail.address.state;
      filteredCity = data.filter((loc) => loc.state === val);
      filteredCity.forEach((loc) => {
        if (city.findIndex((city) => city === loc.city) === -1) {
          city.push(loc.city);
        }
      });
    }
    setCityList(city);
    setStateList(state);
  };

  const getImage = () => {
    if (outletVideo) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '360px', height: '200px' }}
        >
          <Iframe
            url={outletVideo}
            width="360px"
            height="200px"
          />
        </Box>
      );
    } if (outletImg) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '160px', height: '180px' }}
          borderRadius={1}
        >
          <Avatar
            variant="rounded"
            sx={{ width: '260px', height: '180px' }}
          >
            <img
              src={outletImg}
              alt="Outlet"
              style={{ width: '260px', height: '180px' }}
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
          Upload Image with min dimension of 1024*768
        </Typography>
      </Box>
    );
  };

  // const handleImgSelect = async (e: any) => {
  //   if (e.target.files[0].name.match(/\.(jpg|jpeg|png)$/)) {
  //     setInvalidImg(false);
  //     const objectUrl = URL.createObjectURL(e.target.files[0]);
  //     const width = await checkImageWidth(e.target.files[0]);
  //     setOutletImg(objectUrl);
  //     setUploadImage(e.target.files[0]);
  //     console.log(width);
  //   } else {
  //     setInvalidImg(true);
  //   }
  // };

  // const getImage = () => {
  //   if (outletImg) {
  //     return (
  //       <Box
  //         boxShadow={2}
  //         sx={{ height: '180px', width: '260px' }}
  //         borderRadius={1}
  //       >
  //         <Avatar
  //           variant="rounded"
  //           sx={{ height: '180px', width: '260px' }}
  //         >
  //           <img
  //             src={outletImg}
  //             alt="Business"
  //             style={{ height: '180px', width: '260px' }}
  //           />
  //         </Avatar>
  //       </Box>
  //     );
  //   }

  // const handleAddressChange = (address) => {
  //   console.log('address', address);
  //   setOutletAddress(address);
  // };

  const handleAddressChange = (name, value, setFieldValue) => {
    const val = value.currentTarget.innerText
    setFieldValue(name, val);
    if (name === 'address.state') {
      formRef.current.values.address.city = '';
      setFieldValue('address.city', '');
      let filteredCity = [];
      let city = [];
      filteredCity = locationList.filter((loc) => loc.state === val);
      filteredCity.forEach((loc) => {
        if (city.findIndex((city) => city === loc.city) === -1) {
          city.push(loc.city);
        }
      });
      setCityList(city);
    }
  }

  const handleAddOutlet = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      let response;
      values.address.lat = 0;
      values.address.lon = 0;
      let fullAdd = [];
      if (values.address.route !== '') {
        fullAdd = [values.address.street, values.address.route, values.address.city, values.address.state, values.address.zip, values.address.country];
      } else {
        fullAdd = [values.address.street, values.address.city, values.address.state, values.address.zip, values.address.country];
      }
      values.address.fullAddress = fullAdd.join(', ');
      if (values.id) {
        response = await Asf.user.updateOutlet(values, values.businessId, values.id);
      } else {
        response = await Asf.user.addOutlet({ ...values, businessId, timingDetails: outletTime });
        console.log(outletTime);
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
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
    }
    setIsLoading(false);
  };

  const handleAttachmentUpload = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      if (uploadImage) {
        const res = await Asf.user.getUploadUrl({ fileName: `OLT_${values.email.replace('.com', '')}_${new Date().getTime()}.jpg` });
        // .then(async (res) => {
        //   console.log('res', res);
        //   await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        //   handleAddOutlet({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
        // });
        await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        handleAddOutlet({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
      } else {
        handleAddOutlet(values, setStatus, setSubmitting, setErrors);
      }
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
      setIsLoading(false);
    }
  };

  const handleEmailChange = (e, handleChange) => {
    let error = false;
    const val = e.target.value;
    var emails = val.replace(/\s/g, '').split(",");

    if (val === '') {
      error = true;
      setEmailErrorMsg('Email is Required');
    } else {
      for (var i = 0; i < emails.length; i++) {
        if (!checkValidEmail(emails[i])) {
          error = true;
          setEmailErrorMsg('Invalid Email');
        }
      }
    }
    setEmailError(error);

    handleChange(e);
  }

  const checkValidEmail = (email) => {
    console.log(email);
    var regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    return regex.test(email);
  }

  const isPaymentDisable = () => {
    if ((user.role === 'BIZ' && user.userRole !== undefined && user.userRole === 'ADM')) {
      return false;
    } else if (user.role === 'ADM') {
      return false;
    }
    return true;
  }

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <ConfirmDialog
        cancelText="no"
        okText="yes"
        open={openDialog}
        title="Add Outlet"
        handleClose={handleCancel}
        handleOk={handleConfirm}
      >
        <Grid>Do you want to add another outlet ?</Grid>
      </ConfirmDialog>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validationSchema={
          Yup
            .object()
            .shape({
              name: Yup.string()
                .trim('Name cannot include leading and trailing spaces')
                .strict(true)
                .min(2, 'Must be 2 characters or more')
                .required('Name is required'),
              email: Yup.string()
                // .email('Invalid email')
                // .matches(regex, 'Invalid email')
                .required('Email is required'),
              // payment: Yup.object({
              //   custCode: Yup.string().required('Login (custCode) is required'),
              //   username: Yup.string().required('Transaction key is required'),
              //   password: Yup.string().required('Sequence (password) is required'),
              // }),
              region: Yup.string().required('Region is Required'),
              address: Yup.object({
                street: Yup.string().required('Flat/House no. is required'),
                city: Yup.string().required('City is required'),
                country: Yup.string().required('Country is required'),
                state: Yup.string().required('State is required'),
                zip: Yup.string()
                  .required('Zip is required')
                  .matches(/^[0-9]+$/, "zip must contain only digits")
                  .max(5, 'zip must contain 5 digits only')
                  .min(5, 'zip must contain 5 digits only'),
              }),
              websiteUrl: Yup.string()
                .matches(
                  /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#-]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
                  'Enter correct url'
                ),
              jotform_report_default: Yup.string(),
              jotform_report_paginated: Yup.string(),
              booking_report_default: Yup.string(),
              booking_report_paginated: Yup.string(),
              gaId: Yup.string(),
              theme: Yup.object().when('customTheme', {
                is: true,
                then: Yup.object()
                  .shape({
                    primary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    textPrimary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    textSecondary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    bgPrimary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    bgSecondary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    bgTertiary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    bgNav: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    navText: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    errorText: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    btnBorder: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    btnColor: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    // btnActiveBg: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    iconPrimary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    iconSecondary: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    catBorder: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    divider: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                    flipAccordionIcon: Yup.string().required('Required').matches(/^#([0-9A-F]{3}){1,2}$/i, "Enter valid color code"),
                  })
              })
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
            if (values.id) {
              handleAttachmentUpload(values, setStatus, setSubmitting, setErrors);
            } else if (businessId) {
              handleAttachmentUpload(values, setStatus, setSubmitting, setErrors);
            } else {
              throw new Error('Missing required field');
            }
            // navigate('/dashboard/products');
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
          setFieldValue,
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
                    >
                      {getImage()}
                    </Box>
                    <Box
                      sx={{
                        my: '20px',
                        textAlign: 'center',
                        width: 260
                      }}
                    >
                      <Button
                        variant="text"
                        color="primary"
                        component="span"
                        onClick={() => setOpenUploadDialog(true)}
                      >
                        Upload Video/ Image
                      </Button>
                    </Box>
                    {/* <Box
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
                          Upload Video/ Image
                        </Button>
                      </label>
                      {invalidImg ? (
                        <Typography color="error" variant="body2">
                          Invalid File Format
                        </Typography>
                      ) : null}
                    </Box> */}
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
                        size="medium"
                        type="submit"
                        variant="contained"
                      >
                        {values.id ? `${t('button.update')} Outlet` : `${t('button.create')} Outlet`}
                      </Button> */}
                      <LoadingButton
                        color="primary"
                        disabled={isSubmitting}
                        size="medium"
                        type="submit"
                        variant="contained"
                        pending={isLoading}
                      >
                        {values.id ? `${t('button.update')} Outlet` : `${t('button.create')} Outlet`}
                      </LoadingButton>
                    </Box>
                  </Grid>
                </Grid>
                <Grid
                  container
                  spacing={2}
                  sx={{ mb: 2 }}
                >
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean(touched.name && errors.name)}
                      fullWidth
                      autoComplete="off"
                      helperText={touched.name && errors.name}
                      label="Outlet Name"
                      name="name"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.name}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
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
                      autoComplete="off"
                      error={emailError}
                      fullWidth
                      helperText={emailError ? emailErrorMsg : null}
                      label="Email"
                      name="email"
                      onBlur={handleBlur}
                      onChange={(e) => handleEmailChange(e, handleChange)}
                      value={values.email}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <TextField
                      error={Boolean(touched.phone && errors.phone)}
                      fullWidth
                      autoComplete="off"
                      helperText={touched.phone && errors.phone}
                      label="Phone"
                      name="phone"
                      onBlur={handleBlur}
                      onChange={(e) => handlePhoneNum(e, setFieldValue)}
                      value={values.phone}
                      variant="outlined"
                    />
                  </Grid>
                </Grid>
                {/* <Box
                  sx={{
                    mt: 2
                  }}
                >
                  <AddressField
                    onChange={handleAddressChange}
                    address={outletAddress}
                  />
                </Box> */}
                <Grid
                  container
                  spacing={2}
                  sx={{ mt: 1 }}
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
                    {/* <TextField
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
                    /> */}
                    <Autocomplete
                      disablePortal
                      fullWidth
                      disabled={values.id !== ''}
                      options={stateList}
                      className="bz-time-picker"
                      renderInput={(params) => <TextField {...params}
                        error={Boolean((touched.address && touched.address.state) && (errors.address && errors.address.state))}
                        helperText={(touched.address && touched.address.state) && (errors.address && errors.address.state)}
                        onBlur={handleBlur}
                        name="address.state"
                        label="State"
                        variant='outlined'
                      />}
                      onChange={(val) => handleAddressChange('address.state', val, setFieldValue)}
                      value={values.address.state}
                    />
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      {/* <TextField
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
                      /> */}
                      <Autocomplete
                        disablePortal
                        fullWidth
                        options={cityList}
                        disabled={values.address.state === '' || values.id !== ''}
                        className="bz-time-picker"
                        renderInput={(params) => <TextField {...params}
                          error={Boolean((touched.address && touched.address.city) && (errors.address && errors.address.city))}
                          helperText={(touched.address && touched.address.city) && (errors.address && errors.address.city)}
                          onBlur={handleBlur}
                          label="City"
                          name="address.city"
                          variant='outlined'
                        />}
                        onChange={(val) => handleAddressChange('address.city', val, setFieldValue)}
                        value={values.address.city}
                      />
                    </Box>
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      {/* <TextField
                        fullWidth
                        error={Boolean((touched.address && touched.address.country) && (errors.address && errors.address.country))}
                        helperText={(touched.address && touched.address.country) && (errors.address && errors.address.country)}
                        onBlur={handleBlur}
                        label="Country"
                        name="address.country"
                        disabled={values.id !== ''}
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
                      </TextField> */}
                      <TextField
                        error={Boolean((touched.address && touched.address.country) && (errors.address && errors.address.country))}
                        fullWidth
                        disabled
                        autoComplete="off"
                        helperText={(touched.address && touched.address.country) && (errors.address && errors.address.country)}
                        label="Country"
                        name="address.country"
                        onBlur={handleBlur}
                        onChange={handleChange}
                        value={values.address.country}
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
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      <TextField
                        fullWidth
                        error={Boolean(touched.region && errors.region)}
                        helperText={(touched.region && errors.region)}
                        onBlur={handleBlur}
                        label="Region"
                        name="region"
                        // disabled={values.id !== ''}
                        onChange={handleChange}
                        select
                        SelectProps={{ native: true }}
                        value={values.region}
                        variant="outlined"
                      >
                        <option
                          key={0}
                          value={0}
                        >
                          Select
                        </option>
                        {regions.map((reg) => (
                          <option
                            key={reg.value}
                            value={reg.value}
                          >
                            {reg.label}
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
                      {/* <BzTimePicker currentHour={new Date().getHours()} currentMin={new Date().getMinutes()}/> */}
                    </Box>
                  </Grid>
                  <Grid
                    item
                    md={6}
                  >
                    <Box>
                      <TextField
                        fullWidth
                        label="Booking default report id"
                        name="jotform_report_default"
                        value={values.jotform_report_default}
                        onChange={handleChange}
                        variant="outlined"
                        error={Boolean(touched.jotform_report_default && errors.jotform_report_default)}
                        helperText={touched.jotform_report_default && errors.jotform_report_default}
                        onBlur={handleBlur}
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
                        label="Booking paginate report id"
                        name="jotform_report_paginated"
                        value={values.jotform_report_paginated}
                        onChange={handleChange}
                        variant="outlined"
                        error={Boolean(touched.jotform_report_paginated && errors.jotform_report_paginated)}
                        helperText={touched.jotform_report_paginated && errors.jotform_report_paginated}
                        onBlur={handleBlur}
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
                        label="Calendar default report id"
                        name="booking_report_default"
                        value={values.booking_report_default}
                        onChange={handleChange}
                        variant="outlined"
                        error={Boolean(touched.booking_report_default && errors.booking_report_default)}
                        helperText={touched.booking_report_default && errors.booking_report_default}
                        onBlur={handleBlur}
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
                        label="Calendar paginate report id"
                        name="booking_report_paginated"
                        value={values.booking_report_paginated}
                        onChange={handleChange}
                        variant="outlined"
                        error={Boolean(touched.booking_report_paginated && errors.booking_report_paginated)}
                        helperText={touched.booking_report_paginated && errors.booking_report_paginated}
                        onBlur={handleBlur}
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
                        label="Google Analytics Id"
                        name="gaId"
                        value={values.gaId}
                        onChange={handleChange}
                        variant="outlined"
                        error={Boolean(touched.gaId && errors.gaId)}
                        helperText={touched.gaId && errors.gaId}
                        onBlur={handleBlur}
                      />
                    </Box>
                  </Grid>
                </Grid>
                <PrinterConfig values={values} handleChange={handleChange} />
                <FiveStarParksConfig values={values} handleChange={handleChange} />
                <Grid container>
                  <Grid item>
                    <Box sx={{ mt: 3 }}>
                      <Typography
                        color="textSecondary"
                        variant="subtitle1"
                      >
                        Calendar Row Collapse Configuration
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
                <Grid
                  container
                  md={12}
                  sx={{ mt: 2 }}
                >
                  <Grid item md={6}>
                    <FormControlLabel control={
                      <Switch
                        color="primary"
                        name="collapseRowFlag"
                        onChange={handleChange}
                        checked={values.collapseRowFlag}
                      // checked={item.enable}
                      />}
                      label="Collapse Calendar Rows"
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
                  {t('paymentDetail')}
                </Typography>
                {/* <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      error={Boolean((touched.payment && touched.payment.custCode) && (errors.payment && errors.payment.custCode))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.payment && touched.payment.custCode) && (errors.payment && errors.payment.custCode)}
                      label="Customer code"
                      name="payment.custCode"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={isPaymentDisable() ? "********" : values.payment.custCode}
                      variant="outlined"
                      disabled={isPaymentDisable()}
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      error={Boolean((touched.payment && touched.payment.username) && (errors.payment && errors.payment.username))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.payment && touched.payment.username) && (errors.payment && errors.payment.username)}
                      label="Username"
                      name="payment.username"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={isPaymentDisable() ? "********" : values.payment.username}
                      variant="outlined"
                      disabled={isPaymentDisable()}
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      error={Boolean((touched.payment && touched.payment.password) && (errors.payment && errors.payment.password))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.payment && touched.payment.password) && (errors.payment && errors.payment.password)}
                      label="Password"
                      name="payment.password"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={isPaymentDisable() ? "********" : values.payment.password}
                      variant="outlined"
                      disabled={isPaymentDisable()}
                    />
                  </Grid>
                  <Grid item md={4}>
                    <TextField
                      error={Boolean((touched.payment && touched.payment.base64) && (errors.payment && errors.payment.base64))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.payment && touched.payment.base64) && (errors.payment && errors.payment.base64)}
                      label="Auth header"
                      name="payment.base64"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.payment.base64}
                      variant="outlined"
                      disabled={isPaymentDisable()}
                    />
                  </Grid>
                  <Grid item md={4}>
                    <TextField
                      error={Boolean((touched.payment && touched.payment.appleMerchantId) && (errors.payment && errors.payment.appleMerchantId))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.payment && touched.payment.appleMerchantId) && (errors.payment && errors.payment.appleMerchantId)}
                      label="Apple merchant Id"
                      name="payment.appleMerchantId"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.payment.appleMerchantId}
                      variant="outlined"
                      disabled={isPaymentDisable()}
                    />
                  </Grid>
                  <Grid item md={4}>
                    <TextField
                      error={Boolean((touched.payment && touched.payment.googlePayId) && (errors.payment && errors.payment.googlePayId))}
                      fullWidth
                      autoComplete="off"
                      helperText={(touched.payment && touched.payment.googlePayId) && (errors.payment && errors.payment.googlePayId)}
                      label="Google merchant Id"
                      name="payment.googlePayId"
                      onBlur={handleBlur}
                      onChange={handleChange}
                      value={values.payment.googlePayId}
                      variant="outlined"
                      disabled={isPaymentDisable()}
                    />
                  </Grid>
                  <Grid item md={4}>
                    <FormControlLabel
                      control={(
                        <Checkbox
                          onChange={handleChange}
                          name="payment.showZipCode"
                          color="primary"
                          checked={values.showZipCode}
                          value={values.showZipCode}
                        />
                      )}
                      label="Show Zip Code"
                    />
                  </Grid>
                </Grid> */}
                <Grid item md={4}>
                  <FormControlLabel
                    control={(
                      <Checkbox
                        onChange={handleChange}
                        name="showZipCode"
                        color="primary"
                        checked={values.showZipCode}
                        value={values.showZipCode}
                      />
                    )}
                    label="Show Zip Code"
                  />
                </Grid>
                <Grid container
                  spacing={2}
                  sx={{ mt: 1 }}
                >
                  <Grid item md={4}>
                    <FormControlLabel
                      control={(
                        <Checkbox
                          onChange={handleChange}
                          name="customTheme"
                          color="primary"
                          checked={values.customTheme}
                          value={values.customTheme}
                        />
                      )}
                      label="Set custom theme colors"
                    />
                  </Grid>
                </Grid>
                {values.customTheme ? <ThemeSetting
                  handleBlur={handleBlur}
                  handleChange={handleChange}
                  values={values}
                  errors={errors}
                  touched={touched}
                /> : null}
                <UploadDialog
                  cancelText="Cancel"
                  okText="Upload"
                  open={openUploadDialog}
                  title="Choose Format"
                  handleClose={() => setOpenUploadDialog(false)}
                  handleOk={handleImgSelect}
                >
                  <UploadDialogContent
                    setUploadImage={setUploadImage}
                    setUploadMedia={setUploadMedia}
                    setMediaType={setMediaType}
                    mediaType={mediaType}
                    values={values}
                    handleChange={handleChange}
                    setLastBrowsed={setLastBrowsed}
                    lastBrowsed={lastBrowsed}
                  />
                </UploadDialog>
              </CardContent>
            </Card>
          </form>
        )}
      </Formik>
    </>
  );
};

export default OutletForm;