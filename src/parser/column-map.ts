/**
 * Meta Ads CSV column name mapping — English + Chinese interfaces.
 *
 * Each target field maps to multiple possible source column names.
 * The normalizer tries each alias in order (case-insensitive).
 *
 * IMPORTANT: CSV export column names vary by:
 *   1. UI language (English vs Chinese)
 *   2. Export format (CSV vs XLSX formatted vs XLSX raw data)
 *   3. Custom column selection in Ads Manager
 *
 * We support the most common Meta Ads default export columns.
 * Unknown columns are silently skipped.
 */

export interface ColumnMapping {
  /** Target field name */
  field: string;
  /** Possible source column names (case-insensitive match) */
  aliases: string[];
}

/**
 * Complete column mapping for Meta Ads CSV exports.
 * Order matters: first match wins.
 */
export const META_ADS_COLUMN_MAP: ColumnMapping[] = [
  // ─── Campaign / Ad Set / Ad ───
  {
    field: "campaignName",
    aliases: [
      "campaign name",
      "campaign",
      "campaign_name",
      "广告系列名称",
      "广告系列",
      "广告活动名称",
      "活动名称",
    ],
  },
  {
    field: "adSetName",
    aliases: [
      "ad set name",
      "ad set",
      "adset name",
      "adset_name",
      "ad set name (ad set)",
      "广告组名称",
      "广告组",
      "组名称",
    ],
  },
  {
    field: "adName",
    aliases: [
      "ad name",
      "ad",
      "ad_name",
      "ad name (ad)",
      "广告名称",
      "广告",
    ],
  },

  // ─── Spend ───
  {
    field: "spend",
    aliases: [
      "amount spent",
      "amount spent (usd)",
      "amount_spent",
      "spend",
      "cost",
      "total spent",
      "花费金额",
      "花费金额 (usd)",
      "花费",
      "总花费",
      "消耗",
      "金额",
    ],
  },

  // ─── Impressions / Reach / Frequency ───
  {
    field: "impressions",
    aliases: [
      "impressions",
      "impression",
      "展示次数",
      "展示",
      "曝光次数",
      "曝光",
    ],
  },
  {
    field: "reach",
    aliases: [
      "reach",
      "触达人数",
      "覆盖人数",
      "触达",
      "覆盖",
      "reach (unique)",
    ],
  },
  {
    field: "frequency",
    aliases: [
      "frequency",
      "freq",
      "频率",
      "平均频率",
    ],
  },

  // ─── Clicks ───
  {
    field: "clicks",
    aliases: [
      "clicks (all)",
      "clicks",
      "click",
      "total clicks",
      "点击量（全部）",
      "点击量",
      "点击次数",
      "全部点击",
      "clicks_all",
      "link clicks",
      "链接点击量",
      "链接点击",
    ],
  },
  {
    field: "ctr",
    aliases: [
      "ctr (all)",
      "ctr",
      "click through rate",
      "click-through rate",
      "点击率",
      "点击率 (全部)",
      "ctr_all",
      "unique ctr",
    ],
  },
  {
    field: "cpm",
    aliases: [
      "cpm (cost per 1,000 impressions)",
      "cpm",
      "cost per 1000 impressions",
      "cost per mille",
      "千次展示费用",
      "千次展示成本",
      "cpm (cost per 1000 impressions)",
      "每千次展示费用",
    ],
  },
  {
    field: "cpc",
    aliases: [
      "cpc (cost per link click)",
      "cpc",
      "cost per click",
      "cost per link click",
      "单次链接点击费用",
      "单次点击费用",
      "每次点击费用",
      "平均点击费用",
      "cpc_link",
    ],
  },

  // ─── Conversions ───
  {
    field: "conversions",
    aliases: [
      "conversions",
      "results",
      "purchases",
      "purchase",
      "website purchases",
      "conversion",
      "转化量",
      "转化",
      "购物",
      "购买",
      "结果",
      "订单数",
      "purchase_conversions",
    ],
  },
  {
    field: "cpa",
    aliases: [
      "cost per result",
      "cost per purchase",
      "cost per conversion",
      "cpa",
      "cost per action",
      "cost_per_result",
      "cost per acquisition",
      "单次转化费用",
      "单次购物费用",
      "每次结果费用",
      "平均转化成本",
      "每次转化费用",
    ],
  },
  {
    field: "roas",
    aliases: [
      "purchase roas (return on ad spend)",
      "purchase roas",
      "roas",
      "return on ad spend",
      "website purchase roas",
      "广告花费回报",
      "roas (广告花费回报)",
      "购物 roas",
      "转化 roas",
    ],
  },

  // ─── Date ───
  {
    field: "date",
    aliases: [
      "date",
      "date_start",
      "day",
      "reporting starts",
      "reporting_start",
      "日期",
      "报告开始日期",
      "时间",
    ],
  },
];

/**
 * Build a lookup Map from lowercase alias → target field name.
 */
export function buildColumnLookup(
  mappings: ColumnMapping[],
): Map<string, string> {
  const lookup = new Map<string, string>();
  for (const mapping of mappings) {
    for (const alias of mapping.aliases) {
      lookup.set(alias.toLowerCase().trim(), mapping.field);
    }
  }
  return lookup;
}

/** Pre-built lookup for fast access */
export const COLUMN_LOOKUP = buildColumnLookup(META_ADS_COLUMN_MAP);

/** All target field names */
export const TARGET_FIELDS = META_ADS_COLUMN_MAP.map((m) => m.field);
