import React, { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  Button,
  Divider,
  Drawer,
  Hidden,
  Typography
} from '@material-ui/core';

import TagIcon from '@material-ui/icons/LocalOfferOutlined';
import BackupTableIcon from '@material-ui/icons/BackupTable';
import GiftCardIcon from '@material-ui/icons/CardGiftcard';
import PromoIcon from '@material-ui/icons/ConfirmationNumberOutlined';
import OutletIcon from '@material-ui/icons/Store';
import { useTranslation } from 'react-i18next';
import useAuth from '../../hooks/useAuth';
import useSettings from '../../hooks/useSettings';
import ChartSquareBarIcon from '../../icons/ChartSquareBar';
import UserIcon from '../../icons/User';
import CalendarIcon from '@material-ui/icons/CalendarToday';
import ExternalLink from '../../icons/ExternalLink';
import ComputerIcon from '@material-ui/icons/LaptopMac';
import ManageAccountsIcon from '@material-ui/icons/ManageAccounts';
import CRMIcon from '@material-ui/icons/Dvr';
import BriefcaseIcon from '../../icons/Briefcase';
import SupportIcon from '@material-ui/icons/SupportAgent';
import BookingsIcon from '@material-ui/icons/LocalMovies';
import AssessmentIcon from '@material-ui/icons/Assessment';
import AccountingIcon from '@material-ui/icons/Group';
import NavSection from '../NavSection';
import Scrollbar from '../Scrollbar';
import { Asf } from 'src/services';
import { decodeFileBase64 } from 'src/services/EncodingDecoding';

interface DashboardSidebarProps {
  onMobileClose: () => void;
  openMobile: boolean;
}

// const sections = [
//   {
//     title: 'General',
//     items: [
//       {
//         title: 'Overview',
//         path: '/dashboard',
//         icon: <ChartSquareBarIcon fontSize="small" />
//       },
//       {
//         title: 'Bowling',
//         path: '/outlets',
//         icon: <ChartPieIcon fontSize="small" />
//       },
//       {
//         title: 'Outlets',
//         path: '/outlets',
//         icon: <ChartPieIcon fontSize="small" />
//       },
//       {
//         title: 'Businesses',
//         path: '/businesses',
//         icon: <UsersIcon fontSize="small" />
//       },
//       {
//         title: 'Account',
//         path: '/dashboard/account',
//         icon: <UserIcon fontSize="small" />
//       }
//     ]
//   }
// ];

const defaultMGRItems = [
  {
    title: 'Bookings',
    path: '/app/bookings',
    icon: <BookingsIcon fontSize="small" />,
    id: "yLsgM9d6qd"
  },
  {
    title: 'Overview',
    path: '/app/dashboard',
    icon: <ChartSquareBarIcon fontSize="small" />,
    id: "F7AHpV7ZHs"
  },
  {
    title: 'Form Submissions',
    path: '/app/submissions',
    icon: <BackupTableIcon fontSize="small" />,
    id: "LKZ1PC96PH"
  },
  {
    title: 'Outlets',
    path: '/app/outlets',
    icon: <OutletIcon fontSize="small" />,
    id: "QttjixzcGF"
  },
  {
    title: 'Calendar',
    path: '/app/calendar',
    icon: <CalendarIcon fontSize="small" />,
    id: "gwMlFi71Jb"
  },
  {
    title: 'GiftCard',
    path: '/app/giftcard/new',
    icon: <GiftCardIcon fontSize="small" />,
    id: "mHyGgYj9s5"
  },
  // {
  //   title: 'Tags',
  //   path: '/app/metatag',
  //   icon: <TagIcon fontSize="small" />
  // },
  {
    title: 'Account',
    path: '/app/account',
    icon: <UserIcon fontSize="small" />,
    id: "XxdCyMU0Tn"
  },
  {
    title: 'Plugin',
    path: '/app/plugin',
    icon: <ExternalLink fontSize="small" />,
    id: "WVEhEfVpnR"
  }
]

