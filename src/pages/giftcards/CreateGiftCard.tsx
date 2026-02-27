import {
  Box,
  FormHelperText,
  Card,
  CardContent,
  Container,
  Grid,
  Typography,
  IconButton,
  Button,
  Chip,
  Avatar,
  TextField,
  Autocomplete,
  Divider,
} from "@material-ui/core";
import { LoadingButton } from "@material-ui/lab";
import { Helmet } from "react-helmet-async";
import { Formik } from "formik";
import * as Yup from "yup";
import { FC, useCallback, useState, useRef, useEffect } from "react";
import { useSnackbar } from "notistack";
import { Link as RouterLink, useLocation, useNavigate, useParams } from "react-router-dom";
import useSettings from "../../hooks/useSettings";
import ArrowLeftIcon from "../../icons/ArrowLeft";
import GiftCardSetting from "./GiftCardSetting";
import { Asf } from "../../services";
import TrashIcon from "../../icons/Trash";
import useAuth from "src/hooks/useAuth";
import gtm from "../../lib/gtm";
import UploadDialog from "src/components/common/UploadDialog";
import UploadDialogContent from "./UploadDialogContent";
import Plus from "src/icons/Plus";
import { giftCardPriceJson } from "src/utils/ServicesJson";
import RichEditor from "src/components/common/RichEditor";

const iniValues = {
  title: "",
  description: "",
  richDescription: "",
  imageUrl: "",
  pwaStatus: true,
  serviceItemType: "GIFT_CARD",
  adminStatus: true,
  enableGiftCardPrice: false,
  status: true,
  outletId: [],
  pricing: [
    {
      giftCardPrice: 0,
      buyingPrice: 0,
    },
  ],
  maxperson: 0,
};

