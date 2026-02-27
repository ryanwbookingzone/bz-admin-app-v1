import React, { FC, useState, useEffect } from "react";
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
  Dialog,
  DialogContent,
  DialogTitle,
  TableRow,
  IconButton,
} from "@material-ui/core";
import PencilAltIcon from "../../../icons/PencilAlt";
import CloseIcon from "@material-ui/icons/Close";
import { useTranslation } from "react-i18next";
import ManagerForm from "src/components/common/ManagerForm";
import { managerInitialValues } from "src/utils/InitialValues";
import { permissionsTypes, initialUserPermissions } from "./constants";
import ListPermissions from "./ListPermissions";
import useAuth from "src/hooks/useAuth";
import { Asf } from "src/services";
import { useNavigate, useParams } from "react-router-dom";
import { Spinner } from "src/components/common";

const UserAccess: FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const params = useParams();
  const [showDialog, setShowDialog] = useState("");
  const [managerData, setManagerData] = useState<any>(managerInitialValues);
  const [outletList, setOutletList] = useState([]);
  // const [outletIds, setOutletIds] = useState([]);
  const [permissionAccess, setPermissionAccess] = useState(
    initialUserPermissions
  );
  const [isSpinner, setIsSpinner] = useState<boolean>(false);
  // var outletIds = [];
  // var outletData = [];
  const isEdit = params.managerId ? true : false;

  useEffect(() => {
    if (isEdit) {
      getManagerDetails();
    }
  }, [isEdit]);

  const getManagerDetails = async () => {
    try {
      setIsSpinner(true);
      const response = await Asf.user.getManagerDetails(params.managerId);
      if (response.status === 200) {
        setManagerData(response.manager);
        setPermissionAccess(response.manager.permissions);
      }
      setIsSpinner(false);
    } catch (e: any) {
      console.log("e", e);
      setIsSpinner(false);
    }
  };

  useEffect(() => {
    getOutlets();
  }, []);

  // useEffect(() => {
  //   outletAccess.forEach((data) => {
  //     let updatedData = { ...data };
  //     delete updatedData.name;
  //     outletData.push(updatedData);
  //     if (updatedData.view) {
  //       outletIds.push(updatedData.id);
  //     }
  //   });
  // }, [outletAccess]);

  const handleActionClick = (id) => {
    setShowDialog(id);
  };

  const getOutlets = async (): Promise<void> => {
    setIsSpinner(true);
    let response;
    try {
      if (user.role === "MGR") {
        response = await Asf.user.getManagerOutletList(user.id);
      } else {
        response = await Asf.user.getBusinessOutlets(user.id, true);
      }
      let outletData = response.outlets.map((data) => {
        return {
          id: data.id,
          name: data.name,
          // view: true,
          // edit: false,
        };
      });
      setOutletList(outletData);
      // let ids = response.outlets.map((data) => data.id);
      // setOutletIds(ids);
    } catch (error) {
      console.log("Error", error);
    }
    setIsSpinner(false);
  };

  // const getList = () =>
  //   showDialog === "location" ? outletAccess : permissionAccess;
  // const getSetList = () =>
  //   showDialog === "location" ? setOutletAccess : setPermissionAccess;

  const getList = () => permissionAccess;
  const getSetList = () => setPermissionAccess;

  return (
    <Box>
      <Card
        sx={{
          pb: 4,
        }}
      >
        <CardHeader
          title={
            isEdit
              ? t("userAccess.update_manager")
              : t("userAccess.add_manager")
          }
        />
        <Divider />
        <CardContent>
          <Spinner show={isSpinner} />
          <Box>
            <ManagerForm
              inivalue={managerData}
              isEdit={isEdit}
              handleClose={() => {}}
              managerData={{ permissionAccess }}
              isPermission={true}
              outletList={outletList}
            />
          </Box>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Access</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {permissionsTypes.map((permission) => {
                return (
                  <TableRow key={permission.id}>
                    <TableCell>{permission.label}</TableCell>
                    <TableCell>
                      <IconButton
                        onClick={() => handleActionClick(permission.id)}
                      >
                        <PencilAltIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <Dialog
        maxWidth="md"
        fullWidth
        open={!!showDialog}
        onClose={() => setShowDialog("")}
      >
        <DialogTitle>
          <IconButton onClick={() => setShowDialog("")} sx={{ float: "right" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <ListPermissions list={getList()} setList={getSetList()} />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default UserAccess;
