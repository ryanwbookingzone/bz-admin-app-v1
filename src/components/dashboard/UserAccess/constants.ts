export const permissionsTypes = [
  {
    label: "User permission",
    id: "permission",
  },
  // {
  //   label: "Outlet Access",
  //   id: "location",
  // },
];

export const name_id_pair = {
  yLsgM9d6qd: "Bookings",
  F7AHpV7ZHs: "Overview",
  QttjixzcGF: "Outlets",
  gwMlFi71Jb: "Calendar",
  mHyGgYj9s5: "GiftCard",
  XxdCyMU0Tn: "Account",
  WVEhEfVpnR: "Plugin",
  LKZ1PC96PH: "Form Submission",
};

export const id_to_path = {
  yLsgM9d6qd: "/app/bookings",
  F7AHpV7ZHs: "/app/dashboard",
  LKZ1PC96PH: "/app/submissions",
  QttjixzcGF: "/app/outlets",
  gwMlFi71Jb: "/app/calendar",
  mHyGgYj9s5: "/app/giftcard/new",
  XxdCyMU0Tn: "/app/account",
  WVEhEfVpnR: "/app/plugin",
};

export const initialUserPermissions = [
  {
    id: "yLsgM9d6qd",
    view: true,
    edit: false,
  },
  {
    id: "F7AHpV7ZHs",
    view: true,
    edit: false,
  },
  {
    id: "LKZ1PC96PH",
    view: true,
    edit: false,
  },
  {
    id: "QttjixzcGF",
    view: true,
    edit: false,
    disabled: true,
  },
  {
    id: "gwMlFi71Jb",
    view: true,
    edit: false,
  },
  {
    id: "mHyGgYj9s5",
    view: true,
    edit: false,
  },
  {
    id: "XxdCyMU0Tn",
    view: true,
    edit: false,
  },
  {
    id: "WVEhEfVpnR",
    view: true,
    edit: false,
  },
];
