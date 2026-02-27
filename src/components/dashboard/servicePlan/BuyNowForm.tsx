import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'src/store';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import Iframe from 'react-iframe';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import * as Yup from 'yup';
import { Formik, useFormikContext } from 'formik';
import { useSnackbar } from 'notistack';
import {
  Box,
  Button,
  Card,
  CardContent,
  FormHelperText,
  Grid,
  TextField,
  Typography,
  Avatar,
  IconButton,
  FormControlLabel,
  Checkbox,
  Divider
} from '@material-ui/core';
import { ConfirmDialog, ConfirmDialogNew, Spinner } from 'src/components/common';
import { useParams } from 'react-router';
import UploadDialog from 'src/components/common/UploadDialog';
import PlusIcon from '../../../icons/Plus';
import TrashIcon from '../../../icons/Trash';
import { bookingJson, processingFeeJson, depositDetailsJson, reservationJson } from '../../../utils/ServicesJson';
import { Asf } from '../../../services';
import UploadDialogContent from './UploadDialogContent';
import ScheduleForm from './ScheduleForm';
import { LoadingButton } from '@material-ui/lab';
import WaiverForm from './WaiverForm';
import { Utils } from 'src/services/Utils'
import { buyNowFormValues, defaultWaiver, frontDeskWaiver, gameCardItemsJson, postStartTimeWindow, questionItemJson, timeInAdv } from '../../../utils/InitialValues';
import BuyNowSettings from './BuyNowSettings';
import { defaultRegion, questionsInt, scheduleType } from 'src/constants';
import QuestionForm from './QuestionForm';
import Accounting from './accounting/Accounting';
import { setAccountDetails, setPlanUpdate, setScheduleIds } from 'src/slices/accounting';
import { setSchedule, setIsEdit, setNewPlan, setOutletRegion, setIndex, setBuyNowErrors, setScheduleUpdate, setBuyNowUpdate, setMaxIndex, setType, setScheduleTypeIndex, clearSingleDateChanges } from "src/slices/serviceItem";
import RichEditor from 'src/components/common/RichEditor';
import { getAccountingGuestPurchaseDetails, handleFormValidation, handleScheduleRedux, updateScheduleAccounting } from './BuyNowUtils';
import LoadingDialog from 'src/components/common/LoadingDialog';
import { convertReservationTimes } from './BuyNowUtils';

const iniValues = buyNowFormValues;
const sandboxId = "bz-763830be-2e26-47d2-8925-6f51742595e2";

interface BuyNowFormProps {
  serviceDetail?: any;
  planDetail?: any;
  venueList?: any;
  region?: string;
  addonList?: any;
}

