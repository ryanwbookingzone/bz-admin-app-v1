import { useEffect, useState } from 'react';
import type { FC, ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { experimentalStyled } from '@material-ui/core/styles';
import DashboardNavbar from './DashboardNavbar';
import DashboardSidebar from './DashboardSidebar';
import { useDispatch, useSelector } from '../../store';
import { setSidebarOpen } from '../../slices/calendar';

interface DashboardLayoutProps {
  children?: ReactNode;
}

const DashboardLayoutRoot = experimentalStyled('div')(
  ({ theme }) => (
    {
      backgroundColor: theme.palette.background.default,
      display: 'flex',
      height: '100%',
      overflow: 'hidden',
      width: '100%'
    }
  )
);

const DashboardLayoutWrapper = experimentalStyled('div')(
  ({ theme }) => (
    {
      display: 'flex',
      flex: '1 1 auto',
      overflow: 'hidden',
      paddingTop: '64px',
      [theme.breakpoints.up('lg')]: {
        // paddingLeft: '280px'
      }
    }
  )
);

const DashboardLayoutContainer = experimentalStyled('div')({
  display: 'flex',
  flex: '1 1 auto',
  overflow: 'hidden'
});

const DashboardLayoutContent = experimentalStyled('div')({
  flex: '1 1 auto',
  height: '100%',
  overflow: 'auto',
  position: 'relative',
  WebkitOverflowScrolling: 'touch'
});

const DashboardLayout: FC<DashboardLayoutProps> = () => {
  const [isSideBarOpen, setIsSideBarOpen] = useState<boolean>(true);
  const { isSidebarOpen, isMobile } = useSelector((state) => state.calendar);
  const dispatch = useDispatch();

  const checkSideBar = () => {
    if (isSideBarOpen) {
      setIsSideBarOpen(false);
      dispatch(setSidebarOpen(false));
      // localStorage.setItem('isSidebarOpen', isSideBarOpen.toString());
    } else {
      setIsSideBarOpen(true);
      dispatch(setSidebarOpen(true));
      // localStorage.setItem('isSidebarOpen', isSideBarOpen.toString());
    }
  }

  useEffect(() => {
    if (isMobile) {
      setIsSideBarOpen(false);
    }
  }, [isMobile]);

  return (
    <DashboardLayoutRoot>
      <DashboardNavbar
        onSidebarMobileOpen={(): void => checkSideBar()}
      />
      <DashboardSidebar
        onMobileClose={(): void => setIsSideBarOpen(false)}
        openMobile={isSideBarOpen}
      />
      <DashboardLayoutWrapper className={`bz-dashboard-layout-wrapper ${isSideBarOpen ? `dashboard-p-l-280` : `dashboard-p-l-0 `}`}>
        <DashboardLayoutContainer>
          <DashboardLayoutContent>
            <Outlet />
          </DashboardLayoutContent>
        </DashboardLayoutContainer>
      </DashboardLayoutWrapper>
    </DashboardLayoutRoot>
  );
};

export default DashboardLayout;