const defaultBIZItems = [
  {
    title: 'Bookings',
    path: '/app/bookings',
    icon: <BookingsIcon fontSize="small" />
  },
  {
    title: 'Overview',
    path: '/app/dashboard',
    icon: <ChartSquareBarIcon fontSize="small" />
  },
  {
    title: 'Form Submissions',
    path: '/app/submissions',
    icon: <BackupTableIcon fontSize="small" />
  },
  {
    title: 'Outlets',
    path: '/app/outlets',
    icon: <OutletIcon fontSize="small" />
  },
  {
    title: 'Calendar',
    path: '/app/calendar',
    icon: <CalendarIcon fontSize="small" />
  }, 
  {
    title: 'Plugin',
    path: '/app/plugin',
    icon: <ExternalLink fontSize="small" />
  },
  {
    title: 'Promo Code',
    path: '/app/promocode',
    icon: <PromoIcon fontSize="small" />
  },
  {
    title: 'GiftCard',
    path: '/app/giftcard/list',
    icon: <GiftCardIcon fontSize="small" />
  },
  {
    title: 'Tags',
    path: '/app/metatag',
    icon: <TagIcon fontSize="small" />
  },
  {
    title: 'Accounting',
    path: '/app/accounting',
    icon: <AccountingIcon fontSize="small" />
  },
  {
    title: 'User Permission',
    path: '/app/useraccess',
    icon: <ManageAccountsIcon fontSize="small" />
  },
  {
    title: 'Report',
    path: '/app/iframe-report',
    icon: <AssessmentIcon fontSize="small" />
  },
  {
    title: 'Account',
    path: '/app/account',
    icon: <UserIcon fontSize="small" />
  }
]

const sections = {
  ADM: [{
    title: 'General',
    items: [
      {
        title: 'Overview',
        path: '/app/dashboard',
        icon: <ChartSquareBarIcon fontSize="small" />
      },
      // {
      //   title: 'Bookings',
      //   path: '/app/Bookings',
      //   icon: <ClockIcon fontSize="small" />
      // },
      {
        title: 'Services',
        path: '/app/services',
        icon: <BriefcaseIcon fontSize="small" />
      },
      {
        title: 'Businesses',
        path: '/app/businesses',
        icon: <OutletIcon fontSize="small" />
      },
      {
        title: 'Account',
        path: '/app/account',
        icon: <UserIcon fontSize="small" />
      }
    ]
  }],
  BIZ: [{
    title: 'General',
    items: defaultBIZItems,
  }],
  MGR: [{
    title: 'General',
    items: defaultMGRItems
  }]
};

