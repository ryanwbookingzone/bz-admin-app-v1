import React, { FC, useState, useEffect, useRef } from "react";
import * as Yup from "yup";
import { Formik } from "formik";
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Divider,
  FormControlLabel,
  FormHelperText,
  Grid,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Dialog,
  DialogContent,
  DialogContentText,
  Typography,
} from "@material-ui/core";
import DeleteIcon from "@material-ui/icons/Delete";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "notistack";
import {
  Link,
  Link as RouterLink,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import useAuth from "../../../hooks/useAuth";
import ColorPicker from "material-ui-color-picker";
import { Asf } from "../../../services";
import { Spinner } from "src/components/common";
import { LoadingButton } from "@material-ui/lab";
import { setEmitFlags } from "typescript";
import PencilIcon from "src/icons/PencilAlt";

const PluginSettings: FC = (props) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const params: any = useParams();
  const [showPlugin, setShowPlugin] = useState(false);
  const [outlets, setOutlets] = useState<any>([]);
  const [tags, setTags] = useState<any>([]);
  const [tagList, setTagList] = useState<any>([]);
  const [outletId, setOutletId] = useState<any>(null);
  const [serviceCat, setServiceCat] = useState("");
  const [outletInfo, setOutletInfo] = useState<any>(null);
  const [serviceConfig, setServiceConfig] = useState<any>();
  const [serviceConfigId, setServiceConfigId] = useState<any>();
  const pluginRef = useRef(null);
  const [plugin, setPlugin] = useState<any>();
  const [tinyUrl, setTinyUrl] = useState<string>();
  const [walkinPluginURL, setWalkinPluginURL] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isBtnLoading, setIsBtnLoading] = useState<boolean>(false);
  const [isSaveBtnLoading, setIsSaveBtnLoading] = useState<boolean>(false);
  const [planList, setPlanList] = useState<any>([]);
  const [plans, setPlans] = useState<any>([]);
  const [allPlansList, setAllPlansList] = useState<any>();
  const [categoryList, setCategoryList] = useState<any>([]);
  const [categories, setCategories] = useState<any>([]);
  const [showSpinner, setShowSpinner] = useState(false);
  const [pluginUrlList, setPluginUrlList] = useState<any>([]);
  const [pluginUrl, setPluginUrl] = useState<any>();
  const [pluginId, setPluginId] = useState<any>();
  const [selectedOutletId, setSelectedOutletId] = useState<any>();
  const [selectedServiceCategory, setSelectedServiceCategory] = useState<any>();
  const [deleteDialog, setDeleteDialog] = useState<boolean>(false);
  const [pluginUrlGenerated, setPluginUrlGenerated] = useState(false);
  const [businessId, setBusinessId] = useState<any>();
  // const [dynamicUrl, setDynamicUrl] = useState();
  const formRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState<any>({
    id: "",
    btnText: "",
    btnColor: "",
    btnTextColor: "",
    top: "0",
    right: "0",
    rinkName: "",
    customizeWhen: "",
    customizePayNow: "",
    name: "",
    businessId: "",
    outletId: "",
    planIds: [],
    tagIds: [],
    serviceConfigId: serviceConfigId,
    serviceCategory: "",
    customizedLocationName: "",
    hideVideo: false,
    hideFullPayment: false,
    hideLocation: false,
    hideDescription: false,
    hideTop: false,
    hideTag: false,
    hideServiceCategory: false,
    hideShowMoreDes: false,
    hideGCTag: false
  });
  const [hideValues, setHideValues] = useState<any>({});
  const [domainName, setDomainName] = useState("");
  const hideKeys = [
    { name: "hVid", label: "Hide Video" },
    { name: "hLocation", label: "Hide Location" },
    { name: "hDes", label: "Hide Plan Description" },
    { name: "hTop", label: "Hide Topbar" },
    { name: "hTag", label: "Hide Tag" },
    { name: "hCat", label: "Hide Service Category" },
    { name: "sMore", label: "Show see more text on plan description arrow" },
    { name: "fullPaymentFlag", label: "Take full payment" },
    { name: "hGCTag", label: "Hide Gift Card Tag" },
  ];

  let dynamicUrl = `${process.env.REACT_APP_PWA_URL}`

  const getOutlets = async (): Promise<void> => {
    setIsLoading(true);
    let response;
    try {
      if (user.role === "MGR") {
        response = await Asf.user.getManagerOutletList(user.id);
        const outInfo = response.outlets[0];
        setOutletId(
          `["${outInfo.id}", "${outInfo.address.country}", "${outInfo.address.state}", "${outInfo.address.city}"]`
        );
        setOutletInfo(outInfo);
        getServiceList(outInfo.id);
        getTagList(outInfo.businessId, outInfo.id);
        setBusinessId(outInfo.businessId);
      } else {
        response = await Asf.user.getBusinessOutlets(user.id);
        const profileData = await Asf.user.getUserDetail(user.id, "BIZ");
        if (
          profileData.status === 200 &&
          profileData.userInfo &&
          profileData.userInfo.domainName
        ) {
          setDomainName(profileData.userInfo.domainName);
        } else {
          setDomainName("");
        }
      }
      console.log('response of outlets', response);
      setOutlets(response.outlets);
      // setOutletInfo(response.outlets);
      getServiceList(outletId);
      setBusinessId(response.outlets[0].businessId);
      // getTagList(outInfo.businessId, outInfo.id);    
      getCustomPluginUrl(response.outlets[0].businessId);
      console.log("response =", response);
    } catch (error) {
      console.log("Error", error);
    }
    setIsLoading(false);
  };

  const getServiceList = async (outletId) => {
    setShowSpinner(true);
    try {
      const response = await Asf.user.getOutletServiceList(outletId);
      console.log("ServiceList", response.services);
      let sResponse = response.services
      const index = response.services.findIndex(
        (ind) => ind.serviceId === "BOWLING"
      );
      setServiceConfig(response.services[index]);
      setServiceConfigId(sResponse[0].id);
    } catch (error) {
      console.log("Error", error);
      setShowSpinner(false);
    }
  };

  const getPlanList = async () => {
    if (!serviceConfig) {
      return;
    }
    try {
      setShowSpinner(true);
      let tagIds = [];
      tags.forEach((tag: any) => {
        tagIds.push(tag.value);
      });
      // const response = await Asf.user.getServicePlanList(serviceDetail.outletId, serviceDetail.serviceId, serviceDetail.id, 'BUY_NOW', '', '', '', '');
      const response = await Asf.user.getTagPlanList({
        outletId: serviceConfig.outletId,
        tagId: tagIds.length ? tagIds : "",
        serviceId: serviceConfig.serviceId
          ? serviceConfig.serviceId.toUpperCase()
          : "BOWLING",
        serviceConfigId: serviceConfig.id,
        serviceItemType: "BUY_NOW",
        serviceCategory: serviceCat,
      });
      let newList = [];
      response.serviceItems.forEach((item) => {
        newList.push({
          title: item.title,
          value: item.id,
        });
      });
      setPlanList(newList);
      setShowSpinner(false);
      console.log("planList = ", response.serviceItems);
      setAllPlansList(response.serviceItems);
    } catch (error) {
      console.log("Error", error);
      setShowSpinner(false);
    }
  };

  const getCategoryList = async () => {
    if (!serviceConfig) {
      return;
    }
    try {
      setShowSpinner(true);
      let tagIds = [];
      tags.forEach((tag: any) => {
        tagIds.push(tag.value);
      });
      // const response = await Asf.user.getServiceCategoryList(outletId);
      const response = await Asf.user.getTagServiceCatList({
        outletId: serviceConfig.outletId,
        serviceConfigId: serviceConfig.id,
        serviceItemType: "BUY_NOW",
        tagId: tagIds.length ? tagIds : "",
        serviceId: serviceConfig.serviceId
          ? serviceConfig.serviceId.toUpperCase()
          : "BOWLING",
      });
      // let newList = [];
      // response.serviceCategory.forEach((item) => {
      //   newList.push({
      //     title: item.key,
      //     value: item.value
      //   })
      // })
      setCategoryList(response.serviceCategory);
      setShowSpinner(false);
      console.log("planList = ", response.serviceItems);
    } catch (error) {
      console.log("Error", error);
      setShowSpinner(false);
    }
  };

  const getTagList = async (businessId, outletId) => {
    try {
      const response = await Asf.user.getOutletTagList(businessId, outletId);
      let newList = [];
      response.tagList.forEach((item) => {
        newList.push({
          title: item.tagName,
          value: item.tagId,
        });
      });
      setTagList(newList);
      setShowSpinner(false);
      console.log("tagList = ", response.tagList);
    } catch (error) {
      console.log("Error", error);
      setShowSpinner(false);
    }
  };

  useEffect(() => {
    console.log(params, location);
    setCategories([]);
    setPlans([]);
    setTags([]);
    setShowPlugin(false);
    getOutlets();
  }, []);

  useEffect(() => {
    getPlanList();
    getCategoryList();
  }, [serviceConfig, tags]);

  useEffect(() => {
    getPlanList();
  }, [serviceCat]);

  // useEffect(() => {
  //   getCustomPluginUrl();
  // }, []);

  useEffect(() => {
    if (params.pluginId) {
      // getPlanList();
      // getCategoryList();
      getCustomPluginUrlDetails(params.pluginId);
    }
  }, [params.pluginId]);

  const getCustomPluginUrl = async (bizId?: string) => {
    try {
      const response = await Asf.user.getCustomPluginUrl(bizId ? bizId : businessId);
      if (response.status === 200) {
        setPluginUrlList(response.pluginUrlList);
      }
    } catch (error) {
      setPluginUrlList(undefined)
      return error;
    }
  }

  const getCustomPluginUrlDetails = async (pluginId) => {
    try {
      setIsLoading(true);
      let response = await Asf.user.customPluginUrlDetail(user.id, pluginId);
      console.log('response in pluginUrl', response)
      let pData = response.pluginUrlDetails;
      const { outletId, tagIds, planIds, serviceCategory, serviceConfigId } = response.pluginUrlDetails;
      const hideValues = {
        "hVid": pData.hideVideo,
        "hLocation": pData.hideLocation,
        "hDes": pData.hideDescription,
        "hTop": pData.hideTop,
        "hTag": pData.hideTag,
        "hCat": pData.hideServiceCategory,
        "sMore": pData.hideShowMoreDes,
        "fullPaymentFlag": pData.hideFullPayment,
        "hGCTag": pData.hideGCTag
      }
      setHideValues({});
      setHideValues(hideValues);
      handleSelectOutlet(outletId);
      setSelectedServiceCategory(serviceCategory);
      const finalTags = [];
      const finalPlans = [];
      await Promise.all([
        Asf.user.getOutletTagList(user.id, outletId),
        Asf.user.getTagPlanList({
          outletId: outletId,
          tagId: tagIds.length ? tagIds : "",
          serviceId: "BOWLING",
          serviceConfigId: serviceConfigId,
          // serviceItemType: "BUY_NOW",
          // serviceCategory: "BOWLING",
          // serviceId: serviceConfig.serviceId
          // ? serviceConfig.serviceId.toUpperCase()
          // : "BOWLING",
          // serviceConfigId: serviceConfig.id,
          serviceItemType: "BUY_NOW",
          serviceCategory: serviceCat,
        }),
      ]).then(results => {
        console.log('results', results);
        const allTags = results[0].tagList;
        const allPlans = results[1].serviceItems;
        // const allPlansList = results[2].serviceItems
        // const allPlansList = [];
        tagIds.forEach(t => {
          const _selectedTag = allTags.find(_v => _v.tagId === t);
          if (_selectedTag) {
            finalTags.push({
              title: _selectedTag.tagName,
              value: _selectedTag.tagId
            })
          }
        })
        planIds.forEach(p => {
          const _selectedPlans = allPlans.find(_v => _v.id === p);
          // console.log('_selectedPlans',_selectedPlans);
          // console.log('allPlans',allPlans);
          // console.log('planIds',planIds);
          if (_selectedPlans) {
            finalPlans.push({
              title: _selectedPlans.title,
              value: _selectedPlans.id
            })
          }
          // else{
          // //  let plans =  getPlanList();
          // //  console.log('plans',plans);
          //   const _selectedPlans = allPlansList.find(_v => _v.id === p);
          //   finalPlans.push({
          //     title: _selectedPlans.title,
          //     value: _selectedPlans.id
          //   })
          // }
        })
      });
      // console.log('finalTags',finalTags);
      // console.log('finalPlans',finalPlans);
      setTags(finalTags);
      setPlans(finalPlans);
      setInitialValues(response.pluginUrlDetails);
      setIsLoading(false);
    } catch (error) {
      console.log('==error', error)
      setIsLoading(false);
      return error;
    }
  };

  const copyCodeToClipboard = () => {
    if (pluginRef && pluginRef.current) {
      // pluginRef.current.select();
      // document.execCommand("copy");
      console.log("val", plugin);
      navigator.clipboard.writeText(plugin);
    }
  };

  const copyUrlToClipboard = (pluginId) => {
    if (pluginId) {
      let mainUrl =
        `${dynamicUrl}/category/bowling/bowlingDetails`;
      let copyUrl = `${mainUrl}?businessId=${businessId
        }&pluginId=${pluginId}`;
      navigator.clipboard.writeText(copyUrl);
    }
  };

  const handleSelectOutlet = (id: string) => {
    setShowPlugin(false);
    getServiceList(id);
    const outInfo = outlets.find((out: any) => out.id === id);
    console.log('outInfo', outInfo);
    if (outInfo) {
      setOutletId(
        `["${id}", "${outInfo.address.country}", "${outInfo.address.state}", "${outInfo.address.city}"]`
      );
      setOutletInfo(outInfo);
      setSelectedOutletId(id);
      getTagList(outInfo.businessId, outInfo.id);
    } else {
      setOutletId(null);
      setOutletInfo(null);
    }
  };

  const handleTagSelect = (id: string) => {
    setShowPlugin(false);
    setPlans([]);
    // setTagId(id);
  };

  const handleServiceCatSelect = (name: string) => {
    console.log("ServiceCategory", name);
    setShowPlugin(false);
    setPlans([]);
    setServiceCat(name);
    setSelectedServiceCategory(name);
  };

  const generateTinyUrl = async () => {
    setIsBtnLoading(true);
    try {
      // let pluginForTiny = pluginUrl;
      // if (domainName && pluginForTiny.includes(domainName)) {
      //   pluginForTiny = pluginForTiny.replace(domainName, 'www.prod.bookingzone.com');
      // }
      const response = await Asf.user.getTinyUrl({ url: pluginUrl });
      console.log(response);
      setIsBtnLoading(false);
      if (response.status === 200) {
        setTinyUrl(response.shortUrl);
      }
      console.log("response =", response);
    } catch (error) {
      setIsBtnLoading(false);
      console.log("Error", error);
    }
  };

  const handleSelectChange = (name, value) => {
    console.log("value", value);
    setShowPlugin(false);
    if (name === "plans") {
      setPlans(value);
      setCategories([]);
      // setFieldValue(name, value);
    } else if (name === "categories") {
      setCategories(value);
      setPlans([]);
      // setFieldValue(name, value);
    } else if (name === "tags") {
      setTags(value);
      setPlans([]);
      setCategories([]);
      setServiceCat("");
      // setFieldValue(name, value);
    }
  };

  const handleTagSelectChange = (name, value, setFieldValue) => {
    console.log("name", value);
    setTags(value);
    setPlans([]);
    setCategories([]);
    setServiceCat("");
    setFieldValue(name, value);
  };

  const handlePlanSelectChange = (name, value, setFieldValue) => {
    setFieldValue(name, value);
    setPlans(value);
    setCategories([]);
  };

  const getQueryParam = (values?: any) => {
    let query = ``;
    if (tags && tags.length) {
      let tagIds = [];
      tags.forEach((tag: any) => {
        tagIds.push(tag.value);
      });
      query = `${query}&sTag=${tagIds}`;
    }
    if (serviceCat && serviceCat !== "0") {
      query = `${query}&sCat=${serviceCat}`;
    }
    if (values.rinkName) {
      query = `${query}&rName=${values.rinkName}`;
    }
    if (values.customizeWhen) {
      query = `${query}&cWhen=${values.customizeWhen}`;
    }
    if (values.customizePayNow) {
      query = `${query}&cPayNow=${values.customizePayNow}`;
    }
    for (const key in hideValues) {
      if (hideValues[key]) {
        query = `${query}&${key}=${hideValues[key]}`;
      }
    }
    console.log("query", query);
    return query;
  };

  const handleHideChanges = (name, value) => {
    const values = JSON.parse(JSON.stringify(hideValues));
    values[name] = value;
    console.log('handleHideChanges', values)
    setHideValues(values);
  };

  const handleCustomPluginUrl = async () => {
    if (formRef && formRef.current) {
      let values = formRef.current.values;

      setIsSaveBtnLoading(true);
      try {
        let response = await Asf.user.createCustomPluginUrl(values);
        console.log("API response", response);
        setIsSaveBtnLoading(false);
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "success",
        });
        getCustomPluginUrl();
        // navigate("/app/plugin");
      } catch (error) {
        setIsSaveBtnLoading(false);
        return error;
      }
    }

  };

  const updateCustomPlugin = async (values) => {
    values.hideFullPayment = hideValues.fullPaymentFlag;
    values.hideDescription = hideValues.hDes;
    values.hideLocation = hideValues.hLocation;
    values.hideServiceCategory = hideValues.hCat;
    values.hideShowMoreDes = hideValues.sMore;
    values.hideTag = hideValues.hTag;
    values.hideVideo = hideValues.hVid;
    values.hideTop = hideValues.hTop;
    values.hideGCTag = hideValues.hGCTag;
    values.planIds = [];
    plans.forEach((p) => {
      values.planIds.push(p.value)
    })
    console.log('serviceCat', serviceCat);
    values.serviceCategory = serviceCat;
    try {
      delete values.pk;
      delete values.sk;
      if (params.pluginId) {
        let response = await Asf.user.updateCustomPluginUrl(values, user.id, params.pluginId);
        console.log("API response", response);
        setIsSaveBtnLoading(false);
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "success",
        });
        getCustomPluginUrl();

      }
    } catch (error) {
      return error
    }

  }
  
  const handleDialogDelete = (plugin) => {
    setPluginId(plugin.pluginId);
    setDeleteDialog(true);
  };
  const handleCancel = () => {
    setDeleteDialog(false);
    console.log(deleteDialog);
  };
  const deletePluginUrl = async (pluginId) => {
    try {
      let response;
      response = await Asf.user.deleteCustomPluginUrl(user.id, pluginId);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "success",
      })
      if (response.status === 200) {
        getCustomPluginUrl();
      }
    } catch (error) {
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
    setDeleteDialog(false);
  };
  return (
    <>
      <Dialog open={deleteDialog} onClose={handleCancel}>
        <DialogContent>
          <DialogContentText>
            <Typography
              color="textSecondary"
              variant="subtitle1"
              fontWeight="Bold"
            >
              Are you sure you want to delete this URL?
            </Typography>
          </DialogContentText>
        </DialogContent>
        <Grid
          container
          direction="row"
          justifyContent="center"
          alignItems="center"
        >
          <Box sx={{ m: 2 }}>
            <Button
              variant="contained"
              onClick={() => setDeleteDialog(false)}
            // size="small"
            // style={{ width: "100px" }}
            >
              Cancel
            </Button>
          </Box>
          <Box>
            <Button
              variant="contained"
              onClick={() => {
                deletePluginUrl(pluginId);
              }}
              color="secondary"
            >
              Delete
            </Button>
          </Box>
        </Grid>
      </Dialog>
      {/* <Spinner show={isLoading} /> */}
      <Grid container spacing={3} {...props}>
        <Grid item lg={12} md={12} xl={12} xs={12}>
          <Formik
            enableReinitialize
            initialValues={initialValues}
            innerRef={formRef}
            // validationSchema={
            //   Yup
            //     .object()
            //     .shape({
            //       name: Yup.string().required('Name is required'),
            //     })
            // }

            onSubmit={async (
              values,
              { setErrors, setStatus, setSubmitting }
            ): Promise<void> => {
              console.log("values", values);
              try {
                setShowPlugin(true);

                setPlugin(`<script defer src="https://plugin.${process.env.REACT_APP_DOMAIN_NAME}"></script>
                <script>
                  var cl;
                  window.onload = function () {
                    cl = new InnoLib.BzLib(
                        "${user.id}",
                        ${outletId},
                        "${values.btnColor}",
                        "${values.btnTextColor}",
                        "${values.btnText}",
                        "${values.top}",
                        "${values.right}"
                    );
                    document.body.appendChild(cl.renderButton());
                  };
                  
                </script>`);
                let planIds = [];
                let cats = [];
                let PWAUrl = process.env.REACT_APP_PWA_URL;
                if (
                  domainName &&
                  domainName === "unitedskates.bookingzone.com" &&
                  PWAUrl.includes("www.prod.bookingzone.com")
                ) {
                  PWAUrl = PWAUrl.replace(
                    "www.prod.bookingzone.com",
                    domainName
                  );
                }
                if (outletInfo) {
                  if (plans && plans.length) {
                    plans.forEach((plan) => {
                      planIds.push(plan.value);
                    });
                  }

                  if (categories && categories.length) {
                    categories.forEach((plan) => {
                      cats.push(plan.value);
                    });
                  }
                  setPluginUrl(
                    `${PWAUrl}/category/bowling/bowlingDetails?outletId=${outletInfo.id
                    }&businessId=${businessId
                    }&country=${outletInfo.address.country}&state=${outletInfo.address.state
                    }&city=${outletInfo.address.city}&mktp=true${planIds.length ? `&planIds=${planIds}` : ""
                    }${getQueryParam(values)}`
                  );
                  setWalkinPluginURL(
                    `${PWAUrl}/category/bowling/bowlingDetails?outletId=${outletInfo.id
                    }&businessId=${businessId
                    }&country=${outletInfo.address.country}&state=${outletInfo.address.state
                    }&city=${outletInfo.address.city}&mktp=true&walkin=true`
                  );
                } else {
                  setPluginUrl(
                    `${PWAUrl}/category/bowling?mktp=true&businessId=${user.id}`
                  );
                  setWalkinPluginURL(``);
                }
                let tagIds = [];
                if (tags && tags.length) {
                  tags.forEach((tag: any) => {
                    tagIds.push(tag.value);
                  });
                }
                let req = values;
                req.planIds = planIds;
                req.outletId = outletInfo.id;
                req.businessId = businessId;
                req.tagIds = tagIds;
                req.serviceCategory = serviceCat;
                req.serviceConfigId = serviceConfigId;
                req.hideVideo = hideValues.hVid ? hideValues.hVid : false;
                req.hideLocation = hideValues.hLocation
                  ? hideValues.hLocation
                  : false;
                req.hideDescription = hideValues.hDes ? hideValues.hDes : false;
                req.hideTop = hideValues.hTop ? hideValues.hTop : false;
                req.hideTag = hideValues.hTag ? hideValues.hTag : false;
                req.hideFullPayment = hideValues.fullPaymentFlag
                  ? hideValues.fullPaymentFlag
                  : false;
                req.hideServiceCategory = hideValues.hCat
                  ? hideValues.hCat
                  : false;
                req.hideShowMoreDes = hideValues.sMore
                  ? hideValues.sMore
                  : false;
                req.customizedLocationName = values.rinkName;
                req.name = values.name;
                req.hideGCTag = hideValues.hGCTag ? hideValues.hGCTag : false;
                setIsBtnLoading(false);
              } catch (error) {
                setTinyUrl("");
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
              values,
              setFieldValue,
            }): JSX.Element => (
              console.log("values", values),
              (
                <form onSubmit={handleSubmit}>
                  <Spinner show={showSpinner} />
                  {isLoading ? (
                    <Skeleton variant="rectangular" width="100%" height={300} />
                  ) : (
                    <>
                      <Card
                        sx={{
                          pb: 4,
                        }}
                      >
                        <CardHeader title={t("plugin.formTitle")} />
                        <Divider />
                        <CardContent>
                          <Grid
                            container
                            spacing={2}
                            sx={{
                              mb: 2,
                              alignItems: "center",
                            }}
                          >
                            <Grid item md={4} xs={4}>
                              <TextField
                                fullWidth
                                label="Outlet Name"
                                onChange={(e) =>
                                  handleSelectOutlet(e.target.value)
                                }
                                select
                                SelectProps={{ native: true }}
                                value={selectedOutletId}
                                variant="outlined"
                              >
                                {user.role === "BIZ" && (
                                  <option key={0} value={0}>
                                    Choose an Outlet
                                  </option>
                                )}
                                {outlets &&
                                  outlets.map((out) => (
                                    <option key={out.id} value={out.id}>
                                      {out.name}
                                    </option>
                                  ))}
                              </TextField>
                            </Grid>
                            <Grid item md={8} xs={8}>
                              <Autocomplete
                                id="tags"
                                multiple
                                options={tagList}
                                getOptionLabel={(option) => option.title}
                                disableCloseOnSelect
                                filterSelectedOptions
                                value={tags}
                                onChange={(e, val) =>
                                  handleSelectChange(`tags`, val)
                                }
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    variant="outlined"
                                    onBlur={handleBlur}
                                    label="Select Tags"
                                    name={`tags`}
                                  />
                                )}
                              />
                              {/* <TextField   fullWidth
      label="Select Tag"
      onChange={(e) => handleTagSelect(e.target.value)}
      select
      SelectProps={{ native: true }}
      // value={outlets}
      variant="outlined"
    >
      <option
        key={0}
        value={0}
      >
        Choose an Tag
      </option>
      {tags && tags.map((tag) => (
        <option
          key={tag.tagId}
          value={tag.tagId}
        >
          {tag.tagName}
        </option>
      ))}
    </TextField> */}
                            </Grid>
                          </Grid>
                          <Grid
                            container
                            spacing={2}
                            sx={{
                              mb: 2,
                            }}
                          >
                            <Grid item md={4} xs={4}>
                              <TextField
                                fullWidth
                                label="Select Service Category"
                                onChange={(e) =>
                                  handleServiceCatSelect(e.target.value)
                                }
                                select
                                SelectProps={{ native: true }}
                                // value={values.serviceCategory}
                                value={selectedServiceCategory}
                                variant="outlined"
                              >
                                <option key={0} value={0}>
                                  Choose an Category
                                </option>
                                {categoryList &&
                                  categoryList.map((serviceCat) => (
                                    <option
                                      key={serviceCat.key}
                                      value={serviceCat.value}
                                    >
                                      {serviceCat.key}
                                    </option>
                                  ))}
                              </TextField>
                            </Grid>
                            <Grid item md={8} xs={8}>
                              <Autocomplete
                                id="plans"
                                multiple
                                options={planList}
                                getOptionLabel={(option) => option.title}
                                disableCloseOnSelect
                                filterSelectedOptions
                                value={plans}
                                onChange={(e, val) =>
                                  handleSelectChange(`plans`, val)
                                }
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    variant="outlined"
                                    onBlur={handleBlur}
                                    label="Select Plans"
                                    name={`plans`}
                                    error={Boolean(
                                      touched.planIds && errors.planIds
                                    )}
                                    helperText={
                                      touched.planIds && errors.planIds
                                    }
                                  />
                                )}
                              />
                            </Grid>
                          </Grid>
                          <Grid
                            container
                            sx={{
                              mb: 2,
                              alignItems: "center",
                            }}
                          >
                            {hideKeys &&
                              hideKeys.map((hide) => (
                                <Grid item md={12} xs={12}>
                                  <FormControlLabel
                                    control={
                                      <Checkbox
                                        onChange={(e) => {
                                          setShowPlugin(false);
                                          handleHideChanges(
                                            hide.name,
                                            e.target.checked
                                          );
                                        }}
                                        name={hide.name}
                                        color="primary"
                                        checked={hideValues[hide.name] ? hideValues[hide.name] : false}
                                      />
                                    }
                                    label={hide.label}
                                  />
                                </Grid>
                              ))}
                          </Grid>
                          <Grid container spacing={4}>
                            <Grid item md={4} xs={4}>
                              <TextField
                                fullWidth
                                label="Location Name"
                                name="rinkName"
                                onChange={(e) => {
                                  setShowPlugin(false);
                                  handleChange(e);
                                }}
                                value={values.rinkName}
                                variant="outlined"
                              />
                            </Grid>
                            <Grid item md={4} xs={4}>
                              <TextField
                                fullWidth
                                label="Cutomized when"
                                name="customizeWhen"
                                onChange={(e) => {
                                  setShowPlugin(false);
                                  handleChange(e);
                                }}
                                value={values.customizeWhen}
                                variant="outlined"
                              />
                            </Grid>
                            <Grid item md={4} xs={4}>
                              <TextField
                                fullWidth
                                label="Cutomized pay now"
                                name="customizePayNow"
                                onChange={(e) => {
                                  setShowPlugin(false);
                                  handleChange(e);
                                }}
                                value={values.customizePayNow}
                                variant="outlined"
                              />
                            </Grid>
                            <Grid item md={4} xs={4}>
                              <TextField
                                error={Boolean(
                                  touched.btnText && errors.btnText
                                )}
                                fullWidth
                                helperText={touched.btnText && errors.btnText}
                                label="Button text"
                                name="btnText"
                                onBlur={handleBlur}
                                onChange={(e) => {
                                  setShowPlugin(false);
                                  handleChange(e);
                                }}
                                value={values.btnText}
                                variant="outlined"
                              />
                            </Grid>
                            <Grid item md={4} xs={4}>
                              <ColorPicker
                                error={Boolean(
                                  touched.btnColor && errors.btnColor
                                )}
                                fullWidth
                                helperText={touched.btnColor && errors.btnColor}
                                label="Button background color"
                                name="btnColor"
                                onBlur={handleBlur}
                                onChange={(color) => {
                                  setShowPlugin(false);
                                  handleChange({
                                    target: {
                                      name: "btnColor",
                                      value: color,
                                    },
                                  });
                                }}
                                // defaultValue={values.btnTextColor}
                                value={values.btnColor}
                                inputProps={{ value: values.btnColor }}
                                autoComplete="off"
                                variant="outlined"
                              />
                            </Grid>
                            <Grid item md={4} xs={4}>
                              <ColorPicker
                                error={Boolean(
                                  touched.btnTextColor && errors.btnTextColor
                                )}
                                fullWidth
                                helperText={
                                  touched.btnTextColor && errors.btnTextColor
                                }
                                label="Button text color"
                                name="btnTextColor"
                                onBlur={handleBlur}
                                onChange={(color) => {
                                  setShowPlugin(false);
                                  handleChange({
                                    target: {
                                      name: "btnTextColor",
                                      value: color,
                                    },
                                  });
                                }}
                                // defaultValue={values.btnTextColor}
                                value={values.btnTextColor}
                                inputProps={{ value: values.btnTextColor }}
                                variant="outlined"
                                autoComplete="off"
                              />
                            </Grid>
                          </Grid>
                          <Typography
                            color="textSecondary"
                            sx={{
                              mb: 2,
                              mt: 3,
                            }}
                            variant="subtitle2"
                          >
                            Button position
                          </Typography>
                          <Grid container spacing={4}>
                            <Grid item md={4} xs={4}>
                              <TextField
                                fullWidth
                                label="Postion"
                                name="position"
                                value="Fixed"
                                variant="outlined"
                              />
                            </Grid>
                            <Grid item md={4} xs={4}>
                              <TextField
                                // error={Boolean((touched.address && touched.address.street) && (errors.address && errors.address.street))}
                                fullWidth
                                // helperText={(touched.address && touched.address.street) && (errors.address && errors.address.street)}
                                label="Top"
                                name="top"
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.top}
                                variant="outlined"
                              />
                            </Grid>
                            <Grid item md={4} xs={4}>
                              <TextField
                                // error={Boolean((touched.address && touched.address.route) && (errors.address && errors.address.route))}
                                fullWidth
                                // helperText={(touched.address && touched.address.route) && (errors.address && errors.address.route)}
                                label="Right"
                                name="right"
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.right}
                                variant="outlined"
                              />
                            </Grid>
                          </Grid>
                          {errors.submit && (
                            <Box sx={{ mt: 3 }}>
                              <FormHelperText error>
                                {errors.submit}
                              </FormHelperText>
                            </Box>
                          )}
                        </CardContent>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            p: 2,
                          }}
                        >
                          <Button
                            color="primary"
                            disabled={isSubmitting}
                            type="submit"
                            onClick={() => setPluginUrlGenerated(true)}
                            variant="contained"
                          >
                            Generate Plugin
                          </Button>
                          {showPlugin ? (
                            <Button
                              color="primary"
                              disabled={isSubmitting}
                              type="button"
                              variant="contained"
                              onClick={copyCodeToClipboard}
                              sx={{
                                ml: 2,
                              }}
                            >
                              Copy Plugin Text
                            </Button>
                          ) : null}
                        </Box>
                        {showPlugin ? (
                          <Box sx={{ m: 2 }}>
                            <Typography
                              color="textSecondary"
                              sx={{
                                mb: 2,
                              }}
                              variant="subtitle2"
                            >
                              {outletId
                                ? "Below plugin is for selected outlet"
                                : "Below plugin is for business"}
                            </Typography>
                            <TextField
                              ref={pluginRef}
                              fullWidth
                              multiline
                              rows={8}
                              label="Injectable plugin"
                              name="plugin"
                              value={plugin || ""}
                              variant="outlined"
                              sx={{
                                mb: 2,
                              }}
                            />
                            <TextField
                              fullWidth
                              multiline
                              rows={3}
                              label="Plugin Redirect URL"
                              name="pluginURL"
                              value={pluginUrl || ""}
                              variant="outlined"
                              sx={{
                                mb: 2,
                              }}
                            />
                            <Grid
                              container
                              sx={{
                                mb: 2,
                              }}
                            >
                              <Grid item md={8}>
                                <TextField
                                  fullWidth
                                  label="Tiny plugin URL"
                                  name="tinyURL"
                                  value={tinyUrl || ""}
                                  variant="outlined"
                                />
                              </Grid>
                              <Grid
                                item
                                md={4}
                                sx={{
                                  display: "flex",
                                  justifyContent: "end",
                                  alignItems: "center",
                                }}
                              >
                                <LoadingButton
                                  color="primary"
                                  disabled={isSubmitting}
                                  size="medium"
                                  type="submit"
                                  variant="contained"
                                  pending={isBtnLoading}
                                  onClick={generateTinyUrl}
                                >
                                  Generate Tiny URL
                                </LoadingButton>
                              </Grid>
                            </Grid>
                            {outletInfo && (
                              <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Walk-in Plugin Redirect URL"
                                name="walkinPluginURL"
                                value={walkinPluginURL || ""}
                                variant="outlined"
                              />
                            )}
                            <Grid
                              container
                              sx={{
                                mb: 2,
                                mt: 2,
                              }}
                            ></Grid>
                          </Box>
                        ) : null}
                      </Card>
                      <Grid item md={12} sx={{ mt: 2 }}>
                        <Card
                          sx={{
                            pb: 4,
                            // mt: 2
                          }}
                        >
                          <Grid
                            container
                            // spacing={2}
                            md={12}
                            sx={{ mt: 2, ml: 2 }}
                          >
                            <Grid item md={6}>
                              <TextField
                                fullWidth
                                label="Name"
                                name="name"
                                disabled={!pluginUrlGenerated && !params.pluginId}
                                onBlur={handleBlur}
                                onChange={handleChange}
                                value={values.name}
                                variant="outlined"
                              />
                            </Grid>
                            <Grid
                              item
                              md={2}
                              sx={{
                                display: "flex",
                                justifyContent: "end",
                                alignItems: "center",
                              }}
                            >
                              {params.pluginId ? (
                                <LoadingButton
                                  color="primary"
                                  disabled={isSubmitting}
                                  // disabled={true}
                                  pending={isSaveBtnLoading}
                                  type="button"
                                  style={{ width: 100, height: 40 }}
                                  onClick={() => updateCustomPlugin(values)}
                                  variant="contained"
                                >
                                  Update
                                </LoadingButton>
                              ) : (
                                <LoadingButton
                                  color="primary"
                                  // disabled={isSubmitting}
                                  disabled={!pluginUrlGenerated}
                                  pending={isSaveBtnLoading}
                                  type="submit"
                                  style={{ width: 100, height: 40 }}
                                  onClick={handleCustomPluginUrl}
                                  variant="contained"
                                >
                                  Save
                                </LoadingButton>
                              )}
                            </Grid>
                          </Grid>
                        </Card>
                      </Grid>
                    </>
                  )}
                </form>
              )
            )}
          </Formik>
        </Grid>
      </Grid>
      <Card sx={{ mt: 2 }}>
        {pluginUrlList && pluginUrlList.length ? (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <Typography variant="subtitle1" fontWeight="Bold">
                    Sr No.
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle1" fontWeight="Bold">
                    Name
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle1" fontWeight="Bold">
                    URL
                  </Typography>
                </TableCell>
                <TableCell></TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableHead>
            {(isLoading && !pluginUrlList) ? (
              <Skeleton variant="rectangular" />
            ) : (
              <TableBody>
                {pluginUrlList && pluginUrlList.length &&
                  pluginUrlList.map((plugin, i) => (
                    <TableRow key={plugin.name}>
                      <TableCell>
                        <Typography variant="subtitle1" fontWeight="Bold">
                          {i + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle1" fontWeight="Bold">
                          {plugin.name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Button
                          target="_blank"
                          href={`${dynamicUrl}/category/bowling/bowlingDetails?businessId=${businessId
                            }&pluginId=${plugin.pluginId}`}
                        >
                          Click here
                        </Button>
                      </TableCell>
                      <TableCell>
                        <Button
                          color="primary"
                          type="button"
                          variant="contained"
                          onClick={() => copyUrlToClipboard(plugin.pluginId)}
                        >
                          Copy Url
                        </Button>
                      </TableCell>
                      <TableCell>
                        <Button
                          component={RouterLink}
                          color="primary"
                          to={`/app/plugin/edit/${plugin.pluginId}`}
                        >
                          <PencilIcon
                            fontSize="medium"
                          // onClick={() =>
                          //   getCustomPluginUrlDetails(plugin.pluginId)
                          // }
                          />
                        </Button>
                        <Button
                          color="secondary"
                          type="button"
                          onClick={() => handleDialogDelete(plugin)}
                        >
                          <DeleteIcon />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            )}
          </Table>
        ) : (
          <>
            {isLoading ? (
              <Skeleton variant="rectangular" width="100%" height={300} />
            ) : (
              <Typography
                variant="h6"
                color="textSecondary"
                sx={{ m: 2, textAlign: "center", mt: 8 }}
              >
                No Custom Plugin URL's are added
              </Typography>
            )}
          </>
        )}
      </Card>
    </>
  );
};

export default PluginSettings;
