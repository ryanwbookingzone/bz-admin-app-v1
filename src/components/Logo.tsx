import React from 'react';
import type { FC } from 'react';

interface LogoProps {
  [key: string]: any;
}

const Logo: FC<LogoProps> = (props) => (
  <img
    alt="Logo"
    src="/static/logo.png"
    {...props}
  />
);

export default Logo;