const DashboardSidebar: FC<DashboardSidebarProps> = (props) => {
  const { onMobileClose, openMobile } = props;
  const location = useLocation();
  const { t } = useTranslation();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const { settings } = useSettings();
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);
  const [sections1, setSections1] = useState<any>(sections);
  useEffect(() => {
    // test
    setSelectedTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    setTimeout(() => {
      if (user.role === "MGR" && user.permissions && user.permissions.length > 0) {
        var filteredItem = [];
        defaultMGRItems.forEach((item: any) => {
          const index = user.permissions.findIndex((permissions) => permissions.id === item.id);
          if (index > -1) {
            filteredItem.push(item);
          }
        });
        setSections1({
          ...sections1,
          "MGR": [{
            title: 'General',
            items: filteredItem
          }]
        });
        const pathindex = filteredItem.findIndex((item: any) => item.path === location.pathname);
        if (pathindex === -1) {
          navigate("/401");
        }
      }
      if (user.role === "BIZ" && user.isBAdmin) {
        var filteredValues = defaultBIZItems.filter((item: any) => !("/app/useraccess").includes(item.path));
        setSections1({
          ...sections1,
          "BIZ": [{
            title: 'General',
            items: filteredValues
          }]
        });
      }
    }, 100);
  }, []);

  const isValidToken = (accessToken: string): boolean => {
    if (!accessToken) {
      return false;
    }

    return true;
  };

  const setSession = (accessToken: string | null): void => {
    if (accessToken) {
      Asf.storage.store('accessToken', accessToken);
    } else {
      Asf.storage.remove('accessToken');
    }
  };

  const handleSwitchBusiness = () => {
    navigate(`/app/businesses`);
    const adminId =  Asf.storage.retrieve('adminId');
    const accessToken = Asf.storage.retrieve('accessToken');
    const encodedData = Asf.storage.retrieve('user');
    let user = decodeFileBase64(encodedData);
    // reset auth data to original
    user.id = adminId;
    user.role = 'ADM';
    delete user.name;
    delete user.userId;
    delete user.userRole;
    console.log('api', user);
    // Here you should extract the complete user profile to make it
    // available in your entire app.
    // The auth state only provides basic information.
    if (accessToken && isValidToken(accessToken) && user) {
      setSession(accessToken);
      updateUser(user);
    } else {
      console.log('access code not valid');
    }
  };

  const externalLinks = (
    <>
      <div>
        <Button href="https://app.bookingzone.com/" fullWidth target="_blank" className='bz-menu-items' sx={{ mt: 0, justifyContent: 'flex-start', pl: '18px', py: '12px', color: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#919eab' : '#6b778c' }} startIcon={<CRMIcon />}>CRM</Button>
      </div>
      <div>
        <Button href="https://site.bookingzone.com/login" fullWidth target="_blank" className='bz-menu-items' sx={{ color: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#919eab' : '#6b778c', justifyContent: 'flex-start', pl: '18px', py: '12px' }} startIcon={<ComputerIcon />}>Website Editor</Button>
      </div>
      <div>
        <Button href="https://bookingzone.freshdesk.com/support/home" fullWidth className='bz-menu-items' target="_blank" sx={{ color: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#919eab' : '#6b778c', justifyContent: 'flex-start', pl: '18px', py: '12px' }} startIcon={<SupportIcon />}>Help & Support</Button>
      </div>
    </>
  );

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}
    >
      <Scrollbar options={{ suppressScrollX: true }}>
        {/* <Hidden lgUp> */}
        {/* <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              p: 2
            }}
          >
            <RouterLink to="/">
              <Logo
                sx={{
                  height: 40,
                  width: 40
                }}
              />
            </RouterLink>
          </Box> */}
        {/* </Hidden> */}
        <Box sx={{ p: 2 }}>
          <Box
            sx={{
              alignItems: 'center',
              backgroundColor: 'background.default',
              borderRadius: 1,
              display: 'flex',
              overflow: 'hidden',
              p: 2
            }}
          >
            {/* <RouterLink to="/account"> */}
            <Avatar
              src={user.profileImageUrl}
              sx={{
                // cursor: 'pointer',
                height: 48,
                width: 48
              }}
            />
            {/* </RouterLink> */}
            <Box sx={{ ml: 2 }}>
              <Typography
                color="textPrimary"
                variant="subtitle2"
              >
                {`${user.firstName} ${user.lastName}`}
              </Typography>
              <Typography
                color="textSecondary"
                variant="body2"
              >
                {t('account.yourRole')}
                {' '}
                {user.role === 'ADM' ? 'Admin' : null}
                {user.role === 'BIZ' && !user.isBAdmin ? 'Business' : null}
                {user.role === 'MGR' ? 'Manager' : null}
                {user.role === 'BIZ' && user.isBAdmin ? 'Manager' : null}
              </Typography>
            </Box>
          </Box>
          {user.userRole && user.userRole === 'ADM' && user.role === 'BIZ' &&
          <>
          <Box sx={{ ml: 2 }}>
            <Typography
              color="textSecondary"
              variant="body2"
            >
              {t('account.yourBiz')}
              {' '}
              {user.name ? user.name : null}
            </Typography>
          </Box>
          <Box sx={{ ml: 1 }}>
            <Button color='primary' variant='text' onClick={() => handleSwitchBusiness()}>
              Switch Business
            </Button>
          </Box>
          </>}
        </Box>
        <Divider />
        <Box sx={{ p: 2 }}>
          {sections1[user.role].map((section) => (
            <NavSection
              key={section.title}
              pathname={location.pathname}
              sx={{
                '& + &': {
                  mt: 3,
                  mb: 0
                }
              }}
              {...section}
            />
          ))}
          {user.role === 'BIZ' || user.role === 'MGR' ?
            externalLinks : null}
        </Box>
      </Scrollbar>
      <Box sx={{ float: 'inline-end' }}>
        <Typography variant="body1" color="textSecondary" sx={{ m: 3 }}>Version 1.6.32a</Typography>
      </Box>  
    </Box>
  );          

  return (
    <>
      {/* <Hidden lgUp> */} 
      {/* <Drawer
          anchor="left"
          onClose={onMobileClose}
          open={openMobile}
          PaperProps={{
            sx: {
              backgroundColor: 'background.paper',
              width: 280
            }
          }}
          variant="temporary"
        >
          {content}
        </Drawer> */}
      {/* </Hidden> */}
      {/* <Hidden lgDown> */}
      <Drawer
        anchor="left"
        onClose={onMobileClose}
        open={openMobile}
        PaperProps={{
          sx: {
            backgroundColor: 'background.paper',
            height: 'calc(100% - 64px) !important',
            top: '64px !Important',
            width: 280
          }
        }}
        variant="persistent"
      >
        {content}
      </Drawer>
      {/* </Hidden> */}
    </>
  );
};

DashboardSidebar.propTypes = {
  onMobileClose: PropTypes.func,
  openMobile: PropTypes.bool
};

export default DashboardSidebar;
