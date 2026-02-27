import { useState, useEffect, useRef } from 'react';
import type { FC } from 'react';
import PropTypes from 'prop-types';
import html2pdf from 'html2pdf.js';
import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Dialog,
  Divider,
  Grid,
  Link,
  Typography
} from '@material-ui/core';
import useSettings from '../../../hooks/useSettings';
import gtm from '../../../lib/gtm';
import Invoice from './Invoice';
import DownloadIcon from '@material-ui/icons/Download';
import { useSelector } from 'src/store';
interface InvoicePDFProps {
  // invoice: Invoice;
  invoice: any;
  totalRedeemValue: number;
  planQuestions: any;
}

const InvoiceTab: FC<InvoicePDFProps> = (props) => {
  const { bookingDetail } = useSelector((state) => state.calendar);
  const { invoice, totalRedeemValue, planQuestions } = props;
  const printRef = useRef(null);
  const { settings } = useSettings();
  const isDarkMode = settings.theme === 'DARK' || 'NATURE';

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  {/** This method is to convert the invoice into pdf and print */ }
  const handlePrint = () => {
    const element = printRef.current;
    const options = {
      margin: 0.5,
      filename: `${invoice.title}_${invoice.bookingId}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 1.2 },
      jsPDF: { unit: 'in', format: 'A3', orientation: 'portrait' }
    };
    html2pdf().from(element).set(options).save();
  };

  const handleDownloadPDF = async () => {
    try {
      // Use printRef instead of querySelector
      const invoiceElement = printRef.current;
      if (!invoiceElement) {
        console.error('Invoice element not found');
        return;
      }

      // Clone it and apply light theme
      const clone = invoiceElement.cloneNode(true) as HTMLElement;
      clone.style.backgroundColor = '#ffffff';
      clone.style.color = '#000000';

      // // Apply light theme to all child elements
      const allElements = clone.querySelectorAll('*') as NodeListOf<HTMLElement>;
      allElements.forEach(el => {
        el.style.backgroundColor = '#ffffff';
        el.style.color = '#000000';
      });

      // Generate and download PDF
      const filename = `Invoice-${invoice.bookingId}.pdf`;
      html2pdf()
        .from(clone)
        .set({
          margin: 0.5,
          filename: filename,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 1.2 },
          jsPDF: { unit: 'in', format: 'a3', orientation: 'portrait' }
        })
        .save();
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  return (
    <>
      <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 8
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          <Grid
            container
            justifyContent="space-between"
            spacing={3}
          >
            <Grid item>
              <Typography
                color="textPrimary"
                variant="h5"
              >
                Invoice Details
              </Typography>
            </Grid>
            <Grid item>
              <Box sx={{ m: -1 }}>
                <Button
                  color="primary"
                  sx={{ m: 1 }}
                  variant="contained"
                  startIcon={<DownloadIcon />}
                  onClick={isDarkMode ? handleDownloadPDF : handlePrint}>
                  Download
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Divider sx={{ my: 3 }} />
          <div
            ref={printRef}
            style={{ backgroundColor: 'background.paper', padding: '20px' }}
          >
            <Invoice
              invoice={invoice}
              printRef={printRef}
              totalRedeemValue={totalRedeemValue}
              planQuestions={planQuestions}
              bookingDetail={bookingDetail}
            />
          </div>
        </Container>
      </Box>
    </>
  );
};

InvoiceTab.propTypes = {
  invoice: PropTypes.object.isRequired,
  totalRedeemValue: PropTypes.number.isRequired
};

export default InvoiceTab;
