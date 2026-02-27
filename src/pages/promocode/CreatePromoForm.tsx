import React, { useState, useEffect, useRef } from "react";
import * as Yup from "yup";
import { Helmet } from "react-helmet-async";
import { Formik } from "formik";
import {
  Box,
  Button,
  Container,
  Divider,
  Grid,
  Skeleton,
  FormHelperText,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
  Autocomplete,
  FormControlLabel,
  Checkbox,
} from "@material-ui/core";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router";
import { Link as RouterLink } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { Asf } from "../../services";
import { DesktopDatePicker, LoadingButton } from "@material-ui/lab";
import { useSnackbar } from "notistack";
import CSVReader from "react-csv-reader";

let expiryDate = new Date();
expiryDate.setDate(expiryDate.getDate() + 1);

const iniValues = {
  promotionName: "",
  promotionType: "",
  codeCount: 1,
  promoCodes: "",
  discountType: "",
  discountValue: 0,
  maxDiscount: 0,
  minAmount: 0,
  validFromDate: new Date(),
  expiryDate: expiryDate,
  usageLimit: 1,
  enable: true,
  outletIds: [],
  enableAllOutlets: true
  // status: true,
};

const selectOptions = [
  {
    value: "true",
    label: "Active",
  },
  {
    label: "Inactive",
    value: "false",
  },
];
const discountTypeOptions = [
  {
    label: "$",
    value: "flat",
  },
  {
    label: "%",
    value: "percent",
  },
];
const promotionTypeOptions = [
  {
    label: "Voucher",
    value: "voucher",
  },
  {
    label: "Coupon",
    value: "coupon",
  },
];

