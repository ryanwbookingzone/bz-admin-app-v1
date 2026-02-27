import React, { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import { useDispatch, useSelector } from 'src/store';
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
  FormHelperText,
  Grid,
  TextField,
  Typography,
  Divider
} from '@material-ui/core';
import { LoadingButton } from '@material-ui/lab';
import useAuth from 'src/hooks/useAuth';
import { addonItemJson } from 'src/utils/ServicesJson';
import { Asf } from 'src/services';
import { setAccountDetails } from 'src/slices/accounting';
import Accounting from 'src/components/dashboard/servicePlan/accounting/Accounting';
import { Spinner } from 'src/components/common';
import { Utils } from 'src/services/Utils';

const iniValues = {
  itemName: "",
  basePrice: "",
  taxFlat: "",
  taxPer: "",
  currencySymbol: "$",
  timeFrame: "ALL",
  stock: "",
  available: 0,
  tags: "",
  imageUrl: "",
  description: "",
  enable: true,
  enableForAllPlan: false,
  itemDealTags: []
};

// const timeFrameOptions = [
//   { value: 'ALL', key: 'All Day' },
//   { value: 'PER', key: 'Per Event/Hour' }
// ];
interface AddonFormProps {
  details: any;
  outletId: string;
  onClose: any;
  getAddonList: any;
  tags: any;
}

