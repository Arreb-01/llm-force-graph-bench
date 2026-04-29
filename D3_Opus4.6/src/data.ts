export const nodes = [
  // 工程部 (group 0)
  { id: "e_lead",     name: "陈志远",   group: 0 },
  { id: "e_arch",     name: "王建华",   group: 0 },
  { id: "e_fe1",      name: "李梓涵",   group: 0 },
  { id: "e_fe2",      name: "张雨桐",   group: 0 },
  { id: "e_fe3",      name: "刘思源",   group: 0 },
  { id: "e_be1",      name: "黄浩然",   group: 0 },
  { id: "e_be2",      name: "周子轩",   group: 0 },
  { id: "e_be3",      name: "吴俊杰",   group: 0 },
  { id: "e_qa1",      name: "郑欣怡",   group: 0 },
  { id: "e_qa2",      name: "孙嘉怡",   group: 0 },
  { id: "e_devops",   name: "马天宇",   group: 0 },
  { id: "e_intern",   name: "朱明轩",   group: 0 },

  // 设计部 (group 1)
  { id: "d_lead",     name: "胡雅婷",   group: 1 },
  { id: "d_ui1",      name: "林诗涵",   group: 1 },
  { id: "d_ui2",      name: "高若曦",   group: 1 },
  { id: "d_ux1",      name: "何梓萱",   group: 1 },
  { id: "d_ux2",      name: "罗晨曦",   group: 1 },
  { id: "d_brand",    name: "宋梦琪",   group: 1 },
  { id: "d_motion",   name: "谢俊豪",   group: 1 },

  // 产品部 (group 2)
  { id: "p_lead",     name: "唐心怡",   group: 2 },
  { id: "p_pm1",      name: "韩泽宇",   group: 2 },
  { id: "p_pm2",      name: "曹梓豪",   group: 2 },
  { id: "p_pm3",      name: "邓雨欣",   group: 2 },
  { id: "p_pm4",      name: "许书瑶",   group: 2 },
  { id: "p_data",     name: "冯思远",   group: 2 },
  { id: "p_research", name: "彭婧怡",   group: 2 },

  // 市场部 (group 3)
  { id: "m_lead",     name: "曾子涵",   group: 3 },
  { id: "m_content1", name: "萧若彤",   group: 3 },
  { id: "m_content2", name: "苏梓晴",   group: 3 },
  { id: "m_seo",      name: "卢嘉豪",   group: 3 },
  { id: "m_social",   name: "蒋雨萱",   group: 3 },
  { id: "m_event",    name: "蔡欣妍",   group: 3 },
  { id: "m_pr",       name: "贾梓瑞",   group: 3 },
  { id: "m_intern",   name: "丁可昕",   group: 3 },

  // 运营部 (group 4)
  { id: "o_lead",     name: "魏俊熙",   group: 4 },
  { id: "o_user1",    name: "薛雅琪",   group: 4 },
  { id: "o_user2",    name: "杜梓萌",   group: 4 },
  { id: "o_growth",   name: "叶宇航",   group: 4 },
  { id: "o_data",     name: "余思怡",   group: 4 },
  { id: "o_support1", name: "潘晓彤",   group: 4 },
  { id: "o_support2", name: "钟梦瑶",   group: 4 },
  { id: "o_intern",   name: "汪子轩",   group: 4 },

  // 边缘节点
  { id: "x_legal",    name: "梁律师",   group: 2 },
  { id: "x_finance",  name: "崔会计",   group: 2 },
  { id: "x_hr1",      name: "姚招聘",   group: 4 },
  { id: "x_hr2",      name: "傅行政",   group: 4 },
  { id: "x_consult",  name: "袁顾问",   group: 3 },
  { id: "x_freelance",name: "侯设计师", group: 1 },
];

