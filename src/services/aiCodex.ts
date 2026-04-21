/**
 * AI Codex Service
 * Provides intelligent analysis and explanation for legal contracts
 * Inspired by Amline_Codex
 */

export interface AiAnalysisResult {
  explanation: string;
  risks: string[];
  suggestions: string[];
}

export const aiCodexService = {
  /**
   * Analyzes a specific part of the contract or the whole document
   */
  analyzeContract: async (content: string, contractType: string): Promise<AiAnalysisResult> => {
    // In production: Integrate with OpenAI, Anthropic, or a local LLM
    // For now: Simulate intelligent analysis based on contract keywords
    
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate AI thinking

    const result: AiAnalysisResult = {
      explanation: '',
      risks: [],
      suggestions: []
    };

    if (contractType === 'RENT') {
      result.explanation = "این قرارداد یک سند قانونی برای اجاره ملک مسکونی است که حقوق موجر و مستأجر را بر اساس قانون روابط موجر و مستأجر سال ۱۳۷۶ تبیین می‌کند.";
      result.risks = [
        "عدم قید دقیق تاریخ تخلیه می‌تواند فرآیند دریافت حکم تخلیه را طولانی کند.",
        "در صورت عدم ثبت چک ودیعه در سامانه صیاد، اثبات پرداخت آن دشوار خواهد بود."
      ];
      result.suggestions = [
        "توصیه می‌شود بند مربوط به جبران خسارت وارده به تجهیزات ملک (پکیج، کولر) با جزئیات بیشتری نوشته شود.",
        "شرط 'حق فسخ در صورت تاخیر بیش از ۱۰ روز در پرداخت اجاره' اضافه گردد."
      ];
    } else if (contractType === 'SALE') {
      result.explanation = "این مبایعه‌نامه انتقال مالکیت قطعی ملک را از فروشنده به خریدار در ازای ثمن معامله مدیریت می‌کند.";
      result.risks = [
        "ریسک عدم انتقال سند در موعد مقرر؛ حتماً جریمه روزانه (وجه التزام) قید شود.",
        "احتمال وجود معارض یا بازداشتی ملک."
      ];
      result.suggestions = [
        "استعلام مفاصاحساب شهرداری و دارایی قبل از تسویه نهایی الزامی است.",
        "بند 'کافه خیارات خصوصاً خیار غبن فاحش' به دقت بازبینی شود."
      ];
    } else {
      result.explanation = "تحلیل هوشمند برای این نوع قرارداد در حال حاضر در دسترس است.";
      result.suggestions = ["توصیه می‌شود تمامی بندهای حقوقی توسط مشاور حقوقی بازبینی شود."];
    }

    return result;
  }
};
