// utils/responsive.js
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const guidelineBaseWidth = 375;  // iPhone X genişlik referansı
const guidelineBaseHeight = 812; // iPhone X yükseklik referansı

export const s = (size) => Math.round((width / guidelineBaseWidth) * size);      // horizontal scale
export const vs = (size) => Math.round((height / guidelineBaseHeight) * size);    // vertical scale
export const ms = (size, factor = 0.5) => Math.round(size + (s(size) - size) * factor); // moderate scale

export const screen = { width, height };

export default { s, vs, ms, screen };
