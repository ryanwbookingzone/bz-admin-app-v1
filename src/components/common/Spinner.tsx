import type { FC } from 'react';
import {
  CircularProgress,
  Box
} from '@material-ui/core';

const Spinner: FC<any> = (props: any) => {
  const { show, loaderText } = props;

  return (
    <>
      {show ? (
        <Box
          sx={{
            backgroundColor: '#ffffff',
            display: 'block',
            position: 'fixed',
            height: '100%',
            width: '100%',
            zIndex: 5000,
            top: 0,
            left: 0,
            float: 'left',
            textAlign: 'center',
            pt: '25%',
            opacity: 0.20
          }}
        >
          <CircularProgress />
          <br />
          {loaderText}
        </Box>
      ) : null }
    </>
  );
};

export default Spinner;
