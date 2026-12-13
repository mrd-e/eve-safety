import type { Locale, TargetCatalogGroupId, TargetVariantId } from "../engine/types";

export interface UiMessages {
  brandSub: string;
  nav: {
    calculator: string;
    ganking: string;
    scamming: string;
    espionage: string;
    aiko: string;
  };
  dualNamesToggle: string;
  dualNamesTitle: string;
  storageNotice: string;
  ccpDisclaimer: string;
  /** Footer invitation to the community channel that helps improve the site. */
  communityInvite: string;
  exportConfig: string;
  importConfig: string;
  resetConfig: string;
  resetConfirm: string;
  importSuccess: string;
  importInvalid: string;
  calc: {
    title: string;
    subtitle: string;
    tabMatrix: string;
    tabTargetFit: string;
    tabMixedFleet: string;
    tabGankFits: string;
    targetSelect: string;
    targetGroups: Record<TargetCatalogGroupId, string>;
    variants: Record<TargetVariantId, string>;
    sidebar: {
      heading: string;
      searchLabel: string;
      searchPlaceholder: string;
      clearSearch: string;
      noMatches: string;
      savedGroup: string;
      changeTarget: string;
      closeDrawer: string;
      variantGroupLabel: string;
    };
    repair: {
      heading: string;
      rateLabel: string;
      addedEhpLabel: string;
      baseEhpLabel: string;
      activeSecSuffix: string;
      shieldRep: string;
      armorRep: string;
      hpPerSec: string;
      cycleFormat: string;
      tankHolds: string;
      tankHoldsHint: string;
      sampleWindowLabel: string;
      sampleKillsSuffix: string;
      pastedRepairBadge: string;
    };
    targetGroupFreighters: string;
    targetGroupOther: string;
    freighterHullLabel: string;
    freighterTierLabel: string;
    tierMax: string;
    tierMid: string;
    tierLow: string;
    optGroupJf: string;
    optGroupFreighter: string;
    optGroupBowhead: string;
    optGroupPresets: string;
    unsavedTag: string;
    editedSuffix: string;
    manualEditAssumption: string;
    copyLink: string;
    copyLinkHint: string;
    linkCopied: string;
    linkCopyFailed: string;
    colHeaderHint: string;
    attackerSelect: string;
    ammoSelect: string;
    securitySelect: string;
    concordState: string;
    pulled: string;
    unpulled: string;
    onGrid: string;
    timingPreset: string;
    damageModel: string;
    modelDiscrete: string;
    modelContinuous: string;
    safetyMargin: string;
    attrition: string;
    advancedMargins: string;
    matrixViewPilots: string;
    matrixViewCost: string;
    matrixViewBreakeven: string;
    cellDetailHint: string;
    selectedCellHeading: string;
    overkillLabel: string;
    pulledShort: string;
    unpulledShort: string;
    windowSelect: string;
    stargateLabel: string;
    stargateOff: string;
    stargateOn: string;
    stargateHint: string;
    gateGunLossLabel: string;
    gateGunKilledSuffix: string;
    customizeFitsBtn: string;
    fitsEmptyWarning: string;
    fits: {
      heading: string;
      subheading: string;
      colVisible: string;
      colDph: string;
      colRof: string;
      colDps: string;
      colCostM: string;
      colActions: string;
      showAll: string;
      resetAll: string;
      resetOne: string;
      editedBadge: string;
      hiddenCount: string;
      defaultPrefix: string;
      showInMatrix: string;
      hideFromMatrix: string;
    };
    audit: {
      heading: string;
      subheading: string;
      assumptionsLabel: string;
      colLayer: string;
      colRawHp: string;
      colOmniEhp: string;
      colVoidEhp: string;
      colEmEhp: string;
      colExpEhp: string;
      totalRow: string;
      editTargetBtn: string;
    };
    skillBaselineBanner: string;
    matrixHeading: string;
    matrixSubheading: string;
    allShipsHeading: string;
    allShipsSubheading: string;
    colSecurity: string;
    colPulled: string;
    colUnpulled: string;
    colShip: string;
    colDamageSplit: string;
    colTargetEhp: string;
    colDmgPerShip: string;
    colPilots: string;
    colFleetCost: string;
    colIskPerMehp: string;
    colBreakeven: string;
    shotsSuffix: string;
    pilotsSuffix: string;
    flightSuffix: string;
    perShipSuffix: string;
    layerShort: {
      shield: string;
      armor: string;
      hull: string;
    };
    damageShort: {
      em: string;
      thermal: string;
      kinetic: string;
      explosive: string;
    };
    impossibleFlight: string;
    targetInspector: {
      modePaste: string;
      modeManual: string;
      hullSelect: string;
      subsystemSelect: string;
      targetSkillLabel: string;
      skillLvl5: string;
      skillLvl4: string;
      activeHardeners: string;
      hardenerOn: string;
      hardenerHeated: string;
      hardenerOff: string;
      assumedRigs: string;
      rigNone: string;
      implants: string;
      implantAuto: string;
      implantNone: string;
      rigCdfe: string;
      rigTrimark: string;
      rigBulkhead: string;
      pasteLabel: string;
      pastePlaceholder: string;
      loadSampleEn: string;
      loadSampleZh: string;
      clearPaste: string;
      applyToCalc: string;
      saveCustomTarget: string;
      customNamePlaceholder: string;
      appliedModules: string;
      ignoredModules: string;
      unrecognizedLines: string;
      weaknessHeading: string;
      shield: string;
      armor: string;
      hull: string;
      rawHp: string;
      savedTargets: string;
      deleteTarget: string;
      activeTargetBadge: string;
      voidLabel: string;
      savedFlash: string;
      manualHint: string;
      confirmDelete: string;
    };
    mixed: {
      fixedGroupsHeading: string;
      addGroup: string;
      fillerShip: string;
      fillerNeeded: string;
      ttkVsWindow: string;
      canKill: string;
      cannotKill: string;
      layerBreakdown: string;
      combinedProfile: string;
      fleetCost: string;
      breakevenLoot: string;
      remove: string;
      totalPilots: string;
      timeMargin: string;
    };
  };
  guides: {
    eulaBannerTitle: string;
    eulaBannerBody: string;
    allTopics: string;
    readingList: string;
    updatedLabel: string;
    difficulty: {
      beginner: string;
      intermediate: string;
      advanced: string;
    };
    openInCalculator: string;
    fallbackEnOnly: string;
    fallbackZhOnly: string;
    sectionDesc: {
      ganking: string;
      scamming: string;
      espionage: string;
    };
  };
}

