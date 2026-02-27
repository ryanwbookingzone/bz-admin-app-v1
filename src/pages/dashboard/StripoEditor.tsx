import React from "react";
import { initStripo } from "./stripo.helpers";

interface StripoProps {
  html?: string;
  css?: string;
  pluginId: string;
  secretKey: string;
}

const StripoEditor = (props: StripoProps) => {
  const { html, css, pluginId, secretKey } = props;

  React.useEffect(() => {
    if (html && css) {
      initStripo({ html, css, pluginId, secretKey });
    }
  }, [html, css, pluginId, secretKey]);

  return (
    <div className="stripo">
      <div className="stripo__header">
        <button id="codeEditor">code</button>
      </div>
      <div className="stripo__content">
        <div id="stripoSettingsContainer">Loading...</div>
        <div id="stripoPreviewContainer"></div>
      </div>
    </div>
  );
}

export { StripoEditor };