const CreatePromoForm = () => {
  const formRef = useRef(null);
  const { user } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();
  const params: any = useParams();
  const promoCodeList = (location.state as any)?.promoCodeList || [];
  const { enqueueSnackbar } = useSnackbar();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const [promoCodeDetails, setPromoCodeDetails] = useState<any>();
  const [allPromos, setAllPromos] = useState<any[]>(promoCodeList);
  const [disableFields, setDisablefields] = useState<boolean>(false)
  const [disableDiscountField, setDiscountfield] = useState<boolean>(false)
  const [disableNumberofCodes, setDisableNumberofCodes] = useState<boolean>(false)
  const [enableVoucherUpload, setenableVoucherUpload] = useState<boolean>(false)
  const [disableCodeValue, setDisableCodeValue] = useState<boolean>(false)
  const [voucherCodes, setVoucherCodes] = useState<string[]>([]);
  const [voucherCount, setVoucherCount] = useState<any>();
  const [outlets, setOutlets] = useState<any>([]);

  // const [validDate,setValidDate] = useState<Date>(new Date())
  const navigate = useNavigate();

  useEffect(() => {
    console.log("--inside use effect")
    if (params.promoId) {
      console.log("--params.promoId")
      getPromoDetails();
      setDisablefields(true);
    } else {
      getOutlets();
    }
  }, []);

  useEffect(() => {
    // Ensure we have a complete list of existing promos for duplicate detection when creating
    const ensurePromos = async () => {
      try {
        if (!promoCodeList || promoCodeList.length === 0) {
          const resp = await Asf.user.getPromoList(user.id);
          setAllPromos(resp?.promoCodelist || []);
        } else {
          setAllPromos(promoCodeList);
        }
      } catch (e) {
        setAllPromos([]);
      }
    };
    ensurePromos();
  }, []);

  useEffect(() => {
    if (initialValues.promoId && initialValues.enableAllOutlets === undefined) {
      const ini = JSON.parse(JSON.stringify(initialValues));
      ini.enableAllOutlets = true;
      ini.outletIds = [];
      setInitialValues(ini);
    }
  }, [initialValues]);

  const onPromotionTypeChange = async (discount): Promise<void> => {
    // console.log('onValuesChange', discount);
    setenableVoucherUpload(false);
    if (discount === "0") {
      formRef.current.handleChange({
        target: {
          name: `codeCount`,
          value: 1
        }
      });
      formRef.current.handleChange({
        target: {
          name: `promoCodes`,
          value: ""
        }
      });
      setVoucherCodes([]);
      setVoucherCount(undefined);
    } else if (discount === "voucher") {
      setDisableNumberofCodes(true)
      setenableVoucherUpload(true);
      setDisableCodeValue(true);
    } else {
      formRef.current.handleChange({
        target: {
          name: `codeCount`,
          value: 1
        }
      });
      formRef.current.handleChange({
        target: {
          name: `promoCodes`,
          value: ""
        }
      });
      setVoucherCodes([]);
      setVoucherCount(undefined);
      setDisableCodeValue(false);
      setDisableNumberofCodes(true)
    }
  };

  const onDiscountTypeChange = async (type): Promise<void> => {
    if (type === "flat") {
      setDiscountfield(true)
    } else {
      setDiscountfield(false)
    }
  };

  const getPromoDetails = async (): Promise<void> => {
    setIsLoading(true);
    try {
      let response = await Asf.user.getPromoDetails(user.id, params.promoId);
      // console.log("promo details response", response);
      let tempPromodetails
      if (Array.isArray(response.promoCodeDetails.promoCodes)
      ) {
        // console.log('Array Check',Array.isArray(response.promoCodeDetails.promoCodes))
        tempPromodetails = response.promoCodeDetails
        tempPromodetails.promoCodes = tempPromodetails.promoCodes.join(",");
        // console.log('tempro',tempPromodetails)
        setInitialValues(tempPromodetails);
      }
      setInitialValues(response.promoCodeDetails);
      setPromoCodeDetails(response.promoCodeDetails);
      getOutlets(response.promoCodeDetails);
    } catch (error) {
      console.log(error);
    }
    setIsLoading(false);
  };

  const papaparseOptions = {
    // header: true,
    dynamicTyping: true,
    skipEmptyLines: true
    // transformHeader: header => header.toLowerCase().replace(/\W/g, "_")
  };

  const checkIsArray = (promo) => {
    let payloadValues = JSON.parse(JSON.stringify(promo))
    if (Array.isArray(promo.promoCodes)) {
      return payloadValues;
    } else {
      payloadValues.promoCodes = promo.promoCodes.split(",");
    }
    return payloadValues;
  };

  // normalize and extract codes helpers
  const normalizeCode = (code: any): string => (code === undefined || code === null) ? "" : String(code).trim().toUpperCase();
  const getCodesFromValue = (value: any): string[] => {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value.map(normalizeCode).filter(Boolean);
    }
    if (typeof value === 'string') {
      return value.split(',').map(normalizeCode).filter(Boolean);
    }
    return [];
  };
  const extractCodesFromList = (list: any[]): Set<string> => {
    const codes = new Set<string>();
    (list || []).forEach((item: any) => {
      if (typeof item === 'string' || Array.isArray(item)) {
        getCodesFromValue(item).forEach((c) => codes.add(c));
      } else if (item && typeof item === 'object') {
        const possible = (item.promoCodes !== undefined ? item.promoCodes : (item.code !== undefined ? item.code : (item.codeValue !== undefined ? item.codeValue : item.code_value)));
        getCodesFromValue(possible).forEach((c) => codes.add(c));
      }
    });
    return codes;
  };

  // outlet helpers: treat enableAllOutlets as covering all outlets
  const asBool = (v: any): boolean => v === true || v === 'true';
  const getOutletSetFrom = (obj: any): { isAll: boolean; outlets: Set<string> } => {
    const isAll = asBool(obj?.enableAllOutlets);
    const raw = Array.isArray(obj?.outletIds) ? obj.outletIds : [];
    const outlets = new Set<string>(raw.map((entry: any) => String(entry?.id ?? entry)));
    return { isAll, outlets };
  };

  // check if the outlets overlap
  const outletsOverlap = (a: { isAll: boolean; outlets: Set<string> }, b: { isAll: boolean; outlets: Set<string> }): boolean => {
    const isAllEnabled = (data: any) => {
      return data.enableAllOutlets === true || data.enableAllOutlets === 'true' || data.enableAllOutlets === undefined;
    };
    if (isAllEnabled(a) || isAllEnabled(b)) return true;
    for (const id of a.outlets) {
      if (b.outlets.has(id)) return true;
    };
    return false;
  };

  const handleOnVoucherUpload = (data, fileInfo) => {
    // console.log(data, fileInfo);
    let allVoucherCodes = [];
    let voucherStr: string;

    if (data && data.length) {
      data.forEach((v) => {
        if (v && v.length) {
          allVoucherCodes.push(v[0]);
        }
      });
    }
    setVoucherCodes(allVoucherCodes);
    let allVouchers = allVoucherCodes.length;
    setVoucherCount(allVouchers);
    formRef.current.handleChange({
      target: {
        name: `codeCount`,
        value: allVouchers
      }
    });
    if (allVoucherCodes && allVoucherCodes.length) {
      console.log('allVoucherCodes', allVoucherCodes)
      voucherStr = allVoucherCodes.join(",")
    }
    formRef.current.handleChange({
      target: {
        name: `promoCodes`,
        value: voucherStr
      }
    });
    // console.log("allVoucherCodes", allVoucherCodes.length);
  };

  const handleCheckboxChange = (e, handleChange) => {
    const event = {
      target: {
        name: e.target.name,
        value: e.target.checked,
      }
    };
    handleChange(event);
    // setInitialValues({...initialValues, enableAllOutlets: e.target.checked});
  };

  const getOutlets = async (promoCodeDetails?: any): Promise<void> => {
    setIsLoading(true);
    let response;
    try {
      if (user.role === 'MGR') {
        response = await Asf.user.getManagerOutletList(user.id);
      } else {
        response = await Asf.user.getBusinessOutlets(user.id, true);
      }
      const outList = [];
      let outletIds = [];
      if (promoCodeDetails && promoCodeDetails.outletIds) {
        promoCodeDetails.outletIds.forEach((out) => {
          outletIds.push(out.id);
        })
      }
      response.outlets.forEach((outlet: any) => {
      //   if (promoCodeDetails && promoCodeDetails.promoId) {
      //     if (!outletIds.includes(outlet.id)) {
      //       outList.push({
      //         id: outlet.id,
      //         title: outlet.name,
      //       });
      //     }
      //   } else {
      //     outList.push({
      //       id: outlet.id,
      //       title: outlet.name,
      //     });
      //   }
      // });
        outList.push({
          id: outlet.id,
          title: outlet.name,
        });
      });
      setOutlets(outList);
    } catch (error) {
      console.log('Error', error);
      setOutlets([]);
    }
    setIsLoading(false);
  };

  const handleOutletChange = (name, value, setFieldValue) => {
    console.log('value', value);
    setFieldValue(name, value);
  };

  return (
    <>
      <Helmet>
        <title>Add New PromoCode</title>
      </Helmet>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={Yup.object().shape({
          promotionName: Yup.string()
            .strict(true)
            .min(2, "Must be 2 characters or more")
            .required("Promotion Name is required"),
          promotionType: Yup.string()
            .strict(true)
            .required("Please Select Promotion Type"),
          codeCount: Yup.number(),
          // .strict(true),
          // .min(2, "Must be 2 characters or more")
          // .required("Please Add Codes Count"),
          discountType: Yup.string()
            .strict(true)
            // .min(2, "Must be 2 characters or more")
            .required("Please Select Discount Type"),
          discountValue: Yup.number()
            .test("discountValue", 'Discount Value is Required', function (value) {
              if (!value || Number.isNaN(value)) {
                return false
              }
              return true
            }).min(0, "Discount Value cannot be neagtive")
            .required("Discount Value is Required"),

          maxDiscount: Yup.number()
            .min(-1, "Max discount cannot be neagtive")
            .test('maxDiscount',
              "Maximum Discount is required",
              function (val) {
                const discountType = this.parent.discountType;
                if (discountType === "percent" && (val < 0 || Number.isNaN(val))) {
                  return false
                }
                return true;
              }),
          // .required("Maximum Discount is required"),
          minAmount: Yup.number()
            .strict(true)
            .required("Add Minimum Amount On Cart")
            .min(0, "Max discount cannot be neagtive"),
          // .required("Please Set Expiry Date"),
          // validFromDate: Yup.date(),
          //   .strict(true)
          // .min("09/29/2022", "Date is too early"),
          // .required("Please Set Valid From"),
          // expired: Yup.date().min(Yup.ref("validFromDate"),"Expiry date should later than valid date"),
          usageLimit: Yup.number()
            .strict(true),
          // .min(2, "Must be 2 characters or more")
          // .required("Set Number usage Per User"),
          promoCodes: Yup.string().test('promoCodes',
            "PromoCode is Required",
            function (val) {
              if (!val || val === "") {
                return false;
              }
              return true;
            })
            .test('promoCodes',
              "Must be 4-10 characters",
              function (val) {
                const promoType = this.parent.promotionType;
                if (promoType === "coupon") {
                  if (val && val.length < 4) {
                    return false
                  } else if (val && val.length > 10) {
                    return false
                  }
                }

                return true;
              })
            .test('promoCodes',
              "Must not contain special characters",
              function (val) {
                const promoType = this.parent.promotionType;
                if (promoType === "coupon") {
                  if (val && !val.match(/^[ A-Za-z0-9_@%#&+-]*$/
                  )) {
                    // console.log("...special")
                    return false
                  }
                }

                return true;
              }),
          outletIds: Yup.array()
            .test('outletIds',
              "Atleast one outlet is required",
              function (val) {
                const enableAllOutlets = this.parent.enableAllOutlets;
                // Added to fix issue
                const arr = Array.isArray(val) ? val : [];
                // When enabled for all outlets, selection is not required
                if (enableAllOutlets) {
                //   if (val.length === 0 || val.length > 1) {
                //     return true;
                //   }
                // } else {
                //   if (!val || val.length === 0) {
                //     return false;
                //   }
                // }
                // return true;
                  return true;
                }
                // Otherwise require at least one outlet
                return arr.length > 0;
              })
          // .matches(/^[aA-zZ0-9\s]+$/, "Special Characters are not allowed")
          // .strict(true)

          // .min(4, "Must be 4 characters or more")
          // .max(15,"Must not be more than 10 characters")
          // .required("Required")
          // 
        })}
        innerRef={formRef}
        onSubmit={async (
          values,
          { setErrors, setStatus, setSubmitting }
        ): Promise<void> => {
          try {
            console.log("values", values);
            // Duplicate code validation
            const incomingCodes = getCodesFromValue(values.promoCodes);
            // check self duplicates
            const selfDup = incomingCodes.length !== new Set(incomingCodes).size;
            if (selfDup) {
              enqueueSnackbar('Duplicate codes found in input. Remove duplicates and try again.', {
                anchorOrigin: { horizontal: 'right', vertical: 'top' },
                variant: 'error',
              });
              setSubmitting(false);
              return;
            }
            // build existing codes set scoped by outlet overlap (exclude current promo when editing)
            // let existingList = Array.isArray(promoCodeList) ? promoCodeList : [];
            let existingList = Array.isArray(allPromos) ? allPromos : [];
            if (params.promoId) {
              existingList = existingList.filter((p: any) => String(p?.promoId) !== String(params.promoId));
            }
            const currentOutlets = getOutletSetFrom(values);
            const outletScopedList = existingList.filter((p: any) => outletsOverlap(currentOutlets, getOutletSetFrom(p)));
            const existingCodes = extractCodesFromList(outletScopedList);
            const dupAgainstExisting = incomingCodes.find((c) => existingCodes.has(c));
            if (dupAgainstExisting) {
              enqueueSnackbar(`Duplicate code detected: ${dupAgainstExisting}. Please use a unique code or update the existing code.`, {
                anchorOrigin: { horizontal: 'right', vertical: 'top' },
                variant: 'error',
              });
              setSubmitting(false);
              return;
            }
            let response;
            let req = checkIsArray(values)

            if (params.promoId) {
              response = await Asf.user.updatePromoDetails(
                req,
                user.id,
                params.promoId);
              console.log('updateResponse', response)
            }
            else {
              if (enableVoucherUpload && !voucherCodes.length) {
                enqueueSnackbar('Please select Voucher Code CSV to proceed', {
                  anchorOrigin: {
                    horizontal: "right",
                    vertical: "top",
                  },
                  variant: "error",
                });
                return;
              }
              if (voucherCount > 500) {
                enqueueSnackbar('Only 500 Codes Can be Uploaded', {
                  anchorOrigin: {
                    horizontal: "right",
                    vertical: "top",
                  },
                  variant: "error",
                });
                return;
              }
              // if(enableVoucherUpload && voucherCodes.length){
              //   // values.promoCodes = voucherCodes.join(",")
              // }
              let req = checkIsArray(values)
              response = await Asf.user.createPromo({
                ...req,
                businessId: user.id,
              });
              console.log("response", response)
            }
            setStatus({ success: true });
            setSubmitting(false);
            enqueueSnackbar(response && response.message, {
              anchorOrigin: {
                horizontal: "right",
                vertical: "top",
              },
              variant: "success",
            });
            setInitialValues(iniValues);
            navigate("/app/promocode");
          } catch (err) {
            console.error(err);
            setStatus({ success: false });
            setErrors({ submit: err.message });
            setSubmitting(false);
            enqueueSnackbar(err && err.message, {
              anchorOrigin: {
                horizontal: "right",
                vertical: "top",
              },
              variant: "error",
            });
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
          values,
          setFieldValue,
        }): JSX.Element => (
          <form onSubmit={handleSubmit}>
            <>
              {errors.submit && (
                <Box sx={{ mt: 3, ml: 2 }}>
                  <FormHelperText error>
                    {errors.submit}
                  </FormHelperText>
                </Box>
              )}
              {params && params.promoId ? (
                <Container className="bz-container">
                  <Box
                    sx={{
                      backgroundColor: "background.default",
                      minHeight: "100%",
                      py: 4,
                    }}
                  >
                    <Box>
                      <Grid
                        container
                        justifyContent="space-between"
                        spacing={3}
                      >
                        <Grid item>
                          <Typography color="textPrimary" variant="h5">
                            Edit Promotion
                          </Typography>
                        </Grid>
                        <Grid item>
                          <Box>
                            <Box sx={{ float: "right", color: "warning" }}>
                              <Button
                                component={RouterLink}
                                to="/app/promocode"
                                variant="contained"
                                color="secondary"
                                size="small"
                                sx={{ width: "150px", float: "right" }}
                              >
                                Cancel
                              </Button>
                            </Box>
                            <LoadingButton
                              color="primary"
                              disabled={isSubmitting}
                              type="submit"
                              size="small"
                              variant="contained"
                              pending={isSubmitting}
                              // component={RouterLink}
                              //   to="/app/promocode"
                              sx={{ width: "150px", float: "right" }}
                            // onClick={handleSubmit}
                            >
                              {t("button.update")}
                            </LoadingButton>
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                </Container>
              ) : (
                <Container className="bz-container">
                  <Box
                    sx={{
                      backgroundColor: "background.default",
                      minHeight: "100%",
                      py: 4,
                    }}
                  >
                    <Box>
                      <Grid
                        container
                        justifyContent="space-between"
                        spacing={3}
                      >
                        <Grid item>
                          <Typography color="textPrimary" variant="h5">
                            Add New Promotion
                          </Typography>
                        </Grid>
                        <Grid item>
                          <Box>
                            <Box sx={{ float: "right", color: "warning" }}>
                              <Button
                                component={RouterLink}
                                to="/app/promocode"
                                variant="contained"
                                color="secondary"
                                size="small"
                                sx={{ width: "150px", float: "right" }}
                              >
                                Cancel
                              </Button>
                            </Box>
                            <LoadingButton
                              color="primary"
                              disabled={isSubmitting}
                              type="submit"
                              size="small"
                              variant="contained"
                              pending={isSubmitting}
                              sx={{ width: "150px", float: "right" }}
                            // onClick={handleSubmit}
                            >
                              {t("button.save")}
                            </LoadingButton>
                          </Box>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                </Container>
              )}
              <Divider />
              {isLoading ? (
                <Skeleton variant="rectangular" width="100%" height={300} />
              ) : (
                <Table>
                  <TableBody>
                    <TableRow>
                      {/* {values.promotionType !=null ?  <> */}

                      <TableCell>
                        <TextField
                          fullWidth
                          label="Promotion Name"
                          onChange={handleChange}
                          name="promotionName"
                          value={values.promotionName}
                          onBlur={handleBlur}
                          helperText={touched.promotionName && errors.promotionName}
                          error={Boolean(
                            touched.promotionName && errors.promotionName
                          )} />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          label="Promo Type"
                          onChange={handleChange}
                          onClick={() => onPromotionTypeChange(values.promotionType)}
                          name="promotionType"
                          value={values.promotionType}
                          onBlur={handleBlur}
                          disabled={disableFields}
                          helperText={touched.promotionType && errors.promotionType}
                          error={Boolean(
                            touched.promotionType && errors.promotionType
                          )}
                          select
                          SelectProps={{ native: true }}
                        >
                          <option key={"0"} value={"0"}>
                            Select
                          </option>
                          {promotionTypeOptions.map((promotion) => (
                            <option
                              key={promotion.label}
                              value={promotion.value}
                            >
                              {promotion.label}
                            </option>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        {
                          enableVoucherUpload ? (
                            <CSVReader
                              cssClass="react-csv-input"
                              // label="Select Voucher Codes (CSV)"
                              onFileLoaded={handleOnVoucherUpload}
                              parserOptions={papaparseOptions}
                            />
                          ) : (
                            <TextField
                              fullWidth
                              label="Number of Codes"
                              onChange={handleChange}
                              name="codeCount"
                              value={values.codeCount}
                              // disabled={disableFields || disableNumberofCodes}
                              disabled={true}
                              onBlur={handleBlur}
                              helperText={touched.codeCount && errors.codeCount}
                              error={Boolean(touched.codeCount && errors.codeCount)}
                            />
                          )
                        }
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          label="Code Value"
                          onChange={handleChange}
                          name="promoCodes"
                          value={values.promoCodes}
                          disabled={disableFields || disableCodeValue}
                          onBlur={handleBlur}
                          helperText={touched.promoCodes && errors.promoCodes}
                          error={Boolean(
                            touched.promoCodes && errors.promoCodes
                          )}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <TextField
                          fullWidth
                          label="Discount Type"
                          onChange={handleChange}
                          name="discountType"
                          onClick={() => onDiscountTypeChange(values.discountType)}
                          value={values.discountType}
                          onBlur={handleBlur}
                          helperText={
                            touched.discountType && errors.discountType
                          }
                          // error={Boolean(touched.enable && errors.enable)}
                          select
                          SelectProps={{ native: true }}
                          error={Boolean(
                            touched.discountType && errors.discountType
                          )}
                        >
                          <option key={"0"} value={"0"}>
                            Select
                          </option>
                          {discountTypeOptions.map((options) => (
                            <option key={options.label} value={options.value}
                            >
                              {options.label}

                            </option>
                          ))}
                        </TextField>
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          type="number"
                          label="Discount Value"
                          // InputProps={{
                          //   inputProps: {
                          //     min: 0
                          //   }
                          // }}
                          onChange={handleChange}
                          name="discountValue"
                          value={values.discountValue}
                          onBlur={handleBlur}
                          helperText={
                            touched.discountValue && errors.discountValue
                          }
                          error={Boolean(
                            touched.discountValue && errors.discountValue
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          label="Max Discount ($)"
                          type="number"
                          // InputProps={{
                          //   inputProps: {
                          //     min: 0
                          //   }
                          // }}
                          onChange={handleChange}
                          name="maxDiscount"
                          value={values.maxDiscount}
                          onBlur={handleBlur}
                          disabled={disableDiscountField}
                          helperText={touched.maxDiscount && errors.maxDiscount}
                          error={Boolean(
                            touched.maxDiscount && errors.maxDiscount
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          type="number"
                          // InputProps={{
                          //   inputProps: {
                          //     min: 0
                          //   }
                          // }}
                          label="Min Amount in Cart ($)"
                          onChange={handleChange}
                          name="minAmount"
                          value={values.minAmount}
                          onBlur={handleBlur}
                          helperText={touched.minAmount && errors.minAmount}
                          error={Boolean(touched.minAmount && errors.minAmount)}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <TextField
                          fullWidth
                          type="number"
                          InputProps={{
                            inputProps: {
                              min: 1
                            }
                          }}
                          label="Per User Limit"
                          onChange={handleChange}
                          name="usageLimit"
                          value={values.usageLimit}
                          disabled={true}
                          onBlur={handleBlur}
                          helperText={touched.usageLimit && errors.usageLimit}
                          error={Boolean(
                            touched.usageLimit && errors.usageLimit
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <DesktopDatePicker
                          disablePast
                          // onChange={(newDate) => setValidDate(newDate)}
                          // inputFormat={"MMM d, y"}
                          onChange={(value) => {
                            setFieldValue("validFromDate", value.toISOString());
                          }}
                          renderInput={(inputProps) => (
                            <TextField
                              {...inputProps}
                              fullWidth
                              variant="outlined"
                              type="date"
                              label="Valid From"
                              helperText=""
                              error={false}
                            />
                          )}
                          value={values.validFromDate}
                        />
                      </TableCell>
                      <TableCell>
                        <DesktopDatePicker
                          disablePast
                          onChange={(value) => {
                            setFieldValue("expiryDate", value.toISOString());
                          }}
                          renderInput={(inputProps) => (
                            <TextField
                              {...inputProps}
                              fullWidth
                              variant="outlined"
                              type="date"
                              label="Expiry Date"
                              helperText=""
                              error={false}
                            />
                          )}
                          value={values.expiryDate}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          label="Status"
                          onChange={handleChange}
                          name="enable"
                          value={values.enable}
                          onBlur={handleBlur}
                          helperText={touched.enable && errors.enable}
                          error={Boolean(touched.enable && errors.enable)}
                          select
                          SelectProps={{ native: true }}
                        >
                          {/* <option key={"0"} value={"0"}>
                            Select
                          </option> */}
                          {selectOptions.map((status) => (
                            <option key={status.label} value={status.value}>
                              {status.label}
                            </option>
                          ))}
                        </TextField>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <FormControlLabel
                          control={(
                            <Checkbox
                              onChange={(e) => handleCheckboxChange(e, handleChange)}
                              color="primary"
                              value={values.enableAllOutlets}
                              name={`enableAllOutlets`}
                              checked={values.enableAllOutlets}
                            />
                          )}
                          label="Enable for all outlets"
                        />
                      </TableCell>
                      <TableCell>
                        <Autocomplete
                          id="days"
                          multiple
                          options={outlets}
                          getOptionLabel={(option) => option.title}
                          getOptionSelected={(option, value) => String(option.id) === String(value.id)}  // Added to fix issue
                          disableCloseOnSelect
                          filterSelectedOptions
                          value={values.outletIds}
                          disabled={values.enableAllOutlets}
                          onChange={(e, value) => handleOutletChange(`outletIds`, value, setFieldValue)}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              variant="outlined"
                              onBlur={handleBlur}
                              error={Boolean(touched.outletIds && errors.outletIds)}
                              helperText={(touched.outletIds && errors.outletIds) || ""}
                              label="Select Outlets"
                              name={`outletIds`}
                            />
                          )}
                        />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              )}
            </>
          </form>
        )}
      </Formik>
    </>
  );
};

export default CreatePromoForm;
