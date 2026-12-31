import { Product, SubCategory } from '../types';

const SUBCAT_ALTERNATES: Record<SubCategory, string[]> = {
  mobile: [
    '/src/assets/images/prod_mobile_blue_1798689056375.jpg',
    '/src/assets/images/prod_mobile_black_1798689056215.jpg',
    '/src/assets/images/prod_feature_phone_1798689071772.jpg',
  ],
  action_camera: [
    '/src/assets/images/prod_action_camera_1798689058523.jpg',
    '/src/assets/images/prod_action_cam_kit_1798689055750.jpg',
    '/src/assets/images/prod_tripod_rig_1798613204232.jpg',
  ],
  earphone: [
    '/src/assets/images/prod_wired_earphone_1798689057289.jpg',
    '/src/assets/images/prod_earphone_typec_1798689072973.jpg',
    '/src/assets/images/prod_earbuds_1798612674004.jpg',
  ],
  iphone_back: [
    '/src/assets/images/prod_iphone_back_glass_1798689059000.jpg',
    '/src/assets/images/prod_iphone_back_black_1798689072977.jpg',
    '/src/assets/images/prod_magsafe_case_1798689073610.jpg',
  ],
  phone_case: [
    '/src/assets/images/prod_magsafe_case_1798689073610.jpg',
    '/src/assets/images/prod_silicone_case_1798689087209.jpg',
    '/src/assets/images/prod_iphone_back_glass_1798689059000.jpg',
  ],
  smart_tech: [
    '/src/assets/images/prod_braided_cable_1798689086189.jpg',
    '/src/assets/images/prod_wireless_mic_1798689074134.jpg',
    '/src/assets/images/prod_usbc_hub_1798613205191.jpg',
  ],
  watch: [
    '/src/assets/images/prod_smartwatch_1798612672209.jpg',
    '/src/assets/images/prod_watch_round_1798612983949.jpg',
  ],
  earbuds: [
    '/src/assets/images/prod_earbuds_1798612674004.jpg',
    '/src/assets/images/prod_earbuds_white_1798612984599.jpg',
  ],
  headphones: [
    '/src/assets/images/prod_headphones_1798612673240.jpg',
    '/src/assets/images/prod_headphones_silver_1798612984775.jpg',
  ],
  powerbank: [
    '/src/assets/images/prod_powerbank_1798612674236.jpg',
    '/src/assets/images/prod_powerbank_slim_1798612984426.jpg',
  ],
  speaker: [
    '/src/assets/images/prod_speaker_1798612673309.jpg',
    '/src/assets/images/prod_speaker_mini_1798612985171.jpg',
  ],
  charger: [
    '/src/assets/images/prod_charger_white_1798612985865.jpg',
    '/src/assets/images/prod_braided_cable_1798689086189.jpg',
  ],
  keyboard: [
    '/src/assets/images/prod_keyboard_mouse_1798613202815.jpg',
    '/src/assets/images/prod_desk_lamp_1798613203671.jpg',
  ],
  hub: [
    '/src/assets/images/prod_usbc_hub_1798613205191.jpg',
    '/src/assets/images/prod_braided_cable_1798689086189.jpg',
  ],
  tripod: [
    '/src/assets/images/prod_tripod_rig_1798613204232.jpg',
    '/src/assets/images/prod_action_cam_kit_1798689055750.jpg',
  ],
  lamp: [
    '/src/assets/images/prod_desk_lamp_1798613203671.jpg',
    '/src/assets/images/prod_keyboard_mouse_1798613202815.jpg',
  ],
  car: [
    '/src/assets/images/prod_car_mount_1798613204172.jpg',
    '/src/assets/images/prod_charger_white_1798612985865.jpg',
  ],
  cooling: [
    '/src/assets/images/prod_phone_cooler_1798613205585.jpg',
    '/src/assets/images/prod_powerbank_slim_1798612984426.jpg',
  ],
};

export function getProductGallery(product: Product): string[] {
  const result: string[] = [];
  if (product.img) result.push(product.img);
  if (Array.isArray(product.gallery)) {
    for (const url of product.gallery) {
      if (url && !result.includes(url)) result.push(url);
    }
  }
  const alternates = SUBCAT_ALTERNATES[product.subCat] || [];
  for (const url of alternates) {
    if (!result.includes(url)) result.push(url);
  }
  return result.slice(0, 4);
}