const AddonForm: FC<AddonFormProps> = (props: AddonFormProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const formRef = useRef(null);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { details, outletId, onClose, getAddonList, tags } = props;
  const { accountDetails } = useSelector((state) => state.acc);
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const [tagList, setTagList] = useState<any>();
  const [multiTagList, setMultiTagList] = useState([]);
  const [addonImg, setAddonImg] = useState<string>('');
  const [invalidImg, setInvalidImg] = useState<boolean>(false);
  const [uploadImage, setUploadImage] = useState<any>();
  const [selectedTag, setSelectedTag] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [prevAddedTags, setPrevAddedTags] = useState<any[]>([]);

  useEffect(() => {
    if (details && details.itemId) {
      const tempData = JSON.parse(JSON.stringify(details));
      setSelectedTag(details.tags.length ? details.tags[0] : []);
      setAddonImg(details.imageUrl);
      tempData.tags = details.tags.length ? details.tags[0].tagId : "";
      tempData.itemDealTags = details.itemDealTags ? details.itemDealTags : [];
      setPrevAddedTags([...new Set([...tempData.itemDealTags, {title: details.tags[0].tagName, value: details.tags[0].tagId}])]);
      setInitialValues(tempData);
      // getAccountingDetail();
    } else {
      setInitialValues(iniValues);
      dispatch(setAccountDetails({}));
    }
    handleTagList(tags);
  }, []);

  useEffect(() => {
    //update values
  }, [initialValues]);

  const handleTagList = (tags) => {
    let tempList = [], tempMultiTag = [];
    if (tags && tags.length) {
      tags.forEach((tag) => {
        tempList.push({ tagId: tag.tagId, tagName: tag.tagName });
        tempMultiTag.push({
          title: tag.tagName,
          value: tag.tagId,
        })
      })
    };
    setTagList(tempList);
    setMultiTagList(tempMultiTag);
  };

  const handleTagChange = (e, name, handleChange, values, val?: any) => {
    console.log(e);
    let removedItems = values.itemDealTagsRemovedIds ? values.itemDealTagsRemovedIds : [];
    if (name === 'tags') {
      const index = tagList.findIndex((t) => t.tagId === e.target.value);
      if (index !== -1) {
        setSelectedTag(tagList[index]);
        const difference = tagList.find((t) => t.tagId === values.tags);
        if (difference && prevAddedTags.findIndex(item => item.value === difference.tagId) !== -1 && values.itemDealTags.findIndex(item => item.value === difference.tagId) === -1) {
          removedItems.push({title: difference.tagName, value: difference.tagId});
        } else if (removedItems.findIndex(item => item.value === tagList[index].tagId) !== -1) {
          const index1 = removedItems.findIndex(item => item.value === tagList[index].tagId);
          removedItems.splice(index1, 1);
        }
      } else {
        setSelectedTag([]);
      }
      handleChange(e);
      
    } else if (name === 'itemDealTags') {
      const difference = values.itemDealTags.filter(item => !val.includes(item));
      const values1 = new Set(prevAddedTags.map(item => item.value));
      const values2 = new Set(removedItems.map(item => item.value));
      if (difference.length && difference.some(item => values1.has(item.value))) {
        const matchingItems = difference.filter(item => prevAddedTags.includes(item));
        if (matchingItems.findIndex(item => item.value === values.tags) === -1) {
          removedItems.push(...matchingItems);
        }
      } else if (val.some(item => values2.has(item.value))) {
        const toRemove = new Set(val.map(item => item.value));
        removedItems = removedItems.filter(item => !toRemove.has(item.value));
      }
      handleChange({
        target: {
          name: `itemDealTags`,
          value: val
        }
      });
    }
    handleChange({
        target: {
          name: `itemDealTagsRemovedIds`,
          value: removedItems
        }
      });
  };

  const handlePriceChange = (e, handleChange) => {
    const numStr = String(e.target.value);
    // String Contains Decimal
    let len = 0;
    if (numStr.includes('.')) {
      len = numStr.split('.')[1].length;
    };
    if (len <= 2) {
      handleChange(e);
    } else {
      e.target.value = (Math.floor(parseFloat(e.target.value) * 100) / 100).toFixed(2);
      handleChange(e);
    }
  }

  const getImage = () => {
    if (addonImg) {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '200px', height: '200px' }}
          borderRadius={1}
        >
          <Avatar
            variant="rounded"
            sx={{ width: '100%', height: '200px' }}
          >
            <img
              src={addonImg}
              alt="Addon Item"
              style={{ width: '100%', height: '200px' }}
            />
          </Avatar>
        </Box>
      );
    }

    return (
      <Box
        sx={{
          width: 200,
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
          Upload Image with min dimension of 1024*1024
        </Typography>
      </Box>
    );
  };

  const handleImgSelect = async (e: any) => {
    if (e.target.files[0].name.match(/\.(jpg|jpeg|png|PNG|JPG|JPEG)$/)) {
      setInvalidImg(false);
      const objectUrl = URL.createObjectURL(e.target.files[0]);
      setAddonImg(objectUrl);
      setUploadImage(e.target.files[0]);
    } else {
      setInvalidImg(true);
    }
  };

  const handleItemRequest = (val) => {
    let tempTag = [];
    const values = JSON.parse(JSON.stringify(val));
    tempTag.push(selectedTag);
    values.tags = tempTag;
    values.available = values.available ? values.available : values.stock;
    if (values.itemDealTags && !values.itemDealTags.length) {
      delete values.itemDealTags;
    }
    if (values.itemDealTagsRemovedIds && !values.itemDealTagsRemovedIds.length) {
      delete values.itemDealTagsRemovedIds;
    }

    return values;
  };

  const handleAddonItems = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      let response;
      console.log('values', values);
      const req = handleItemRequest(values);
      if (!values.outletId && !outletId) {
        throw new Error('OutletId is missing!')
      }
      if (values.itemId) {
        response = await Asf.user.updateAddonItem(req, values.outletId ? values.outletId : outletId, values.itemId);
      } else {
        response = await Asf.user.createAddonItem({ ...req, outletId });
        if (response && response.status && (response.status === 200 || response.status === 201)) {
          // Accounting create API on addon create
          if (accountDetails && Object.keys(accountDetails).length) {
            const accountingValues = Utils.copy(accountDetails);
            accountingValues.addOnId = response.id;
            if (accountingValues.planId) {
              delete accountingValues.planId
            }
            const accounting = await Asf.user.createAddonAccounting(accountingValues);
            if (accounting && accounting.status && accounting.status === 200 || accounting.status === 201) {
              dispatch(setAccountDetails(accounting.data));
            }
          }
          // Accounting create API on addon create
        }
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
      getAddonList();
      onClose();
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
        const res = await Asf.user.getUploadUrl({ fileName: `ITM_ADDON_${values.itemName.replace('.com', '').replace('#', '')}_${new Date().getTime()}.jpg` });
        await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
        handleAddonItems({ ...values, imageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
      } else {
        handleAddonItems(values, setStatus, setSubmitting, setErrors);
      }
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
    }
  };

  const getAccountingDetail = async () => {
    setIsLoading(true);
    try {
      const accounting = await Asf.user.getAddonAccountingDetail({ outletId: outletId, addOnId: details.itemId });
      if (accounting && accounting.status && accounting.status === 200) {
        dispatch(setAccountDetails(accounting.data));
      } else {
        console.log("error in fetching accounting details", accounting);
        dispatch(setAccountDetails({}));
      }
    } catch (error) {
      console.log("error in fetching accounting details", error);
      dispatch(setAccountDetails({}));
    }
    setIsLoading(false);
  };

  return (
    <>
      <Spinner show={isLoading} />
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validationSchema={
          Yup.object().shape({
            itemName: Yup.string()
              .trim('Name cannot include leading and trailing spaces')
              .strict(true)
              .min(2, 'Must be 2 characters or more')
              .required('Name is required'),
            tags: Yup.string()
              .required('Tag is required'),
            timeFrame: Yup.string()
              .required('Time Frame is required'),
            stock: Yup.number()
              .min(0, 'Quantity cannnot be less than 0')
              .required('Quantity is required'),
            // available: Yup.number()
            //   .min(0, 'Quantity cannnot be less than 0')
            //   .required('Quantity is required'),
            basePrice: Yup.number()
              .min(0, 'Price cannot be negative')
              .required('Price is required'),
            // .test('basePrice', 'Price must contain upto 2 decimal', function (value) {
            //   if ((value + '').match(/^(\d{0,9}(\.\d\d?)?)$/g)) {
            //     return true;
            //   }
            //   return false;
            // }),
            taxFlat: Yup.number()
              .min(0, 'Tax Amount cannot be negative'),
            taxPer: Yup.number()
              .min(0, 'Tax Percent cannot be negative')
              .max(100, 'Tax Percent must be valid'),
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
          <Box width="920px" sx={{ p: 3 }} >
            <form
              onSubmit={handleSubmit}
              {...props}
            >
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
                md={12}
              >
                <Grid
                  item
                  md={4}
                >
                  {getImage()}
                  <Box
                    sx={{
                      my: 1,
                      width: 200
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
                        size="large"
                        fullWidth
                        sx={{
                          textAlign: 'center'
                        }}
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
                  container
                  spacing={2}
                  md={8}
                  sx={{ mt: '3px' }}
                >
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Item"
                      name="itemName"
                      onBlur={handleBlur}
                      error={Boolean(touched.itemName && errors.itemName)}
                      helperText={(touched.itemName && errors.itemName)}
                      onChange={handleChange}
                      value={values.itemName}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Tag"
                      name="tags"
                      onBlur={handleBlur}
                      error={Boolean(touched.tags && errors.tags)}
                      helperText={(touched.tags && errors.tags)}
                      // onChange={handleChange}
                      onChange={(e) => handleTagChange(e, 'tags', handleChange, values)}
                      value={values.tags}
                      variant="outlined"
                      select
                      SelectProps={{ native: true }}
                    >
                      <option
                        key={0}
                        value={0}
                      >
                        Select
                      </option>
                      {tagList && tagList.map((opt) => (
                        <option
                          key={opt.tagName}
                          value={opt.tagId}
                        >
                          {opt.tagName}
                        </option>
                      ))}
                    </TextField>
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Description"
                      name="description"
                      onChange={handleChange}
                      value={values.description}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="TimeFrame"
                      name="timeFrame"
                      onChange={handleChange}
                      value={values.timeFrame}
                      variant="outlined"
                      disabled
                    />
                  </Grid>
                  {/* <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Time Frame"
                      name="timeFrame"
                      onBlur={handleBlur}
                      error={Boolean(touched.timeFrame && errors.timeFrame)}
                      helperText={(touched.timeFrame && errors.timeFrame)}
                      onChange={handleChange}
                      value={values.timeFrame}
                      variant="outlined"
                      select
                      SelectProps={{ native: true }}
                    >
                      <option
                        key={0}
                        value={0}
                      >
                        Select
                      </option>
                      {timeFrameOptions.map((opt) => (
                        <option
                          key={opt.key}
                          value={opt.value}
                        >
                          {opt.key}
                        </option>
                      ))}
                    </TextField>
                  </Grid> */}
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Quantity in Stock"
                      name="stock"
                      onBlur={handleBlur}
                      error={Boolean(touched.stock && errors.stock)}
                      helperText={(touched.stock && errors.stock)}
                      onChange={handleChange}
                      value={values.stock}
                      variant="outlined"
                      type="number"
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Quantity Available"
                      name="available"
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      // error={Boolean(touched.stock && errors.stock)}
                      // helperText={(touched.stock && errors.stock)}
                      value={values.itemId ? values.available : values.stock}
                      variant="outlined"
                      disabled={values.itemId ? false : true}
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Price"
                      name="basePrice"
                      onBlur={handleBlur}
                      error={Boolean(touched.basePrice && errors.basePrice)}
                      helperText={(touched.basePrice && errors.basePrice)}
                      onChange={(e) => handlePriceChange(e, handleChange)}
                      value={values.basePrice}
                      variant="outlined"
                      type="number"
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Tax $"
                      name="taxFlat"
                      onBlur={handleBlur}
                      error={Boolean(touched.taxFlat && errors.taxFlat)}
                      helperText={(touched.taxFlat && errors.taxFlat)}
                      onChange={(e) => handlePriceChange(e, handleChange)}
                      value={values.taxFlat}
                      variant="outlined"
                      type="number"
                    />
                  </Grid>
                  <Grid
                    item
                    md={4}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Tax %"
                      name="taxPer"
                      onBlur={handleBlur}
                      error={Boolean(touched.taxPer && errors.taxPer)}
                      helperText={(touched.taxPer && errors.taxPer)}
                      onChange={(e) => handlePriceChange(e, handleChange)}
                      value={values.taxPer}
                      variant="outlined"
                      type="number"
                    />
                  </Grid>
                  <Grid
                    item
                    md={12}
                    sx={{mb : 2}}
                  >
                    <Autocomplete
                      id="itemDealTags"
                      multiple
                      options={multiTagList}
                      getOptionLabel={(option) => option.title}
                      disableCloseOnSelect
                      filterSelectedOptions
                      value={values.itemDealTags}
                      onChange={(e, val) =>
                        handleTagChange(e, `itemDealTags`, handleChange, values, val)
                      }
                      // onChange={(e, val) => 
                      //   setFieldValue(`itemDealTags`, val)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          variant="outlined"
                          onBlur={handleBlur}
                          label="Select Tags"
                          name={`itemDealTags`}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Divider />
              {/**  --- Accounting Component --- */}
              {values.itemName && <Accounting type="ADDON" planDetails={{ planName: undefined, planId: undefined, outletId: outletId ? outletId : values.outletId, businessId: user.id, addonId: values.itemId ? values.itemId : "", addonName: values.itemName }} addonData={values} />}
              {/**  --- Accounting Component --- */}
              <Box
                sx={{
                  float: 'right',
                  m: 2
                }}
              >
                <LoadingButton
                  color="primary"
                  size="large"
                  type="submit"
                  variant="contained"
                  sx={{ width: '125px' }}
                  pending={isLoading}
                >
                  {details && details.itemId ? 'Update' : 'Save'}
                </LoadingButton>
              </Box>
            </form>
          </Box>
        )}
      </Formik >
    </>
  );
};

export default AddonForm;