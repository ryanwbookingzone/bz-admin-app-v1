import React, { useState, useEffect } from 'react';
import type { FC, ChangeEvent } from 'react';
import {
  Box,
  Divider,
  Tab,
  Tabs,
} from '@material-ui/core';
import Bookings from 'src/pages/bookings/Bookings';
import OutletManagerTab from 'src/pages/outlets/OutletManagerTab';
import MembershipPlanList from 'src/pages/outlets/MembershipPlanList';
import VenueDetail from 'src/pages/venueDetail/VenueDetail';
import OutletServiceList from '../../../pages/outlets/OutletServiceList';
import AddonList from 'src/pages/addons/AddonList';
import DealTagList from 'src/pages/metatags/DealTagList';
import KioskBookings from 'src/pages/bookings/KioskBookings';

interface OutletTabsProps {
  outletId: string;
  detail: any;
  businessId: any
}

const tabs = [
  { label: 'Service', value: 'service' },
  { label: 'Manager', value: 'manager' },
  { label: 'Bookings', value: 'bookings' },
  { label: 'Kiosk Bookings', value: 'kiosk' },
  { label: 'Venue Detail', value: 'venueDetail' },
  { label: 'Add ons', value: 'addon' },
  { label: 'Deal Tags', value: 'metatag' }
];

const OutletTabs: FC<OutletTabsProps> = (props) => {
  const [currentTab, setCurrentTab] = useState<string>('service');
  const handleTabsChange = (event: ChangeEvent<{}>, value: string): void => {
    setCurrentTab(value);
    localStorage.setItem('currentTab', value);
  };

  useEffect(() => {
    const tab = localStorage.getItem('currentTab');
    if (tab) {
      setCurrentTab(tab);
    } else {
      setCurrentTab('service');
    }
  }, []);

  return (
    <>
      <Tabs
        indicatorColor="primary"
        onChange={handleTabsChange}
        scrollButtons="auto"
        textColor="primary"
        value={currentTab}
        variant="scrollable"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.value}
            label={tab.label}
            value={tab.value}
          />
        ))}
      </Tabs>
      <Divider />
      <Box>
        {currentTab === 'service' && <OutletServiceList {...props} />}
        {currentTab === 'manager' && <OutletManagerTab {...props} />}
        {currentTab === 'bookings' && <Bookings {...props} />}
        {currentTab === 'kiosk' && <KioskBookings {...props} />}
        {currentTab === 'venueDetail' && <VenueDetail {...props} currentTab={currentTab} />}
        {currentTab === 'addon' && <AddonList {...props} />}
        {currentTab === 'metatag' && <DealTagList {...props} />}
      </Box>
    </>
  );
};

export default OutletTabs;
