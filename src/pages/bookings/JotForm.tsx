import { Divider, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography, Box, Grid, Tab, Tabs, Accordion, AccordionSummary } from '@material-ui/core';
import React, { useState } from 'react';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';

const JotForm = (props: any) => {
  const { bookingDetail } = props;
  const [expanded, setExpanded] = useState<string | false>(false);

  const handleAccordionChange = (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
    setExpanded(isExpanded ? panel : false);
  };

  return (
    <>
      {bookingDetail && bookingDetail.waiver && bookingDetail.waiver.length ?
        <>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell width="14%">Title</TableCell>
                <TableCell width='17%'>Form Id</TableCell>
                <TableCell width='19%'>Form Url</TableCell>
                <TableCell width='33%'>Submission Id</TableCell>
                <TableCell>PDF Url</TableCell>
              </TableRow>
            </TableHead>
          </Table>
          <Table>
            <TableBody>
              <>
                {bookingDetail.waiver.map((form, i) => (
                  <>
                    {form.status ?
                      <Accordion expanded={expanded === form.url} onChange={handleAccordionChange(form.url)}>
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon />}
                        >
                          <Typography
                            sx={{
                              flexShrink: 0,
                              mt: '8px',
                              overflow: 'hidden',
                              width: '150px',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}>
                            {form.title}
                          </Typography>
                          <Typography sx={{ width: '30%', flexShrink: 0, mt: '8px' }}>
                            {form.url}
                          </Typography>
                        </AccordionSummary>
                        {(form.submissionIds && form.submissionIds.length) || (form.submissionId && form.submissionId.length) ?
                          <>
                            {form.submissionId && form.submissionId.length ?
                              <>
                                {form.submissionId.map((subId: string) => (
                                  <TableRow>
                                    <TableCell width='16%' sx={{ borderBottom: 'none' }}>{form.title}</TableCell>
                                    <TableCell width='19%' sx={{ borderBottom: 'none' }}>{form.url}</TableCell>
                                    <TableCell width='21%' sx={{ borderBottom: 'none' }}>{(!subId ? <a style={{ color: "inherit" }} href={`https://form.bookingzone.com/${form.url}?sessionId=${form.sessionId ? form.sessionId : bookingDetail.sessionId}&bookingId=${bookingDetail.bookingId}`} target="_blank">Fill form</a> : 'Already filled')}</TableCell>
                                    <TableCell width='37%' sx={{ borderBottom: 'none' }}>{subId ? <a style={{ color: "inherit" }} href={`https://form.bookingzone.com/edit/${subId}`} target="_blank">{subId}</a> : 'No submission found'}</TableCell>
                                    <TableCell sx={{ borderBottom: 'none' }}>
                                      {subId ? <a style={{ color: "inherit" }} href={`https://bookingzone.jotform.com/server.php?action=getSubmissionPDF&sid=${subId}&formID=${form.url}`} target="_blank">View PDF</a> : 'Not available'}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </>
                              :
                              <>
                                {form.submissionIds.map((subId: string) => {
                                  <TableRow>
                                    <TableCell width='16%' sx={{ borderBottom: 'none' }}>{form.title}</TableCell>
                                    <TableCell width='19%' sx={{ borderBottom: 'none' }}>{form.url}</TableCell>
                                    <TableCell width='21%' sx={{ borderBottom: 'none' }}>{(!subId ? <a style={{ color: "inherit" }} href={`https://form.bookingzone.com/${form.url}?sessionId=${form.sessionId ? form.sessionId : bookingDetail.sessionId}&bookingId=${bookingDetail.bookingId}`} target="_blank">Fill form</a> : 'Already filled')}</TableCell>
                                    <TableCell width='37%' sx={{ borderBottom: 'none' }}>{subId ? <a style={{ color: "inherit" }} href={`https://form.bookingzone.com/edit/${subId}`} target="_blank">{subId}</a> : 'No submission found'}</TableCell>
                                    <TableCell sx={{ borderBottom: 'none' }}>
                                      {subId ? <a style={{ color: "inherit" }} href={`https://bookingzone.jotform.com/server.php?action=getSubmissionPDF&sid=${subId}&formID=${form.url}`} target="_blank">View PDF</a> : 'Not available'}
                                    </TableCell>
                                  </TableRow>
                                })}
                              </>}
                          </>
                          :
                          <>
                            <TableCell width='15%' sx={{ borderBottom: 'none' }}>{form.title}</TableCell>
                            <TableCell width='21%' sx={{ borderBottom: 'none' }}>{form.url}</TableCell>
                            <TableCell width='20%' sx={{ borderBottom: 'none' }}>{<a style={{ color: "inherit" }} href={`https://form.bookingzone.com/${form.url}?sessionId=${form.sessionId ? form.sessionId : bookingDetail.sessionId}&bookingId=${bookingDetail.bookingId}`} target="_blank">Fill form</a>}</TableCell>
                            <TableCell width='37%' sx={{ borderBottom: 'none' }}>No submission found</TableCell>
                            <TableCell sx={{ borderBottom: 'none' }}>Not available</TableCell>
                          </>}
                      </Accordion>
                      : null}
                  </>))}
              </>
            </TableBody>
          </Table>
        </> : <>
          <Typography variant="h5" color="textSecondary" sx={{ textAlign: "center", m: 5 }}>No Forms Found</Typography>
          <Divider variant="middle" />
        </>}
    </>
  );
}

export default JotForm;
