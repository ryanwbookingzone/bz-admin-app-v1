import React, { FC, useState } from "react";
import {
  Table,
  TableHead,
  TableCell,
  TableBody,
  TableRow,
  Switch,
  Collapse,
  IconButton,
} from "@material-ui/core";
import KeyboardArrowDownIcon from "@material-ui/icons/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@material-ui/icons/KeyboardArrowUp";
import { name_id_pair } from "./constants";

interface ListPermissionsProps {
  list: any;
  setList: any;
}

const ListPermissions: FC<ListPermissionsProps> = ({ list, setList }) => {
  const handleSwtichChange = (event: any, id: string, parentId: string) => {
    event.stopPropagation();
    const dataId = parentId ? parentId : id;
    const { name, checked } = event.target;
    let updatedList = [...list];
    const currentIndex = updatedList.findIndex((data) => data.id === dataId);
    let currentData = { ...updatedList[currentIndex] };
    if (parentId) {
      const currSubCatIndex = currentData.subCategory.findIndex(
        (data) => data.id === id
      );
      let currSubCatData = { ...currentData.subCategory[currSubCatIndex] };
      if (name === "view") {
        if (!checked) {
          currSubCatData = {
            ...currSubCatData,
            view: checked,
            edit: checked,
          };
        } else {
          currSubCatData = {
            ...currSubCatData,
            [name]: checked,
          };
        }
      } else {
        currSubCatData = {
          ...currSubCatData,
          [name]: checked,
        };
      }
      currentData.subCategory[currSubCatIndex] = currSubCatData;
    } else {
      if (name === "view") {
        if (!checked) {
          currentData = {
            ...currentData,
            view: checked,
            edit: checked,
          };
        } else {
          currentData = {
            ...currentData,
            [name]: checked,
          };
        }
      } else {
        currentData = {
          ...currentData,
          [name]: checked,
        };
      }
    }

    updatedList[currentIndex] = currentData;
    setList(updatedList);
  };

  const renderTableCell = (data, parentId) => {
    return (
      <>
        <TableCell>{name_id_pair[data.id]}</TableCell>
        <TableCell>
          <Switch
            checked={data.view}
            color="primary"
            onChange={(e) => handleSwtichChange(e, data.id, parentId)}
            name="view"
            disabled={data.disabled}
          />
        </TableCell>
        {/* <TableCell>
          <Switch
            checked={data.edit}
            color="primary"
            onChange={(e) => handleSwtichChange(e, data.id, parentId)}
            name="edit"
            disabled={data.view ? false : true}
          />
        </TableCell> */}
      </>
    );
  };

  const Row = ({ data }) => {
    const [open, setOpen] = useState(false);

    return (
      <>
        <TableRow>
          <TableCell sx={{ width: 62 }}>
            {data.subCategory ? (
              <IconButton
                aria-label="expand row"
                size="small"
                onClick={() => setOpen(!open)}
              >
                {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
              </IconButton>
            ) : (
              <></>
            )}
          </TableCell>
          {renderTableCell(data, "")}
        </TableRow>
        {data.subCategory && (
          <TableRow>
            <TableCell colSpan={6} style={{ paddingBottom: 0, paddingTop: 0 }}>
              <Collapse in={open} timeout="auto" sx={{ paddingLeft: "60px" }}>
                <Table size="small">
                  <TableBody>
                    {data.subCategory.map((subCat) => {
                      return (
                        <TableRow>{renderTableCell(subCat, data.id)}</TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Collapse>
            </TableCell>
          </TableRow>
        )}
      </>
    );
  };

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell></TableCell>
          <TableCell>Categories</TableCell>
          <TableCell>View</TableCell>
          {/* <TableCell>Edit</TableCell> */}
        </TableRow>
      </TableHead>
      <TableBody>
        {list.map((data: any) => {
          return <Row data={data} />;
        })}
      </TableBody>
    </Table>
  );
};

export default ListPermissions;
