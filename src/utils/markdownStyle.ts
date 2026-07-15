import { COLORS } from "@/theme/colors.theme";
import { FONTS } from "@/theme/fonts.theme";


export const getMarkdownStyles = (isUser: boolean) => {
  const textColor = isUser ? COLORS.white : COLORS.text;

  return {
    body: {
      fontFamily: FONTS.BeVietNamPro,
      fontSize: 16,
      lineHeight: 24,
      color: textColor,
    },

    paragraph: {
      fontFamily: FONTS.BeVietNamPro,
      fontSize: 16,
      lineHeight: 24,
      color: textColor,
      marginTop: 0,
      marginBottom: 8,
    },

    strong: {
      fontFamily: FONTS.BeVietNamPro_Bold,
      color: textColor,
    },

    heading1: {
      fontFamily: FONTS.BeVietNamPro_Bold,
      fontSize: 28,
      color: textColor,
    },

    heading2: {
      fontFamily: FONTS.BeVietNamPro_Bold,
      fontSize: 24,
      color: textColor,
    },

    heading3: {
      fontFamily: FONTS.BeVietNamPro_Bold,
      fontSize: 20,
      color: textColor,
    },

    bullet_list_icon: {
      color: textColor,
    },

    bullet_list_content: {
      fontFamily: FONTS.BeVietNamPro,
      color: textColor,
      fontSize: 16,
    },

    ordered_list_content: {
      fontFamily: FONTS.BeVietNamPro,
      color: textColor,
      fontSize: 16,
    },
  };
};