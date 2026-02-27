import React, { FC, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  IconButton,
  List,
  ListItem,
  ListItemSecondaryAction,
  ListItemText,
  Tooltip,
  Typography,
  Button,
  Skeleton,
  InputAdornment,
  TextField
} from '@material-ui/core';
import { Spinner } from 'src/components/common';
import useAuth from 'src/hooks/useAuth';
import PlusIcon from '../../icons/Plus';
import ChevronRightIcon from '../../icons/ChevronRight';
import BuyNowTabContent from './BuyNowTabContent';
import PartyEventTabContent from './PartyEventTabContent';
import SearchIcon from "../../icons/Search";
import { Asf } from '../../services';
import DeleteDialog from 'src/components/common/DeleteDialog';
import { setAccountDetails, setPlanUpdate } from 'src/slices/accounting';
import { useDispatch, useSelector } from 'src/store';
import { setBuyNowErrors, setBuyNowUpdate, setFrequencyError, setIndex, setIsEdit, setMaxIndex, setNewPlan, setOutletRegion, setSameTimeFrameValidation, setSchedule, setScheduleDetail, setScheduleTypeIndex, setScheduleUpdate, setServiceItemType, setSlotType, setTimeframeError, setType } from 'src/slices/serviceItem';
import { Utils } from 'src/services/Utils';

interface ServicePlanListProps {
  outletId: string;
  serviceId: string;
  serviceConfigId: string;
  serviceItemType: string;
  edit: boolean;
  region?: string;
  setCurrentTab?: any;
  currentTab?: string;
  isCopied?: any;
  setIsCopied?: any;
  // serviceDetail: any;
}