const CreateGiftCard = (): any => {
  const { settings } = useSettings();
  const params: any = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const [openUploadDialog, setOpenUploadDialog] = useState<boolean>(false);
  const [giftCardImg, setGiftCardImg] = useState<string>("");
  const [mediaType, setMediaType] = useState("");
  const [uploadImage, setUploadImage] = useState<string>("");
  const [imgUrl, setImagUrl] = useState<string>("");
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [outlets, setOutlets] = useState<any>([]);
  const [outletId, setOutletId] = useState<string>("");
  const [businessId, setBusinessId] = useState<string>("");
  const [updateMedia, setUpdateMedia] = useState(false);
  const [uploadMedia, setUploadMedia] = useState<any>();
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const [price, setPrice] = useState([]);
  const [indexCounter, setIndexCounter] = useState<number>(0);
  const [richError, setRichError] = useState(false);
  const [richText, setRichText] = useState('');
  const { user } = useAuth();
  const [lastBrowsed, setLastBrowsed] = useState({
    mediaType: "",
    uploadImage: "",
    uploadMedia: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    gtm.push({ event: "page_view" });
    console.log("user = ", user);
    getOutlets();
    setPrice(iniValues.pricing);
    if (params.giftcardId) {
      getGiftCardDetails();
      console.log('giftCardImg', giftCardImg);
    }
  }, []);

  const handleOutletChange = (e, bizId?: string) => {
    setOutletId(e);
    setBusinessId(bizId);
  };

  const getOutlets = async (): Promise<void> => {
    // setIsLoading(true);
    let response;
    try {
      if (user.role === "MGR") {
        response = await Asf.user.getManagerOutletList(user.id);
      } else {
        response = await Asf.user.getBusinessOutlets(user.id, true);
      }
      console.log(response);
      let outlets = [];
      if (response.outlets && response.outlets.length) {
        response.outlets.forEach((out) => {
          outlets.push({ name: out.name, id: out.id });
        });
      }
      setOutlets(outlets);
      if (response.outlets.length === 1) {
        const outId = response.outlets[0].id;
        const bizId = response.outlets[0].businessId;
        setBusinessId(bizId);
        handleOutletChange(outId, bizId);
      }
    } catch (error) {
      console.log("Error", error);
    }
    // setIsLoading(false);
  };

  const handleAddprice = (values) => {
    values.pricing.push(giftCardPriceJson);
    setIndexCounter(indexCounter + 1);
  };

  const handleDeletePrice = (values, index) => {
    values.pricing.splice(index, 1);
    setIndexCounter(indexCounter - 1);
  };

  const handleImgSelect = async () => {
    if (mediaType === "image") {
      if (mediaType === lastBrowsed.mediaType) {
        setGiftCardImg(lastBrowsed.uploadImage);
        const res = await Asf.user.getUploadUrl({ fileName: `GIFT_CARDS${new Date().getTime()}.jpg` });
        console.log('uploadUrl', res.uploadUrl);
        setImagUrl(res.targetUrl)
        await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
      } else {
        setGiftCardImg(giftCardImg ? giftCardImg : "");
      }
    } else {
      setGiftCardImg("");
    }
    setUpdateMedia(true);
    initialValues.imageUrl = giftCardImg;
    // setImagUrl(giftCardImg);
    setOpenUploadDialog(false);
  };
  // console.log('giftCardImg',giftCardImg)
  const handleAttachmentUpload = async () => {
    try {
      console.log('mediaType', mediaType)
      if (mediaType === 'image') {
        const res = await Asf.user.getUploadUrl({ fileName: `GIFT_CARDS${new Date().getTime()}.jpg` });
        console.log('uploadUrl', res.uploadUrl);
        await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
      }
    } catch (error) {
      console.log('Error', error);

    }
  }
  const handleCancelClick = () => {
    navigate(`/app/giftcard/list`);
  };

  const getGiftCardDetails = async (): Promise<void> => {
    try {
      let response = await Asf.user.giftCardDetail(user.id, params.giftcardId);
      // setGiftCardDetails(response.giftCardDetails)
      setInitialValues(response.giftCardDetails)
      setGiftCardImg(response.giftCardDetails.imageUrl);
      setMediaType("image");
      setRichText(response.giftCardDetails.richDescription);
      getImage();
    } catch (error) {
      console.log(error)
    }
  }
  console.log('giftCardImg', giftCardImg);

  const onRichChange = (val: any, name: string, handleChange: any) => {
    handleChange({
      target: {
        name: name,
        value: val,
      },
    });
  };

  const handleOutletSelect = (name, value, setFieldValue) => {
    setFieldValue(name, value);
  };

  const getImage = () => {
    if (giftCardImg && mediaType === "image") {
      return (
        <Box
          boxShadow={2}
          sx={{ width: "360px", height: "200px" }}
          borderRadius={1}
        >
          <Avatar variant="rounded" sx={{ width: "100%", height: "200px" }}>
            <img
              src={giftCardImg}
              alt="Gift CardImage"
              style={{ width: "100%", height: "200px" }}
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
          borderColor: "#E0E0E0",
          display: "table-cell",
          textAlign: "center",
          verticalAlign: "middle",
        }}
      >
        <Typography color="textSecondary" variant="subtitle2">
          Upload Image with min dimension of 1024*768
        </Typography>
      </Box>
    );
  };
  // const getGiftCardDetails = async(value):Promise<void> =>{
  //   const response = await Asf.user.giftCardDetail(value.businessId,value.giftCardId);

  // }

  const handlePriceChange = (e: any, i: number, handleChange: any) => {
    handleChange(e);
    handleChange({
      target: {
        name: `pricing.${i}.giftCardPrice`,
        value: e.target.value
      }
    });
  }

  return (
    <>
      <Helmet>
        <title>GiftCard Create</title>
      </Helmet>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={Yup.object().shape({
          title: Yup.string()
            .min(3, "Must be 3 characters or more")
            .required("Required"),
          outletId: Yup.array().min(1, 'Outlets is required'),
          buyingPrice: Yup.number().min(1, "Should not be less than zero")

        })}
        onSubmit={async (
          values,
          { setErrors, setStatus, setSubmitting }
        ): Promise<void> => {
          console.log("values", values);
          let tempValues = values;
          console.log('tempValues', tempValues)
          tempValues.imageUrl = imgUrl;
          if (tempValues.pricing.length) {
            for (let i = 0; i < tempValues.pricing.length; i++) {
              if (tempValues.pricing[i].giftCardPrice === 0) {
                tempValues.pricing[i].giftCardPrice = tempValues.pricing[i].buyingPrice
              }
              if (tempValues.enableGiftCardPrice === false) {
                tempValues.pricing[i].giftCardPrice = tempValues.pricing[i].buyingPrice
              }
            }
          }
          if (values.richDescription !== undefined) {
            var d = document.createElement('div');
            d.innerHTML = values.richDescription;
            var textContent = d.textContent || d.innerText;
            values.description = textContent;
          }
          try {
            let response;
            let req = values;
            req.imageUrl = req.imageUrl !== "" ? req.imageUrl : giftCardImg;
            console.log('iniValues', iniValues);
            console.log('req', req);
            console.log('params', params)
            if (params.giftcardId) {
              response = await Asf.user.updateGiftCard(
                req,
                user.id,
                params.giftcardId);
              // console.log('response',response)
            } else {

              response = await Asf.user.createGiftCard({
                ...req,
                businessId: user.id,
              });
              console.log("response", response);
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
            navigate("/app/giftcard/list");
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
            <Box
              sx={{
                backgroundColor: "background.default",
                minHeight: "100%",
                py: 4,
              }}
            >
              <Container maxWidth={settings.compact ? "xl" : false}>
                <Grid
                  container
                  justifyContent="space-between"
                  spacing={3}
                  sx={{ mb: 1 }}
                >
                  <Grid item>
                    {params.giftcardId ? (
                      <Typography color="textPrimary" variant="h5">
                        Edit giftcard
                      </Typography>
                    ) : (
                      <Typography color="textPrimary" variant="h5">
                        Create a new giftcard
                      </Typography>
                    )}


                  </Grid>
                  <Grid item>
                    <Box sx={{ m: 1 }}>
                      <Button
                        color="primary"
                        type="button"
                        startIcon={<ArrowLeftIcon fontSize="small" />}
                        variant="outlined"
                        onClick={handleCancelClick}
                      >
                        Back
                      </Button>
                    </Box>
                  </Grid>
                </Grid>
                <Card>
                  <CardContent sx={{ p: 2, paddingBottom: 2 }}>
                    <Box sx={{ mt: 1 }}>
                      <FormHelperText>{/* {errors.submit} */}</FormHelperText>
                    </Box>
                    <Box
                      sx={{
                        float: "right",
                      }}
                    >
                      <LoadingButton
                        color="primary"
                        // disabled={isSubmitting}
                        size="medium"
                        type="submit"
                        variant="contained"
                      // pending={isLoading}
                      >
                        {params.giftcardId ? 'Update' : 'Create'}
                      </LoadingButton>
                    </Box>
                    <Grid container spacing={2}>
                      <Grid item md={5}>
                        <Box
                          sx={{
                            width: 360,
                            height: 200,
                          }}
                        >
                          {getImage()}
                        </Box>
                        <Box
                          sx={{
                            my: 2,
                            textAlign: "center",
                            width: 360,
                          }}
                        >
                          <Button
                            variant="text"
                            color="primary"
                            component="span"
                            onClick={() => {
                              setOpenUploadDialog(true);
                            }}
                          >
                            Upload Image
                          </Button>
                        </Box>
                      </Grid>
                      <Grid item md={7}>
                        <TextField
                          autoComplete="off"
                          error={Boolean(touched.title && errors.title)}
                          helperText={touched.title && errors.title}
                          fullWidth
                          label="Title"
                          name="title"
                          onBlur={handleBlur}
                          onChange={handleChange}
                          value={values.title}
                          variant="outlined"
                        />
                        <Box sx={{ mt: 2 }}>
                          {/* <QuillEditor
                            placeholder="Description"
                            sx={{ height: 200 }}
                            value={values.richDescription}
                            name="richDescription"
                            onChange={(val: any) =>
                              onRichChange(val, "richDescription", handleChange)
                            }
                          // onChange={handleChange}
                          /> */}
                          <RichEditor onChange={(content: any) => onRichChange(content, "richDescription", handleChange)} content={richText} setContent={(val) => setRichText(val)} error={richError} setError={(err) => (setRichError(err))} />
                        </Box>
                      </Grid>
                    </Grid>
                    <GiftCardSetting
                      values={values}
                      handleChange={handleChange}
                    />
                    <Divider sx={{ mt: 3 }} />
                    <UploadDialog
                      cancelText="Cancel"
                      okText="Upload"
                      open={openUploadDialog}
                      title="Choose Format"
                      handleClose={() => {
                        setUpdateMedia(false);
                        setOpenUploadDialog(false);
                      }}
                      handleOk={handleImgSelect}
                    >
                      <UploadDialogContent
                        setUploadImage={setUploadImage}
                        setUploadMedia={setUploadMedia}
                        setMediaType={setMediaType}
                        mediaType={mediaType}
                        values={values.imageUrl}
                        giftCardImgProp={giftCardImg}
                        // fullBuyNowImage={fullgiftCardImg}
                        handleChange={handleChange}
                        setLastBrowsed={setLastBrowsed}
                        lastBrowsed={lastBrowsed}
                        showFullImage={true}
                      />
                    </UploadDialog>
                    <Grid item md={6}>
                      <Box sx={{ mt: 2 }}>
                        <Typography
                          color="textPrimary"
                          sx={{
                            my: 2,
                          }}
                          fontSize="sm"
                          variant="subtitle2"
                        >
                          Select Outlets
                        </Typography>
                      </Box>
                      {/* {outlets && outlets.map((value,i)=>(   */}
                      <Autocomplete
                        id="outlets"
                        multiple
                        options={outlets}
                        getOptionLabel={(option) => option.name}
                        disableCloseOnSelect
                        filterSelectedOptions
                        value={values.outletId}
                        onChange={(e, value) =>
                          handleOutletSelect(`outletId`, value, setFieldValue)
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            variant="outlined"
                            onBlur={handleBlur}
                            label="Select Outlets"
                            name={`outletId`}
                            error={Boolean(touched.outletId && errors.outletId)}
                            helperText={touched.outletId && errors.outletId}
                          />
                        )}
                      />
                      {/* // ))} */}

                      {/* <Box sx={{ mt: 4 }}>
                        <Typography
                          color="textPrimary"
                          sx={{
                            my: 2,
                          }}
                          fontSize="sm"
                          variant="subtitle2"
                        >
                          Select Outlets
                        </Typography>
                      </Box>
                      <Box sx={{ mt: 2 }}>
                        <TextField
                          fullWidth
                          label="Select Outlets"
                          onChange={(e) => handleOutletChange(e.target.value)}
                          select
                          SelectProps={{ native: true }}
                          value={outletId}
                          variant="outlined"
                        >
                          <option key={0} value={0}>
                            Choose an Outlet
                          </option>
                          {outlets &&
                            outlets.map((out) => (
                              <option key={out.id} value={out.id}>
                                {out.name}
                              </option>
                            ))}
                        </TextField>
                      </Box> */}
                    </Grid>
                    <Grid container spacing={2}>
                      <Grid item md={12}>
                        <Box sx={{ mt: 4 }}>
                          <Typography color="textPrimary" variant="subtitle2">
                            Add Price For Gift Cards
                          </Typography>
                        </Box>
                      </Grid>
                      {values.pricing &&
                        values.pricing.map((items, j) => (
                          <Grid
                            container
                            md={12}
                            spacing={2}
                            sx={{ ml: "2px" }}
                          >
                            <Grid item md={2}>
                              <TextField
                                fullWidth
                                onChange={handleChange}
                                type="number"
                                label="Buying Price"
                                variant="outlined"
                                value={items.buyingPrice}
                                name={`pricing.${j}.buyingPrice`}
                                sx={{ mt: 2 }}
                              />
                            </Grid>
                            <Grid item md={2}>
                              <TextField
                                fullWidth
                                type="number"
                                label="Gift Card Value"
                                onChange={handleChange}
                                value={values.enableGiftCardPrice ? items.giftCardPrice : items.buyingPrice}
                                variant="outlined"
                                disabled={values.enableGiftCardPrice ? false : true}
                                name={`pricing.${j}.giftCardPrice`}
                                sx={{ mt: 2 }}
                              />
                            </Grid>
                            {j !== 0 ? (
                              <Grid item md={2} sx={{ px: 0, mx: 0 }}>
                                <IconButton
                                  sx={{ mt: 2 }}
                                  onClick={() => handleDeletePrice(values, j)}
                                  color="secondary"
                                >
                                  <TrashIcon fontSize="medium" />
                                </IconButton>
                              </Grid>
                            ) : (
                              <Grid item md={2}>
                                <Button
                                  color="primary"
                                  size="small"
                                  variant="contained"
                                  type="button"
                                  startIcon={<Plus />}
                                  onClick={() => handleAddprice(values)}
                                  sx={{
                                    ml: 2,
                                    mt: 3,
                                  }}
                                >
                                  Add Price
                                </Button>
                              </Grid>
                            )}
                          </Grid>
                        ))}
                    </Grid>
                    {/* <Grid container spacing={2}>
                      <Grid item md={4}>
                        <Box sx={{ mt: 4 }}>
                          <TextField
                            fullWidth
                            label="Max Person to Send"
                            name="maxperson"
                            type="number"
                            onChange={handleChange}
                            value={values.maxperson}
                            variant="outlined"
                          />
                        </Box>
                      </Grid>
                    </Grid> */}
                  </CardContent>
                </Card>
              </Container>
            </Box>
          </form>
        )}
      </Formik>
    </>
  );
};
export default CreateGiftCard;