const BuyNowForm: FC<BuyNowFormProps> = (props: BuyNowFormProps) => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const params = useParams();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { accountDetails, isPlanUpdate, scheduleIds } = useSelector((state) => state.acc);
  const { sameTimeFrameValidation, isNewPlan, type, index, frequencyError, buyNowErrors, scheduleUpdate, buyNowUpdate, isEdit, maxIndex, outletRegion } = useSelector((state) => state.serviceItem);
  const [selectedSchedule, setSelectedSchedule] = useState(0);
  const [days, setDays] = useState([]);
  const formik = useFormikContext();
  const [initialValues, setInitialValues] = useState(iniValues);
  const [buyNowImg, setBuyNowImage] = useState<string>('');
  const [fullBuyNowImg, setFullBuyNowImage] = useState<string>('');
  // const [timeError, setTimeError] = useState<boolean>(false);
  const [buyNowVideo, setBuyNowVideo] = useState<string>('');
  const [uploadImage, setUploadImage] = useState<string>('');
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [mediaType, setMediaType] = useState('video');
  const [uploadMedia, setUploadMedia] = useState<string>('');
  const [serviceItemType, setServiceItemType] = useState('');
  const [openUploadDialog, setOpenUploadDialog] = useState<boolean>(false);
  const [detail, setDetail] = useState<any>({});
  const { serviceDetail, planDetail, venueList, region, addonList } = props;
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsgs, setErrorMsgs] = useState({});
  const [richText, setRichText] = useState('');
  const [topRichText, setTopRichText] = useState('');
  const [richError, setRichError] = useState(false);
  const formRef = useRef(null);
  const [isSlotSetting, setIsSlotSetting] = useState(false);
  const [lastBrowsed, setLastBrowsed] = useState({
    mediaType: '',
    uploadImage: '',
    uploadMedia: ''
  });
  const [updateMedia, setUpdateMedia] = useState(false);
  const [slotError, setSlotError] = useState<any[]>([]);
  const [isScheduleLoading, setScheduleLoading] = useState(false);
  const [isSavingSchedule, setSavingSchedule] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<any>([]);
  const [scheduleOperation, setScheduleOperation] = useState<'fetch' | 'create' | 'update' | 'save' | 'delete' | ''>('');

  var isUpdateRequired = false;
  console.log('plandetail = ', planDetail);
  console.log('total formError: ', JSON.stringify(formRef.current?.errors));
  console.log('buynowupdate: ', buyNowUpdate);
  console.log('maxIndex: ', maxIndex);

  useEffect(() => {
    dispatch(setOutletRegion(region ? region : defaultRegion));
    dispatch(setIndex(0));
    // clear single-date changes only when BuyNow form unmounts
    return () => {
      dispatch(clearSingleDateChanges());
    }
  }, []);

  const setUsedDays = (planDetails) => {
    const newdays = [];
    if (planDetails.serviceItemType === 'BUY_NOW') {
      planDetails.schedules.forEach((schedule) => {
        newdays.push(...schedule.days);
      });
      setDays(newdays);
    }
  };

  const checkId = (data: any, type: string, isUpdate?: boolean) => {
    let isUpdateRq = isUpdate ? isUpdate : false;
    const tempData = Utils.copy(data);

    if (type === 'reservation') {
      const game = tempData.pricePerGame.map((slot: any) => {
        if (!slot.id) {
          isUpdateRq = true;
          return { ...slot, id: Utils.getuuId() };
        }
        return slot;
      });
      tempData.pricePerGame = game;

      const hour = tempData.pricePerHours.map((slot: any) => {
        if (!slot.id) {
          isUpdateRq = true;
          return { ...slot, id: Utils.getuuId() };
        }
        return slot;
      });
      tempData.pricePerHours = hour;

      const person = tempData.pricePerPerson.map((slot: any) => {
        if (!slot.id) {
          isUpdateRq = true;
          return { ...slot, id: Utils.getuuId() };
        }
        return slot;
      });
      tempData.pricePerPerson = person;
    } else if (type === 'saleitem') {
      const updatedItems = tempData.map((item: any) => {
        if (!item.id) {
          isUpdateRq = true;
          return { ...item, id: Utils.getuuId() };
        }
        return item;
      });
      return updatedItems;
    }

    isUpdateRequired = isUpdateRq;
    return tempData;
  };

  const handleScheduleMaxIndex = (planData: any) => {
    const ini = Utils.copy(planData);

    // Sorting schedules by scheduleIndex
    ini.schedules.sort((a, b) => a.scheduleIndex - b.scheduleIndex);

    // Assigning schedule indexes if not already present
    if (ini.schedules[0].scheduleIndex === undefined) {
      ini.schedules.map((sch, schInd) => {
        sch.scheduleIndex = schInd;
      });
    }

    // Find the maximum scheduleIndex & store in redux
    const maxScheduleIndex = ini.schedules.reduce((max, obj) => {
      return Math.max(max, obj.scheduleIndex);
    }, Number.NEGATIVE_INFINITY);
    dispatch(setMaxIndex(maxScheduleIndex));
    console.log("buynow maxindex: ", maxScheduleIndex);

    return ini;
  };

  useEffect(() => {
    if (planDetail) {
      setDetail({
        businessId: planDetail.businessId,
        edit: true,
        isCopied: "",
        outletId: planDetail.outletId,
        region: region,
        serviceConfigId: planDetail.serviceConfigId,
        serviceId: "BOWLING",
        serviceItemType: "BUY_NOW"
      })
      let temp = Utils.copy(planDetail);
      if (temp.newSchedule) {
        temp = Utils.copy(handleScheduleMaxIndex(planDetail));
      }
      dispatch(setIsEdit(true));
      if (planDetail.newSchedule) {
        dispatch(setNewPlan(true));
        if (planDetail.schedules && planDetail.schedules.length) {
          let accountingUpdate = false;
          if (!planDetail.schedules[0].accountingDataSet || (planDetail.schedules[0].accountingDataSet && !planDetail.schedules[0].accountingDataSet.length)) {
            accountingUpdate = true;
          }
          fetchScheduleData(planDetail, 0, accountingUpdate);
        }
      } else {
        let newScheduleData = [];
        if (temp.postStartTimeWindow === undefined) {
          temp.postStartTimeWindow = postStartTimeWindow;
        }
        temp.schedules && temp.schedules.map((oneSch) => {
          if (!oneSch.dateRange) {
            let dateRange = oneSch;
            oneSch = {
              startDate: dateRange.startDate,
              endDate: dateRange.endDate,
              dateRange: [dateRange],
              days: dateRange.days,
              isSingleDates: false,
              singleDates: [{
                dates: [{ date: new Date(), name: "" }]
              }]
            }
            oneSch.dateRange[0].isActive = true;
          }
          let sch = oneSch.dateRange[0];
          sch.isActive = true;
          if (!sch.venueDetail) {
            sch.venueDetail = [bookingJson];
          }
          if (!sch.perHourAsGuest) {
            sch.perHourAsGuest = 'guest';
          }
          if (sch.minMaxGuestStatus === undefined && sch.pricesStatus === undefined) {
            sch.minMaxGuestStatus = true;
            sch.pricesStatus = true;
          }
          if (!sch.waitDepositDetails) {
            sch.waitDepositDetails = depositDetailsJson;
          }
          if (!sch.bookingDepositDetails) {
            sch.bookingDepositDetails = depositDetailsJson;
          }
          if (temp.gameCardStatus === undefined) {
            sch.gameCardItems = [gameCardItemsJson];
            sch.showGameCard = false;
          } else if (temp.gameCardStatus !== undefined && sch.showGameCard === undefined && sch.gameCardItems && sch.gameCardItems.length && sch.gameCardItems[0].id) {
            sch.showGameCard = true;
          }
          if (temp.packageStatus && sch.guestPerPackage === undefined) {
            sch.guestPerPackage = sch.maxGuest;
          }
          if (temp.packageStatus && sch.maxPackageAllowed === undefined) {
            sch.maxPackageAllowed = 1;
          }
          sch.reservationSlots && sch.reservationSlots.map((reser, index) => {
            if (!reser.pricePerPerson || !sch.perPerson) {
              reser.pricePerPerson = reservationJson.pricePerPerson;
              sch.perPerson = {
                visible: false,
                description: ''
              };
              sch.personTypes = ['Per Person'];
            }
            if (temp.sessionStatus && reser.musicDes === undefined) {
              reser.musicDes = '';
            }
            if (sch.perHour && sch.perHour.visible) {
              reser.pricePerHours.map((pph: any) => {
                if (pph.items === undefined) {
                  reser.pricePerHours = reservationJson.pricePerHours;
                }
              });
            }
            if (temp.gameCardStatus === undefined) {
              reser.pricePerHours.map((pph: any) => {
                pph.gcItems = [];
              });
              reser.pricePerGame.map((pph: any) => {
                pph.gcItems = [];
              });
              reser.pricePerPerson.map((ppp: any) => {
                ppp.timeFrame.map((tf: any) => {
                  tf.gcItems = [];
                });
              });
            }
            // Check for id in guest and item
            const updatedReser = checkId(reser, 'reservation');
            console.log('reser returned after adding ids', updatedReser);

            // Update the original reservationSlots array
            sch.reservationSlots[index] = updatedReser;
          });

          // check for id in purchase items
          sch = { ...sch, purchaseItems: checkId(sch.purchaseItems, 'saleitem', isUpdateRequired) };
          // sch.purchaseItems = checkId(sch.purchaseItems, 'saleitem', isUpdateRequired);
          oneSch = Utils.copy(oneSch);
          oneSch.dateRange[0] = { ...sch };
          dispatch(setNewPlan(true));
          newScheduleData.push(oneSch);
        })
        temp.schedules = newScheduleData;
        if (temp.pwaStatus === undefined && temp.adminStatus === undefined) {
          temp.pwaStatus = true;
          temp.adminStatus = true;
        }
        if (temp.walkinStatus === undefined) {
          temp.walkinStatus = false;
        }
        if (temp.waiverStatus === undefined || temp.waiver === undefined) {
          temp.waiverStatus = false;
          temp.waiver = defaultWaiver;
        } else if (!temp.waiver.url && !Array.isArray(temp.waiver)) {
          temp.waiver = defaultWaiver;
        } else if (temp.waiver && temp.waiver.url) {
          const newW = [...defaultWaiver];
          newW[2] = { ...newW[2], title: temp.waiver.title, url: temp.waiver.url, status: true }
          temp.waiver = newW;
        } else if (temp.waiver && temp.waiver.length === 3) {
          temp.waiver = [...temp.waiver, ...frontDeskWaiver];
        }
        if (temp.richDescription === undefined && temp.description) {
          temp.richDescription = `<p>${temp.description}</p>`;
        }
        if (temp.enableTopEditor === undefined) {
          temp.enableTopEditor = false;
          temp.topDescription = "";
          temp.topRichDescription = "";
        }
        if (temp.processingFeeDetails === undefined || temp.processingFeeDetails.details === undefined) {
          temp.processingFeeDetails = processingFeeJson;
        }
        if (temp.adminAutoAssignStatus === undefined || temp.autoLaneAssignStatus || temp.autoAssign) {
          if (temp.autoLaneAssignStatus) {
            delete temp.autoLaneAssignStatus;
          } else if (temp.autoAssign) {
            delete temp.autoAssign;
          }
          temp.adminAutoAssignStatus = true;
          temp.pwaAutoAssignStatus = true;
        }
        if (temp.gameCardStatus === undefined) {
          temp.gameCardStatus = false
        }
        if (temp.minimumTimeAdvance === undefined) {
          temp.minimumTimeAdvance = timeInAdv;
          temp.maximumTimeAdvance = timeInAdv;
        }
        if (!temp.guestReport) {
          temp.guestReport = {
            key: 'guest_report',
            name: 'Report ID',
            status: false,
            title: '',
            url: ''
          }
        }
        if (!temp.guestReport2) {
          temp.guestReport2 = {
            key: 'guest_report_second',
            name: 'Second Report ID',
            status: false,
            title: '',
            url: ''
          }
        }
        if (!temp.guestListReport) {
          temp.guestListReport = {
            key: 'guest_List_report',
            name: 'Guest List Report ID',
            status: false,
            title: '',
            url: ''
          }
        }
        if (temp.questions === undefined || temp.questions.details === undefined) {
          temp.questions = { details: [questionItemJson] };
        } else if (temp.questions.details.length === 1 && temp.questions.details[0].showinPWA === undefined) {
          temp.questions.details.map((qItem) => {
            qItem.showinPWA = false;
          })
        }

        if (!temp.schedules[0].accountingDataSet) {
          temp = getAccountingGuestPurchaseDetails(temp);
        }

        setInitialValues(temp);
      }
      setRichText(temp.richDescription);
      setTopRichText(temp.topRichDescription);
      if (temp.imageUrl) {
        setBuyNowImage(temp.imageUrl);
        setFullBuyNowImage('');
      } else if (temp.fullImageUrl) {
        setBuyNowImage('');
        setFullBuyNowImage(temp.fullImageUrl);
      }
      setBuyNowVideo(temp.videoUrl);
      if (temp.videoUrl) {
        setMediaType('video');
      } else if (temp.imageUrl) {
        setMediaType('image');
      } else if (temp.fullImageUrl) {
        setMediaType('fullImage');
      }
      setUsedDays(temp);
      setServiceItemType(temp?.serviceItemType);
    } else if (serviceDetail.outletId) {
      setDetail(serviceDetail);
      Asf.storage.sessionStore('serviceDetail', serviceDetail);
      console.log('serviceDetail buynow = ', serviceDetail);
      console.log('outlet id = ', serviceDetail.outletId);
      setServiceItemType(serviceDetail.serviceItemType);
      dispatch(setNewPlan(true));
      dispatch(setSchedule(iniValues.schedules[0]));
      dispatch(setIndex(0));
    } else {
      const data = Asf.storage.sessionRetrieve('serviceDetail');
      if (data) {
        setDetail(data);
      }
      dispatch(setNewPlan(true));
    }

  }, [serviceDetail, planDetail]);

  const handleTimePickerError = (error) => {
    setErrorMsgs(error);
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    if (formik) {
      formik.resetForm();
    } else {
      formRef.current?.resetForm();
    }
    setInitialValues(iniValues);
    setBuyNowImage('');
    setFullBuyNowImage('');
    setBuyNowVideo('');
    setDays([]);
    setSelectedSchedule(0);
  };

  const handleCancel = () => {
    if (openDialog) {
      setOpenDialog(false);
      console.log(params.outletId);
      navigate(`/app/outlets/${params.outletId}/service`, {
        state: {
          edit: true,
          detail: serviceDetail
        }
      });
    } else if (openUploadDialog) {
      setOpenUploadDialog(false);
    }
  };

  // update the change the in form and update redux to alert user
  const handleScheduleReduxUpdate = (schIndex: number, values: any) => {
    if (isEdit && planDetail.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, schIndex)));
    }
  };

  const handleSelectChange = (value, reason, option, values?: any) => {
    let d = days;
    if (reason === 'remove-option') {
      d = d.filter((day) => day.value !== option.value);
      setDays([...d]);
    } else if (reason === 'clear') {
      setDays([]);
    } else {
      setDays([...d, ...value]);
      // setDays(d);
    }
    handleScheduleReduxUpdate(index, values);
  };

  const handleAdd = (values, type, index, custType?: string, custTypeIndex?: number, newReser?: any, i?: number) => {
    const ini = values;
    if (formRef && formRef.current) {
      const formikValie = formRef.current.values;
      console.log('formikValie', formikValie);
    }
    switch (type) {
      case 'customerType':
        ini.schedules[index].reservationSlots.forEach((re) => {
          if ((custTypeIndex === 0 || custTypeIndex) && custTypeIndex !== undefined) {
            re.pricePerGame[custTypeIndex] = { ...re.pricePerGame[custTypeIndex], type: custType };
          } else {
            re.pricePerGame.push({
              id: Utils.getuuId(),
              type: custType,
              price: '',
              items: [],
              currencySymbol: '$',

            });
          }
        });
        setInitialValues(ini);
        break;
      case 'personType':
        ini.schedules[index].reservationSlots.forEach((re) => {
          if ((custTypeIndex === 0 || custTypeIndex) && custTypeIndex !== undefined) {
            re.pricePerPerson[custTypeIndex] = { ...re.pricePerPerson[custTypeIndex], type: custType };
          } else {
            re.pricePerPerson.push({
              type: custType,
              id: Utils.getuuId(),
              timeFrame: [{
                time: '',
                price: '',
                items: [],
                currencySymbol: '$'
              }]
            });
          }
        });
        setInitialValues(ini);
        break;
      case 'personTypeTime':
        ini.schedules[index].reservationSlots[i] && ini.schedules[index].reservationSlots[i].pricePerPerson[custTypeIndex].timeFrame.push({
          time: '',
          price: '',
          items: [],
          currencySymbol: '$'
        });
        setInitialValues(ini);
        break;
      case 'booking':
        ini.schedules[index].venueDetail.push(bookingJson);
        setInitialValues(ini);
        break;
      default:
        break;
    }
  };

  const handleDelete = (values, deleteType, index, j?: any, k?: number, i?: number) => {
    let ini = Utils.copy(values);
    if (formRef && formRef.current) {
      const formikValie = formRef.current.values;
      console.log('formikValie', formikValie);
    }
    switch (deleteType) {
      case 'customerType':
        ini.schedules[index].reservationSlots.forEach((re) => {
          re.pricePerGame.splice(j, 1);
        });
        setInitialValues(ini);
        break;
      case 'personType':
        ini.schedules[index].reservationSlots.forEach((re) => {
          console.log('index', j);
          re.pricePerPerson.splice(j, 1);
        });
        setInitialValues(ini);
        break;
      case 'personTypeTime':
        console.log('index', j);
        ini.schedules[index].reservationSlots[i] && ini.schedules[index].reservationSlots[i].pricePerPerson[j].timeFrame.splice(k, 1);
        setInitialValues(ini);
        break;
      case 'booking':
        if (ini.schedules[index].dateRange && type === scheduleType.date) {
          ini.schedules[index].dateRange[k].venueDetail.splice(j, 1);
        } else if (ini.schedules[index].isSingleDates && ini.schedules[index].singleDates && type === scheduleType.single) {
          ini.schedules[index].singleDates[k].venueDetail.splice(j, 1);
        } else {
          ini.schedules[index].venueDetail.splice(j, 1);
        }
        setInitialValues(ini);
        handleScheduleReduxUpdate(index, values); //delete venue detail and update not working
        break;
      default:
        break;
    }
  };

  const handleImgSelect = () => {
    setFullBuyNowImage('');
    setBuyNowVideo(buyNowVideo ? buyNowVideo : '');
    if (mediaType === 'image') {
      if (mediaType === lastBrowsed.mediaType) {
        setBuyNowImage(lastBrowsed.uploadMedia);
      } else {
        setBuyNowImage(buyNowImg ? buyNowImg : '');
      }
    } else if (mediaType === 'video') {
      if (mediaType === lastBrowsed.mediaType) {
        setBuyNowVideo(lastBrowsed.uploadMedia);
      } else {
        setBuyNowVideo(buyNowVideo ? buyNowVideo : '');
      }
    } else if (mediaType === 'fullImage') {
      setBuyNowImage('');
      setBuyNowVideo(buyNowVideo ? buyNowVideo : '');
      if (mediaType === lastBrowsed.mediaType) {
        setFullBuyNowImage(lastBrowsed.uploadMedia);
      } else {
        setFullBuyNowImage(fullBuyNowImg ? fullBuyNowImg : '');
      }
    } else {
      setBuyNowImage('');
      setFullBuyNowImage('');
    }
    setUpdateMedia(true);
    if (isEdit && planDetail.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
    setOpenUploadDialog(false);
  };

  const getImage = () => {
    if (buyNowVideo && mediaType === 'video') {
      return (
        <Box
          boxShadow={2}
          sx={{ width: '360px', height: '200px' }}
        >
          <Iframe
            url={buyNowVideo}
            width="360px"
            height="200px"
          />
        </Box>
      );
    } if ((buyNowImg || fullBuyNowImg) && (mediaType === 'image' || mediaType === 'fullImage')) {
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
              src={buyNowImg && mediaType === 'image' ? buyNowImg : fullBuyNowImg}
              alt="Buy Now"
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
          Upload Image with min dimension of 1024*768
        </Typography>
      </Box>
    );
  };

  const handleUpdatePlan = async (planDetail: any) => {
    let response;
    try {
      if (planDetail.id && planDetail.serviceItemType === 'BUY_NOW') {
        response = await Asf.user.updateServiceItemPlan(planDetail, planDetail.outletId, planDetail.id);
      }
    } catch (error) {
      console.log('error in plan update: ', error);
    }
  };

  const handleAddBuyNowPlan = async (values: any, setStatus, setSubmitting, setErrors) => {
    try {
      let response;
      console.log('formRef', formRef);
      if (!values.id) {
        if (serviceItemType === 'BUY_NOW') {
          console.log("values", { ...detail, ...values });
          // if new schedule type plan, remove schedules from data, as no longer needed
          let newValues = Utils.copy(values);
          newValues = { ...detail, ...newValues };
          // if ((process.env.REACT_APP_API_DEV_URL.includes('prod') && detail.outletId === sandboxId) || process.env.REACT_APP_API_DEV_URL.includes('dev') || process.env.REACT_APP_API_DEV_URL.includes('test')) {
          //   newValues.schedules = [];
          // }
          newValues.schedules = [];
          response = await Asf.user.addBuyNowPlan(newValues);
        } else {
          response = await Asf.user.addPartyEventPlan({ ...detail, ...values });
        }
        if (response.id) {
          localStorage.setItem("planListIndex", response.id);
        }
        // Schedule create API on plan create
        if (response && response.id) {
          // && ((process.env.REACT_APP_API_DEV_URL.includes('prod') && detail.outletId === sandboxId) || process.env.REACT_APP_API_DEV_URL.includes('dev') || process.env.REACT_APP_API_DEV_URL.includes('test'))) {
          setScheduleOperation('create');
          setScheduleLoading(true);
          await handleSaveSchedule(values, "create", response.id);
        }
        // Schedule create API on plan create

        // Accounting create API on plan create
        if (accountDetails && Object.keys(accountDetails).length) {
          const accountingValues = Utils.copy(accountDetails);
          accountingValues.planId = response.id;
          const accounting = await Asf.user.createServiceAccounting(accountingValues);
          if (accounting && accounting.status && accounting.status === 200 || accounting.status === 201) {
            dispatch(setAccountDetails(accounting.data));
          }
        }
        // Accounting create API on plan create
      } else {
        if (values.sessionStatus === undefined) {
          values.sessionStatus = false;
        }

        // check for any changes at plan level or 1 or more schedule(s) deleted and call plan update API
        if (buyNowUpdate || deleteIndex.length || !values.newSchedule) {

          // if new schedule type plan, remove schedules from data, as no longer needed
          let newValues = Utils.copy(values);
          if (values.id && values.newSchedule) {
            newValues.schedules = [];
            newValues.scheduleDeletedIds = deleteIndex.length ? deleteIndex : undefined;
          } else {
            let schedulesArray = Utils.copy(values.schedules);
            schedulesArray.map((sch, schInd) => {
              sch.scheduleIndex = schInd;
            })
            newValues.schedules = schedulesArray;
          }
          // Update Service Item API call
          response = await Asf.user.updateServiceItemPlan(newValues, values.outletId, values.id);
          if (response && response.status && response.status === 200) {
            enqueueSnackbar(response && response.message, {
              anchorOrigin: {
                horizontal: 'right',
                vertical: 'top'
              },
              variant: 'success'
            });
          }
        }

        // Schedule update API on newSchedule plan update (API call needed once the plan is already updated to the new schedule type)
        if (values.id && values.newSchedule && (scheduleUpdate.isUpdated || scheduleUpdate.isAutoUpdated || isPlanUpdate.isScheduleUpdate)) {
          setScheduleOperation('update');
          setScheduleLoading(true);
          let scheduleReq: any = {};
          let scheduleArray = [];
          if (scheduleUpdate.isUpdated || scheduleUpdate.isAutoUpdated) {
            scheduleUpdate.index.forEach((schIndex: any) => {
              scheduleArray.push(values.schedules[schIndex]);
            })
          }
          // Add schedules from accounting updates
          if (isPlanUpdate.isScheduleUpdate) {
            scheduleIds.forEach((schId) => {
              const schIndex = values.schedules.findIndex((schh) => schh.scheduleId === schId);
              if (schIndex !== -1 && !scheduleArray.some(s => s.scheduleId === schId)) {
                scheduleArray.push(values.schedules[schIndex]);
              }
            })
          }

          scheduleReq.schedules = []
          scheduleReq.schedules = scheduleArray;
          await handleSaveSchedule(scheduleReq, "update", values.id);
        }
        // Schedule update API on newSchedule plan update

        if (isPlanUpdate && isPlanUpdate.isScheduleUpdate && (isPlanUpdate.planId === values.id)) {
          dispatch(setPlanUpdate({ planId: "", isUpdate: false, isScheduleUpdate: false }));
          dispatch(setScheduleIds([]));
        }
        navigate(`/app/outlets/${params.outletId}/service`, {
          state: {
            edit: true,
            detail: serviceDetail
          }
        });
      }
      setStatus({ success: true });
      setSubmitting(false);
      if (isPlanUpdate && values.id && (isPlanUpdate.planId === values.id)) {
        dispatch(setPlanUpdate({ planId: "", isUpdate: false }));
      }
      setScheduleOperation('');
      setScheduleLoading(false);
      setOpenDialog(true);
    } catch (error) {
      console.log('Errors', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
    }
    dispatch(setBuyNowUpdate(false));
    setIsLoading(false);
  };

  const handleAttachmentUpload = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      if (mediaType === 'image' || mediaType === 'fullImage') {
        if (updateMedia && uploadImage && mediaType === lastBrowsed.mediaType) {
          const res = await Asf.user.getUploadUrl({ fileName: `ITM_SERVICES_${new Date().getTime()}.jpg` });
          await Asf.http.uploadAttachment(res.uploadUrl, uploadImage);
          if (mediaType === 'fullImage') {
            handleAddBuyNowPlan({ ...values, videoUrl: buyNowVideo, imageUrl: '', fullImageUrl: res.targetUrl }, setStatus, setSubmitting, setErrors);
          } else {
            handleAddBuyNowPlan({ ...values, videoUrl: buyNowVideo, imageUrl: res.targetUrl, fullImageUrl: '' }, setStatus, setSubmitting, setErrors);
          }
        } else if (updateMedia && !buyNowImg && !fullBuyNowImg) {
          handleAddBuyNowPlan({ ...values, videoUrl: buyNowVideo, imageUrl: '', fullImageUrl: '' }, setStatus, setSubmitting, setErrors);
        } else {
          handleAddBuyNowPlan({ ...values, videoUrl: buyNowVideo }, setStatus, setSubmitting, setErrors);
        }
      } else {
        if (updateMedia && mediaType === lastBrowsed.mediaType) {
          handleAddBuyNowPlan({ ...values, videoUrl: buyNowVideo }, setStatus, setSubmitting, setErrors);
        } else {
          handleAddBuyNowPlan(values, setStatus, setSubmitting, setErrors);
        }
      }
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
      setIsLoading(false);
    }
  };

  const checkForAccounting = (ini: any) => {
    if (ini && ini.title) {
      const schedule = ini.schedules[0].dateRange[0];
      if (ini.title && schedule.perHour.visible || schedule.perGame.visible || schedule.perPerson.visible) {
        return true;
      }
    }

    return false;
  };

  const onRichChange = (content: any, name: string, handleChange: any, values: any) => {
    handleChange({
      target: {
        name: name,
        value: content
      }
    });
    if (name === "richDescription") {
      setInitialValues({ ...values, richDescription: content });
    } else {
      setInitialValues({ ...values, topRichDescription: content });
    }
    if (isEdit && planDetail.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
  }

  const getFloat = (values) => {
    values && values.schedules.map((sch: any, ind: number) => {
      if (isNewPlan) {
        sch.dateRange && sch.dateRange.length && sch.dateRange.map((schedule: any, dateIndex: number) => {
          if (schedule.bookingDepositDetails.refundAmount && (typeof schedule.bookingDepositDetails.refundAmount === 'string')) {
            schedule.bookingDepositDetails.refundAmount = parseFloat(schedule.bookingDepositDetails.refundAmount);
          }
          if (schedule.waitDepositDetails.refundAmount && (typeof schedule.waitDepositDetails.refundAmount === 'string')) {
            schedule.waitDepositDetails.refundAmount = parseFloat(schedule.waitDepositDetails.refundAmount);
          }
        })
        sch.isSingleDates && sch.singleDates && sch.singleDates.length && sch.singleDates.map((schedule: any, dateIndex: number) => {
          if (schedule.bookingDepositDetails.refundAmount && (typeof schedule.bookingDepositDetails.refundAmount === 'string')) {
            schedule.bookingDepositDetails.refundAmount = parseFloat(schedule.bookingDepositDetails.refundAmount);
          }
          if (schedule.waitDepositDetails.refundAmount && (typeof schedule.waitDepositDetails.refundAmount === 'string')) {
            schedule.waitDepositDetails.refundAmount = parseFloat(schedule.waitDepositDetails.refundAmount);
          }
        })
      } else {
        if (sch.bookingDepositDetails.refundAmount && (typeof sch.bookingDepositDetails.refundAmount === 'string')) {
          sch.bookingDepositDetails.refundAmount = parseFloat(sch.bookingDepositDetails.refundAmount);
        }
        if (sch.waitDepositDetails.refundAmount && (typeof sch.waitDepositDetails.refundAmount === 'string')) {
          sch.waitDepositDetails.refundAmount = parseFloat(sch.waitDepositDetails.refundAmount);
        }
      }
    })
    return values;
  };

  const checkPerPersonSlot = (values, setErrors) => {
    let error = true;
    let schedules = values.schedules;
    schedules.forEach((sch, i) => {
      // new loop
      if (isNewPlan) {
        // date range loop
        sch.dateRange && sch.dateRange.length && sch.dateRange.map((schedule: any, dateIndex: number) => {
          schedule.reservationSlots.forEach((reser, j) => {
            reser.pricePerPerson.forEach((pp) => {
              if (pp.isSlotSetting && sch.perPerson && sch.perPerson.visible) {
                pp.timeFrame.map((tf, k) => {
                  if (parseInt(tf.maxGuest) === sch.maxGuestAllowed) {
                    error = false;
                  }
                })
              } else {
                error = false;
              }
            })
          })
        })

        // holiday date loop
        sch.isSingleDates && sch.singleDates && sch.singleDates.length && sch.singleDates.map((schedule: any, dateIndex: number) => {
          schedule.reservationSlots.forEach((reser, j) => {
            reser.pricePerPerson.forEach((pp) => {
              if (pp.isSlotSetting && sch.perPerson && sch.perPerson.visible) {
                pp.timeFrame.map((tf, k) => {
                  if (parseInt(tf.maxGuest) === sch.maxGuestAllowed) {
                    error = false;
                  }
                })
              } else {
                error = false;
              }
            })
          })
        })
      }
      // old plan support
      else {
        sch.reservationSlots.forEach((reser, j) => {
          reser.pricePerPerson.forEach((pp) => {
            if (pp.isSlotSetting && sch.perPerson && sch.perPerson.visible) {
              pp.timeFrame.map((tf, k) => {
                if (parseInt(tf.maxGuest) === sch.maxGuestAllowed) {
                  error = false;
                }
              })
            } else {
              error = false;
            }
          })
        })
      }
    })
    if (slotError.length) {
      slotError.forEach((sl) => {
        if (sl && sl.slot) {
          sl.slot.forEach((slot) => {
            if (slot !== '' && slot !== null) {
              error = true;
            }
          })
        }
      })
      setErrors({ submit: `Something is missing` });
    } else if (error) {
      setErrors({ submit: `Something is missing` });
    }
    return error;
  };

  const handleGameCardId = (vals: any) => {
    const values = Utils.copy(vals);
    values.schedules.map((sch: any) => {
      if (isNewPlan) {
        sch.dateRange && sch.dateRange.length && sch.dateRange.map((schedule: any, dateIndex: number) => {
          schedule.gameCardItems && schedule.gameCardItems.length && schedule.gameCardItems.map((gcItem: any) => {
            if (!gcItem.id) {
              let uuid = uuidv4();
              let uniqueId = `bz-${uuid}`
              gcItem.id = uniqueId;
            }
          })
        })
        sch.isSingleDates && sch.singleDates && sch.singleDates.length && sch.singleDates.map((schedule: any, dateIndex: number) => {
          schedule.gameCardItems && schedule.gameCardItems.length && schedule.gameCardItems.map((gcItem: any) => {
            if (!gcItem.id) {
              let uuid = uuidv4();
              let uniqueId = `bz-${uuid}`
              gcItem.id = uniqueId;
            }
          })
        })
      } else {
        sch.gameCardItems && sch.gameCardItems.length && sch.gameCardItems.map((gcItem: any) => {
          if (!gcItem.id) {
            let uuid = uuidv4();
            let uniqueId = `bz-${uuid}`
            gcItem.id = uniqueId;
          }
        })
      }

    })
    return values;
  };

  // Handle keydown to prevent submission on Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Prevent form submission on Enter key
      e.preventDefault();
    }
  };

  const getSchedule = (schId: string) => {
    const schIndex = initialValues.schedules.findIndex((sch) => sch.scheduleId === schId);
    if (schIndex !== -1) {
      fetchScheduleData(initialValues, schIndex, true);
    } else {
      enqueueSnackbar("Something's wrong, plese refresh", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }

  }

  const fetchScheduleData = async (planDetail: any, schIndex: number, updatePlan?: boolean) => {
    setScheduleOperation('fetch');
    setScheduleLoading(true);
    let response: any = {};
    try {
      if (planDetail.id && planDetail.serviceItemType === 'BUY_NOW') {
        if (planDetail.schedules[schIndex].scheduleId) {
          response = await Asf.user.getSchedule(planDetail.id, planDetail.schedules[schIndex].scheduleId);
        } else if (planDetail.schedules[schIndex].dateRange) { //4258
          response.data = planDetail.schedules[schIndex];
        }
        let ini = Utils.copy(planDetail);
        if (response && response.status && response.status === 200) {
          // Convert reservation times and update schedule
          const convertedSchedule = convertReservationTimes(
            { ...ini.schedules[schIndex], ...response.data },
            outletRegion,
            defaultRegion
          );
          // Check if the converted schedule is different from the response data
          const isChanged = JSON.stringify(convertedSchedule) !== JSON.stringify({ ...ini.schedules[schIndex], ...response.data });
          // Only update schedule with converted data if there are changes
          if (isChanged) {
            ini.schedules[schIndex] = convertedSchedule;
            dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, schIndex, false, true)));
          } else {
            // If no changes, just merge the response data
            ini.schedules[schIndex] = { ...ini.schedules[schIndex], ...response.data };
          }

          const updatedAccountingData = updateScheduleAccounting(ini.schedules[schIndex]);
          ini.schedules[schIndex].accountingDataSet = updatedAccountingData;
          if (ini.questions.details.length && ini.questions.details.findIndex((qd) => qd.placement != 4 && qd.jotformKey) != -1) {
            ini.questions.details.map((qItem) => {
              if (qItem.placement != 4 && qItem.jotformKey) {
                qItem.jotformKey = '';
              }
            })
          }
          if (ini.minimumTimeAdvance && !Utils.isObject(ini.minimumTimeAdvance)) {
            ini.minimumTimeAdvance = {
              value: ini.minimumTimeAdvance,
              symbol: 'day'
            }
          } else if (!ini.minimumTimeAdvance) {
            ini.minimumTimeAdvance = timeInAdv;
          }
          if (ini.maximumTimeAdvance && !Utils.isObject(ini.maximumTimeAdvance)) {
            ini.maximumTimeAdvance = {
              value: ini.maximumTimeAdvance,
              symbol: 'day'
            }
          } else if (!ini.maximumTimeAdvance) {
            ini.maximumTimeAdvance = timeInAdv;
          }
          if (ini.postStartTimeWindow === undefined) {
            ini.postStartTimeWindow = postStartTimeWindow;
          }
          setInitialValues(ini);
          dispatch(setSchedule(ini.schedules[schIndex]));
          dispatch(setIndex(schIndex));
          dispatch(setType('dateRange'));
          dispatch(setScheduleTypeIndex(0));
          setSelectedSchedule(schIndex);

          if (updatePlan) {
            const tempIds = scheduleIds ? Utils.copy(scheduleIds) : [];
            tempIds.push(planDetail.schedules[schIndex].scheduleId);
            dispatch(setScheduleIds(tempIds));
          }
        }
      }
    } catch (error) {
      console.log('error in fetching schedule: ', error);
    }
    setScheduleLoading(false);
    setScheduleOperation('');
  };

  const handleAddSchedule = (values) => {
    const scheduleJson = JSON.stringify(values.schedules[0]);
    const schedule = JSON.parse(scheduleJson);
    schedule.days = [];
    schedule.isSingleDates = false;
    schedule.singleDates = [{
      dates: [{ date: new Date(), name: "" }]
    }];
    delete schedule.sk;
    delete schedule.pk;
    delete schedule.scheduleId;
    delete schedule.scheduleIndex;
    schedule.dateRange[0].isActive = true;
    if (schedule.scheduleIndex === undefined) {
      schedule.scheduleIndex = maxIndex !== -1 || !isNaN(maxIndex) ? maxIndex + 1 : 0;
      dispatch(setMaxIndex(maxIndex !== -1 || !isNaN(maxIndex) ? maxIndex + 1 : 0));
    }
    const newSchedule = [...values.schedules, schedule];
    setSlotError([...slotError, slotError[0]]);
    const ini = { ...values, schedules: newSchedule }
    setInitialValues(ini);

    // update change in the form and update redux to alert user
    handleScheduleReduxUpdate(newSchedule.length - 1, ini);

  };

  const handleSelectedSchedule = async (values, i) => {
    // fetch schedule details for newSchedule type plan, once data is fetched, avoid fetching again as already updated with initial values
    if (values.newSchedule && values.schedules[i].scheduleId && !values.schedules[i]?.dateRange) {
      await fetchScheduleData(values, i);
    } else {
      setSelectedSchedule(i);
      dispatch(setSchedule(values.schedules[i]));
      dispatch(setIndex(i));
      dispatch(setType('dateRange'));
      dispatch(setScheduleTypeIndex(0));
    }
  };

  const handleDeleteSchedule = async (values, index) => {
    const ini = JSON.parse(JSON.stringify(values));
    const deleteSchedule = JSON.parse(JSON.stringify(values.schedules[index]));
    const removeDays = deleteSchedule.days;
    let d = days;
    removeDays.forEach((option) => {
      d = d.filter((day) => day.value !== option.value);
    })
    setDays([...d]);

    if (isEdit && planDetail.newSchedule) {
      if (deleteSchedule.scheduleId) {
        const tempDeleteIndex = Utils.copy(deleteIndex);
        tempDeleteIndex.push(ini.schedules[index].scheduleId);
        setDeleteIndex(tempDeleteIndex);
        // recalculate max scheduleIndex and update the redux
        const maxScheduleIndex = ini.schedules.reduce((max, obj) => {
          return Math.max(max, obj.scheduleIndex);
        }, Number.NEGATIVE_INFINITY);
        dispatch(setMaxIndex(maxScheduleIndex))
      }
      // update schedule redux to alert user
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index, true)));
    }

    values.schedules.splice(index, 1);
    setInitialValues(values);
    let newIndex = 0
    setSelectedSchedule(newIndex);
    dispatch(setIndex(newIndex));
    dispatch(setSchedule(values.schedules[newIndex]));
  }

  const handleSaveSchedule = async (values: any, operation: string, planId?: string) => {
    try {
      let schedulesArray;
      let updateMaxIndex = false;

      // If creating or updating a plan, use the provided schedules from the input values and ad scheduleIndex for each schedule
      if (operation === 'create' || operation === 'update') {
        schedulesArray = Utils.copy(values.schedules);
        if (operation === 'create') {
          schedulesArray.map((sch, schInd) => {
            sch.scheduleIndex = schInd;
          })
        }
      }
      // If saving a single schedule, convert it into an array format for processing
      else if (operation === 'save') {
        schedulesArray = [];
        schedulesArray.push(Utils.copy(values.schedules[index]));
        if (schedulesArray[0].scheduleIndex === undefined) {
          schedulesArray[0].scheduleIndex = maxIndex !== -1 || !isNaN(maxIndex) ? maxIndex + 1 : 0;
          updateMaxIndex = true;
        }
      }

      // Prepare the request object with the necessary details for the API call
      let scheduleRequest = {
        schedules: schedulesArray,
        planId: planId ? planId : values.id,
        outletId: detail && detail.outletId ? detail.outletId : values.outletId
      };

      // API call to create or update the schedule in the backend
      const response = await Asf.user.createUpdateSchedule(scheduleRequest);

      // update initial values with scheduleId if new schedule is created
      if (operation === 'save') {
        const ini = Utils.copy(values);
        ini.schedules[index].scheduleId = response.data[0].scheduleId;
        setInitialValues(ini);

        if (updateMaxIndex) {
          dispatch(setMaxIndex(maxIndex !== -1 || !isNaN(maxIndex) ? maxIndex + 1 : 0));
        }
      }

      // update schedule redux to alert user  
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index, true)));

      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (error) {
      console.log('error in create/update schedule: ', error);
      enqueueSnackbar(error && error.message ? error.message : "Error in saving schedule data", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
    setSavingSchedule(false);
  };

  const handlePlanChange = (e, handleChange) => {
    handleChange(e);
    if (isEdit && planDetail.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
  }

  return (
    isScheduleLoading ?
      <LoadingDialog
        open={isScheduleLoading}
        status={scheduleOperation}
      />
      :
      <>
        {/* <Spinner show={isLoading} /> */}
        <ConfirmDialog
          cancelText="No"
          okText="Yes"
          open={openDialog}
          title="Add Buy Now Plan"
          handleClose={handleCancel}
          handleOk={handleConfirm}
        >
          <Grid
            sx={{ p: 3 }}
          >
            Do you want to add another plan ?
          </Grid>
        </ConfirmDialog>
        <Formik
          enableReinitialize
          initialValues={initialValues}
          innerRef={formRef}
          validateOnChange={false}
          validationSchema={
            Yup
              .object()
              .shape({
                // title: Yup.string()
                //   .min(2, 'Must be 2 characters or more')
                //   .required('Title is required'),
                //       //  description: Yup.string()
                //       //   .min(2, 'Must be 2 characters or more')
                //       //   .required('Description is required'),
                // minimumTimeAdvance: Yup.number()
                //   .min(-1, 'Time in Advance must be greater than zero')
                //   .max(365, 'Time in Advance must not be greater than 365'),
                // maximumTimeAdvance: Yup.number()
                //   .min(-1, 'Time in Advance must be greater than zero')
                //   .max(365, 'Time in Advance must not be greater than 365'),
                waiver: Yup.array()
                  .of(
                    Yup.object().shape({
                      status: Yup.boolean(),
                      title: Yup.string()
                        .when('status', {
                          is: true,
                          then: Yup.string().required('Title is required')
                        }),
                      url: Yup.string()
                        .when('status', {
                          is: true,
                          then: Yup.string().required('URL is required')
                        }),
                    })
                  ),
                questions: Yup.object().shape({
                  details: Yup.array()
                    .of(
                      Yup.object().shape({
                        placement: Yup.string().test('placement', 'Placement is required', function (value) {
                          const { placement, type, question } = this.parent;
                          console.log('question', placement, type, question);
                          if ((!placement || placement == '0') && ((type && type !== '0') || question)) {
                            return false;
                          }
                          return true;
                        }),
                        type: Yup.string().test('type', 'Type is required', function (value) {
                          const { placement, type, question } = this.parent;
                          console.log('question', placement, type, question);
                          if ((!type || type == '0') && ((placement && placement !== '0') || question)) {
                            return false;
                          }
                          return true;
                        }),
                        question: Yup.string().test('question', 'Question is required', function (value) {
                          const { placement, type, question } = this.parent;
                          console.log('question', placement, type, question);
                          if (!question && ((type && type !== '0') || (placement && placement !== '0'))) {
                            return false;
                          }
                          return true;
                        }),
                      })
                    )
                }),
                processingFeeDetails: Yup.object().shape({
                  details: Yup.array()
                    .of(
                      Yup.object().shape({
                        status: Yup.boolean(),
                        type: Yup.string()
                          .when('status', {
                            is: true,
                            then: Yup.string().required('Required')
                          }),
                        serviceCategory: Yup.string().test('serviceCategory', 'Service Category is required', function (value) {
                          const { status, type } = this.parent;
                          if ((status && type !== 'book_quantity') || !status) {
                            return true;
                          } else if (value && value !== '0') {
                            return true;
                          }
                          return false;
                        }),
                        taxApplied: Yup.array()
                          .when('status', {
                            is: true,
                            then: Yup.array().min(1, 'Required'),
                          }),
                        name: Yup.string()
                          .when('status', {
                            is: true,
                            then: Yup.string().required('Fee Name is required')
                          }),
                        amountFlat: Yup.number().test('amountFlat', 'Amount is required', function (value) {
                          const { status, amountPer } = this.parent;
                          if (!status || (status && amountPer < 0)) {
                            return true;
                          } else if (status && value >= 0) {
                            return true;
                          }
                          return false;
                        }),
                        amountPer: Yup.number().test('amountPer', 'Amount is required', function (value) {
                          const { status, amountFlat } = this.parent;
                          if (!status || (status && amountFlat < 0)) {
                            return true;
                          } else if (status && value >= 0) {
                            return true;
                          }
                          return false;
                        }),
                        feeBasedOn: Yup.string().test('feeBasedOn', 'Fee based on is required', function (value) {
                          const { status, type } = this.parent;
                          if ((status && (type !== 'book_quantity' || type !== 'item_quantity')) || !status) {
                            return true;
                          } else if (value && value !== '0') {
                            return true;
                          }
                          return false;
                        }),
                      })
                    )
                })
              })
          }
          onSubmit={
            async (values, {
              setErrors,
              setStatus,
              setSubmitting
            }): Promise<void> => {
              values = getFloat(values);
              const formErrors = handleFormValidation(values);
              dispatch(setBuyNowErrors(formErrors));
              const errorStringified = JSON.stringify(formErrors);
              if (formErrors && errorStringified.includes('required') || errorStringified.includes('positive') || errorStringified.includes('duplicate') || errorStringified.includes('greater') || errorStringified.includes('Invalid') || errorStringified.includes('must be')) {
                return;
              }

              try {
                // scrollToRef(formRef);
                console.log('Buy Now values', values);
                // if no frequency is selected
                if (frequencyError) {
                  throw new Error("Please select at least one frequency");
                }
                if (sameTimeFrameValidation || Object.keys(errorMsgs).length !== 0) {
                  return;
                }
                // handle gamecard id
                if (values.gameCardStatus) {
                  values = handleGameCardId(values);
                }
                // handleErrors();
                if (values.richDescription !== undefined) {
                  var d = document.createElement('div');
                  d.innerHTML = values.richDescription;
                  var textContent = d.textContent || d.innerText;
                  values.description = textContent;
                  // values.description = editorState.getCurrentContent().getPlainText('\u0001');
                }
                if (values.topRichDescription !== undefined) {
                  var d = document.createElement('div');
                  d.innerHTML = values.topRichDescription;
                  var textContent = d.textContent || d.innerText;
                  values.topDescription = textContent;
                }
                // handle rich description max width error
                if (richError) {
                  return;
                }
                //handle questions
                if (values.questions && values.questions.details) {
                  values.questions.details.forEach((detail) => {
                    if (detail.placement) {
                      detail.placement = questionsInt[detail.placement];
                    }
                    if (detail.type) {
                      detail.type = questionsInt[detail.type];
                    }
                  })
                }
                console.log(formRef.current.errors);
                if (checkPerPersonSlot(values, setErrors)) {
                  return;
                } else if (values.packageStatus && values.sessionStatus) {
                  throw new Error('Plan cannot include both session and package');
                }
                // Bug 3210: Edit- Showing 0 in edit section
                if (values.packageStatus === undefined) {
                  values.packageStatus = false;
                }
                // Bug 3210: Edit- Showing 0 in edit section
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
              onKeyDown={handleKeyDown}
              onSubmit={handleSubmit}
              {...props}
            >
              <Card>
                <CardContent sx={{ p: 2, paddingBottom: 2 }}>
                  {errors.submit && (
                    <Box sx={{ mt: 3 }}>
                      <FormHelperText error>
                        {errors.submit}
                      </FormHelperText>
                    </Box>
                  )}
                  {deleteIndex && deleteIndex.length ? <div><Typography color="error" sx={{ m: 1, fontStyle: 'italic' }}>{`You have deleted ${deleteIndex.length} schedule(s). Please click 'Update' to confirm the changes.`}</Typography></div> : null}
                  {scheduleUpdate && scheduleUpdate.isUpdated && <div><Typography color="error" sx={{ m: 1, fontStyle: 'italic' }}>{`Changes have been made to schedule(s) ${scheduleUpdate.index.map((sch, i) => `${i !== 0 ? ', ' : ''}${sch + 1}`).join('')}. Please click 'Update' to confirm the changes.`}</Typography></div>}
                  {scheduleUpdate && !scheduleUpdate.isUpdated && scheduleUpdate.isAutoUpdated && <div><Typography color="error" sx={{ m: 1, fontStyle: 'italic' }}>{"Internal changes have been made to maintain plan consistency. Please click 'Update' to save these changes."}</Typography></div>}
                  {isPlanUpdate.isUpdate && planDetail && (isPlanUpdate.planId === planDetail.id) && (
                    <Box sx={{ mt: 3 }}>
                      <FormHelperText error sx={{ fontSize: "1rem" }}>
                        {t('accounting.planUpdateMsg')}
                      </FormHelperText>
                    </Box>
                  )}
                  {isPlanUpdate.isScheduleUpdate && planDetail && (isPlanUpdate.planId === planDetail.id) && (
                    <Box sx={{ mt: 3 }}>
                      <FormHelperText error sx={{ fontSize: "1rem", m: 1, fontStyle: 'italic' }}>
                        {t('accounting.scheduleUpdateMsg')}
                      </FormHelperText>
                    </Box>
                  )}
                  {richError && (
                    <Box sx={{ mt: 3 }}>
                      <FormHelperText error sx={{ fontSize: "1rem" }}>
                        {"Rich Description: Image width exceeds limit of 350px."}
                      </FormHelperText>
                    </Box>
                  )}
                  <Box
                    sx={{
                      float: 'right'
                    }}
                  >
                    {/* -- Accounting component -- **/}
                    {checkForAccounting(values) &&
                      <Accounting
                        type="BUYNOW"
                        schedule={values.schedules[0]}
                        schedules={values.schedules}
                        planDetails={{ planName: values.title, planId: planDetail && planDetail.id ? planDetail.id : "", outletId: detail.outletId ? detail.outletId : planDetail.outletId, businessId: detail.businessId ? detail.businessId : planDetail.businessId, addonId: undefined, addonName: undefined }}
                        getSchedule={getSchedule}
                      />
                    }
                    {/* -- Accounting component -- **/}
                    <LoadingButton
                      color="primary"
                      disabled={isSubmitting}
                      size="medium"
                      type="submit"
                      variant="contained"
                      pending={isLoading}
                    >
                      {values.id ? 'Update' : 'Create'}
                    </LoadingButton>
                  </Box>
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
                      values={values}
                      buyNowImage={buyNowImg}
                      fullBuyNowImage={fullBuyNowImg}
                      handleChange={handleChange}
                      setLastBrowsed={setLastBrowsed}
                      lastBrowsed={lastBrowsed}
                      showFullImage={true}
                    />
                  </UploadDialog>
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
                        <Button
                          variant="text"
                          color="primary"
                          component="span"
                          onClick={() => {
                            setOpenUploadDialog(true)
                          }}
                        >
                          Upload Video/ Image
                        </Button>
                      </Box>
                      <Box
                        sx={{
                          my: 2,
                          textAlign: 'center',
                          width: 360
                        }}
                      >
                        <FormControlLabel
                          control={(
                            <Checkbox
                              onChange={(e) => handlePlanChange(e, handleChange)}
                              name="showImgAsBanner"
                              color="primary"
                              checked={values.showImgAsBanner}
                              value={values.showImgAsBanner}
                            // disabled
                            />
                          )}
                          label="Show Image as banner"
                        />
                      </Box>
                    </Grid>
                    <Grid
                      item
                      md={7}
                    >
                      <TextField
                        autoComplete="off"
                        error={Boolean(buyNowErrors.title)}
                        fullWidth
                        helperText={buyNowErrors.title}
                        label="Title"
                        name="title"
                        onBlur={handleBlur}
                        onChange={(e) => handlePlanChange(e, handleChange)}
                        value={values.title}
                        variant="outlined"
                      />
                      <Box sx={{ mt: 2 }}>
                        {/* <EditorToolbar />
                      <ReactQuill
                        theme="snow"
                        value={values.richDescription}
                        onChange={(val: any) => onRichChange(val, 'richDescription', handleChange)}
                        // onChange={handleNewQillChange}
                        placeholder={"Description..."}
                        modules={modules}
                        formats={formats}
                        className='desc'
                      /> */}
                        <RichEditor onChange={(content: any) => onRichChange(content, "richDescription", handleChange, values)} content={richText} setContent={(val) => setRichText(val)} error={richError} setError={(err) => (setRichError(err))} />
                      </Box>
                    </Grid>
                  </Grid>

                  <BuyNowSettings values={values} handleChange={handleChange} />
                  {values.enableTopEditor &&
                    <Box sx={{ mt: 2 }}>
                      <RichEditor onChange={(content: any) => onRichChange(content, "topRichDescription", handleChange, values)} content={topRichText} setContent={(val) => setTopRichText(val)} error={richError} setError={(err) => (setRichError(err))} />
                    </Box>
                  }
                  {values.waiverStatus ? <Box sx={{ mt: 1 }}>
                    {Array.isArray(values.waiver) && values.waiver.map((form, i) => <>
                      {i === 0 ? <Typography
                        color="textSecondary"
                        sx={{
                          my: 2
                        }}
                        variant="subtitle2"
                      >
                        Customer Forms
                      </Typography> : null}
                      {i === 3 ? <Typography
                        color="textSecondary"
                        sx={{
                          my: 2
                        }}
                        variant="subtitle2"
                      >
                        Front-desk Forms
                      </Typography> : null}
                      <WaiverForm
                        wForm={form}
                        ind={i}
                        values={values}
                        touched={touched.waiver && touched.waiver[i]}
                        errors={errors.waiver && errors.waiver[i]}
                        handleChange={(e) => handlePlanChange(e, handleChange)}
                        handleBlur={handleBlur}
                      />
                    </>)}
                  </Box> : null}
                  <Box sx={{ mt: 1 }}>
                    <Typography
                      color="textSecondary"
                      sx={{
                        my: 2
                      }}
                      variant="subtitle2"
                    >
                      Guest Report
                    </Typography>
                    <Grid
                      container
                      spacing={1}
                      sx={{
                        mb: 2
                      }}
                    >
                      <Grid item md={2}>
                        <FormControlLabel
                          control={(
                            <Checkbox
                              onChange={(e) => handlePlanChange(e, handleChange)}
                              name={`guestReport.status`}
                              color="primary"
                              checked={values.guestReport.status}
                              value={values.guestReport.status}
                            />
                          )}
                          label={values.guestReport.name}
                        />
                      </Grid>
                      <Grid item md={2}>
                        <TextField
                          fullWidth
                          autoComplete="off"
                          label="Form title"
                          name={`guestReport.title`}
                          value={values.guestReport.title ? values.guestReport.title : ''}
                          variant="outlined"
                          onChange={(e) => handlePlanChange(e, handleChange)}
                          onBlur={handleBlur}
                        // error={Boolean(touched && touched.guestReport.title && errors && errors.guestReport.title)}
                        // helperText={touched && touched.guestReport.title && errors && errors.guestReport.title}
                        />
                      </Grid>
                      <Grid item md={8}>
                        <TextField
                          fullWidth
                          autoComplete="off"
                          label="Form URL"
                          name={`guestReport.url`}
                          value={values.guestReport.url}
                          variant="outlined"
                          onChange={(e) => handlePlanChange(e, handleChange)}
                          onBlur={handleBlur}
                        // error={Boolean(touched && touched.guestReport.url && errors && errors.guestReport.url)}
                        // helperText={touched && touched.guestReport.url && errors && errors.guestReport.url}
                        />
                      </Grid>
                    </Grid>
                    <Grid
                      container
                      spacing={1}
                      sx={{
                        mb: 2
                      }}
                    >
                      <Grid item md={2}>
                        <FormControlLabel
                          control={(
                            <Checkbox
                              onChange={(e) => handlePlanChange(e, handleChange)}
                              name={`guestReport2.status`}
                              color="primary"
                              checked={values.guestReport2.status}
                              value={values.guestReport2.status}
                            />
                          )}
                          label={values.guestReport2.name}
                        />
                      </Grid>
                      <Grid item md={2}>
                        <TextField
                          fullWidth
                          autoComplete="off"
                          label="Form title"
                          name={`guestReport2.title`}
                          value={values.guestReport2.title ? values.guestReport2.title : ''}
                          variant="outlined"
                          onChange={(e) => handlePlanChange(e, handleChange)}
                          onBlur={handleBlur}
                        // error={Boolean(touched && touched.guestReport.title && errors && errors.guestReport.title)}
                        // helperText={touched && touched.guestReport.title && errors && errors.guestReport.title}
                        />
                      </Grid>
                      <Grid item md={8}>
                        <TextField
                          fullWidth
                          autoComplete="off"
                          label="Form URL"
                          name={`guestReport2.url`}
                          value={values.guestReport2.url}
                          variant="outlined"
                          onChange={(e) => handlePlanChange(e, handleChange)}
                          onBlur={handleBlur}
                        // error={Boolean(touched && touched.guestReport.url && errors && errors.guestReport.url)}
                        // helperText={touched && touched.guestReport.url && errors && errors.guestReport.url}
                        />
                      </Grid>
                    </Grid>
                    <Grid
                      container
                      spacing={1}
                      sx={{
                        mb: 2
                      }}
                    >
                      <Grid item md={2}>
                        <FormControlLabel
                          control={(
                            <Checkbox
                              onChange={(e) => handlePlanChange(e, handleChange)}
                              name={`guestListReport.status`}
                              color="primary"
                              checked={values.guestListReport.status}
                              value={values.guestListReport.status}
                            />
                          )}
                          label={values.guestListReport.name}
                        />
                      </Grid>
                      <Grid item md={2}>
                        <TextField
                          fullWidth
                          autoComplete="off"
                          label="Form title"
                          name={`guestListReport.title`}
                          value={values.guestListReport.title ? values.guestListReport.title : ''}
                          variant="outlined"
                          onChange={(e) => handlePlanChange(e, handleChange)}
                          onBlur={handleBlur}
                        // error={Boolean(touched && touched.guestReport.title && errors && errors.guestReport.title)}
                        // helperText={touched && touched.guestReport.title && errors && errors.guestReport.title}
                        />
                      </Grid>
                      <Grid item md={8}>
                        <TextField
                          fullWidth
                          autoComplete="off"
                          label="Form URL"
                          name={`guestListReport.url`}
                          value={values.guestListReport.url}
                          variant="outlined"
                          onChange={(e) => handlePlanChange(e, handleChange)}
                          onBlur={handleBlur}
                        // error={Boolean(touched && touched.guestReport.url && errors && errors.guestReport.url)}
                        // helperText={touched && touched.guestReport.url && errors && errors.guestReport.url}
                        />
                      </Grid>
                    </Grid>
                  </Box>
                  <QuestionForm values={values} questions={values.questions.details} handleInitailValues={(ini) => setInitialValues(ini)} handleChange={(e) => handlePlanChange(e, handleChange)} handleBlur={handleBlur} touched={touched} errors={errors} />
                  <Divider sx={{ mt: 4, mb: 4 }} />
                  {serviceItemType === 'BUY_NOW' ? (
                    <Box sx={{ display: 'flex' }}>
                      {values.schedules.map((schedule, i) => (
                        <Box sx={{ mr: 2 }} key={i}>
                          <Button
                            color="primary"
                            type="button"
                            size="medium"
                            variant={i === selectedSchedule ? 'contained' : 'outlined'}
                            onClick={() => handleSelectedSchedule(values, i)}
                          >
                            {`Schedule ${i + 1}`}
                          </Button>
                          {i ? (
                            <IconButton
                              onClick={() => handleDeleteSchedule(values, i)}
                              color="secondary"
                              sx={{ py: 0 }}
                            >
                              <TrashIcon fontSize="medium" />
                            </IconButton>
                          ) : null}
                        </Box>
                      ))}
                      <Button
                        color="primary"
                        size="medium"
                        startIcon={<PlusIcon />}
                        variant="contained"
                        type="button"
                        onClick={() => handleAddSchedule(values)}
                        sx={{
                          ml: 2
                        }}
                      >
                        Add Schedule
                      </Button>
                    </Box>
                  ) : null}

                  <ScheduleForm
                    schedule={values.schedules[selectedSchedule]}
                    handleChange={handleChange}
                    handleBlur={handleBlur}
                    touched={touched}
                    errors={errors}
                    selectChange={handleSelectChange}
                    setFieldValue={setFieldValue}
                    onAdd={handleAdd}
                    onDelete={handleDelete}
                    remainingDays={days}
                    values={values}
                    venueList={venueList}
                    handleTimePickerError={(error) => handleTimePickerError(error)}
                    isPackage={values.packageStatus}
                    addonList={addonList}
                    setSlotError={setSlotError}
                    slotError={slotError}
                    updateSlotSetting={(status) => setIsSlotSetting(status)}
                    handleInitialValues={(ini) => setInitialValues(ini)}
                    formRef={formRef}
                    detail={detail}
                  />
                </CardContent>
              </Card>
            </form>
          )}
        </Formik >
      </>
  );
};

export default BuyNowForm;
