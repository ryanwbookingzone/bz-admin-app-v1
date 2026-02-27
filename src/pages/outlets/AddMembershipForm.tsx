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
  Checkbox,
  Divider,
  FormHelperText,
  Grid,
  IconButton,
  TextField,
  Typography
} from '@material-ui/core';
import { Asf } from 'src/services';
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import { guestJson, purchaseItemsJson } from 'src/utils/ServicesJson';
import PlusIcon from '../../icons/Plus';
import TrashIcon from '../../icons/Trash';

// const purchaseItems = [
//   {
//     name: '',
//     priceAnnual: '',
//     priceMonthly: '',
//     currencySymbol: '$'
//   }
// ];

// const inipurchases = [
//   {
//     name: '',
//     price: '',
//     currencySymbol: '$'
//   }
// ];

const iniValues = {
  id: '',
  serviceItemImage: '',
  title: '',
  description: '',
  maxGuest: '',
  purchaseItems: [
    {
      name: '',
      price: '',
      currencySymbol: '$'
    }
  ],
  pricePerGuest: [
    {
      customer: '',
      priceAnnually: '',
      priceMonthly: '',
      items: [],
      currencySymbol: '$'
    }
  ],
  submit: null
};

interface AddMembershipFormProps {
  membershipDetail?: any;
  planDetail?: any;
}

