import { Box, Button, Container, Grid, IconButton, Skeleton, Snackbar, Table, TableBody, TableCell, TableHead, TableRow } from '@material-ui/core';
import { Spinner } from 'src/components/common';
import React, { FC, useCallback, useEffect, useState } from 'react';
import DropDownNew from 'src/components/common/DropDownNew';
import useAuth from 'src/hooks/useAuth';
import { FormDialog } from 'src/components/common/FormDialog';
import { managerInitialValues } from 'src/utils/InitialValues';
import ManagerForm from 'src/components/common/ManagerForm';
import ConfirmDialogNew from 'src/components/common/ConfirmDialogNew';
import useIsMountedRef from 'src/hooks/useIsMountedRef';
import useSettings from 'src/hooks/useSettings';
import gtm from 'src/lib/gtm';
import { Asf } from 'src/services';
import Label from 'src/components/Label';
import { useSnackbar } from 'notistack';
import PencilAltIcon from '../../icons/PencilAlt';
import PlusIcon from '../../icons/Plus';
import { Manager } from './Manager';

interface OutletManagerProps {
  outletId: string;
}

const status = [
  { value: true, label: 'Active' },
  { value: false, label: 'Inactive' }
];

const OutletManagerTab: FC<OutletManagerProps> = (props: OutletManagerProps) => {
  const { outletId } = props;
  const isMountedRef = useIsMountedRef();
  const { settings } = useSettings();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [managerList, setManagerList] = useState([]);
  const [showManagerDialog, setShowManagerDialog] = useState<boolean>(false);
  const [initialValues, setInitialValues] = useState<Manager>(managerInitialValues);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [newData, setNewData] = useState([]);

  // const handleStatusClick = (newStatus: any) => {
  //   onChange(newStatus);
  // };

  const getManagerList = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getManagerList(outletId);
      console.log('managerList', response);
      if (isMountedRef.current) {
        setManagerList(response.managers);
      }
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
    setIsLoading(false);
  }, [isMountedRef]);

  const handleAddManager = async (values: any) => {
    try {
      if (values.id) {
        const response = await Asf.user.updateManager(values, values.id);
        enqueueSnackbar(response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top'
          },
          variant: 'success'
        });
        getManagerList();
      }
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
    }
  };

  const updateManagerStatus = (data: any, value: any) => {
    console.log('managerUpdate', data, value);
    const newValue = {
      status: data,
      businessId: value.businessId,
      outletId: value.outletId,
      id: value.id
    };
    handleAddManager(newValue);
  };

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    getManagerList();
  }, []);

  if (!managerList) {
    return null;
  }

  const addManagerClick = () => {
    setInitialValues(managerInitialValues);
    setShowManagerDialog(true);
    setIsEdit(false);
  };

  const editManagerClick = (data: any) => {
    setInitialValues(data);
    setShowManagerDialog(true);
    setIsEdit(true);
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    updateManagerStatus(isStatus, newData);
  };
  const handleCancel = () => {
    setOpenDialog(false);
  };

  const statusChange = (newstatus, newdata) => {
    setOpenDialog(true);
    setNewData(newdata);
    if (newstatus === true || newstatus === 'true') {
      // newstatus = true;
      setIsStatus(true);
    } else if (newstatus === false || newstatus === 'false') {
      // newstatus = false;
      setIsStatus(false);
    } else console.log('error');
  };

  return (
    <>
      {/* <CircularProgress /> */}
      <ConfirmDialogNew
        cancelText="Cancel"
        color={
          isStatus
            ? 'success'
            : 'error'
        }
        okText={isStatus ? 'Active' : 'Inactive'}
        open={openDialog}
        title="Status Change"
        handleClose={handleCancel}
        handleOk={handleConfirm}
        icon
      >
        {isStatus ? (
          <Grid>Are you sure ? It will allow manager to access all services in this outlet!</Grid>)
          : (<Grid>Are you sure ? It will deny manager to access all services in this outlet!</Grid>
          )}
      </ConfirmDialogNew>
      <Snackbar />
      <FormDialog
        open={showManagerDialog}
        type="confirm"
        title="Add Manager"
        handleClose={() => setShowManagerDialog(false)}
      >
        <ManagerForm
          inivalue={initialValues}
          isEdit={isEdit}
          handleClose={() => {
            setShowManagerDialog(false);
            getManagerList();
          }}
        />
      </FormDialog>
      <Box
        sx={{
          minHeight: '100%',
          py: 2
        }}
      >
        {user.role === 'MGR' ? null
          : (
            <Box>
              <Button
                color="primary"
                startIcon={<PlusIcon fontSize="small" />}
                sx={{ m: 1 }}
                onClick={addManagerClick}
                variant="contained"
                disabled={true} //For phase 1 we are restricting the manager add or edit from outlet
              >
                Add Manager
              </Button>
            </Box>
          )}
        {isLoading ? <Skeleton variant="rectangular" width="100%" height={150} />
          :
          <Box sx={{ minWidth: 700 }}>
            <Container maxWidth={settings.compact ? 'xl' : false}>
              {/* <Spinner show={isLoading} /> */}
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      Name
                    </TableCell>
                    <TableCell>
                      Email
                    </TableCell>
                    <TableCell>
                      Phone
                    </TableCell>
                    <TableCell>
                      Status
                    </TableCell>
                    {user.role === 'MGR' ? null
                      : (
                        <TableCell align="right">
                          Actions
                        </TableCell>
                      )}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {managerList.map((product) => (
                    <TableRow
                      hover
                      key={product.id}
                    >
                      <TableCell>
                        {`${product.firstName} ${product.lastName}`}
                      </TableCell>
                      <TableCell>
                        {product.email}
                      </TableCell>
                      <TableCell>
                        {product.phone}
                      </TableCell>
                      <TableCell>
                        {user.role === 'MGR' ? (
                          <Box>
                            <Label color={product.status ? 'success' : 'error'}>
                              {product.status ? 'Active' : 'Inactive'}
                            </Label>
                          </Box>
                        ) : (
                          <Box>
                            <DropDownNew
                              status={status}
                              value={product.status ? 0 : 1}
                              defaultValue={product.status}
                              onChange={(newStatus) => statusChange(newStatus, product)}
                              color={(product.status === 'true' || product.status === true) ? 'primary' : 'secondary'}
                            />
                          </Box>
                        )}
                      </TableCell>
                      {user.role === 'MGR' ? null
                        : (
                          <TableCell align="right">
                            <IconButton
                              onClick={() => editManagerClick(product)}
                              disabled={true} //For phase 1 we are restricting the manager add or edit from outlet
                            >
                              <PencilAltIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Container>
          </Box>
        }
      </Box>
    </>
  );
};
export default OutletManagerTab;
