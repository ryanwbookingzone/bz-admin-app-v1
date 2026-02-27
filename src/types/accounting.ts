import { Utils } from "src/services/Utils";

export interface Accounting {
  entityType?: "ACCOUNTING";
  accountingId?: string;
  outletId?: string;
  businessId: string;
  planId?: string;
  addOnId?: string;
  items: [] | [AccountingItems];
}

export interface AccountingItems {
  id: string | undefined;
  planName: string;
  item: string;
  itemType: 'GUEST' | 'ITEM' | 'ADDON';  // To identify between guest/sale item/addon item
  type: 1 | 2;                           // To identify new fields added for the item
  category: string;
  genLedgAcc: string;
  desc: string;
  amount: number | null;
  perc: number | null;
  total: number | null;
}

export interface PlanDetail {
  outletId: string;
  businessId: string;
  planId: string;
  planName: string;
  addonId: undefined;
  addonName: undefined;
}

export interface AddonDetail {
  outletId: string;
  businessId: string;
  addonId: string;
  addonName: string;
  planId: undefined;
  planName: undefined;
}


export const accountingItemJson = {
  id: "",
  planName: "",
  item: "",
  itemType: "GUEST",
  type: 1,
  category: "",
  genLedgAcc: "",
  desc: "",
  amount: null,
  perc: null,
  total: null
}

export const accountingJson = {
  outletId: "",
  businessId: "",
  planId: "",
  items: []
}

export const ITEMS = {
  guest: 'GUEST',
  saleItem: 'ITEM',
  addon: 'ADDON'
}