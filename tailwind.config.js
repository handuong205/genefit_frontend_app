const { COLORS } = require('./src/theme/colors.theme');
const { FONTS } = require('./src/theme/fonts.theme');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: COLORS.primary,
        secondary: COLORS.secondary,
        tertiary: COLORS.tertiary,
        neutral: COLORS.neutral,
        background: COLORS.background,
        surface: COLORS.surface,
        text: COLORS.text,
        textSecondary: COLORS.textSecondary,
        white: COLORS.white,
        black: COLORS.black,
      },
      fontFamily: {
        plusJakartaSans: FONTS.PlusJakartaSans,
        plusJakartaBold: FONTS.PlusJakartaSans,
        beVietnamPro: FONTS.BeVietNamPro,
        beVietnamProMedium: FONTS.BeVietNamPro_Medium,
        beVietnamProBold: FONTS.BeVietNamPro_Bold,
      },
    },
  },
  plugins: [],
};
