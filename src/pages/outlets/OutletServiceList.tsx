import { Box, Button, Container, RadioGroup, Radio, FormControlLabel, FormControl, Skeleton } from '@material-ui/core';
import React, { FC, useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useNavigate } from 'react-router-dom';
import useIsMountedRef from 'src/hooks/useIsMountedRef';
import useSettings from 'src/hooks/useSettings';
import useAuth from 'src/hooks/useAuth';
import gtm from 'src/lib/gtm';
import { Asf } from 'src/services';
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import PlusIcon from '../../icons/Plus';
import { ServiceListTable } from '../../components/dashboard/outlet';

const BzServiceList = [
  {
    active: true,
    template: {},
    icon: 'bowling',
    sk: 'BOWLING',
    description: 'no description 2',
    id: 'bz-8f6ce062-d8fe-4d4f-abe5-3b9b710449ab',
    name: 'Bowling'
  },
  // {
  //   active: false,
  //   template: {},
  //   icon: 'food_zone',
  //   sk: 'FOOD_ZONE',
  //   description: 'no description',
  //   id: 'bz-842aafed-3a1a-44f0-acd3-d422e1467a0a',
  //   name: 'Food Zone'
  // },
  {
    active: false,
    template: {},
    icon: 'Golf',
    sk: 'GOLF',
    description: 'no description',
    id: 'bz-9ca00a48-9c69-4b62-8087-1193ed12063a',
    name: 'Golf'
  },
  {
    active: false,
    template: {},
    icon: 'movies',
    sk: 'MOVIES',
    description: 'no description',
    id: 'bz-1fc07cab-fcfb-4a52-8df8-9d217ccd5103',
    name: 'Movies'
  },
  // {
  //   active: false,
  //   template: {},
  //   icon: 'party_&_events',
  //   sk: 'PARTY_&_EVENTS',
  //   description: 'no description 2',
  //   id: 'bz-7df74b10-0554-4e91-a0fc-c5532dfce40a',
  //   name: 'Party & Events'
  // },
  // {
  //   active: false,
  //   template: {},
  //   icon: 'trampoline_park',
  //   sk: 'TRAMPOLINE_PARK',
  //   description: 'no description',
  //   id: 'bz-fe7879c6-769f-4f2c-9785-ae6801937570',
  //   name: 'Trampoline Park'
  // }
];

interface OutletServiceListProps {
  outletId: string;
  detail: any;
}

const OutletServiceList: FC<OutletServiceListProps> = (props: OutletServiceListProps) => {
  const { outletId, detail } = props;
  const isMountedRef = useIsMountedRef();
  const { settings } = useSettings();
  const params = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [serviceList, setServiceList] = useState([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showServicesDialog, setShowServicesDialog] = useState(false);
  const [value, setValue] = useState('');
  const [services, setServices] = useState<any[]>([]);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    if (detail && detail.timingDetails) {
      localStorage.setItem('outletTimes', JSON.stringify(detail.timingDetails));
    }
    getAvailableServiceList();
  }, []);

  const getAvailableServiceList = async () => {
    try {
      const response = await Asf.user.getServiceList();
      console.log(response);
      setServices(response.services);
    } catch (error) {
      console.log('Error', error);
    }
    getServiceList();
  };

  const getServiceList = useCallback(async () => {
    setIsLoading(true);
    try {
      // if (managerId) {
      //   const response = await Asf.user.getManagerOutletList(managerId);
      //   console.log('ServiceList', response.services);
      // } else {
      //   const response = await Asf.user.getOutletServiceList(outletId);
      //   console.log('ServiceList', response.services);
      // }
      const response = await Asf.user.getOutletServiceList(outletId);
      console.log('ServiceList', response.services);
      if (isMountedRef.current) {
        setServiceList(response.services);
      }
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
    setIsLoading(false);
  }, [isMountedRef]);

  useEffect(() => {
    services.forEach((service) => {
      const outletService = serviceList.find((ser) => ser.serviceId === service.sk);
      if (outletService) {
        service.active = false;
      }
    });
    setServices(services);
  }, [serviceList]);

  if (!serviceList) {
    return null;
  }

  const handleChange = (e) => {
    setValue(e.target.value);
  };

  const handleConfirm = () => {
    setShowServicesDialog(false);
    const outObj = {
      businessId: detail.businessId,
      outletId: params.outletId,
      address: detail.address,
      name: detail.name,
      serviceId: value
    };
    console.log('out obj = ', outObj);
    navigate(`/app/outlets/${params.outletId}/service`, {
      state: {
        outletDetail: outObj,
        edit: true
      }
    });
  };

  return (
    <>
      <ConfirmDialogNew
        open={showServicesDialog}
        title="Select service template to add service"
        handleClose={() => setShowServicesDialog(false)}
        cancelText="Cancel"
        okText="Confirm"
        handleOk={handleConfirm}
      >
        <FormControl component="fieldset">
          <RadioGroup
            value={value}
            onChange={handleChange}
          >
            {services.map((service: any) => (
              <FormControlLabel
                name={service.sk}
                value={service.sk}
                disabled={!service.active}
                control={<Radio color="primary" />}
                label={service.name === 'Bowling' ? 'Entertainment' : service.name}
              />
            ))}
          </RadioGroup>
        </FormControl>
      </ConfirmDialogNew>
      {(user.role !== 'ADM') ? (
        <Box sx={{ py: 2 }}>
          <Button
            color="primary"
            startIcon={<PlusIcon fontSize="small" />}
            sx={{ m: 1 }}
            variant="contained"
            onClick={() => setShowServicesDialog(true)}
          >
            Add Service
          </Button>
        </Box>
      ) : null}
      {isLoading ? <Skeleton variant="rectangular" width="100%" height={150} />
        :
        <Box sx={{ minWidth: 700 }}>
          <Container maxWidth={settings.compact ? 'xl' : false}>
            {/* <Spinner show={isLoading} /> */}
            <ServiceListTable services={serviceList} />
          </Container>
        </Box>
      }
    </>
  );
};
export default OutletServiceList;
