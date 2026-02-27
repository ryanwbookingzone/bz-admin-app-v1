// import { Business }; from "../views/businesses/Business";
// import { Membership }; from "../views/outlet-services/membership.d";
// import { Manager }; from "../views/outlets/Manager";
// import { any }; from "../views/profile/Profile";
import { requirePropFactory } from '@material-ui/core';
import { HttpService } from './HttpService';
import { StorageService } from './StorageService';

export class UserService {
  private httpApi: HttpService;

  private storage: StorageService;

  isLoggedIn = false;

  selectedUser = {};

  provider = { provider: 'APP' };

  constructor() {
    this.httpApi = new HttpService();

    this.storage = new StorageService();
  }

  getSelectedUser = () => this.selectedUser;

  getUserDetail = (userId: string, userType: string) => {
    const url = this.storage.retrieve('GET_USER_DETAIL').replace('$userId', userId).replace('$userType', userType);
    return this.httpApi.get(url);
  };

  updateUserDetail = (req: any) => {
    const url = this.storage.retrieve('UPDATE_USER_DETAIL');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  addBusiness = (req: any) => {
    const url = this.storage.retrieve('ADD_BUSINESS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getBusinessDetail = (businessId: string) => {
    const url = this.storage.retrieve('GET_BUSINESS_DETAIL').replace('$businessId', businessId);
    return this.httpApi.get(url);
  };

  updateBusiness = (req: any) => {
    const url = this.storage.retrieve('UPDATE_BUSINESS').replace('$businessId', req.id);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  searchBusiness = (req: string) => {
    let url = this.storage.retrieve('SEARCH_BUSINESS');
    url = `${url}?email=${req}`;
    return this.httpApi.get(url);
  };

  changeBusinessStatus = (req: any, id) => {
    const url = this.storage.retrieve('UPDATE_BUSINESS').replace('$businessId', id);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getServiceList = () => {
    const url = this.storage.retrieve('GET_SERVICE_LIST');
    return this.httpApi.get(url);
  };

  changeServiceStatus = (req: any, id) => {
    const url = this.storage.retrieve('UPDATE_SERVICE').replace('$serviceId', id);
    return this.httpApi.put(url, req);
  };

  addOutlet = (req: any) => {
    const url = this.storage.retrieve('ADD_OUTLET');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getBusinessOutlets = (businessId: string, filter: string) => {
    let url = this.storage.retrieve('GET_BUSINESS_OUTLETS').replace('$businessId', businessId);
    url = `${url}?status=${filter}`;
    return this.httpApi.get(url);
  };

  getOutletDetail = (businessId: string, outletId: string) => {
    const url = this.storage.retrieve('GET_OUTLET_DETAIL').replace('$businessId', businessId).replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  updateOutlet = (req: any, businessId: string, outletId: string) => {
    const url = this.storage.retrieve('UPDATE_OUTLET').replace('$businessId', businessId).replace('$outletId', outletId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getOutletServiceList = (outletId: string) => {
    const url = this.storage.retrieve('GET_OUTLET_SERVICE_LIST').replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  updateOutletService = (req: any, outletId: string, serviceId: string) => {
    const url = this.storage.retrieve('UPDATE_OUTLET_SERVICE').replace('$outletId', outletId).replace('$serviceId', serviceId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  addOutletService = (req: any) => {
    const url = this.storage.retrieve('ADD_OUTLET_SERVICE');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getUploadUrl = (req: any) => {
    const url = this.storage.retrieve('GET_ATTACHMENT_UPLOAD_URL');
    return this.httpApi.post(url, req);
  };

  addBuyNowPlan = (req: any) => {
    const url = this.storage.retrieve('ADD_BUY_NOW_PLAN');
    return this.httpApi.post(url, req);
  };

  updateServiceItemPlan = (req: any, outletId: string, serviceItemId: string) => {
    const url = this.storage.retrieve('UPDATE_SERVICE_ITEM_PLAN').replace('$outletId', outletId).replace('$serviceItemId', serviceItemId);
    return this.httpApi.put(url, req);
  };

  getServicePlanList = (outletId, serviceId, serviceConfigId, serviceItemType, serviceCategory, date, serviceDescription, adminStatus, isDeleted?: string) => {
    let isDisabled = isDeleted ? isDeleted : '';
    let url = this.storage.retrieve('GET_SERVICE_PLAN_LIST').replace('$outletId', outletId).replace('$serviceId', serviceId)
      .replace('$serviceConfigId', serviceConfigId)
      .replace('$serviceItemType', serviceItemType);
    url = `${url}?serviceCategory=${serviceCategory}&date=${date}&serviceDescription=${serviceDescription}&adminStatus=${adminStatus}&isDeleted=${isDisabled}`;
    return this.httpApi.get(url);
  };

  getOutletServiceDetail = (outletId, serviceConfigId) => {
    const url = this.storage.retrieve('GET_OUTLET_SERVICE').replace('$outletId', outletId).replace('$serviceConfigId', serviceConfigId);
    return this.httpApi.get(url);
  };

  addMembershipPlan = (req: any) => {
    const url = this.storage.retrieve('ADD_MEMBERSHIP_PLAN');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getMembershipPlanList = (outletId: string) => {
    const url = this.storage.retrieve('GET_MEMBERSHIP_PLAN_LIST').replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  updateMembershipPlan = (req: any, outletId: string, membershipPlanId: string) => {
    const url = this.storage.retrieve('UPDATE_MEMBERSHIP_PLAN').replace('$outletId', outletId).replace('$membershipPlanId', membershipPlanId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  addPartyEventPlan = (req: any) => {
    const url = this.storage.retrieve('ADD_PARTY_EVENT_PLAN');
    return this.httpApi.post(url, req);
  };

  addManager = (req: any) => {
    const url = this.storage.retrieve('ADD_MANAGER');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateManager = (req: any, managerId: string) => {
    const url = this.storage.retrieve('UPDATE_MANAGER').replace('$managerId', managerId);
    return this.httpApi.put(url, req);
  };

  getManagerList = (outletId: string) => {
    const url = this.storage.retrieve('GET_MANAGER_LIST').replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  getBookingList = (outletId: string, date: string, filter: string, isHistory?: boolean) => {
    let url = this.storage.retrieve('GET_BOOKING_LIST');
    url = `${url}?outletId=${outletId}&date=${date}&filter=${filter}${isHistory ? `&isHistory=${isHistory}` : ''}`;
    return this.httpApi.get(url);
  };

  getManagerOutletList = (managerId: string) => {
    const url = this.storage.retrieve('GET_MANAGER_OUTLET_LIST').replace('$managerId', managerId);
    return this.httpApi.get(url);
  };

  getBookingDetail = (userId: string, bookingId: string, itemId: string) => {
    const url = this.storage.retrieve('GET_BOOKING_DETAIL').replace('$userId', userId).replace('$bookingId', bookingId).replace('$itemId', itemId);
    return this.httpApi.get(url);
  };

  addVenueDetail = (req: any) => {
    const url = this.storage.retrieve('ADD_VENUE_DETAIL');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateVenueDetail = (req: any, outletId: string) => {
    const url = this.storage.retrieve('UPDATE_VENUE_DETAIL').replace('$outletId', outletId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  checkPlans = (req: any, outletId: string) => {
    const url = this.storage.retrieve('CHECK_PLANS').replace('$outletId', outletId);
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getVenueDetailList = (outletId: string) => {
    const url = this.storage.retrieve('GET_VENUE_DETAIL_LIST').replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  createReservation = (req: any) => {
    const url = this.storage.retrieve('CREATE_RESERVATION');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getReservationDetail = (outletId: string, bookingId: string, itemId: string) => {
    const url = this.storage.retrieve('GET_RESERVATION_DETAIL').replace('$outletId', outletId).replace('$bookingId', bookingId).replace('$itemId', itemId);
    return this.httpApi.get(url);
  };

  getGuestBookingDetail = (req: any) => {
    const url = this.storage.retrieve('GET_GUEST_BOOKING_DETAIL');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getVenueAvailability = (req: any) => {
    const url = this.storage.retrieve('GET_VENUE_AVAILABILITY');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  lockVenue = (req: any) => {
    const url = this.storage.retrieve('LOCK_VENUE');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  unlockVenue = (req: any) => {
    const url = this.storage.retrieve('UNLOCK_VENUE');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  cancelReservation = (req: any) => {
    const url = this.storage.retrieve('CANCEL_RESERVATION');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  updateReservation = (req: any) => {
    const url = this.storage.retrieve('UPDATE_RESERVATION');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  updateBookingStatus = (req: any) => {
    const url = this.storage.retrieve('UPDATE_BOOKING_STATUS');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  searchBookings = (req: any) => {
    const url = this.storage.retrieve('SEARCH_BOOKINGS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  sendPaymentLink = (req: any) => {
    const url = this.storage.retrieve('SEND_PAYMENT_LINK');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  sendBookingPage = (req: any) => {
    const url = this.storage.retrieve('SEND_BOOKING_PAGE');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updatePaymentStatus = (req: any) => {
    const url = this.storage.retrieve('UPDATE_ADMIN_PAYMENT');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  addWaitlist = (req: any) => {
    const url = this.storage.retrieve('ADD_WAITLIST');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  fetchLocation = () => {
    const url = this.storage.retrieve('FETCH_LOCATION');
    return this.httpApi.get(url);
  };

  getTinyUrl = (req: any) => {
    let url = this.storage.retrieve('GET_TINY_URL');
    return this.httpApi.post(url, req);
  };

  addBlockedSlots = (req: any) => {
    const url = this.storage.retrieve('BLOCK_SLOTS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getBlockedSlotList = (outletId: string) => {
    let url = this.storage.retrieve('GET_BLOCKED_SLOTS').replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  deleteBlockedSlot = (req: any) => {
    const url = this.storage.retrieve('DELETE_BLOCKED_SLOTS');
    const val = { ...req, ...this.provider };
    return this.httpApi.delete(url, val);
  };

  getBookings = (outletId: string, req: any) => {
    let url = this.storage.retrieve('GET_BOOKING_LIST');
    url = `${url}?outletId=${outletId}`;
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getWaitDetails = (req: any) => {
    let url = this.storage.retrieve('GET_WAIT_DETAILS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  sendInvitation = (req: any) => {
    const url = this.storage.retrieve('SEND_INVITATION');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  createAddonItem = (req: any) => {
    const url = this.storage.retrieve('CREATE_ADDON_ITEM');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateAddonItem = (req: any, outletId: string, addonId: string) => {
    const url = this.storage.retrieve('UPDATE_ADDON_ITEM').replace('$outletId', outletId).replace('$addonId', addonId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  disableAddonItem = (req: any) => {
    const url = this.storage.retrieve('DISABLE_ADDON');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getAddonItemList = (outletId: string, itemType: string) => {
    let url = this.storage.retrieve('GET_ADDON_LIST').replace('$outletId', outletId);
    if (itemType === 'deletedItem') {
      url = `${url}?isDeleted=true`;
    } else {
      url = `${url}?isDeleted=false`;
    }
    return this.httpApi.get(url);
  };

  getDealAddonList = (outletId: string) => {
    let url = this.storage.retrieve('GET_DEAL_ADDON_LIST').replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  createDealItemAssociation = (req: any) => {
    const url = this.storage.retrieve('ADD_DEAL_ADDON_ITEMS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateDealItemAssociation = (req: any, outletId: string, planId: string) => {
    const url = this.storage.retrieve('UPDATE_DEAL_ADDON_ITEMS').replace('$outletId', outletId).replace('$planId', planId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getDealItemAssociationList = (req: any, outletId: string) => {
    const url = this.storage.retrieve('GET_DEAL_ITEM_LIST').replace('$outletId', outletId);
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getPlanTimeSlots = (req: any) => {
    const url = this.storage.retrieve('GET_PLAN_TIME_SLOTS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getServiceCategoryList = (outletId: string) => {
    const url = this.storage.retrieve('GET_SERVICE_CATEGORIES').replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  getTransactions = (req: any) => {
    const url = this.storage.retrieve('GET_TRANSACTION_DETAILS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  createMetaTag = (req: any) => {
    const url = this.storage.retrieve('CREATE_META_TAG');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateMetaTag = (req: any, businessId: string, tagId: string) => {
    const url = this.storage.retrieve('UPDATE_META_TAG').replace('$businessId', businessId).replace('$tagId', tagId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getTagList = (businessId: string, status?: boolean) => {
    let url = this.storage.retrieve('GET_TAG_LIST').replace('$businessId', businessId);
    url = status ? `${url}?status=${status}` : url;
    return this.httpApi.get(url);
  };

  createDealTag = (req: any) => {
    const url = this.storage.retrieve('CREATE_DEAL_TAG');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateDealTag = (req: any, outletId: string, tagId: string) => {
    const url = this.storage.retrieve('UPDATE_DEAL_TAG').replace('$outletId', outletId).replace('$tagId', tagId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getDealTagList = (businessId: string, outletId: string) => {
    let url = this.storage.retrieve('GET_DEAL_TAG_LIST').replace('$businessId', businessId).replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  deleteDealTagAssociation = (outletId: string, tagId: string) => {
    const url = this.storage.retrieve('DELETE_DEAL_TAG').replace('$outletId', outletId).replace('$tagId', tagId);
    return this.httpApi.delete(url);
  };

  getOutletTagList = (businessId: string, outletId: boolean) => {
    let url = this.storage.retrieve('GET_OUTLET_TAG_LIST').replace('$businessId', businessId).replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  getTagPlanList = (req: any) => {
    const url = this.storage.retrieve('GET_TAG_PLAN_LIST');
    return this.httpApi.post(url, req);
  };

  getTagServiceCatList = (req: any) => {
    const url = this.storage.retrieve('GET_TAG_SERVICE_CAT_LIST');
    return this.httpApi.post(url, req);
  };

  updateAddonStatus = (req: any) => {
    const url = this.storage.retrieve('UPDATE_ADDON_STATUS');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  blockMultipleSlots = (req: any) => {
    const url = this.storage.retrieve('BLOCK_MULTIPLE_SLOTS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  deleteMultipleBlockedSlot = (req: any) => {
    const url = this.storage.retrieve('DELETE_MULTIPLE_BLOCKED_SLOTS');
    const val = { ...req, ...this.provider };
    return this.httpApi.delete(url, val);
  };

  updateMultipleBlockedSlot = (req: any, outletId: string, blockId: string) => {
    const url = this.storage.retrieve('UPDATE_BLOCKED_SLOTS').replace('$outletId', outletId).replace('$blockId', blockId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  }

  getServiceFeeDetail = (req: any) => {
    const url = this.storage.retrieve('GET_SERVICE_FEE_DETAILS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  processPayment = (req: any) => {
    const url = this.storage.retrieve('PROCESS_PAYMENT');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  associateSubmission = (req: any) => {
    const url = this.storage.retrieve('ASSOCIATE_SUBMISSION_BOOKING');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updatePayment = (req: any) => {
    const url = this.storage.retrieve('UPDATE_PAYMENT');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  /**
   * Datacap Payment Gateway Method
   * Calls backend which handles Datacap API communication
   * Note: Refunds are handled by the existing refund API
   */
  datacapProcessPayment = (req: any) => {
    const url = this.storage.retrieve('DATACAP_PROCESS_PAYMENT');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getEmbedToken = (businessId: string, reportType: string, email: string, userType: string) => {
    const url = this.storage.retrieve('GET_EMBED_TOKEN').replace('$businessId', businessId);
    return this.httpApi.get(`${url}?reportType=${reportType}&email=${email}&userType=${userType}`);
  };

  getEmbededOutletReport = (req: any) => {
    const url = this.storage.retrieve('GET_EMBEDED_OUTLET_REPORT');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getBlockedSlots = (req: any, outletId: string) => {
    const url = this.storage.retrieve('GET_BLOCKED_SLOTS').replace('$outletId', outletId);
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  createPromo = (req: any) => {
    const url = this.storage.retrieve('CREATE_PROMO');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getPromoList = (businessId: string) => {
    let url = this.storage.retrieve('GET_PROMO_LIST').replace('$businessId', businessId);
    return this.httpApi.get(url);
  };

  getPromoDetails = (businessId: string, promoId: string) => {
    let url = this.storage.retrieve('GET_PROMO_DETAILS').replace('$businessId', businessId).replace('$promoId', promoId);
    return this.httpApi.get(url);
  };

  updatePromoDetails = (req: any, businessId: string, promoId: string) => {
    const url = this.storage.retrieve('UPDATE_PROMO').replace('$businessId', businessId).replace('$promoId', promoId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  deletePromotion = (businessId: string, promoId: string) => {
    const url = this.storage.retrieve('DELETE_PROMO').replace('$businessId', businessId).replace('$promoId', promoId);
    // const val = { ...url, ...this.provider };
    return this.httpApi.delete(url);
  };

  applyPromo = (req: any) => {
    const url = this.storage.retrieve('APPLY_PROMO');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getServiceItemList = (req: any) => {
    const url = this.storage.retrieve('GET_SERVICE_ITEM_LIST');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };
  applyPromoMap = (req: any) => {
    const url = this.storage.retrieve('APPLY_PROMO_MAP');
    const val = req;
    return this.httpApi.post(url, val);
  };
  removePromoMap = (req: any) => {
    const url = this.storage.retrieve('REMOVE_PROMO_MAP');
    const val = req;
    return this.httpApi.delete(url, val);
  };

  getAssociatedTagList = (businessId: string, outletId: string) => {
    let url = this.storage.retrieve('GET_ASSOCIATED_TAG_LIST').replace('$businessId', businessId).replace('$outletId', outletId);
    return this.httpApi.get(url);
  };

  refundBooking = (req: any) => {
    const url = this.storage.retrieve('REFUND');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  cancelBooking = (req: any) => {
    const url = this.storage.retrieve('CANCEL_WITHOUT_REFUND');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  checkIn = (req: any) => {
    const url = this.storage.retrieve('CHECKIN');
    const val = req;
    return this.httpApi.post(url, val);
  };

  createGiftCard = (req: any) => {
    const url = this.storage.retrieve('CREATE_GIFTCARD');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  giftCardList = (businessId: string) => {
    const url = this.storage.retrieve('GIFTCARD_LIST').replace('$businessId', businessId);
    return this.httpApi.get(url);
  };

  giftCardDetail = (businessId: string, giftCardId: string) => {
    const url = this.storage.retrieve('GIFT_CARD_DETAIL').replace('$businessId', businessId).replace('$giftCardId', giftCardId);
    return this.httpApi.get(url);
  };

  updateGiftCard = (req: any, businessId: string, giftCardId: string) => {
    const url = this.storage.retrieve('UPDATE_GIFT_CARD').replace('$businessId', businessId).replace('$giftCardId', giftCardId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  checkGiftCard = (req: any) => {
    const url = this.storage.retrieve('CHECK_GIFTCARD');
    const val = req;
    return this.httpApi.post(url, val);
  };

  emvTransaction = (req: any) => {
    const url = this.storage.retrieve('HARDWARE_TRANSACTION');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  editBooking = (req: any) => {
    const url = this.storage.retrieve('EDIT_BOOKING');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  emvRefund = (req: any) => {
    const url = this.storage.retrieve('HARDWARE_REFUND');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getServicePlanListByTag = (req: any) => {
    let url = this.storage.retrieve('GET_SERVICE_PLAN_LIST_BY_TAG');
    return this.httpApi.post(url, req);
  };

  fullEditBooking = (req: any) => {
    const url = this.storage.retrieve('FULL_EDIT_BOOKING');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  createCustomPluginUrl = (req: any) => {
    const url = this.storage.retrieve('CREATE_CUSTOM_PLUGIN_URL');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getCustomPluginUrl = (businessId: string) => {
    const url = this.storage.retrieve('GET_CUSTOM_PLUGIN_URL_LIST').replace('$businessId', businessId);
    const val = { businessId };
    return this.httpApi.post(url, val);
  };

  updateCustomPluginUrl = (req: any, businessId: string, pluginId: string) => {
    const url = this.storage.retrieve('UPDATE_CUSTOM_PLUGIN_URL').replace('$businessId', businessId).replace('$pluginId', pluginId)
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  deleteCustomPluginUrl = (businessId: string, pluginId: string) => {
    const url = this.storage.retrieve('DELETE_CUSTOM_PLUGIN_URL').replace('$businessId', businessId).replace('$pluginId', pluginId)
    return this.httpApi.delete(url);
  };

  customPluginUrlDetail = (businessId: string, pluginId: string) => {
    const url = this.storage.retrieve('GET_CUSTOM_PLUGIN_URL_DETAILS').replace('$businessId', businessId).replace('$pluginId', pluginId);
    return this.httpApi.get(url);
  };

  getBookingTransactionsList = (outletId: string, date: string) => {
    console.log(outletId, date)
    let url = this.storage.retrieve('GET_BOOKING_TRANSACTION_LIST');
    url = `${url}?outletId=${outletId}&date=${date}`;
    console.log('url', url);
    return this.httpApi.get(url);
  };

  saveNotes = (req: any) => {
    const url = this.storage.retrieve('SAVE_NOTES');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };
  applyGiftCard = (req: any) => {
    const url = this.storage.retrieve('APPLY_GIFT_CARD');
    const val = { ...req };
    return this.httpApi.post(url,val);
  }
  removeGiftCard = (req: any) => {
    const url = this.storage.retrieve('REMOVE_GIFT_CARD');
    const val = { ...req };
    return this.httpApi.post(url,val);
  }

  getPlanDetail = (req: any) => {
    const url = this.storage.retrieve('GET_PLAN_DETAIL');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getAllBusinessManager = (businessId: string) => {
    const url = this.storage.retrieve('GET_ALL_BUSINESS_MANAGER').replace('$businessId', businessId);
    return this.httpApi.get(url);
  };

  getManagerDetails = (managerId: string) => {
    const url = this.storage.retrieve('GET_MANAGER_DETAILS').replace('$managerId', managerId);
    return this.httpApi.get(url);
  };

  addSplitPayment = (req: any) => {
    const url = this.storage.retrieve('ADD_SPLIT_PAYMENT');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  editSplitPayment = (req: any) => {
    const url = this.storage.retrieve('UPDATE_SPLIT_PAYMENT');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getSplitCustomerList = (req: any) => {
    const url = this.storage.retrieve('SPLIT_PAYMENT_LIST');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  deleteSplit = (req: any) => {
    const url = this.storage.retrieve('DELETE_SPLIT');
    const val = { ...req, ...this.provider };
    return this.httpApi.delete(url, val);
  };
  
  updateTransaction = (req: any) => {
    const url = this.storage.retrieve('UPDATE_TRANSACTION');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  createCrmToken = (req: any, businessId: string) => {
    const url = this.storage.retrieve('CREATE_TOKEN_CRM').replace('$businessId', businessId);;
    // const val = { ...req, ...this.provider };
    return this.httpApi.post(url, req);
  };
  
  createManualAdjustment = (req: any) => {
    const url = this.storage.retrieve('CREATE_MAANUAL_ADJUSTMENT');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getAdjustments = (req: any) => {
    const url = this.storage.retrieve('GET_ADJUSTMENT_HISTORY');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateBookingAnswers = (req: any) => {
    const url = this.storage.retrieve('UPDATE_BOOKING_ANSWERS');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateBookingCustomerDetails = (req: any) => {
    const url = this.storage.retrieve('UPDATE_BOOKING_CUSTOMER_DETAILS');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  createServiceAccounting = (req: any) => {
    const url = this.storage.retrieve('CREATE_SERVICE_ACCOUNTING');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getServiceAccountingDetail = (req: any) => {
    const url = this.storage.retrieve('GET_SERVICE_ACCOUNTING');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateServiceAccounting = (req: any, id: string) => {
    const url = this.storage.retrieve('UPDATE_SERVICE_ACCOUNTING').replace('$id',id);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getAddonAccountingDetail = (req: any) => {
    const url = this.storage.retrieve('GET_ADDON_ACCOUNTING');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  createAddonAccounting = (req: any) => {
    const url = this.storage.retrieve('CREATE_ADDON_ACCOUNTING');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  updateAddonAccounting = (req: any, id: string) => {
    const url = this.storage.retrieve('UPDATE_ADDON_ACCOUNTING').replace('$id',id);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  sendRegistrationEmail = (req: any) => {
    const url = this.storage.retrieve('SEND_REGISTRATION_EMAIL');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  disablePlan = (req: any) => {
    const url = this.storage.retrieve('DISABLE_PLAN');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getPlanList = (req: any) => {
    const url = this.storage.retrieve('FETCH_PLAN_LIST_V2');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  createUpdateSchedule = (req: any) => {
    const url = this.storage.retrieve('CREATE/UPDATE_SCHEDULE');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  getSchedule = (planId: string, scheduleId: string) => {
    const url = this.storage.retrieve('GET_SCHEDULE').replace('$planId', planId).replace('$scheduleId', scheduleId);
    return this.httpApi.get(url);
  };

  deleteSchedule = (req: any) => {
    const url = this.storage.retrieve('DELETE_SCHEDULE');
    const val = { ...req, ...this.provider };
    return this.httpApi.delete(url, val);
  };

  unlockFreeResources = (req: any) => {
    const url = this.storage.retrieve('UNLOCK_FREE_RESOURCE');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  createAccountingCategory = (req: any) => {
    const url = this.storage.retrieve('CREATE_ACCOUNTING_CATEGORY');
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getAccountingCategoryList = (businessId: string, status: boolean) => {
    var url = this.storage.retrieve('GET_SERVICE_CATEGORY_LIST').replace('$businessId', businessId);
    url = status ? `${url}?enable=${status}` : url;
    return this.httpApi.get(url);
  };

  updateAccountingCategory = (req: any, serviceCatId: string) => {  
    const url = this.storage.retrieve('UPDATE_SERVICE_CATEGORY').replace('$serviceCatId', serviceCatId);
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  accountingCategoryStatusUpdate = (req: any) => {   
    const url = this.storage.retrieve('SERVICE_CATEGORY_STATUS_UPDATE');
    const val = { ...req, ...this.provider };
    return this.httpApi.put(url, val);
  };

  paginatedBookingList = (req: any, outletId: string) => {
    const url = this.storage.retrieve('BOOKING_LIST_V2').replace('$outletId', outletId);
    const val = { ...req, ...this.provider };
    return this.httpApi.post(url, val);
  };

  getSavedCard = (bookingId: string) => {
    let url = this.storage.retrieve('GET_SAVED_CARD').replace('$bookingId', bookingId);
    return this.httpApi.get(url);
  };

}

