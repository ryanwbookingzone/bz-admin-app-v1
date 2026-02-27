export declare module IDialog {
  export interface IProps {
    open?: boolean;
    handleClose?: (code) => void;
    type?: 'alert' | 'confirm';
    title?: string;
    children?: any;
    handleOk?: (code) => void;
    color?: string;
    size?: '' | 'sm' | 'lg' | 'xl';
    code?: number;
  }

  export interface IState { }

  export interface IStateProps { }
}
