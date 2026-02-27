// import { encode } from "base-64";
// import React, { useState } from "react";
// import { render } from "react-dom";

export const encodeFileBase64 = (object: any) => {
  const objJsonStr = JSON.stringify(object);
  const objJsonB64 = Buffer.from(objJsonStr).toString('base64');
  // console.log('encoded', objJsonB64);
  return objJsonB64;
};

export const decodeFileBase64 = (encoded: any) => {
  const enc = encoded;
  const buff = Buffer.from(enc, 'base64');
  const text = buff.toString('ascii');
  const decoded = JSON.parse(text);
  // console.log('decoded', decoded);
  return (decoded);
};
