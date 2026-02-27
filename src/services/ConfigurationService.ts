import { StorageService } from './StorageService';

export class ConfigurationService {
  environment = 'DEV';// DEV, PROD or empty

  private HOST;

  private storage: StorageService;

  private CRMHOST;

  selectedVideoLib = 0;

  constructor() {
    this.storage = new StorageService();
  }

  load() {
    if (this.environment === 'DEV') {
      this.HOST = process.env.REACT_APP_API_DEV_URL;
      // this.HOST = 'https://e24kcf8djf.execute-api. ap-south-1.amazonaws.com/';
      // this.HOST = 'https://djl2cm2t9d.execute-api.ap-south-1.amazonaws.com/'; // new
      // this.HOST = 'http://localhost:3000/local';
    } else if (this.environment === 'PROD') {
      this.HOST = '';
    } else {
      this.HOST = '';
    }
    const userApi = '/';
    
    if (process.env.REACT_APP_API_DEV_URL.includes('prod')) {
      this.CRMHOST = "https://g9xdjzw8oc.execute-api.us-east-1.amazonaws.com/prod";
    } else if (process.env.REACT_APP_API_DEV_URL.includes('dev')) {
      this.CRMHOST = "https://df6iwwha3d.execute-api.us-east-1.amazonaws.com/dev";
    }
    // this.storage.store('LOGIN', `${this.HOST}${userApi}users/auth/login`);
    this.storage.store('LOGIN', `${this.HOST}${userApi}admin/authentication/login`);
    this.storage.store('LOGOUT', `${this.HOST}${userApi}users/auth/logout`);
    this.storage.store('FORGOT_PASSWORD', `${this.HOST}${userApi}users/auth/forgot/password`);
    this.storage.store('GET_USER_DETAIL', `${this.HOST}${userApi}users/auth/detail/$userId/$userType`);
    this.storage.store('UPDATE_USER_DETAIL', `${this.HOST}${userApi}users/auth/update`);
    this.storage.store('ADD_BUSINESS', `${this.HOST}${userApi}admin/business/create`);
    this.storage.store('GET_BUSINESS_DETAIL', `${this.HOST}${userApi}admin/business/details/$businessId`);
    this.storage.store('UPDATE_BUSINESS', `${this.HOST}${userApi}admin/business/update/$businessId`);
    this.storage.store('SEARCH_BUSINESS', `${this.HOST}${userApi}admin/business/filter`);
    this.storage.store('GET_SERVICE_LIST', `${this.HOST}${userApi}admin/services/list`);
    this.storage.store('UPDATE_SERVICE', `${this.HOST}${userApi}admin/services/update/$serviceId`);
    this.storage.store('ADD_OUTLET', `${this.HOST}${userApi}admin/outlets/create`);
    this.storage.store('GET_BUSINESS_OUTLETS', `${this.HOST}${userApi}admin/outlets/list/$businessId`);
    this.storage.store('GET_OUTLET_DETAIL', `${this.HOST}${userApi}admin/outlets/details/$businessId/$outletId`);
    this.storage.store('UPDATE_OUTLET', `${this.HOST}${userApi}admin/outlets/update/$businessId/$outletId`);
    this.storage.store('GET_OUTLET_SERVICE_LIST', `${this.HOST}${userApi}admin/outlets/services/list/$outletId`);
    this.storage.store('GET_SERVICE_PLAN_LIST', `${this.HOST}${userApi}admin/service-item/list/$outletId/$serviceId/$serviceConfigId/$serviceItemType`);
    this.storage.store('UPDATE_OUTLET_SERVICE', `${this.HOST}${userApi}admin/service-config/update/$outletId/$serviceId`);
    this.storage.store('ADD_OUTLET_SERVICE', `${this.HOST}${userApi}admin/service-config/create`);
    this.storage.store('GET_OUTLET_SERVICE', `${this.HOST}${userApi}admin/service-config/details/$outletId/$serviceConfigId`);
    this.storage.store('GET_ATTACHMENT_UPLOAD_URL', `${this.HOST}${userApi}admin/services/getSignedUrl`);
    this.storage.store('ADD_BUY_NOW_PLAN', `${this.HOST}${userApi}admin/service-item/create`);
    this.storage.store('ADD_MEMBERSHIP_PLAN', `${this.HOST}${userApi}admin/membership/create`);
    this.storage.store('GET_MEMBERSHIP_PLAN_LIST', `${this.HOST}${userApi}admin/membership/list/$outletId`);
    this.storage.store('UPDATE_MEMBERSHIP_PLAN', `${this.HOST}${userApi}admin/membership/update/$outletId/$membershipPlanId`);
    this.storage.store('UPDATE_SERVICE_ITEM_PLAN', `${this.HOST}${userApi}admin/service-item/update/$outletId/$serviceItemId`);
    this.storage.store('ADD_PARTY_EVENT_PLAN', `${this.HOST}${userApi}admin/service-item/party-event/create`);
    this.storage.store('ADD_MANAGER', `${this.HOST}${userApi}admin/manager/register`);
    this.storage.store('UPDATE_MANAGER', `${this.HOST}${userApi}admin/manager/update/$managerId`);
    this.storage.store('GET_MANAGER_LIST', `${this.HOST}${userApi}admin/manager/list/$outletId`);
    // this.storage.store('GET_MANAGER_DETAIL',this.HOST+userApi+'manager/details/$managerId`);
    // this.storage.store('DELETE_MANAGER',this.HOST+userApi+'manager/delete/$outletId/$managerId`);
    this.storage.store('GET_BOOKING_LIST', `${this.HOST}${userApi}admin/booking/outlet/list`);
    this.storage.store('GET_MANAGER_OUTLET_LIST', `${this.HOST}${userApi}admin/manager/outletList/$managerId`);
    this.storage.store('GET_BOOKING_DETAIL', `${this.HOST}${userApi}customers/booking/details/$userId/$bookingId/$itemId`);
    this.storage.store('COGNITO_SIGNUP', `${this.HOST}${userApi}admin/authentication/signup`);
    this.storage.store('ADD_VENUE_DETAIL', `${this.HOST}${userApi}admin/venue/add`);
    this.storage.store('UPDATE_VENUE_DETAIL', `${this.HOST}${userApi}admin/venue/update/$outletId`);
    this.storage.store('GET_VENUE_DETAIL_LIST', `${this.HOST}${userApi}admin/venue/list/$outletId`);
    this.storage.store('CREATE_RESERVATION', `${this.HOST}${userApi}admin/booking/reservation/add`);
    this.storage.store('GET_RESERVATION_DETAIL', `${this.HOST}${userApi}admin/booking/reservation/details/$outletId/$bookingId/$itemId`);
    this.storage.store('GET_GUEST_BOOKING_DETAIL', `${this.HOST}${userApi}admin/booking/guest/details`);
    this.storage.store('GET_VENUE_AVAILABILITY', `${this.HOST}${userApi}admin/booking/availability`);
    this.storage.store('LOCK_VENUE', `${this.HOST}${userApi}admin/booking/lock`);
    this.storage.store('UNLOCK_VENUE', `${this.HOST}${userApi}admin/booking/unlock`);
    this.storage.store('UPDATE_RESERVATION', `${this.HOST}${userApi}admin/booking/reservation/update`);
    this.storage.store('EDIT_BOOKING', `${this.HOST}${userApi}admin/booking/edit`);
    this.storage.store('FULL_EDIT_BOOKING', `${this.HOST}${userApi}admin/booking/edit/v2`);
    this.storage.store('CANCEL_RESERVATION', `${this.HOST}${userApi}admin/booking/reservation/cancel`);
    this.storage.store('UPDATE_BOOKING_STATUS', `${this.HOST}${userApi}admin/booking/status`);
    this.storage.store('SEARCH_BOOKINGS', `${this.HOST}${userApi}customers/common/booking-search`);
    this.storage.store('SEND_PAYMENT_LINK', `${this.HOST}${userApi}admin/booking/payment/link`);
    this.storage.store('SEND_BOOKING_PAGE', `${this.HOST}${userApi}admin/booking/booking-page`);
    this.storage.store('UPDATE_ADMIN_PAYMENT', `${this.HOST}${userApi}admin/booking/payment`);
    this.storage.store('CHECK_PLANS', `${this.HOST}${userApi}admin/venue/plan/check/$outletId`);
    // this.storage.store('ADD_WAITLIST', `${this.HOST}${userApi}admin/booking/reservation/wait`);    
    this.storage.store('ADD_WAITLIST', `${this.HOST}${userApi}customers/common/booking/wait`);
    this.storage.store('FETCH_LOCATION', `${this.HOST}${userApi}customers/location/fetch-location`);
    this.storage.store('GET_TINY_URL', `${this.HOST}${userApi}admin/outlets/cuttly`);
    this.storage.store('BLOCK_SLOTS', `${this.HOST}${userApi}admin/outlets/block`);
    this.storage.store('GET_BLOCKED_SLOTS', `${this.HOST}${userApi}admin/outlets/block-multiple/list/$outletId`);
    this.storage.store('DELETE_BLOCKED_SLOTS', `${this.HOST}${userApi}admin/outlets/block`);
    this.storage.store('GET_WAIT_DETAILS', `${this.HOST}${userApi}admin/booking/wait/details`);
    this.storage.store('SEND_INVITATION', `${this.HOST}${userApi}admin/booking/notify`);
    this.storage.store('CREATE_ADDON_ITEM', `${this.HOST}${userApi}admin/addon-items/create`);
    this.storage.store('UPDATE_ADDON_ITEM', `${this.HOST}${userApi}admin/addon-items/update/$outletId/$addonId`);
    this.storage.store('GET_ADDON_LIST', `${this.HOST}${userApi}customers/common/addon-items/list/$outletId`);
    this.storage.store('GET_DEAL_ADDON_LIST', `${this.HOST}${userApi}customers/common/items-deals/list/$outletId`);
    this.storage.store('ADD_DEAL_ADDON_ITEMS', `${this.HOST}${userApi}admin/items-deals/create`);
    this.storage.store('UPDATE_DEAL_ADDON_ITEMS', `${this.HOST}${userApi}admin/items-deals/update/$outletId/$planId`);
    this.storage.store('GET_TAG_LIST', `${this.HOST}${userApi}customers/common/tags/list/$businessId`);
    this.storage.store('GET_DEAL_ITEM_LIST', `${this.HOST}${userApi}customers/common/items-deals/$outletId`);
    this.storage.store('GET_PLAN_TIME_SLOTS', `${this.HOST}${userApi}customers/common/timeslot`);
    this.storage.store('GET_SERVICE_CATEGORIES', `${this.HOST}${userApi}customers/outlet-items/venue/$outletId`);
    this.storage.store('GET_TRANSACTION_DETAILS', `${this.HOST}${userApi}customers/common/transactions`);
    this.storage.store('CREATE_META_TAG', `${this.HOST}${userApi}admin/tags/create`);
    this.storage.store('UPDATE_META_TAG', `${this.HOST}${userApi}admin/tags/update/$businessId/$tagId`);
    this.storage.store('CREATE_DEAL_TAG', `${this.HOST}${userApi}admin/tag-deal/create`);
    this.storage.store('UPDATE_DEAL_TAG', `${this.HOST}${userApi}admin/tag-deal/update/$outletId/$tagId`);
    this.storage.store('GET_DEAL_TAG_LIST', `${this.HOST}${userApi}admin/tag-deal/fetch/$businessId/$outletId`);
    this.storage.store('DELETE_DEAL_TAG', `${this.HOST}${userApi}admin/tag-deal/delete/$outletId/$tagId`);
    this.storage.store('GET_OUTLET_TAG_LIST', `${this.HOST}${userApi}customers/common/tags/list/$businessId/$outletId`);
    this.storage.store('GET_TAG_PLAN_LIST', `${this.HOST}${userApi}customers/common/tags/service-item/list`);
    this.storage.store('GET_TAG_SERVICE_CAT_LIST', `${this.HOST}${userApi}customers/common/service-category`);
    this.storage.store('UPDATE_ADDON_STATUS', `${this.HOST}${userApi}admin/booking/update/addons`);
    this.storage.store('BLOCK_MULTIPLE_SLOTS', `${this.HOST}${userApi}admin/outlets/block-multiple`);
    this.storage.store('DELETE_MULTIPLE_BLOCKED_SLOTS', `${this.HOST}${userApi}admin/outlets/block-multiple`);
    this.storage.store('DELETE_BLOCKED_SLOTS', `${this.HOST}${userApi}admin/outlets/block`);
    this.storage.store('UPDATE_BLOCKED_SLOTS', `${this.HOST}${userApi}admin/outlets/block-multiple/update/$outletId/$blockId`);
    this.storage.store('GET_SERVICE_FEE_DETAILS', `${this.HOST}${userApi}customers/common/service-fee`);
    this.storage.store('PROCESS_PAYMENT', `${this.HOST}${userApi}customers/common/api/payment`);
    this.storage.store('UPDATE_PAYMENT', `${this.HOST}${userApi}customers/booking/payment`);
    this.storage.store('CREATE_PROMO', `${this.HOST}${userApi}admin/promo-code/create`);
    this.storage.store('GET_PROMO_LIST', `${this.HOST}${userApi}admin/promo-code/list/$businessId`);
    this.storage.store('GET_PROMO_DETAILS', `${this.HOST}${userApi}admin/promo-code/details/$businessId/$promoId`);
    this.storage.store('UPDATE_PROMO', `${this.HOST}${userApi}admin/promo-code/update/$businessId/$promoId`);
    this.storage.store('DELETE_PROMO', `${this.HOST}${userApi}admin/promo-code/delete/$businessId/$promoId`);
    this.storage.store('APPLY_PROMO', `${this.HOST}${userApi}admin/promo-code/apply-discount`);
    this.storage.store('APPLY_PROMO_MAP', `${this.HOST}${userApi}customers/common/apply-promo`);
    this.storage.store('REMOVE_PROMO_MAP', `${this.HOST}${userApi}customers/common/remove-promo`);
    this.storage.store('GET_EMBED_TOKEN', `${this.HOST}${userApi}admin/embeded-report/embed-token/$businessId`);
    this.storage.store('GET_SERVICE_ITEM_LIST', `${this.HOST}${userApi}customers/common/tags/service-item/list`);
    this.storage.store('GET_ASSOCIATED_TAG_LIST', `${this.HOST}${userApi}customers/common/tags/list/$businessId/$outletId`);
    this.storage.store('REFUND', `${this.HOST}${userApi}admin/booking/reservation/refund`);
    this.storage.store('CANCEL_WITHOUT_REFUND', `${this.HOST}${userApi}admin/booking/reservation/view/cancel`);
    this.storage.store('CHECKIN', `${this.HOST}${userApi}customers/common/checkin`);
    this.storage.store('CREATE_GIFTCARD', `${this.HOST}${userApi}admin/gift-card/create`);
    this.storage.store('GIFTCARD_LIST', `${this.HOST}${userApi}admin/gift-card/all/list/$businessId`);
    this.storage.store('CHECK_GIFTCARD', `${this.HOST}${userApi}admin/gift-card/list`);
    this.storage.store('GIFT_CARD_DETAIL', `${this.HOST}${userApi}admin/gift-card/details/$businessId/$giftCardId`);
    this.storage.store('UPDATE_GIFT_CARD', `${this.HOST}${userApi}admin/gift-card/update/$businessId/$giftCardId`);
    this.storage.store('HARDWARE_TRANSACTION', `${this.HOST}${userApi}admin/hardware-transaction/mppg-hw`);
    this.storage.store('HARDWARE_REFUND', `${this.HOST}${userApi}admin/hardware-transaction/refund/mppg-hw`);
    this.storage.store('GET_SERVICE_PLAN_LIST_BY_TAG', `${this.HOST}${userApi}admin/service-item/tag-plan/list`);
    this.storage.store('CREATE_CUSTOM_PLUGIN_URL', `${this.HOST}${userApi}admin/plugin/create`);
    this.storage.store('GET_CUSTOM_PLUGIN_URL_LIST', `${this.HOST}${userApi}admin/plugin/list/$businessId`);
    this.storage.store('GET_CUSTOM_PLUGIN_URL_DETAILS', `${this.HOST}${userApi}admin/plugin/$businessId/$pluginId`);
    this.storage.store('UPDATE_CUSTOM_PLUGIN_URL', `${this.HOST}${userApi}admin/plugin/update/$businessId/$pluginId`);
    this.storage.store('DELETE_CUSTOM_PLUGIN_URL', `${this.HOST}${userApi}admin/plugin/delete/$businessId/$pluginId`);
    this.storage.store('GET_BOOKING_TRANSACTION_LIST', `${this.HOST}${userApi}admin/booking/outlet/transactions/list`);
    this.storage.store('GET_EMBEDED_OUTLET_REPORT', `${this.HOST}${userApi}admin/embeded-report/outlet/booking/report`);
    this.storage.store('SAVE_NOTES', `${this.HOST}${userApi}customers/booking/update/notes`);
    this.storage.store('APPLY_GIFT_CARD', `${this.HOST}${userApi}customers/common/apply-gc`);
    this.storage.store('REMOVE_GIFT_CARD', `${this.HOST}${userApi}customers/common/remove-gc`);
    this.storage.store('GET_PLAN_DETAIL', `${this.HOST}${userApi}admin/service-item/plan/details`);
    this.storage.store('ASSOCIATE_SUBMISSION_BOOKING', `${this.HOST}${userApi}admin/booking/submissionId`);
    this.storage.store('GET_ALL_BUSINESS_MANAGER', `${this.HOST}${userApi}admin/manager/lists/business/$businessId`);
    this.storage.store('GET_MANAGER_DETAILS', `${this.HOST}${userApi}admin/manager/details/$managerId`);
    this.storage.store('ADD_SPLIT_PAYMENT', `${this.HOST}${userApi}customers/split-payment/create`);
    this.storage.store('UPDATE_SPLIT_PAYMENT', `${this.HOST}${userApi}customers/split-payment/update`);
    this.storage.store('SPLIT_PAYMENT_LIST', `${this.HOST}${userApi}customers/split-payment/list`);
    this.storage.store('DELETE_SPLIT', `${this.HOST}${userApi}customers/split-payment/delete`);
    this.storage.store('UPDATE_TRANSACTION', `${this.HOST}${userApi}admin/booking/transactions/update`);
    this.storage.store('CREATE_TOKEN_CRM', `${this.CRMHOST}${userApi}oauth/create/token/$businessId`);
    this.storage.store('CREATE_MAANUAL_ADJUSTMENT', `${this.HOST}${userApi}admin/manual-adjustments/create`);
    this.storage.store('GET_ADJUSTMENT_HISTORY', `${this.HOST}${userApi}admin/manual-adjustments/list`);
    this.storage.store('UPDATE_BOOKING_ANSWERS', `${this.HOST}${userApi}customers/common/question/answer`);
    this.storage.store('UPDATE_BOOKING_CUSTOMER_DETAILS', `${this.HOST}${userApi}admin/booking/update`);
    this.storage.store('CREATE_SERVICE_ACCOUNTING', `${this.HOST}${userApi}admin/service-item/accounting`);
    this.storage.store('GET_SERVICE_ACCOUNTING', `${this.HOST}${userApi}admin/service-item/accounting/detail`);
    this.storage.store('UPDATE_SERVICE_ACCOUNTING', `${this.HOST}${userApi}admin/service-item/accounting/$id`);
    this.storage.store('CREATE_ADDON_ACCOUNTING', `${this.HOST}${userApi}admin/addon-items/accounting`);
    this.storage.store('GET_ADDON_ACCOUNTING', `${this.HOST}${userApi}admin/addon-items/accounting/detail`);
    this.storage.store('UPDATE_ADDON_ACCOUNTING', `${this.HOST}${userApi}admin/addon-items/accounting/$id`);
    this.storage.store('SEND_REGISTRATION_EMAIL', `${this.HOST}${userApi}admin/manager/send-register-notification`);
    this.storage.store('DISABLE_PLAN', `${this.HOST}${userApi}admin/service-item/partial-update`);
    this.storage.store('FETCH_PLAN_LIST_V2', `${this.HOST}${userApi}customers/common/service-item/lists`);
    this.storage.store('DISABLE_ADDON', `${this.HOST}${userApi}admin/addon-items/partial-update`);
    this.storage.store('CREATE/UPDATE_SCHEDULE', `${this.HOST}${userApi}admin/service-item/schedules`);
    this.storage.store('GET_SCHEDULE', `${this.HOST}${userApi}admin/service-item/$planId/schedule/$scheduleId`);
    this.storage.store('DELETE_SCHEDULE', `${this.HOST}${userApi}admin/service-item/schedule/delete`);
    this.storage.store('UNLOCK_FREE_RESOURCE', `${this.HOST}${userApi}admin/outlets/clear/resource`);
    this.storage.store('CREATE_ACCOUNTING_CATEGORY', `${this.HOST}${userApi}admin/service-category/create`);
    this.storage.store('GET_SERVICE_CATEGORY_LIST', `${this.HOST}${userApi}admin/service-category/list/$businessId`);
    this.storage.store('UPDATE_SERVICE_CATEGORY', `${this.HOST}${userApi}admin/service-category/update/$serviceCatId`);
    this.storage.store('SERVICE_CATEGORY_STATUS_UPDATE', `${this.HOST}${userApi}admin/service-category/partial-update`);
    this.storage.store('BOOKING_LIST_V2', `${this.HOST}${userApi}admin/booking/$outletId/lists`);
    this.storage.store('DATACAP_PROCESS_PAYMENT', `${this.HOST}${userApi}customers/booking/datacap/payment`);
    this.storage.store('GET_SAVED_CARD', `${this.HOST}${userApi}customers/booking/saved-card/$bookingId`);
  }

}
