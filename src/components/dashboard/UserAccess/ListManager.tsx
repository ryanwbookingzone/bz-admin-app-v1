import React, { FC, useState, useEffect, ChangeEvent } from "react";
import {
  Card,
  CardContent,
  Divider,
  Box,
  CardHeader,
  Table,
  TableHead,
  TableCell,
  TableBody,
  TableRow,
  IconButton,
  Button,
  TablePagination,
  TextField,
  InputAdornment,
  Tooltip,
} from "@material-ui/core";
import PencilAltIcon from "../../../icons/PencilAlt";
import Scrollbar from "src/components/Scrollbar";
import SearchIcon from "../../../icons/Search";
import { useTranslation } from "react-i18next";
import useAuth from "src/hooks/useAuth";
import Label from "src/components/Label";
import { Asf } from "src/services";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from 'notistack';
import { Spinner } from "src/components/common";
import NotificationsIcon from '@material-ui/icons/NotificationsActive';

const applyPagination = (products: any[], page: number, limit: number): any[] =>
  products.slice(page * limit, page * limit + limit);

const ListManager: FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [isSpinner, setIsSpinner] = useState<boolean>(false);
  const [managerList, setManagerList] = useState<any>([]);
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [paginatedProducts, setPaginatedProducts] = useState<any>([]);

  const handleSearch = (value) => {
    value = value.toLowerCase();
    const result = managerList.filter(
      (manager) =>
        manager.name.toLowerCase().includes(value) ||
        manager.email.toLowerCase().includes(value)
    );
    setPaginatedProducts(result);
  };

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
    setPaginatedProducts(applyPagination(managerList, newPage, limit));
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  useEffect(() => {
    getAllManager();
  }, []);

  const getAllManager = async () => {
    try {
      setIsSpinner(true);
      const response = await Asf.user.getAllBusinessManager(user.id);
      if (response.status === 200 && response.managers && response.managers.length) {
        let list = [];
        response.managers.forEach((manager: any) => {
          let name = manager.firstName + " " + manager.lastName;
          list.push({ ...manager, name: name });
        })
        console.log(list);
        setManagerList(list);
        setPaginatedProducts(applyPagination(list, page, limit));
      }
      setIsSpinner(false);
    } catch (e: any) {
      console.log("e", e);
      setIsSpinner(false);
    }
  };

  const checkManagerStatus = (status) => {
    if (status === "true" || status === true) {
      return true;
    }
    return false;
  }

  const sendRegistrationEmail = async (emailId: string) => {
    try {
      const request = {
        email: emailId,
        toAddressesList: [ emailId ],
        senderAddress: "no-reply@bz-email.com",
        replyAddress: [ "no-reply@bz-email.com" ]
      }
      const response = await Asf.user.sendRegistrationEmail(request);
      if (response && response.status && response.status === 200 || response.status === 201) {
        enqueueSnackbar(response?.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'success',
        });
      }
    } catch (error) {
      enqueueSnackbar(error?.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
    }
  };

  return (
    <Box>
      <Card
        sx={{
          pb: 4,
        }}
      >
        <CardHeader
          title={t("userAccess.manager_list")}
          action={
            <Box
              sx={{
                alignItems: "center",
                display: "flex",
              }}
            >
              <TextField
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
                onChange={(event): void => handleSearch(event.target.value)}
                placeholder="Search manager"
                variant="outlined"
                sx={{
                  m: 1,
                  maxWidth: "100%",
                  width: 500,
                }}
              />
              <Button
                onClick={() => {
                  navigate("/app/useraccess/create");
                }}
                variant="contained"
              >
                {t("userAccess.add_manager")}
              </Button>
            </Box>
          }
        ></CardHeader>
        <Divider />
        <CardContent>
          <Spinner show={isSpinner} />
          <Scrollbar>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedProducts.map((manager: any) => (
                  <TableRow>
                    <TableCell>
                      {manager.firstName} {manager.lastName}
                    </TableCell>
                    <TableCell>{manager.email}</TableCell>
                    <TableCell>{manager.phone}</TableCell>
                    <TableCell>
                      <Label color={checkManagerStatus(manager.status) ? "success" : "error"}>
                        {checkManagerStatus(manager.status) ? "Active" : "Inactive"}
                      </Label>
                    </TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => {
                          navigate(`/app/useraccess/edit/${manager.id}`);
                        }}
                      >
                        <PencilAltIcon />
                      </IconButton>
                      <Tooltip title="Resend Registration Email">
                        <IconButton
                          color="primary"
                          onClick={() => sendRegistrationEmail(manager.email)}
                        >
                          <NotificationsIcon fontSize="medium" className="bell fa fa-bell" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Scrollbar>
          <TablePagination
            component="div"
            count={managerList?.length}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleLimitChange}
            page={page}
            rowsPerPage={limit}
            rowsPerPageOptions={[5, 10, 25]}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default ListManager;

