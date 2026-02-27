import { Typography, Divider, Box, Table, TableBody, TableCell, TableRow, TableHead } from '@material-ui/core';
import moment from 'moment';
import React, { useState, useEffect } from 'react';

const ViewOutletTimes = (props: any) => {
  const { outletTimes } = props;

  return (
    <>
      <Box minWidth='550px'>
        <Divider />
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Day</TableCell>
              <TableCell>Open Time</TableCell>
              <TableCell>Close Time</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {outletTimes.timings.map((times) => (
              <TableRow>
                <TableCell>{times.day}</TableCell>
                <TableCell>{moment(times.openTime).format('HH:mm a')}</TableCell>
                <TableCell>{moment(times.closeTime).format('HH:mm a')}</TableCell>
                <TableCell>{!times.status ? 'Open' : 'Closed'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </>
  );
};

export default ViewOutletTimes;