export const links = [
  // 工程部内部
  { source: "e_lead",   target: "e_arch"   },
  { source: "e_lead",   target: "e_fe1"    },
  { source: "e_lead",   target: "e_fe2"    },
  { source: "e_lead",   target: "e_be1"    },
  { source: "e_lead",   target: "e_be2"    },
  { source: "e_lead",   target: "e_devops" },
  { source: "e_lead",   target: "e_qa1"    },
  { source: "e_arch",   target: "e_fe1"    },
  { source: "e_arch",   target: "e_fe2"    },
  { source: "e_arch",   target: "e_fe3"    },
  { source: "e_arch",   target: "e_be1"    },
  { source: "e_arch",   target: "e_be2"    },
  { source: "e_arch",   target: "e_be3"    },
  { source: "e_arch",   target: "e_devops" },
  { source: "e_fe1",    target: "e_fe2"    },
  { source: "e_fe2",    target: "e_fe3"    },
  { source: "e_fe1",    target: "e_intern" },
  { source: "e_be1",    target: "e_be2"    },
  { source: "e_be2",    target: "e_be3"    },
  { source: "e_qa1",    target: "e_qa2"    },
  { source: "e_qa1",    target: "e_fe1"    },
  { source: "e_qa1",    target: "e_be1"    },
  { source: "e_qa2",    target: "e_fe2"    },
  { source: "e_qa2",    target: "e_be2"    },

  // 设计部内部
  { source: "d_lead",   target: "d_ui1"    },
  { source: "d_lead",   target: "d_ui2"    },
  { source: "d_lead",   target: "d_ux1"    },
  { source: "d_lead",   target: "d_ux2"    },
  { source: "d_lead",   target: "d_brand"  },
  { source: "d_lead",   target: "d_motion" },
  { source: "d_ui1",    target: "d_ui2"    },
  { source: "d_ux1",    target: "d_ux2"    },
  { source: "d_ui1",    target: "d_motion" },

  // 产品部内部
  { source: "p_lead",   target: "p_pm1"    },
  { source: "p_lead",   target: "p_pm2"    },
  { source: "p_lead",   target: "p_pm3"    },
  { source: "p_lead",   target: "p_pm4"    },
  { source: "p_lead",   target: "p_data"   },
  { source: "p_lead",   target: "p_research"},
  { source: "p_pm1",    target: "p_data"   },
  { source: "p_pm2",    target: "p_research"},

  // 市场部内部
  { source: "m_lead",   target: "m_content1"},
  { source: "m_lead",   target: "m_content2"},
  { source: "m_lead",   target: "m_seo"    },
  { source: "m_lead",   target: "m_social" },
  { source: "m_lead",   target: "m_event"  },
  { source: "m_lead",   target: "m_pr"     },
  { source: "m_content1", target: "m_seo"  },
  { source: "m_content2", target: "m_social"},
  { source: "m_content1", target: "m_intern"},

  // 运营部内部
  { source: "o_lead",   target: "o_user1"  },
  { source: "o_lead",   target: "o_user2"  },
  { source: "o_lead",   target: "o_growth" },
  { source: "o_lead",   target: "o_data"   },
  { source: "o_lead",   target: "o_support1"},
  { source: "o_lead",   target: "o_support2"},
  { source: "o_user1",  target: "o_user2"  },
  { source: "o_support1", target: "o_support2"},
  { source: "o_growth", target: "o_data"   },
  { source: "o_user1",  target: "o_intern" },

  // 跨部门：产品 -> 工程
  { source: "p_lead",   target: "e_lead"   },
  { source: "p_lead",   target: "e_arch"   },
  { source: "p_pm1",    target: "e_fe1"    },
  { source: "p_pm1",    target: "e_be1"    },
  { source: "p_pm2",    target: "e_fe2"    },
  { source: "p_pm2",    target: "e_be2"    },
  { source: "p_pm3",    target: "e_fe3"    },
  { source: "p_pm4",    target: "e_be3"    },

  // 跨部门：产品 -> 设计
  { source: "p_lead",   target: "d_lead"   },
  { source: "p_pm1",    target: "d_ux1"    },
  { source: "p_pm2",    target: "d_ux2"    },
  { source: "p_pm3",    target: "d_ui1"    },
  { source: "p_pm4",    target: "d_ui2"    },
  { source: "p_research", target: "d_ux1" },

  // 跨部门：设计 -> 工程
  { source: "d_ui1",    target: "e_fe1"    },
  { source: "d_ui2",    target: "e_fe2"    },
  { source: "d_motion", target: "e_fe3"    },

  // 跨部门：市场 -> 设计
  { source: "m_lead",   target: "d_lead"   },
  { source: "m_content1", target: "d_brand"},
  { source: "m_social", target: "d_motion" },

  // 跨部门：运营 -> 产品
  { source: "o_lead",   target: "p_lead"   },
  { source: "o_data",   target: "p_data"   },
  { source: "o_user1",  target: "p_pm3"    },
  { source: "o_growth", target: "p_pm4"    },

  // 跨部门：运营 -> 市场
  { source: "o_lead",   target: "m_lead"   },
  { source: "o_growth", target: "m_seo"    },
  { source: "o_user2",  target: "m_social" },

  // 边缘节点
  { source: "x_legal",    target: "p_lead" },
  { source: "x_finance",  target: "o_lead" },
  { source: "x_hr1",      target: "e_lead" },
  { source: "x_hr1",      target: "d_lead" },
  { source: "x_hr2",      target: "o_lead" },
  { source: "x_consult",  target: "m_lead" },
  { source: "x_freelance",target: "d_lead" },
];