export const MESSAGES: Record<Locale, UiMessages> = {
  en: {
    brandSub: "High-Sec Mechanics & New Eden Sandbox Guide",
    nav: {
      calculator: "Gank Calculator",
      ganking: "Suicide Ganking Guides",
      scamming: "Scamming Guides",
      espionage: "Corp Heist Guides",
      aiko: "Aiko & Safety.",
    },
    dualNamesToggle: "EN + 中文",
    dualNamesTitle: "Show both English and Simplified Chinese official SDE names",
    storageNotice: "Your preferences and custom fits stay saved in this browser.",
    communityInvite: "Help improve this site: join the Safety. Discord.",
    ccpDisclaimer:
      "EVE Online, the EVE logo, and all associated ship icons, game data, and trademarks are the intellectual property of CCP hf. All rights reserved worldwide. This is an independent fan site with no official affiliation or endorsement by CCP Games.",
    exportConfig: "Export JSON",
    importConfig: "Import JSON",
    resetConfig: "Reset",
    resetConfirm: "Click again to reset all",
    importSuccess: "Configuration imported",
    importInvalid: "Invalid configuration JSON file",
    calc: {
      title: "Suicide Gank Calculator",
      subtitle: "Layer-by-layer resistance EHP, discrete volley cycles, CONCORD windows, and Ship Scanner fit estimation.",
      tabMatrix: "Quick Security Matrix",
      tabTargetFit: "Target Fit Paste-In & EHP",
      tabMixedFleet: "Mixed-Fleet Composer",
      tabGankFits: "Gank Fits (DPH / ROF)",
      targetSelect: "Target Profile",
      targetGroups: {
        freighters: "Freighters",
        barges: "Barges",
        industrial: "Industrial",
        battleships: "Battleships",
        cruisers: "Cruisers",
      },
      variants: {
        max: "Max",
        mid: "Mid",
        low: "Low",
        typical: "Typical",
        tanked: "Tanked",
      },
      sidebar: {
        heading: "Targets",
        searchLabel: "Search targets",
        searchPlaceholder: "Search EN / 中文…",
        clearSearch: "Clear search",
        noMatches: "No targets match your search.",
        savedGroup: "Saved Targets",
        changeTarget: "Change target",
        closeDrawer: "Close target picker",
        variantGroupLabel: "Fit variant",
      },
      repair: {
        heading: "Local Repair",
        rateLabel: "Repair Rate",
        addedEhpLabel: "Repair EHP",
        baseEhpLabel: "Buffer EHP",
        activeSecSuffix: "active",
        shieldRep: "Shield Booster",
        armorRep: "Armor Repairer",
        hpPerSec: "HP/s",
        cycleFormat: "cycle",
        tankHolds: "TANK HOLDS",
        tankHoldsHint: "Target's local repair outpaces this fleet's DPS on the repaired layer.",
        sampleWindowLabel: "zKillboard sample:",
        sampleKillsSuffix: "kills",
        pastedRepairBadge: "Detected Local Repair",
      },
      targetGroupFreighters: "Freighters / JF / Bowhead",
      targetGroupOther: "Other Ships & Custom",
      freighterHullLabel: "Freighter / JF Hull",
      freighterTierLabel: "Tank Fit Tier",
      tierMax: "Max (Tanked)",
      tierMid: "Mid (No Fit)",
      tierLow: "Low (3× Cargo)",
      optGroupJf: "Jump Freighters",
      optGroupFreighter: "Standard Freighters",
      optGroupBowhead: "Ship Hauler",
      optGroupPresets: "Preset Targets",
      unsavedTag: "unsaved",
      editedSuffix: " (edited)",
      manualEditAssumption: "Manually edited target defense profile.",
      copyLink: "Copy Link",
      copyLinkHint: "Copy a shareable link to this target, security level, and CONCORD setup",
      linkCopied: "Link Copied",
      linkCopyFailed: "Copy this link:",
      colHeaderHint: "Focus this security level",
      attackerSelect: "Primary Attacker Ship",
      ammoSelect: "Loaded Ammo",
      securitySelect: "System Security",
      concordState: "CONCORD State",
      pulled: "Pulled",
      unpulled: "Unpulled",
      onGrid: "On-Grid",
      timingPreset: "CONCORD Timing Model",
      damageModel: "Damage Model",
      modelDiscrete: "Volley",
      modelContinuous: "DPS",
      safetyMargin: "Safety Buffer (s)",
      attrition: "ECM / Attrition Loss (%)",
      advancedMargins: "Margins",
      matrixViewPilots: "Pilots",
      matrixViewCost: "Fleet ISK",
      matrixViewBreakeven: "50% Breakeven",
      cellDetailHint: "Click any cell to inspect exact shots, EHP layers, and ISK breakdown.",
      selectedCellHeading: "Selected Cell Breakdown",
      overkillLabel: "Overkill",
      pulledShort: "P",
      unpulledShort: "NP",
      windowSelect: "CONCORD Window",
      stargateLabel: "Location",
      stargateOff: "Off-Gate",
      stargateOn: "On Gate",
      stargateHint:
        "Gate sentry guns kill fragile hulls sequentially (~3.5s Polarized Bomber, ~5s T2 Bomber, ~7s Destroyer, ~12s Polarized Talos, ~26s T2 Talos), reducing fleet DPS.",
      gateGunLossLabel: "Gate Gun Attrition",
      gateGunKilledSuffix: "ships killed",
      customizeFitsBtn: "Customize Fits",
      fitsEmptyWarning: "All gank ships are currently hidden. Enable at least one fit to view the matrix.",
      fits: {
        heading: "Gank Ship Fits — DPH, Rate of Fire & Visibility",
        subheading:
          "Override DPH (volley damage), Rate of Fire (cycle time in seconds), or ISK cost to match your exact Pyfa fits, and hide ships you never fly. DPS updates automatically (DPH / ROF).",
        colVisible: "Show",
        colDph: "DPH (Volley)",
        colRof: "ROF (sec)",
        colDps: "DPS",
        colCostM: "Cost (M ISK)",
        colActions: "Reset",
        showAll: "Show All",
        resetAll: "Reset All Defaults",
        resetOne: "Reset",
        editedBadge: "Edited",
        hiddenCount: "visible",
        defaultPrefix: "default",
        showInMatrix: "Show in matrix",
        hideFromMatrix: "Hide from matrix",
      },
      audit: {
        heading: "Active Target Stats Audit — HP, Resistances & EHP",
        subheading: "Review raw HP, all 12 resistances, and exact calculated EHP by damage profile for the active target.",
        assumptionsLabel: "Preset assumptions:",
        colLayer: "Layer",
        colRawHp: "Raw HP",
        colOmniEhp: "Omni EHP",
        colVoidEhp: "vs Void (Ki/Th)",
        colEmEhp: "vs EM",
        colExpEhp: "vs Exp",
        totalRow: "Total",
        editTargetBtn: "Edit Target Stats",
      },
      skillBaselineBanner:
        "Default attacker skills: All V except Weapon Spec III, Surgical Strike III, Rigging IV (0% implants, overheated).",
      matrixHeading: "Security Status × CONCORD State Matrix",
      matrixSubheading: "Required pilots (ceiling & exact) for the selected attacker ship across 0.5–1.0 high-sec.",
      allShipsHeading: "All Gank Ships Comparison",
      allShipsSubheading: "Side-by-side comparison at the selected system security and CONCORD state, accounting for each weapon's damage composition.",
      colSecurity: "Sec",
      colPulled: "Pulled",
      colUnpulled: "Unpulled",
      colShip: "Gank Ship",
      colDamageSplit: "Damage Split",
      colTargetEhp: "Target EHP",
      colDmgPerShip: "Dmg / Ship",
      colPilots: "Pilots Needed",
      colFleetCost: "Fleet ISK",
      colIskPerMehp: "ISK / 1M EHP",
      colBreakeven: "50% Drop Breakeven",
      shotsSuffix: "shots",
      pilotsSuffix: "pilots",
      flightSuffix: "flight",
      perShipSuffix: "/ ship",
      layerShort: {
        shield: "S",
        armor: "A",
        hull: "H",
      },
      damageShort: {
        em: "EM",
        thermal: "TH",
        kinetic: "KI",
        explosive: "EX",
      },
      impossibleFlight: "Flight > Window",
      targetInspector: {
        modePaste: "Ship Scanner / EFT Paste-In",
        modeManual: "Manual HP & Resists Editor",
        hullSelect: "Target Ship Hull",
        subsystemSelect: "T3 Defensive Subsystem",
        targetSkillLabel: "Target Pilot Tank Skills",
        skillLvl5: "All V (+25% HP)",
        skillLvl4: "Level IV (+20% HP)",
        activeHardeners: "Active Hardeners",
        hardenerOn: "Active (ON)",
        hardenerHeated: "Overheated",
        hardenerOff: "Inactive (OFF / AFK)",
        assumedRigs: "Assumed Rigs (if none scanned)",
        rigNone: "None (0 Rigs)",
        implants: "Target Implants",
        implantAuto: "Auto (catalog rule)",
        implantNone: "None",
        rigCdfe: "3× CDFE II (+15% Shield)",
        rigTrimark: "3× Trimark II (+15% Armor)",
        rigBulkhead: "3× Bulkhead II (+15% Hull)",
        pasteLabel: "Paste Ship Scanner or EFT Modules (English or 简体中文)",
        pastePlaceholder:
          "Multispectrum Shield Hardener II\nMultispectrum Shield Hardener II\nLarge Shield Extender II\nDamage Control II\n...",
        loadSampleEn: "Load EN Sample",
        loadSampleZh: "Load 中文 Sample",
        clearPaste: "Clear",
        applyToCalc: "Use as Active Target",
        saveCustomTarget: "Save to Local Targets",
        customNamePlaceholder: "Custom target label (e.g. Jita Bling Orca)",
        appliedModules: "Applied Tank Modules",
        ignoredModules: "Ignored Non-Tank Modules",
        unrecognizedLines: "Unrecognized Lines",
        weaknessHeading: "Effective EHP by Attacker Damage Profile",
        shield: "Shield",
        armor: "Armor",
        hull: "Hull",
        rawHp: "Raw HP",
        savedTargets: "Saved Local Targets",
        deleteTarget: "Delete",
        activeTargetBadge: "Active Target",
        voidLabel: "Void",
        savedFlash: "Saved",
        manualHint:
          "Edits apply live to the active target and every tab. Save to Local Targets to keep them after reload.",
        confirmDelete: "Delete?",
      },
      mixed: {
        fixedGroupsHeading: "Fixed Fleet Groups",
        addGroup: "Add Ship Group",
        fillerShip: "Solve Remaining Pilots With",
        fillerNeeded: "Additional Filler Pilots Needed",
        ttkVsWindow: "Time-to-Kill vs. CONCORD Window",
        canKill: "KILL CONFIRMED",
        cannotKill: "INSUFFICIENT DPS",
        layerBreakdown: "Layer-by-Layer Break Time",
        combinedProfile: "Combined Fleet Damage Profile",
        fleetCost: "Total Fleet Cost",
        breakevenLoot: "50% Drop Breakeven",
        remove: "Remove",
        totalPilots: "Total pilots",
        timeMargin: "Spare time",
      },
    },
    guides: {
      eulaBannerTitle: "Official EVE Online Sandbox Playstyles & EULA Boundaries",
      eulaBannerBody:
        "Suicide ganking, in-game scams, and corporation heists are officially supported EVE Online playstyles—in-game strategy and roleplay, never a reflection of real-world character. Always stay strictly within CCP's EULA: no out-of-game harassment, RMT, CCP impersonation, account sharing, rookie starter-system griefing, or CONCORD-delay exploits.",
      allTopics: "Guides",
      readingList: "Articles in Section",
      updatedLabel: "Updated",
      difficulty: {
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced",
      },
      openInCalculator: "Open Scenario in Gank Calculator",
      fallbackEnOnly: "Available in English only.",
      fallbackZhOnly: "Currently available in Simplified Chinese only — English translation pending.",
      sectionDesc: {
        ganking: "Official sandbox philosophy, CONCORD timers, pulling, scanning, bumping, fleet execution, looting, and security status recovery.",
        scamming: "Sanctioned economic mind games, contract traps, trade-window setups, market valuation illusions, and conversational rhetoric.",
        espionage: "Corp heist culture, role trees, hangar/wallet permissions, share takeovers, infiltration playbooks, and operational security.",
      },
    },
  },
  zh: {
    brandSub: "高安机制与新伊甸沙盒玩法指南",
    nav: {
      calculator: "强暴计算器",
      ganking: "强暴教程",
      scamming: "诈骗教程",
      espionage: "洗机库教程",
      aiko: "Aiko 与 Safety.",
    },
    dualNamesToggle: "中英对照",
    dualNamesTitle: "同时显示中英文官方 SDE 名称",
    storageNotice: "偏好设置与自定义目标仅保存在本地浏览器，可随时导出备份。",
    communityInvite: "欢迎加入 QQ 群 1139587684，一起帮助改进本站。",
    ccpDisclaimer:
      "EVE Online、EVE 徽标及相关舰船图标、游戏数据与商标均归 CCP hf. 所有并保留全球权利。本站为玩家独立维护的非官方社区站点，与 CCP Games 无官方隶属或背书关系。",
    exportConfig: "导出配置",
    importConfig: "导入配置",
    resetConfig: "重置",
    resetConfirm: "再次点击确认全部重置",
    importSuccess: "配置已导入",
    importInvalid: "配置文件 JSON 格式无效",
    calc: {
      title: "强暴计算器",
      subtitle: "三层有效血量与抗性分布、离散齐射周期、统合部响应时间，以及船体扫描配装一键估算。",
      tabMatrix: "安等速查矩阵",
      tabTargetFit: "目标配装扫描与 EHP",
      tabMixedFleet: "混合舰队编成",
      tabGankFits: "强暴船配置（DPH / 射速）",
      targetSelect: "选择目标船型",
      targetGroups: {
        freighters: "货舰",
        barges: "采矿船",
        industrial: "工业舰",
        battleships: "战列舰",
        cruisers: "巡洋舰",
      },
      variants: {
        max: "满抗",
        mid: "裸船",
        low: "扩容",
        typical: "常规",
        tanked: "高抗",
      },
      sidebar: {
        heading: "目标列表",
        searchLabel: "搜索目标船型",
        searchPlaceholder: "搜索中英文船名…",
        clearSearch: "清空搜索",
        noMatches: "没有匹配的目标船型。",
        savedGroup: "已保存目标",
        changeTarget: "切换目标",
        closeDrawer: "关闭目标列表",
        variantGroupLabel: "配装档位",
      },
      repair: {
        heading: "本地自修",
        rateLabel: "自修速率",
        addedEhpLabel: "自修等效血量",
        baseEhpLabel: "基础 EHP",
        activeSecSuffix: "生效",
        shieldRep: "护盾回充",
        armorRep: "装甲维修",
        hpPerSec: "HP/s",
        cycleFormat: "周期",
        tankHolds: "自修抗住",
        tankHoldsHint: "目标本地自修速率已超过当前舰队在该防御层上的有效输出。",
        sampleWindowLabel: "zKillboard 样本窗口：",
        sampleKillsSuffix: "条击杀",
        pastedRepairBadge: "识别到本地自修",
      },
      targetGroupFreighters: "货舰 / 战略货舰 / 弓头鲸",
      targetGroupOther: "其他舰船 / 自定义",
      freighterHullLabel: "选择货舰 / 战略货舰",
      freighterTierLabel: "抗性配装档位",
      tierMax: "Max（满抗）",
      tierMid: "Mid（裸船）",
      tierLow: "Low（三扩容）",
      optGroupJf: "战略货舰（JF）",
      optGroupFreighter: "常规货舰",
      optGroupBowhead: "舰船运输舰",
      optGroupPresets: "预设目标",
      unsavedTag: "未保存",
      editedSuffix: "（已修改）",
      manualEditAssumption: "手动编辑的目标防御属性。",
      copyLink: "复制链接",
      copyLinkHint: "复制当前目标、安等与统合部设置的分享链接",
      linkCopied: "链接已复制",
      linkCopyFailed: "请手动复制链接：",
      colHeaderHint: "切换到该安等",
      attackerSelect: "主攻强暴船型",
      ammoSelect: "装填弹药",
      securitySelect: "星系安全等级",
      concordState: "统合部状态",
      pulled: "已拉统合部",
      unpulled: "未拉统合部",
      onGrid: "同网格已刷新",
      timingPreset: "统合部时间模型",
      damageModel: "伤害模型",
      modelDiscrete: "齐射",
      modelContinuous: "DPS",
      safetyMargin: "安全冗余（秒）",
      attrition: "干扰 / 战损折减（%）",
      advancedMargins: "冗余与损耗",
      matrixViewPilots: "所需人数",
      matrixViewCost: "舰队成本",
      matrixViewBreakeven: "50% 回本线",
      cellDetailHint: "点击矩阵任意单元格，查看该船型与安等下的详细弹药轮数、三层有效血量与成本明细。",
      selectedCellHeading: "当前选中单元格明细",
      overkillLabel: "溢出伤害",
      pulledShort: "拉",
      unpulledShort: "未拉",
      windowSelect: "统合部响应窗口",
      stargateLabel: "动手位置",
      stargateOff: "非星门",
      stargateOn: "星门",
      stargateHint:
        "星门炮会按顺序击毁较脆的强暴船（极化隐轰约 3.5 秒、T2 隐轰约 5 秒、驱逐约 7 秒、极化塔洛斯约 12 秒、T2 塔洛斯约 26 秒），造成有效输出减员。",
      gateGunLossLabel: "星门炮减员",
      gateGunKilledSuffix: "船阵亡",
      customizeFitsBtn: "自定义船型与数值",
      fitsEmptyWarning: "当前已隐藏所有强暴船型，请至少显示一种船型以查看计算矩阵。",
      fits: {
        heading: "强暴船配置管理 — 单轮伤害（DPH）、射速与显示筛选",
        subheading:
          "可自定义任意强暴船的单轮伤害（DPH）、射速周期（秒）与造价以匹配你的 Pyfa 配装，也可隐藏不常用的船型；面板 DPS 会按 DPH / 射速自动更新。",
        colVisible: "显示",
        colDph: "单轮伤害（DPH）",
        colRof: "射速周期（秒）",
        colDps: "面板 DPS",
        colCostM: "造价（M ISK）",
        colActions: "还原",
        showAll: "全部显示",
        resetAll: "全部恢复默认",
        resetOne: "还原",
        editedBadge: "已改",
        hiddenCount: "已显示",
        defaultPrefix: "默认",
        showInMatrix: "在矩阵中显示",
        hideFromMatrix: "在矩阵中隐藏",
      },
      audit: {
        heading: "当前目标属性核对 — 护盾 / 装甲 / 结构 血量、抗性与有效血量（EHP）",
        subheading: "透明展示当前目标的三层裸血量、全部 12 项抗性及不同伤害属性下的精确 EHP，便于与 Pyfa 或游戏内装配窗口核对。",
        assumptionsLabel: "预设数据假设（英文原文）：",
        colLayer: "防御层",
        colRawHp: "裸血量（HP）",
        colOmniEhp: "均衡 EHP",
        colVoidEhp: "涅槃 EHP（动/热）",
        colEmEhp: "纯电 EHP",
        colExpEhp: "纯爆 EHP",
        totalRow: "合计",
        editTargetBtn: "编辑目标属性",
      },
      skillBaselineBanner:
        "强暴号默认技能：除武器专精 3 级、外科手术打击理论 3 级、改装件 4 级外全 5（0% 脑插、超载）。",
      matrixHeading: "安等 × 统合部状态速查矩阵",
      matrixSubheading: "所选强暴船型在 0.5–1.0 高安各响应窗口下所需角色数（向上取整与精确小数）。",
      allShipsHeading: "全强暴船型横向对比",
      allShipsSubheading: "在当前选定安等与统合部状态下，按各自伤害属性计算目标实际有效血量、所需人数与成本对比。",
      colSecurity: "安等",
      colPulled: "已拉统合部",
      colUnpulled: "未拉统合部",
      colShip: "强暴船型",
      colDamageSplit: "伤害占比",
      colTargetEhp: "对应有效血量",
      colDmgPerShip: "单船总伤害",
      colPilots: "所需角色数",
      colFleetCost: "舰队成本",
      colIskPerMehp: "每百万 EHP 成本",
      colBreakeven: "50% 掉落回本线",
      shotsSuffix: "轮",
      pilotsSuffix: "人",
      flightSuffix: "飞行",
      perShipSuffix: "/ 船",
      layerShort: {
        shield: "盾",
        armor: "甲",
        hull: "构",
      },
      damageShort: {
        em: "电",
        thermal: "热",
        kinetic: "动",
        explosive: "爆",
      },
      impossibleFlight: "飞行超窗",
      targetInspector: {
        modePaste: "船体扫描 / EFT 配装粘贴",
        modeManual: "手动编辑血量与抗性",
        hullSelect: "选择目标船体",
        subsystemSelect: "T3 防御子系统",
        targetSkillLabel: "目标防御技能等级",
        skillLvl5: "全 5 级（+25% HP）",
        skillLvl4: "4 级（+20% HP）",
        activeHardeners: "主动抗性装备状态",
        hardenerOn: "开启（ON）",
        hardenerHeated: "超载（Overheated）",
        hardenerOff: "未开启 / 挂机（OFF）",
        assumedRigs: "预估改装件（扫描不可见）",
        rigNone: "无（0 改装件）",
        implants: "目标植入体",
        implantAuto: "自动（按目标库规则）",
        implantNone: "无",
        rigCdfe: "3× 核心防御力场扩张装置 II（护盾）",
        rigTrimark: "3× 三角装甲聚合器 II（装甲）",
        rigBulkhead: "3× 横贯舱壁 II（结构）",
        pasteLabel: "粘贴船体扫描结果或 EFT 配装（支持英文或简体中文）",
        pastePlaceholder:
          "多谱式护盾增强器 II\n多谱式护盾增强器 II\n大型护盾扩展装置 II\n损伤控制 II\n...",
        loadSampleEn: "载入英文示例",
        loadSampleZh: "载入中文示例",
        clearPaste: "清空",
        applyToCalc: "设为当前计算目标",
        saveCustomTarget: "保存为自定义目标",
        customNamePlaceholder: "自定义目标名称（如：吉他壕装逆戟鲸）",
        appliedModules: "已识别防御装备",
        ignoredModules: "已忽略非防御装备",
        unrecognizedLines: "未识别条目",
        weaknessHeading: "不同伤害属性下的目标有效血量（弱点对比）",
        shield: "护盾",
        armor: "装甲",
        hull: "结构",
        rawHp: "裸血量",
        savedTargets: "已保存的自定义目标",
        deleteTarget: "删除",
        activeTargetBadge: "当前计算目标",
        voidLabel: "涅槃",
        savedFlash: "已保存",
        manualHint: "修改会实时作用于当前目标及所有标签页；点击“保存为自定义目标”可在刷新后保留。",
        confirmDelete: "确认删除？",
      },
      mixed: {
        fixedGroupsHeading: "固定舰队编组",
        addGroup: "添加船型编组",
        fillerShip: "补足剩余伤害的船型",
        fillerNeeded: "还需补充角色数",
        ttkVsWindow: "击杀耗时 vs 统合部响应窗口",
        canKill: "可击杀",
        cannotKill: "伤害不足",
        layerBreakdown: "各防御层击穿耗时",
        combinedProfile: "混合舰队综合伤害占比",
        fleetCost: "舰队总成本",
        breakevenLoot: "50% 掉落回本货值",
        remove: "移除",
        totalPilots: "总人数",
        timeMargin: "剩余时间",
      },
    },
    guides: {
      eulaBannerTitle: "EVE Online 官方沙盒玩法与 EULA 规则边界",
      eulaBannerBody:
        "高安强暴、游戏内诈骗与军团洗机库均为 EVE Online 官方正式允许的沙盒玩法，属于游戏内的策略与博弈而非现实品行问题。请始终严守 CCP 的 EULA 红线：严禁任何游戏外骚扰、真实货币交易（RMT）、冒充官方人员、共享账号、新手出生星系诱导欺诈及恶意卡统合部漏洞。",
      allTopics: "教程目录",
      readingList: "本板块文章",
      updatedLabel: "更新于",
      difficulty: {
        beginner: "入门",
        intermediate: "进阶",
        advanced: "高级",
      },
      openInCalculator: "在强暴计算器中打开此场景",
      fallbackEnOnly: "当前仅提供英文版本，简体中文翻译整理中。",
      fallbackZhOnly: "当前仅提供简体中文版本。",
      sectionDesc: {
        ganking: "高安沙盒玩法导论、统合部响应机制、拉统合部、侦察扫描、撞船、舰队执行、打捞与安等恢复。",
        scamming: "官方认可的经济博弈导论、合同陷阱、交易窗口手法、市场虚假估值、吉他心理战与口才话术。",
        espionage: "军团洗机库与卧底艺术导论、权限体系、股份政变、高安与虫洞渗透剧本及行动安全实战。",
      },
    },
  },
};
