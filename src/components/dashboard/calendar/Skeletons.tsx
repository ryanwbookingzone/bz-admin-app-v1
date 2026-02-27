import { FC } from 'react';
import { Box, Grid, Skeleton } from '@material-ui/core';
import { useSelector } from 'src/store';

// Get relevant states from Redux
const useSkeletonStates = () => {
  const { isMobile, isIpad } = useSelector((state) => state.calendar);
  return { isMobile, isIpad };
};

export const CreateReservationSkeleton: FC = () => (
  <Box sx={{ p: 3 }}>
    {/* Form Header */}
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={200} height={32} />
    </Box>

    {/* Date and Time Pickers */}
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Grid item xs={6}>
        <Skeleton variant="rectangular" height={56} />
      </Grid>
      <Grid item xs={6}>
        <Skeleton variant="rectangular" height={56} />
      </Grid>
    </Grid>

    {/* Service Category */}
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={140} height={24} sx={{ mb: 1 }} />
      <Skeleton variant="rectangular" height={56} />
    </Box>

    {/* Plan Selection */}
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={100} height={24} sx={{ mb: 1 }} />
      <Grid container spacing={2}>
        {[1, 2, 3].map((i) => (
          <Grid item xs={4} key={i}>
            <Skeleton variant="rectangular" height={80} />
          </Grid>
        ))}
      </Grid>
    </Box>

    {/* Guest Details */}
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={120} height={24} sx={{ mb: 1 }} />
      <Skeleton variant="rectangular" height={120} />
    </Box>
  </Box>
);

export const VenueResourceSkeleton: FC = () => (
  <Grid
    container
    spacing={2}
    sx={{
      mt: 0,
      ml: '-8px',
      overflowX: 'auto',
      display: 'flex',
      flexWrap: 'nowrap',
      width: 'calc(100% + 8px)',
      '&::-webkit-scrollbar': {
        display: 'none'
      },
      scrollbarWidth: 'none',
      msOverflowStyle: 'none'
    }}
  >
    {[1, 2, 3].map((index) => (
      <Grid
        key={index}
        item
        style={{
          minWidth: '110px',
          flex: '0 0 auto'
        }}
      >
        <Box sx={{ p: 1, textAlign: 'center' }}>
          <Skeleton variant="rectangular" width="100%" height={40} sx={{ mb: 1 }} />
        </Box>
      </Grid>
    ))}
  </Grid>
);

export const TimeSlotsSkeleton: FC = () => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
    {[1, 2, 3].map((index) => (
      <Skeleton
        key={index}
        variant="rectangular"
        sx={{
          mt: '4px',
          width: '120px',
          height: '58px',
          borderRadius: '6px'
        }}
      />
    ))}
  </Box>
);

export const PlanDetailSkeleton: FC = () => (
  <Box sx={{ mt: 2, px: 2 }}>
    {/* Price Section Skeleton */}
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={80} height={24} sx={{ mb: 2 }} />
      <Box sx={{ display: 'flex', gap: 2 }}>
        {[1, 2].map((index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            width={120}
            height={40}
            sx={{ borderRadius: 1 }}
          />
        ))}
      </Box>
    </Box>

    {/* Duration Section Skeleton */}
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={100} height={24} sx={{ mb: 2 }} />
      <Box sx={{ display: 'flex', gap: 2 }}>
        {[1, 2, 3].map((index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            width={120}
            height={40}
            sx={{ borderRadius: 1 }}
          />
        ))}
      </Box>
    </Box>

    {/* Guest Details Skeleton */}
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        {[1, 2].map((index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            width={120}
            height={58}
            sx={{ borderRadius: 1 }}
          />
        ))}
      </Box>
    </Box>
  </Box>
);

// Skeleton for just the tags section
export const TagsSkeleton: FC = () => {
  return (
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={120} height={24} sx={{ mb: 1 }} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
        {[1, 2, 3].map((index) => (
          <Skeleton
            key={index}
            variant="rectangular"
            width="100px"
            height="58px"
            sx={{ borderRadius: 1 }}
          />
        ))}
      </Box>
    </Box>
  );
};

// Skeleton for just the plans section
export const PlansSkeleton: FC = () => {
  const { isMobile } = useSkeletonStates();
  
  return (
    <Box sx={{ mb: 3 }}>
      <Skeleton variant="text" width={150} height={24} sx={{ mb: 1 }} />
      <Grid container spacing={2}>
        {[1, 2, 3].map((index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Box sx={{ 
              p: 2, 
              border: '1px solid #eee', 
              borderRadius: 1,
              height: 120
            }}>
              <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} />
              <Skeleton variant="text" width="40%" height={20} sx={{ mb: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                <Skeleton variant="text" width="30%" height={24} />
                <Skeleton variant="rectangular" width={60} height={36} sx={{ borderRadius: 1 }} />
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export const WaitlistSkeleton: FC = () => {
  return (
    <Box sx={{ px: 2, py: 1 }}>
      {[1, 2, 3, 4, 5].map((item) => (
        <Box 
          key={item}
          sx={{ 
            mb: 3,
            opacity: 1,
            boxShadow: 1,
            borderRadius: '8px',
            backgroundColor: 'background.paper',
            overflow: 'hidden'
          }}
        >
          <Box 
            sx={{ 
              p: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Skeleton 
              variant="rectangular" 
              width="60%" 
              height={24} 
              sx={{ borderRadius: '4px' }}
            />
            <Skeleton 
              variant="rectangular" 
              width="30%" 
              height={24} 
              sx={{ borderRadius: '4px' }}
            />
          </Box>
          <Skeleton variant="text" width="100%" height={1} />
          <Box sx={{ p: 2 }}>
            <Skeleton 
              variant="rectangular" 
              width="100%" 
              height={20} 
              sx={{ borderRadius: '4px', mb: 1.5 }}
            />
            <Skeleton 
              variant="rectangular" 
              width="80%" 
              height={20} 
              sx={{ borderRadius: '4px', mb: 1.5 }}
            />
            <Skeleton 
              variant="rectangular" 
              width="90%" 
              height={20} 
              sx={{ borderRadius: '4px' }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  );
}; 