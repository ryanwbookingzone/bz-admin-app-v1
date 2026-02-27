import React, { useEffect, useState, useRef } from 'react';
import { Box, Button, Divider, Grid, IconButton, TextField, Tooltip, Typography, FormHelperText, Skeleton } from '@material-ui/core';
import { useDispatch, useSelector } from 'src/store';
import { useTranslation } from 'react-i18next';
import { useSnackbar } from 'notistack';
import * as Yup from 'yup';
import { Formik, FormikProps } from 'formik';
import useSettings from "src/hooks/useSettings";
import TrashIcon from '@material-ui/icons/Delete';
import PlusIcon from '@material-ui/icons/Add';
import { withStyles } from '@material-ui/core/styles';
import { Utils } from 'src/services/Utils';
import { Accounting, AccountingItems, AddonDetail, ITEMS, PlanDetail, accountingItemJson, accountingJson } from 'src/types/accounting';
import { Asf } from 'src/services';
import { LoadingButton } from '@material-ui/lab';
import { Spinner } from 'src/components/common';
import { setAccountDetails, setPlanUpdate } from 'src/slices/accounting';
import AccountingActions from './AccountingActions';
import useAuth from 'src/hooks/useAuth';
import { getActiveCategories, updateCategory } from '../BuyNowUtils';

const CustomTooltip = withStyles((theme) => ({
  tooltip: {
    fontSize: theme.typography.pxToRem(15),
  },
}))(Tooltip);

interface AccountingFormProps {
  accountDetails?: Accounting;
  details: PlanDetail | AddonDetail;
  schedule?: any;
  schedules?: any;
  addonData?: any;
  handleForm?: any;
  type: "ADDON" | "BUYNOW";
  getSchedule?: any;
}