const ServicePlanList: FC<ServicePlanListProps> = (props: ServicePlanListProps) => {
  // const { settings } = useSettings();
  const { outletId, serviceId, serviceConfigId, serviceItemType, edit, isCopied, setIsCopied, setCurrentTab, currentTab } = props;
  const navigate = useNavigate();
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { outletRegion } = useSelector((state) => state.serviceItem)
  const [planList, setPlanList] = useState<any[]>([]);
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [planDetail, setPlanDetail] = useState<{}>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [venueList, setVenueList] = useState<any>({});
  const [openDialog, setOpenDialog] = useState(false);
  const planIndex = localStorage.getItem('planListIndex');
  const [dialogTitle, setDialogTitle] = useState<string>('');
  const [dialogBody, setDialogBody] = useState<string>('');
  const [isPlanLoading, setIsPlanLoading] = useState<boolean>(false);
  const [isPlanDisabled, setIsPlanDisabled] = useState<boolean>(false);
  const [selectedPlanId, setSelectedPlanId] = useState('');

  const outTimes = localStorage.getItem('outletTimes');
  const outletTimes = JSON.parse(outTimes);

  const handlePlanDetail = (planData: any) => {
    const ini = Utils.copy(planData);

    // Sorting schedules by scheduleIndex to maintain consistency
    ini.schedules.sort((a, b) => a.scheduleIndex - b.scheduleIndex);

    // Find the maximum scheduleIndex & store in redux
    const maxScheduleIndex = ini.schedules.reduce((max, obj) => {
      return Math.max(max, obj.scheduleIndex);
    }, Number.NEGATIVE_INFINITY);

    setPlanDetail(ini);
    dispatch(setMaxIndex(maxScheduleIndex));

  }

  const handleSelectedSchedule = async (i: number, plan: any) => {
    setIsPlanLoading(true);
    try {
      const response = await Asf.user.getPlanDetail({ id: plan.id, outletId: plan.outletId });
      if (response && response.status && response.status === 200) {
        // setPlanDetail(response.serviceItems);   // commented - sort schedules according to index
        handlePlanDetail(response.serviceItems);
        setSelectedPlanId(plan.id);
        localStorage.setItem('planListIndex', plan.id);
        setIsCopied("");
      } else {
        console.log("error", response);
      }
    } catch (error) {
      console.log("catch error", error);
      dispatch(setAccountDetails({}));
    }
    setIsPlanLoading(false);
  };

  useEffect(() => {
    if (serviceItemType === 'BUY_NOW' && planList && planList.length) {
      setSelectedPlanId(planIndex ? planIndex : planList[0].id);
    }

    resetRedux();

  }, [planList]);

  useEffect(() => {
    if (isPlanDisabled) {
      getServicePlanList();
    }
  }, [isPlanDisabled]);

  const resetRedux = () => {
    dispatch(setIsEdit(false));
    dispatch(setSchedule(undefined));
    dispatch(setIndex(0));
    dispatch(setMaxIndex(0));
    dispatch(setNewPlan(false));
    dispatch(setType(''));
    dispatch(setScheduleTypeIndex(null));
    dispatch(setScheduleDetail(undefined));
    dispatch(setBuyNowErrors({}));
    dispatch(setFrequencyError(false));
    dispatch(setTimeframeError(false));
    dispatch(setSameTimeFrameValidation(false));
    dispatch(setServiceItemType(""));
    dispatch(setSlotType(['session']));
    dispatch(setBuyNowUpdate(false));
    dispatch(setScheduleUpdate({
      isUpdated: false,
      index: []
    }));
    const re = sessionStorage.getItem('region');
    dispatch(setOutletRegion(re));
  }

  const getServicePlanList = async (isDisabled?: boolean) => {
    setIsLoading(true);
    try {
      let isDisabledFilter = isDisabled || currentTab === 'disable';
      const response = await Asf.user.getServicePlanList(outletId, serviceId, serviceConfigId, isDisabledFilter ? "BUY_NOW" : serviceItemType, '', '', '', '', isDisabledFilter);
      setPlanList(response.serviceItems);
      setFilteredList(response.serviceItems);
      if (isCopied) {
        const index = response.serviceItems.findIndex((items: any) => items.id === isCopied);
        handleSelectedSchedule(index, response.serviceItems[index]);
      } else if (planIndex) {
        const index = response.serviceItems.findIndex((si) => si.id === planIndex);
        handleSelectedSchedule(parseInt(index), response.serviceItems[parseInt(index)]);
      } else {
        handleSelectedSchedule(0, response.serviceItems[0]);
      }
      setIsPlanDisabled(false);
      if (currentTab === 'disable') {
        setCurrentTab('disable');
      }
      console.log('planDetail = ', planDetail);
    } catch (error) {
      console.log('Error', error);
      setIsPlanDisabled(false);
    }
    setIsLoading(false);
  };

  const getServicePlanListByTag = async () => {
    setIsLoading(true);
    try {
      let fetchPlanList = {
        outletId: outletId,
        tagId: [
          serviceItemType
        ],
        serviceId: serviceId,
        serviceConfigId: serviceConfigId,
        serviceItemType: "BUY_NOW"
      }

      const response = await Asf.user.getServicePlanListByTag(fetchPlanList);
      if (response.status === 200) {
        setPlanList(response.serviceItems);
        setFilteredList(response.serviceItems);
        // setPlanDetail(response.serviceItems[0]);    // call plan detail API for fetching all details
        handleSelectedSchedule(0, response.serviceItems[0]);  // plan detail API fix

      }
      console.log('planDetail = ', planDetail);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  }

  const getVenueDetailList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getVenueDetailList(outletId);
      // setVenueOptions(response.venueList.venueOptions);
      // setVenueType(response.venueList.venueType);
      // setServiceCategory(response.venueList.serviceCategory);
      // setServiceDescription(response.venueList.seviceDescription);
      setVenueList(response.venueList);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (isCopied) {
      if (serviceItemType !== "BUY_NOW") {
        props.setCurrentTab("buynow");
      } else {
        getServicePlanList();
      }
    }
  }, [isCopied]);

  useEffect(() => {
    if (serviceItemType === 'BUY_NOW') {
      getServicePlanList();
    } else if (serviceItemType === 'DISABLE') {
      getServicePlanList(true);
    } else {
      getServicePlanListByTag();
    }
    getVenueDetailList();
  }, [serviceItemType]);

  const handleAddServicePlan = () => {
    // if (outletTimes && outletTimes.timings) {
    if (venueList && venueList.bookingType && venueList.bookingType.length) {
      localStorage.setItem('serviceItemCreate', JSON.stringify({
        serviceDetail: props,
        venueList: venueList,
        region: outletRegion
      }));
      navigate(`/app/outlets/${outletId}/service/create-plan`);
      // Reset Accounting Redux for new plan creation
      dispatch(setAccountDetails({}))
    } else {
      setOpenDialog(true);
      setDialogTitle("Venue Details not added");
      setDialogBody('Please add Venue Details first in order to add a plan.');
    }
    // } else {
    //   setOpenDialog(true);
    //   setDialogTitle("Outlet Timings not set");
    //   setDialogBody('Please set Outlet Timings first in order to add a plan.');
    // }
  };

  const handleCancel = () => {
    setOpenDialog(false);
    // handleDeleteVenueCategory(true);
  };

  return (
    <>
      <Spinner show={isPlanLoading} />
      <DeleteDialog
        cancelText="OK"
        // color="error"
        // okText="OK"
        open={openDialog}
        title={dialogTitle}
        handleClose={handleCancel}
        // handleOk={handleConfirm}
        icon
      >
        <Grid>{dialogBody}</Grid>
      </DeleteDialog>
      <Box
        sx={{
          m: 1,
          maxWidth: '100%',
          width: 500
        }}
      >
        <TextField
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            )
          }}
          onChange={(event: any) => {
            const { target: { value } } = event;
            const result = planList.filter((plan: any) => (plan.title).toLowerCase().includes(value.toLowerCase()));
            if (value) {
              setFilteredList(result);
              localStorage.setItem("planListIndex", "");
              setSelectedPlanId('');
              setPlanDetail(undefined);
            } else {
              setFilteredList(planList);
              localStorage.setItem("planListIndex", planList[0].id);
              setSelectedPlanId(planList[0].id);
              if (planList[0].schedules && planList[0].schedules.length) {
                setPlanDetail(planList[0]);
              } else {
                handleSelectedSchedule(0, planList[0]);
              }
            }
          }}
          placeholder="Search Plans"
          // value={query}
          variant="outlined"
        />
      </Box>
      <Grid
        container
        spacing={2}
        sx={{ mt: 2 }}
      >
        <Grid
          item
          md={3}
        >
          {(user.role !== 'ADM' && edit && serviceItemType === 'BUY_NOW') ? (
            <Box sx={{ mb: 2 }}>
              <Button
                color="primary"
                size="small"
                startIcon={<PlusIcon />}
                variant="contained"
                onClick={handleAddServicePlan}
              >
                Add More
              </Button>
            </Box>
          ) : null}
          {isLoading ? <Skeleton variant="rectangular" width="100%" height={200} />
            :
            <>
              {filteredList.length ? (
                <Card>
                  <List>
                    {filteredList.map((plan, i) => (
                      <ListItem
                        divider={i < filteredList.length - 1}
                        key={plan.id}
                        onClick={() => handleSelectedSchedule(i, plan)}
                        selected={selectedPlanId === plan.id}
                      >
                        <ListItemText>
                          <Typography
                            color="textPrimary"
                            variant="subtitle2"
                          >
                            {plan.title}
                          </Typography>
                        </ListItemText>
                        <ListItemSecondaryAction>
                          <Tooltip
                            title="view"
                            disableHoverListener
                          >
                            <IconButton
                              edge="end"
                              onClick={() => handleSelectedSchedule(i, plan)}
                            >
                              <ChevronRightIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </ListItemSecondaryAction>
                      </ListItem>
                    ))}
                  </List>
                </Card>
              ) : (
                <Typography
                  color="textPrimary"
                  variant="subtitle2"
                >
                  No plans added
                </Typography>
              )}
            </>}
        </Grid>
        {isLoading ?
          <Grid
            item
            md={9}
          >
            <Skeleton variant="rectangular" width="700%" height={200} sx={{ mt: 6 }} />
          </Grid>
          :
          <>
            {filteredList.length ? (
              <Grid
                item
                md={9}
              >
                {/* {serviceItemType === 'BUY_NOW' ? ( */}
                {planDetail &&
                  <BuyNowTabContent
                    plan={planDetail}
                    edit={edit}
                    venueList={venueList}
                    region={outletRegion}
                    setIsCopied={setIsCopied}
                    setIsPlanDisabled={setIsPlanDisabled}
                  />
                }

                {/* ) : null} */}
                {serviceItemType === 'PARTY_EVENT' ? (
                  <PartyEventTabContent
                    plan={planDetail}
                    edit={edit}
                  />
                ) : null}
              </Grid>
            ) : null}
          </>}
      </Grid>
    </>
  );
};

export default ServicePlanList;
