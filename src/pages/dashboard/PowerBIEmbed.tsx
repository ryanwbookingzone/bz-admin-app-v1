// Copyright (c) Microsoft Corporation.
// Licensed under the MIT License.

import React, { useEffect, useState } from 'react';
import { models, Report, Embed, service, Page } from 'powerbi-client';
import { PowerBIEmbed as PowerBIEmbedReact } from 'powerbi-client-react';
import {
  Skeleton
} from '@material-ui/core';
// import 'powerbi-report-authoring';
import './PowerBIEmbedStyles.css';
import { Asf } from 'src/services';
import useAuth from 'src/hooks/useAuth';
import { ROLES } from 'src/constants';
import moment from 'moment';
// Root Component to demonstrate usage of wrapper component
const PowerBIEmbed = (props) => {

  const {
    handleRender = () => {},
    reportType,
    isBookingReport,
    reportId,
    bookingDetails,
    isSubmissionList = false,
    type = "",
    handleSubmissionIdSelection = () => {},
    handleBookingIdSeleciton = () => {},
    isSubmissionSelection = false,
    fullscreen
  } = props;
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [businessId, setBusinessId] = useState<string>("");

  // PowerBI Report object (to be received via callback)
  const [report, setReport] = useState<Report>();
  const { user } = useAuth();
  // API end-point url to get embed config for a sample report
  const sampleReportUrl = 'https://playgroundbe-bck-1.azurewebsites.net/Reports/SampleReport';

  // Report config useState hook
  // Values for properties like embedUrl, accessToken and settings will be set on click of buttons below
  // const [sampleReportConfig, setReportConfig] = useState<models.IReportEmbedConfiguration>({
  const [sampleReportConfig, setReportConfig] = useState<any>({
    type: 'report',
    embedUrl: undefined,
    tokenType: models.TokenType.Embed,
    accessToken: undefined,
    settings: undefined,
    parameterValues: [],
  });

  // Map of event handlers to be applied to the embedding report
  const eventHandlersMap = new Map([
    ['loaded', function () {
      console.log('Report has loaded');
    }],
    ['rendered', function () {
      console.log('Report has rendered');

      // Update display message
      setMessage('The report is rendered')
    }],
    ['error', function (event?: service.ICustomEvent<any>) {
      if (event) {
        console.error(event.detail);
      }
    }],
    ['dataSelected', (event) => {
      console.log('event', event)
      handleSubmissionIdSelection(event);
      handleBookingIdSeleciton(event);
    }]
  ]);

  useEffect(() => {
    // mockSignIn();
    if (user.role === ROLES.business) {
      if (user && user.id) {
        getEmbedReportInfo();
      }
    } else {
      getOutlets();
    }

  }, [user, reportType]);

  const getOutlets = async () => {
    let response;
    try {
      response = await Asf.user.getManagerOutletList(user.id);
      console.log(response);
      setBusinessId(response.outlets[0].businessId);
      getEmbedReportInfo(response.outlets[0].businessId);
    } catch (error) {
      console.log('Error', error);
    }
  }

  const getReportAccessToken = async () => {
    let response;
    response = await Asf.user.getEmbededOutletReport({
      "reportId": reportId,
      "businessId": bookingDetails.businessId,
      "outletId": bookingDetails.outletId,
      "reportType": reportType,
      "type": type,
      "bookingId": bookingDetails.bookingId,
      "email": user.email,
      // "userType": user.role
    });
    return response;
  }

  const getAccessToken = async (key) => {
    let accessToken = '';
    let response: any;
    accessToken = sessionStorage.getItem(key);
    if(accessToken) {
      accessToken = JSON.parse(accessToken);
      return accessToken;
    } else {
      response = await getReportAccessToken();
      if(!response.error) {
        sessionStorage.setItem(key, JSON.stringify(response));
      }
      return response;
    }
  }

  const getEmbedReportInfo = async (bId?: string) => {
    setIsLoading(true);
    try {
      let response;
      let parameterValues = [];
      if(isSubmissionList) {
        if(reportType === 'default') {
          response = await getAccessToken('jotform_report_default');
          //Filter
          let basicFilter = {
            $schema: "http://powerbi.com/product/schema#basic",
            target: {
              table: "formSubmissions",
              column: "bookingID"
            },
            operator: "In",
            values: [bookingDetails.bookingId],
            filterType: models.FilterType.Basic
          }
          sampleReportConfig.filters = [basicFilter];
        } else {
          response = await getAccessToken('jotform_report_paginated');
        }
      } else if(isBookingReport) {
        if(reportType === 'default') {
          let basicFilter = {
            $schema: "http://powerbi.com/product/schema#basic",
            target: {
              table: "v2bookings",
              column: "bookingid"
          },
            operator: "In",
            values: [bookingDetails.bookingId],
            filterType: models.FilterType.Basic
          }
          sampleReportConfig.filters = [basicFilter];
          response = await getAccessToken('booking_report_default');
        } else {
          response = await getAccessToken('booking_report_paginated');
        }
        const businessDetails = await Asf.user.getBusinessDetail(bookingDetails.businessId);
        parameterValues  = [
        // {
        //   "name": "Business", 
        //   "value": businessDetails.businessInfo.businessName,
        // },
        {  
          "name": "Outlets", 
          "value": bookingDetails.outletName,
        },
        // { 
        //   "name": "Date", 
        //   "value": moment(bookingDetails.date).format("M/D/YYYY 12:00:00 A"),
        // },
        // { 
        //   "name": "Status", 
        //   "value": bookingDetails.status, 
        // },
        { 
          "name": "BookingID", 
          "value": bookingDetails.bookingId,
        }
      ];
      } else if(isSubmissionSelection) {
        response = await Asf.user.getEmbededOutletReport({
          "reportId": reportId,
          "reportType": reportType,
          "email": user.email,
          "userType": user.role
        });
      } else {
          response = await Asf.user.getEmbedToken(user.role === ROLES.business ? user.id : bId, reportType, user.email, user.role);
      }
      
      // const response = await fetch('https://api.dev.bookingzone.com/admin/embeded-report/embed-token');
      // const resposeJson =  await response.json();
      console.log('getEmbedReportInfo: response', response);
      handleRender(true);
      setReportConfig({
        ...sampleReportConfig,
        embedUrl: response.embedUrl && response.embedUrl.length && response.embedUrl[0].embedUrl,
        accessToken: response.accessToken,
        parameterValues,
      });
    } catch (error) {
      console.log('error', error);
      handleRender(false);
    }
    setIsLoading(false);
  }

  // Fetch sample report's config (eg. embedUrl and AccessToken) for embedding
  const mockSignIn = async () => {

    // Fetch sample report's embed config
    // const reportConfigResponse = await fetch(sampleReportUrl);

    // if (!reportConfigResponse.ok) {
    //   console.error(`Failed to fetch config for report. Status: ${reportConfigResponse.status} ${reportConfigResponse.statusText}`);
    //   return;
    // }

    const reportConfig = {
      EmbedUrl: 'https://app.powerbi.com/reportEmbed?reportId=fbae032f-88d0-4ae7-8f35-55fd0e00b3ac&config=eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QtQS1QUklNQVJZLXJlZGlyZWN0LmFuYWx5c2lzLndpbmRvd3MubmV0IiwiZW1iZWRGZWF0dXJlcyI6eyJtb2Rlcm5FbWJlZCI6dHJ1ZSwidXNhZ2VNZXRyaWNzVk5leHQiOnRydWV9fQ%3d%3d',
      EmbedToken: 'H4sIAAAAAAAEAB3TN46EBgBA0btsiyXyAJZckHPOdOQchgyW7-61-1896f_9Y6XPMKfFz58_YiU-BQFvH47xtSly1ji4wqqzDMOLrVUKEYaI65I9ycaVMOWdlinK6QyEPPWU6cUASH92Tw5c-e-hnVN2bmJgjYGeVnVIo5uuyuDBwIGwXYMXBPwdmIUkBPV8isYAK18vr7IWCa-tvWO8AVAmTSXdrYW2gh1JKQYYt4lh2bPiTSa_CxJzjU03FapemCS-rPQ2UZkHzydqzhTSujp4VuYZPAMQKCVDocvJaNXvUfMxpAGefiwc06UHLk9lKG8z9wEk_cEup0VLqJnNa7_MfpdFp-3xkuzLXXYFxN0xoye25Yggdwzo5LFTFIwalHTs8UVNV3jipuRrrGdMnWAnqubgl20_o-r5Zag4mvOyM-gN53WIYY_gFyUQ3xvJ1-Wjq1fImPs5KMI9p5DdNPSgasPHoce49YgveEXxwLDZQnLmuCpvZuL7m5G4AfNl8iz2Re4A6AHmROWU0ShCXhILjXuxCVyoFt-5VMJCe4JcxVTcSSzcQMce0FPXJjQoI43f2zXk1AqO7Pm6Fi58FJtkWsCJQ2bNwekAE3fiM2WIjctxKDkVWggYk6u7pWcdJSpyhr0p8linQoCSvst7VoIvQf66f4U4DBsF5pLmBQJ7_bwp3JLP5zZJfSNOIKYYWo8cG4W8Ny2SPcHKSYTHZq8AevgcNJvQUppaerBX9g2JHofviXydbzeU3cKQh4Lc2QM-nsyAs3Vy1HVKNG8-5NdLa3BHq8zbgBiMiAQTt3gIRBvuYjyQUNd-9D1SAXhq5sjeNhX3fEuTUL8tAEdq5jsgRbiT7EKkp2at-GE-dEUHXz3tbzvRM8UM28FFkRx9IBkyctau0tz--eOHXZ9ln9Xy-d3Jj_g8gaNsrtYljhnXNm3Hg2F5SjPieYr1LKYt-7L9moaXzYQaKQADxWJKFCJwAJQaSnm1Wq1eZKrirVIfhflyng3oSDjfeLvOL2ByidKuYrlleNspBtHzjZP6mwuU5MDNWj_MRBC4PY_a3imyKWcJYBRRMIFl9rjZ85VClmuths5cEUvEzpAMis_fz-53irOLUkYw4GSvKVN9RYDgeBPp3zJ5x8o93ThovJrlTjcQmPmAZxVxOToRrpHlFv5uIHSGDgzh9qNzDrHFuiTAYIezIRaVEDGlFi-HImkBmhY4aVKFCkf0SzE0x3o8hDBoMHTJskc-uHh-x7sC87sqdK818uuvv_5jfpamXOXgV1lVUPYMhvjagL5Cyx4w2mC1_6_ctp7S_VjL3ywKx-1tnvawECZnG25yXtGcaskppVgsKQcuq9t9NYyaVjGar9eL4t_tg-fzSJl4lolxdAp3II3RKV5-325yXFQ4JrwjgRZaMGJamRVJmTg7RXRAb-_7PHKZKmXbdFFSw5RqrVErtXm6uRJjchFyzmxxGNs6ZugcA-usucoB-PFG3BZDYAUJR4c716pYgRDdlyrm0wAQaNTNaeHVIepYmBz7jgqDMZxVyHWhKTyCVuuWmZ80b2rsM0s-tttmzpd2feJD8D2VI7q-SKMZuW1rG62JIYmh0v1xr4gkADmLdf_eVMQQYMNC2mjQHi6uq0JMJKWmbSit8wOmeiWah_rm9y9V1b_M__wLWXid1kIGAAA=.eyJjbHVzdGVyVXJsIjoiaHR0cHM6Ly9XQUJJLVVTLUVBU1QtQS1QUklNQVJZLXJlZGlyZWN0LmFuYWx5c2lzLndpbmRvd3MubmV0IiwiZW1iZWRGZWF0dXJlcyI6eyJtb2Rlcm5FbWJlZCI6ZmFsc2V9fQ==',
    } //await reportConfigResponse.json();

    // Update display message
    setMessage('The access token is successfully set. Loading the Power BI report')

    // Set the fetched embedUrl and embedToken in the report config
    setReportConfig({
      ...sampleReportConfig,
      embedUrl: reportConfig.EmbedUrl,
      accessToken: reportConfig.EmbedToken,
      // parameterValues,
    });
  };

  const changeSettings = () => {

    // Update the state "sampleReportConfig" and re-render DemoApp component
    setReportConfig({
      ...sampleReportConfig,
      settings: {
        panes: {
          filters: {
            expanded: false,
            visible: false
          }
        }
      }
    });
  };

  // Delete the first visual using powerbi-report-authoring library
  const deleteVisual = async () => {

    if (!report) {
      console.log('Report not available');
      return;
    }

    const activePage = await getActivePage(report);

    if (!activePage) {
      console.log('No active page');
      return;
    }

    // Get all visuals in the active page
    const visuals = await activePage.getVisuals();

    if (visuals.length === 0) {
      console.log('No visual left');
      return;
    }

    // Get first visible visual
    const visual = visuals.find((v) => {
      return v.layout.displayState?.mode === models.VisualContainerDisplayMode.Visible;
    });

    // No visible visual found
    if (!visual) {
      console.log('No visible visual available to delete');
      return;
    }

    try {

      // Documentation link: https://github.com/microsoft/powerbi-report-authoring/wiki/Visualization
      // Delete the visual 
      // await activePage.deleteVisual(visual.name);

      console.log('Visual was deleted');
    }
    catch (error) {
      console.error(error);
    }
  };

  async function getActivePage(powerbiReport: Report): Promise<Page | undefined> {
    const pages = await powerbiReport.getPages();

    // Get the active page
    const activePage = pages.filter(function (page) {
      return page.isActive
    })[0];

    return activePage;
  }

  const [displayMessage, setMessage] = useState(``);

  const controlButtons =
    <div className="controls">
      <button onClick={mockSignIn}>
        Embed Report</button>

      <button onClick={changeSettings}>
        Hide filter pane</button>

      <button onClick={deleteVisual}>
        Delete a Visual</button>
    </div>;

  if (isLoading) {
    return (
      <Skeleton
        sx={{
          borderRadius: 1,
          height: 350,
          width: '100%'
        }}
        variant="rectangular"
      />
    )
  }

  return (
    <>
      {!isLoading && sampleReportConfig.embedUrl ?
        <div>
          <PowerBIEmbedReact
            embedConfig={sampleReportConfig}
            eventHandlers={eventHandlersMap}
            cssClassName={fullscreen ? "report-style-class-fullscreen" : "report-style-class"}
            getEmbeddedComponent={(embedObject: Embed) => {
              console.log(`Embedded object of type "${embedObject.embedtype}" received`);
              setReport(embedObject as Report);
            }}
          />

          <div className="hr"></div>
          {/* 
          <div className="displayMessage">
            {displayMessage}
          </div> */}

          {/* {controlButtons} */}
        </div>
        : null}
    </>
  );
}

export { PowerBIEmbed };