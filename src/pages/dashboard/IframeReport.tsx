import React, { FC } from "react";

const IframeReport: FC = () => {
  return (
    <>
      <iframe
        title="United Skates - Daily Reporting"
        width="100%"
        height="100%"
        src="https://app.powerbi.com/reportEmbed?reportId=67e8fd67-35a1-4c37-aadf-9bf1cd915835&autoAuth=true&ctid=3ffc9433-83c4-400d-8f9a-5a6d5f65a087"
        // frameborder="0"
        allowFullScreen={true}
      ></iframe>
    </>
  );
};

export default IframeReport;
