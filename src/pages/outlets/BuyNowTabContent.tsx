import React, { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'src/store';
import Iframe from 'react-iframe';
import moment from 'moment-timezone';
import {
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
  Grid,
  Avatar,
  Divider,
  TableHead,
  Skeleton,
} from '@material-ui/core';
import useAuth from 'src/hooks/useAuth';
import PencilAltIcon from '../../icons/PencilAlt';
import ContentCopyIcon from '@material-ui/icons/ContentCopy';
import { useSnackbar } from 'notistack';
import { defaultName, defaultRegion } from 'src/constants';
import { Utils } from 'src/services/Utils';
import { Asf } from 'src/services';
import { LoadingButton } from '@material-ui/lab';
import DisableIcon from '@material-ui/icons/VisibilityOff';
import EnableIcon from '@material-ui/icons/Visibility';
import { defaultWaiver, frontDeskWaiver, gameCardItemsJson, questionItemJson, timeInAdv } from 'src/utils/InitialValues';
import { bookingJson, depositDetailsJson, processingFeeJson, reservationJson } from 'src/utils/ServicesJson';
import { getAccountingGuestPurchaseDetails } from 'src/components/dashboard/servicePlan/BuyNowUtils';
interface BuyNowTabProps {
  plan: any;
  edit: boolean;
  venueList: any;
  region?: string;
  setIsCopied?: any;
  setIsPlanDisabled?: any;
  // serviceDetail: any;
}

const planSettings = [
  { key: 'Admin Status', value: 'adminStatus' },
  { key: 'PWA Status', value: 'pwaStatus' },
  { key: 'Walkin Status', value: 'WalkinStatus' },
  { key: 'Waiver Status', value: 'waiverStatus' },
  { key: 'Session Status', value: 'sessionStatus' },
  { key: 'Package Status', value: 'packageStatus' },
  { key: 'Waitlist Status', value: 'waitlistStatus' },
  { key: 'Game Card Status', value: 'gameCardStatus' },
  { key: 'Auto Lane Assignment', value: 'autoLaneAssignStatus' }
];

const BuyNowTabContent: FC<BuyNowTabProps> = (props: BuyNowTabProps) => {
  // const { settings } = useSettings();
  const { plan, edit, venueList, region, setIsPlanDisabled } = props;
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user } = useAuth();
  const { accountDetails } = useSelector((state) => state.acc);
  const { maxIndex } = useSelector((state) => state.serviceItem);
  const [scheduleSelected, setScheduleSelected] = useState(0);
  const [schedule, setSchedule] = useState<any>({});
  const [addonList, setAddonList] = useState<any>([]);
  const [outletRegion, setOutletRegion] = useState(region);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDisabling, setIsDisabling] = useState<boolean>(false);
  const [scheduleData, setScheduleData] = useState<any>({});
  const [isFetchingSchedule, setFetchingSchdule] = useState<boolean>(false);
  const [scheduleSelectedData, setScheduleSelectedData] = useState({
    type: '',
    ind: -1
  });
  var isUpdateRequired = false;

  useEffect(() => {
    const fetchData = async () => {
      if (plan && plan.schedules && plan.schedules.length) {
        let latestSchedule;

        if (plan.newSchedule) {
          latestSchedule = await fetchSchedule(0);
        } else if (plan.schedules[0].dateRange) {
          latestSchedule = plan.schedules[0];
        } else {
          latestSchedule = plan.schedules[0];
        }

        if (latestSchedule) {
          setScheduleData(latestSchedule);
          setSchedule(latestSchedule.dateRange ? latestSchedule.dateRange[0] : latestSchedule);
          setScheduleSelectedData({
            type: latestSchedule.dateRange ? 'dateRange' : '',
            ind: latestSchedule.dateRange ? 0 : -1
          });
        }
      }

      if (!region) {
        const re = sessionStorage.getItem('region');
        setOutletRegion(re);
      }
      console.log(plan);
    };

    fetchData(); // Call the async function
  }, [plan]);

  const scheduleChange = async (i, type?: string) => {
    if (type) {
      if (type === 'dateRange') {
        setSchedule(scheduleData.dateRange[i]);
        setScheduleSelectedData({
          type: 'dateRange',
          ind: i
        })
      } else if (type === 'singleDate') {
        setSchedule(scheduleData.singleDates[i]);
        setScheduleSelectedData({
          type: 'singleDate',
          ind: i
        })
      }
    } else {
      if (plan.newSchedule) {
        const latestSchedule = await fetchSchedule(i);
        if (latestSchedule && latestSchedule.scheduleId) {
          if (latestSchedule.dateRange) {
            setScheduleData(latestSchedule);
            setScheduleSelected(i);
            setSchedule(latestSchedule.dateRange[0]);
            setScheduleSelectedData({
              type: 'dateRange',
              ind: 0
            })
          }
        }
      } else if (plan.schedules[i].dateRange) {
        setScheduleData(plan.schedules[i]);
        setScheduleSelected(i);
        setScheduleSelectedData({
          type: 'dateRange',
          ind: 0
        });
        setSchedule(plan.schedules[i].dateRange[0]);
      } else {
        setSchedule(plan.schedules[i]);
        setScheduleSelected(i);
        setScheduleData(plan.schedules[i])
      }
    }
  };

  const fetchSchedule = async (index: number) => {
    try {
      if (plan.schedules[index].scheduleId) {
        setFetchingSchdule(true);
        const scheduleData = await Asf.user.getSchedule(plan.id, plan.schedules[index].scheduleId);
        setFetchingSchdule(false);
        return scheduleData && scheduleData.data;
      } else if (plan.schedules[index].dateRange) { //4258
        return plan.schedules[index];
      }
    } catch (error) {
      console.log('error in fetching schedule: ', error);
      enqueueSnackbar(error && error.message ? error.message : "Error in fetching schedule data", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
      setFetchingSchdule(false);
    }
  };

  const getAddonList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      let req: any, res: any;
      req = { planIdList: [plan.id], enable: true };
      res = await Asf.user.getDealItemAssociationList(req, plan.outletId);
      if (res.data.planItems[0].itemList.length) {
        res.data.planItems[0].itemList.map((addon) => {
          addonList.push({ name: addon.itemName, value: addon.itemId });
        });
        setAddonList([...addonList]);
      }
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
    onEditBuyClick(addonList);
  };

  const onEditBuyClick = (addon) => {
    navigate(`/app/outlets/${plan.outletId}/service/edit-plan`, {
      state: {
        planDetail: plan,
        edit: true,
        serviceItemType: 'BUY_NOW',
        venueList: venueList,
        region: outletRegion,
        addonList: addon
      }
    });
  };

  const getTimeHHMM = (time, timeMin) => {
    if (timeMin !== undefined && timeMin !== null) {
      return Utils.getHHMMA(timeMin);
    } else {
      return time && moment(time).tz(outletRegion ? outletRegion : defaultRegion).format('h:mm A');
    }
  };

  const checkId = (data: any, type: string, isUpdate?: boolean) => {
    // check if uodateRequired is true already
    let isUpdateRq = isUpdate ? isUpdate : false;
    if (type === 'reservation') {
      data.pricePerGame.forEach((slot: any) => {
        if (!slot.id) {
          slot = { ...slot, id: Utils.getuuId() };
          isUpdateRq = true;
        }
      })
      data.pricePerHours.forEach((slot: any) => {
        if (!slot.id) {
          slot = { ...slot, id: Utils.getuuId() };
          isUpdateRq = true;
        }
      })
      data.pricePerPerson.forEach((slot: any) => {
        if (!slot.id) {
          slot = { ...slot, id: Utils.getuuId() };
          isUpdateRq = true;
        }
      })
    } else if (type === 'saleitem') {
      data.forEach((item: any) => {
        if (!item.id) {
          item = { ...item, id: Utils.getuuId() };
          isUpdateRq = true;
        }
      })
    }

    isUpdateRequired = isUpdateRq;
    return data;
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

  const getUpdatedKeys = (plan: any) => {
    let temp = Utils.copy(plan);

    let newScheduleData = [];
    temp.schedules && temp.schedules.map((oneSch) => {
      if (!oneSch.dateRange) {
        let dateRange = oneSch;
        oneSch = {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          dateRange: [dateRange],
          days: dateRange.days,
          isSingleDates: false,
          isActive: true,
          singleDates: [{
            dates: [{ date: new Date(), name: "" }]
          }]
        }
      }
      let sch = oneSch.dateRange[0];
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
      sch.reservationSlots && sch.reservationSlots.map((reser) => {
        if (!reser.pricePerPerson || !sch.perPerson) {
          reser.pricePerPerson = reservationJson.pricePerPerson;
          sch.perPerson = {
            visible: false,
            description: ''
          }
          sch.personTypes = ['Per Person']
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
            })
          });
        }
        // check for id in guest and item
        reser = checkId(reser, 'reservation');
        console.log('reser returned after adding ids', reser);
      });
      // check for id in purchase items
      sch = { ...sch, purchaseItems: checkId(sch.purchaseItems, 'saleitem', isUpdateRequired) };
      // sch.purchaseItems = checkId(sch.purchaseItems, 'saleitem', isUpdateRequired);
      oneSch = Utils.copy(oneSch);
      oneSch.dateRange[0] = { ...sch };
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
    }

    if (!temp.schedules[0].accountingDataSet) {
      temp = getAccountingGuestPurchaseDetails(temp);
    }

    return temp;
  };

  const getAccountingDetails = async (plan: any) => {
    try {
      let accountResponse;
      accountResponse = await Asf.user.getServiceAccountingDetail({ planId: plan.id, outletId: plan.outletId });
      if (accountResponse && accountResponse.status && accountResponse.status === 200) {
        return accountResponse;
      } else {
        return null;
      }
    } catch (error) {
      console.log('error in getAccountingDetails: ', error);
      return null;
    }
  };

  const copyPlan = async () => {
    try {
      setIsLoading(true);
      let currPlan = JSON.parse(JSON.stringify(plan));
      currPlan.copyPlanId = plan.id;
      delete currPlan.id;
      currPlan.copyPlan = true;
      if (currPlan.newSchedule) {
        currPlan.schedules = [];
      } else {
        currPlan = Utils.copy(getUpdatedKeys(currPlan));
      }
      const currDate = moment().format("DD-MM-YYYY, hh:mm:ss");
      currPlan = {
        ...currPlan,
        title: `${currPlan.title} ${currDate}`,
        processingFeeDetails: {
          details: currPlan.processingFeeDetails.details ? currPlan.processingFeeDetails.details : [],
        }
      };
      let accountResponse;
      if (plan.id && plan.outletId) {
        accountResponse = await getAccountingDetails(plan);
        if (accountResponse && accountResponse.data.items && accountResponse.data.items.length) {
          currPlan.copyAccountingId = accountResponse.data.accountingId;
          currPlan.copyPlanId = accountResponse.data.planId;
        }
      }
      const response = await Asf.user.addBuyNowPlan(currPlan);
      if (response.status === 200) {
        props.setIsCopied(response.id);
        enqueueSnackbar("Plan Copied successfully", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
      }

      setIsLoading(false);
    } catch (e) {
      console.log('e', e)
      setIsLoading(false);
      enqueueSnackbar("There was some error copying the plan, please try again", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
  };

  const handleSaveSchedule = async (values: any, planId?: string) => {
    try {

      let schedulesArray;
      let updateMaxIndex = false;

      schedulesArray = Utils.copy(values.schedules);
      schedulesArray.map((sch, schInd) => {
        sch.scheduleIndex = schInd;
      });

      // Prepare the request object with the necessary details for the API call
      let scheduleRequest = {
        schedules: schedulesArray,
        planId: planId ? planId : values.id,
        outletId: values.outletId
      };

      // API call to create or update the schedule in the backend
      const response = await Asf.user.createUpdateSchedule(scheduleRequest);

      if (response.status === 200) {
        props.setIsCopied(response.id);
        enqueueSnackbar("Plan Copied successfully", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
      }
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
  };

  const disablePlan = async (isDisabled: boolean) => {
    setIsDisabling(true);
    try {
      let request = {
        outletId: plan.outletId,
        id: plan.id,
        isDeleted: isDisabled
      }

      const response = await Asf.user.disablePlan(request);
      if (response && response.status === 200 || response.status === 201) {
        enqueueSnackbar(isDisabled ? "Plan disabled successfully" : "Plan enabled again..", {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
        setIsPlanDisabled(true);
      }
    } catch (error) {
      console.log("error: ", error);
      enqueueSnackbar(error?.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
    setIsDisabling(false);
  };

  const getSingleDates = () => {
    let dates = '';
    if (schedule && schedule.dates) {
      schedule.dates.forEach((date) => {
        if (dates) {
          dates = dates.concat(", ", moment.tz(date.date, region || defaultRegion).format('MM/DD/YYYY'));
        } else {
          dates = moment.tz(date.date, region || defaultRegion).format('MM/DD/YYYY');
        }
      })
    }
    return dates;
  }

  return (
    <>
      <Grid
        container
        spacing={2}
        paddingBottom={2}
      >
        {(user.role !== 'ADM' && edit) ? (
          <Grid
            item
            md={12}
            sx={{ display: "flex", justifyContent: "flex-end" }}
          >
            {plan.isDeleted ?
              <Box sx={{ mb: 2 }}>
                <LoadingButton
                  color="primary"
                  size="small"
                  startIcon={<EnableIcon />}
                  variant="contained"
                  sx={{ mr: 2 }}
                  onClick={() => disablePlan(false)}
                  pending={isLoading}
                >
                  {`Enable`}
                </LoadingButton>
              </Box>
              :
              <>
                <Box sx={{ mb: 2 }}>
                  <LoadingButton
                    color="secondary"
                    size="small"
                    startIcon={<DisableIcon />}
                    variant="contained"
                    sx={{ mr: 2 }}
                    onClick={() => disablePlan(true)}
                    pending={isLoading}
                  >
                    {`Disable`}
                  </LoadingButton>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <LoadingButton
                    color="primary"
                    size="small"
                    startIcon={<ContentCopyIcon />}
                    variant="contained"
                    sx={{ mr: 2 }}
                    onClick={copyPlan}
                    pending={isLoading}
                  >
                    Copy
                  </LoadingButton>
                </Box>
                <Box sx={{ mb: 2 }}>
                  <LoadingButton
                    color="primary"
                    size="small"
                    startIcon={<PencilAltIcon />}
                    variant="contained"
                    onClick={getAddonList}
                    pending={isLoading}
                  >
                    Edit
                  </LoadingButton>
                </Box>
              </>}
          </Grid>
        ) : null}
        {plan ?
          <>
            <Grid
              item
              md={6}
            // paddingLeft={2}
            >
              {plan && plan.videoUrl ? (
                <Box
                  boxShadow={2}
                  sx={{ width: '380px', height: '200px' }}
                >
                  <Iframe
                    url={plan.videoUrl}
                    width="380px"
                    height="200px"
                  />
                </Box>
              ) : (
                <Box
                  boxShadow={2}
                  sx={{ width: '380px', height: '200px' }}
                  borderRadius={1}
                >
                  <Avatar
                    variant="rounded"
                    sx={{ width: '380px', height: '200px' }}
                  >
                    {plan && <img
                      alt="Buy Now"
                      src={plan.imageUrl ? plan.imageUrl : plan.fullImageUrl}
                      style={{ width: '380px', height: '200px' }}
                    />}
                  </Avatar>
                </Box>
              )}
            </Grid>
            <Grid
              item
              md={6}
            >
              <Box sx={{ ml: 6 }}>
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  {plan.title}
                </Typography>
                <Typography
                  color="textSecondary"
                  variant="body2"
                >
                  {plan.description}
                </Typography>
              </Box>
            </Grid>
          </>
          : null}
      </Grid>
      {plan && plan.adminStatus !== undefined && plan.pwaStatus !== undefined ?
        <Table>
          <TableHead>
            <TableRow>
              {planSettings.map((setting) => [
                <TableCell>{setting.key}</TableCell>
              ])}
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell>{plan.adminStatus ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>{plan.pwaStatus ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>{plan.walkinStatus ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>{plan.wavierStatus ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>{plan.sessionStatus ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>{plan.packageStatus ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>{plan.waitlistStatus ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>{plan.gameCardStatus ? 'Active' : 'Inactive'}</TableCell>
              <div>
                <TableCell className='no-border-bottom'>{`Admin: ${plan.adminAutoAssignStatus || plan.autoLaneAssignStatus || plan.autoAssign ? 'Active' : 'Inactive'}`}</TableCell>
              </div>
              <div>
                <TableCell>{`PWA: ${plan.pwaAutoAssignStatus || plan.autoLaneAssignStatus || plan.autoAssign ? 'Active' : 'Inactive'}`}</TableCell>
              </div>
            </TableRow>
          </TableBody>
        </Table>
        : null}
      <Box sx={{ py: 2 }}>
        <Grid
          container
          spacing={2}
        >
          {plan && plan.schedules && plan.schedules.map((bo, i) => (
            <Grid item>
              <Button
                color="primary"
                size="medium"
                sx={{ mr: 2 }}
                variant={scheduleSelected === i ? 'contained' : 'outlined'}
                onClick={() => scheduleChange(i)}
              >
                {`Schedule ${i + 1}`}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Box>
      {isFetchingSchedule ?
        <Skeleton variant="rectangular" width="100%" height={200} />
        :
        <>
          {scheduleData && scheduleData.dateRange ? <Box sx={{ py: 2 }}>
            <Grid
              container
              spacing={2}
            >
              {scheduleData && scheduleData.dateRange.map((dateRange, i) => (
                <Grid item>
                  <Button
                    color="primary"
                    size="medium"
                    sx={{ mr: 2, opacity: dateRange.isActive === false ? 0.5 : 1 }}
                    variant={scheduleSelectedData.ind === i && scheduleSelectedData.type === 'dateRange' ? 'contained' : 'outlined'}
                    onClick={() => scheduleChange(i, 'dateRange')}
                    startIcon={dateRange.isActive === false ? <DisableIcon /> : <EnableIcon />}
                  >
                    Default
                  </Button>
                </Grid>
              ))}
              {scheduleData && scheduleData.isSingleDates && scheduleData.singleDates.map((bo, i) => (
                <Grid item>
                  {bo.dates.map((date) => (
                    <Button
                      color="primary"
                      size="medium"
                      sx={{ mr: 2 }}
                      variant={scheduleSelectedData.ind === i && scheduleSelectedData.type === 'singleDate' ? 'contained' : 'outlined'}
                      onClick={() => scheduleChange(i, 'singleDate')}
                    >
                      {date.name ? date.name : moment(date.date).format('MM/DD/YYYY')}
                    </Button>))}
                </Grid>
              ))}
            </Grid>
          </Box> : null}
          <Card>
            <Table>
              <TableBody>
                {plan && plan.waiverStatus ? <TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Waiver
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {Array.isArray(plan.waiver) ? <>
                      {plan.waiver.map((form, i) => <>
                        {i ? <Divider /> : null}
                        <Typography
                          color="textSecondary"
                          variant="body2"
                        >
                          Title - {form.title}
                        </Typography>
                        <Typography
                          color="textSecondary"
                          variant="body2"
                        >
                          Form URL - {form.url}
                        </Typography>

                      </>)}
                    </> : <><Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      Title - {plan.waiver && plan.waiver.title}
                    </Typography>
                      <Typography
                        color="textSecondary"
                        variant="body2"
                      >
                        Form URL - {plan.waiver && plan.waiver.url}
                      </Typography></>}
                  </TableCell>
                </TableRow> : null}
                <TableRow>
                  <TableCell
                    sx={{
                      width: '40%'
                    }}
                  >
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Selected Date
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      {scheduleSelectedData.type === 'singleDate' ? `${getSingleDates()}` : `${(schedule.startDate && schedule.endDate) ? (`${moment.tz(schedule.startDate, region || defaultRegion).format('MM/DD/YYYY')} - ${moment.tz(schedule.endDate, region || defaultRegion).format('MM/DD/YYYY')}`)
                        : 'Date Not Selected'}`}
                    </Typography>
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Selected Days
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      {scheduleData.days && scheduleData.days.map((day: any, i) => (
                        `${i !== 0 ? ', ' : ''}${day.value}`
                      ))}
                    </Typography>
                  </TableCell>
                </TableRow>
                {schedule.venueDetail ? (<TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Venue Details
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      {schedule.venueDetail && schedule.venueDetail.map((day: any, i) => (
                        <div>
                          {`${day.serviceCategory} (${day.venueType} ${day.from}-${day.to}), ${day.serviceDescription}${day.bookingType ? `, ${day.bookingType}` : ''}`}
                        </div>
                      ))}
                    </Typography>
                  </TableCell>
                </TableRow>) : null}
                <TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Customized Titles
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      Game - {schedule.gameDesc ? schedule.gameDesc : defaultName.event}
                    </Typography>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      Lane - {schedule.laneDesc ? schedule.laneDesc : defaultName.slot}
                    </Typography>
                  </TableCell>
                </TableRow>
                {schedule.perHour && schedule.perHour.visible && schedule.perHour.visible === true ? (
                  <TableRow>
                    <TableCell>
                      <Typography
                        color="textPrimary"
                        variant="subtitle2"
                      >
                        Booking Duration (in hrs)
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="body2"
                      >
                        {schedule.bookingDuration && schedule.bookingDuration.map((time: any, i) => (
                          `${i !== 0 ? ', ' : ''}${time.value} hour`
                        ))}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
                {schedule.perGame && schedule.perGame.visible && schedule.perGame.visible === true ? (
                  <>
                    <TableRow>
                      <TableCell>
                        <Typography
                          color="textPrimary"
                          variant="subtitle2"
                        >
                          Per {schedule.gameDesc ? schedule.gameDesc : defaultName.event} Duration
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          color="textSecondary"
                          variant="body2"
                        >
                          {schedule.perGameDuration} minutes
                        </Typography>
                      </TableCell>
                    </TableRow>
                  </>
                ) : null}
                {(schedule.minGuest || schedule.maxGuest) ? (
                  <TableRow>
                    <TableCell>
                      <Typography
                        color="textPrimary"
                        variant="subtitle2"
                      >
                        Min - Max Guest Allowed
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="body2"
                      >
                        {(schedule.minGuest && !schedule.maxGuest) ? `${schedule.minGuest} Guests (minimum)` : null}
                        {(schedule.maxGuest && !schedule.minGuest) ? `${schedule.maxGuest} Guests (maximum)` : null}
                        {(schedule.maxGuest && schedule.minGuest) ? `${schedule.minGuest} - ${schedule.maxGuest} Guests` : null}
                        {plan.packageStatus && schedule.guestPerPackage ? ` (${schedule.guestPerPackage} guests/package)` : null}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
                <TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Items Included
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {schedule.purchaseItems && schedule.purchaseItems.map((item) => (
                      <Typography
                        color="textSecondary"
                        variant="body2"
                      >
                        {item.name ? item.name : 'no items included'}
                        {item.price ? ` - ${item.currencySymbol}${item.price}, ${item.tax ? `${item.tax}%` : null}` : null}
                        {item.timeFrame === 'ALL' ? ', All Day' : null}
                        {item.timeFrame === 'PER' ? ', Per Hour/Event' : null}
                      </Typography>
                    ))}
                  </TableCell>
                </TableRow>
                {(plan.gameCardStatus && schedule.showGameCard) ?
                  <TableRow>
                    <TableCell>
                      <Typography
                        color="textPrimary"
                        variant="subtitle2"
                      >
                        Game Card Items Included
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {schedule.gameCardItems && schedule.gameCardItems.map((item) => (
                        <Typography
                          color="textSecondary"
                          variant="body2"
                        >
                          {item.id ? item.name : 'no items included'}
                          {item.price ? ` - ${item.currencySymbol ? item.currencySymbol : '$'}${item.price}, ${item.tax ? `${item.tax}%` : null}` : null}
                          {item.timeFrame === 'ALL' ? ', All Day' : item.timeFrame === 'PER' ? ', Per Hour/Event' : `, ${item.timeFrame} minutes`}
                        </Typography>
                      ))}
                    </TableCell>
                  </TableRow> : null}
                {schedule.reservationSlots && schedule.reservationSlots.map((slot: any, i) => (
                  <>
                    <TableRow>
                      <TableCell>
                        <Typography
                          color="textPrimary"
                          variant="subtitle2"
                        >
                          {`Reservation Timings Slot ${i + 1}`}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          color="textSecondary"
                          variant="body2"
                        >
                          {`${getTimeHHMM(slot.from, slot.fromMin)} - ${getTimeHHMM(slot.to, slot.toMin)}${plan.sessionStatus || (plan.packageStatus && schedule.reservationSlotType === 'session') ? `${slot.musicDes ? ` (${slot.musicDes})` : ''}` : `, Increment - ${slot.increment} min`}`}
                        </Typography>
                      </TableCell>
                    </TableRow>
                    {schedule.perGame && schedule.perGame.visible && schedule.perGame.visible === true ? (
                      <>
                        <TableRow>
                          <TableCell>
                            {slot.pricePerGame[0].price >= 0 ? (
                              <Typography
                                color="textPrimary"
                                variant="subtitle2"
                                sx={{
                                  mt: 1
                                }}
                              >
                                Price Per {schedule.gameDesc ? schedule.gameDesc : defaultName.event}
                              </Typography>
                            ) : null}
                          </TableCell>
                          <TableCell>
                            {slot.pricePerGame[0] && slot.pricePerGame[0].price >= 0 ? (
                              <>
                                {slot.pricePerGame && slot.pricePerGame.map((ppg: any) => (
                                  <Typography
                                    color="textSecondary"
                                    variant="body2"
                                    sx={{
                                      mt: 1
                                    }}
                                  >
                                    {`${ppg.type} - ${ppg.currencySymbol}${ppg.price}, ${ppg.tax ? `${ppg.tax}%` : null}, `}
                                    {`${ppg.items && ppg.items.length ? ppg.items.map((item) => `${item.name} `) : 'no items included'}`}
                                    {`${ppg.gcItems && ppg.gcItems.length ? ppg.gcItems.map((item) => `, ${item.name} `) : ', no items included'}`}
                                  </Typography>
                                ))}
                              </>
                            ) : null}
                          </TableCell>
                        </TableRow>
                      </>
                    ) : null}
                    {schedule.perHour && schedule.perHour.visible && schedule.perHour.visible === true ? (
                      <TableRow>
                        <TableCell>
                          {slot.pricePerHours[0].price >= 0 ? (
                            <Typography
                              color="textPrimary"
                              variant="subtitle2"
                              sx={{
                                mt: 1
                              }}
                            >
                              Price Per Hour
                            </Typography>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          {slot.pricePerHours[0].price >= 0 ? (
                            <>
                              {slot.pricePerHours[0] && slot.pricePerHours.map((pph: any, j) => (
                                <Typography
                                  color="textSecondary"
                                  variant="body2"
                                  sx={{
                                    mt: 1
                                  }}
                                >
                                  {pph.price >= 0 ? (
                                    <>
                                      {`${pph.guest} - ${pph.currencySymbol}${pph.price},  ${pph.tax ? `${pph.tax}%` : null}, ${pph.items && pph.items.length !== 0 ? pph.items.map((item) => `${item.name} `) : 'no items included'}, ${pph.gcItems && pph.gcItems.length !== 0 ? pph.gcItems.map((item) => `${item.name} `) : 'no items included'}`}
                                    </>
                                  ) : null}
                                </Typography>
                              ))}
                            </>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    ) : null}
                    {schedule.perPerson && schedule.perPerson.visible && schedule.perPerson.visible === true ? (
                      <>
                        <TableRow>
                          <TableCell>
                            <Typography
                              color="textPrimary"
                              variant="subtitle2"
                              sx={{
                                mt: 1
                              }}
                            >
                              Price Per Person
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <>
                              {slot.pricePerPerson && slot.pricePerPerson.map((ppp: any) => (
                                <Typography
                                  color="textSecondary"
                                  variant="body2"
                                  sx={{
                                    mt: 1
                                  }}
                                >
                                  {ppp.type}
                                  {ppp.timeFrame && ppp.timeFrame.map((tf: any) => (
                                    <>
                                      <div>
                                        Price - {tf.currencySymbol}{tf.price},  {tf.tax ? `${tf.tax}%,` : null} {tf.time} {tf.time == 1 ? 'Hour, ' : 'Hours, '}
                                        {tf.items && tf.items.length ? tf.items.map((item) => `${item.name} `) : 'no items included'}.
                                        {ppp.isSlotSetting ? ` Slot count for ${tf.minGuest}-${tf.maxGuest} Guests - ${tf.slotCount}` : null}
                                      </div>
                                    </>
                                  ))}
                                </Typography>
                              ))}
                            </>
                          </TableCell>
                        </TableRow>
                      </>
                    ) : null}
                  </>
                ))}
                {(schedule.purchaseItems && schedule.purchaseItems[0].name) ? (
                  <TableRow>
                    <TableCell>
                      <Typography
                        color="textPrimary"
                        variant="subtitle2"
                      >
                        Item Per Price
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        color="textSecondary"
                        variant="body2"
                      >
                        {schedule.purchaseItems && schedule.purchaseItems.map((ppi: any, j) => (
                          `${j === 0 ? '' : ', '}${ppi.name} - $${ppi.price}, ${ppi.tax ? `${ppi.tax}%` : null}`
                        ))}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : null}
                {schedule.bookingDepositDetails ? (<TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Booking Upfront Deposit Details
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      <div>
                        {schedule.bookingDepositDetails.upfrontDepositStatus === 'true' ? `Upfront Deposit - ${schedule.bookingDepositDetails.depositSymbol === 'flat' ? '$' : ''}${schedule.bookingDepositDetails.depositAmount}${schedule.bookingDepositDetails.depositSymbol === 'perc' ? '%' : ''}` : 'No Upfront Deposit'}
                      </div>
                      <div>
                        {schedule.bookingDepositDetails.refundStatus === 'true' ? (schedule.bookingDepositDetails.refundType === 'partial' ? `Refund - ${schedule.bookingDepositDetails.refundSymbol === 'flat' ? '$' : ''}${schedule.bookingDepositDetails.refundAmount}${schedule.bookingDepositDetails.refundSymbol === 'perc' ? '%' : ''}` : 'Full Refund') : 'Non-Refundable'}
                      </div>
                    </Typography>
                  </TableCell>
                </TableRow>) : null}
                {schedule.waitDepositDetails ? (<TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Waitlist Upfront Deposit Details
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      <div>
                        {schedule.waitDepositDetails.upfrontDepositStatus === 'true' ? `Upfront Deposit - ${schedule.waitDepositDetails.depositSymbol === 'flat' ? '$' : ''}${schedule.waitDepositDetails.depositAmount}${schedule.waitDepositDetails.depositSymbol === 'perc' ? '%' : ''}` : 'No Upfront Deposit'}
                      </div>
                      <div>
                        {schedule.waitDepositDetails.refundStatus === 'true' ? (schedule.waitDepositDetails.refundType === 'partial' ? `Refund - ${schedule.waitDepositDetails.refundSymbol === 'flat' ? '$' : ''}${schedule.waitDepositDetails.refundAmount}${schedule.waitDepositDetails.refundSymbol === 'perc' ? '%' : ''}` : 'Full Refund') : 'Non-Refundable'}
                      </div>
                    </Typography>
                  </TableCell>
                </TableRow>) : null}
                {plan && plan.processingFeeDetails && plan.processingFeeDetails.details && plan.processingFeeDetails.details.length ? (<TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Service Fee Details
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      {plan.processingFeeDetails.details.map((fee: any, j) => (
                        <div>
                          {fee.name ? `${fee.name} - ${fee.amountFlat ? `$${fee.amountFlat}` : ''} ${fee.amountPer ? ` ${fee.amountPer}%` : ''}` : null}
                        </div>
                      ))}
                    </Typography>
                  </TableCell>
                </TableRow>) : null}
                <TableRow>
                  <TableCell>
                    <Typography
                      color="textPrimary"
                      variant="subtitle2"
                    >
                      Notes
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography
                      color="textSecondary"
                      variant="body2"
                    >
                      {schedule.note}
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>
        </>}
    </>
  );
};

export default BuyNowTabContent;