const AccountingForm = (props: AccountingFormProps) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const formRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();
  const { scheduleIds, isPlanUpdate, accountingCategories } = useSelector((state) => state.acc);
  const { accountDetails, details, schedule, schedules, handleForm, type, addonData, getSchedule } = props;
  const { planName, planId, outletId, businessId, addonId, addonName } = details;
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [initialValues, setInitialValues] = useState<any>({});
  const [showUpdateMsg, setShowUpdateMsg] = useState<boolean>(false);
  const [categoryOptions, setCategoryOptions] = useState<any>([]);
  const [isDataLoading, setIsDataLoading] = useState<boolean>(false);
  const [isCategoryRestriction, setCategoryRestriction] = useState<boolean>(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    // Get values from localStorage
    setIsDataLoading(true);
    const business = localStorage.getItem('businessInfo');
    const businessInfo = business ? JSON.parse(business) : null;
    const storedRestriction = businessInfo ? businessInfo.enableAccountingRestriction : null;
    setCategoryRestriction(storedRestriction);

    if (!businessInfo || (businessInfo && businessInfo.businessId !== user.id)) {
      // If restriction not in localStorage, fetch business details
      await getBusinessDetail();
    } else {
      // If restrictions enabled, fetch categories and accounting details
      let categories = [];
      if (storedRestriction) {
        categories = await getAccountingCategories();
      }
      await getAccountingDetail(storedRestriction, categories);
    }
    setIsDataLoading(false);
  };

  const getIndex = (path: string) => {
    const parts = path.split("]");
    const part2 = parts[0].split("[");
    const index = parseInt(part2[1]);
    return index;
  };

  const handleCategoryChange = (event, iniIndex, values) => {
    const ini = Utils.copy(values);
    const index = categoryOptions && categoryOptions.length && categoryOptions.findIndex(i => i.serviceCatName === event.target.value);
    if (index !== -1) {
      ini.items[iniIndex].categoryId = categoryOptions[index].serviceCatId;
      ini.items[iniIndex].category = categoryOptions[index].serviceCatName;
      setInitialValues(ini);
    } else if (event.target.value === '0') {
      ini.items[iniIndex].categoryId = '';
      ini.items[iniIndex].category = '';
      setInitialValues(ini);
    }
  };

  const handleTotal = (values: any, handleChange: any, index: any, event: any) => {
    const ini = Utils.copy(values);
    const item = ini.items[index];
    const value = parseFloat(event.currentTarget.value);

    // Recalculate percentage based on new total
    if (ini && ini.items && ini.items.length) {
      ini.items.forEach((itm) => {
        // set total amount & percentage for rows of same item
        if (itm.itemType === item.itemType && itm.item === item.item) {
          itm.total = value;
          // set percentage for each row of same item
          if (value && itm.amount) {
            itm.perc = parseFloat(((parseFloat(itm.amount) / value) * 100).toFixed(2));
          } else {
            itm.perc = 0;
          }
        }

      })
    }

    handleChange(event);
    setInitialValues(ini);
  };

  const handleAmounts = (event, values, handleChange, index, type) => {
    const ini = Utils.copy(values);
    const item = ini.items[index];
    if (ini.items[index].total) {
      if (type === 'amount') {
        ini.items[index].amount = event.currentTarget.value;
        ini.items[index].perc = parseFloat(((item.amount / item.total) * 100).toFixed(2));
      } else if (type === 'perc') {
        ini.items[index].perc = event.currentTarget.value;
        ini.items[index].amount = parseFloat(((item.perc / 100) * item.total).toFixed(2));
      }
    }

    const e = {
      currentTarget: {
        name: event.currentTarget.name,
        value: parseFloat(event.currentTarget.value)
      }
    }
    handleChange(e);
    setInitialValues(ini);
  };

  const handleAdd = (values: any, item: AccountingItems) => {
    const ini = Utils.copy(values);
    let insertIndex = ini.items.length;
    for (let i = 0; i < ini.items.length; i++) {
      if (ini.items[i].item === item.item && ini.items[i].itemType === item.itemType) {
        insertIndex = i + 1;
      }
    }
    ini.items.splice(insertIndex, 0, { ...accountingItemJson, planName: item.planName, item: item.item, itemType: item.itemType, total: item.total, type: 2, id: item.id });
    setInitialValues(ini);
  };

  const handleDelete = (values: any, index: number) => {
    const ini = Utils.copy(values);
    ini.items.splice(index, 1);
    setInitialValues(ini);
  };

  const calculateTotal = (values: any, item: any, type: string) => {
    const itemType = item.itemType;
    let sum = 0;
    if (values.items && values.items.length) {
      values.items.forEach((itm: any) => {
        if (itm.itemType === itemType && itm.item === item.item && itm.amount && itm.perc) {
          if (type === 'amount') {
            sum += parseFloat(itm.amount);
          } else if (type === 'percent') {
            if (parseFloat(itm.total)) {
              sum += parseFloat(itm.perc);
            } else {
              sum = 0;
            }
          }
        }
      });
    }
    if (type === 'percent') {
      console.log(Math.round(sum))
      return Math.round(sum);
    }
    return sum.toFixed(2);
  };

  const handleReset = (values: any) => {
    const ini = Utils.copy(values);
    ini.items.map((item) => {
      item.amount = 0;
      item.perc = 0;
      item.category = "";
      item.genLedgAcc = "";
      item.desc = "";
      item.total = 0;
    });

    setInitialValues(ini);
  };

  const getCategoryValidation = (values, currentItem, currentIndex, value) => {
    let error = true;

    values.forEach((item, index) => {
      if (value && item.category) {
        if (index !== currentIndex && item.item === currentItem.item && item.itemType === currentItem.itemType && (item.category).toLowerCase() === (value).toLowerCase()) {
          error = false;
          return;
        }
      }
    });

    return error;
  };

  const handleSubmitValidation = () => {
    let error = false;
    if (initialValues && initialValues.items && initialValues.items.length) {
      initialValues.items.forEach((item, i) => {
        const totalPerc = calculateTotal(initialValues, item, 'percent')
        if (totalPerc !== 100) {
          error = true;
          return;
        }
      })
    } else {
      return true;
    }

    return error;
  };

  const handleAccounting = async (values: any, setStatus, setSubmitting, setErrors) => {
    try {
      let response;
      if (type === "BUYNOW") {
        if (values && values.accountingId) {
          response = await Asf.user.updateServiceAccounting(values, values.accountingId);
        } else {
          response = await Asf.user.createServiceAccounting(values);
        }
      } else if (type === "ADDON") {
        if (values && values.accountingId) {
          response = await Asf.user.updateAddonAccounting(values, values.accountingId);
        } else {
          response = await Asf.user.createAddonAccounting(values);
        }
      }

      if (response && response.status && (response.status === 200 || response.status === 201)) {
        dispatch(setAccountDetails(response.data));
        setIsLoading(false);
        handleForm(false);
        let planUpdateJson = Utils.copy(isPlanUpdate);
        if (showUpdateMsg && planId) {
          planUpdateJson.planId = planId;
          planUpdateJson.isUpdate = true;
        }
        if (scheduleIds && scheduleIds.length) {
          planUpdateJson.planId = planId;
          planUpdateJson.isScheduleUpdate = true;
        }
        if (planUpdateJson.isUpdate || planUpdateJson.isScheduleUpdate) {
          dispatch(setPlanUpdate(planUpdateJson));
        }

        enqueueSnackbar(response?.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'success',
        });
        setStatus({ success: true });
        setSubmitting(false);
      }
    } catch (error) {
      console.log('error in accounting create/update');
      setIsLoading(false);
      const errorMessage = error?.message || 'An unexpected error occurred!';
      enqueueSnackbar(errorMessage, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
      setErrors({ submit: error.message });
      setSubmitting(false);
      setIsLoading(false);
    }
  };

  const getAccountingDetail = async (restriction?: boolean, categories?: any[]) => {
    setIsLoading(true);
    try {
      let accounting;
      if ((type === 'BUYNOW' && !planId) || (type === 'ADDON' && !addonId)) {
        setInitialValues({ ...accountingJson, items: [accountingItemJson] });
        setIsLoading(false);
        return;
      }

      if (type === "BUYNOW" && planId) {
        accounting = await Asf.user.getServiceAccountingDetail({ planId: planId, outletId: outletId });
      } else if (type === "ADDON" && addonId) {
        accounting = await Asf.user.getAddonAccountingDetail({ outletId: outletId, addOnId: addonId });
      }
      if (accounting && accounting.status && accounting.status === 200) {
        const res = restriction ? restriction : isCategoryRestriction;
        if (res && categories && categories.length === 0) {
          const accountingData = updateCategory(accounting.data);
          dispatch(setAccountDetails(accountingData));
        } else {
          dispatch(setAccountDetails(accounting.data));
        }
      } else if (accounting && accounting.status && accounting.status === 404) {
        console.log("error in fetching accounting details", accounting);
      } else {
        console.log("error in fetching accounting details", accounting);
        const errorMessage = 'An error occurred in fetching accounting details!';
        enqueueSnackbar(errorMessage, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'error',
        });
        dispatch(setAccountDetails({}));
      }
    } catch (error) {
      console.log("error in fetching accounting details", error);
      if (error && (error.status && error.status === 404) || (error.status === undefined)) {
        console.log("not found error", error);
      } else {
        const errorMessage = error?.message || 'An unexpected error occurred!';
        enqueueSnackbar(errorMessage, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'error',
        });
      }
      dispatch(setAccountDetails({}));
    }
    setIsLoading(false);
  }

  const getBusinessDetail = async () => {
    setIsDataLoading(true);
    try {
      const userType = user.role === 'ADM' ? 'USR' : user.role;
      // const response = await Asf.user.getUserDetail(businessId, userType);
      const response = await Asf.user.getBusinessDetail(businessId);
      if (response && response.status && response.status === 200) {
        // const restriction = response.userInfo.enableAccountingRestriction !== undefined ? response.userInfo.enableAccountingRestriction : false;
        const restriction = response.businessInfo.enableAccountingRestriction !== undefined ? response.businessInfo.enableAccountingRestriction : false;
        // Store in localStorage
        localStorage.setItem('businessInfo', JSON.stringify({ businessId: businessId, enableAccountingRestriction: restriction }));
        setCategoryRestriction(restriction);

        let categories = [];
        if (restriction && !accountingCategories.length) {
          categories = await getAccountingCategories();
        }
        await getAccountingDetail(restriction, categories);
      }
    } catch (error) {
      console.log("error in fetching business details", error);
    }
    setIsDataLoading(false);
  };

  const getAccountingCategories = async (): Promise<any[]> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getAccountingCategoryList(businessId, true);
      if (response && response.status && response.status === 200) {
        if (Array.isArray(response.data)) {
          setCategoryOptions(response.data);
          return response.data;
        } else {
          setCategoryOptions([]);
          return [];
        }
      }
      return [];
    } catch (error) {
      console.log('Error in fetching accounting categories', error);
      enqueueSnackbar('Error in fetching accounting categories', {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Spinner show={isLoading} />
      {isDataLoading ? (
        <Box width="100%" sx={{ p: 2 }}>
          <Grid container spacing={2}>
            {/* Skeleton for form fields - repeat for typical number of items */}
            {[1, 2, 3].map((i) => (
              <Grid container spacing={2} md={12} sx={{ mb: 2 }} key={i}>
                <Grid item md={2}>
                  <Skeleton variant="rectangular" height={56} />
                </Grid>
                <Grid item md={1}>
                  <Skeleton variant="rectangular" height={56} />
                </Grid>
                <Grid item md={1}>
                  <Skeleton variant="rectangular" height={56} />
                </Grid>
                <Grid item md={2}>
                  <Skeleton variant="rectangular" height={56} />
                </Grid>
                <Grid item md={3}>
                  <Skeleton variant="rectangular" height={56} />
                </Grid>
                <Grid item md={1}>
                  <Skeleton variant="rectangular" height={56} />
                </Grid>
                <Grid item md={1}>
                  <Skeleton variant="rectangular" height={56} />
                </Grid>
              </Grid>
            ))}

            {/* Skeleton for action buttons */}
            <Grid item md={12} sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
              <Skeleton variant="rectangular" width={100} height={36} sx={{ mr: 2 }} />
              <Skeleton variant="rectangular" width={100} height={36} />
            </Grid>
          </Grid>
        </Box>
      ) : (
        <Formik
          enableReinitialize
          initialValues={initialValues}
          innerRef={formRef}
          validationSchema={Yup.object().shape({
            items: Yup.array().of(
              Yup.object().shape({
                total: Yup.number()
                  .min(1, 'Must be greater than 0')
                  .required('Total is required')
                  .typeError('Must be number'),
                category: Yup.string()
                  .trim('Cannot include leading and trailing spaces')
                  // .min(2, 'Must be 2 characters or more')
                  .test('unique-category', 'Category must be unique', function (value) {
                    const items = formRef.current.values.items;
                    const index = getIndex(this.path);
                    const currentItem = items[index];
                    return getCategoryValidation(items, currentItem, index, value);
                  })
                  .test('category-required', 'Required', function (value) {
                    const { genLedgAcc, category, desc } = this.parent;
                    return genLedgAcc || category || desc;
                  })
                  .test('category-options-required', 'Category must be selected from the list', function (value) {
                    if (isCategoryRestriction) {
                      const { genLedgAcc, desc } = this.parent;
                      if (value && value !== '0') {
                        const isValidCategory = categoryOptions && categoryOptions.length && categoryOptions.some(cat => cat.serviceCatName === value);
                        if (!isValidCategory) {
                          throw this.createError({
                            message: `Invalid category. Please select from the available options.`
                          });
                        }
                        return true;
                      } else if (value === undefined && (genLedgAcc || desc)) {
                        return true;
                      } else if (!value || value === '0') {
                        throw this.createError({
                          message: 'Required'
                        });
                      }
                    }
                    return true;
                  }),
                genLedgAcc: Yup.string()
                  .trim('Cannot include leading and trailing spaces')
                  .min(2, 'Must be 2 characters or more')
                  .test('genLedgAcc', 'Required', function (value) {
                    const { genLedgAcc, category, desc } = this.parent;
                    return genLedgAcc || category || desc;
                  }),
                desc: Yup.string()
                  .trim('Cannot include leading and trailing spaces')
                  .min(2, 'Must be 2 characters or more')
                  .test('desc', 'Required', function (value) {
                    const { genLedgAcc, category, desc } = this.parent;
                    return genLedgAcc || category || desc;
                  }),
                amount: Yup.number()
                  .typeError('Must be number')
                  .test('amount', 'Required', function (value) {
                    const { total } = this.parent;
                    return value <= total;
                  }),
                perc: Yup.number()
                  .max(100, 'Must be less than 100%')
                  .min(0, "Percent must be positive")
                  .typeError('Must be number')
              })
            )
          })}

          onSubmit={async (values, { setErrors, setStatus, setSubmitting }) => {
            setSubmitting(true);
            try {
              setIsLoading(true);
              if (values) {
                console.log('values', values);
                if (planId || addonId) {
                  handleAccounting(values, setStatus, setSubmitting, setErrors);
                } else {
                  dispatch(setAccountDetails(values));
                  handleForm(false);
                }
              }
              setIsLoading(false);
            } catch (error) {
              const errorMessage = error?.message || "An unexpected error occurred!";
              enqueueSnackbar(errorMessage, {
                anchorOrigin: {
                  horizontal: "right",
                  vertical: "top",
                },
                variant: "error",
              });
              setStatus({ success: false });
              setErrors({ submit: error.message });
              setSubmitting(false);
            }
          }}
        >
          {({
            errors,
            handleBlur,
            handleChange,
            handleSubmit,
            touched,
            values,
            isSubmitting
          }): JSX.Element => (
            <Box width="100%" sx={{ p: 2 }}>
              <form
                onSubmit={handleSubmit}
                {...props}
              >
                {errors.submit && (
                  <Box sx={{ mt: 3 }}>
                    <FormHelperText error>{errors.submit}</FormHelperText>
                  </Box>
                )}
                {/** ---- Form Content starts Here ---- */}
                <Box
                  sx={{
                    float: 'right'
                  }}
                >
                </Box>
                <AccountingActions accountDetails={accountDetails} details={details} schedules={schedules} addonData={addonData} type={type} handleShowUpdate={(update) => setShowUpdateMsg(update)} updateInitialValues={(val) => setInitialValues(val)} getSchedule={getSchedule} />
                {values && values.items && values.items.length && values.items.map((item: any, i) => (
                  <Grid
                    container
                    spacing={2}
                    md={12}
                    sx={{ mb: 2 }}
                  >
                    {item.type === 1 ? (
                      <>
                        <Grid
                          item
                          md={2}
                        >
                          <TextField
                            autoComplete="off"
                            fullWidth
                            label="Item Name"
                            name={`items.${i}.item`}
                            onChange={handleChange}
                            value={item.item}
                            variant="outlined"
                            onBlur={handleBlur}
                            disabled
                            error={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? Boolean(touched.splitPayments[i].customerDetails.email && errors.splitPayments[i].customerDetails.email) : null}
                            helperText={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? (touched.splitPayments[i].customerDetails.email && errors.splitPayments[i].customerDetails.email) : null}
                          />
                        </Grid>
                        <Grid
                          item
                          md={1}
                        >
                          <TextField
                            autoComplete="off"
                            fullWidth
                            label="Total Amount"
                            name={`items.${i}.total`}
                            onBlur={handleBlur}
                            onChange={(event) => handleTotal(values, handleChange, i, event)}
                            value={item.total ? item.total : ''}
                            variant="outlined"
                            type="number"
                            InputLabelProps={{ shrink: true }}
                            disabled={item.type !== 1}
                            error={Boolean(touched.items && touched.items[i] && touched.items[i].total && errors.items && errors.items[i] && errors.items[i].total)}
                            helperText={(touched.items && touched.items[i] && errors.items && errors.items[i] ? touched.items[i].total && errors.items[i].total : null)}
                          />
                        </Grid>
                      </>
                    ) :
                      <Grid item md={3}>
                      </Grid>
                    }
                    <Grid
                      item
                      md={1}
                    >
                      {isCategoryRestriction ?
                        <TextField
                          fullWidth
                          label="Category"
                          name={`items.${i}.category`}
                          onChange={(event) => handleCategoryChange(event, i, values)}
                          select
                          SelectProps={{ native: true }}
                          value={item.category}
                          variant="outlined"
                          onBlur={handleBlur}
                          error={Boolean(touched.items && touched.items[i] && touched.items[i].category && errors.items && errors.items[i] && errors.items[i].category)}
                          helperText={(touched.items && touched.items[i] && errors.items && errors.items[i] ? touched.items[i].category && errors.items[i].category : null)}
                        >
                          <option key={0} value={0}>Select</option>
                          {categoryOptions && categoryOptions.length && categoryOptions.map((cat) => (
                            <option key={cat.serviceCatId} value={cat.serviceCatName}>{cat.serviceCatName}</option>
                          ))}
                        </TextField>
                        :
                        <TextField
                          autoComplete="off"
                          fullWidth
                          label="Category"
                          name={`items.${i}.category`}
                          onChange={handleChange}
                          value={item.category}
                          variant="outlined"
                          onBlur={handleBlur}
                          error={Boolean(touched.items && touched.items[i] && touched.items[i].category && errors.items && errors.items[i] && errors.items[i].category)}
                          helperText={(touched.items && touched.items[i] && errors.items && errors.items[i] ? touched.items[i].category && errors.items[i].category : null)}
                        />}
                    </Grid>
                    <Grid
                      item
                      md={2}
                    >
                      <TextField
                        autoComplete="off"
                        fullWidth
                        label="General Ledger Account"
                        name={`items.${i}.genLedgAcc`}
                        onChange={handleChange}
                        value={item.genLedgAcc}
                        variant="outlined"
                        onBlur={handleBlur}
                        error={Boolean(touched.items && touched.items[i] && touched.items[i].genLedgAcc && errors.items && errors.items[i] && errors.items[i].genLedgAcc)}
                        helperText={(touched.items && touched.items[i] && errors.items && errors.items[i] ? touched.items[i].genLedgAcc && errors.items[i].genLedgAcc : null)}
                      />
                    </Grid>
                    <Grid
                      item
                      md={3}
                    >
                      <TextField
                        autoComplete="off"
                        fullWidth
                        label="Description"
                        name={`items.${i}.desc`}
                        onChange={handleChange}
                        value={item.desc}
                        variant="outlined"
                        onBlur={handleBlur}
                        error={Boolean(touched.items && touched.items[i] && touched.items[i].desc && errors.items && errors.items[i] && errors.items[i].desc)}
                        helperText={(touched.items && touched.items[i] && errors.items && errors.items[i] ? touched.items[i].desc && errors.items[i].desc : null)}
                      />
                    </Grid>
                    <Grid
                      item
                      md={1}
                    >
                      <TextField
                        autoComplete="off"
                        fullWidth
                        label="Amount"
                        name={`items.${i}.amount`}
                        onBlur={handleBlur}
                        onChange={(event) => handleAmounts(event, values, handleChange, i, 'amount')}
                        variant="outlined"
                        type="number"
                        disabled={!item.total}
                        value={item.amount ? item.amount : ''}
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(touched.items && touched.items[i] && touched.items[i].amount && errors.items && errors.items[i] && errors.items[i].amount)}
                        helperText={(touched.items && touched.items[i] && errors.items && errors.items[i] ? touched.items[i].amount && errors.items[i].amount : null)}
                      />
                    </Grid>
                    <Grid
                      item
                      md={1}
                    >
                      <TextField
                        autoComplete="off"
                        fullWidth
                        label="Percentage"
                        name={`items.${i}.perc`}
                        onBlur={handleBlur}
                        onChange={(event) => handleAmounts(event, values, handleChange, i, 'perc')}
                        value={item.perc ? item.perc : ''}
                        variant="outlined"
                        type="number"
                        disabled
                        InputLabelProps={{ shrink: true }}
                        error={Boolean(touched.items && touched.items[i] && touched.items[i].perc && errors.items && errors.items[i] && errors.items[i].perc)}
                        helperText={(touched.items && touched.items[i] && errors.items && errors.items[i] ? touched.items[i].perc && errors.items[i].perc : null)}
                      />
                    </Grid>
                    {item.type === 2 ? (
                      <Grid
                        item
                      >
                        <IconButton
                          onClick={() => handleDelete(values, i)}
                          color="secondary"
                        >
                          <TrashIcon fontSize="medium" sx={{ mt: 1 }} />
                        </IconButton>
                      </Grid>
                    )
                      : null}
                    {item.type === 1 ? (
                      <Grid
                        item
                        sx={{ ml: 0, mt: 2 }}>
                        <CustomTooltip title={!item.total ? "Total Amount is required to add an item" : ""}>
                          <span>
                            <Button
                              variant="outlined"
                              type="button"
                              onClick={() => handleAdd(values, item)}
                              size="small"
                              startIcon={<PlusIcon />}
                              disabled={!item.total}
                            >
                              Add
                            </Button>
                          </span>
                        </CustomTooltip>
                      </Grid>
                    )
                      : null}
                    {item.type === 2 && ((i === values.items.length - 1) || (values.items[i + 1].type === 1)) &&
                      <>
                        <Grid item md={12}>
                          <Divider />
                        </Grid>
                        <Grid md={9}></Grid>
                        <Grid md={1}>
                          <Typography variant="h6" sx={{ textAlign: "center" }}>
                            Total: {calculateTotal(values, values.items[i], 'amount')}
                          </Typography>
                        </Grid>
                        <Grid md={1} sx={{ mb: 1 }}>
                          <Typography variant="h6" sx={{ textAlign: "center" }}>
                            Total: {calculateTotal(values, values.items[i], 'percent')}%
                          </Typography>
                        </Grid>
                        <Grid item md={9}></Grid>
                        <Grid item>
                          <Typography variant="body1" color={"error"} sx={{ textAlign: "right", mb: 1 }}>
                            {calculateTotal(values, values.items[i], 'percent') !== 100 ? "Please make sure the percentage sum must be 100%" : ''}
                          </Typography>
                        </Grid>
                      </>
                    }
                  </Grid>
                ))}
                <Divider />
                {/** ---- Form Content ends Here ---- */}
                <Box
                  sx={{
                    float: 'right',
                    mt: 2,
                    px: 2
                  }}
                >
                  <LoadingButton
                    color="primary"
                    size="medium"
                    type="button"
                    variant="outlined"
                    sx={{ m: 2 }}
                    onClick={() => handleReset(values)}
                    disabled={isLoading}

                  >
                    {'Reset'}
                  </LoadingButton>
                  <LoadingButton
                    color="primary"
                    disabled={handleSubmitValidation()}
                    size="medium"
                    type="submit"
                    variant="contained"
                    pending={isLoading}

                  >
                    {values.accountingId ? 'Update' : 'Create'}
                  </LoadingButton>
                </Box>
              </form>
            </Box>
          )}
        </Formik>
      )}
    </>
  );
};

export default AccountingForm;