const AddMembershipForm: FC<AddMembershipFormProps> = (props: AddMembershipFormProps) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [initialValues, setInitialValues] = useState(iniValues);
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [membershipImage, setMembershipImage] = useState('');
  const [uploadImage, setUploadImage] = useState('');
  const formik = useFormikContext();
  const { membershipDetail, planDetail } = props;
  const [detail, setDetail] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const [invalidImg, setInvalidImg] = useState<boolean>(false);
  const [purchases, setPurchases] = useState([]);
  const [guest, setGuest] = useState([]);
  const [item, setItems] = useState([]);
  // const location: any = useLocation();
  const params: any = useParams();
  const formRef = useRef(null);

  const handleImgSelect = (e: any) => {
    if (e.target.files[0].name.match(/\.(jpg|jpeg|png|PNG|JPEG|JPG)$/)) {
      setInvalidImg(false);
      const objectUrl = URL.createObjectURL(e.target.files[0]);
      console.log(objectUrl, uploadImage);
      setMembershipImage(objectUrl);
      setUploadImage(e.target.files[0]);
    } else {
      setInvalidImg(true);
    }
  };

  const handleSelectChange = (value, reason, option) => {
    let d = item;
    if (reason === 'remove-option') {
      d = d.filter((day) => day.value !== option.value);
      setItems([...d]);
    } else if (reason === 'clear') {
      setItems([]);
    } else {
      setItems([...d, ...value]);
      // setDays(d);
    }
  };

  const handleItemChange = (name, value, reason, ItemDetail) => {
    // setFieldValue(name, value);
    if (name.includes('days')) {
      console.log('reason=', reason, item);
      // if (reason === 'clear') {
      //   setFieldValue([]);
      // }
      handleSelectChange(value, reason, ItemDetail && ItemDetail.option);
    }
  };

  useEffect(() => {
    setPurchases(initialValues.purchaseItems);
    if (planDetail) {
      setInitialValues(planDetail);
      setMembershipImage(planDetail.imageUrl);
    } else if (membershipDetail.outletId) {
      setDetail(membershipDetail);
      Asf.storage.sessionStore('membershipDetail', membershipDetail);
    } else {
      const data = Asf.storage.sessionRetrieve('membershipDetail');
      if (data) {
        setDetail(data);
      }
    }
    console.log('membershipDetail = ', membershipDetail);
    console.log('detail = ', detail);
  }, [membershipDetail, planDetail, initialValues.purchaseItems]);

  const getImage = () => {
    if (membershipImage) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '360px', height: '200px' }}
          borderRadius={1}
        >
          <Avatar
            variant="rounded"
            sx={{ width: '100%', height: '100%' }}
          >
            <img
              src={membershipImage}
              alt="Membership"
              style={{ width: '100%', height: '100%' }}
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

  const handleAddMembershipPlan = async (values: any, setStatus, setSubmitting, setErrors) => {
    console.log(values);
    try {
      let response;
      if (planDetail) {
        response = await Asf.user.updateMembershipPlan(values, params.outletId, values.id);
      } else if (membershipDetail) {
        response = await Asf.user.addMembershipPlan({ ...values, outletId: detail.outletId, businessId: detail.detail.businessId });
        setOpenDialog(true);
      } else {
        setIsLoading(false);
        return;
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
  };

  const handleAttachmentUpload = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      if (uploadImage) {
        const res = await Asf.user.getUploadUrl({ fileName: `MEM_${values.title.replaceAll(' ', '_').split('+').join('plus')}_${new Date().getTime()}.jpg` });
        // .then(async (res) => {
        //   console.log('res', res);
        //   await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        //   handleAddMembershipPlan({ ...values, imageUrl: res.targetUrl });
        // });
        await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        handleAddMembershipPlan({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
      } else {
        handleAddMembershipPlan(values, setStatus, setSubmitting, setErrors);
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
    setMembershipImage('');
  };

  const handleCancel = () => {
    setOpenDialog(false);
    navigate(`/app/outlets/${params.outletId}`);
  };

  const handleAddPurchase = (values) => {
    const ini = values;
    setPurchases([...values.purchaseItems, purchaseItemsJson]);
    // console.log(purchaseItemsJson);
    ini.purchaseItems.push(purchaseItemsJson);
    setInitialValues(ini);
  };

  const handleDeletePurchase = (j) => {
    purchases.splice(j, 1);
    initialValues.purchaseItems.splice(j, 1);
    setInitialValues(initialValues);
    setPurchases([...purchases]);
  };

  const handleAddGuest = (values) => {
    const ini = values;
    setGuest([...guest, guestJson]);
    // console.log(purchaseItemsJson);
    ini.pricePerGuest.push(guestJson);
    setInitialValues(ini);
  };

  const handleDeleteGuest = (j) => {
    guest.splice(j, 1);
    initialValues.pricePerGuest.splice(j, 1);
    setInitialValues(initialValues);
    setGuest([...guest]);
  };

  return (
    <>
      <Spinner show={isLoading} />
      <ConfirmDialogNew
        cancelText="No"
        okText="Yes"
        open={openDialog}
        title="Add Membership Plan"
        handleClose={handleCancel}
        handleOk={handleConfirm}
      >
        <Grid>Do you want to add another plan ?</Grid>
      </ConfirmDialogNew>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validateOnChange={false}
        validationSchema={
          Yup
            .object()
            .shape({
              title: Yup.string()
                .min(2, 'Must be 2 characters or more')
                .required('Title is required'),
              description: Yup.string()
                .min(2, 'Must be 2 characters or more')
                .required('Description is required')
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
            handleAttachmentUpload(values, setStatus, setSubmitting, setErrors);
            setStatus({ success: true });
            setSubmitting(false);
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
                    disabled={isSubmitting}
                    size="medium"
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
                      <label htmlFor="contained-button-file">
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
                          Upload Image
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
                    md={7}
                  >
                    <TextField
                      autoComplete="off"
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
                    item
                    md={12}
                  >
                    <Grid
                      item
                      md={3}
                    >
                      <Typography
                        color="textSecondary"
                        sx={{
                          my: 2
                        }}
                        variant="subtitle2"
                      >
                        Max Guest Allowed
                      </Typography>
                      <TextField
                        fullWidth
                        label="Guests"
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
                  <Grid
                    item
                    md={12}
                  >
                    <Typography
                      color="textSecondary"
                      // sx={{
                      //   my: 2
                      // }}
                      variant="subtitle2"
                    >
                      Items Included
                    </Typography>
                  </Grid>
                  {values.purchaseItems && values.purchaseItems.map((items, j) => (
                    <Grid
                      container
                      item
                      md={12}
                    >
                      <Grid
                        item
                        md={3}
                        sx={{ mr: 2 }}
                      >
                        <TextField
                          autoComplete="off"
                          fullWidth
                          label="Item"
                          name={`purchaseItems.${j}.name`}
                          onChange={handleChange}
                          value={items.name}
                          variant="outlined"
                        />
                      </Grid>
                      <Grid
                        item
                        md={3}
                        sx={{ mr: 2 }}
                      >
                        <TextField
                          fullWidth
                          label="Price"
                          name={`purchaseItems.${j}.price`}
                          onChange={handleChange}
                          value={items.price}
                          variant="outlined"
                          type="number"
                          InputProps={{
                            inputProps: {
                              min: 0, step: 'any'
                            }
                          }}
                        />
                      </Grid>
                      {j !== 0 ? (
                        <Grid
                          item
                          md={1}
                        >
                          <IconButton
                            // onClick={() => handleDeletePurchase(j)}
                            onClick={() => {
                              values.purchaseItems.splice(j, 1);
                              handleDeletePurchase(j);
                            }}
                            color="secondary"
                          >
                            <TrashIcon fontSize="medium" />
                          </IconButton>
                        </Grid>
                      ) : null}
                      <Grid
                        item
                        md
                      >
                        {j === purchases.length - 1 ? (
                          <Button
                            color="primary"
                            size="small"
                            startIcon={<PlusIcon />}
                            variant="contained"
                            type="button"
                            onClick={() => handleAddPurchase(values)}
                            sx={{
                              mt: 1
                            }}
                          >
                            Add More
                          </Button>
                        ) : null}
                      </Grid>
                    </Grid>
                  ))}
                </Grid>
                <Box
                  sx={{
                    border: 1,
                    borderRadius: 1,
                    borderColor: '#E0E0E0',
                    mt: 2,
                    p: 2
                  }}
                >
                  <Grid
                    container
                    spacing={1}
                  >
                    <Grid
                      item
                      md
                    >
                      <Typography
                        color="textPrimary"
                        variant="subtitle1"
                      >
                        Set Reservation Time And Prices
                      </Typography>
                    </Grid>
                    <Grid>
                      <Button
                        color="primary"
                        size="small"
                        startIcon={<PlusIcon />}
                        variant="contained"
                        type="button"
                        onClick={() => handleAddGuest(values)}
                        sx={{
                          // ml: 2,
                          my: 1
                        }}
                      >
                        Add Customer
                      </Button>
                    </Grid>
                  </Grid>
                  <Divider sx={{ my: 2 }} />
                  <Grid
                    item
                    md={10}
                  >
                    <Typography
                      color="textSecondary"
                      variant="subtitle2"
                      sx={{ mb: 2 }}
                    >
                      Price Per Person
                    </Typography>
                  </Grid>
                  {values.pricePerGuest && values.pricePerGuest.map((ppg, j) => (
                    <Grid
                      container
                      spacing={1}
                      item
                      md={12}
                      sx={{
                        mb: 2
                      }}
                    >
                      <Grid
                        item
                        md={10}
                      >
                        {/* <Typography
                          color="textSecondary"
                          variant="subtitle2"
                          sx={{ mb: 2 }}
                        >
                          Price Per Guest
                        </Typography> */}
                      </Grid>
                      <Box
                        sx={{ display: 'flex', alignItems: 'flex-end', ml: 6 }}
                      >
                        {/* <Button
                          color="primary"
                          size="small"
                          startIcon={<PlusIcon />}
                          variant="contained"
                          type="button"
                          onClick={() => handleAddGuest(values)}
                          sx={{
                            // ml: 2,
                            my: 1
                          }}
                        >
                          Add More
                        </Button> */}
                      </Box>
                      <Grid
                        item
                        md={2}
                      // sx={{ ml: 1 }}
                      >
                        <TextField
                          label="Customer"
                          name={`pricePerGuest.${j}.customer`}
                          fullWidth
                          value={ppg.customer}
                          onChange={handleChange}
                        />
                      </Grid>
                      <Grid
                        item
                        md={2}
                      >
                        <TextField
                          fullWidth
                          name={`pricePerGuest.${j}.priceAnnually`}
                          value={ppg.priceAnnually}
                          onChange={handleChange}
                          type="number"
                          variant="outlined"
                          label="Price Annually"
                          InputProps={{
                            inputProps: {
                              min: 0, step: 'any'
                            }
                          }}
                        />
                      </Grid>
                      <Grid
                        item
                        md={2}
                      >
                        <TextField
                          fullWidth
                          name={`pricePerGuest.${j}.priceMonthly`}
                          value={ppg.priceMonthly}
                          onChange={handleChange}
                          type="number"
                          variant="outlined"
                          label="Price Monthly"
                          InputProps={{
                            inputProps: {
                              min: 0, step: 'any'
                            }
                          }}
                        />
                      </Grid>
                      <Grid
                        item
                        md={5}
                      >
                        <Autocomplete
                          multiple
                          id="priceperguest"
                          options={values.purchaseItems}
                          getOptionLabel={(option) => option.name}
                          getOptionSelected={(option, value) => option.name === value.name}
                          disableCloseOnSelect
                          value={ppg.items}
                          // onChange={(e, val, Itemdetail, reason) => handleItemChange(`pricePerGuest.${j}.items`, val, Itemdetail, reason)}
                          onChange={(e, val, Itemdetail, reason) => {
                            setFieldValue(`pricePerGuest.${j}.items`, val);
                            handleItemChange(`pricePerGuest.${j}.items`, val, Itemdetail, reason);
                          }}
                          renderOption={(prop, option, { selected }) => (
                            <li {...prop}>
                              <Checkbox
                                style={{ marginRight: 8 }}
                                checked={selected}
                                color="primary"
                                key={option.name}
                              />
                              {option.name}
                            </li>
                          )}
                          renderInput={(param) => (
                            <TextField
                              {...param}
                              variant="outlined"
                              label="Items Included"
                              name={`pricePerGuest.${j}.items`}
                            />
                          )}
                        />
                      </Grid>
                      {j !== 0 ? (
                        <Grid
                          item
                          md={1}
                        >
                          <IconButton
                            // onClick={() => handleDeleteGuest(j)}
                            onClick={() => {
                              values.pricePerGuest.splice(j, 1);
                              handleDeleteGuest(j);
                            }}
                            color="secondary"
                          >
                            <TrashIcon fontSize="medium" />
                          </IconButton>
                        </Grid>
                      ) : null}
                    </Grid>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </form>
        )}
      </Formik>
    </>
  );
};
export default AddMembershipForm;
