import React, { FC, useEffect, useState } from 'react';
import * as Yup from 'yup';
import { Formik } from 'formik';
import { useSnackbar } from 'notistack';
import {
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Card,
  Button,
  Grid,
  TextField,
  Box,
  Skeleton
} from '@material-ui/core';
import { Asf } from 'src/services';
import { Spinner } from 'src/components/common';

interface BowlingProps {
  edit: boolean;
  serviceDetail: any;
  setServiceDetail: any;
  onServiceAdd: (id) => void;
}

const statusOptions = [
  {
    value: 'true',
    label: 'Active'
  },
  {
    label: 'InActive',
    value: 'false'
  }
];

const iniValues = {
  id: '',
  status: '',
  uberFlag: '',
  // lanes: '',
  submit: null
};

const Bowling: FC<BowlingProps> = (props: BowlingProps) => {
  const { edit, serviceDetail, onServiceAdd, setServiceDetail } = props;
  const { enqueueSnackbar } = useSnackbar();
  const [initialValues, setInitialValues] = useState(iniValues);
  const [configId, setConfigId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (serviceDetail.id) {
      setConfigId(serviceDetail.id);
    } else if (serviceDetail.serviceConfigId) {
      setConfigId(serviceDetail.serviceConfigId);
    }
    // console.log('configId');
    // if (configId && edit) {
    //   const editValues = {
    //     id: configId,
    //     status: serviceDetail.status,
    //     uberFlag: serviceDetail.uberFlag,
    //     lanes: serviceDetail.lanes,
    //     submit: null
    //   };
    //   setInitialValues(editValues);
    // }
  }, [serviceDetail]);

  useEffect(() => {
    if (configId && edit) {
      const editValues = {
        id: configId,
        status: serviceDetail.status,
        uberFlag: serviceDetail.uberFlag,
        // lanes: serviceDetail.lanes,
        submit: null
      };
      setInitialValues(editValues);
    }
  }, [configId]);

  const serviceDetailTable = () => (
    <Card>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>
              Name
            </TableCell>
            <TableCell>
              Uber
            </TableCell>
            <TableCell>
              Status
            </TableCell>
            <TableCell></TableCell>
            {/* <TableCell>
              Lanes
            </TableCell> */}
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell>
              {serviceDetail.name}
            </TableCell>
            <TableCell>
              {serviceDetail.uberFlag === true || serviceDetail.uberFlag === 'true' ? 'Active' : 'Inactive'}
            </TableCell>
            <TableCell>
              {serviceDetail.status === true || serviceDetail.status === 'true' ? 'Active' : 'Inactive'}
            </TableCell>
            <TableCell></TableCell>
            {/* <TableCell>
              {serviceDetail.lanes}
            </TableCell> */}
          </TableRow>
        </TableBody>
      </Table>
    </Card>
  );

  const serviceDetailForm = () => (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      // validationSchema={}
      onSubmit={async (values, {
        setErrors,
        setStatus,
        setSubmitting
      }): Promise<void> => {
        setIsLoading(true);
        try {
          let response;
          console.log('values.id', values.id);
          if (values.id) {
            response = await Asf.user.updateOutletService(values, serviceDetail.outletId, values.id);
            setIsLoading(false);
          } else {
            const finalOutObj = { ...serviceDetail, ...values };
            response = await Asf.user.addOutletService(finalOutObj);
            onServiceAdd(response.id);
            setIsLoading(false);
            setServiceDetail({ ...serviceDetail, id: response.id, ...values });
          }
          setStatus({ success: true });
          setSubmitting(false);
          enqueueSnackbar(response.message, {
            anchorOrigin: {
              horizontal: 'right',
              vertical: 'top'
            },
            variant: 'success'
          });
          // navigate('/dashboard/products');
        } catch (err) {
          console.error(err);
          setStatus({ success: false });
          setErrors({ submit: err.message });
          setSubmitting(false);
          setIsLoading(false);
        }
        setIsLoading(false);
      }}
    >
      {({
        // errors,
        // handleBlur,
        handleChange,
        handleSubmit,
        isSubmitting,
        // touched,
        values
      }): JSX.Element => (
        <>
          {/* <Spinner show={isLoading} /> */}
          <form
            noValidate
            onSubmit={handleSubmit}
            {...props}
          >
            {isLoading ? <Skeleton variant="rectangular" width='100%' height={100} />
              :
              <Grid
                container
                spacing={4}
              >
                <Grid
                  item
                  md={3}
                >
                  <TextField
                    fullWidth
                    label="Uber"
                    name="uberFlag"
                    onChange={handleChange}
                    select
                    SelectProps={{ native: true }}
                    value={values.uberFlag}
                    variant="outlined"
                  >
                    <option
                      key={0}
                      value={0}
                    >
                      Select
                    </option>
                    {statusOptions.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </TextField>
                </Grid>
                <Grid
                  item
                  md={3}
                >
                  <TextField
                    fullWidth
                    label="Status"
                    name="status"
                    onChange={handleChange}
                    select
                    SelectProps={{ native: true }}
                    value={values.status}
                    variant="outlined"
                  >
                    <option
                      key={0}
                      value={0}
                    >
                      Select
                    </option>
                    {statusOptions.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </TextField>
                </Grid>
                <Grid item md={3}></Grid>
                {/* <Grid
                  item
                  md={3}
                >
                  <TextField
                    fullWidth
                    label="Lanes"
                    name="lanes"
                    value={values.lanes}
                    onChange={handleChange}
                    type="number"
                    variant="outlined"
                    InputProps={{
                      inputProps: {
                        min: 0
                      }
                    }}
                  />
                </Grid> */}
                <Grid
                  item
                  md={3}
                >
                  <Box
                    mt={1}
                    sx={{
                      alignItems: 'flex-end',
                      display: 'flex',
                      flexDirection: 'row',
                      float: 'right',
                      pl: 2
                    }}
                  >
                    <Button
                      color="primary"
                      disabled={isSubmitting}
                      size="medium"
                      type="submit"
                      variant="contained"
                    >
                      {(serviceDetail.id && edit) ? 'Update' : 'Save'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            }
          </form>
        </>
      )}
    </Formik>
  );
  return (
    <>
      {(configId && !edit) ? serviceDetailTable() : serviceDetailForm()}
    </>
  );
};

export default Bowling;
