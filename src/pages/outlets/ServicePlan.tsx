import React, { FC, ChangeEvent, useState, useEffect } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Divider,
  Skeleton
} from '@material-ui/core';
import ServicePlanList from './ServicePlanList';
import { Asf } from 'src/services';
import { Spinner } from 'src/components/common';
// import useSettings from '../../hooks/useSettings';

interface ServicePlanProps {
  outletId: string;
  businessId: string;
  serviceId: string;
  serviceConfigId: string;
  edit: boolean;
  region?: string;
  // serviceDetail: any;
}

const tabs = [
  { label: 'Buy Now (All)', value: 'buynow' },
  { label: 'Disabled', value: 'disable'}
  // { label: 'Party & Events', value: 'party' }
];

const ServicePlan: FC<ServicePlanProps> = (props: ServicePlanProps) => {
  // const { settings } = useSettings();
  const [currentTab, setCurrentTab] = useState<string>(sessionStorage.getItem('planCurrentTab') ? sessionStorage.getItem('planCurrentTab') : 'buynow');
  const {outletId, businessId} = props;
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [tagList, setTagList] = useState<any[]>([]);
  const [isCopied, setIsCopied] = useState<any>("");

  const handleTabsChange = (event: ChangeEvent<{}>, value: string): void => {
    setCurrentTab(value);
    sessionStorage.setItem('planCurrentTab', value);
  };

  const getTagList = async () => {
    try {
      setIsLoading(true);
      const response = await Asf.user.getOutletTagList(businessId, outletId);
      if (response.status === 200) {
        let newList = [];
        response.tagList.forEach((item) => {
          newList.push({
            label: item.tagName,
            value: item.tagId
          })
        })
        // disabled tab
        tabs.splice(1, 1);
        newList.push({ label: 'Disabled', value: 'disable'});
        // disable tab
        setTagList([...tabs, ...newList]);
      } else {
        setTagList(tabs);
      }
      
      setIsLoading(false);
      console.log('tagList = ', response.tagList);
    } catch (error) {
      console.log('Error', error);
      setTagList(tabs);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getTagList();
  }, []);

  return (
    <>
      {isLoading ? <Skeleton variant="rectangular" width="100%" height={50} /> :
      <Tabs
        indicatorColor="primary"
        onChange={handleTabsChange}
        scrollButtons="auto"
        textColor="primary"
        value={currentTab}
        variant="scrollable"
      >
        {tagList.map((tab) => (
          <Tab
            key={tab.value}
            label={tab.label}
            value={tab.value}
          />
        ))}
      </Tabs>}
      <Divider />
      <Box>
        {currentTab === 'buynow' && (
        <ServicePlanList
          {...props}
          serviceItemType="BUY_NOW"
          setCurrentTab={setCurrentTab}
          isCopied={isCopied}
          setIsCopied={setIsCopied}
        />
        )}
        {currentTab === 'disable' && (
        <ServicePlanList
          {...props}
          serviceItemType="DISABLE"
          setCurrentTab={setCurrentTab}
          currentTab={currentTab}
          isCopied={isCopied}
          setIsCopied={setIsCopied}
        />
        )}
        {currentTab !== 'buynow' && currentTab !== 'disable' && (
        <ServicePlanList
          {...props}
          serviceItemType={currentTab}
          setCurrentTab={setCurrentTab}
          isCopied={isCopied}
          setIsCopied={setIsCopied}
        />
        )}
        {currentTab === 'party' && (
        <ServicePlanList
          {...props}
          serviceItemType="PARTY_EVENT"
          setCurrentTab={setCurrentTab}
          isCopied={isCopied}
          setIsCopied={setIsCopied}
        />
        )}
      </Box>
    </>
  );
};

export default ServicePlan;
