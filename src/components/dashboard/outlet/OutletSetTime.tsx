import React, { useEffect, useState } from 'react';
import moment from 'moment';
// import { useSnackbar } from 'notistack';
import {
  Table,
  TableRow,
  TableCell,
  TableBody,
  Card,
  Button,
  Grid,
  Divider,
  Typography,
  Box
} from '@material-ui/core';
import { FormDialog } from 'src/components/common/FormDialog';
import OutletSetTimeForm from './OutletSetTimeForm';
// import { Asf } from 'src/services';

// interface OutletSetTimeProps {
//   outletId: string;
//   detail: any;
//   businessId: string;
// }

const OutletSetTime = (props: any) => {
  const [showDialog, setShowDialog] = useState<boolean>(false);
  const { outletId, detail, businessId, getOutletDetail } = props;
  // const [initialValues, setInitalValues] = useState(iniValues);
  const [outletDetail, setOutletDetail] = useState({});
  // const [edit, setEdit] = useState(false);

  useEffect(() => {
    setOutletDetail(detail);
    console.log('outlet detail = ', outletDetail);
  }, [outletDetail]);

  // useEffect(() => {
  //   if ((detail.timingDetails && detail.timingDetails.timings) || (detail.timings && detail.timings.timings)) {
  //     setEdit(true);
  //   }
  // }, []);

  const dialogClick = () => {
    setShowDialog(true);
    // setIsEdit(false);
  };

  return (
    <>
      <FormDialog
        open={showDialog}
        type="confirm"
        title="Set Outlet Times"
        handleClose={() => setShowDialog(false)}
      >
        <Divider />
        <OutletSetTimeForm
          detail={detail}
          getOutletDetail={getOutletDetail}
          // businessId={businessId}
          // edit={edit}
          handleClose={() => {
            setShowDialog(false);
          }}
        />
      </FormDialog>
      <Card>
        <Grid
          container
          item
          md={12}
          // spacing={2}
          sx={{
            p: 3
          }}
        >
          <Grid
            item
            md={11}
          >
            <Typography
              color="textPrimary"
              fontWeight="fontWeightBold"
              fontSize={16}
            >
              Outlet Timing
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
            sx={{
              float: 'right'
            }}
          >
            <Button
              color="primary"
              // disabled={edit}
              fullWidth
              size="small"
              type="submit"
              variant="contained"
              onClick={dialogClick}
            >
              Set Time
            </Button>
          </Grid>
        </Grid>
        <Divider />
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>
                <Grid
                  container
                  md={12}
                  sx={{
                    mx: 1
                  }}
                >
                  {(detail.timingDetails && detail.timingDetails.timings) || (detail.timings && detail.timings.timings) ? null : 'No outlet timings set'}
                  {detail.timingDetails && detail.timingDetails.timings && detail.timingDetails.timings.map((ti) => (
                    <>
                      <Box>
                        <Grid
                          item
                          md={12}
                          sx={{
                            p: 2
                          }}
                        >
                          <Typography
                            color="textSecondary"
                            variant="subtitle1"
                            fontWeight="Bold"
                            sx={{ mb: 2 }}
                          >
                            {ti.day}
                          </Typography>
                          {ti.status ? (
                            <Typography
                              color="textSecondary"
                              fontSize={14}
                            >
                              Closed
                            </Typography>
                          ) : (
                            <Typography
                              color="textSecondary"
                              fontSize={14}
                            >
                              {ti.openTime && ti.closeTime ? `${moment(ti.openTime).format('hh:mm a')} - ${moment(ti.closeTime).format('hh:mm a')}` : 'Not Set'}
                            </Typography>
                          )}
                        </Grid>
                      </Box>
                    </>
                  ))}
                  {detail.timings && detail.timings.timings && detail.timings.timings.map((ti) => (
                    <>
                      <Box>
                        <Grid
                          item
                          md={12}
                          sx={{
                            p: 2
                          }}
                        >
                          <Typography
                            color="textSecondary"
                            variant="subtitle1"
                            fontWeight="Bold"
                            sx={{ mb: 2 }}
                          >
                            {ti.day}
                          </Typography>
                          {ti.status ? (
                            <Typography
                              color="textSecondary"
                              fontSize={14}
                            >
                              Closed
                            </Typography>
                          ) : (
                            <Typography
                              color="textSecondary"
                              fontSize={14}
                            >
                              {ti.openTime && ti.closeTime ? `${moment(ti.openTime).format('hh:mm a')} - ${moment(ti.closeTime).format('hh:mm a')}` : 'Not Set'}
                            </Typography>
                          )}
                        </Grid>
                      </Box>
                    </>
                  ))}
                </Grid>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>
    </>
  );
};

export default OutletSetTime;
