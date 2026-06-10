// app.js - Main Application Logic
(function () {
    'use strict';

    // ===== State =====
    let rows = [];
    let currentTab = 'data';
    let currentCategory = '01 指标信息';
    let editingCell = null; // { id, field }
    let editValue = '';
    let editingQCell = null;  // { rowIdx, colName }
    let editingQPageKey = '';
    let editingPromoRow = -1;  // row index in promoData
    let editingPromoField = '';
    let promoLoaded = false;   // whether promo data has been loaded from localStorage
    let currentQualityRows = [];
    let currentQualityColumns = [];
    let currentQualityPageKey = '';
    let currentQualityHeaders = [];
    let currentQualityColMgmtIdx = -1;

    // ===== Promo data (editable, persisted in-memory) =====
    let promoData = [
        { id: 1, date: '2026.4.7', theme: '锦旗表彰', title: '恭喜基地品质管理部荣获苏州横塘红星家装展厅锦旗！',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1699, dy_l: 4, sp_v: 638, sp_l: '', xhs_v: 87, xhs_l: 1, qy_v: 980, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 2, date: '2026.4.8', theme: '爱拼敢赢', title: '金牌家居泗阳基地3S清洁活动圆满结束！！！',
          jk_v: 194, jk_l: 9, wh_v: '', wh_l: '', dy_v: 1012, dy_l: 6, sp_v: 1796, sp_l: 22, xhs_v: 103, xhs_l: 1, qy_v: 1004, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 3, date: '2026.4.9', theme: '锦旗表彰', title: '热烈祝贺泗阳基地荣获郏县项目加盟商锦旗！',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 998, dy_l: 3, sp_v: 642, sp_l: 2, xhs_v: 98, xhs_l: 1, qy_v: 920, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 4, date: '2026.4.10', theme: '月表彰', title: '叮~金牌的家人们速来围观，快来看看泗阳基地三月有哪些优秀事迹吧！',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1220, dy_l: 6, sp_v: 907, sp_l: '', xhs_v: 79, xhs_l: 1, qy_v: 889, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 5, date: '', theme: '', title: '拔河宣传',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: '', dy_l: '', sp_v: '', sp_l: '', xhs_v: '', xhs_l: '', qy_v: 4930, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: '合计', date: '', theme: '4月第一周数据合计', title: '', isSummary: true,
          jk_v: 194, jk_l: 9, wh_v: 0, wh_l: 0, dy_v: 4929, dy_l: 19, sp_v: 3983, sp_l: 24, xhs_v: 367, xhs_l: 4, qy_v: 8723, zb_v: 0, zb_l: 0, zb_exposure: 0 },
        { id: 6, date: '2026.4.15', theme: '周表彰', title: '金牌的家人们看过来！金牌家居泗阳基地四月第一周表彰来啦~~',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1523, dy_l: 8, sp_v: 853, sp_l: 1, xhs_v: 98, xhs_l: 1, qy_v: 854, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 7, date: '2026.4.16', theme: '爱拼敢赢', title: '金牌家居泗阳基地3S整理清洁专项活动颁奖仪式顺利举行！',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1308, dy_l: 13, sp_v: 779, sp_l: 2, xhs_v: 84, xhs_l: 1, qy_v: 896, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 8, date: '2026.4.19', theme: '慰问', title: '泗阳基地情暖消防，共筑安全防线！',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1875, dy_l: 5, sp_v: 638, sp_l: '', xhs_v: 103, xhs_l: 2, qy_v: 879, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 9, date: '2026.4.14', theme: '', title: '华东战区与泗阳基地第一季度品质会议顺利召开',
          jk_v: 126, jk_l: 21, wh_v: '', wh_l: '', dy_v: 864, dy_l: 2, sp_v: 525, sp_l: 2, xhs_v: 99, xhs_l: '', qy_v: 924, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: '合计', date: '', theme: '4月第二周数据合计', title: '', isSummary: true,
          jk_v: 126, jk_l: 21, wh_v: 0, wh_l: 0, dy_v: 5570, dy_l: 28, sp_v: 2795, sp_l: 5, xhs_v: 384, xhs_l: 4, qy_v: 3553, zb_v: 0, zb_l: 0, zb_exposure: 0 },
        { id: 10, date: '2026.4.20', theme: '以客为先', title: '金牌家居泗阳基地淮安专场厂购会圆满落幕！',
          jk_v: 118, jk_l: 17, wh_v: '', wh_l: '', dy_v: 1652, dy_l: 5, sp_v: 384, sp_l: 4, xhs_v: 159, xhs_l: 1, qy_v: 999, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 11, date: '2026.4.21', theme: '周表彰', title: '【四月时光 匠心雕琢】 金牌家居泗阳基地四月第二周表彰',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1550, dy_l: 2, sp_v: 682, sp_l: 1, xhs_v: 97, xhs_l: '', qy_v: 1073, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 12, date: '2026.4.22', theme: '锦旗表彰', title: '热烈祝贺泗阳基地品质管理部获得金牌整家大家居锦旗！',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1620, dy_l: 5, sp_v: 640, sp_l: 1, xhs_v: 58, xhs_l: 1, qy_v: 964, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 13, date: '2026.4.23', theme: '安全演练', title: '金牌家居泗阳基地机械伤害演练圆满结束~~',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1596, dy_l: 7, sp_v: 839, sp_l: 2, xhs_v: 93, xhs_l: '', qy_v: 1085, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 14, date: '2026.4.25', theme: '锦旗表彰', title: '滴滴！泗阳基地传来好消息：又一面锦旗到账！',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 989, dy_l: 4, sp_v: 683, sp_l: 2, xhs_v: 135, xhs_l: 2, qy_v: 1050, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 15, date: '2026.4.25', theme: '锦旗表彰', title: '家人们，速来围观！泗阳基地锦旗又+1!!!',
          jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: 1259, dy_l: 3, sp_v: 674, sp_l: 4, xhs_v: 63, xhs_l: '', qy_v: 1058, zb_v: '', zb_l: '', zb_exposure: '' },
        { id: 16, date: '', theme: '', title: '金牌家居泗阳基地3S 整理清洁专项活动颁奖仪式顺利举行！',
          jk_v: 118, jk_l: 17, wh_v: '', wh_l: '', dy_v: '', dy_l: '', sp_v: '', sp_l: '', xhs_v: '', xhs_l: '', qy_v: '', zb_v: '', zb_l: '', zb_exposure: '' },
        { id: '合计', date: '', theme: '4月第三周数据合计', title: '', isSummary: true,
          jk_v: 236, jk_l: 34, wh_v: '', wh_l: '', dy_v: 8666, dy_l: 26, sp_v: 3902, sp_l: 14, xhs_v: 605, xhs_l: 4, qy_v: 6229, zb_v: 0, zb_l: 0, zb_exposure: 0 },
        { id: '合计', date: '', theme: '4月第四周数据合计', title: '', isSummary: true,
          jk_v: 0, jk_l: 0, wh_v: 0, wh_l: 0, dy_v: 0, dy_l: 0, sp_v: 0, sp_l: 0, xhs_v: 0, xhs_l: 0, qy_v: 0, zb_v: 0, zb_l: 0, zb_exposure: 0 },
        { id: '合计', date: '', theme: '3月第四周数据合计', title: '', isSummary: true, isLegacy: true,
          jk_v: 0, jk_l: 0, wh_v: '', wh_l: '', dy_v: 0, dy_l: 0, sp_v: 0, sp_l: 0, xhs_v: 0, xhs_l: 0, qy_v: 0, zb_v: 0, zb_l: 0, zb_exposure: 0 },
        { id: '合计', date: '', theme: '3月第五周数据合计', title: '', isSummary: true, isLegacy: true,
          jk_v: 0, jk_l: 0, wh_v: '', wh_l: '', dy_v: 0, dy_l: 0, sp_v: 0, sp_l: 0, xhs_v: 0, xhs_l: 0, qy_v: 0, zb_v: 0, zb_l: 0, zb_exposure: 0 },
        { id: '合计', date: '', theme: '合计', title: '', isSummary: true, isGrandTotal: true,
          jk_v: 556, jk_l: 64, wh_v: 0, wh_l: 0, dy_v: 19165, dy_l: 73, sp_v: 10680, sp_l: 43, xhs_v: 1356, xhs_l: 12, qy_v: 18505, zb_v: 0, zb_l: 0, zb_exposure: 0 }
    ];

    // ===== DOM Elements =====
    const mainContent = document.getElementById('mainContent');
    const errorBanner = document.getElementById('errorBanner');
    const breadcrumbHome = document.getElementById('breadcrumbHome');
    const breadcrumbCat = document.getElementById('breadcrumbCat');
    const breadcrumbTab = document.getElementById('breadcrumbTab');
    const sidebarItems = document.querySelectorAll('.sidebar-item[data-tab]');
    const sidebarCategories = document.querySelectorAll('.sidebar-menu-category');
    const sidebarSubCategories = document.querySelectorAll('.sidebar-menu-subcategory');

    // Category → default tab mapping
    var categoryDefaultTab = {
        '01 指标信息':              'data',
        '02 企业宣传':              'promo',
        '03 基地品质':              'quality-monthly',
        '04 基地品质周例会报告':     'quality-meeting-6',
        '05 品质管理部-周经营会':    'quality-qjy-1',
        '06 满意度调查':            'survey-questionnaire',
        '06 满意度调查-员工基本资料': 'emp-basic-info',
        '07 制造二厂KPI数据完成值':  'mfg2-kpi-s2',
        '08 技术部月数据':           'tech-may-2026-kpi',
        '09 基地运营指标':           'base-kpi-2026',
        '10 MES试组装端口':          'mes-trial-assembly',
        '11 生管课26年周报':          'kpi_indicators',
        '12 生产管理部':              'dept_weekly_indicators',
        '13 泗阳基地周例会':          'sy_order_yoy',
        '14 优化利用率':              'opt_target_3m',
        '15 26年月薪资核算':          'salary-monthly',
        '16 上岗证':                  'license-exam-score',
        '17 薪资汇总表':              'salary-summary-renlichi'
    };

    // Mfg2 KPI page names
    var mfg2KpiPageNames = {
        'mfg2-kpi-s2': 'BI',
        'mfg2-kpi-s3': '固定和变动成本',
        'mfg2-kpi-s4': '万元成本',
        'mfg2-kpi-s5': '耗材',
        'mfg2-kpi-s6': '2026年月完成情况',
        'mfg2-kpi-s7': '分析及下阶段目标',
        'mfg2-kpi-s8': '沟通事项'
    };

    // Mfg2 KPI data cache
    var mfg2KpiData = {};

    // Mfg2 BI page edit state
    var mfg2BiEditCell       = null;  // { rowId, colName }
    var mfg2BiEditValue      = '';
    var mfg2BiHeaderEditMode = false; // 顶部标题编辑状态
    var mfg2BiHeaderValue    = '';

    // Mfg2 Cost page edit state
    var mfg2CostEditCell  = null;  // { rowId, colName }
    var mfg2CostEditValue = '';

    // 耗材页 (mfg2-kpi-s5) 编辑状态
    var mfg2HaocaiEditCell  = null;  // { rowId, colName }
    var mfg2HaocaiEditValue = '';

    // Mfg2 万元成本 page header edit state
    var mfg2WanHeaderEditMode = false;
    var mfg2WanHeaderValue    = '';

    // Mfg2 万元成本 data cell edit state (年份/收入/人力成本)
    var mfg2WanEditCell  = null;  // { rowId, colName }
    var mfg2WanEditValue = '';

    // Board utilization page names
    var boardPageNames = {
        'board-utilization-status': '26年1-12月现状',
        'board-return-kpi':         '退库指标'
    };

    // Board utilization data cache and edit state
    var boardData = {};
    var boardEditCell = null;       // { pageKey, rowId, colName }
    var boardEditHeaderCell = null; // { pageKey, colIdx }
    var boardEditValue = '';

    // Tech dept 5月 page names
    var techMayPageNames = {
        'tech-may-2026-kpi':      '2026年指标',
        'tech-may-review-kpi':    '回顾-指标完成',
        'tech-may-analysis':      '分析及下阶段目标',
        'tech-may-key-actions':   '关键举措',
        'tech-may-communication': '沟通事项',
        'tech-may-score-trend':   '部门指标得分趋势图'
    };

    // Editable header state: { pageKey, colIdx }
    var editingHeader = null;
    var editHeaderValue = '';

    function navigateToTab(tabKey) {
        // Reset survey list mode when navigating to survey from breadcrumb
        if (tabKey === 'survey-questionnaire' && typeof surveyState !== 'undefined') {
            surveyState.mode = 'list';
            surveyState.selectedId = null;
        }
        // Find and simulate click on the matching sidebar item
        var target = null;
        sidebarItems.forEach(function (item) {
            if (item.dataset.tab === tabKey) target = item;
        });
        if (target) {
            target.click();
        }
    }

    breadcrumbHome.addEventListener('click', function () {
        navigateToTab('data');
    });

    breadcrumbCat.addEventListener('click', function () {
        var cat = breadcrumbCat.textContent;
        var tab = categoryDefaultTab[cat];
        if (tab) navigateToTab(tab);
    });

    // ===== Category collapse/expand =====
    var surveyMenuAuthed = false;

    function expandCategory(catEl) {
        var arrow = catEl.querySelector('.menu-arrow');
        var isOpen = arrow.classList.contains('open');
        if (isOpen) return;
        arrow.classList.add('open');
        var next = catEl.nextElementSibling;
        while (next && !next.classList.contains('sidebar-menu-category') &&
               !next.classList.contains('sidebar-menu-group') &&
               !next.classList.contains('sidebar-footer')) {
            next.style.display = 'flex';
            next = next.nextElementSibling;
        }
        sidebarSubCategories.forEach(function (subcat) {
            var subArrow = subcat.querySelector('.menu-arrow-sub');
            if (!subArrow.classList.contains('open')) {
                var subNext = subcat.nextElementSibling;
                while (subNext && subNext.classList.contains('sub-sub-item')) {
                    subNext.style.display = 'none';
                    subNext = subNext.nextElementSibling;
                }
            }
        });
    }

    function showSurveyMenuLogin(catEl) {
        var overlay = document.createElement('div');
        overlay.id = 'surveyMenuLoginOverlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9000;display:flex;align-items:center;justify-content:center;';
        overlay.innerHTML =
            '<div style="background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.15);padding:40px 48px;width:360px;">' +
            '<h2 style="margin:0 0 8px;font-size:20px;color:#1a1a2e;">满意度调查</h2>' +
            '<p style="margin:0 0 28px;font-size:13px;color:#999;">请输入账号和密码访问</p>' +
            '<div style="margin-bottom:16px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">账号</label>' +
            '<input id="surveyMenuUser" type="text" placeholder="请输入账号" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<div style="margin-bottom:24px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">密码</label>' +
            '<input id="surveyMenuPwd" type="password" placeholder="请输入密码" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<button id="surveyMenuLoginBtn" style="width:100%;background:#1677ff;color:#fff;border:none;border-radius:8px;padding:12px;font-size:15px;font-weight:600;cursor:pointer;">登录</button>' +
            '<div id="surveyMenuLoginErr" style="margin-top:12px;color:#f5222d;font-size:13px;text-align:center;display:none;">账号或密码错误</div>' +
            '</div>';
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) overlay.remove();
        });

        function doLogin() {
            var u = document.getElementById('surveyMenuUser').value.trim();
            var p = document.getElementById('surveyMenuPwd').value.trim();
            if (u === 'admin' && p === 'admin123') {
                surveyMenuAuthed = true;
                overlay.remove();
                expandCategory(catEl);
            } else {
                document.getElementById('surveyMenuLoginErr').style.display = 'block';
            }
        }
        document.getElementById('surveyMenuLoginBtn').onclick = doLogin;
        document.getElementById('surveyMenuPwd').onkeydown = function (e) { if (e.key === 'Enter') doLogin(); };
        setTimeout(function () { document.getElementById('surveyMenuUser').focus(); }, 50);
    }

    sidebarCategories.forEach(function (cat) {
        cat.addEventListener('click', function () {
            var isSurveyMenu = this.id === 'menuCategory6';
            if (isSurveyMenu && !surveyMenuAuthed) {
                showSurveyMenuLogin(this);
                return;
            }
            var arrow = this.querySelector('.menu-arrow');
            var isOpen = arrow.classList.contains('open');
            arrow.classList.toggle('open');
            var next = this.nextElementSibling;
            while (next && !next.classList.contains('sidebar-menu-category') &&
                   !next.classList.contains('sidebar-menu-group') &&
                   !next.classList.contains('sidebar-footer')) {
                next.style.display = isOpen ? 'none' : 'flex';
                next = next.nextElementSibling;
            }
            if (!isOpen) {
                sidebarSubCategories.forEach(function (subcat) {
                    var subArrow = subcat.querySelector('.menu-arrow-sub');
                    if (!subArrow.classList.contains('open')) {
                        var subNext = subcat.nextElementSibling;
                        while (subNext && subNext.classList.contains('sub-sub-item')) {
                            subNext.style.display = 'none';
                            subNext = subNext.nextElementSibling;
                        }
                    }
                });
            }
        });
    });

    sidebarSubCategories.forEach(function (subcat) {
        subcat.addEventListener('click', function (e) {
            e.stopPropagation();
            var arrow = this.querySelector('.menu-arrow-sub');
            var isOpen = arrow.classList.contains('open');
            arrow.classList.toggle('open');
            var next = this.nextElementSibling;
            while (next && next.classList.contains('sub-sub-item')) {
                next.style.display = isOpen ? 'none' : 'flex';
                next = next.nextElementSibling;
            }
        });
    });

    // ===== Weekly report page names =====
    var weeklyPageNames = {
        'quality-weekly-1': '一次交验合格率',
        'quality-weekly-2': 'G9指标',
        'quality-weekly-3': 'G6门墙',
        'quality-weekly-4': '大家装、返修、样板指标',
        'quality-weekly-5': '六大专项',
        'quality-weekly-6': '加权值',
        'quality-weekly-7': '厨柜零售',
        'quality-weekly-8': '衣柜零售',
        'quality-weekly-9': '木门零售',
        'quality-weekly-10': '厨柜工程',
        'quality-weekly-11': '衣柜工程',
        'quality-weekly-12': '木门工程',
        'quality-weekly-13': '精装批次',
        'quality-weekly-14': '重做返修+检出率',
        'quality-weekly-15': '试装',
        'quality-weekly-16': '拆包'
    };

    // ===== Meeting report page names =====
    var meetingPageNames = {
        'quality-meeting-6': '内部一次交验合格率',
        'quality-meeting-7': '拆包合格率',
        'quality-meeting-8': '试装合格率',
        'quality-meeting-9': '制造改善汇报',
        'quality-meeting-10': '沟通事项'
    };

    // ===== QJY (品质管理部-周经营会) page names =====
    var qjyPageNames = {
        'quality-qjy-1': '指标',
        'quality-qjy-2': '现状',
        'quality-qjy-3': '偏差分析及行动计划',
        'quality-qjy-4': '沟通事项'
    };

    // ===== Tab Switching =====
    sidebarItems.forEach(function (item) {
        item.addEventListener('click', function () {
            currentTab = this.dataset.tab;
            if (currentTab === 'promo') {
                currentCategory = '02 企业宣传';
            } else if (currentTab === 'quality-monthly' || currentTab.startsWith('quality-weekly-')) {
                currentCategory = '03 基地品质';
            } else if (currentTab.startsWith('quality-meeting-')) {
                currentCategory = '04 基地品质周例会报告';
            } else if (currentTab.startsWith('quality-qjy-')) {
                currentCategory = '05 品质管理部-周经营会';
            } else if (currentTab === 'survey-questionnaire' || currentTab === 'emp-basic-info' || currentTab === 'sy-staff-roster') {
                currentCategory = '06 满意度调查';
            } else if (currentTab.startsWith('mfg2-kpi-')) {
                currentCategory = '07 制造二厂KPI数据完成值';
            } else if (currentTab.startsWith('tech-may-')) {
                currentCategory = '08 技术部月数据';
            } else if (currentTab.startsWith('board-')) {
                currentCategory = '04 基地品质周例会报告';
            } else if (currentTab === 'base-kpi-2026') {
                currentCategory = '09 基地运营指标';
            } else if (currentTab === 'mes-trial-assembly') {
                currentCategory = '10 MES试组装端口';
            } else if (wdKpiTabs.indexOf(currentTab) !== -1) {
                currentCategory = '11 生管课26年周报';
            } else if (wdDeptTabs.indexOf(currentTab) !== -1) {
                currentCategory = '12 生产管理部';
            } else if (wdSyTabs.indexOf(currentTab) !== -1) {
                currentCategory = '13 泗阳基地周例会';
            } else if (wdOptTabs.indexOf(currentTab) !== -1) {
                currentCategory = '14 优化利用率';
            } else if (currentTab === 'salary-monthly') {
                currentCategory = '15 26年月薪资核算';
            } else if (currentTab === 'license-exam-score') {
                currentCategory = '16 上岗证';
            } else if (currentTab.startsWith('salary-summary-')) {
                currentCategory = '17 薪资汇总表';
            } else {
                currentCategory = '01 指标信息';
            }
            sidebarItems.forEach(function (s) { s.classList.remove('active'); });
            this.classList.add('active');
            breadcrumbCat.textContent = currentCategory;
            if (currentTab.startsWith('quality-weekly-')) {
                breadcrumbTab.textContent = '基地品质周报 / ' + (weeklyPageNames[currentTab] || currentTab);
            } else if (currentTab.startsWith('quality-meeting-')) {
                breadcrumbTab.textContent = '04 基地品质周例会报告 / ' + (meetingPageNames[currentTab] || currentTab);
            } else if (currentTab.startsWith('quality-qjy-')) {
                breadcrumbTab.textContent = '05 品质管理部-周经营会 / ' + (qjyPageNames[currentTab] || currentTab);
            } else if (currentTab === 'quality-monthly') {
                breadcrumbTab.textContent = '基地品质月报';
            } else if (currentTab === 'promo') {
                breadcrumbTab.textContent = '企宣汇总数据';
            } else if (currentTab === 'manage') {
                breadcrumbTab.textContent = '行管理';
            } else if (currentTab === 'survey-questionnaire') {
                breadcrumbTab.textContent = '满意度调查问卷';
            } else if (currentTab === 'emp-basic-info') {
                breadcrumbTab.textContent = '员工基本资料';
            } else if (currentTab === 'sy-staff-roster') {
                breadcrumbTab.textContent = '泗阳花名册详情';
            } else if (currentTab.startsWith('mfg2-kpi-')) {
                breadcrumbTab.textContent = '制造二厂KPI / ' + (mfg2KpiPageNames[currentTab] || currentTab);
            } else if (currentTab.startsWith('tech-may-')) {
                breadcrumbTab.textContent = '2026技术部-5月 / ' + (techMayPageNames[currentTab] || currentTab);
            } else if (currentTab.startsWith('board-')) {
                breadcrumbTab.textContent = '利用率 / ' + (boardPageNames[currentTab] || currentTab);
            } else if (currentTab === 'base-kpi-2026') {
                breadcrumbTab.textContent = '2026基地运营指标';
            } else if (currentTab === 'mes-trial-assembly') {
                breadcrumbTab.textContent = 'MES试组装';
            } else if (currentTab === 'salary-monthly') {
                breadcrumbTab.textContent = '月薪资核算';
            } else if (currentTab === 'license-exam-score') {
                breadcrumbTab.textContent = '上岗证考试成绩';
            } else if (currentTab.startsWith('salary-summary-')) {
                breadcrumbTab.textContent = '薪资汇总表 / ' + (salarySummaryPageNames[currentTab] || currentTab);
            } else if (isWdTab(currentTab)) {
                breadcrumbTab.textContent = wdPageNames[currentTab] || currentTab;
            } else {
                breadcrumbTab.textContent = '数据展示';
            }
            render();
        });
    });

    // ===== Error Banner =====
    errorBanner.addEventListener('click', function () { this.style.display = 'none'; });

    function showError(msg) {
        errorBanner.textContent = msg + ' ✕';
        errorBanner.style.display = 'block';
    }

    // ===== Data Loading =====
    async function loadData() {
        try {
            mainContent.innerHTML = '<div class="loading">加载中...</div>';
            rows = await api.fetchAll();
            render();
        } catch (err) {
            showError('加载数据失败: ' + err.message);
            mainContent.innerHTML = '<div class="empty">加载失败，请检查后端服务是否正常</div>';
        }
    }

    // ===== Promo data persistence (localStorage) =====
    function loadPromoData() {
        try {
            var saved = localStorage.getItem('promoData');
            if (saved) {
                var data = JSON.parse(saved);
                if (data && data.length > 0) {
                    data.forEach(function (r) {
                        if (r.zb_v === undefined) r.zb_v = r.isSummary ? 0 : '';
                        if (r.zb_l === undefined) r.zb_l = r.isSummary ? 0 : '';
                        if (r.zb_exposure === undefined) r.zb_exposure = r.isSummary ? 0 : '';
                    });
                    promoData = data;
                }
            }
        } catch (err) {
            console.warn('Promo data load failed, using defaults:', err.message);
        }
        promoLoaded = true;
        if (currentTab === 'promo') renderPromoTab();
    }

    function savePromoDataAsync() {
        try {
            localStorage.setItem('promoData', JSON.stringify(promoData));
        } catch (err) {
            console.warn('Promo data save failed:', err.message);
        }
    }

    // ===== Render =====
    function render() {
        if (currentTab === 'data') {
            renderDataTab();
        } else if (currentTab === 'promo') {
            if (!promoLoaded) { loadPromoData(); return; }
            renderPromoTab();
        } else if (currentTab === 'manage') {
            renderManageTab();
        } else if (currentTab === 'quality-monthly') {
            renderQualityMonthlyTab();
        } else if (currentTab.startsWith('quality-weekly-')) {
            renderQualityWeeklyTab();
        } else if (currentTab.startsWith('quality-meeting-')) {
            renderQualityMeetingTab();
        } else if (currentTab.startsWith('quality-qjy-')) {
            renderQualityQjyTab();
        } else if (currentTab === 'survey-questionnaire') {
            renderSurveyTab();
        } else if (currentTab === 'emp-basic-info') {
            renderEmpBasicInfoTab();
        } else if (currentTab === 'sy-staff-roster') {
            renderSyStaffRosterTab();
        } else if (currentTab.startsWith('mfg2-kpi-')) {
            renderMfg2KpiTab();
        } else if (currentTab.startsWith('tech-may-')) {
            renderTechMayTab();
        } else if (currentTab.startsWith('board-')) {
            renderBoardTab();
        } else if (currentTab === 'base-kpi-2026') {
            renderBaseKpiTab();
        } else if (currentTab === 'mes-trial-assembly') {
            renderMesTrialAssemblyTab();
        } else if (currentTab === 'salary-monthly') {
            renderSalaryTab();
        } else if (currentTab === 'license-exam-score') {
            renderLicenseExamTab();
        } else if (currentTab.startsWith('salary-summary-')) {
            renderSalarySummaryTab();
        } else if (isWdTab(currentTab)) {
            renderWeekDataTab();
        } else {
            renderManageTab();
        }
    }

    // ===== Helpers =====
    var prevYear = new Date().getFullYear() - 1;
    var currentMonth = new Date().getMonth() + 1;
    var yearMonth = new Date().getFullYear() + '-' + String(currentMonth).padStart(2, '0');
    var kpiMonthlyHeaderTitle = localStorage.getItem('kpi_monthly_header') || (currentMonth + '月目标值');

    function formatVal(v) {
        return (v === null || v === undefined || v === '') ? '-' : String(v);
    }

    function isNumberField(field) {
        return field.endsWith('_value') || field === 'difference' || field === 'score' ||
            field.startsWith('weight_') || field === 'achievement_rate';
    }

    function parseEditValue(val, field) {
        if (isNumberField(field)) {
            var n = parseFloat(val);
            return isNaN(n) ? val : n;
        }
        return val;
    }

    function cellValue(row, field) {
        return row[field] !== undefined && row[field] !== null ? String(row[field]) : '';
    }

    // ===== Editable Cell Logic =====
    function startEdit(id, field, currentValue) {
        if (editingCell) finishEdit();
        editingCell = { id: id, field: field };
        editValue = currentValue !== undefined && currentValue !== null ? String(currentValue) : '';
        render();
        var input = document.querySelector('.cell-input');
        if (input) { input.focus(); input.select(); }
    }

    function finishEdit() {
        if (!editingCell) return;
        var id = editingCell.id;
        var field = editingCell.field;
        var oldRow = rows.find(function (r) { return r.id === id; });
        if (!oldRow) { cancelEdit(); return; }
        var oldValue = oldRow[field];
        var newValue = parseEditValue(editValue, field);
        if (String(newValue) !== String(oldValue !== undefined && oldValue !== null ? oldValue : '')) {
            saveCell(id, field, newValue, oldRow);
        } else {
            cancelEdit();
            render();
        }
    }

    async function saveCell(id, field, value) {
        var oldRows = rows.slice();
        rows = rows.map(function (r) {
            if (r.id === id) {
                var copy = {};
                Object.keys(r).forEach(function (k) { copy[k] = r[k]; });
                copy[field] = value;
                return copy;
            }
            return r;
        });
        cancelEdit();
        render();
        try {
            var updateData = {};
            updateData[field] = value;
            await api.updateRecord(id, updateData);
        } catch (err) {
            rows = oldRows;
            render();
            showError('保存失败: ' + err.message);
        }
    }

    function cancelEdit() {
        editingCell = null;
        editValue = '';
    }

    async function saveMonthlyTarget(id, field, value, inputEl) {
        var row = rows.find(function (r) { return r.id === id; });
        if (!row) return;
        var oldVal = row[field];
        rows = rows.map(function (r) {
            if (r.id !== id) return r;
            var copy = {};
            Object.keys(r).forEach(function (k) { copy[k] = r[k]; });
            copy[field] = value;
            return copy;
        });
        if (inputEl) { inputEl.style.borderColor = '#4caf50'; inputEl.style.background = '#f1f8e9'; }
        try {
            var data = {};
            data[field] = value;
            await api.updateRecord(id, data);
            setTimeout(function () {
                if (inputEl) { inputEl.style.borderColor = '#bbdefb'; inputEl.style.background = '#f0f8ff'; }
            }, 1200);
        } catch (err) {
            rows = rows.map(function (r) {
                if (r.id !== id) return r;
                var copy = {};
                Object.keys(r).forEach(function (k) { copy[k] = r[k]; });
                copy[field] = oldVal;
                return copy;
            });
            if (inputEl) {
                inputEl.style.borderColor = '#e53935';
                inputEl.style.background = '#fff3f3';
                inputEl.value = (oldVal !== undefined && oldVal !== null) ? String(oldVal) : '';
            }
            showError('保存失败: ' + err.message);
        }
    }

    function cancelEditQ() {
        editingQCell = null;
        editValue = '';
    }

    function isEditing(id, field) {
        return editingCell && editingCell.id === id && editingCell.field === field;
    }

    // ===== Quality cell editing =====
    function startEditQ(rowIdx, colName, currentValue) {
        if (editingCell) finishEdit();
        if (editingQCell) finishEditQ();
        editingQCell = { rowIdx: rowIdx, colName: colName };
        editValue = currentValue !== undefined && currentValue !== null ? String(currentValue) : '';
        render();
        var input = document.querySelector('.cell-input');
        if (input) { input.focus(); input.select(); }
    }

    function finishEditQ() {
        if (!editingQCell) return;
        var rowIdx = editingQCell.rowIdx;
        var colName = editingQCell.colName;
        var pageKey = editingQPageKey;
        var rowId = currentQualityRows[rowIdx] ? currentQualityRows[rowIdx].id : null;
        if (!rowId) { cancelEditQ(); render(); return; }
        var newValue = editValue;
        cancelEditQ();
        render();
        api.updateQualityCell(pageKey, rowId, colName, newValue).catch(function (err) {
            showError('保存失败: ' + err.message);
            loadQualityPage(pageKey);
        });
    }

    function renderCell(row, field, inputType) {
        inputType = inputType || 'text';
        if (isEditing(row.id, field)) {
            return '<input type="' + inputType + '" value="' + escapeHtml(editValue) +
                '" class="cell-input" data-field="' + field + '" data-id="' + row.id + '">';
        }
        var val = (row[field] !== undefined && row[field] !== null) ? String(row[field]) : '';
        var display = val === '' ? '<span class="placeholder">-</span>' : escapeHtml(val);
        return '<div class="editable-cell" data-id="' + row.id + '" data-field="' + field +
            '" data-value="' + escapeHtml(val) + '">' + display + '</div>';
    }

    function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function wrapAt22(str, n) {
        var len = (n && n > 0) ? n : 22;
        if (!str || str.length <= len) return str;
        var result = '';
        var lineLen = 0;
        for (var i = 0; i < str.length; i++) {
            var ch = str[i];
            if (ch === '\n') {
                result += ch;
                lineLen = 0;
            } else {
                result += ch;
                lineLen++;
                if (lineLen >= len && i < str.length - 1) {
                    result += '\n';
                    lineLen = 0;
                }
            }
        }
        return result;
    }

    // Bind events for editable cells
    document.addEventListener('click', function (e) {
        // ===== 09 基地运营指标 列管理（新增/重命名/删除列）=====
        var qInsertBtn = e.target.closest('.q-insert-col-btn');
        var qDelBtn    = e.target.closest('.q-del-col-btn');
        var qHdrDiv    = e.target.closest('.q-hdr-editable');

        if (qInsertBtn || qDelBtn || (qHdrDiv && !qHdrDiv.querySelector('input'))) {
            if (editingQCell) finishEditQ();
            if (editingCell)  finishEdit();

            if (qInsertBtn) {
                var afterIdx = parseInt(qInsertBtn.dataset.after);
                var colMgmtPageKey = currentQualityPageKey;
                var newLabel = prompt('请输入新列的标题名称:', '');
                if (newLabel === null) return;
                newLabel = newLabel.trim();
                if (!newLabel) { showError('列标题不能为空'); return; }
                api.addColumn(colMgmtPageKey, afterIdx, newLabel).then(function () {
                    api.qualityLoaded[colMgmtPageKey] = false;
                    render();
                }).catch(function (err) { showError('新增列失败: ' + err.message); });
                return;
            }
            if (qDelBtn) {
                var delColIdx = parseInt(qDelBtn.dataset.colIdx);
                var delPageKey = currentQualityPageKey;
                var hName = currentQualityHeaders[delColIdx] !== undefined ? currentQualityHeaders[delColIdx] : '此列';
                if (!confirm('确认删除列"' + hName + '"？该列所有数据将被永久删除，不可恢复！')) return;
                api.deleteColumn(delPageKey, delColIdx).then(function () {
                    api.qualityLoaded[delPageKey] = false;
                    render();
                }).catch(function (err) { showError('删除列失败: ' + err.message); });
                return;
            }
            if (qHdrDiv) {
                var origHdrVal  = qHdrDiv.dataset.value;
                var editColIdx  = parseInt(qHdrDiv.dataset.colIdx);
                var editPageKey = currentQualityPageKey;
                var hdrInp = document.createElement('input');
                hdrInp.type = 'text';
                hdrInp.value = origHdrVal;
                hdrInp.style.cssText = 'width:90%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px;font-weight:600;text-align:center';
                qHdrDiv.innerHTML = '';
                qHdrDiv.appendChild(hdrInp);
                hdrInp.focus(); hdrInp.select();
                var qHdrDone = false;
                function qCommitHdr() {
                    if (qHdrDone) return;
                    qHdrDone = true;
                    var newHdrVal = hdrInp.value.trim() || origHdrVal;
                    qHdrDiv.textContent = newHdrVal + ' ✎';
                    qHdrDiv.dataset.value = newHdrVal;
                    if (newHdrVal !== origHdrVal) {
                        api.updateQualityHeader(editPageKey, editColIdx, newHdrVal).then(function () {
                            currentQualityHeaders[editColIdx] = newHdrVal;
                            api.qualityLoaded[editPageKey] = false;
                        }).catch(function (err) {
                            showError('标题保存失败: ' + err.message);
                            qHdrDiv.textContent = origHdrVal + ' ✎';
                            qHdrDiv.dataset.value = origHdrVal;
                        });
                    }
                }
                hdrInp.addEventListener('blur', qCommitHdr);
                hdrInp.addEventListener('keydown', function (e2) {
                    if (e2.key === 'Enter')  { e2.preventDefault(); hdrInp.blur(); }
                    if (e2.key === 'Escape') {
                        qHdrDone = true;
                        qHdrDiv.textContent = origHdrVal + ' ✎';
                        qHdrDiv.dataset.value = origHdrVal;
                    }
                });
                return;
            }
        }
        // ===== end 列管理 =====

        var cell = e.target.closest('.editable-cell');
        if (!cell) {
            if (editingCell && !e.target.closest('.cell-input')) finishEdit();
            if (editingQCell && !e.target.closest('.cell-input')) finishEditQ();
            if (editingPromoRow >= 0 && !e.target.closest('.cell-input')) finishEditPromo();
            return;
        }
        // Promo cell (has data-promo-row / data-promo-field)
        if (cell.dataset.promoRow !== undefined && cell.dataset.promoField !== undefined) {
            if (editingCell) finishEdit();
            if (editingQCell) finishEditQ();
            if (editingPromoRow === parseInt(cell.dataset.promoRow) && editingPromoField === cell.dataset.promoField) return;
            if (editingPromoRow >= 0) finishEditPromo();
            var pRowIdx = parseInt(cell.dataset.promoRow);
            var pField = cell.dataset.promoField;
            var pVal = cell.dataset.value;
            startEditPromo(pRowIdx, pField, pVal);
            return;
        }
        // Quality cell (has data-row / data-col)
        if (cell.dataset.row !== undefined && cell.dataset.col !== undefined) {
            if (editingCell) finishEdit();
            if (editingPromoRow >= 0) finishEditPromo();
            if (editingQCell && editingQCell.rowIdx === parseInt(cell.dataset.row) && editingQCell.colName === cell.dataset.col) return;
            if (editingQCell) finishEditQ();
            var rowIdx = parseInt(cell.dataset.row);
            var colName = cell.dataset.col;
            var val = cell.dataset.value;
            startEditQ(rowIdx, colName, val);
            return;
        }
        // KPI cell (has data-id / data-field)
        if (cell.dataset.id !== undefined && cell.dataset.field !== undefined) {
            if (editingQCell) finishEditQ();
            if (editingPromoRow >= 0) finishEditPromo();
            if (editingCell && editingCell.id === parseInt(cell.dataset.id) && editingCell.field === cell.dataset.field) return;
            if (editingCell) finishEdit();
            var id = parseInt(cell.dataset.id);
            var field = cell.dataset.field;
            var val = cell.dataset.value;
            startEdit(id, field, val);
        }
    });

    document.addEventListener('keydown', function (e) {
        if (editingCell) {
            if (e.key === 'Enter') { e.preventDefault(); finishEdit(); }
            if (e.key === 'Escape') { e.preventDefault(); cancelEdit(); render(); }
        }
        if (editingQCell) {
            if (e.key === 'Enter') { e.preventDefault(); finishEditQ(); }
            if (e.key === 'Escape') { e.preventDefault(); cancelEditQ(); render(); }
        }
        if (editingPromoRow >= 0) {
            if (e.key === 'Enter') { e.preventDefault(); finishEditPromo(); }
            if (e.key === 'Escape') { e.preventDefault(); cancelEditPromo(); renderPromoTab(); }
        }
        if (e.target.classList.contains('mes-override-input') && e.target.tagName === 'INPUT') {
            if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
        }
        if (e.target.classList.contains('monthly-target-input')) {
            if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
            if (e.key === 'Escape') {
                e.preventDefault();
                var escInp = e.target;
                var escId = parseInt(escInp.dataset.id);
                var escField = escInp.dataset.field;
                var escRow = rows.find(function (r) { return r.id === escId; });
                if (escRow) {
                    escInp.value = (escRow[escField] !== undefined && escRow[escField] !== null) ? String(escRow[escField]) : '';
                    escInp.style.borderColor = '#bbdefb';
                    escInp.style.background = '#f0f8ff';
                }
                escInp.blur();
            }
        }
    });

    document.addEventListener('input', function (e) {
        if (e.target.classList.contains('cell-input')) {
            editValue = e.target.value;
        }
    });

    document.addEventListener('blur', function (e) {
        if (e.target.classList.contains('cell-input')) {
            if (editingCell) finishEdit();
            if (editingQCell) finishEditQ();
            if (editingPromoRow >= 0) finishEditPromo();
        } else if (e.target.classList.contains('monthly-target-input')) {
            var inp = e.target;
            var mid = parseInt(inp.dataset.id);
            var mfield = inp.dataset.field;
            var mval = inp.value.trim();
            if (mval === '') {
                saveMonthlyTarget(mid, mfield, null, inp);
            } else {
                var mnum = parseFloat(mval);
                if (!isNaN(mnum)) saveMonthlyTarget(mid, mfield, mnum, inp);
            }
        } else if (e.target.classList.contains('mes-override-input')) {
            var ovInp = e.target;
            saveMesOverride(ovInp.dataset.room, ovInp.dataset.field, ovInp.value, ovInp);
        }
    }, true);

    // ===== Data Tab =====
    function renderDataTab() {
        if (rows.length === 0) {
            mainContent.innerHTML = '<p class="empty">暂无数据，请到"行管理"添加数据行</p>';
            return;
        }

        var totalIndicators = rows.length;
        var totalScore = rows.length > 0 ? rows.reduce(function (s, r) { return s + (parseFloat(r.score) || 0); }, 0).toFixed(2) : '0';

        var completedCount = rows.filter(function (r) {
            var v = String(r.isCurrentMonthCompleted || r.is_current_month_completed || '');
            return v === '是' || v === '完成' || v === '已完成' || v === '1';
        }).length;

        var sumAchievement = rows.reduce(function (s, r) {
            var v = parseFloat(r.achievementRate || r.achievement_rate);
            return s + (isNaN(v) ? 0 : v);
        }, 0);
        var avgAchievement = (totalIndicators > 0 ? (sumAchievement / totalIndicators).toFixed(2) : '0');

        function renderMonthlyInput(row, field) {
            var val = (row[field] !== undefined && row[field] !== null) ? String(row[field]) : '';
            return '<input type="number" step="any" class="monthly-target-input" ' +
                'data-id="' + row.id + '" data-field="' + field + '" ' +
                'value="' + escapeHtml(val) + '" ' +
                'title="回车或失焦自动保存" ' +
                'style="width:72px;padding:3px 6px;border:1.5px solid #bbdefb;border-radius:4px;font-size:13px;text-align:center;background:#f0f8ff;outline:none;">';
        }

        var tableRows = rows.map(function (row) {
            return '<tr>' +
                '<td class="fixed-col">' + row.id + '</td>' +
                '<td class="fixed-col">' + escapeHtml(row.indicatorType || row.indicator_type || '') + '</td>' +
                '<td class="fixed-col">' + escapeHtml(row.kpiName || row.kpi_name || '') + '</td>' +
                '<td class="fixed-col calc-col">' + escapeHtml(row.calculationFormula || row.calculation_formula || '') + '</td>' +
                '<td class="fixed-col">' + formatVal(row.weightMonthly || row.weight_monthly) + '</td>' +
                '<td class="fixed-col">' + formatVal(row.weightAnnual || row.weight_annual) + '</td>' +
                '<td class="fixed-col">' + formatVal(row.annualActualValue || row.annual_actual_value) + '</td>' +
                '<td>' + renderCell(row, 'annualBaselineValue', 'number') + '</td>' +
                '<td>' + renderCell(row, 'annualAchievementValue', 'number') + '</td>' +
                '<td>' + renderCell(row, 'annualChallengeValue', 'number') + '</td>' +
                '<td>' + renderMonthlyInput(row, 'monthlyBaselineValue') + '</td>' +
                '<td>' + renderMonthlyInput(row, 'monthlyAchievementValue') + '</td>' +
                '<td>' + renderMonthlyInput(row, 'monthlyChallengeValue') + '</td>' +
                '<td>' + renderCell(row, 'currentStatus') + '</td>' +
                '<td>' + renderCell(row, 'isCurrentMonthCompleted') + '</td>' +
                '<td>' + renderCell(row, 'difference', 'number') + '</td>' +
                '<td>' + renderCell(row, 'achievementRate') + '</td>' +
                '<td>' + renderCell(row, 'score', 'number') + '</td>' +
                '</tr>';
        }).join('');

        mainContent.innerHTML =
            '<div class="kpi-cards">' +
            '<div class="kpi-card"><div class="card-title">指标总数</div><div class="card-value">' + totalIndicators + '</div><div class="card-sub">个KPI指标</div></div>' +
            '<div class="kpi-card"><div class="card-title">平均达成率</div><div class="card-value">' + avgAchievement + '%</div><div class="card-sub">所有指标平均值</div></div>' +
            '<div class="kpi-card"><div class="card-title">总得分</div><div class="card-value">' + totalScore + '</div><div class="card-sub">所有指标自动汇总</div></div>' +
            '<div class="kpi-card"><div class="card-title">月度完成</div><div class="card-value">' + completedCount + '/' + totalIndicators + '</div><div class="card-sub">当月已完成指标</div></div>' +
            '</div>' +
            '<div class="toolbar"><div class="toolbar-left"></div>' +
            '<div class="toolbar-right"><button class="btn-export" id="exportBtn">导出CSV</button></div></div>' +
            '<div class="table-container kpi-table-wrap"><table class="data-table kpi-data-table"><thead>' +
            '<tr><th colspan="18" class="main-title">目标及当期完成值</th></tr>' +
            '<tr>' +
            '<th rowspan="2">序号</th>' +
            '<th rowspan="2">指标类型</th>' +
            '<th rowspan="2">数值型KPI名称</th>' +
            '<th rowspan="2">计算公式</th>' +
            '<th colspan="2">权重（X%）</th><th rowspan="2">' + prevYear + '年实际值</th>' +
            '<th colspan="3">年度目标值</th>' +
            '<th colspan="3" id="kpi-monthly-th" style="cursor:pointer;user-select:none;white-space:nowrap" title="点击可编辑此标题">' +
            escapeHtml(kpiMonthlyHeaderTitle) + ' <span style="font-size:10px;opacity:0.65;font-weight:400">✎</span></th>' +
            '<th rowspan="2">截止目前现状</th><th rowspan="2">当月是否完成</th><th rowspan="2">差异</th><th rowspan="2">达成率</th><th rowspan="2">得分</th>' +
            '</tr>' +
            '<tr>' +
            '<th>月度</th><th>年度</th>' +
            '<th>底线值</th><th>达成值</th><th>挑战值</th>' +
            '<th>底线值</th><th>月达成值</th><th>月挑战值</th>' +
            '</tr></thead><tbody>' + tableRows + '</tbody></table></div>';

        // 前4列水平冻结 + 前3行垂直冻结
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                applyKpiFreeze();
                setTimeout(applyKpiFreeze, 300);
            });
        });

        document.getElementById('exportBtn').addEventListener('click', exportCSV);

        document.getElementById('kpi-monthly-th').addEventListener('click', function (e) {
            e.stopPropagation();
            if (editingCell) finishEdit();
            var th = this;
            var oldTitle = kpiMonthlyHeaderTitle;
            th.innerHTML =
                '<input id="kpi-monthly-th-inp" type="text" value="' + escapeHtml(oldTitle) + '" ' +
                'style="width:90px;padding:2px 5px;font-size:13px;font-weight:bold;text-align:center;' +
                'border:2px solid #3f51b5;border-radius:3px;outline:none;color:#1a237e;">';
            var inp = document.getElementById('kpi-monthly-th-inp');
            inp.focus(); inp.select();

            function commitHeaderEdit() {
                var newTitle = inp.value.trim() || oldTitle;
                kpiMonthlyHeaderTitle = newTitle;
                localStorage.setItem('kpi_monthly_header', newTitle);
                th.innerHTML = escapeHtml(newTitle) +
                    ' <span style="font-size:10px;opacity:0.65;font-weight:400">✎</span>';
            }

            inp.addEventListener('blur', commitHeaderEdit);
            inp.addEventListener('keydown', function (e2) {
                if (e2.key === 'Enter')  { e2.preventDefault(); inp.blur(); }
                if (e2.key === 'Escape') {
                    e2.preventDefault();
                    th.innerHTML = escapeHtml(oldTitle) +
                        ' <span style="font-size:10px;opacity:0.65;font-weight:400">✎</span>';
                }
            });
        });
    }

    // ===== CSV Export =====
    function exportCSV() {
        var headers = ['序号', '指标类型', '数值型KPI名称', '计算公式', '权重-月度', '权重-年度',
            prevYear + '年实际值', '年度底线值', '年度达成值', '年度挑战值',
            '月底线值', '月达成值', '月挑战值', '截止目前现状', '当月是否完成', '差异', '达成率', '得分'];
        var csvRows = [headers.join(',')];
        rows.forEach(function (r) {
            csvRows.push([
                r.id,
                r.indicatorType || r.indicator_type || '',
                r.kpiName || r.kpi_name || '',
                (r.calculationFormula || r.calculation_formula || '').replace(/,/g, '，'),
                r.weightMonthly || r.weight_monthly || '',
                r.weightAnnual || r.weight_annual || '',
                r.annualActualValue || r.annual_actual_value || '',
                r.annualBaselineValue || r.annual_baseline_value || '',
                r.annualAchievementValue || r.annual_achievement_value || '',
                r.annualChallengeValue || r.annual_challenge_value || '',
                r.monthlyBaselineValue || r.monthly_baseline_value || '',
                r.monthlyAchievementValue || r.monthly_achievement_value || '',
                r.monthlyChallengeValue || r.monthly_challenge_value || '',
                r.currentStatus || r.current_status || '',
                r.isCurrentMonthCompleted || r.is_current_month_completed || '',
                r.difference || '',
                r.achievementRate || r.achievement_rate || '',
                r.score || ''
            ].map(function (v) { return v !== undefined && v !== null ? String(v) : ''; }).join(','));
        });
        var blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'KPI数据_' + yearMonth + '.csv'; a.click();
        URL.revokeObjectURL(url);
    }

    // ===== Promo Data Tab =====
    function renderPromoTab() {
        function val(v) { return (v !== undefined && v !== null && v !== '') ? String(v) : '-'; }

        var viewFields = ['jk_v', 'wh_v', 'dy_v', 'sp_v', 'xhs_v', 'qy_v', 'zb_v', 'zb_exposure'];
        var likeFields = ['jk_l', 'wh_l', 'dy_l', 'sp_l', 'xhs_l', 'zb_l'];

        function renderPromoCell(rowIdx, field, rawValue, cssClass) {
            cssClass = cssClass || '';
            var v = (rawValue !== undefined && rawValue !== null && rawValue !== '') ? String(rawValue) : '';
            var display = v === '' ? '<span class="placeholder">-</span>' : escapeHtml(v);
            if (editingPromoRow === rowIdx && editingPromoField === field) {
                return '<input type="text" value="' + escapeHtml(editValue) +
                    '" class="cell-input" data-promo-row="' + rowIdx + '" data-promo-field="' + field + '">';
            }
            return '<div class="editable-cell ' + cssClass + '" data-promo-row="' + rowIdx +
                '" data-promo-field="' + field + '" data-value="' + escapeHtml(v) + '">' + display + '</div>';
        }

        function actionButtons(rowIdx) {
            return '<button class="promo-row-btn promo-add-btn" data-promo-action="add" data-promo-row="' + rowIdx + '" title="在下方插入一行">+</button>' +
                '<button class="promo-row-btn promo-del-btn" data-promo-action="del" data-promo-row="' + rowIdx + '" title="删除此行">×</button>';
        }

        var numFields = ['jk_v','jk_l','wh_v','wh_l','dy_v','dy_l','sp_v','sp_l','xhs_v','xhs_l','qy_v','zb_v','zb_l','zb_exposure'];
        var gtSums = {};
        numFields.forEach(function(f) { gtSums[f] = 0; });
        promoData.forEach(function(r) {
            if (typeof r.id === 'number') {
                numFields.forEach(function(f) {
                    var n = parseInt(r[f]);
                    if (!isNaN(n)) gtSums[f] += n;
                });
            }
        });
        var gtFlow = 0;
        viewFields.forEach(function(f) { gtFlow += (gtSums[f] || 0); });
        var gtLikes = 0;
        likeFields.forEach(function(f) { gtLikes += (gtSums[f] || 0); });

        promoData.forEach(function(r) {
            if (r.isGrandTotal) {
                numFields.forEach(function(f) { r[f] = gtSums[f]; });
                delete r.__flow;
                delete r.__likes;
            }
        });

        var tableRows = promoData.map(function (row, rowIdx) {
            var isSum = row.isSummary;
            var flowTotal = 0;
            viewFields.forEach(function (f) { var n = parseInt(row[f]); if (!isNaN(n)) flowTotal += n; });
            var totalLikes = 0;
            likeFields.forEach(function (f) { var n = parseInt(row[f]); if (!isNaN(n)) totalLikes += n; });

            var rowClass = '';
            if (row.isGrandTotal) rowClass = ' class="promo-grand-total"';
            else if (row.isLegacy) rowClass = ' class="promo-legacy"';
            else if (isSum) rowClass = ' class="promo-summary"';

            var displayId = (typeof row.id === 'number') ? row.id : '';

            if (isSum) {
                if (row.isGrandTotal) {
                    return '<tr' + rowClass + '>' +
                        '<td></td><td></td>' +
                        '<td><strong>' + escapeHtml(row.theme) + '</strong></td>' +
                        '<td></td>' +
                        '<td><strong>' + val(row.jk_v) + '</strong></td>' +
                        '<td><strong>' + val(row.jk_l) + '</strong></td>' +
                        '<td><strong>' + val(row.wh_v) + '</strong></td>' +
                        '<td><strong>' + val(row.wh_l) + '</strong></td>' +
                        '<td><strong>' + val(row.dy_v) + '</strong></td>' +
                        '<td><strong>' + val(row.dy_l) + '</strong></td>' +
                        '<td><strong>' + val(row.sp_v) + '</strong></td>' +
                        '<td><strong>' + val(row.sp_l) + '</strong></td>' +
                        '<td><strong>' + val(row.xhs_v) + '</strong></td>' +
                        '<td><strong>' + val(row.xhs_l) + '</strong></td>' +
                        '<td><strong>' + val(row.qy_v) + '</strong></td>' +
                        '<td><strong>' + val(row.zb_v) + '</strong></td>' +
                        '<td><strong>' + val(row.zb_l) + '</strong></td>' +
                        '<td><strong>' + val(row.zb_exposure) + '</strong></td>' +
                        '<td><strong>' + val(gtFlow > 0 ? gtFlow : '') + '</strong></td>' +
                        '<td><strong>' + val(gtLikes > 0 ? gtLikes : '') + '</strong></td>' +
                        '<td class="promo-actions-cell">' + actionButtons(rowIdx) + '</td>' +
                        '</tr>';
                }
                return '<tr' + rowClass + '>' +
                    '<td></td><td></td>' +
                    '<td>' + renderPromoCell(rowIdx, 'theme', row.theme, 'summary-cell') + '</td>' +
                    '<td></td>' +
                    '<td>' + renderPromoCell(rowIdx, 'jk_v', row.jk_v, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'jk_l', row.jk_l, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'wh_v', row.wh_v, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'wh_l', row.wh_l, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'dy_v', row.dy_v, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'dy_l', row.dy_l, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'sp_v', row.sp_v, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'sp_l', row.sp_l, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'xhs_v', row.xhs_v, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'xhs_l', row.xhs_l, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'qy_v', row.qy_v, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'zb_v', row.zb_v, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'zb_l', row.zb_l, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, 'zb_exposure', row.zb_exposure, 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, '__flow', (row.__flow !== undefined && row.__flow !== '') ? row.__flow : (flowTotal > 0 ? flowTotal : (row.isLegacy ? 0 : '')), 'summary-cell') + '</td>' +
                    '<td>' + renderPromoCell(rowIdx, '__likes', (row.__likes !== undefined && row.__likes !== '') ? row.__likes : (totalLikes > 0 ? totalLikes : (row.isLegacy ? 0 : '')), 'summary-cell') + '</td>' +
                    '<td class="promo-actions-cell">' + actionButtons(rowIdx) + '</td>' +
                    '</tr>';
            }

            return '<tr' + rowClass + '>' +
                '<td class="promo-seq-cell"><span class="promo-seq-num" data-promo-action="add" data-promo-row="' + rowIdx + '" title="点击序号在下方插入新行">' + displayId + '</span>' + actionButtons(rowIdx) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'date', row.date) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'theme', row.theme) + '</td>' +
                '<td class="title-col">' + renderPromoCell(rowIdx, 'title', row.title) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'jk_v', row.jk_v) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'jk_l', row.jk_l) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'wh_v', row.wh_v) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'wh_l', row.wh_l) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'dy_v', row.dy_v) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'dy_l', row.dy_l) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'sp_v', row.sp_v) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'sp_l', row.sp_l) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'xhs_v', row.xhs_v) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'xhs_l', row.xhs_l) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'qy_v', row.qy_v) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'zb_v', row.zb_v) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'zb_l', row.zb_l) + '</td>' +
                '<td>' + renderPromoCell(rowIdx, 'zb_exposure', row.zb_exposure) + '</td>' +
                '<td><strong>' + val(flowTotal > 0 ? flowTotal : '') + '</strong></td>' +
                '<td>' + val(totalLikes > 0 ? totalLikes : '') + '</td>' +
                '<td class="promo-actions-cell">' + actionButtons(rowIdx) + '</td>' +
                '</tr>';
        }).join('');

        var dataRows = promoData.filter(function (r) { return typeof r.id === 'number'; });
        var totalFlow = 0;
        var totalLikesAll = 0;
        dataRows.forEach(function (row) {
            viewFields.forEach(function (f) { var n = parseInt(row[f]); if (!isNaN(n)) totalFlow += n; });
            likeFields.forEach(function (f) { var n = parseInt(row[f]); if (!isNaN(n)) totalLikesAll += n; });
        });

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">企宣汇总数据</h2>' +
            '<div class="kpi-cards">' +
            '<div class="kpi-card"><div class="card-title">宣传总数</div><div class="card-value">' + dataRows.length + '</div><div class="card-sub">条企宣记录</div></div>' +
            '<div class="kpi-card"><div class="card-title">总流量</div><div class="card-value">' + totalFlow.toLocaleString() + '</div><div class="card-sub">各渠道浏览量汇总</div></div>' +
            '<div class="kpi-card"><div class="card-title">总点赞</div><div class="card-value">' + totalLikesAll.toLocaleString() + '</div><div class="card-sub">所有渠道点赞汇总</div></div>' +
            '</div>' +
            '<div class="toolbar"><div class="toolbar-left"><button class="btn-export" id="addPromoRowBtn">+ 新增行</button>' +
            '<button class="btn-export" id="backHomeBtn" style="margin-left:8px">返回首页</button></div>' +
            '<div class="toolbar-right"><button class="btn-export" id="exportPromoBtn">导出CSV</button></div></div>' +
            '<div class="table-container promo-wrap"><table class="data-table promo-table" id="promoTable"><thead>' +
            '<tr><th colspan="21" class="main-title">企宣汇总数据</th></tr>' +
            '<tr>' +
            '<th rowspan="2">序号</th><th rowspan="2">日期</th><th rowspan="2">宣传主题</th><th rowspan="2">标题</th>' +
            '<th colspan="2">金牌快讯<br>（软文）</th>' +
            '<th colspan="2">文化金牌<br>（软文）</th>' +
            '<th colspan="2">抖音</th>' +
            '<th colspan="2">视频号/<br>公众号</th>' +
            '<th colspan="2">小红书</th>' +
            '<th rowspan="2">全员群<br>浏览量</th>' +
            '<th colspan="3">直播</th>' +
            '<th rowspan="2">流量合计</th>' +
            '<th rowspan="2">点赞量<br>合计</th>' +
            '<th rowspan="2" class="promo-actions-header">操作</th>' +
            '</tr>' +
            '<tr>' +
            '<th>浏览量</th><th>点赞量</th>' +
            '<th>浏览量</th><th>点赞量</th>' +
            '<th>浏览量</th><th>点赞量</th>' +
            '<th>浏览量</th><th>点赞量</th>' +
            '<th>浏览量</th><th>点赞量</th>' +
            '<th>浏览量</th><th>点赞量</th><th>曝光人数</th>' +
            '</tr>' +
            '</thead><tbody>' + tableRows + '</tbody></table></div>' +
            '<p class="promo-note">备注：截止4月25日，2026年4月已完成15个视频，4篇文案，均已正常宣发至各媒体口</p>' +
            '</div>';

        // 动态计算前3行冻结的 top 偏移，保证多行表头各行依次叠加
        requestAnimationFrame(function () {
            var tbl = mainContent.querySelector('.promo-table');
            if (!tbl) return;
            var theadRows = tbl.querySelectorAll('thead tr');
            var cumTop = 0;
            theadRows.forEach(function (row) {
                row.querySelectorAll('th').forEach(function (th) { th.style.top = cumTop + 'px'; });
                cumTop += row.offsetHeight;
            });
        });

        document.getElementById('promoTable').addEventListener('click', function (e) {
            var actionEl = e.target.closest('[data-promo-action]');
            if (!actionEl) return;
            if (e.target.closest('.editable-cell') || e.target.closest('.cell-input')) return;
            e.stopPropagation();
            var action = actionEl.dataset.promoAction;
            var rowIdx = parseInt(actionEl.dataset.promoRow);
            if (isNaN(rowIdx) || rowIdx >= promoData.length) return;

            if (action === 'del') {
                if (!confirm('确定删除第 ' + promoData[rowIdx].id + ' 行吗？')) return;
                if (editingPromoRow === rowIdx) cancelEditPromo();
                promoData.splice(rowIdx, 1);
                savePromoDataAsync();
                renderPromoTab();
            } else if (action === 'add') {
                var maxNum = 0;
                promoData.forEach(function (r) { if (typeof r.id === 'number' && r.id > maxNum) maxNum = r.id; });
                var newRow = { id: maxNum + 1, date: '', theme: '', title: '', jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: '', dy_l: '', sp_v: '', sp_l: '', xhs_v: '', xhs_l: '', qy_v: '', zb_v: '', zb_l: '', zb_exposure: '' };
                promoData.splice(rowIdx + 1, 0, newRow);
                savePromoDataAsync();
                renderPromoTab();
            }
        });

        document.getElementById('addPromoRowBtn').addEventListener('click', function () {
            var maxNum = 0;
            promoData.forEach(function (r) { if (typeof r.id === 'number' && r.id > maxNum) maxNum = r.id; });
            var newRow = { id: maxNum + 1, date: '', theme: '', title: '', jk_v: '', jk_l: '', wh_v: '', wh_l: '', dy_v: '', dy_l: '', sp_v: '', sp_l: '', xhs_v: '', xhs_l: '', qy_v: '', zb_v: '', zb_l: '', zb_exposure: '' };
            var insertAt = promoData.length;
            for (var i = promoData.length - 1; i >= 0; i--) {
                if (typeof promoData[i].id === 'number') { insertAt = i + 1; break; }
            }
            promoData.splice(insertAt, 0, newRow);
            savePromoDataAsync();
            renderPromoTab();
        });

        document.getElementById('backHomeBtn').addEventListener('click', function () {
            currentTab = 'data';
            currentCategory = '01 指标信息';
            sidebarItems.forEach(function (s) { s.classList.remove('active'); });
            var dataItem = document.querySelector('.sidebar-item[data-tab="data"]');
            if (dataItem) dataItem.classList.add('active');
            breadcrumbCat.textContent = '01 指标信息';
            breadcrumbTab.textContent = '数据展示';
            render();
        });

        document.getElementById('exportPromoBtn').addEventListener('click', function () {
            var headers = ['序号','日期','宣传主题','标题',
                '金牌快讯(软文)浏览量','金牌快讯(软文)点赞量',
                '文化金牌(软文)浏览量','文化金牌(软文)点赞量',
                '抖音浏览量','抖音点赞量',
                '视频号/公众号浏览量','视频号/公众号点赞量',
                '小红书浏览量','小红书点赞量',
                '全员群浏览量','直播浏览量','直播点赞量','直播曝光人数','流量合计','点赞量合计'];
            var csvRows = [headers.join(',')];
            promoData.forEach(function (r) {
                if (r.isLegacy) return;
                var ft = 0;
                viewFields.forEach(function (f) { var n = parseInt(r[f]); if (!isNaN(n)) ft += n; });
                var tl = 0;
                likeFields.forEach(function (f) { var n = parseInt(r[f]); if (!isNaN(n)) tl += n; });
                var displayId = typeof r.id === 'number' ? r.id : '';
                csvRows.push([
                    displayId, r.date || '', r.theme || '', (r.title || '').replace(/,/g, '，'),
                    r.jk_v || '', r.jk_l || '', r.wh_v || '', r.wh_l || '',
                    r.dy_v || '', r.dy_l || '', r.sp_v || '', r.sp_l || '',
                    r.xhs_v || '', r.xhs_l || '', r.qy_v || '',
                    r.zb_v || '', r.zb_l || '', r.zb_exposure || '',
                    (ft > 0 ? ft : ''), (tl > 0 ? tl : '')
                ].join(','));
            });
            var blob = new Blob(['﻿' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url; a.download = '企宣汇总数据_' + yearMonth + '.csv'; a.click();
            URL.revokeObjectURL(url);
        });
    }

    // ===== Promo cell editing =====
    function startEditPromo(rowIdx, field, currentValue) {
        if (editingCell) finishEdit();
        if (editingQCell) finishEditQ();
        if (editingPromoRow >= 0) finishEditPromo();
        editingPromoRow = rowIdx;
        editingPromoField = field;
        editValue = currentValue !== undefined && currentValue !== null ? String(currentValue) : '';
        renderPromoTab();
        var input = document.querySelector('.cell-input');
        if (input) { input.focus(); input.select(); }
    }

    function finishEditPromo() {
        if (editingPromoRow < 0) return;
        var rowIdx = editingPromoRow;
        var field = editingPromoField;
        if (rowIdx < promoData.length) {
            promoData[rowIdx][field] = editValue;
        }
        editingPromoRow = -1;
        editingPromoField = '';
        savePromoDataAsync();
        renderPromoTab();
    }

    function cancelEditPromo() {
        editingPromoRow = -1;
        editingPromoField = '';
    }

    // ===== Quality Monthly Tab =====
    function renderQualityMonthlyTab() {
        renderQualityPage('quality-monthly', '基地品质月报');
    }

    // ===== Quality Weekly Tab =====
    function renderQualityWeeklyTab() {
        var title = weeklyPageNames[currentTab] || '基地品质周报';
        renderQualityPage(currentTab, title);
    }

    // ===== Quality Meeting Tab =====
    var meetingEditableFrom = { 'quality-meeting-6': 2, 'quality-meeting-7': 2, 'quality-meeting-8': 2, 'quality-meeting-10': 1 };
    function renderQualityMeetingTab() {
        var title = meetingPageNames[currentTab] || '基地品质周例会报告';
        if (currentTab === 'quality-meeting-7') {
            renderQualityMeeting7();
        } else if (currentTab === 'quality-meeting-8') {
            renderQualityMeeting8();
        } else if (currentTab === 'quality-meeting-9') {
            renderQualityMeeting9();
        } else {
            renderQualityPage(currentTab, title, meetingEditableFrom[currentTab]);
        }
    }

    // ===== 拆包合格率专用渲染（quality-meeting-7）=====
    // col1（项目）填充式合并；第1月汇总~年度汇总 及 日期1~4 数值转百分比
    // 日期1~4 的第0行存放日期字符串（如 4.21-4.30），formatPct 对非纯数字自动返回 null
    async function renderQualityMeeting7() {
        var pageKey = 'quality-meeting-7';
        var title = '拆包合格率';
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
            '<div class="loading">加载数据中...</div></div>';
        try {
            var record = await api.fetchQualityByPage(pageKey);
            if (!record || !record.rows || record.rows.length === 0) {
                mainContent.innerHTML =
                    '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                    '<div class="empty">暂无数据</div></div>';
                return;
            }
            var headers = record.headers || [];
            var columns = record.columns || [];
            var rows    = record.rows    || [];

            currentQualityRows    = rows;
            currentQualityColumns = columns;
            currentQualityPageKey = pageKey;
            editingQPageKey       = pageKey;

            // col1（项目）填充式 rowspan："拆包合格率"向下覆盖空白行
            var col1Spans = calcFillDownRowspans(rows, columns[1]);

            // 需要百分比展示的列标题集合
            var pctSet = {
                '第1月汇总':1,'第2月汇总':1,'第3月汇总':1,'第4月汇总':1,
                '第5月汇总':1,'第6月汇总':1,'第7月汇总':1,'第8月汇总':1,
                '第9月汇总':1,'第10月汇总':1,'第11月汇总':1,'第12月汇总':1,
                '年度汇总':1,'日期1':1,'日期2':1,'日期3':1,'日期4':1
            };

            var html = '<div class="table-container meeting-table-container">' +
                '<table class="data-table quality-table meeting-table"><thead>' +
                '<tr><th colspan="' + (headers.length || 1) + '" class="main-title">' +
                escapeHtml(title) + ' — 品质数据分析</th></tr><tr>';
            for (var i = 0; i < headers.length; i++) {
                html += '<th>' + escapeHtml(String(headers[i] || '')) + '</th>';
            }
            html += '</tr></thead><tbody>';

            for (var ri = 0; ri < rows.length; ri++) {
                var row = rows[ri];
                html += '<tr>';
                for (var ci = 0; ci < columns.length; ci++) {
                    var colName = columns[ci];
                    var rawVal  = row[colName];
                    var val     = (rawVal !== undefined && rawVal !== null) ? String(rawVal) : '';
                    var display = escapeHtml(val);

                    if (ci === 0) {
                        html += '<td style="white-space:nowrap;font-weight:600">' + display + '</td>';
                    } else if (ci === 1) {
                        if (col1Spans[ri] === 0) continue;
                        var rs     = col1Spans[ri];
                        var rsAttr = rs > 1 ? ' rowspan="' + rs + '"' : '';
                        html += '<td' + rsAttr +
                            ' style="text-align:center;font-weight:600;vertical-align:middle;white-space:nowrap">' +
                            display + '</td>';
                    } else {
                        var isEdit = editingQCell &&
                            editingQCell.rowIdx === ri &&
                            editingQCell.colName === colName;
                        if (isEdit) {
                            html += '<td><input type="text" value="' + escapeHtml(editValue) +
                                '" class="cell-input" data-col="' + escapeHtml(colName) +
                                '" data-row="' + ri + '"></td>';
                        } else {
                            var hdrName = headers[ci] ? String(headers[ci]) : '';
                            var pctVal  = pctSet[hdrName] ? formatPct(val) : null;
                            var disp;
                            if (pctVal !== null) {
                                disp = escapeHtml(pctVal);
                            } else if (hdrName === '趋势' && val !== '') {
                                var chunks7 = [];
                                for (var bi7 = 0; bi7 < val.length; bi7 += 18) {
                                    chunks7.push(escapeHtml(val.substring(bi7, bi7 + 18)));
                                }
                                disp = chunks7.join('<br>');
                            } else if (hdrName === '分析' && val !== '') {
                                var chunks7a = [];
                                for (var bi7a = 0; bi7a < val.length; bi7a += 16) {
                                    chunks7a.push(escapeHtml(val.substring(bi7a, bi7a + 16)));
                                }
                                disp = chunks7a.join('<br>');
                            } else {
                                disp = display || '<span class="placeholder">-</span>';
                            }
                            var tdSty7 = (hdrName === '趋势' || hdrName === '分析')
                                ? ' style="min-width:150px;max-width:280px;white-space:normal"' : '';
                            html += '<td' + tdSty7 + '><div class="editable-cell" data-row="' + ri +
                                '" data-col="' + escapeHtml(colName) +
                                '" data-value="' + escapeHtml(val) + '">' + disp + '</div></td>';
                        }
                    }
                }
                html += '</tr>';
            }
            html += '</tbody></table></div>';

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<p style="font-size:12px;color:#888;margin-bottom:8px">点击单元格可编辑数据</p>' +
                html + '</div>';
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    applyMeetingFreeze(4);
                    setTimeout(function () { applyMeetingFreeze(4); }, 300);
                });
            });
        } catch (err) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    // ===== 试装合格率专用渲染（quality-meeting-8）=====
    // col1（项目）填充式合并居中；当月目标~日期3 数值转百分比显示
    async function renderQualityMeeting8() {
        var pageKey = 'quality-meeting-8';
        var title = '试装合格率';
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
            '<div class="loading">加载数据中...</div></div>';
        try {
            var record = await api.fetchQualityByPage(pageKey);
            if (!record || !record.rows || record.rows.length === 0) {
                mainContent.innerHTML =
                    '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                    '<div class="empty">暂无数据</div></div>';
                return;
            }
            var headers = record.headers || [];
            var columns = record.columns || [];
            var rows    = record.rows    || [];

            currentQualityRows    = rows;
            currentQualityColumns = columns;
            currentQualityPageKey = pageKey;
            editingQPageKey       = pageKey;

            // col1（项目）填充式 rowspan："试装合格率"向下覆盖所有空白行
            var col1Spans = calcFillDownRowspans(rows, columns[1]);

            // 需要百分比展示的列标题集合
            var pctSet = {
                '当月目标':1,'第1月':1,'第2月':1,'第3月':1,'第4月':1,'第5月':1,'第6月':1,
                '第7月':1,'第8月':1,'第9月':1,'第10月':1,'第11月':1,'第12月':1,
                '年度合计':1,'日期1':1,'日期2':1,'日期3':1
            };

            var html = '<div class="table-container meeting-table-container">' +
                '<table class="data-table quality-table meeting-table"><thead>' +
                '<tr><th colspan="' + (headers.length || 1) + '" class="main-title">' +
                escapeHtml(title) + ' — 品质数据分析</th></tr><tr>';
            for (var i = 0; i < headers.length; i++) {
                html += '<th>' + escapeHtml(String(headers[i] || '')) + '</th>';
            }
            html += '</tr></thead><tbody>';

            for (var ri = 0; ri < rows.length; ri++) {
                var row = rows[ri];
                html += '<tr>';
                for (var ci = 0; ci < columns.length; ci++) {
                    var colName = columns[ci];
                    var rawVal  = row[colName];
                    var val     = (rawVal !== undefined && rawVal !== null) ? String(rawVal) : '';
                    var display = escapeHtml(val);

                    if (ci === 0) {
                        // 课室列：不可编辑
                        html += '<td style="white-space:nowrap;font-weight:600">' + display + '</td>';
                    } else if (ci === 1) {
                        // 项目列：填充式 rowspan，不可编辑
                        if (col1Spans[ri] === 0) continue;
                        var rs     = col1Spans[ri];
                        var rsAttr = rs > 1 ? ' rowspan="' + rs + '"' : '';
                        html += '<td' + rsAttr +
                            ' style="text-align:center;font-weight:600;vertical-align:middle;white-space:nowrap">' +
                            display + '</td>';
                    } else {
                        // 可编辑列
                        var isEdit = editingQCell &&
                            editingQCell.rowIdx === ri &&
                            editingQCell.colName === colName;
                        if (isEdit) {
                            html += '<td><input type="text" value="' + escapeHtml(editValue) +
                                '" class="cell-input" data-col="' + escapeHtml(colName) +
                                '" data-row="' + ri + '"></td>';
                        } else {
                            var hdrName = headers[ci] ? String(headers[ci]) : '';
                            var pctVal  = pctSet[hdrName] ? formatPct(val) : null;
                            var disp    = pctVal !== null ? escapeHtml(pctVal)
                                : (display || '<span class="placeholder">-</span>');
                            html += '<td><div class="editable-cell" data-row="' + ri +
                                '" data-col="' + escapeHtml(colName) +
                                '" data-value="' + escapeHtml(val) + '">' + disp + '</div></td>';
                        }
                    }
                }
                html += '</tr>';
            }
            html += '</tbody></table></div>';

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<p style="font-size:12px;color:#888;margin-bottom:8px">点击单元格可编辑数据</p>' +
                html + '</div>';
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    applyMeetingFreeze(4);
                    setTimeout(function () { applyMeetingFreeze(4); }, 300);
                });
            });
        } catch (err) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    // 第一列"填充式"rowspan：非空值向下延伸直到下一个非空值
    function calcFillDownRowspans(rows, colName) {
        var spans = new Array(rows.length).fill(1);
        var i = 0;
        while (i < rows.length) {
            var val = String(rows[i][colName] || '').trim();
            if (val === '') { i++; continue; }
            var span = 1, j = i + 1;
            while (j < rows.length && String(rows[j][colName] || '').trim() === '') {
                span++; j++;
            }
            spans[i] = span;
            for (var k = i + 1; k < j; k++) spans[k] = 0;
            i = j;
        }
        return spans;
    }

    // ===== 制造改善汇报专用渲染（quality-meeting-9）=====
    // 厂部列（col0）填充式合并居中；目标~责任人（col2~8）可编辑
    async function renderQualityMeeting9() {
        var pageKey = 'quality-meeting-9';
        var title = '制造改善汇报';
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
            '<div class="loading">加载数据中...</div></div>';
        try {
            var record = await api.fetchQualityByPage(pageKey);
            if (!record || !record.rows || record.rows.length === 0) {
                mainContent.innerHTML =
                    '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                    '<div class="empty">暂无数据</div></div>';
                return;
            }
            var headers = record.headers || [];
            var columns = record.columns || [];
            var rows    = record.rows    || [];

            currentQualityRows    = rows;
            currentQualityColumns = columns;
            currentQualityPageKey = pageKey;
            editingQPageKey       = pageKey;

            var col0Name  = columns[0];
            var col0Spans = calcFillDownRowspans(rows, col0Name);

            var html = '<div class="table-container meeting-table-container">' +
                '<table class="data-table quality-table meeting-table"><thead>' +
                '<tr><th colspan="' + (headers.length || 1) + '" class="main-title">' +
                escapeHtml(title) + ' — 品质数据分析</th></tr><tr>';
            for (var i = 0; i < headers.length; i++) {
                html += '<th>' + escapeHtml(String(headers[i] || '')) + '</th>';
            }
            html += '</tr></thead><tbody>';

            for (var ri = 0; ri < rows.length; ri++) {
                var row = rows[ri];
                html += '<tr>';
                for (var ci = 0; ci < columns.length; ci++) {
                    var colName = columns[ci];
                    var rawVal  = row[colName];
                    var val     = (rawVal !== undefined && rawVal !== null) ? String(rawVal) : '';
                    var display = escapeHtml(val);

                    if (ci === 0) {
                        // 厂部：填充式 rowspan，不可编辑
                        if (col0Spans[ri] === 0) continue;
                        var rs     = col0Spans[ri];
                        var rsAttr = rs > 1 ? ' rowspan="' + rs + '"' : '';
                        html += '<td' + rsAttr +
                            ' style="text-align:center;font-weight:600;vertical-align:middle;white-space:nowrap">' +
                            display + '</td>';
                    } else if (ci === 1) {
                        // 未达标项目：不可编辑
                        html += '<td style="white-space:pre-wrap">' + display + '</td>';
                    } else {
                        // 目标 ~ 责任人：可编辑
                        var isEdit = editingQCell &&
                            editingQCell.rowIdx === ri &&
                            editingQCell.colName === colName;
                        if (isEdit) {
                            html += '<td><input type="text" value="' + escapeHtml(editValue) +
                                '" class="cell-input" data-col="' + escapeHtml(colName) +
                                '" data-row="' + ri + '"></td>';
                        } else {
                            // 目标、上周达成、本周实际达成 三列数值转百分比展示
                            var pctCols = { '目标': 1, '上周达成': 1, '本周实际达成': 1 };
                            var hdrName = headers[ci] ? String(headers[ci]) : '';
                            var pctVal  = pctCols[hdrName] ? formatPct(val) : null;
                            var disp;
                            if (pctVal !== null) {
                                disp = escapeHtml(pctVal);
                            } else if (hdrName === '偏差分析' && val !== '') {
                                // 每超过25字插入 <br> 换行（显示用，编辑仍还原原文）
                                var chunks9 = [];
                                for (var bi = 0; bi < val.length; bi += 25) {
                                    chunks9.push(escapeHtml(val.substring(bi, bi + 25)));
                                }
                                disp = chunks9.join('<br>');
                            } else {
                                disp = display || '<span class="placeholder">-</span>';
                            }
                            var tdSty9 = hdrName === '偏差分析'
                                ? ' style="min-width:150px;max-width:280px;white-space:normal"' : '';
                            html += '<td' + tdSty9 + '><div class="editable-cell" data-row="' + ri +
                                '" data-col="' + escapeHtml(colName) +
                                '" data-value="' + escapeHtml(val) + '">' + disp + '</div></td>';
                        }
                    }
                }
                html += '</tr>';
            }
            html += '</tbody></table></div>';

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<p style="font-size:12px;color:#888;margin-bottom:8px">点击单元格可编辑数据</p>' +
                html + '</div>';
        } catch (err) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    // ===== Quality QJY Tab (品质管理部-周经营会) =====
    // editable column start indices per page (0 = all columns editable)
    var qjyEditableFrom = {
        'quality-qjy-1': 3,
        'quality-qjy-2': 3,
        'quality-qjy-3': 0,
        'quality-qjy-4': 1
    };
    function renderQualityQjyTab() {
        if (currentTab === 'quality-qjy-1') {
            renderQjyZhibiaoPage();
        } else {
            var title = qjyPageNames[currentTab] || '品质管理部-周经营会';
            renderQualityPage(currentTab, title, qjyEditableFrom[currentTab]);
        }
    }

    async function renderQjyZhibiaoPage() {
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">指标</h2>' +
            '<div class="loading">加载数据中...</div></div>';
        try {
            var record = await api.fetchQualityByPage('quality-qjy-1');
            if (!record || !record.rows || record.rows.length === 0) {
                mainContent.innerHTML =
                    '<div class="promo-tab"><h2 class="page-title">指标</h2>' +
                    '<div class="empty">暂无数据</div></div>';
                return;
            }
            var headers = record.headers;
            var columns = record.columns;
            var dataRows = record.rows;

            // Register state for inline editing
            currentQualityRows = dataRows;
            currentQualityColumns = columns;
            currentQualityPageKey = 'quality-qjy-1';
            editingQPageKey = 'quality-qjy-1';

            // Columns whose values are rates stored as decimals (multiply ×100 for display)
            var pctCols = new Set(['占比','年目标','年月目标','v_1月','v_2月','v_3月','v_4月',
                                   '年累计','周1','周2','周3','周4','达成率','差异']);

            function fmtCell(colName, rawVal) {
                if (rawVal === null || rawVal === undefined || rawVal === '') return { text: '', style: '' };
                var num = parseFloat(rawVal);
                if (!isNaN(num) && isFinite(num)) {
                    if (pctCols.has(colName) && Math.abs(num) <= 2) {
                        var pctStr = (num * 100).toFixed(2) + '%';
                        var color = '';
                        if (colName === '达成率') {
                            color = num >= 1 ? 'color:#137333;font-weight:600'
                                             : 'color:#c5221f;font-weight:600';
                        }
                        return { text: pctStr, style: 'text-align:right;' + color };
                    }
                    var disp = Number.isInteger(num) ? String(num) : parseFloat(num.toFixed(4)).toString();
                    return { text: disp, style: 'text-align:right' };
                }
                var txt = String(rawVal);
                var sty = '';
                if (colName === '是否完成') {
                    sty = txt === '是'
                        ? 'background:#e6f4ea;color:#137333;font-weight:600;text-align:center'
                        : 'background:#fce8e6;color:#c5221f;font-weight:600;text-align:center';
                } else if (colName === '环比趋势') {
                    sty = txt.indexOf('下降') !== -1 ? 'color:#137333' : 'color:#c5221f';
                }
                return { text: txt, style: sty };
            }

            var tableHtml =
                '<div class="table-container"><table class="data-table quality-table"><thead>' +
                '<tr><th colspan="' + headers.length + '" class="main-title">品质管理部 — 指标一览</th></tr><tr>';
            for (var hi = 0; hi < headers.length; hi++) {
                tableHtml += '<th>' + escapeHtml(String(headers[hi] || '')) + '</th>';
            }
            tableHtml += '</tr></thead><tbody>';

            var EDITABLE_FROM = 3; // 占比 and onwards are editable
            for (var di = 0; di < dataRows.length; di++) {
                var rowObj = dataRows[di];
                tableHtml += '<tr>';
                for (var ci = 0; ci < columns.length; ci++) {
                    var colName = columns[ci];
                    var rawVal = rowObj[colName];
                    var fmt = fmtCell(colName, rawVal);
                    var styleAttr = fmt.style ? ' style="' + fmt.style + '"' : '';
                    if (ci >= EDITABLE_FROM) {
                        var rawStr = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
                        var isEditingCell = editingQCell && editingQCell.rowIdx === di && editingQCell.colName === colName;
                        if (isEditingCell) {
                            tableHtml += '<td' + styleAttr + '><input type="text" value="' +
                                escapeHtml(editValue) + '" class="cell-input" data-col="' + colName +
                                '" data-row="' + di + '"></td>';
                        } else {
                            tableHtml += '<td' + styleAttr + '><div class="editable-cell" data-row="' +
                                di + '" data-col="' + colName + '" data-value="' + escapeHtml(rawStr) + '">' +
                                escapeHtml(fmt.text) + '</div></td>';
                        }
                    } else {
                        tableHtml += '<td' + styleAttr + '>' + escapeHtml(fmt.text) + '</td>';
                    }
                }
                tableHtml += '</tr>';
            }
            tableHtml += '</tbody></table></div>';

            var updatedTime = record.updatedAt || '';
            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">指标</h2>' +
                '<div class="kpi-cards">' +
                '<div class="kpi-card"><div class="card-title">指标行数</div><div class="card-value">' + dataRows.length + '</div><div class="card-sub">品质指标</div></div>' +
                '<div class="kpi-card"><div class="card-title">数据列数</div><div class="card-value">' + headers.length + '</div><div class="card-sub">字段数</div></div>' +
                '<div class="kpi-card"><div class="card-title">最新更新</div><div class="card-value" style="font-size:14px">' + escapeHtml(updatedTime) + '</div><div class="card-sub">数据更新时间</div></div>' +
                '</div>' +
                '<div class="toolbar"><div class="toolbar-left"></div>' +
                '<div class="toolbar-right"><button class="btn-export" id="zhibiaoExportBtn">导出CSV</button></div></div>' +
                tableHtml + '</div>';

            var expBtn = document.getElementById('zhibiaoExportBtn');
            if (expBtn) {
                expBtn.addEventListener('click', function () {
                    exportQualityCSV('指标', headers, columns, dataRows);
                });
            }
        } catch (err) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">指标</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    // Reload a quality page after edit error
    async function loadQualityPage(pageKey) {
        api.qualityLoaded[pageKey] = false;
        if (pageKey === 'quality-qjy-1') { renderQjyZhibiaoPage(); return; }
        var title = weeklyPageNames[pageKey] || meetingPageNames[pageKey] || qjyPageNames[pageKey] || pageKey;
        var editFrom = meetingEditableFrom[pageKey] !== undefined
            ? meetingEditableFrom[pageKey]
            : qjyEditableFrom[pageKey];
        renderQualityPage(pageKey, title, editFrom);
    }

    // ===== Shared quality page renderer =====
    async function renderQualityPage(pageKey, title, editableFromColIdx, options) {
        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
            '<div class="loading">加载数据中...</div>' +
            '</div>';

        try {
            var record = await api.fetchQualityByPage(pageKey);
            if (!record || !record.rows || record.rows.length === 0) {
                mainContent.innerHTML =
                    '<div class="promo-tab">' +
                    '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                    '<div class="empty">暂无数据</div>' +
                    '</div>';
                return;
            }

            var headers = record.headers || [];
            var columns = record.columns || [];
            var dataRows = record.rows || [];

            if (headers.length === 0 || dataRows.length === 0) {
                mainContent.innerHTML =
                    '<div class="promo-tab">' +
                    '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                    '<div class="empty">暂无数据</div>' +
                    '</div>';
                return;
            }

            // Store for editing and column management
            currentQualityRows = dataRows;
            currentQualityColumns = columns;
            currentQualityPageKey = pageKey;
            currentQualityHeaders = headers;
            editingQPageKey = pageKey;

            // Summary cards
            var totalRows = dataRows.length;
            var totalCols = headers.length;
            var dataCols = 0;
            for (var i = 0; i < headers.length; i++) {
                if (typeof headers[i] === 'string' && headers[i].indexOf('-') !== -1 && /\d/.test(headers[i])) {
                    dataCols++;
                }
            }

            // Build table HTML
            var isMeetingPage = pageKey.startsWith('quality-meeting-');
            var isWeeklyPage  = pageKey.startsWith('quality-weekly-');
            var containerCls = isMeetingPage ? 'table-container meeting-table-container'
                             : isWeeklyPage  ? 'table-container weekly-table-container'
                             : 'table-container';
            var tableCls = isMeetingPage ? 'data-table quality-table meeting-table'
                         : isWeeklyPage  ? 'data-table quality-table quality-weekly-table'
                         : 'data-table quality-table';
            var tableHtml = '<div class="' + containerCls + '"><table class="' + tableCls + '"><thead>';

            // Title row
            tableHtml += '<tr><th colspan="' + headers.length + '" class="main-title">' +
                escapeHtml(title) + ' — 品质数据分析</th></tr>';

            // Transform date-range headers to "第N周(original)" format
            var dateRangeRegex = /^\d{1,2}\.\d{1,2}-\d{1,2}\.\d{1,2}$/;
            var weekNum = 0;
            var displayHeaders = [];
            for (var hi = 0; hi < headers.length; hi++) {
                var rawHeader = String(headers[hi] !== undefined && headers[hi] !== null ? headers[hi] : '');
                if (dateRangeRegex.test(rawHeader)) {
                    weekNum++;
                    displayHeaders.push('第' + weekNum + '周(' + rawHeader + ')');
                } else {
                    displayHeaders.push(rawHeader);
                }
            }

            // columnMgmtFromIdx: columns at or after this index show rename/add/delete buttons
            var columnMgmtFromIdx = (options && options.columnMgmtFromIdx !== undefined) ? options.columnMgmtFromIdx : -1;
            currentQualityColMgmtIdx = columnMgmtFromIdx;

            // Header row
            tableHtml += '<tr>';
            for (var hi = 0; hi < displayHeaders.length; hi++) {
                if (columnMgmtFromIdx >= 0 && hi >= columnMgmtFromIdx) {
                    var hdrTxt = escapeHtml(displayHeaders[hi]);
                    tableHtml += '<th class="q-col-mgmt-th" style="white-space:nowrap">' +
                        '<div class="q-hdr-editable" data-col-idx="' + hi + '" data-value="' + hdrTxt + '" ' +
                        'style="cursor:pointer;display:block;margin-bottom:3px" title="点击编辑列名">' +
                        hdrTxt + ' ✎</div>' +
                        '<div style="display:flex;gap:2px;justify-content:center">' +
                        '<button class="q-insert-col-btn" data-after="' + hi + '" ' +
                        'style="padding:1px 5px;background:#4caf50;color:#fff;border:none;border-radius:2px;cursor:pointer;font-size:10px;line-height:1.5" ' +
                        'title="在此列后插入新列">+列</button>' +
                        '<button class="q-del-col-btn" data-col-idx="' + hi + '" ' +
                        'style="padding:1px 5px;background:#e53935;color:#fff;border:none;border-radius:2px;cursor:pointer;font-size:10px;line-height:1.5" ' +
                        'title="删除此列">删列</button>' +
                        '</div></th>';
                } else {
                    tableHtml += '<th>' + escapeHtml(displayHeaders[hi]) + '</th>';
                }
            }
            tableHtml += '</tr></thead><tbody>';

            // Identify label column index (first column whose header is empty or category-like)
            // and also check early columns for percentage classification keywords
            var labelColIdx = -1;
            var candidateCols = [];
            for (var hi2 = 0; hi2 < Math.min(3, headers.length); hi2++) {
                var hdr = String(headers[hi2] || '');
                if (hdr.length === 0 || /[\u4e00-\u9fff]/.test(hdr)) {
                    candidateCols.push(hi2);
                }
            }
            if (candidateCols.length === 0) candidateCols = [0, 1, 2];

            // Check if a row value contains percentage-related keywords
            function isPercentageRow(rowObj) {
                for (var k = 0; k < candidateCols.length; k++) {
                    var colIdx = candidateCols[k];
                    if (colIdx < columns.length) {
                        var labelVal = String(rowObj[columns[colIdx]] || '');
                        if (/目标|底线|挑战|合格率|异常率/.test(labelVal)) {
                            return true;
                        }
                    }
                }
                return false;
            }

            // Identify merge columns (non-editable label columns)
            var dateRangeRegex2 = /^\d{1,2}\.\d{1,2}-\d{1,2}\.\d{1,2}$/;
            var isMergeCol = {};
            for (var mci = 0; mci < columns.length; mci++) {
                if (editableFromColIdx !== undefined) {
                    isMergeCol[mci] = mci < editableFromColIdx;
                } else {
                    var hdrText = String(headers[mci] || '');
                    isMergeCol[mci] = !dateRangeRegex2.test(hdrText);
                }
            }

            // Compute rowspans for merge columns
            // parentChildMerge: empty values in a merge column are grouped with the preceding non-empty value,
            // enabling merged cells when sub-rows leave the group column blank (Excel-style parent-child layout).
            var parentChildMerge = options && options.parentChildMerge;
            var vcenterMergeCols = options && options.vcenterMergeCols;
            var rowspanData = {};
            for (var mci = 0; mci < columns.length; mci++) {
                if (!isMergeCol[mci]) continue;
                var mc = mci;
                var mcColName = columns[mc];
                rowspanData[mc] = new Array(dataRows.length).fill(0);
                var spanStart = 0;
                for (var ri = 1; ri <= dataRows.length; ri++) {
                    var currVal = ri < dataRows.length ? String(dataRows[ri][mcColName] || '') : null;
                    var prevVal = String(dataRows[spanStart][mcColName] || '');
                    var shouldSplit = parentChildMerge
                        ? (ri === dataRows.length || (currVal !== '' && currVal !== prevVal))
                        : (ri === dataRows.length || currVal !== prevVal);
                    if (shouldSplit) {
                        rowspanData[mc][spanStart] = ri - spanStart;
                        spanStart = ri;
                    }
                }
            }

            // Build rowspan cell helper
            function buildTd(rowIdx, colIdx, displayVal, cellClass) {
                var td = '<td class="' + cellClass + '"';
                if (isMergeCol[colIdx] && rowspanData[colIdx] && rowspanData[colIdx][rowIdx] > 1) {
                    td += ' rowspan="' + rowspanData[colIdx][rowIdx] + '"';
                }
                if (vcenterMergeCols && isMergeCol[colIdx]) {
                    td += ' style="vertical-align:middle;text-align:center;"';
                }
                td += '>' + displayVal + '</td>';
                return td;
            }

            // rawColumns: columns that skip numeric parsing and display the stored string as-is
            var rawColumnsSet = new Set((options && options.rawColumns) || []);
            // rawColumnsFromIdx: all columns at or after this index are also treated as raw
            var rawColumnsFromIdx = (options && options.rawColumnsFromIdx !== undefined) ? options.rawColumnsFromIdx : -1;

            // percentageRules: append '%' to specific columns for rows matching a condition
            var percentageRules = (options && options.percentageRules) || [];
            function shouldAddPct(rowObj, colName) {
                for (var pri = 0; pri < percentageRules.length; pri++) {
                    var rule = percentageRules[pri];
                    if (rule.columns.indexOf(colName) !== -1 && rule.check(rowObj)) return true;
                }
                return false;
            }

            // Colspan rules: horizontal cell merging for specific rows
            var colspanRules = (options && options.colspanRules) || [];
            function getColspan(rowObj, ci) {
                for (var ri2 = 0; ri2 < colspanRules.length; ri2++) {
                    var rule = colspanRules[ri2];
                    if (ci === rule.fromColIdx && rule.check(rowObj)) return rule.colspan;
                }
                return 1;
            }

            // Data rows - rows are objects keyed by column name
            for (var di = 0; di < dataRows.length; di++) {
                var rowObj = dataRows[di];
                var isPctRow = isPercentageRow(rowObj);
                tableHtml += '<tr>';
                var colspanSkipTo = -1;
                for (var ci = 0; ci < columns.length; ci++) {
                    // Skip cells covered by rowspan
                    if (isMergeCol[ci] && rowspanData[ci] && rowspanData[ci][di] === 0) continue;
                    // Skip cells covered by colspan from a previous column in this row
                    if (ci <= colspanSkipTo) continue;

                    // Check for colspan rule (horizontal merge of adjacent columns)
                    var colspan = getColspan(rowObj, ci);
                    if (colspan > 1) {
                        var mergedRaw = rowObj[columns[ci]];
                        var mergedDisplay = (mergedRaw !== undefined && mergedRaw !== null && mergedRaw !== '')
                            ? escapeHtml(wrapAt22(String(mergedRaw))) : '';
                        var rsAttr = (isMergeCol[ci] && rowspanData[ci] && rowspanData[ci][di] > 1)
                            ? ' rowspan="' + rowspanData[ci][di] + '"' : '';
                        tableHtml += '<td colspan="' + colspan + '"' + rsAttr +
                            ' style="vertical-align:middle;text-align:center;">' + mergedDisplay + '</td>';
                        colspanSkipTo = ci + colspan - 1;
                        continue;
                    }

                    var colName = columns[ci];
                    var cellVal = rowObj[colName];
                    var displayVal;
                    var cellClass = '';
                    if (cellVal === undefined || cellVal === null || cellVal === '') {
                        displayVal = '';
                    } else if (rawColumnsSet.has(colName) || (rawColumnsFromIdx >= 0 && ci >= rawColumnsFromIdx)) {
                        // Raw columns: display stored string directly, no numeric parsing
                        displayVal = String(cellVal);
                    } else {
                        // Try to parse as number
                        var numVal = parseFloat(cellVal);
                        if (!isNaN(numVal) && isFinite(numVal)) {
                            // Round to 4 decimal places
                            numVal = parseFloat(numVal.toFixed(4));
                            if (isPctRow) {
                                // Percentage fields: multiply by 100 and add %
                                if (numVal > 0 && numVal <= 1) {
                                    displayVal = (numVal * 100).toFixed(2) + '%';
                                } else if (numVal > 1 && numVal < 100) {
                                    displayVal = numVal.toFixed(2) + '%';
                                } else {
                                    displayVal = numVal.toFixed(2);
                                }
                            } else {
                                if (Number.isInteger(numVal)) {
                                    displayVal = numVal.toLocaleString();
                                } else {
                                    displayVal = numVal.toFixed(4);
                                }
                            }
                            cellClass = ' num-cell';
                        } else {
                            displayVal = String(cellVal);
                        }
                    }
                    // Append '%' for percentage-rule columns if not already present
                    if (displayVal !== '' && shouldAddPct(rowObj, colName) && !String(displayVal).endsWith('%')) {
                        displayVal = String(displayVal) + '%';
                    }
                    if (typeof displayVal === 'string') {
                        var wrapWidth = (options && options.shortWrapFromIdx !== undefined && ci >= options.shortWrapFromIdx) ? 10 : 22;
                        displayVal = escapeHtml(wrapAt22(displayVal, wrapWidth));
                    } else {
                        displayVal = escapeHtml(String(displayVal));
                    }
                    // Render: editable for date-range cols, static for label cols
                    if (isMergeCol[ci]) {
                        tableHtml += buildTd(di, ci, displayVal, cellClass);
                    } else {
                        var isEditing = editingQCell && editingQCell.rowIdx === di && editingQCell.colName === colName;
                        if (isEditing) {
                            tableHtml += '<td class="' + cellClass + '"><input type="text" value="' +
                                escapeHtml(editValue) + '" class="cell-input" data-col="' + colName +
                                '" data-row="' + di + '"></td>';
                        } else {
                            var rawVal = cellVal !== undefined && cellVal !== null ? String(cellVal) : '';
                            tableHtml += '<td class="' + cellClass + '"><div class="editable-cell" data-row="' +
                                di + '" data-col="' + colName + '" data-value="' + escapeHtml(rawVal) + '">' +
                                displayVal + '</div></td>';
                        }
                    }
                }
                tableHtml += '</tr>';
            }

            tableHtml += '</tbody></table></div>';

            var updatedTime = record.updatedAt || '';

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<div class="kpi-cards">' +
                '<div class="kpi-card"><div class="card-title">数据行数</div><div class="card-value">' + totalRows + '</div><div class="card-sub">' + totalCols + '列数据</div></div>' +
                '<div class="kpi-card"><div class="card-title">数据周期数</div><div class="card-value">' + dataCols + '</div><div class="card-sub">时间序列周期</div></div>' +
                '<div class="kpi-card"><div class="card-title">最新更新</div><div class="card-value" style="font-size:14px">' + escapeHtml(updatedTime) + '</div><div class="card-sub">数据更新时间</div></div>' +
                '</div>' +
                '<div class="toolbar"><div class="toolbar-left"></div>' +
                '<div class="toolbar-right"><button class="btn-export" id="qualityExportBtn">导出CSV</button></div></div>' +
                tableHtml +
                '</div>';

            // Bind CSV export
            var exportBtn = document.getElementById('qualityExportBtn');
            if (exportBtn) {
                exportBtn.addEventListener('click', function () {
                    exportQualityCSV(title, headers, columns, dataRows);
                });
            }

            if (isMeetingPage) {
                var mFreezeCols = (pageKey === 'quality-meeting-6') ? 4 : 3;
                requestAnimationFrame(function () {
                    requestAnimationFrame(function () {
                        applyMeetingFreeze(mFreezeCols);
                        setTimeout(function () { applyMeetingFreeze(mFreezeCols); }, 300);
                    });
                });
            } else if (isWeeklyPage) {
                requestAnimationFrame(function () {
                    requestAnimationFrame(function () {
                        applyWeeklyFreeze();
                        setTimeout(applyWeeklyFreeze, 300);
                    });
                });
            }
        } catch (err) {
            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">' + escapeHtml(title) + '</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(err.message) + '</div>' +
                '</div>';
        }
    }

    // ===== Meeting Table Left-Column Freeze (左3列水平冻结) =====
    // 顶行冻结由 CSS 直接定义；此函数计算前3列的 left 偏移并写入 sticky 定位
    function applyMeetingFreeze(freezeCols) {
        var table = mainContent.querySelector('.meeting-table');
        if (!table) return;

        var theadRows = Array.from(table.querySelectorAll('thead tr'));
        var tbodyRows = Array.from(table.querySelectorAll('tbody tr'));

        // 从列标题行（thead 第 2 行）读取前 N 列宽度；用 offsetWidth 替代 getBoundingClientRect
        var headerRow = theadRows.length > 1 ? theadRows[1] : theadRows[0];
        if (!headerRow) return;

        var hCells = Array.from(headerRow.querySelectorAll('th'));
        var FREEZE_COLS = freezeCols || 3;
        var FALLBACK_WIDTHS = [80, 100, 120, 120]; // 当布局尚未就绪时的兜底宽度
        var cumulLeft = [];
        var acc = 0;
        for (var k = 0; k < FREEZE_COLS && k < hCells.length; k++) {
            cumulLeft.push(acc);
            var w = hCells[k].offsetWidth || FALLBACK_WIDTHS[k] || 80;
            acc += w;
        }
        if (cumulLeft.length === 0) return;

        // 遍历所有行，跟踪 rowspan，给前 3 个视觉列设置 sticky left
        // z-index 和背景色由 CSS [style*="left"] 选择器自动补全
        var rowspanRemaining = {};

        Array.from(table.querySelectorAll('tr')).forEach(function (row) {
            var cells = Array.from(row.querySelectorAll('th, td'));

            // main-title 行：单格 colspan=N，跳过但要递减 rowspan 计数
            if (cells.length === 1 && parseInt(cells[0].getAttribute('colspan') || '1') > 1) {
                Object.keys(rowspanRemaining).forEach(function (vc) {
                    rowspanRemaining[vc]--;
                    if (rowspanRemaining[vc] <= 0) delete rowspanRemaining[vc];
                });
                return;
            }

            var cellIdx = 0;
            var visCol = 0;

            while (true) {
                // 跳过被上方 rowspan 覆盖的视觉列
                while (rowspanRemaining[visCol] > 0) {
                    rowspanRemaining[visCol]--;
                    if (rowspanRemaining[visCol] === 0) delete rowspanRemaining[visCol];
                    visCol++;
                }
                if (cellIdx >= cells.length) break;

                var cell = cells[cellIdx];
                var rs = parseInt(cell.getAttribute('rowspan') || '1');
                var cs = parseInt(cell.getAttribute('colspan') || '1');

                if (visCol < FREEZE_COLS && cumulLeft[visCol] !== undefined) {
                    cell.style.position = 'sticky';
                    cell.style.left = cumulLeft[visCol] + 'px';
                }

                if (rs > 1) {
                    for (var vc = visCol; vc < visCol + cs; vc++) {
                        rowspanRemaining[vc] = rs - 1;
                    }
                }
                visCol += cs;
                cellIdx++;
            }
        });
    }

    // ===== Weekly Table Left-4-Column Freeze (基地品质周报前4列水平冻结) =====
    function applyWeeklyFreeze() {
        var table = mainContent.querySelector('.quality-weekly-table');
        if (!table) return;

        var theadRows = Array.from(table.querySelectorAll('thead tr'));

        // 动态计算顶行各行的 top 偏移
        var cumTop = 0;
        theadRows.forEach(function (row) {
            row.querySelectorAll('th').forEach(function (th) { th.style.top = cumTop + 'px'; });
            cumTop += row.offsetHeight || 44;
        });

        // 从列标题行（thead 第 2 行）读取前 4 列宽度
        var headerRow = theadRows.length > 1 ? theadRows[1] : theadRows[0];
        if (!headerRow) return;
        var hCells = Array.from(headerRow.querySelectorAll('th'));
        var FREEZE_COLS = 4;
        var FALLBACK_WIDTHS = [80, 100, 120, 120];
        var cumulLeft = [];
        var acc = 0;
        for (var k = 0; k < FREEZE_COLS && k < hCells.length; k++) {
            cumulLeft.push(acc);
            var w = hCells[k].offsetWidth || FALLBACK_WIDTHS[k] || 80;
            acc += w;
        }
        if (cumulLeft.length === 0) return;

        // 遍历所有行，跟踪 rowspan，给前 4 个视觉列设置 sticky left
        var rowspanRemaining = {};
        Array.from(table.querySelectorAll('tr')).forEach(function (row) {
            var cells = Array.from(row.querySelectorAll('th, td'));
            if (cells.length === 1 && parseInt(cells[0].getAttribute('colspan') || '1') > 1) {
                Object.keys(rowspanRemaining).forEach(function (vc) {
                    rowspanRemaining[vc]--;
                    if (rowspanRemaining[vc] <= 0) delete rowspanRemaining[vc];
                });
                return;
            }
            var cellIdx = 0;
            var visCol = 0;
            while (true) {
                while (rowspanRemaining[visCol] > 0) {
                    rowspanRemaining[visCol]--;
                    if (rowspanRemaining[visCol] === 0) delete rowspanRemaining[visCol];
                    visCol++;
                }
                if (cellIdx >= cells.length) break;
                var cell = cells[cellIdx];
                var rs = parseInt(cell.getAttribute('rowspan') || '1');
                var cs = parseInt(cell.getAttribute('colspan') || '1');
                if (visCol < FREEZE_COLS && cumulLeft[visCol] !== undefined) {
                    cell.style.position = 'sticky';
                    cell.style.left = cumulLeft[visCol] + 'px';
                }
                if (rs > 1) {
                    for (var vc = visCol; vc < visCol + cs; vc++) {
                        rowspanRemaining[vc] = rs - 1;
                    }
                }
                visCol += cs;
                cellIdx++;
            }
        });
    }

    // ===== KPI Data Table Freeze (01 指标信息 — 前4列水平冻结 + 前3行垂直冻结) =====
    function applyKpiFreeze() {
        var table = mainContent.querySelector('.kpi-data-table');
        if (!table) return;

        var theadRows = Array.from(table.querySelectorAll('thead tr'));

        // 动态计算顶行各行的 top 偏移（支持3行标题）
        var cumTop = 0;
        theadRows.forEach(function (row) {
            row.querySelectorAll('th').forEach(function (th) { th.style.top = cumTop + 'px'; });
            cumTop += row.offsetHeight || 40;
        });

        // 从列标题行（thead 第 2 行）读取前 4 列宽度
        var headerRow = theadRows.length > 1 ? theadRows[1] : theadRows[0];
        if (!headerRow) return;
        var hCells = Array.from(headerRow.querySelectorAll('th'));
        var FREEZE_COLS = 4;
        var FALLBACK_WIDTHS = [52, 100, 150, 180];
        var cumulLeft = [];
        var acc = 0;
        for (var k = 0; k < FREEZE_COLS && k < hCells.length; k++) {
            cumulLeft.push(acc);
            var w = hCells[k].offsetWidth || FALLBACK_WIDTHS[k] || 80;
            acc += w;
        }
        if (cumulLeft.length === 0) return;

        // 遍历所有行，跟踪 rowspan，给前 4 个视觉列设置 sticky left
        var rowspanRemaining = {};
        Array.from(table.querySelectorAll('tr')).forEach(function (row) {
            var cells = Array.from(row.querySelectorAll('th, td'));
            if (cells.length === 1 && parseInt(cells[0].getAttribute('colspan') || '1') > 1) {
                Object.keys(rowspanRemaining).forEach(function (vc) {
                    rowspanRemaining[vc]--;
                    if (rowspanRemaining[vc] <= 0) delete rowspanRemaining[vc];
                });
                return;
            }
            var cellIdx = 0;
            var visCol = 0;
            while (true) {
                while (rowspanRemaining[visCol] > 0) {
                    rowspanRemaining[visCol]--;
                    if (rowspanRemaining[visCol] === 0) delete rowspanRemaining[visCol];
                    visCol++;
                }
                if (cellIdx >= cells.length) break;
                var cell = cells[cellIdx];
                var rs = parseInt(cell.getAttribute('rowspan') || '1');
                var cs = parseInt(cell.getAttribute('colspan') || '1');
                if (visCol < FREEZE_COLS && cumulLeft[visCol] !== undefined) {
                    cell.style.position = 'sticky';
                    cell.style.left = cumulLeft[visCol] + 'px';
                }
                if (rs > 1) {
                    for (var vc = visCol; vc < visCol + cs; vc++) {
                        rowspanRemaining[vc] = rs - 1;
                    }
                }
                visCol += cs;
                cellIdx++;
            }
        });
    }

    // ===== Quality CSV Export =====
    function exportQualityCSV(title, headers, columns, dataRows) {
        var csvRows = [headers.map(function (h) {
            return '"' + String(h).replace(/"/g, '""') + '"';
        }).join(',')];

        for (var i = 0; i < dataRows.length; i++) {
            var rowObj = dataRows[i];
            csvRows.push(columns.map(function (colName) {
                var v = rowObj[colName];
                if (v === null || v === undefined || v === '') return '';
                var s = String(v);
                if (s.indexOf(',') !== -1 || s.indexOf('"') !== -1) {
                    return '"' + s.replace(/"/g, '""') + '"';
                }
                return s;
            }).join(','));
        }

        var blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = title + '_' + yearMonth + '.csv';
        a.click();
        URL.revokeObjectURL(url);
    }

    // ===== Manage Tab =====
    function renderManageTab() {
        var tableRows = rows.length === 0 ? '<tr><td colspan="8" style="text-align:center;color:#999;padding:30px;">暂无数据，请使用表单添加</td></tr>' :
            rows.map(function (row) {
                return '<tr>' +
                    '<td>' + row.id + '</td>' +
                    '<td>' + escapeHtml(row.indicatorType || row.indicator_type || '') + '</td>' +
                    '<td>' + escapeHtml(row.kpiName || row.kpi_name || '') + '</td>' +
                    '<td class="calc-col">' + escapeHtml(row.calculationFormula || row.calculation_formula || '') + '</td>' +
                    '<td>' + renderCell(row, 'weightMonthly', 'number') + '</td>' +
                    '<td>' + renderCell(row, 'weightAnnual', 'number') + '</td>' +
                    '<td>' + renderCell(row, 'annualActualValue', 'number') + '</td>' +
                    '<td><button class="btn-delete" data-delete-id="' + row.id + '">删除</button></td>' +
                    '</tr>';
            }).join('');

        mainContent.innerHTML =
            '<div class="manage-tab">' +
            '<div class="add-form"><h3>新增行</h3>' +
            '<div class="add-row">' +
            '<input type="text" id="addIndicatorType" placeholder="指标类型 *">' +
            '<input type="text" id="addKpiName" placeholder="数值型KPI名称 *">' +
            '<input type="text" id="addFormula" placeholder="计算公式">' +
            '<button id="addBtn">添加</button>' +
            '</div></div>' +
            '<div class="table-container"><table class="manage-table"><thead><tr>' +
            '<th>序号</th><th>指标类型</th><th>数值型KPI名称</th><th>计算公式</th>' +
            '<th>权重-月度（X%）</th><th>权重-年度（X%）</th><th>' + prevYear + '年实际值</th><th>操作</th>' +
            '</tr></thead><tbody>' + tableRows + '</tbody></table></div></div>';

        // Bind add button
        document.getElementById('addBtn').addEventListener('click', handleAdd);
        document.getElementById('addKpiName').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') handleAdd();
        });

        // Bind delete buttons
        document.querySelectorAll('.btn-delete').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleDelete(parseInt(this.dataset.deleteId));
            });
        });
    }

    async function handleAdd() {
        var indicatorType = document.getElementById('addIndicatorType').value.trim();
        var kpiName = document.getElementById('addKpiName').value.trim();
        var formula = document.getElementById('addFormula').value.trim();

        if (!indicatorType || !kpiName) {
            showError('指标类型和数值型KPI名称为必填项');
            return;
        }

        try {
            var btn = document.getElementById('addBtn');
            btn.disabled = true;
            btn.textContent = '添加中...';
            await api.createRecord({
                indicatorType: indicatorType,
                kpiName: kpiName,
                calculationFormula: formula
            });
            await loadData();
        } catch (err) {
            showError('添加失败: ' + err.message);
        }
    }

    async function handleDelete(id) {
        if (!confirm('确定要删除序号为 ' + id + ' 的记录吗？')) return;
        try {
            await api.deleteRecord(id);
            await loadData();
        } catch (err) {
            showError('删除失败: ' + err.message);
        }
    }

    // ===== Auto-start =====
    loadData();

    // ===================================================
    // ===== Survey Module (满意度调查) =====
    // ===================================================

    var surveyState = {
        questionnaires: [],
        selectedId: null,
        detail: null,
        mode: 'list', // list | manage | fill | submissions | notify-users
        submissionsView: 'detail' // detail | section
    };

    async function renderSurveyTab() {
        mainContent.innerHTML = '<div class="loading">加载中...</div>';
        try {
            surveyState.questionnaires = await api.surveyListQuestionnaires();
            if (surveyState.mode === 'fill' && surveyState.selectedId) {
                await renderSurveyFill();
            } else if (surveyState.mode === 'manage' && surveyState.selectedId) {
                await renderSurveyManage();
            } else if (surveyState.mode === 'submissions' && surveyState.selectedId) {
                await renderSurveySubmissions();
            } else if (surveyState.mode === 'notify-users' && surveyState.selectedId) {
                await renderSurveyNotifyUsers();
            } else {
                renderSurveyList();
            }
        } catch (err) {
            mainContent.innerHTML = '<div class="promo-tab"><div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    function renderSurveyList() {
        var qns = surveyState.questionnaires;
        var rows = qns.length === 0
            ? '<tr><td colspan="5" style="text-align:center;color:#999;padding:30px;">暂无问卷，请新建</td></tr>'
            : qns.map(function (q) {
                var notifyBadge = '<button class="btn-notify-view" data-id="' + q.id + '" style="' +
                    (q.notifyCount > 0
                        ? 'color:#52c41a;font-weight:600;'
                        : 'color:#aaa;') +
                    'background:none;border:none;cursor:pointer;padding:2px 4px;text-decoration:underline;font-size:13px;">' +
                    (q.notifyCount > 0 ? q.notifyCount + ' 人' : '0 人') + '</button>';
                return '<tr>' +
                    '<td>' + q.id + '</td>' +
                    '<td>' + escapeHtml(q.name) + '</td>' +
                    '<td>' + escapeHtml(q.description || '') + '</td>' +
                    '<td>' + notifyBadge + '</td>' +
                    '<td>' +
                    '<button class="btn-survey-manage" data-id="' + q.id + '">管理题目</button> ' +
                    '<button class="btn-survey-fill" data-id="' + q.id + '">填写问卷</button> ' +
                    '<button class="btn-survey-notify" data-id="' + q.id + '" data-name="' + escapeHtml(q.name) + '" style="background:#52c41a;color:#fff;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:13px;">推送钉钉</button> ' +
                    '<button class="btn-survey-copy" data-id="' + q.id + '">复制新建</button> ' +
                    '<button class="btn-survey-edit" data-id="' + q.id + '" data-name="' + escapeHtml(q.name) + '" data-desc="' + escapeHtml(q.description || '') + '">修改名称</button> ' +
                    '<button class="btn-survey-submissions" data-id="' + q.id + '">查看提交</button> ' +
                    '<button class="btn-survey-delete" data-id="' + q.id + '">删除</button>' +
                    '</td>' +
                    '</tr>';
            }).join('');

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">满意度调查问卷管理</h2>' +
            '<div class="toolbar">' +
            '<div class="toolbar-left">' +
            '<button class="btn-export" id="surveyNewBtn">+ 新建问卷</button>' +
            '</div></div>' +
            '<div class="table-container"><table class="manage-table"><thead><tr>' +
            '<th>ID</th><th>问卷名称</th><th>说明</th><th>推送人员</th><th>操作</th>' +
            '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
            '</div>';

        document.getElementById('surveyNewBtn').addEventListener('click', handleSurveyNew);

        document.querySelectorAll('.btn-survey-manage').forEach(function (btn) {
            btn.addEventListener('click', function () {
                surveyState.selectedId = parseInt(this.dataset.id);
                surveyState.mode = 'manage';
                renderSurveyManage();
            });
        });
        document.querySelectorAll('.btn-survey-fill').forEach(function (btn) {
            btn.addEventListener('click', function () {
                surveyState.selectedId = parseInt(this.dataset.id);
                surveyState.mode = 'fill';
                renderSurveyFill();
            });
        });
        document.querySelectorAll('.btn-survey-copy').forEach(function (btn) {
            btn.addEventListener('click', function () { handleSurveyCopy(parseInt(this.dataset.id)); });
        });
        document.querySelectorAll('.btn-survey-edit').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleSurveyEditName(parseInt(this.dataset.id), this.dataset.name, this.dataset.desc);
            });
        });
        document.querySelectorAll('.btn-survey-submissions').forEach(function (btn) {
            btn.addEventListener('click', function () {
                surveyState.selectedId = parseInt(this.dataset.id);
                surveyState.mode = 'submissions';
                renderSurveySubmissions();
            });
        });
        document.querySelectorAll('.btn-survey-delete').forEach(function (btn) {
            btn.addEventListener('click', function () { handleSurveyDelete(parseInt(this.dataset.id)); });
        });
        document.querySelectorAll('.btn-survey-notify').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleSurveyNotify(parseInt(this.dataset.id), this.dataset.name, this);
            });
        });
        document.querySelectorAll('.btn-notify-view').forEach(function (btn) {
            btn.addEventListener('click', function () {
                surveyState.selectedId = parseInt(this.dataset.id);
                surveyState.mode = 'notify-users';
                renderSurveyNotifyUsers();
            });
        });
    }

    function handleSurveyNotify(id, name) {
        openEmpPickerModal(id, name);
    }

    async function renderSurveyNotifyUsers() {
        mainContent.innerHTML = '<div class="loading">加载中...</div>';
        var qnId = surveyState.selectedId;
        var qn = surveyState.questionnaires.find(function (q) { return q.id === qnId; });
        var qnName = qn ? qn.name : ('问卷 ' + qnId);
        try {
            // 同时获取推送名单和提交记录，合并去重（以工号为唯一键）
            var _r = await Promise.all([
                api.surveyGetNotifyUsers(qnId),
                api.surveyGetSubmissions(qnId)
            ]);
            var notifyUsers = _r[0] || [];
            var submissions = _r[1] || [];

            // 以工号为 key 建映射，推送名单优先，提交记录补充缺失的人
            var userMap = {};
            notifyUsers.forEach(function (u) {
                var no = u.employee_no || '';
                if (no) userMap[no] = { employee_no: no, employee_name: u.employee_name || '' };
            });
            submissions.forEach(function (s) {
                var no = s.employeeNo || '';
                if (no && !userMap[no]) {
                    userMap[no] = { employee_no: no, employee_name: s.employeeName || '' };
                }
            });
            var allUsers = Object.values(userMap);

            function buildTbody(list) {
                if (list.length === 0) {
                    return '<tr><td colspan="3" style="text-align:center;color:#999;padding:40px;">暂无已推送人员</td></tr>';
                }
                return list.map(function (u, i) {
                    return '<tr class="table-row-hover">' +
                        '<td style="padding:12px 16px;color:#888;width:60px;">' + (i + 1) + '</td>' +
                        '<td style="padding:12px 16px;color:#333;">' + escapeHtml(u.employee_no || '-') + '</td>' +
                        '<td style="padding:12px 16px;color:#333;">' + escapeHtml(u.employee_name || '-') + '</td>' +
                        '</tr>';
                }).join('');
            }

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">' +
                '<button id="nuBackBtn" style="background:none;border:1px solid #d9d9d9;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;color:#555;">← 返回</button>' +
                '<h2 class="page-title" style="margin:0;">推送人员</h2>' +
                '</div>' +
                '<div style="margin-bottom:14px;padding:10px 16px;background:#f6ffed;border:1px solid #b7eb8f;border-radius:6px;font-size:13px;color:#389e0d;">' +
                '问卷：<strong>' + escapeHtml(qnName) + '</strong>&nbsp;&nbsp;共 <strong>' + allUsers.length + '</strong> 人（含推送人员及已提交人员）' +
                '</div>' +
                '<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;">' +
                '<input id="nuSearchInput" type="text" placeholder="搜索工号或姓名" style="border:1.5px solid #e0e0e0;border-radius:6px;padding:6px 10px;font-size:13px;outline:none;width:220px;">' +
                '<button id="nuSearchBtn" style="background:#1677ff;color:#fff;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;">查询</button>' +
                '<button id="nuResetBtn" style="background:#f0f0f0;color:#555;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;">重置</button>' +
                '<span id="nuResultCount" style="margin-left:8px;font-size:13px;color:#888;">共 ' + allUsers.length + ' 条</span>' +
                '</div>' +
                '<div class="table-container">' +
                '<table class="manage-table"><thead><tr>' +
                '<th style="width:60px;">#</th><th>工号</th><th>姓名</th>' +
                '</tr></thead><tbody id="nuTbody">' + buildTbody(allUsers) + '</tbody></table>' +
                '</div></div>';

            document.getElementById('nuBackBtn').addEventListener('click', function () {
                surveyState.mode = 'list';
                renderSurveyTab();
            });

            function doSearch() {
                var kw = document.getElementById('nuSearchInput').value.trim().toLowerCase();
                var filtered = kw
                    ? allUsers.filter(function (u) {
                        return (u.employee_no || '').toLowerCase().indexOf(kw) !== -1 ||
                               (u.employee_name || '').toLowerCase().indexOf(kw) !== -1;
                    })
                    : allUsers;
                document.getElementById('nuTbody').innerHTML = buildTbody(filtered);
                document.getElementById('nuResultCount').textContent = '共 ' + filtered.length + ' 条';
            }

            document.getElementById('nuSearchBtn').addEventListener('click', doSearch);
            document.getElementById('nuSearchInput').addEventListener('keydown', function (e) {
                if (e.key === 'Enter') doSearch();
            });
            document.getElementById('nuResetBtn').addEventListener('click', function () {
                document.getElementById('nuSearchInput').value = '';
                doSearch();
            });
        } catch (err) {
            mainContent.innerHTML = '<div class="promo-tab"><div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    // ===== 员工选择推送弹窗 =====
    var empPicker = {
        qnId: null, qnName: '', page: 1, pageSize: 20,
        keyword: '', total: 0, rows: [], selected: new Set(),
        idColumn: 'employee_no', nameColumn: null, gangweiColumn: null, columns: null, colLabels: null
    };

    async function openEmpPickerModal(qnId, qnName) {
        empPicker.qnId = qnId;
        empPicker.qnName = qnName;
        empPicker.page = 1;
        empPicker.keyword = '';
        empPicker.selected = new Set();
        empPicker.idColumn = 'employee_no';
        empPicker.nameColumn = null;
        empPicker.gangweiColumn = null;
        empPicker.columns = null;
        empPicker.colLabels = null;

        var overlay = document.createElement('div');
        overlay.id = 'empPickerOverlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9000;display:flex;align-items:center;justify-content:center;';
        overlay.innerHTML =
            '<div id="empPickerBox" style="background:#fff;border-radius:12px;width:760px;max-width:95vw;max-height:88vh;display:flex;flex-direction:column;box-shadow:0 8px 40px rgba(0,0,0,.18);">' +
            '<div style="padding:18px 24px 14px;border-bottom:1px solid #f0f0f0;display:flex;align-items:center;gap:12px;">' +
            '<span style="font-size:17px;font-weight:700;color:#1a1a2e;flex:1;">选择推送员工 — 《' + escapeHtml(qnName) + '》</span>' +
            '<button id="empPickerClose" style="border:none;background:none;font-size:20px;cursor:pointer;color:#888;line-height:1;">✕</button>' +
            '</div>' +
            '<div style="padding:12px 24px;border-bottom:1px solid #f5f5f5;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<input id="empPickerKw" type="text" placeholder="搜索员工编号/姓名/部门" style="border:1.5px solid #e0e0e0;border-radius:6px;padding:6px 10px;font-size:13px;outline:none;width:220px;">' +
            '<button id="empPickerSearchBtn" style="background:#1677ff;color:#fff;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;">搜索</button>' +
            '<button id="empPickerResetBtn" style="background:#f0f0f0;color:#555;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;">重置</button>' +
            '<button id="empPickerSelectAllResult" style="background:#fff7e6;color:#d46b08;border:1px solid #ffd591;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;">全选搜索结果</button>' +
            '<span id="empPickerSelectedCount" style="margin-left:auto;font-size:13px;color:#1677ff;font-weight:600;">已选 0 人</span>' +
            '</div>' +
            '<div id="empPickerBody" style="flex:1;overflow-y:auto;padding:0 24px;"></div>' +
            '<div style="padding:14px 24px;border-top:1px solid #f0f0f0;display:flex;align-items:center;gap:8px;">' +
            '<span id="empPickerPageInfo" style="font-size:13px;color:#888;flex:1;"></span>' +
            '<button id="empPickerPrev" style="border:1px solid #d9d9d9;background:#fff;border-radius:4px;padding:5px 14px;cursor:pointer;font-size:13px;">上一页</button>' +
            '<button id="empPickerNext" style="border:1px solid #d9d9d9;background:#fff;border-radius:4px;padding:5px 14px;cursor:pointer;font-size:13px;">下一页</button>' +
            '<button id="empPickerCancelBtn" style="border:1px solid #d9d9d9;background:#fff;border-radius:6px;padding:7px 20px;cursor:pointer;font-size:13px;margin-left:12px;">取消</button>' +
            '<button id="empPickerConfirmBtn" style="background:#52c41a;color:#fff;border:none;border-radius:6px;padding:7px 20px;cursor:pointer;font-size:13px;font-weight:600;">确认推送 (0人)</button>' +
            '</div></div>';

        document.body.appendChild(overlay);

        document.getElementById('empPickerClose').onclick = closeEmpPickerModal;
        document.getElementById('empPickerCancelBtn').onclick = closeEmpPickerModal;
        overlay.addEventListener('click', function (e) { if (e.target === overlay) closeEmpPickerModal(); });

        document.getElementById('empPickerSearchBtn').onclick = function () {
            empPicker.keyword = document.getElementById('empPickerKw').value.trim();
            empPicker.page = 1;
            loadEmpPickerPage();
        };
        document.getElementById('empPickerResetBtn').onclick = function () {
            empPicker.keyword = '';
            document.getElementById('empPickerKw').value = '';
            empPicker.page = 1;
            loadEmpPickerPage();
        };
        document.getElementById('empPickerKw').onkeydown = function (e) {
            if (e.key === 'Enter') document.getElementById('empPickerSearchBtn').click();
        };
        document.getElementById('empPickerPrev').onclick = function () {
            if (empPicker.page > 1) { empPicker.page--; loadEmpPickerPage(); }
        };
        document.getElementById('empPickerNext').onclick = function () {
            var total = empPicker.total, ps = empPicker.pageSize;
            if (empPicker.page < Math.ceil(total / ps)) { empPicker.page++; loadEmpPickerPage(); }
        };
        document.getElementById('empPickerSelectAllResult').onclick = selectAllSearchResult;
        document.getElementById('empPickerConfirmBtn').onclick = confirmEmpPickerSend;

        loadEmpPickerPage();
    }

    function closeEmpPickerModal() {
        var el = document.getElementById('empPickerOverlay');
        if (el) el.remove();
    }

    async function loadEmpPickerPage() {
        var body = document.getElementById('empPickerBody');
        if (!body) return;
        body.innerHTML = '<div style="text-align:center;padding:40px;color:#888;">加载中...</div>';
        try {
            var data = await api.fetchSyStaffPickerList(empPicker.page, empPicker.pageSize, empPicker.keyword);
            empPicker.rows = data.rows;
            empPicker.total = data.meta.total;
            empPicker.idColumn = data.idColumn || 'employee_no';
            empPicker.nameColumn = data.nameColumn || null;
            empPicker.gangweiColumn = data.gangweiColumn || null;
            empPicker.colLabels = data.colLabels || null;
            if (data.rows.length > 0 && !empPicker.columns) {
                empPicker.columns = Object.keys(data.rows[0]);
            }
            renderEmpPickerList();
        } catch (err) {
            body.innerHTML = '<div style="text-align:center;padding:40px;color:#f5222d;">加载失败: ' + escapeHtml(err.message) + '</div>';
        }
    }

    function renderEmpPickerList() {
        var body = document.getElementById('empPickerBody');
        if (!body) return;
        var rows = empPicker.rows;
        var idCol = empPicker.idColumn || 'employee_no';
        var nameCol = empPicker.nameColumn;
        var gangweiCol = empPicker.gangweiColumn;
        // 优先显示：工号、姓名、岗位，再补充其余列（最多共5列）
        var knownCols = [idCol];
        if (nameCol && knownCols.indexOf(nameCol) < 0) knownCols.push(nameCol);
        if (gangweiCol && knownCols.indexOf(gangweiCol) < 0) knownCols.push(gangweiCol);
        var otherCols = (empPicker.columns || []).filter(function(c) { return knownCols.indexOf(c) < 0; }).slice(0, Math.max(0, 5 - knownCols.length));
        var cols = knownCols.concat(otherCols);
        // 中文列标题映射（优先使用后端返回的 colLabels）
        var colLabelMap = empPicker.colLabels ? Object.assign({}, empPicker.colLabels) : {};
        if (!colLabelMap[idCol]) colLabelMap[idCol] = '工号';
        if (nameCol && !colLabelMap[nameCol]) colLabelMap[nameCol] = '姓名';
        if (gangweiCol && !colLabelMap[gangweiCol]) colLabelMap[gangweiCol] = '岗位';
        var allPageSelected = rows.length > 0 && rows.every(function (r) {
            return empPicker.selected.has(String(r[idCol] != null ? r[idCol] : ''));
        });
        var totalPages = Math.ceil(empPicker.total / empPicker.pageSize) || 1;

        var rowsHtml = rows.map(function (r) {
            var id = String(r[idCol] != null ? r[idCol] : '');
            var checked = empPicker.selected.has(id) ? 'checked' : '';
            var cells = cols.map(function (c) {
                var v = r[c] != null ? String(r[c]) : '-';
                return '<td style="padding:9px 8px;font-size:13px;color:#333;">' + escapeHtml(v) + '</td>';
            }).join('');
            return '<tr style="border-bottom:1px solid #f5f5f5;">' +
                '<td style="padding:9px 8px;width:36px;"><input type="checkbox" class="emp-pick-cb" data-id="' + escapeHtml(id) + '" ' + checked + ' style="width:16px;height:16px;accent-color:#1677ff;cursor:pointer;"></td>' +
                cells +
                '</tr>';
        }).join('');

        var headerCells = cols.map(function (c) {
            var label = colLabelMap[c] || c;
            return '<th style="padding:10px 8px;text-align:left;font-size:13px;color:#555;">' + escapeHtml(label) + '</th>';
        }).join('');

        var colSpan = cols.length + 1;
        body.innerHTML =
            '<table style="width:100%;border-collapse:collapse;">' +
            '<thead><tr style="background:#fafafa;position:sticky;top:0;">' +
            '<th style="padding:10px 8px;width:36px;"><input type="checkbox" id="empPickerPageAll" ' + (allPageSelected ? 'checked' : '') + ' style="width:16px;height:16px;accent-color:#1677ff;cursor:pointer;" title="全选本页"></th>' +
            headerCells +
            '</tr></thead>' +
            '<tbody>' + (rowsHtml || '<tr><td colspan="' + colSpan + '" style="text-align:center;padding:40px;color:#999;">暂无数据</td></tr>') + '</tbody>' +
            '</table>';

        document.getElementById('empPickerPageInfo').textContent =
            '共 ' + empPicker.total + ' 条  第 ' + empPicker.page + ' / ' + totalPages + ' 页';
        document.getElementById('empPickerPrev').disabled = empPicker.page <= 1;
        document.getElementById('empPickerNext').disabled = empPicker.page >= totalPages;

        document.getElementById('empPickerPageAll').onchange = function () {
            var currentIdCol = empPicker.idColumn || 'employee_no';
            rows.forEach(function (r) {
                var id = String(r[currentIdCol] != null ? r[currentIdCol] : '');
                if (this.checked) empPicker.selected.add(id);
                else empPicker.selected.delete(id);
            }, this);
            updateEmpPickerCount();
            renderEmpPickerList();
        };

        body.querySelectorAll('.emp-pick-cb').forEach(function (cb) {
            cb.onchange = function () {
                if (this.checked) empPicker.selected.add(this.dataset.id);
                else empPicker.selected.delete(this.dataset.id);
                updateEmpPickerCount();
                var currentIdCol = empPicker.idColumn || 'employee_no';
                var allNow = rows.every(function (r) {
                    return empPicker.selected.has(String(r[currentIdCol] != null ? r[currentIdCol] : ''));
                });
                document.getElementById('empPickerPageAll').checked = allNow;
            };
        });

        updateEmpPickerCount();
    }

    function updateEmpPickerCount() {
        var n = empPicker.selected.size;
        var countEl = document.getElementById('empPickerSelectedCount');
        var confirmEl = document.getElementById('empPickerConfirmBtn');
        if (countEl) countEl.textContent = '已选 ' + n + ' 人';
        if (confirmEl) confirmEl.textContent = '确认推送 (' + n + '人)';
    }

    async function selectAllSearchResult() {
        var btn = document.getElementById('empPickerSelectAllResult');
        if (btn) { btn.disabled = true; btn.textContent = '加载中...'; }
        try {
            var ids = await api.fetchAllSyStaffPickerIds(empPicker.keyword);
            ids.forEach(function (id) { empPicker.selected.add(String(id)); });
            updateEmpPickerCount();
            renderEmpPickerList();
        } catch (err) {
            showError('获取人员列表失败: ' + err.message);
        } finally {
            if (btn) { btn.disabled = false; btn.textContent = '全选搜索结果'; }
        }
    }

    async function confirmEmpPickerSend() {
        var selectedIds = Array.from(empPicker.selected);
        if (selectedIds.length === 0) { alert('请至少选择一名员工'); return; }
        if (!confirm('确认向 ' + selectedIds.length + ' 名员工推送《' + empPicker.qnName + '》？')) return;

        var confirmBtn = document.getElementById('empPickerConfirmBtn');
        if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = '推送中...'; }

        try {
            // 先保存人员配置，再推送
            await api.surveySaveNotifyUsers(empPicker.qnId, selectedIds);
            await api.surveyNotifyCustom(empPicker.qnId, selectedIds);
            closeEmpPickerModal();
            // 刷新列表以更新推送人员数量显示
            surveyState.questionnaires = await api.surveyListQuestionnaires();
            renderSurveyList();
            alert('推送成功！共发送给 ' + selectedIds.length + ' 名员工');
        } catch (err) {
            showError('推送失败: ' + err.message);
            if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.textContent = '确认推送 (' + selectedIds.length + '人)'; }
        }
    }

    async function handleSurveyNew() {
        var name = prompt('请输入新问卷名称：');
        if (!name || !name.trim()) return;
        var desc = prompt('请输入问卷说明（可留空）：') || '';
        try {
            await api.surveyCreateQuestionnaire(name.trim(), desc.trim());
            surveyState.questionnaires = await api.surveyListQuestionnaires();
            renderSurveyList();
        } catch (err) {
            showError('创建失败: ' + err.message);
        }
    }

    async function handleSurveyCopy(id) {
        var newName = prompt('请输入新问卷名称（留空则自动命名）：');
        if (newName === null) return;
        try {
            await api.surveyCopyQuestionnaire(id, newName.trim());
            surveyState.questionnaires = await api.surveyListQuestionnaires();
            renderSurveyList();
        } catch (err) {
            showError('复制失败: ' + err.message);
        }
    }

    async function handleSurveyEditName(id, currentName, currentDesc) {
        var newName = prompt('修改问卷名称：', currentName);
        if (!newName || !newName.trim()) return;
        var newDesc = prompt('修改问卷说明：', currentDesc);
        if (newDesc === null) return;
        try {
            await api.surveyUpdateQuestionnaire(id, newName.trim(), newDesc.trim());
            surveyState.questionnaires = await api.surveyListQuestionnaires();
            renderSurveyList();
        } catch (err) {
            showError('修改失败: ' + err.message);
        }
    }

    async function handleSurveyDelete(id) {
        var qn = surveyState.questionnaires.find(function (q) { return q.id === id; });
        var name = qn ? qn.name : id;
        if (!confirm('确定要删除问卷【' + name + '】及其所有题目吗？此操作不可恢复。')) return;
        try {
            await api.surveyDeleteQuestionnaire(id);
            surveyState.questionnaires = await api.surveyListQuestionnaires();
            if (surveyState.selectedId === id) {
                surveyState.selectedId = null;
                surveyState.mode = 'list';
            }
            renderSurveyList();
        } catch (err) {
            showError('删除失败: ' + err.message);
        }
    }

    // ===== Survey Manage (题目管理) =====

    async function renderSurveyManage() {
        mainContent.innerHTML = '<div class="loading">加载中...</div>';
        try {
            var detail = await api.surveyGetQuestionnaire(surveyState.selectedId);
            surveyState.detail = detail;
            buildSurveyManageHtml(detail);
        } catch (err) {
            mainContent.innerHTML = '<div class="promo-tab"><div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    function buildSurveyManageHtml(detail) {
        var questions = detail.questions || [];
        var typeLabel = { single: '单选', multi: '多选', text: '文字填写' };

        var qHtml = questions.length === 0 ? '<p style="color:#999;padding:16px 0;">暂无题目，请添加</p>' :
            questions.map(function (q, qi) {
                var opts = (q.options || []).map(function (o, oi) {
                    return '<div class="survey-option-row" data-oid="' + o.id + '">' +
                        '<span class="opt-label">' + (oi + 1) + '. </span>' +
                        '<span class="opt-text">' + escapeHtml(o.optionText) + '</span>' +
                        (o.optionScore ? '<span class="opt-score">(' + o.optionScore + '分)</span>' : '') +
                        '<button class="btn-sm btn-opt-edit" data-oid="' + o.id + '" data-text="' + escapeHtml(o.optionText) + '" data-score="' + (o.optionScore || 0) + '" data-order="' + (o.orderNum || 0) + '">编辑</button>' +
                        '<button class="btn-sm btn-opt-del" data-oid="' + o.id + '">删除</button>' +
                        '</div>';
                }).join('');

                return '<div class="survey-question-card" data-qid="' + q.id + '">' +
                    '<div class="sq-header">' +
                    '<span class="sq-num">Q' + (qi + 1) + '</span>' +
                    '<span class="sq-type-badge">' + (typeLabel[q.questionType] || q.questionType) + '</span>' +
                    (q.isRequired ? '<span class="sq-required">必填</span>' : '') +
                    '<div class="sq-actions">' +
                    '<button class="btn-sm btn-q-edit" data-qid="' + q.id + '" data-text="' + escapeHtml(q.questionText) + '" data-type="' + escapeHtml(q.questionType) + '" data-req="' + q.isRequired + '">编辑题目</button>' +
                    (q.questionType !== 'text' ? '<button class="btn-sm btn-opt-add" data-qid="' + q.id + '">添加选项</button>' : '') +
                    '<button class="btn-sm btn-danger btn-q-del" data-qid="' + q.id + '">删除题目</button>' +
                    '</div></div>' +
                    '<div class="sq-text">' + escapeHtml(q.questionText) + '</div>' +
                    (q.questionType !== 'text' ? '<div class="sq-options">' + opts + '</div>' : '') +
                    '</div>';
            }).join('');

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<div class="survey-manage-header">' +
            '<h2 class="page-title">📝 ' + escapeHtml(detail.name) + ' — 题目管理</h2>' +
            '<div class="sq-toolbar">' +
            '<button class="btn-export" id="sqBackBtn">← 返回列表</button>' +
            '<button class="btn-export" id="sqAddBtn">+ 添加题目</button>' +
            '<button class="btn-export" id="sqFillBtn">填写问卷</button>' +
            '</div></div>' +
            '<div id="sqQuestions">' + qHtml + '</div>' +
            '</div>';

        document.getElementById('sqBackBtn').addEventListener('click', function () {
            surveyState.mode = 'list';
            renderSurveyTab();
        });
        document.getElementById('sqAddBtn').addEventListener('click', function () {
            handleSurveyAddQuestion(detail.id);
        });
        document.getElementById('sqFillBtn').addEventListener('click', function () {
            surveyState.mode = 'fill';
            renderSurveyFill();
        });

        document.querySelectorAll('.btn-q-edit').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleSurveyEditQuestion(parseInt(this.dataset.qid), this.dataset.text, this.dataset.type, parseInt(this.dataset.req));
            });
        });
        document.querySelectorAll('.btn-q-del').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleSurveyDeleteQuestion(parseInt(this.dataset.qid));
            });
        });
        document.querySelectorAll('.btn-opt-add').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleSurveyAddOption(parseInt(this.dataset.qid));
            });
        });
        document.querySelectorAll('.btn-opt-edit').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleSurveyEditOption(parseInt(this.dataset.oid), this.dataset.text, parseInt(this.dataset.score), parseInt(this.dataset.order));
            });
        });
        document.querySelectorAll('.btn-opt-del').forEach(function (btn) {
            btn.addEventListener('click', function () {
                handleSurveyDeleteOption(parseInt(this.dataset.oid));
            });
        });
    }

    async function handleSurveyAddQuestion(questionnaireId) {
        var text = prompt('请输入题目内容：');
        if (!text || !text.trim()) return;
        var typeInput = prompt('题目类型（single=单选 / multi=多选 / text=文字填写）：', 'single');
        if (typeInput === null) return;
        var type = ['single', 'multi', 'text'].indexOf(typeInput.trim()) >= 0 ? typeInput.trim() : 'single';
        var reqInput = prompt('是否必填？（1=是 / 0=否）：', '1');
        var required = reqInput === '0' ? 0 : 1;
        try {
            await api.surveyAddQuestion(questionnaireId, text.trim(), type, required);
            await renderSurveyManage();
        } catch (err) {
            showError('添加题目失败: ' + err.message);
        }
    }

    async function handleSurveyEditQuestion(id, currentText, currentType, currentReq) {
        var text = prompt('修改题目内容：', currentText);
        if (!text || !text.trim()) return;
        var typeInput = prompt('题目类型（single=单选 / multi=多选 / text=文字填写）：', currentType);
        if (typeInput === null) return;
        var type = ['single', 'multi', 'text'].indexOf(typeInput.trim()) >= 0 ? typeInput.trim() : currentType;
        var reqInput = prompt('是否必填？（1=是 / 0=否）：', String(currentReq));
        var required = reqInput === '0' ? 0 : 1;
        try {
            await api.surveyUpdateQuestion(id, text.trim(), type, required);
            await renderSurveyManage();
        } catch (err) {
            showError('修改题目失败: ' + err.message);
        }
    }

    async function handleSurveyDeleteQuestion(id) {
        if (!confirm('确定删除该题目及其所有选项吗？')) return;
        try {
            await api.surveyDeleteQuestion(id);
            await renderSurveyManage();
        } catch (err) {
            showError('删除题目失败: ' + err.message);
        }
    }

    async function handleSurveyAddOption(questionId) {
        var text = prompt('请输入选项内容：');
        if (!text || !text.trim()) return;
        var scoreInput = prompt('请输入选项分值（整数，无分值填0）：', '0');
        var score = parseInt(scoreInput) || 0;
        try {
            await api.surveyAddOption(questionId, text.trim(), score, 0);
            await renderSurveyManage();
        } catch (err) {
            showError('添加选项失败: ' + err.message);
        }
    }

    async function handleSurveyEditOption(id, currentText, currentScore, currentOrder) {
        var text = prompt('修改选项内容：', currentText);
        if (!text || !text.trim()) return;
        var scoreInput = prompt('修改选项分值：', String(currentScore));
        var score = parseInt(scoreInput) || 0;
        try {
            await api.surveyUpdateOption(id, text.trim(), score, currentOrder);
            await renderSurveyManage();
        } catch (err) {
            showError('修改选项失败: ' + err.message);
        }
    }

    async function handleSurveyDeleteOption(id) {
        if (!confirm('确定删除该选项吗？')) return;
        try {
            await api.surveyDeleteOption(id);
            await renderSurveyManage();
        } catch (err) {
            showError('删除选项失败: ' + err.message);
        }
    }

    // ===== Survey Fill (填写问卷) =====

    async function renderSurveyFill() {
        mainContent.innerHTML = '<div class="loading">加载中...</div>';
        try {
            var detail = await api.surveyGetQuestionnaire(surveyState.selectedId);
            surveyState.detail = detail;
            buildSurveyFillHtml(detail);
        } catch (err) {
            mainContent.innerHTML = '<div class="promo-tab"><div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    function buildSurveyFillHtml(detail) {
        var questions = detail.questions || [];

        var qHtml = questions.map(function (q, qi) {
            var inputHtml = '';
            if (q.questionType === 'text') {
                inputHtml = '<textarea class="survey-fill-textarea" data-qid="' + q.id + '" rows="3" placeholder="请输入您的建议..."></textarea>';
            } else if (q.questionType === 'multi') {
                var opts = (q.options || []).map(function (o) {
                    return '<label class="survey-fill-opt">' +
                        '<input type="checkbox" name="q_' + q.id + '" value="' + o.id + '" data-text="' + escapeHtml(o.optionText) + '"> ' +
                        escapeHtml(o.optionText) +
                        '</label>';
                }).join('');
                inputHtml = '<div class="survey-fill-opts">' + opts + '</div>';
            } else {
                var opts = (q.options || []).map(function (o) {
                    return '<label class="survey-fill-opt">' +
                        '<input type="radio" name="q_' + q.id + '" value="' + o.id + '" data-text="' + escapeHtml(o.optionText) + '"> ' +
                        escapeHtml(o.optionText) +
                        '</label>';
                }).join('');
                inputHtml = '<div class="survey-fill-opts">' + opts + '</div>';
            }

            return '<div class="survey-fill-question" data-qid="' + q.id + '" data-type="' + q.questionType + '" data-text="' + escapeHtml(q.questionText) + '" data-required="' + q.isRequired + '">' +
                '<div class="sfq-num">Q' + (qi + 1) + (q.isRequired ? ' <span class="sfq-star">*</span>' : '') + '</div>' +
                '<div class="sfq-text">' + escapeHtml(q.questionText) + '</div>' +
                inputHtml +
                '</div>';
        }).join('');

        mainContent.innerHTML =
            '<div class="promo-tab survey-fill-wrap">' +
            '<div class="survey-fill-header">' +
            '<h2 class="page-title">📋 ' + escapeHtml(detail.name) + '</h2>' +
            (detail.description ? '<p class="survey-fill-desc">' + escapeHtml(detail.description) + '</p>' : '') +
            '<button class="btn-export" id="sfBackBtn">← 返回列表</button>' +
            '</div>' +
            '<div class="survey-fill-body">' +
            '<div class="survey-emp-row">' +
            '<label>员工编号 <span class="sfq-star">*</span></label>' +
            '<input type="text" id="sfEmployeeNo" placeholder="请输入员工编号" class="survey-emp-input">' +
            '</div>' +
            qHtml +
            '<div class="survey-fill-footer">' +
            '<button class="btn-survey-submit" id="sfSubmitBtn">提交问卷</button>' +
            '</div>' +
            '</div></div>';

        document.getElementById('sfBackBtn').addEventListener('click', function () {
            surveyState.mode = 'list';
            renderSurveyTab();
        });

        document.getElementById('sfSubmitBtn').addEventListener('click', function () {
            handleSurveySubmit(detail);
        });
    }

    async function handleSurveySubmit(detail) {
        var employeeNo = document.getElementById('sfEmployeeNo').value.trim();
        if (!employeeNo) {
            alert('请输入员工编号');
            document.getElementById('sfEmployeeNo').focus();
            return;
        }

        var answers = [];
        var valid = true;
        var questions = detail.questions || [];

        for (var i = 0; i < questions.length; i++) {
            var q = questions[i];
            var answer = { questionId: q.id, questionText: q.questionText, questionType: q.questionType, answer: '' };

            if (q.questionType === 'text') {
                var ta = document.querySelector('.survey-fill-textarea[data-qid="' + q.id + '"]');
                answer.answer = ta ? ta.value.trim() : '';
            } else if (q.questionType === 'multi') {
                var checked = document.querySelectorAll('input[name="q_' + q.id + '"]:checked');
                var selected = [];
                checked.forEach(function (el) { selected.push(el.dataset.text); });
                answer.answer = selected.join('；');
            } else {
                var radio = document.querySelector('input[name="q_' + q.id + '"]:checked');
                answer.answer = radio ? radio.dataset.text : '';
            }

            if (q.isRequired && !answer.answer) {
                alert('第' + (i + 1) + '题【' + q.questionText.substring(0, 20) + '...】为必填项，请作答');
                valid = false;
                break;
            }
            answers.push(answer);
        }

        if (!valid) return;

        try {
            var btn = document.getElementById('sfSubmitBtn');
            btn.disabled = true;
            btn.textContent = '提交中...';
            await api.surveySubmit(detail.id, employeeNo, answers);
            alert('问卷提交成功！感谢您的参与。');
            surveyState.mode = 'list';
            renderSurveyTab();
        } catch (err) {
            showError('提交失败: ' + err.message);
            var btn2 = document.getElementById('sfSubmitBtn');
            if (btn2) { btn2.disabled = false; btn2.textContent = '提交问卷'; }
        }
    }

    // ===== Survey Submissions (查看提交记录) =====

    function buildSubTabBar(qnName, activeView, subsCount) {
        var tabStyle = function(v) {
            return 'padding:8px 22px;border:none;border-bottom:2px solid ' +
                (activeView === v ? '#1976d2' : 'transparent') +
                ';background:none;cursor:pointer;font-size:13px;font-weight:' +
                (activeView === v ? '700' : '400') +
                ';color:' + (activeView === v ? '#1976d2' : '#666') +
                ';margin-bottom:-2px;transition:color .15s;';
        };
        return '<div class="promo-tab">' +
            '<div class="survey-manage-header">' +
            '<h2 class="page-title">📊 ' + escapeHtml(qnName) + '</h2>' +
            '<button class="btn-export" id="subBackBtn">← 返回列表</button>' +
            '</div>' +
            '<div style="display:flex;gap:0;margin-bottom:16px;border-bottom:2px solid #e8eaf6;">' +
            '<button id="subTabDetail" style="' + tabStyle('detail') + '">提交明细（' + subsCount + ' 条）</button>' +
            '<button id="subTabSection" style="' + tabStyle('section') + '">月度课室满意度</button>' +
            '</div>';
    }

    async function renderSurveySubmissions() {
        mainContent.innerHTML = '<div class="loading">加载中...</div>';
        try {
            var qnId = surveyState.selectedId;
            var qn = surveyState.questionnaires.find(function (q) { return q.id === qnId; });
            var qnName = qn ? qn.name : ('问卷' + qnId);
            var view = surveyState.submissionsView || 'detail';

            if (view === 'section') {
                // 月度课室满意度视图
                var _r2 = await Promise.all([
                    api.surveySectionStats(qnId),
                    api.surveyGetSubmissions(qnId)
                ]);
                var statsData = _r2[0];
                var subsForCount = _r2[1];

                var sections = statsData.sections || [];
                var maxScore = statsData.maxPossibleScore || 0;

                var thS = '<th style="background:#1565c0;color:#fff;padding:10px 14px;white-space:nowrap;text-align:center;">部门</th>' +
                    '<th style="background:#1565c0;color:#fff;padding:10px 14px;white-space:nowrap;text-align:center;">课室</th>' +
                    '<th style="background:#1565c0;color:#fff;padding:10px 14px;white-space:nowrap;text-align:center;">参与调查人数</th>' +
                    '<th style="background:#1565c0;color:#fff;padding:10px 14px;white-space:nowrap;text-align:center;">满意度均分</th>' +
                    '<th style="background:#1565c0;color:#fff;padding:10px 14px;white-space:nowrap;text-align:center;">满意度</th>';

                var tdBase = 'padding:9px 14px;border-bottom:1px solid #e8eaf6;';
                var secRows = sections.length === 0
                    ? '<tr><td colspan="5" style="text-align:center;color:#999;padding:30px;">暂无提交数据</td></tr>'
                    : sections.map(function(sec) {
                        var satColor = sec.satisfactionRate >= 80 ? '#52c41a' : sec.satisfactionRate >= 60 ? '#fa8c16' : '#f5222d';
                        return '<tr>' +
                            '<td style="' + tdBase + 'text-align:center;">' + escapeHtml(sec.dept || '') + '</td>' +
                            '<td style="' + tdBase + 'text-align:center;">' + escapeHtml(sec.sectionName || '') + '</td>' +
                            '<td style="' + tdBase + 'text-align:center;">' + sec.participants + ' 人</td>' +
                            '<td style="' + tdBase + 'text-align:center;">' + sec.avgScore + ' 分</td>' +
                            '<td style="' + tdBase + 'text-align:center;font-weight:600;color:' + satColor + ';">' + sec.satisfactionRate + '%</td>' +
                            '</tr>';
                    }).join('');

                var statsNote = maxScore > 0
                    ? '<p style="color:#888;font-size:12px;margin:0 0 10px;">题目满分：' + maxScore + ' 分　满意度 = 实际总分 ÷ （满分 × 参与人数）× 100%</p>'
                    : '';

                mainContent.innerHTML = buildSubTabBar(qnName, 'section', subsForCount.length) +
                    statsNote +
                    '<div style="overflow-x:auto;">' +
                    '<table style="border-collapse:collapse;width:100%;font-size:13px;">' +
                    '<thead><tr>' + thS + '</tr></thead>' +
                    '<tbody>' + secRows + '</tbody>' +
                    '</table></div></div>';

            } else {
                // 提交明细视图（原逻辑）
                var _res = await Promise.all([
                    api.surveyGetQuestionnaire(qnId),
                    api.surveyGetSubmissions(qnId)
                ]);
                var detail = _res[0];
                var subs = _res[1];
                var questions = (detail && detail.questions) ? detail.questions : [];

                function wrapText10(str) {
                    var result = '';
                    for (var i = 0; i < str.length; i += 10) {
                        if (result) result += '<br>';
                        result += escapeHtml(str.substring(i, i + 10));
                    }
                    return result || escapeHtml(str);
                }

                var thHtml =
                    '<th style="width:50px;text-align:center;white-space:nowrap;">编号</th>' +
                    questions.map(function (q) {
                        var txt = q.questionText || '';
                        return '<th title="' + escapeHtml(txt) + '" style="min-width:90px;max-width:180px;text-align:center;line-height:1.5;">' +
                            wrapText10(txt) + '</th>';
                    }).join('') +
                    '<th style="width:80px;white-space:nowrap;">提交人</th>' +
                    '<th style="width:152px;white-space:nowrap;">提交时间</th>' +
                    '<th style="width:120px;white-space:nowrap;">工号</th>';

                var colCount = questions.length + 4;
                var rows = subs.length === 0
                    ? '<tr><td colspan="' + colCount + '" style="text-align:center;color:#999;padding:30px;">暂无提交记录</td></tr>'
                    : subs.map(function (s, idx) {
                        var answersMap = {};
                        try {
                            var parsed = JSON.parse(s.answers || '[]');
                            parsed.forEach(function (a) {
                                if (a.questionId) answersMap[String(a.questionId)] = a.answer || '';
                            });
                        } catch (e) {}
                        var qCells = questions.map(function (q) {
                            return '<td style="padding:10px 12px;color:#333;min-width:80px;">' +
                                escapeHtml(answersMap[String(q.id)] || '') + '</td>';
                        }).join('');
                        var submitTime = s.submitTime
                            ? String(s.submitTime).replace('T', ' ').substring(0, 19)
                            : '—';
                        return '<tr>' +
                            '<td style="text-align:center;color:#888;padding:10px 12px;">' + (idx + 1) + '</td>' +
                            qCells +
                            '<td style="padding:10px 12px;">' + escapeHtml(s.employeeName || '—') + '</td>' +
                            '<td style="padding:10px 12px;white-space:nowrap;">' + escapeHtml(submitTime) + '</td>' +
                            '<td style="padding:10px 12px;">' + escapeHtml(s.employeeNo || '') + '</td>' +
                            '</tr>';
                    }).join('');

                mainContent.innerHTML = buildSubTabBar(qnName, 'detail', subs.length) +
                    '<div class="table-container" style="overflow-x:auto;">' +
                    '<table class="manage-table" style="min-width:max-content;"><thead><tr>' +
                    thHtml + '</tr></thead><tbody>' + rows + '</tbody></table></div></div>';
            }

            document.getElementById('subBackBtn').addEventListener('click', function () {
                surveyState.mode = 'list';
                surveyState.submissionsView = 'detail';
                renderSurveyTab();
            });
            document.getElementById('subTabDetail').addEventListener('click', function () {
                surveyState.submissionsView = 'detail';
                renderSurveySubmissions();
            });
            document.getElementById('subTabSection').addEventListener('click', function () {
                surveyState.submissionsView = 'section';
                renderSurveySubmissions();
            });
        } catch (err) {
            mainContent.innerHTML = '<div class="promo-tab"><div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    // ================================================================
    // ===== 技术部月数据 2026技术部-5月 =====
    // ================================================================

    // 技术部页面状态
    var techMayData = {};          // pageKey -> record
    var techEditCell = null;       // { pageKey, rowId, colName }
    var techEditHeaderCell = null; // { pageKey, colIdx }
    var techEditValue = '';

    function isTechEditingCell(rowId, colName) {
        return techEditCell && techEditCell.rowId === rowId && techEditCell.colName === colName;
    }
    function isTechEditingHeader(pageKey, colIdx) {
        return techEditHeaderCell && techEditHeaderCell.pageKey === pageKey && techEditHeaderCell.colIdx === colIdx;
    }

    function startTechEditCell(pageKey, rowId, colName, val) {
        finishTechEditCell();
        finishTechEditHeader();
        techEditCell = { pageKey: pageKey, rowId: rowId, colName: colName };
        techEditValue = val !== undefined && val !== null ? String(val) : '';
        renderTechMayTab();
        var inp = document.querySelector('.tech-cell-input');
        if (inp) { inp.focus(); inp.select(); }
    }

    function finishTechEditCell() {
        if (!techEditCell) return;
        var info = techEditCell;
        var val = techEditValue;
        techEditCell = null;
        techEditValue = '';
        // Optimistic update local cache
        if (techMayData[info.pageKey]) {
            techMayData[info.pageKey].rows = techMayData[info.pageKey].rows.map(function(r) {
                if (r.id === info.rowId) {
                    var copy = Object.assign({}, r);
                    copy[info.colName] = val;
                    return copy;
                }
                return r;
            });
        }
        renderTechMayTab();
        api.updateQualityCell(info.pageKey, info.rowId, info.colName, val).catch(function(e) {
            showError('保存失败: ' + e.message);
            delete techMayData[info.pageKey];
            renderTechMayTab();
        });
    }

    function startTechEditHeader(pageKey, colIdx, val) {
        finishTechEditCell();
        finishTechEditHeader();
        techEditHeaderCell = { pageKey: pageKey, colIdx: colIdx };
        techEditValue = val !== undefined && val !== null ? String(val) : '';
        renderTechMayTab();
        var inp = document.querySelector('.tech-header-input');
        if (inp) { inp.focus(); inp.select(); }
    }

    function finishTechEditHeader() {
        if (!techEditHeaderCell) return;
        var info = techEditHeaderCell;
        var val = techEditValue;
        techEditHeaderCell = null;
        techEditValue = '';
        if (techMayData[info.pageKey] && techMayData[info.pageKey].headers) {
            var hdrs = techMayData[info.pageKey].headers.slice();
            hdrs[info.colIdx] = val;
            techMayData[info.pageKey].headers = hdrs;
        }
        renderTechMayTab();
        api.updateQualityHeader(info.pageKey, info.colIdx, val).catch(function(e) {
            showError('标题保存失败: ' + e.message);
        });
    }

    // Global click delegation for tech dept cells
    document.addEventListener('click', function(e) {
        var tcell = e.target.closest('.tech-editable-cell');
        var thcell = e.target.closest('.tech-editable-header');
        var addBtn = e.target.closest('.tech-add-row-btn');
        var delBtn = e.target.closest('.tech-del-row-btn');
        var insertColBtn = e.target.closest('.tech-insert-col-btn');
        var delColBtn = e.target.closest('.tech-del-col-btn');

        if (!tcell && !thcell && !addBtn && !delBtn && !insertColBtn && !delColBtn) {
            if (!e.target.closest('.tech-cell-input') && !e.target.closest('.tech-header-input')) {
                if (techEditCell) finishTechEditCell();
                if (techEditHeaderCell) finishTechEditHeader();
            }
            return;
        }
        if (tcell) {
            var pageKey = tcell.dataset.page;
            var rowId = parseInt(tcell.dataset.rowid);
            var colName = tcell.dataset.col;
            var val = tcell.dataset.value;
            startTechEditCell(pageKey, rowId, colName, val);
        }
        if (thcell) {
            var pageKey = thcell.dataset.page;
            var colIdx = parseInt(thcell.dataset.colidx);
            var val = thcell.dataset.value;
            startTechEditHeader(pageKey, colIdx, val);
        }
        if (addBtn) {
            var pageKey = addBtn.dataset.page;
            techAddRow(pageKey);
        }
        if (delBtn) {
            var pageKey = delBtn.dataset.page;
            var rowId = parseInt(delBtn.dataset.rowid);
            techDeleteRow(pageKey, rowId);
        }
        if (insertColBtn) {
            var pageKey = insertColBtn.dataset.page;
            var afterIdx = parseInt(insertColBtn.dataset.after);
            techInsertColumn(pageKey, afterIdx);
        }
        if (delColBtn) {
            var pageKey = delColBtn.dataset.page;
            var colIdx = parseInt(delColBtn.dataset.colidx);
            techDeleteColumn(pageKey, colIdx);
        }
    });

    document.addEventListener('keydown', function(e) {
        if (techEditCell || techEditHeaderCell) {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (techEditCell) finishTechEditCell();
                if (techEditHeaderCell) finishTechEditHeader();
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                techEditCell = null;
                techEditHeaderCell = null;
                techEditValue = '';
                renderTechMayTab();
            }
        }
    });

    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('tech-cell-input') ||
            e.target.classList.contains('tech-header-input')) {
            techEditValue = e.target.value;
        }
    });

    document.addEventListener('blur', function(e) {
        if (e.target.classList.contains('tech-cell-input')) finishTechEditCell();
        if (e.target.classList.contains('tech-header-input')) finishTechEditHeader();
    }, true);

    async function techAddRow(pageKey) {
        try {
            var record = techMayData[pageKey];
            if (!record) return;
            var cols = record.columns || [];
            var newRow = {};
            cols.forEach(function(c) { newRow[c] = ''; });
            // Auto seq_no if applicable
            if (cols.indexOf('seq_no') >= 0) {
                var lastSeq = 0;
                (record.rows || []).forEach(function(r) {
                    var n = parseInt(r.seq_no);
                    if (!isNaN(n) && n > lastSeq) lastSeq = n;
                });
                newRow.seq_no = String(lastSeq + 1);
            }
            var result = await api.addQualityRow(pageKey, newRow);
            // Refresh data
            delete techMayData[pageKey];
            renderTechMayTab();
        } catch (e) {
            showError('新增失败: ' + e.message);
        }
    }

    async function techDeleteRow(pageKey, rowId) {
        if (!confirm('确认删除这一行？')) return;
        try {
            await api.deleteQualityRow(pageKey, rowId);
            delete techMayData[pageKey];
            renderTechMayTab();
        } catch (e) {
            showError('删除失败: ' + e.message);
        }
    }

    async function techInsertColumn(pageKey, afterIdx) {
        var label = prompt('请输入新列的标题名称:', '新列');
        if (label === null) return;
        label = label.trim();
        if (!label) { showError('列标题不能为空'); return; }
        try {
            await api.addColumn(pageKey, afterIdx, label);
            delete techMayData[pageKey];
            renderTechMayTab();
        } catch (e) {
            showError('插入列失败: ' + e.message);
        }
    }

    async function techDeleteColumn(pageKey, colIdx) {
        var record = techMayData[pageKey];
        var headerName = (record && record.headers && record.headers[colIdx]) ? record.headers[colIdx] : '此列';
        if (!confirm('确认删除列"' + headerName + '"？该列所有数据将被永久删除，不可恢复！')) return;
        try {
            await api.deleteColumn(pageKey, colIdx);
            delete techMayData[pageKey];
            renderTechMayTab();
        } catch (e) {
            showError('删除列失败: ' + e.message);
        }
    }

    // ===== Main entry for tech dept tab =====
    async function renderTechMayTab() {
        var pageKey = currentTab;
        var pageName = techMayPageNames[pageKey] || pageKey;

        // If we have cached data and no pending re-fetch, render immediately
        if (techMayData[pageKey]) {
            renderTechMayPage(pageKey, pageName, techMayData[pageKey]);
            return;
        }

        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(pageName) + '</h2>' +
            '<div class="loading">加载数据中...</div></div>';

        try {
            var record = await api.fetchQualityByPage(pageKey);
            techMayData[pageKey] = record;
            renderTechMayPage(pageKey, pageName, record);
        } catch (e) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(pageName) + '</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(e.message) + '</div></div>';
        }
    }

    function renderTechMayPage(pageKey, pageName, record) {
        switch (pageKey) {
            case 'tech-may-2026-kpi':      renderTech2026Kpi(record); break;
            case 'tech-may-review-kpi':    renderTechReviewKpi(record); break;
            case 'tech-may-analysis':      renderTechAnalysis(record); break;
            case 'tech-may-key-actions':   renderTechKeyActions(record); break;
            case 'tech-may-communication': renderTechCommunication(record); break;
            case 'tech-may-score-trend':   renderTechScoreTrend(record); break;
            default:
                mainContent.innerHTML = '<div class="promo-tab"><div class="empty">未知页面</div></div>';
        }
    }

    // 构造可编辑单元格HTML
    function techCell(pageKey, rowId, colName, rawVal) {
        var val = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
        if (isTechEditingCell(rowId, colName)) {
            return '<input type="text" class="tech-cell-input cell-input" value="' +
                escapeHtml(techEditValue) + '">';
        }
        var display = val === '' ? '<span class="placeholder">-</span>' : escapeHtml(val);
        return '<div class="tech-editable-cell editable-cell" data-page="' + pageKey +
            '" data-rowid="' + rowId + '" data-col="' + escapeHtml(colName) +
            '" data-value="' + escapeHtml(val) + '">' + display + '</div>';
    }

    // 构造可编辑表头HTML
    function techHeader(pageKey, colIdx, labelVal) {
        var val = labelVal !== undefined && labelVal !== null ? String(labelVal) : '';
        if (isTechEditingHeader(pageKey, colIdx)) {
            return '<input type="text" class="tech-header-input" style="width:90%;font-weight:600;font-size:inherit;background:#fffbe6;border:1px solid #f0a500;border-radius:3px;padding:2px 4px;" value="' +
                escapeHtml(techEditValue) + '">';
        }
        return '<div class="tech-editable-header" data-page="' + pageKey +
            '" data-colidx="' + colIdx + '" data-value="' + escapeHtml(val) +
            '" style="cursor:pointer;" title="点击编辑标题">' + escapeHtml(val) + ' ✎</div>';
    }

    function techReadHeader(label) {
        return escapeHtml(label !== undefined && label !== null ? String(label) : '');
    }

    // Header with insert-after and delete-column action buttons (for editable columns)
    function techHeaderWithActions(pageKey, colIdx, labelVal) {
        var val = labelVal !== undefined && labelVal !== null ? String(labelVal) : '';
        if (isTechEditingHeader(pageKey, colIdx)) {
            return '<input type="text" class="tech-header-input" ' +
                'style="width:80%;font-weight:600;font-size:inherit;background:#fffbe6;border:1px solid #f0a500;border-radius:3px;padding:2px 4px;" ' +
                'value="' + escapeHtml(techEditValue) + '">';
        }
        return '<div class="tech-editable-header" data-page="' + pageKey +
            '" data-colidx="' + colIdx + '" data-value="' + escapeHtml(val) +
            '" style="cursor:pointer;display:block;margin-bottom:3px" title="点击编辑标题">' +
            escapeHtml(val) + ' ✎</div>' +
            '<div style="display:flex;gap:2px;justify-content:center">' +
            '<button class="tech-insert-col-btn" data-page="' + pageKey + '" data-after="' + colIdx +
            '" style="padding:1px 5px;background:#4caf50;color:#fff;border:none;border-radius:2px;cursor:pointer;font-size:10px;line-height:1.5" title="在此列后插入新列">+列</button>' +
            '<button class="tech-del-col-btn" data-page="' + pageKey + '" data-colidx="' + colIdx +
            '" style="padding:1px 5px;background:#e53935;color:#fff;border:none;border-radius:2px;cursor:pointer;font-size:10px;line-height:1.5" title="删除此列">删列</button>' +
            '</div>';
    }

    // Calculate rowspans for the first column: groups consecutive empty values under the last non-empty
    function calcFirstColRowspans(rows, firstColName) {
        var spans = new Array(rows.length).fill(1);
        var i = 0;
        while (i < rows.length) {
            var val = rows[i][firstColName];
            if (val !== null && val !== undefined && String(val).trim() !== '') {
                var span = 1, j = i + 1;
                while (j < rows.length) {
                    var nv = rows[j][firstColName];
                    if (nv === null || nv === undefined || String(nv).trim() === '') { span++; j++; }
                    else break;
                }
                spans[i] = span;
                for (var k = i + 1; k < j; k++) spans[k] = 0;
                i = j;
            } else {
                i++;
            }
        }
        return spans;
    }

    function techWrap(pageName, tableHtml, extraHtml) {
        return '<div class="promo-tab">' +
            '<h2 class="page-title">2026技术部-5月 — ' + escapeHtml(pageName) + '</h2>' +
            tableHtml + (extraHtml || '') + '</div>';
    }

    // ================================================================
    // [1] 2026年指标 — 只读展示
    // ================================================================
    function renderTech2026Kpi(record) {
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows = record.rows || [];

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';
        html += '<tr><th colspan="' + headers.length + '" class="main-title">2026年度技术部指标目标</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            html += '<th>' + techReadHeader(headers[i]) + '</th>';
        }
        html += '</tr></thead><tbody>';
        for (var ri = 0; ri < rows.length; ri++) {
            html += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var v = rows[ri][columns[ci]];
                var txt = v !== undefined && v !== null ? escapeHtml(String(v)) : '-';
                html += '<td style="white-space:pre-wrap">' + txt + '</td>';
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';
        mainContent.innerHTML = techWrap('2026年指标', html);
    }

    // ================================================================
    // [2] 回顾-指标完成 — 第1列合并居中；从第3列起可编辑，支持新增/删除列
    // ================================================================
    function renderTechReviewKpi(record) {
        var pageKey = 'tech-may-review-kpi';
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows = record.rows || [];
        var EDIT_FROM = 2;

        var rowspans = calcFirstColRowspans(rows, columns[0]);

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';
        html += '<tr><th colspan="' + headers.length + '" class="main-title">二、指标完成情况</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            if (i >= EDIT_FROM) {
                html += '<th style="min-width:90px">' + techHeaderWithActions(pageKey, i, headers[i]) + '</th>';
            } else {
                html += '<th>' + techReadHeader(headers[i]) + '</th>';
            }
        }
        html += '</tr></thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            html += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var rawVal = row[colName];
                var val = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';

                if (ci === 0) {
                    if (rowspans[ri] === 0) continue;
                    var rs = rowspans[ri];
                    html += '<td' + (rs > 1 ? ' rowspan="' + rs + '"' : '') +
                        ' style="white-space:pre-wrap;font-weight:600;text-align:center;vertical-align:middle">' +
                        escapeHtml(val) + '</td>';
                } else if (ci >= EDIT_FROM) {
                    var sty = '';
                    if (colName === 'completed_1' || colName === 'completed_2') {
                        sty = val === '是' ? 'background:#e6f4ea;color:#137333;font-weight:600;text-align:center'
                                           : (val === '否' ? 'background:#fce8e6;color:#c5221f;font-weight:600;text-align:center' : '');
                    }
                    html += '<td style="white-space:pre-wrap;' + sty + '">' +
                        techCell(pageKey, row.id, colName, rawVal) + '</td>';
                } else {
                    html += '<td style="white-space:pre-wrap">' + escapeHtml(val) + '</td>';
                }
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';
        mainContent.innerHTML = techWrap('回顾-指标完成', html);
    }

    // ================================================================
    // [3] 分析及下阶段目标 — 第1列合并居中；从第3列起可编辑，支持新增/删除列
    // ================================================================
    function renderTechAnalysis(record) {
        var pageKey = 'tech-may-analysis';
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows = record.rows || [];
        var EDIT_FROM = 2;

        var rowspans = calcFirstColRowspans(rows, columns[0]);

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';
        html += '<tr><th colspan="' + headers.length + '" class="main-title">三、技术部KPI指标分析及下阶段目标</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            if (i >= EDIT_FROM) {
                html += '<th style="min-width:140px">' + techHeaderWithActions(pageKey, i, headers[i]) + '</th>';
            } else {
                html += '<th>' + techReadHeader(headers[i]) + '</th>';
            }
        }
        html += '</tr></thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            html += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var rawVal = row[colName];
                var val = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';

                if (ci === 0) {
                    if (rowspans[ri] === 0) continue;
                    var rs = rowspans[ri];
                    html += '<td' + (rs > 1 ? ' rowspan="' + rs + '"' : '') +
                        ' style="white-space:pre-wrap;font-weight:600;text-align:center;vertical-align:middle">' +
                        escapeHtml(val) + '</td>';
                } else if (ci >= EDIT_FROM) {
                    html += '<td style="white-space:pre-wrap;min-width:140px">' +
                        techCell(pageKey, row.id, colName, rawVal) + '</td>';
                } else {
                    html += '<td style="white-space:pre-wrap">' + escapeHtml(val) + '</td>';
                }
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';
        mainContent.innerHTML = techWrap('分析及下阶段目标', html);
    }

    // ================================================================
    // [4] 关键举措 — 从"行动计划"(第3列, index=2)起可编辑
    // ================================================================
    function renderTechKeyActions(record) {
        var pageKey = 'tech-may-key-actions';
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows = record.rows || [];
        var EDIT_FROM = 2; // 行动计划 及之后

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';
        html += '<tr><th colspan="' + headers.length + '" class="main-title">四、行动计划（关键举措）</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            html += '<th style="min-width:' + (i >= EDIT_FROM ? '160' : '60') + 'px">' +
                techReadHeader(headers[i]) + '</th>';
        }
        html += '</tr></thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            html += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var rawVal = row[colName];
                var val = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
                if (ci >= EDIT_FROM) {
                    html += '<td style="white-space:pre-wrap;min-width:160px">' +
                        techCell(pageKey, row.id, colName, rawVal) + '</td>';
                } else {
                    html += '<td style="white-space:pre-wrap;text-align:center">' + escapeHtml(val) + '</td>';
                }
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';
        mainContent.innerHTML = techWrap('关键举措', html);
    }

    // ================================================================
    // [5] 沟通事项 — 从"沟通事项名称"(第2列, index=1)起可编辑，可新增/删除行
    // ================================================================
    function renderTechCommunication(record) {
        var pageKey = 'tech-may-communication';
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows = record.rows || [];
        var EDIT_FROM = 1; // 沟通事项名称 及之后

        var html = '<div class="toolbar" style="margin-bottom:10px"><div class="toolbar-left">' +
            '<button class="tech-add-row-btn btn-primary" data-page="' + pageKey +
            '" style="padding:6px 16px;background:#1a73e8;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:13px">+ 新增沟通事项</button>' +
            '</div></div>';

        html += '<div class="table-container"><table class="data-table quality-table"><thead>';
        html += '<tr><th colspan="' + (headers.length + 1) + '" class="main-title">五、资源需求/沟通事项</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            html += '<th style="min-width:' + (i >= EDIT_FROM ? '120' : '50') + 'px">' +
                techReadHeader(headers[i]) + '</th>';
        }
        html += '<th style="width:60px">操作</th></tr></thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            html += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var rawVal = row[colName];
                var val = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
                if (ci >= EDIT_FROM) {
                    html += '<td style="white-space:pre-wrap;min-width:120px">' +
                        techCell(pageKey, row.id, colName, rawVal) + '</td>';
                } else {
                    html += '<td style="text-align:center">' + escapeHtml(val) + '</td>';
                }
            }
            html += '<td style="text-align:center">' +
                '<button class="tech-del-row-btn" data-page="' + pageKey + '" data-rowid="' + row.id +
                '" style="padding:2px 8px;background:#f44336;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:12px">删除</button>' +
                '</td></tr>';
        }
        if (rows.length === 0) {
            html += '<tr><td colspan="' + (headers.length + 1) + '" style="text-align:center;color:#999">暂无沟通事项</td></tr>';
        }
        html += '</tbody></table></div>';
        mainContent.innerHTML = techWrap('沟通事项', html);
    }

    // ================================================================
    // [6] 部门指标得分趋势图 — 从"1月得分"(第2列, index=1)起可编辑，生成折线图
    // ================================================================
    function renderTechScoreTrend(record) {
        var pageKey = 'tech-may-score-trend';
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows = record.rows || [];
        var EDIT_FROM = 1; // 1月得分 及之后

        // 表格
        var tableHtml = '<div class="table-container"><table class="data-table quality-table"><thead>';
        tableHtml += '<tr><th colspan="' + headers.length + '" class="main-title">部门指标月度得分趋势</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            if (i >= EDIT_FROM) {
                tableHtml += '<th style="min-width:70px">' + techHeader(pageKey, i, headers[i]) + '</th>';
            } else {
                tableHtml += '<th>' + techReadHeader(headers[i]) + '</th>';
            }
        }
        tableHtml += '</tr></thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            tableHtml += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var rawVal = row[colName];
                if (ci >= EDIT_FROM) {
                    tableHtml += '<td style="text-align:center">' +
                        techCell(pageKey, row.id, colName, rawVal) + '</td>';
                } else {
                    var v = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
                    tableHtml += '<td style="font-weight:600;text-align:center">' + escapeHtml(v) + '</td>';
                }
            }
            tableHtml += '</tr>';
        }
        tableHtml += '</tbody></table></div>';

        // 折线图（SVG）
        var chartLabels = [];
        var chartScores = [];
        for (var i = EDIT_FROM; i < headers.length; i++) {
            var label = String(headers[i] || '').replace('得分', '').replace('份', '');
            chartLabels.push(label);
        }
        if (rows.length > 0) {
            var dataRow = rows[0];
            for (var i = EDIT_FROM; i < columns.length; i++) {
                var v = dataRow[columns[i]];
                var num = parseFloat(v);
                chartScores.push(isNaN(num) ? null : num);
            }
        }

        var chartHtml = buildScoreSvgChart(chartLabels, chartScores);

        mainContent.innerHTML = techWrap('部门指标得分趋势图', tableHtml + chartHtml);
    }

    function buildScoreSvgChart(labels, scores) {
        var validScores = scores.filter(function(v) { return v !== null; });
        if (validScores.length === 0) {
            return '<div class="empty" style="margin-top:20px">暂无得分数据，请在表格中输入各月得分后图表将自动更新</div>';
        }

        var W = 700, H = 280;
        var padL = 50, padR = 30, padT = 30, padB = 50;
        var chartW = W - padL - padR;
        var chartH = H - padT - padB;
        var n = labels.length;

        var minV = Math.min.apply(null, validScores.concat([0]));
        var maxV = Math.max.apply(null, validScores.concat([100]));
        var rangeV = maxV - minV || 1;
        minV = Math.max(0, minV - 5);
        maxV = Math.min(110, maxV + 5);
        rangeV = maxV - minV;

        function xPos(i) { return padL + (n <= 1 ? chartW / 2 : i * chartW / (n - 1)); }
        function yPos(v) { return padT + chartH - ((v - minV) / rangeV) * chartH; }

        var svg = '<svg viewBox="0 0 ' + W + ' ' + H +
            '" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:720px;background:#fff;border-radius:8px;border:1px solid #e0e0e0;margin-top:20px;display:block">';

        // Grid lines
        var yTicks = [0, 25, 50, 75, 100].filter(function(v) { return v >= minV && v <= maxV; });
        yTicks.forEach(function(v) {
            var y = yPos(v);
            svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y +
                '" stroke="#eee" stroke-width="1"/>';
            svg += '<text x="' + (padL - 6) + '" y="' + (y + 4) +
                '" text-anchor="end" font-size="11" fill="#888">' + v + '</text>';
        });

        // X axis baseline
        svg += '<line x1="' + padL + '" y1="' + (padT + chartH) + '" x2="' + (W - padR) + '" y2="' +
            (padT + chartH) + '" stroke="#ccc" stroke-width="1"/>';

        // Area fill
        var areaPoints = [];
        var linePoints = [];
        scores.forEach(function(v, i) {
            if (v !== null) {
                var x = xPos(i), y = yPos(v);
                linePoints.push([x, y]);
                areaPoints.push([x, y]);
            }
        });
        if (areaPoints.length >= 2) {
            var first = areaPoints[0], last = areaPoints[areaPoints.length - 1];
            var baseY = padT + chartH;
            var areaPath = 'M ' + first[0] + ' ' + baseY + ' L ' + first[0] + ' ' + first[1];
            areaPoints.slice(1).forEach(function(p) { areaPath += ' L ' + p[0] + ' ' + p[1]; });
            areaPath += ' L ' + last[0] + ' ' + baseY + ' Z';
            svg += '<path d="' + areaPath + '" fill="rgba(26,115,232,0.08)"/>';
        }

        // Line
        if (linePoints.length >= 2) {
            var d = 'M ' + linePoints[0][0] + ' ' + linePoints[0][1];
            linePoints.slice(1).forEach(function(p) { d += ' L ' + p[0] + ' ' + p[1]; });
            svg += '<path d="' + d + '" fill="none" stroke="#1a73e8" stroke-width="2.5" stroke-linejoin="round"/>';
        }

        // Points and labels
        scores.forEach(function(v, i) {
            if (v === null) return;
            var x = xPos(i), y = yPos(v);
            svg += '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#1a73e8" stroke="#fff" stroke-width="2"/>';
            svg += '<text x="' + x + '" y="' + (y - 10) +
                '" text-anchor="middle" font-size="12" font-weight="600" fill="#1a73e8">' + v + '</text>';
        });

        // X labels
        labels.forEach(function(lbl, i) {
            var x = xPos(i);
            svg += '<text x="' + x + '" y="' + (padT + chartH + 20) +
                '" text-anchor="middle" font-size="11" fill="#555">' + escapeHtml(lbl) + '</text>';
        });

        // Title
        svg += '<text x="' + (W / 2) + '" y="18" text-anchor="middle" font-size="13" font-weight="600" fill="#333">月度得分趋势图</text>';

        svg += '</svg>';
        return '<div style="padding:0 0 20px">' + svg + '</div>';
    }

    // ================================================================
    // ===== 08 利用率 — 板材利用率 模块 =====
    // ================================================================

    // ----- 编辑状态判断 -----
    function isBoardEditingCell(rowId, colName) {
        return boardEditCell && boardEditCell.rowId === rowId && boardEditCell.colName === colName;
    }
    function isBoardEditingHeader(pageKey, colIdx) {
        return boardEditHeaderCell && boardEditHeaderCell.pageKey === pageKey && boardEditHeaderCell.colIdx === colIdx;
    }

    // ----- 可编辑单元格 HTML -----
    function boardCell(pageKey, rowId, colName, rawVal) {
        var val = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
        if (isBoardEditingCell(rowId, colName)) {
            return '<input type="text" class="board-cell-input" value="' + escapeHtml(boardEditValue) + '">';
        }
        var display = val === '' ? '<span class="placeholder">-</span>' : escapeHtml(val);
        return '<div class="board-editable-cell" data-page="' + escapeHtml(pageKey) +
            '" data-rowid="' + rowId + '" data-col="' + escapeHtml(colName) +
            '" data-value="' + escapeHtml(val) + '">' + display + '</div>';
    }

    // ----- 可编辑表头（含新增/删除列按钮）-----
    function boardHeaderWithActions(pageKey, colIdx, labelVal) {
        var val = labelVal !== undefined && labelVal !== null ? String(labelVal) : '';
        if (isBoardEditingHeader(pageKey, colIdx)) {
            return '<input type="text" class="board-header-input" ' +
                'style="width:80%;font-weight:600;font-size:inherit;background:#fffbe6;border:1px solid #f0a500;border-radius:3px;padding:2px 4px;" ' +
                'value="' + escapeHtml(boardEditValue) + '">';
        }
        return '<div class="board-editable-header" data-page="' + pageKey +
            '" data-colidx="' + colIdx + '" data-value="' + escapeHtml(val) +
            '" style="cursor:pointer;display:block;margin-bottom:3px" title="点击编辑列标题">' +
            escapeHtml(val) + ' ✎</div>' +
            '<div style="display:flex;gap:2px;justify-content:center">' +
            '<button class="board-insert-col-btn" data-page="' + pageKey + '" data-after="' + colIdx +
            '" style="padding:1px 5px;background:#4caf50;color:#fff;border:none;border-radius:2px;cursor:pointer;font-size:10px;line-height:1.5" title="在此列后插入新列">+列</button>' +
            '<button class="board-del-col-btn" data-page="' + pageKey + '" data-colidx="' + colIdx +
            '" style="padding:1px 5px;background:#e53935;color:#fff;border:none;border-radius:2px;cursor:pointer;font-size:10px;line-height:1.5" title="删除此列">删列</button>' +
            '</div>';
    }

    // ----- 开始/结束编辑单元格 -----
    function startBoardEditCell(pageKey, rowId, colName, val) {
        if (boardEditHeaderCell) finishBoardEditHeader();
        if (boardEditCell) finishBoardEditCell();
        boardEditCell = { pageKey: pageKey, rowId: rowId, colName: colName };
        boardEditValue = val !== undefined && val !== null ? String(val) : '';
        renderBoardTab();
        var inp = document.querySelector('.board-cell-input');
        if (inp) { inp.focus(); inp.select(); }
    }

    function finishBoardEditCell() {
        if (!boardEditCell) return;
        var info = boardEditCell;
        var val = boardEditValue;
        boardEditCell = null;
        boardEditValue = '';
        if (boardData[info.pageKey]) {
            boardData[info.pageKey].rows = boardData[info.pageKey].rows.map(function(r) {
                if (r.id === info.rowId) {
                    var copy = Object.assign({}, r);
                    copy[info.colName] = val;
                    return copy;
                }
                return r;
            });
        }
        renderBoardTab();
        api.updateQualityCell(info.pageKey, info.rowId, info.colName, val).catch(function(e) {
            showError('保存失败: ' + e.message);
            delete boardData[info.pageKey];
            renderBoardTab();
        });
    }

    // ----- 开始/结束编辑表头 -----
    function startBoardEditHeader(pageKey, colIdx, val) {
        if (boardEditCell) finishBoardEditCell();
        if (boardEditHeaderCell) finishBoardEditHeader();
        boardEditHeaderCell = { pageKey: pageKey, colIdx: colIdx };
        boardEditValue = val !== undefined && val !== null ? String(val) : '';
        renderBoardTab();
        var inp = document.querySelector('.board-header-input');
        if (inp) { inp.focus(); inp.select(); }
    }

    function finishBoardEditHeader() {
        if (!boardEditHeaderCell) return;
        var info = boardEditHeaderCell;
        var val = boardEditValue;
        boardEditHeaderCell = null;
        boardEditValue = '';
        if (boardData[info.pageKey] && boardData[info.pageKey].headers) {
            var hdrs = boardData[info.pageKey].headers.slice();
            hdrs[info.colIdx] = val;
            boardData[info.pageKey].headers = hdrs;
        }
        renderBoardTab();
        api.updateQualityHeader(info.pageKey, info.colIdx, val).catch(function(e) {
            showError('标题保存失败: ' + e.message);
        });
    }

    // ----- 新增/删除列 -----
    async function boardInsertColumn(pageKey, afterIdx) {
        var label = prompt('请输入新列的标题名称:', '新列');
        if (label === null) return;
        label = label.trim();
        if (!label) { showError('列标题不能为空'); return; }
        try {
            await api.addColumn(pageKey, afterIdx, label);
            delete boardData[pageKey];
            renderBoardTab();
        } catch (e) {
            showError('插入列失败: ' + e.message);
        }
    }

    async function boardDeleteColumn(pageKey, colIdx) {
        var record = boardData[pageKey];
        var headerName = (record && record.headers && record.headers[colIdx]) ? record.headers[colIdx] : '此列';
        if (!confirm('确认删除列"' + headerName + '"？该列所有数据将被永久删除，不可恢复！')) return;
        try {
            await api.deleteColumn(pageKey, colIdx);
            delete boardData[pageKey];
            renderBoardTab();
        } catch (e) {
            showError('删除列失败: ' + e.message);
        }
    }

    // ----- 事件委托 -----
    document.addEventListener('click', function(e) {
        var bcell       = e.target.closest('.board-editable-cell');
        var bhcell      = e.target.closest('.board-editable-header');
        var bInsertCol  = e.target.closest('.board-insert-col-btn');
        var bDelCol     = e.target.closest('.board-del-col-btn');

        if (bInsertCol) {
            if (boardEditCell)       finishBoardEditCell();
            if (boardEditHeaderCell) finishBoardEditHeader();
            boardInsertColumn(bInsertCol.dataset.page, parseInt(bInsertCol.dataset.after));
            return;
        }
        if (bDelCol) {
            if (boardEditCell)       finishBoardEditCell();
            if (boardEditHeaderCell) finishBoardEditHeader();
            boardDeleteColumn(bDelCol.dataset.page, parseInt(bDelCol.dataset.colidx));
            return;
        }
        if (bhcell) {
            startBoardEditHeader(bhcell.dataset.page, parseInt(bhcell.dataset.colidx), bhcell.dataset.value);
            return;
        }
        if (!bcell && !e.target.closest('.board-cell-input') && !e.target.closest('.board-header-input')) {
            if (boardEditCell)       finishBoardEditCell();
            if (boardEditHeaderCell) finishBoardEditHeader();
            return;
        }
        if (bcell) {
            startBoardEditCell(bcell.dataset.page, parseInt(bcell.dataset.rowid), bcell.dataset.col, bcell.dataset.value);
        }
    });

    document.addEventListener('keydown', function(e) {
        if (boardEditCell || boardEditHeaderCell) {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (boardEditCell)       finishBoardEditCell();
                if (boardEditHeaderCell) finishBoardEditHeader();
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                boardEditCell = null;
                boardEditHeaderCell = null;
                boardEditValue = '';
                renderBoardTab();
            }
        }
    });

    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('board-cell-input') ||
            e.target.classList.contains('board-header-input')) {
            boardEditValue = e.target.value;
        }
    });

    document.addEventListener('blur', function(e) {
        if (e.target.classList.contains('board-cell-input'))   finishBoardEditCell();
        if (e.target.classList.contains('board-header-input')) finishBoardEditHeader();
    }, true);

    // ----- 主入口：加载并渲染当前 board tab -----
    async function renderBoardTab() {
        var pageKey = currentTab;
        var pageName = boardPageNames[pageKey] || pageKey;

        if (boardData[pageKey]) {
            renderBoardPage(pageKey, pageName, boardData[pageKey]);
            return;
        }

        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(pageName) + '</h2>' +
            '<div class="loading">加载数据中...</div></div>';

        try {
            var record = await api.fetchQualityByPage(pageKey);
            boardData[pageKey] = record;
            renderBoardPage(pageKey, pageName, record);
        } catch (e) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(pageName) + '</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(e.message) + '</div></div>';
        }
    }

    function renderBoardPage(pageKey, pageName, record) {
        switch (pageKey) {
            case 'board-utilization-status': renderBoardUtilizationStatus(record); break;
            case 'board-return-kpi':         renderBoardReturnKpi(record); break;
            default:
                mainContent.innerHTML = '<div class="promo-tab"><div class="empty">未知页面</div></div>';
        }
    }

    // ================================================================
    // [1] 26年1-12月现状（利用率指标）— 全列可编辑，支持新增/删除列
    //     第一列（类别）相同连续值自动合并居中
    // ================================================================

    // 计算第一列相同连续值的 rowspan（相邻值相同则合并）
    function calcBoardFirstColRowspans(rows, colName) {
        var spans = new Array(rows.length).fill(1);
        var i = 0;
        while (i < rows.length) {
            var val = rows[i][colName];
            var valStr = (val !== null && val !== undefined) ? String(val).trim() : '';
            if (valStr === '') { i++; continue; }
            var span = 1, j = i + 1;
            while (j < rows.length) {
                var nv = rows[j][colName];
                var nvStr = (nv !== null && nv !== undefined) ? String(nv).trim() : '';
                if (nvStr === valStr) { span++; j++; } else { break; }
            }
            spans[i] = span;
            for (var k = i + 1; k < j; k++) spans[k] = 0;
            i = j;
        }
        return spans;
    }

    // 将 0~1 范围的小数格式化为百分比字符串；非纯数字返回 null（保留原样显示）
    function formatPct(val) {
        var s = (val !== undefined && val !== null) ? String(val).trim() : '';
        if (s === '') return null;
        if (s.charAt(s.length - 1) === '%') return s; // 已经是百分比，原样返回
        if (!/^-?[\d]+\.?[\d]*([eE][+\-]?\d+)?$/.test(s)) return null; // 非纯数字，保留原样
        var n = parseFloat(s);
        if (isNaN(n)) return null;
        var pctStr = (n * 100).toFixed(2).replace(/\.?0+$/, '');
        return pctStr + '%';
    }

    // 百分比显示单元格：展示时格式化为 %，编辑时恢复原始值
    // colorStyle 可选：传入内联 CSS 字符串（如 'color:red;font-weight:600'）给显示文字着色
    function boardCellPct(pageKey, rowId, colName, rawVal, colorStyle) {
        var val = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
        if (isBoardEditingCell(rowId, colName)) {
            return '<input type="text" class="board-cell-input" value="' + escapeHtml(boardEditValue) + '">';
        }
        var pct = formatPct(val);
        var display = pct !== null ? escapeHtml(pct)
            : (val === '' ? '<span class="placeholder">-</span>' : escapeHtml(val));
        var styleAttr = colorStyle ? ' style="' + colorStyle + '"' : '';
        return '<div class="board-editable-cell"' + styleAttr + ' data-page="' + escapeHtml(pageKey) +
            '" data-rowid="' + rowId + '" data-col="' + escapeHtml(colName) +
            '" data-value="' + escapeHtml(val) + '">' + display + '</div>';
    }

    function renderBoardUtilizationStatus(record) {
        var pageKey = 'board-utilization-status';
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows    = record.rows    || [];

        if (rows.length === 0) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">26年1-12月现状</h2><p>暂无数据</p></div>';
            return;
        }

        // 第一列合并 rowspan
        var firstColName = columns[0];
        var rowspans = firstColName ? calcBoardFirstColRowspans(rows, firstColName) : [];

        // 预计算：环比(huan_bi)列中"超耗占目标"数据行，最大3个变红、最小3个变绿
        var huanBiCol = '';
        for (var h = 0; h < columns.length; h++) {
            if (columns[h] === 'huan_bi') { huanBiCol = 'huan_bi'; break; }
        }
        var top3Ids = {}, bottom3Ids = {};
        if (huanBiCol) {
            var hbNums = [];
            for (var k = 0; k < rows.length; k++) {
                var lv  = String(rows[k][columns[0]] || '').trim();
                var hv  = String(rows[k][huanBiCol]  || '').trim();
                if (lv === '超耗率排名' && hv !== '超耗占目标' && hv !== '' && hv !== '/') {
                    var n = parseFloat(hv);
                    if (!isNaN(n)) hbNums.push({ id: rows[k].id, val: n });
                }
            }
            var sortedHb = hbNums.slice().sort(function(a, b) { return b.val - a.val; });
            sortedHb.slice(0, 3).forEach(function(x) { top3Ids[x.id] = true; });
            sortedHb.slice(-3).forEach(function(x) { bottom3Ids[x.id] = true; });
        }

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';
        html += '<tr><th colspan="' + (headers.length || 1) + '" class="main-title">利用率指标</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            html += '<th style="min-width:90px;vertical-align:top">' + boardHeaderWithActions(pageKey, i, headers[i]) + '</th>';
        }
        html += '</tr></thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            html += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var rawVal  = row[colName];
                if (ci === 0) {
                    // 第一列（类别）：合并相同连续值，不做百分比转换
                    if (rowspans[ri] === 0) continue;
                    var rs = rowspans[ri];
                    var rsAttr = rs > 1 ? ' rowspan="' + rs + '"' : '';
                    html += '<td' + rsAttr + ' style="white-space:pre-wrap;min-width:80px;text-align:center;font-weight:600;vertical-align:middle">' +
                        boardCell(pageKey, row.id, colName, rawVal) + '</td>';
                } else {
                    // 其余列（5月目标、5月第1周、5月第2周、环比）：数值显示为百分比
                    // 环比列的"超耗占目标"数据行：top3 红色，bottom3 绿色
                    var colorStyle = '';
                    if (colName === huanBiCol) {
                        if (top3Ids[row.id])    colorStyle = 'color:#c5221f;font-weight:700;';
                        else if (bottom3Ids[row.id]) colorStyle = 'color:#137333;font-weight:700;';
                    }
                    html += '<td style="white-space:pre-wrap;min-width:80px;text-align:center">' +
                        boardCellPct(pageKey, row.id, colName, rawVal, colorStyle) + '</td>';
                }
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">26年1-12月现状</h2>' +
            '<p style="font-size:12px;color:#888;margin-bottom:8px">点击单元格可编辑；点击列标题 ✎ 可修改列名；+列 新增列，删列 删除列</p>' +
            html + '</div>';
    }

    // ================================================================
    // [2] 退库指标 — 全列可编辑，支持新增/删除列；是/否值着色
    // ================================================================
    function renderBoardReturnKpi(record) {
        var pageKey = 'board-return-kpi';
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows    = record.rows    || [];

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';
        html += '<tr><th colspan="' + (headers.length || 1) + '" class="main-title">退库指标</th></tr><tr>';
        for (var i = 0; i < headers.length; i++) {
            html += '<th style="min-width:80px;vertical-align:top">' + boardHeaderWithActions(pageKey, i, headers[i]) + '</th>';
        }
        html += '</tr></thead><tbody>';

        // 需要放大字号的列标题
        var bigFontHdrs = { '月退库目标':1,'5月第1周退库':1,'5月第2周退库':1,'5月第3周退库':1,'5月第4周退库':1 };

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            html += '<tr>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var rawVal  = row[colName];
                var val     = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
                var hdrName = headers[ci] ? String(headers[ci]) : '';
                var sty     = 'text-align:center;min-width:70px;';
                if (bigFontHdrs[hdrName]) sty += 'font-size:15px;font-weight:600;';
                if (val === '是') sty += 'background:#e6f4ea;color:#137333;font-weight:600;';
                else if (val === '否') sty += 'background:#fce8e6;color:#c5221f;font-weight:600;';
                html += '<td style="' + sty + '">' + boardCell(pageKey, row.id, colName, rawVal) + '</td>';
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">退库指标</h2>' +
            '<p style="font-size:12px;color:#888;margin-bottom:8px">点击单元格可编辑；点击列标题 ✎ 可修改列名；+列 新增列，删列 删除列</p>' +
            html + '</div>';
    }

    // ================================================================
    // BI 公式计算辅助函数
    //   col2=营收26年, col3=营收25年, col5=利润26年, col6=利润25年
    //   计算列（前端计算，不存 DB）：
    //     营收增长  = (col2-col3)/col3 × 100 %
    //     利润增长  = col5 - col6
    //     利润率26年 = col5/col2 × 100 %
    //     利润率25年 = col6/col3 × 100 %
    //     利润率增长 = 利润率26年 - 利润率25年
    //     绝对值    = (利润率增长/100) × col2
    // ================================================================
    function computeMfg2BiRow(row) {
        var r26 = parseFloat(row['col2']);
        var r25 = parseFloat(row['col3']);
        var p26 = parseFloat(row['col5']);
        var p25 = parseFloat(row['col6']);
        var hasData = !isNaN(r26) || !isNaN(r25) || !isNaN(p26) || !isNaN(p25);
        if (!hasData) return { rGrowth: '', pGrowth: '', pr26: '', pr25: '', prGrowth: '', absVal: '' };
        r26 = r26 || 0; r25 = r25 || 0; p26 = p26 || 0; p25 = p25 || 0;

        var rGrowth_pct = r25 !== 0 ? (r26 - r25) / r25 * 100 : 0;
        var pGrowth     = p26 - p25;
        var pr26_f      = r26 !== 0 ? p26 / r26 : 0;
        var pr25_f      = r25 !== 0 ? p25 / r25 : 0;
        var prGrowth_f  = pr26_f - pr25_f;
        var absVal      = prGrowth_f * r26;

        return {
            rGrowth:  rGrowth_pct.toFixed(2) + '%',
            pGrowth:  pGrowth.toFixed(2),
            pr26:     (pr26_f * 100).toFixed(2) + '%',
            pr25:     (pr25_f * 100).toFixed(2) + '%',
            prGrowth: (prGrowth_f * 100).toFixed(2) + '%',
            absVal:   absVal.toFixed(2)
        };
    }

    // BI 导出为 Excel（.xls HTML 表格格式）
    function exportMfg2BiExcel(record) {
        var headers  = record.headers || [];
        var rows     = record.rows    || [];
        if (rows.length < 2) return;

        var hRow1    = rows[0];
        var hRow2    = rows[1];
        var dataRows = rows.slice(2);

        var topLabel  = headers[1] || '1-3月（可修改）';
        var col1Label = headers[0] || '原值：';
        var g1 = hRow1['col2'] || '营收';
        var g2 = hRow1['col5'] || '利润';
        var g3 = '利润率';
        var bPuLabel = hRow1['col1'] || '厂部';

        var sh = [
            hRow2['col2'] || '26年', hRow2['col3'] || '25年', '营收增长',
            hRow2['col5'] || '26年', hRow2['col6'] || '25年', '利润增长',
            '26年', '25年', '利润率增长', '绝对值',
            hRow2['col12'] || '采购降本'
        ];

        var s = 'border:1px solid #000;padding:4px;text-align:center;';
        var html = '<table border="1" style="border-collapse:collapse">';

        html += '<tr>';
        html += '<th style="' + s + '">' + col1Label + '</th>';
        html += '<th colspan="11" style="' + s + '">' + topLabel + '</th>';
        html += '</tr>';

        html += '<tr>';
        html += '<th rowspan="2" style="' + s + '">' + bPuLabel + '</th>';
        html += '<th colspan="3" style="' + s + '">' + g1 + '</th>';
        html += '<th colspan="3" style="' + s + '">' + g2 + '</th>';
        html += '<th colspan="3" style="' + s + '">' + g3 + '</th>';
        html += '<th style="' + s + '">/</th>';
        html += '<th style="' + s + '">' + (hRow1['col12'] || '/') + '</th>';
        html += '</tr>';

        html += '<tr>';
        for (var hi = 0; hi < sh.length; hi++) {
            html += '<th style="' + s + '">' + sh[hi] + '</th>';
        }
        html += '</tr>';

        var llvExistsExp = false;
        var inPostExp = false;
        for (var pi = 0; pi < dataRows.length; pi++) {
            var pvExp = dataRows[pi]['col1'] != null ? String(dataRows[pi]['col1']) : '';
            if (pvExp === '价格还原') { inPostExp = true; continue; }
            if (inPostExp && pvExp === '利润率') { llvExistsExp = true; break; }
        }
        var pastJGHY       = false;
        var jghyGrpDoneExp = false;
        var jghySubDoneExp = false;
        var centerSet = { '营收': true, '利润': true, '利润率': true };
        var lastSecLiRunExp = false;
        var injectedLLVExp  = llvExistsExp;
        for (var ri = 0; ri < dataRows.length; ri++) {
            var row = dataRows[ri];
            var v1 = row['col1'] !== null && row['col1'] !== undefined ? String(row['col1']) : '';
            if (v1 === '价格还原') {
                pastJGHY       = true;
                lastSecLiRunExp = false;
                jghyGrpDoneExp = false;
                jghySubDoneExp = false;
                html += '<tr><td colspan="12" style="' + s + 'font-weight:bold">' + v1 + '</td></tr>';
                continue;
            }
            // 价格还原区-分组标题行
            if (pastJGHY && !jghyGrpDoneExp && row['col2'] === g1) {
                jghyGrpDoneExp = true;
                html += '<tr>';
                html += '<th rowspan="2" style="' + s + '">' + (v1 || bPuLabel) + '</th>';
                html += '<th colspan="3" style="' + s + '">' + (row['col2'] || g1) + '</th>';
                html += '<th colspan="3" style="' + s + '">' + (row['col5'] || g2) + '</th>';
                html += '<th colspan="3" style="' + s + '">' + g3 + '</th>';
                html += '<th style="' + s + '">/</th>';
                html += '<th style="' + s + '">' + (row['col12'] || hRow1['col12'] || '/') + '</th>';
                html += '</tr>';
                continue;
            }
            // 价格还原区-子标题行
            if (pastJGHY && jghyGrpDoneExp && !jghySubDoneExp && row['col2'] === (hRow2['col2'] || '26年')) {
                jghySubDoneExp = true;
                html += '<tr>';
                for (var shi = 0; shi < sh.length; shi++) {
                    html += '<th style="' + s + '">' + sh[shi] + '</th>';
                }
                html += '</tr>';
                continue;
            }
            if (pastJGHY && centerSet[v1]) {
                if (lastSecLiRunExp && !injectedLLVExp && v1 !== '利润率') {
                    html += '<tr><td colspan="12" style="' + s + 'font-weight:bold">利润率</td></tr>';
                    injectedLLVExp = true;
                }
                if (v1 === '利润率') { injectedLLVExp = true; }
                lastSecLiRunExp = (v1 === '利润');
                html += '<tr><td colspan="12" style="' + s + 'font-weight:bold">' + v1 + '</td></tr>';
                continue;
            }
            var calc = computeMfg2BiRow(row);
            html += '<tr>';
            html += '<td style="' + s + '">' + v1 + '</td>';
            html += '<td style="' + s + '">' + (row['col2'] || '') + '</td>';
            html += '<td style="' + s + '">' + (row['col3'] || '') + '</td>';
            html += '<td style="' + s + '">' + calc.rGrowth + '</td>';
            html += '<td style="' + s + '">' + (row['col5'] || '') + '</td>';
            html += '<td style="' + s + '">' + (row['col6'] || '') + '</td>';
            html += '<td style="' + s + '">' + calc.pGrowth + '</td>';
            html += '<td style="' + s + '">' + calc.pr26 + '</td>';
            html += '<td style="' + s + '">' + calc.pr25 + '</td>';
            html += '<td style="' + s + '">' + calc.prGrowth + '</td>';
            html += '<td style="' + s + '">' + calc.absVal + '</td>';
            html += '<td style="' + s + '">' + (row['col12'] || '') + '</td>';
            html += '</tr>';
            if (pastJGHY && lastSecLiRunExp && !injectedLLVExp) {
                var nxtV1Exp = (ri + 1 < dataRows.length) ? String(dataRows[ri + 1]['col1'] || '') : null;
                if (nxtV1Exp === null || centerSet[nxtV1Exp] || nxtV1Exp === '价格还原') {
                    html += '<tr><td colspan="12" style="' + s + 'font-weight:bold">利润率</td></tr>';
                    injectedLLVExp = true;
                }
            }
        }
        if (pastJGHY && lastSecLiRunExp && !injectedLLVExp) {
            html += '<tr><td colspan="12" style="' + s + 'font-weight:bold">利润率</td></tr>';
        }
        html += '</table>';

        var fullHtml = '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
            'xmlns:x="urn:schemas-microsoft-com:office:excel" ' +
            'xmlns="http://www.w3.org/TR/REC-html40">' +
            '<head><meta charset="UTF-8"></head><body>' + html + '</body></html>';

        var blob = new Blob(['﻿' + fullHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
        var url  = URL.createObjectURL(blob);
        var a    = document.createElement('a');
        a.href   = url;
        a.download = 'BI数据_' + new Date().toISOString().slice(0, 10) + '.xls';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // ================================================================
    // BI 页面专属渲染：3行表头结构
    // 第1行：原值：(1行) | 1-3月（可修改，可编辑）(colspan=11)
    // 第2行：厂部(rowspan=2) | 营收(colspan=3) | 利润(colspan=3) | 利润率(colspan=3) | / | /
    // 第3行：11个子标题
    // 数据列：col2, col3, col5, col6, col12 可编辑；其余为公式计算只读
    // ================================================================
    function renderMfg2BiPage(record) {
        var headers  = record.headers || [];
        var rows     = record.rows    || [];

        if (rows.length < 2) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">BI</h2><p>暂无数据</p></div>';
            return;
        }

        var hRow1    = rows[0];   // 厂部/营收/利润/利润率 分组行（DB保留: col1,col2,col5,col12）
        var hRow2    = rows[1];   // 子标题行（DB保留: col2,col3,col5,col6,col12）
        var dataRows = rows.slice(2);

        var topLabel  = headers[1] || '1-3月（可修改）';
        var col1Label = headers[0] || '原值：';

        // 第二行分组标题：col8/col11已从DB删除，硬编码
        var g1 = hRow1['col2'] || '营收';
        var g2 = hRow1['col5'] || '利润';
        var g3 = '利润率';
        var g5 = hRow1['col12'] || '/';
        var bPuLabel = hRow1['col1'] || '厂部';

        // 第三行11个子标题：计算列位置硬编码
        var subHeaders = [
            hRow2['col2']  || '26年',   // 营收-26年 (可编辑)
            hRow2['col3']  || '25年',   // 营收-25年 (可编辑)
            '营收增长',                  // 计算列
            hRow2['col5']  || '26年',   // 利润-26年 (可编辑)
            hRow2['col6']  || '25年',   // 利润-25年 (可编辑)
            '利润增长',                  // 计算列
            '26年',                      // 利润率-26年 (计算列)
            '25年',                      // 利润率-25年 (计算列)
            '利润率增长',                // 计算列
            '绝对值',                    // 计算列
            hRow2['col12'] || '采购降本' // 可编辑
        ];

        var blueBg   = 'background:#e8f0fe';
        var calcBg   = 'background:#f0f4ff';  // 计算列淡蓝底色
        var thStyle  = 'text-align:center;font-weight:700;padding:4px 6px;white-space:nowrap;border:1px solid #c5cae9;' + blueBg;
        var th1Style = 'min-width:100px;text-align:center;font-weight:700;padding:4px 6px;border:1px solid #c5cae9';
        var tdCalc   = 'text-align:center;min-width:70px;padding:4px 2px;border:1px solid #e0e0e0;color:#555;font-size:12px;' + calcBg;
        var tdEdit   = 'text-align:center;min-width:70px;padding:2px;border:1px solid #e0e0e0';

        var topLabelCell = mfg2BiHeaderEditMode
            ? '<input class="mfg2-header-input cell-input" type="text" value="' + escapeHtml(mfg2BiHeaderValue) +
              '" style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 8px;font-weight:700;font-size:14px;text-align:center;background:#fff">'
            : '<div class="mfg2-header-cell" title="点击修改标题" style="cursor:pointer;text-align:center;font-weight:700;font-size:14px;padding:2px 0">' +
              escapeHtml(topLabel) + ' ✎</div>';

        var html = '<div class="table-container"><table class="data-table quality-table" style="border-collapse:collapse"><thead>';

        // 第一行
        html += '<tr>';
        html += '<th style="' + th1Style + '">' + escapeHtml(col1Label) + '</th>';
        html += '<th colspan="11" style="' + thStyle + '">' + topLabelCell + '</th>';
        html += '</tr>';

        // 第二行
        html += '<tr>';
        html += '<th rowspan="2" style="' + th1Style + ';vertical-align:middle">' + escapeHtml(bPuLabel) + '</th>';
        html += '<th colspan="3" style="' + thStyle + '">' + escapeHtml(g1) + '</th>';
        html += '<th colspan="3" style="' + thStyle + '">' + escapeHtml(g2) + '</th>';
        html += '<th colspan="3" style="' + thStyle + '">' + escapeHtml(g3) + '</th>';
        html += '<th style="' + thStyle + '">/</th>';
        html += '<th style="' + thStyle + '">' + escapeHtml(g5) + '</th>';
        html += '</tr>';

        // 第三行
        html += '<tr>';
        for (var hi = 0; hi < subHeaders.length; hi++) {
            html += '<th style="' + thStyle + ';font-size:12px">' + escapeHtml(subHeaders[hi]) + '</th>';
        }
        html += '</tr>';

        html += '</thead><tbody>';

        var llvExistsPre = false;
        var inPostPre = false;
        for (var pi = 0; pi < dataRows.length; pi++) {
            var pvPre = dataRows[pi]['col1'] != null ? String(dataRows[pi]['col1']) : '';
            if (pvPre === '价格还原') { inPostPre = true; continue; }
            if (inPostPre && pvPre === '利润率') { llvExistsPre = true; break; }
        }

        var pastJGHY     = false;
        var jghyGrpDone  = false;
        var jghySubDone  = false;
        var centerSet    = { '营收': true, '利润': true, '利润率': true };
        var lastSecLiRun = false;
        var injectedLLV  = llvExistsPre;
        var llvSecStyle  = 'text-align:center;font-weight:700;padding:4px 6px;border:1px solid #c5cae9;background:#e8eaf6';

        for (var ri = 0; ri < dataRows.length; ri++) {
            var row = dataRows[ri];
            var v1  = row['col1'] !== null && row['col1'] !== undefined ? String(row['col1']) : '';

            if (v1 === '价格还原') {
                pastJGHY     = true;
                lastSecLiRun = false;
                jghyGrpDone  = false;
                jghySubDone  = false;
                html += '<tr><td colspan="12" style="text-align:center;font-weight:700;padding:6px;border:1px solid #e0e0e0;background:#f5f5f5">' +
                    escapeHtml(v1) + '</td></tr>';
                continue;
            }

            // 价格还原区-分组标题行（col2='营收'）：合并居中，参考1-3月表头行2
            if (pastJGHY && !jghyGrpDone && row['col2'] === g1) {
                jghyGrpDone = true;
                html += '<tr>';
                html += '<th rowspan="2" style="' + th1Style + ';vertical-align:middle">' + escapeHtml(v1 || bPuLabel) + '</th>';
                html += '<th colspan="3" style="' + thStyle + '">' + escapeHtml(row['col2'] || g1) + '</th>';
                html += '<th colspan="3" style="' + thStyle + '">' + escapeHtml(row['col5'] || g2) + '</th>';
                html += '<th colspan="3" style="' + thStyle + '">' + escapeHtml(g3) + '</th>';
                html += '<th style="' + thStyle + '">/</th>';
                html += '<th style="' + thStyle + '">' + escapeHtml(row['col12'] || g5) + '</th>';
                html += '</tr>';
                continue;
            }

            // 价格还原区-子标题行（col2='26年'）：使用列标签替换数值，参考1-3月表头行3
            if (pastJGHY && jghyGrpDone && !jghySubDone && row['col2'] === (hRow2['col2'] || '26年')) {
                jghySubDone = true;
                html += '<tr>';
                for (var shi = 0; shi < subHeaders.length; shi++) {
                    html += '<th style="' + thStyle + ';font-size:12px">' + escapeHtml(subHeaders[shi]) + '</th>';
                }
                html += '</tr>';
                continue;
            }

            if (pastJGHY && centerSet[v1]) {
                if (lastSecLiRun && !injectedLLV && v1 !== '利润率') {
                    html += '<tr><td colspan="12" style="' + llvSecStyle + '">利润率</td></tr>';
                    injectedLLV = true;
                }
                if (v1 === '利润率') { injectedLLV = true; }
                lastSecLiRun = (v1 === '利润');
                html += '<tr><td colspan="12" style="' + llvSecStyle + '">' + escapeHtml(v1) + '</td></tr>';
                continue;
            }

            var calc = computeMfg2BiRow(row);

            html += '<tr>';
            html += '<td style="white-space:pre-wrap;min-width:100px;font-weight:600;padding:4px 6px;border:1px solid #e0e0e0">' + escapeHtml(v1) + '</td>';

            // col2 营收26年（可编辑）
            html += '<td style="' + tdEdit + '">' + mfg2BiCell('mfg2-kpi-s2', row.id, 'col2', row['col2']) + '</td>';
            // col3 营收25年（可编辑）
            html += '<td style="' + tdEdit + '">' + mfg2BiCell('mfg2-kpi-s2', row.id, 'col3', row['col3']) + '</td>';
            // 营收增长（计算）
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.rGrowth) + '</td>';
            // col5 利润26年（可编辑）
            html += '<td style="' + tdEdit + '">' + mfg2BiCell('mfg2-kpi-s2', row.id, 'col5', row['col5']) + '</td>';
            // col6 利润25年（可编辑）
            html += '<td style="' + tdEdit + '">' + mfg2BiCell('mfg2-kpi-s2', row.id, 'col6', row['col6']) + '</td>';
            // 利润增长（计算）
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.pGrowth) + '</td>';
            // 利润率26年（计算）
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.pr26) + '</td>';
            // 利润率25年（计算）
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.pr25) + '</td>';
            // 利润率增长（计算）
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.prGrowth) + '</td>';
            // 绝对值（计算）
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.absVal) + '</td>';
            // col12 采购降本（可编辑）
            html += '<td style="' + tdEdit + '">' + mfg2BiCell('mfg2-kpi-s2', row.id, 'col12', row['col12']) + '</td>';

            html += '</tr>';

            if (pastJGHY && lastSecLiRun && !injectedLLV) {
                var nxtV1 = (ri + 1 < dataRows.length) ? String(dataRows[ri + 1]['col1'] || '') : null;
                if (nxtV1 === null || centerSet[nxtV1] || nxtV1 === '价格还原') {
                    html += '<tr><td colspan="12" style="' + llvSecStyle + '">利润率</td></tr>';
                    injectedLLV = true;
                }
            }
        }

        if (pastJGHY && lastSecLiRun && !injectedLLV) {
            html += '<tr><td colspan="12" style="' + llvSecStyle + '">利润率</td></tr>';
        }

        html += '</tbody></table></div>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">' +
            '<h2 class="page-title" style="margin:0">BI</h2>' +
            '<button id="mfg2BiExportBtn" style="padding:5px 14px;background:#1a73e8;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:13px">导出 Excel</button>' +
            '</div>' +
            '<p style="font-size:12px;color:#888;margin-bottom:8px">白色格可编辑（点击输入）；蓝灰色格为公式自动计算；点击 ✎ 可修改1-3月标题</p>' +
            html + '</div>';

        // 导出按钮
        document.getElementById('mfg2BiExportBtn').addEventListener('click', function () {
            exportMfg2BiExcel(record);
        });

        // 顶部标题编辑
        var headerCell = mainContent.querySelector('.mfg2-header-cell');
        if (headerCell) {
            headerCell.addEventListener('click', function () {
                if (mfg2BiHeaderEditMode) return;
                mfg2BiHeaderEditMode = true;
                mfg2BiHeaderValue    = topLabel;
                renderMfg2BiPage(mfg2KpiData['mfg2-kpi-s2']);
                var inp = mainContent.querySelector('.mfg2-header-input');
                if (inp) { inp.focus(); inp.select(); }
            });
        }
        var headerInput = mainContent.querySelector('.mfg2-header-input');
        if (headerInput) {
            headerInput.addEventListener('input', function (e) { mfg2BiHeaderValue = e.target.value; });
            headerInput.addEventListener('blur', finishMfg2BiHeaderEdit);
            headerInput.focus(); headerInput.select();
        }

        // 数据单元格点击编辑
        mainContent.querySelector('table').addEventListener('click', function (e) {
            var cell = e.target.closest('.mfg2-bi-cell');
            if (!cell) return;
            var rowId   = parseInt(cell.dataset.rowid);
            var colName = cell.dataset.col;
            var curVal  = cell.dataset.value;
            if (mfg2BiEditCell && mfg2BiEditCell.rowId === rowId && mfg2BiEditCell.colName === colName) return;
            startMfg2BiEdit(rowId, colName, curVal);
        });

        // 键盘快捷键
        mainContent.addEventListener('keydown', function (e) {
            if (mfg2BiHeaderEditMode) {
                if (e.key === 'Enter') { e.preventDefault(); finishMfg2BiHeaderEdit(); }
                if (e.key === 'Escape') {
                    mfg2BiHeaderEditMode = false;
                    mfg2BiHeaderValue    = '';
                    renderMfg2BiPage(mfg2KpiData['mfg2-kpi-s2']);
                }
                return;
            }
            if (!mfg2BiEditCell) return;
            if (e.key === 'Enter') { e.preventDefault(); finishMfg2BiEdit(); }
            if (e.key === 'Escape') { cancelMfg2BiEdit(); }
        });
    }

    function finishMfg2BiHeaderEdit() {
        if (!mfg2BiHeaderEditMode) return;
        var inp = mainContent.querySelector('.mfg2-header-input');
        if (inp) mfg2BiHeaderValue = inp.value;
        var newLabel = mfg2BiHeaderValue;
        mfg2BiHeaderEditMode = false;
        mfg2BiHeaderValue    = '';
        // 通过 updateQualityHeader(pageKey, colIndex=1) 保存至 quality_page_config
        api.updateQualityHeader('mfg2-kpi-s2', 1, newLabel).then(function () {
            mfg2KpiData['mfg2-kpi-s2'] = null;
            api.qualityLoaded['mfg2-kpi-s2'] = false;
            renderMfg2KpiTab();
        }).catch(function (err) {
            showError('保存标题失败: ' + err.message);
            mfg2BiHeaderEditMode = false;
            renderMfg2BiPage(mfg2KpiData['mfg2-kpi-s2']);
        });
    }

    function mfg2BiCell(pageKey, rowId, colName, rawVal) {
        var val = (rawVal !== null && rawVal !== undefined) ? String(rawVal) : '';
        if (mfg2BiEditCell && mfg2BiEditCell.rowId === rowId && mfg2BiEditCell.colName === colName) {
            return '<input class="cell-input" type="text" value="' + escapeHtml(mfg2BiEditValue) + '"' +
                ' style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px"' +
                ' onchange="void(0)" />';
        }
        return '<div class="mfg2-bi-cell" data-rowid="' + rowId + '" data-col="' + escapeHtml(colName) +
            '" data-value="' + escapeHtml(val) +
            '" style="cursor:pointer;min-height:22px;padding:2px 4px;border-radius:3px"' +
            ' title="点击编辑">' + escapeHtml(val) + '</div>';
    }

    function startMfg2BiEdit(rowId, colName, curVal) {
        if (mfg2BiEditCell) {
            // 同一格，不重复触发
            if (mfg2BiEditCell.rowId === rowId && mfg2BiEditCell.colName === colName) return;
            finishMfg2BiEdit();
            return;
        }
        mfg2BiEditCell  = { rowId: rowId, colName: colName };
        mfg2BiEditValue = curVal !== undefined && curVal !== null ? String(curVal) : '';
        // 用已缓存数据直接重渲染（进入编辑状态）
        var rec = mfg2KpiData['mfg2-kpi-s2'];
        if (rec) {
            renderMfg2BiPage(rec);
            var inp = mainContent.querySelector('.cell-input');
            if (inp) {
                inp.focus(); inp.select();
                inp.addEventListener('blur', finishMfg2BiEdit);
                inp.addEventListener('input', function (e) { mfg2BiEditValue = e.target.value; });
            }
        }
    }

    function finishMfg2BiEdit() {
        if (!mfg2BiEditCell) return;
        var inp = mainContent.querySelector('.cell-input');
        if (inp) mfg2BiEditValue = inp.value;
        var rowId   = mfg2BiEditCell.rowId;
        var colName = mfg2BiEditCell.colName;
        var val     = mfg2BiEditValue;
        mfg2BiEditCell  = null;
        mfg2BiEditValue = '';
        // 保存并刷新
        api.updateQualityCell('mfg2-kpi-s2', rowId, colName, val).then(function () {
            mfg2KpiData['mfg2-kpi-s2'] = null;
            api.qualityLoaded['mfg2-kpi-s2'] = false;
            renderMfg2KpiTab();
        }).catch(function (err) {
            showError('保存失败: ' + err.message);
            mfg2KpiData['mfg2-kpi-s2'] = null;
            api.qualityLoaded['mfg2-kpi-s2'] = false;
            renderMfg2KpiTab();
        });
    }

    function cancelMfg2BiEdit() {
        mfg2BiEditCell  = null;
        mfg2BiEditValue = '';
        mfg2KpiData['mfg2-kpi-s2'] = null;
        api.qualityLoaded['mfg2-kpi-s2'] = false;
        renderMfg2KpiTab();
    }

    // ================================================================
    // 固定和变动成本页面（mfg2-kpi-s3）专属渲染
    // DB 保留列: col1=成本归口, col2=成本分类, col3=26年, col4=25年

    function mfg2CostCell(rowId, colName, rawVal, dispVal) {
        var val  = (rawVal !== null && rawVal !== undefined) ? String(rawVal) : '';
        var show = (dispVal !== undefined && dispVal !== null) ? String(dispVal) : val;
        if (mfg2CostEditCell && mfg2CostEditCell.rowId === rowId && mfg2CostEditCell.colName === colName) {
            return '<input class="cell-input" type="text" value="' + escapeHtml(mfg2CostEditValue) + '"' +
                ' style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px"' +
                ' onchange="void(0)" />';
        }
        return '<div class="mfg2-cost-cell" data-rowid="' + rowId + '" data-col="' + escapeHtml(colName) +
            '" data-value="' + escapeHtml(val) +
            '" style="cursor:pointer;min-height:22px;padding:2px 4px;border-radius:3px"' +
            ' title="点击编辑">' + escapeHtml(show) + '</div>';
    }

    function startMfg2CostEdit(rowId, colName, curVal) {
        if (mfg2CostEditCell) {
            if (mfg2CostEditCell.rowId === rowId && mfg2CostEditCell.colName === colName) return;
            finishMfg2CostEdit();
            return;
        }
        mfg2CostEditCell  = { rowId: rowId, colName: colName };
        mfg2CostEditValue = curVal !== undefined && curVal !== null ? String(curVal) : '';
        var rec = mfg2KpiData['mfg2-kpi-s3'];
        if (rec) {
            renderMfg2CostPage(rec);
            var inp = mainContent.querySelector('.cell-input');
            if (inp) {
                inp.focus(); inp.select();
                inp.addEventListener('blur', finishMfg2CostEdit);
                inp.addEventListener('input', function (e) { mfg2CostEditValue = e.target.value; });
            }
        }
    }

    function finishMfg2CostEdit() {
        if (!mfg2CostEditCell) return;
        var inp = mainContent.querySelector('.cell-input');
        if (inp) mfg2CostEditValue = inp.value;
        var rowId   = mfg2CostEditCell.rowId;
        var colName = mfg2CostEditCell.colName;
        var val     = mfg2CostEditValue;
        mfg2CostEditCell  = null;
        mfg2CostEditValue = '';
        api.updateQualityCell('mfg2-kpi-s3', rowId, colName, val).then(function () {
            mfg2KpiData['mfg2-kpi-s3'] = null;
            api.qualityLoaded['mfg2-kpi-s3'] = false;
            renderMfg2KpiTab();
        }).catch(function (err) {
            showError('保存失败: ' + err.message);
            mfg2KpiData['mfg2-kpi-s3'] = null;
            api.qualityLoaded['mfg2-kpi-s3'] = false;
            renderMfg2KpiTab();
        });
    }

    function cancelMfg2CostEdit() {
        mfg2CostEditCell  = null;
        mfg2CostEditValue = '';
        mfg2KpiData['mfg2-kpi-s3'] = null;
        api.qualityLoaded['mfg2-kpi-s3'] = false;
        renderMfg2KpiTab();
    }
    // rows[0] = 子标题参考行（保留的原id=2行：26年/25年标签）
    // rows[1+] = 数据行
    // col1 中"二厂"需要合并连续空行（rowspan）
    // 计算列（前端公式）：
    //   差异          = col3 - col4
    //   百分比        = 差异 / col4  (四舍五入保留2位小数 %)
    //   按比例金额差异 = 差异 - col4 × 百分比(已舍入值)
    // ================================================================
    function computeMfg2CostRow(row) {
        var v26 = parseFloat(row['col3']);
        var v25 = parseFloat(row['col4']);
        if (isNaN(v26) && isNaN(v25)) return { cha: '', pct: '', prop: '' };
        v26 = isNaN(v26) ? 0 : v26;
        v25 = isNaN(v25) ? 0 : v25;
        var cha_exact = v26 - v25;
        var pct_exact = v25 !== 0 ? cha_exact / v25 : 0;
        // 取三列的显示值（差异保留2位小数，百分比保留2位%）
        var cha_disp  = parseFloat(cha_exact.toFixed(2));
        var pct_disp  = parseFloat((pct_exact * 100).toFixed(2)) / 100;
        // 按比例金额差异 = 显示的差异 - 25年显示值 × 显示的百分比
        var prop      = cha_disp - v25 * pct_disp;
        return {
            cha:  Math.round(cha_disp).toString(),
            pct:  (pct_exact * 100).toFixed(2) + '%',
            prop: Math.round(prop).toString()
        };
    }

    function buildMfg2CostRowspans(dataRows) {
        var rs = new Array(dataRows.length).fill(0);
        for (var i = 0; i < dataRows.length; i++) {
            if ((dataRows[i]['col1'] || '').trim()) {
                rs[i] = 1;
                for (var j = i + 1; j < dataRows.length; j++) {
                    if (!(dataRows[j]['col1'] || '').trim()) rs[i]++;
                    else break;
                }
            }
        }
        return rs;
    }

    function renderMfg2CostPage(record) {
        var rows = record.rows || [];
        if (rows.length === 0) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">固定和变动成本</h2><p>暂无数据</p></div>';
            return;
        }

        var subHRow  = rows[0];          // 子标题参考行
        var dataRows = rows.slice(1);    // 实际数据行
        var rowspans = buildMfg2CostRowspans(dataRows);

        var sh26 = (subHRow && subHRow['col3']) || '26年';
        var sh25 = (subHRow && subHRow['col4']) || '25年';

        var blueBg   = 'background:#e8f0fe';
        var calcBg   = 'background:#f0f4ff';
        var thStyle  = 'text-align:center;font-weight:700;padding:4px 8px;border:1px solid #c5cae9;white-space:nowrap;' + blueBg;
        var th1Style = 'text-align:center;font-weight:700;padding:4px 8px;border:1px solid #c5cae9;vertical-align:middle;' + blueBg;
        var tdGrp    = 'text-align:center;font-weight:700;padding:4px 8px;border:1px solid #e0e0e0;background:#f8f9fa;vertical-align:middle;white-space:nowrap';
        var tdLbl    = 'padding:2px 4px;border:1px solid #e0e0e0;white-space:nowrap';
        var tdNum    = 'text-align:center;padding:2px 4px;border:1px solid #e0e0e0;font-variant-numeric:tabular-nums';
        var tdCalc   = 'text-align:center;padding:4px 8px;border:1px solid #e0e0e0;font-variant-numeric:tabular-nums;' + calcBg;

        var html = '<div class="table-container"><table class="data-table quality-table" style="border-collapse:collapse"><thead>';

        // 第一行：成本归口(rowspan=2) | 成本分类(rowspan=2) | 基地(colspan=2) | 同比(colspan=3)
        html += '<tr>';
        html += '<th rowspan="2" style="' + th1Style + ';min-width:80px">成本归口</th>';
        html += '<th rowspan="2" style="' + th1Style + ';min-width:130px">成本分类</th>';
        html += '<th colspan="2" style="' + thStyle + '">基地</th>';
        html += '<th colspan="3" style="' + thStyle + '">同比</th>';
        html += '</tr>';

        // 第二行：26年 | 25年 | 差异 | 百分比 | 按比例金额差异
        html += '<tr>';
        html += '<th style="' + thStyle + ';font-size:12px">' + escapeHtml(sh26) + '</th>';
        html += '<th style="' + thStyle + ';font-size:12px">' + escapeHtml(sh25) + '</th>';
        html += '<th style="' + thStyle + ';font-size:12px">差异</th>';
        html += '<th style="' + thStyle + ';font-size:12px">百分比</th>';
        html += '<th style="' + thStyle + ';font-size:12px">按比例金额差异</th>';
        html += '</tr>';

        html += '</thead><tbody>';

        for (var ri = 0; ri < dataRows.length; ri++) {
            var row  = dataRows[ri];
            var v1   = row['col1'] || '';
            var calc = computeMfg2CostRow(row);

            html += '<tr>';

            // col1 成本归口：有 rowspan 才渲染，否则已被合并
            if (rowspans[ri] > 0) {
                html += '<td rowspan="' + rowspans[ri] + '" style="' + tdGrp + '">' + escapeHtml(v1) + '</td>';
            }

            // col2 成本分类（可编辑）
            html += '<td style="' + tdLbl + '">' + mfg2CostCell(row.id, 'col2', row['col2'] || '') + '</td>';
            // col3 26年（可编辑，显示为整数）
            var disp3 = row['col3'] ? Math.round(parseFloat(row['col3'])).toString() : '';
            html += '<td style="' + tdNum + '">' + mfg2CostCell(row.id, 'col3', row['col3'] || '', disp3) + '</td>';
            // col4 25年（可编辑，显示为整数）
            var disp4 = row['col4'] ? Math.round(parseFloat(row['col4'])).toString() : '';
            html += '<td style="' + tdNum + '">' + mfg2CostCell(row.id, 'col4', row['col4'] || '', disp4) + '</td>';
            // 计算列（只读）
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.cha) + '</td>';
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.pct) + '</td>';
            html += '<td style="' + tdCalc + '">' + escapeHtml(calc.prop) + '</td>';
            html += '</tr>';
        }

        html += '</tbody></table></div>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">' +
            '<h2 class="page-title" style="margin:0">固定和变动成本</h2>' +
            '<button id="mfg2CostExportBtn" style="padding:5px 14px;background:#1a73e8;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:13px">导出 Excel</button>' +
            '</div>' +
            '<p style="font-size:12px;color:#888;margin-bottom:8px">蓝灰色格为公式自动计算；点击成本分类/26年/25年单元格可编辑，Enter保存，Esc取消</p>' +
            html + '</div>';

        document.getElementById('mfg2CostExportBtn').addEventListener('click', function () {
            exportMfg2CostExcel(record);
        });

        // 数据单元格点击编辑
        mainContent.querySelector('table').addEventListener('click', function (e) {
            var cell = e.target.closest('.mfg2-cost-cell');
            if (!cell) return;
            var rowId   = parseInt(cell.dataset.rowid);
            var colName = cell.dataset.col;
            var curVal  = cell.dataset.value;
            if (mfg2CostEditCell && mfg2CostEditCell.rowId === rowId && mfg2CostEditCell.colName === colName) return;
            startMfg2CostEdit(rowId, colName, curVal);
        });

        // 键盘快捷键
        mainContent.addEventListener('keydown', function (e) {
            if (!mfg2CostEditCell) return;
            if (e.key === 'Enter') { e.preventDefault(); finishMfg2CostEdit(); }
            if (e.key === 'Escape') { cancelMfg2CostEdit(); }
        });
    }

    function exportMfg2CostExcel(record) {
        var rows = record.rows || [];
        if (rows.length === 0) return;

        var subHRow  = rows[0];
        var dataRows = rows.slice(1);
        var rowspans = buildMfg2CostRowspans(dataRows);

        var sh26 = (subHRow && subHRow['col3']) || '26年';
        var sh25 = (subHRow && subHRow['col4']) || '25年';

        var s  = 'border:1px solid #000;padding:4px;';
        var sc = s + 'text-align:center;';
        var sr = s + 'text-align:right;';

        var html = '<table border="1" style="border-collapse:collapse">';

        html += '<tr>';
        html += '<th rowspan="2" style="' + sc + '">成本归口</th>';
        html += '<th rowspan="2" style="' + sc + '">成本分类</th>';
        html += '<th colspan="2" style="' + sc + '">基地</th>';
        html += '<th colspan="3" style="' + sc + '">同比</th>';
        html += '</tr>';

        html += '<tr>';
        html += '<th style="' + sc + '">' + sh26 + '</th>';
        html += '<th style="' + sc + '">' + sh25 + '</th>';
        html += '<th style="' + sc + '">差异</th>';
        html += '<th style="' + sc + '">百分比</th>';
        html += '<th style="' + sc + '">按比例金额差异</th>';
        html += '</tr>';

        for (var ri = 0; ri < dataRows.length; ri++) {
            var row  = dataRows[ri];
            var calc = computeMfg2CostRow(row);

            html += '<tr>';
            if (rowspans[ri] > 0) {
                html += '<td rowspan="' + rowspans[ri] + '" style="' + sc + 'font-weight:bold">' + (row['col1'] || '') + '</td>';
            }
            var ex3 = row['col3'] ? Math.round(parseFloat(row['col3'])).toString() : '';
            var ex4 = row['col4'] ? Math.round(parseFloat(row['col4'])).toString() : '';
            html += '<td style="' + s + '">' + (row['col2'] || '') + '</td>';
            html += '<td style="' + sr + '">' + ex3 + '</td>';
            html += '<td style="' + sr + '">' + ex4 + '</td>';
            html += '<td style="' + sr + '">' + calc.cha + '</td>';
            html += '<td style="' + sr + '">' + calc.pct + '</td>';
            html += '<td style="' + sr + '">' + calc.prop + '</td>';
            html += '</tr>';
        }

        html += '</table>';

        var fullHtml = '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
            'xmlns:x="urn:schemas-microsoft-com:office:excel" ' +
            'xmlns="http://www.w3.org/TR/REC-html40">' +
            '<head><meta charset="UTF-8"></head><body>' + html + '</body></html>';

        var blob = new Blob(['﻿' + fullHtml], { type: 'application/vnd.ms-excel;charset=utf-8' });
        var url  = URL.createObjectURL(blob);
        var a    = document.createElement('a');
        a.href   = url;
        a.download = '固定和变动成本_' + new Date().toISOString().slice(0, 10) + '.xls';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // ================================================================
    // 07 制造二厂KPI数据完成值 — 只读展示，样式参考数据展示页面
    // ================================================================
    function renderMfg2KpiTab() {
        var pageKey = currentTab;
        var pageName = mfg2KpiPageNames[pageKey] || pageKey;

        // 如果缓存中已有数据，直接渲染
        if (mfg2KpiData[pageKey]) {
            renderMfg2KpiPage(pageKey, pageName, mfg2KpiData[pageKey]);
            return;
        }

        mainContent.innerHTML = '<div class="loading">加载中...</div>';
        api.fetchQualityByPage(pageKey).then(function (record) {
            mfg2KpiData[pageKey] = record;
            renderMfg2KpiPage(pageKey, pageName, record);
        }).catch(function (err) {
            mainContent.innerHTML = '<div class="empty">加载失败：' + escapeHtml(err.message) + '</div>';
        });
    }

    // ================================================================
    // 万元成本页面（mfg2-kpi-s4）专属渲染
    // rows[0]=id=1 顶部标题行（1-3月份可修改）
    // rows[1]=id=2 列头行（课室|年份|收入|人力成本|万元产值人力成本）
    // rows[2+]    数据行，col2(年份)按组合并(rowspan=4)
    // 万元产值人力成本 = 人力成本(col4) / 收入(col3) × 10000（仅2025全年/2025年1-3月/2026年1-3月）
    // ================================================================
    function mfg2WanCell(rowId, colName, rawVal) {
        var val = (rawVal !== null && rawVal !== undefined) ? String(rawVal) : '';
        if (mfg2WanEditCell && mfg2WanEditCell.rowId === rowId && mfg2WanEditCell.colName === colName) {
            return '<input class="cell-input" type="text" value="' + escapeHtml(mfg2WanEditValue) + '"' +
                ' style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px;text-align:center"' +
                ' onchange="void(0)" />';
        }
        return '<div class="mfg2-wan-cell" data-rowid="' + rowId + '" data-col="' + escapeHtml(colName) +
            '" data-value="' + escapeHtml(val) +
            '" style="cursor:pointer;min-height:22px;padding:2px 4px;border-radius:3px;text-align:center" title="点击编辑">' +
            escapeHtml(val) + '</div>';
    }

    function startMfg2WanEdit(rowId, colName, curVal) {
        if (mfg2WanEditCell) {
            if (mfg2WanEditCell.rowId === rowId && mfg2WanEditCell.colName === colName) return;
            finishMfg2WanEdit();
            return;
        }
        mfg2WanEditCell  = { rowId: rowId, colName: colName };
        mfg2WanEditValue = curVal !== null && curVal !== undefined ? String(curVal) : '';
        var rec = mfg2KpiData['mfg2-kpi-s4'];
        if (rec) {
            renderMfg2WanPage(rec);
            var inp = mainContent.querySelector('.cell-input');
            if (inp) {
                inp.focus(); inp.select();
                inp.addEventListener('blur', finishMfg2WanEdit);
                inp.addEventListener('input', function (e) { mfg2WanEditValue = e.target.value; });
            }
        }
    }

    function finishMfg2WanEdit() {
        if (!mfg2WanEditCell) return;
        var inp = mainContent.querySelector('.cell-input');
        if (inp) mfg2WanEditValue = inp.value;
        var rowId   = mfg2WanEditCell.rowId;
        var colName = mfg2WanEditCell.colName;
        var val     = mfg2WanEditValue;
        mfg2WanEditCell  = null;
        mfg2WanEditValue = '';
        api.updateQualityCell('mfg2-kpi-s4', rowId, colName, val).then(function () {
            mfg2KpiData['mfg2-kpi-s4'] = null;
            api.qualityLoaded['mfg2-kpi-s4'] = false;
            renderMfg2KpiTab();
        }).catch(function (err) {
            showError('保存失败: ' + err.message);
            mfg2KpiData['mfg2-kpi-s4'] = null;
            api.qualityLoaded['mfg2-kpi-s4'] = false;
            renderMfg2KpiTab();
        });
    }

    function finishMfg2WanHeaderEdit() {
        if (!mfg2WanHeaderEditMode) return;
        var inp = mainContent.querySelector('.mfg2-wan-header-input');
        if (inp) mfg2WanHeaderValue = inp.value;
        var newVal = mfg2WanHeaderValue;
        mfg2WanHeaderEditMode = false;
        mfg2WanHeaderValue    = '';
        var titleRowId = (mfg2KpiData['mfg2-kpi-s4'] && mfg2KpiData['mfg2-kpi-s4'].rows[0]) ?
            mfg2KpiData['mfg2-kpi-s4'].rows[0].id : 1;
        api.updateQualityCell('mfg2-kpi-s4', titleRowId, 'col1', newVal).then(function () {
            mfg2KpiData['mfg2-kpi-s4'] = null;
            api.qualityLoaded['mfg2-kpi-s4'] = false;
            renderMfg2KpiTab();
        }).catch(function (err) {
            showError('保存失败: ' + err.message);
            mfg2WanHeaderEditMode = false;
            renderMfg2WanPage(mfg2KpiData['mfg2-kpi-s4']);
        });
    }

    function renderMfg2WanPage(record) {
        var rows = record.rows || [];
        if (rows.length < 3) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">万元成本</h2><p>暂无数据</p></div>';
            return;
        }

        var titleRow = rows[0];   // id=1: 顶部标题
        var hdrRow   = rows[1];   // id=2: 列头
        var dataRows = rows.slice(2);

        var titleVal = (titleRow && titleRow['col1']) || '1-3月份(可修改)';

        var hCourse = (hdrRow['col1']) || '课室';
        var hYear   = (hdrRow['col2']) || '年份';
        var hIncome = (hdrRow['col3']) || '收入';
        var hLabor  = (hdrRow['col4']) || '人力成本';
        var hWan    = (hdrRow['col5']) || '万元产值人力成本';

        // 需要公式计算万元产值人力成本的年份组
        var COMPUTE_YEARS = { '2025年全年': true, '2025年1-3月': true, '2026年1-3月': true };

        // 年份(col2)合并跨度：扫描连续空col2的行数
        var yearSpans = new Array(dataRows.length).fill(0);
        for (var i = 0; i < dataRows.length; i++) {
            if ((dataRows[i]['col2'] || '').trim()) {
                yearSpans[i] = 1;
                for (var j = i + 1; j < dataRows.length; j++) {
                    if (!(dataRows[j]['col2'] || '').trim()) yearSpans[i]++;
                    else break;
                }
            }
        }

        // 预计算各年份组每课室的万元产值人力成本，并收集课室顺序
        var wanMap = { '2025年全年': {}, '2025年1-3月': {}, '2026年1-3月': {}, '2026年目标': {} };
        var courseOrder = [];
        var firstYearLabel = (dataRows[0] && (dataRows[0]['col2'] || '').trim()) || '';
        var curYr = '';
        for (var i = 0; i < dataRows.length; i++) {
            var yr = (dataRows[i]['col2'] || '').trim();
            if (yr) curYr = yr;
            var course = dataRows[i]['col1'] || '';
            if (curYr === firstYearLabel && course) courseOrder.push(course);
            if (wanMap[curYr]) {
                var inc = parseFloat(dataRows[i]['col3']);
                var lab = parseFloat(dataRows[i]['col4']);
                if (curYr !== '2026年目标' && !isNaN(inc) && !isNaN(lab) && inc !== 0) {
                    wanMap[curYr][course] = lab / inc * 10000;
                }
            }
        }
        // 2026年目标 = 2025年全年 × 0.9
        var wan2025FullYear = wanMap['2025年全年'];
        courseOrder.forEach(function (c) {
            if (wan2025FullYear[c] !== undefined) wanMap['2026年目标'][c] = wan2025FullYear[c] * 0.9;
        });

        var blueBg  = 'background:#e8f0fe';
        var thStyle = 'text-align:center;font-weight:700;padding:6px 10px;border:1px solid #c5cae9;white-space:nowrap;' + blueBg;
        var tdLbl   = 'padding:4px 8px;border:1px solid #e0e0e0;white-space:nowrap';
        var tdYr    = 'text-align:center;font-weight:600;padding:4px 8px;border:1px solid #e0e0e0;background:#f8f9fa;vertical-align:middle;white-space:nowrap';
        var tdNum   = 'text-align:center;padding:4px 8px;border:1px solid #e0e0e0;font-variant-numeric:tabular-nums';
        var tdCalc  = 'text-align:center;padding:4px 8px;border:1px solid #e0e0e0;font-variant-numeric:tabular-nums;background:#f0f4ff';

        // 顶部标题（可编辑）
        var titleHtml;
        if (mfg2WanHeaderEditMode) {
            titleHtml = '<input class="mfg2-wan-header-input" type="text" value="' + escapeHtml(mfg2WanHeaderValue) + '"' +
                ' style="font-size:15px;font-weight:700;text-align:center;width:260px;border:2px solid #1a73e8;border-radius:4px;padding:3px 8px" />';
        } else {
            titleHtml = '<span class="mfg2-wan-header-label" style="font-size:15px;font-weight:700;cursor:pointer;' +
                'padding:3px 12px;border-radius:4px;border:1px dashed #bbb" title="点击编辑">' +
                escapeHtml(titleVal) + '</span>';
        }

        var tableHtml = '<div class="table-container"><table class="data-table quality-table" style="border-collapse:collapse"><thead><tr>';
        tableHtml += '<th style="' + thStyle + ';min-width:80px">' + escapeHtml(hCourse) + '</th>';
        tableHtml += '<th style="' + thStyle + ';min-width:120px">' + escapeHtml(hYear) + '</th>';
        tableHtml += '<th style="' + thStyle + ';min-width:130px">' + escapeHtml(hIncome) + '</th>';
        tableHtml += '<th style="' + thStyle + ';min-width:130px">' + escapeHtml(hLabor) + '</th>';
        tableHtml += '<th style="' + thStyle + ';min-width:130px">' + escapeHtml(hWan) + '</th>';
        tableHtml += '</tr></thead><tbody>';

        var currentYear = '';
        for (var ri = 0; ri < dataRows.length; ri++) {
            var row     = dataRows[ri];
            var yearVal = (row['col2'] || '').trim();
            if (yearVal) currentYear = yearVal;

            // 万元产值人力成本：公式组用 col4/col3×10000；2026年目标用2025年全年对应值×0.9；否则取存储值
            var wanVal;
            var wanStyle = tdCalc;
            if (COMPUTE_YEARS[currentYear]) {
                var income = parseFloat(row['col3']);
                var labor  = parseFloat(row['col4']);
                wanVal = (!isNaN(income) && !isNaN(labor) && income !== 0)
                    ? (labor / income * 10000).toFixed(2)
                    : escapeHtml(row['col5'] || '');
            } else if (currentYear === '2026年目标') {
                var base = wanMap['2026年目标'][row['col1'] || ''];
                if (base !== undefined) {
                    wanVal = base.toFixed(1);
                    wanStyle = tdCalc + ';color:#1a7340;font-weight:600';
                } else {
                    wanVal = escapeHtml(row['col5'] || '');
                }
            } else {
                wanVal = escapeHtml(row['col5'] || '');
            }

            tableHtml += '<tr>';
            tableHtml += '<td style="' + tdLbl + '">' + escapeHtml(row['col1'] || '') + '</td>';
            if (yearSpans[ri] > 0) {
                tableHtml += '<td rowspan="' + yearSpans[ri] + '" style="' + tdYr + ';cursor:pointer" title="点击编辑">' +
                    mfg2WanCell(row.id, 'col2', row['col2'] || '') + '</td>';
            }
            tableHtml += '<td style="' + tdNum + '">' + mfg2WanCell(row.id, 'col3', row['col3'] || '') + '</td>';
            tableHtml += '<td style="' + tdNum + '">' + mfg2WanCell(row.id, 'col4', row['col4'] || '') + '</td>';
            tableHtml += '<td style="' + wanStyle + '">' + wanVal + '</td>';
            tableHtml += '</tr>';
        }

        // 偏差行组1：26年1-3月 − 25年1-3月
        var tdDiff1 = 'text-align:center;padding:4px 8px;border:1px solid #e0e0e0;font-variant-numeric:tabular-nums;background:#fff8e1;font-weight:600';
        var tdYrDiff = 'text-align:center;font-weight:600;padding:4px 8px;border:1px solid #e0e0e0;background:#fff3cd;vertical-align:middle;white-space:pre-wrap;font-size:12px';
        if (courseOrder.length > 0) {
            for (var di = 0; di < courseOrder.length; di++) {
                var c = courseOrder[di];
                var w26_13 = wanMap['2026年1-3月'][c];
                var w25_13 = wanMap['2025年1-3月'][c];
                var diffVal1 = (w26_13 !== undefined && w25_13 !== undefined)
                    ? (w26_13 - w25_13).toFixed(2) : '';
                tableHtml += '<tr>';
                tableHtml += '<td style="' + tdLbl + '">' + escapeHtml(c) + '</td>';
                if (di === 0) {
                    tableHtml += '<td rowspan="' + courseOrder.length + '" style="' + tdYrDiff + '">26年1-3月\n25年1-3偏差</td>';
                }
                tableHtml += '<td style="' + tdNum + '"></td>';
                tableHtml += '<td style="' + tdNum + '"></td>';
                tableHtml += '<td style="' + tdDiff1 + '">' + escapeHtml(diffVal1) + '</td>';
                tableHtml += '</tr>';
            }
        }

        // 偏差行组2：2026年1-3月 − 2026年目标
        var tdDiff2 = 'text-align:center;padding:4px 8px;border:1px solid #e0e0e0;font-variant-numeric:tabular-nums;background:#e8f5e9;font-weight:600';
        var tdYrDiff2 = 'text-align:center;font-weight:600;padding:4px 8px;border:1px solid #e0e0e0;background:#c8e6c9;vertical-align:middle;white-space:pre-wrap;font-size:12px';
        if (courseOrder.length > 0) {
            for (var di2 = 0; di2 < courseOrder.length; di2++) {
                var c2 = courseOrder[di2];
                var w26_13b = wanMap['2026年1-3月'][c2];
                var w26tgt  = wanMap['2026年目标'][c2];
                var diffVal2 = (w26_13b !== undefined && w26tgt !== undefined)
                    ? (w26_13b - w26tgt).toFixed(2) : '';
                tableHtml += '<tr>';
                tableHtml += '<td style="' + tdLbl + '">' + escapeHtml(c2) + '</td>';
                if (di2 === 0) {
                    tableHtml += '<td rowspan="' + courseOrder.length + '" style="' + tdYrDiff2 + '">2026年1-3月\n与26年目标偏差</td>';
                }
                tableHtml += '<td style="' + tdNum + '"></td>';
                tableHtml += '<td style="' + tdNum + '"></td>';
                tableHtml += '<td style="' + tdDiff2 + '">' + escapeHtml(diffVal2) + '</td>';
                tableHtml += '</tr>';
            }
        }

        tableHtml += '</tbody></table></div>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title" style="margin-bottom:6px">万元成本</h2>' +
            '<div style="text-align:center;margin-bottom:10px">' + titleHtml + '</div>' +
            '<p style="font-size:12px;color:#888;margin-bottom:8px">蓝灰色格：人力成本÷收入×10000；<span style="color:#1a7340;font-weight:600">绿色格</span>：2026目标=2025全年×0.9（保留1位）；<span style="background:#fff8e1;padding:0 4px">黄色行</span>：26年1-3月−25年1-3月偏差；<span style="background:#e8f5e9;padding:0 4px">绿底行</span>：2026年1-3月−26年目标偏差（均保留2位）；点击年份/收入/人力成本单元格可编辑</p>' +
            tableHtml + '</div>';

        // 标题点击编辑
        var labelEl = mainContent.querySelector('.mfg2-wan-header-label');
        if (labelEl) {
            labelEl.addEventListener('click', function () {
                mfg2WanHeaderEditMode = true;
                mfg2WanHeaderValue    = titleVal;
                renderMfg2WanPage(mfg2KpiData['mfg2-kpi-s4']);
                var inp = mainContent.querySelector('.mfg2-wan-header-input');
                if (inp) {
                    inp.focus(); inp.select();
                    inp.addEventListener('blur', finishMfg2WanHeaderEdit);
                    inp.addEventListener('input', function (e) { mfg2WanHeaderValue = e.target.value; });
                }
            });
        }

        // 数据单元格点击编辑（年份/收入/人力成本）
        var tbl = mainContent.querySelector('table');
        if (tbl) {
            tbl.addEventListener('click', function (e) {
                var cell = e.target.closest('.mfg2-wan-cell');
                if (!cell) return;
                var rowId   = parseInt(cell.dataset.rowid);
                var colName = cell.dataset.col;
                var curVal  = cell.dataset.value;
                startMfg2WanEdit(rowId, colName, curVal);
            });
        }

        mainContent.addEventListener('keydown', function (e) {
            if (mfg2WanEditCell) {
                if (e.key === 'Enter')  { e.preventDefault(); finishMfg2WanEdit(); }
                if (e.key === 'Escape') {
                    mfg2WanEditCell  = null;
                    mfg2WanEditValue = '';
                    renderMfg2WanPage(mfg2KpiData['mfg2-kpi-s4']);
                }
                return;
            }
            if (!mfg2WanHeaderEditMode) return;
            if (e.key === 'Enter') { e.preventDefault(); finishMfg2WanHeaderEdit(); }
            if (e.key === 'Escape') {
                mfg2WanHeaderEditMode = false;
                mfg2WanHeaderValue    = '';
                renderMfg2WanPage(mfg2KpiData['mfg2-kpi-s4']);
            }
        });
    }

    // ================================================================
    // 耗材页面（mfg2-kpi-s5）专属渲染
    // rows[0] 不显示（隐藏第一行标题）
    // rows[1] 显示为全列合并居中的标题行
    // rows[2+] 数据行，"月度理论金额"/"月度实际金额"/"金额达成率" 可编辑
    // 底部追加备注合并行
    // ================================================================

    function mfg2HaocaiCell(rowId, colName, rawVal) {
        var val = (rawVal !== null && rawVal !== undefined) ? String(rawVal) : '';
        if (mfg2HaocaiEditCell && mfg2HaocaiEditCell.rowId === rowId && mfg2HaocaiEditCell.colName === colName) {
            return '<input class="cell-input" type="text" value="' + escapeHtml(mfg2HaocaiEditValue) + '"' +
                ' style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px"' +
                ' onchange="void(0)" />';
        }
        return '<div class="mfg2-haocai-cell" data-rowid="' + rowId + '" data-col="' + escapeHtml(colName) +
            '" data-value="' + escapeHtml(val) +
            '" style="cursor:pointer;min-height:22px;padding:2px 4px;border-radius:3px" title="点击编辑">' +
            escapeHtml(val) + '</div>';
    }

    function startMfg2HaocaiEdit(rowId, colName, curVal) {
        if (mfg2HaocaiEditCell) {
            if (mfg2HaocaiEditCell.rowId === rowId && mfg2HaocaiEditCell.colName === colName) return;
            finishMfg2HaocaiEdit();
            return;
        }
        mfg2HaocaiEditCell  = { rowId: rowId, colName: colName };
        mfg2HaocaiEditValue = curVal !== undefined && curVal !== null ? String(curVal) : '';
        var rec = mfg2KpiData['mfg2-kpi-s5'];
        if (rec) {
            renderMfg2HaocaiPage(rec);
            var inp = mainContent.querySelector('.cell-input');
            if (inp) {
                inp.focus(); inp.select();
                inp.addEventListener('blur', finishMfg2HaocaiEdit);
                inp.addEventListener('input', function (e) { mfg2HaocaiEditValue = e.target.value; });
            }
        }
    }

    function finishMfg2HaocaiEdit() {
        if (!mfg2HaocaiEditCell) return;
        var inp = mainContent.querySelector('.cell-input');
        if (inp) mfg2HaocaiEditValue = inp.value;
        var rowId   = mfg2HaocaiEditCell.rowId;
        var colName = mfg2HaocaiEditCell.colName;
        var val     = mfg2HaocaiEditValue;
        mfg2HaocaiEditCell  = null;
        mfg2HaocaiEditValue = '';
        api.updateQualityCell('mfg2-kpi-s5', rowId, colName, val).then(function () {
            mfg2KpiData['mfg2-kpi-s5'] = null;
            api.qualityLoaded['mfg2-kpi-s5'] = false;
            renderMfg2KpiTab();
        }).catch(function (err) {
            showError('保存失败: ' + err.message);
            mfg2KpiData['mfg2-kpi-s5'] = null;
            api.qualityLoaded['mfg2-kpi-s5'] = false;
            renderMfg2KpiTab();
        });
    }

    function cancelMfg2HaocaiEdit() {
        mfg2HaocaiEditCell  = null;
        mfg2HaocaiEditValue = '';
        mfg2KpiData['mfg2-kpi-s5'] = null;
        api.qualityLoaded['mfg2-kpi-s5'] = false;
        renderMfg2KpiTab();
    }

    function renderMfg2HaocaiPage(record) {
        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows    = record.rows    || [];

        // 若"月度理论金额/月度实际金额/金额达成率"列不存在，自动添加后重新加载
        var editableLabels = ['月度理论金额', '月度实际金额', '金额达成率'];
        var missingLabels = editableLabels.filter(function (lbl) {
            return headers.indexOf(lbl) === -1;
        });
        if (missingLabels.length > 0) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">耗材</h2><p>正在初始化列结构，请稍候...</p></div>';
            var lastIdx = columns.length - 1;
            var chain = Promise.resolve();
            missingLabels.forEach(function (lbl, i) {
                chain = chain.then(function () {
                    return api.addColumn('mfg2-kpi-s5', lastIdx + i, lbl);
                });
            });
            chain.then(function () {
                mfg2KpiData['mfg2-kpi-s5'] = null;
                api.qualityLoaded['mfg2-kpi-s5'] = false;
                renderMfg2KpiTab();
            }).catch(function (err) { showError('添加列失败: ' + err.message); });
            return;
        }

        if (rows.length < 2) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">耗材</h2><p>暂无数据</p></div>';
            return;
        }

        var firstColName  = columns[0];
        var theoryColIdx  = headers.indexOf('月度理论金额');
        var actualColIdx  = headers.indexOf('月度实际金额');
        var theoryColName = theoryColIdx !== -1 ? columns[theoryColIdx] : null;
        var actualColName = actualColIdx !== -1 ? columns[actualColIdx] : null;
        var visibleCols   = 4;

        var dataRows = rows.length > 3 ? rows.slice(2, rows.length - 1) : rows.slice(2);
        var lastRow  = rows.length >= 3 ? rows[rows.length - 1] : null;
        var lastVal  = '';
        if (lastRow) {
            for (var lc = 0; lc < columns.length; lc++) {
                var lv = lastRow[columns[lc]];
                if (lv !== null && lv !== undefined && lv !== '') { lastVal = String(lv); break; }
            }
        }

        var zdcfRow    = null;
        var normalRows = [];
        dataRows.forEach(function (row) {
            var keshi = row[firstColName];
            if (keshi && String(keshi).indexOf('制造二厂') !== -1) {
                zdcfRow = row;
            } else {
                normalRows.push(row);
            }
        });

        function parseNum(v) {
            if (v === null || v === undefined || v === '') return 0;
            var n = parseFloat(String(v).replace(/,/g, ''));
            return isNaN(n) ? 0 : n;
        }
        function calcRate(theory, actual) {
            var t = parseNum(theory), a = parseNum(actual);
            if (a === 0) return '-';
            return (t / a * 100).toFixed(2) + '%';
        }

        var sumTheory = 0, sumActual = 0;
        normalRows.forEach(function (row) {
            sumTheory += parseNum(row[theoryColName]);
            sumActual += parseNum(row[actualColName]);
        });

        var thStyle = 'text-align:center;font-weight:700;padding:6px 8px;border:1px solid #c5cae9;background:#e8f0fe;white-space:nowrap';
        var tdEdit  = 'padding:4px 8px;border:1px solid #e0e0e0;vertical-align:top';
        var tdCalc  = 'padding:4px 8px;border:1px solid #e0e0e0;text-align:center;color:#555;background:#f5f5f5;vertical-align:middle';
        var tdSum   = 'padding:4px 8px;border:1px solid #c5cae9;background:#e8f0fe;font-weight:700;text-align:center;vertical-align:middle';
        var titleTd = 'text-align:center;font-weight:700;font-size:14px;padding:8px;border:1px solid #c5cae9;background:#e8f0fe';
        var lastTd  = 'text-align:center;padding:8px;border:1px solid #e0e0e0;background:#fffde7;font-size:12px;white-space:pre-wrap';

        var html = '<div class="table-container"><table class="data-table quality-table" style="border-collapse:collapse"><tbody>';

        html += '<tr><td colspan="' + visibleCols + '" style="' + titleTd + '">4月份耗材指标完成情况</td></tr>';

        html += '<tr>';
        html += '<th style="' + thStyle + '">课室</th>';
        html += '<th style="' + thStyle + '">月度理论金额</th>';
        html += '<th style="' + thStyle + '">月度实际金额</th>';
        html += '<th style="' + thStyle + '">金额达成率</th>';
        html += '</tr>';

        normalRows.forEach(function (row) {
            var theory = row[theoryColName];
            var actual = row[actualColName];
            html += '<tr>';
            html += '<td style="' + tdEdit + '">' + mfg2HaocaiCell(row.id, firstColName, row[firstColName]) + '</td>';
            html += '<td style="' + tdEdit + '">' + (theoryColName ? mfg2HaocaiCell(row.id, theoryColName, theory) : '') + '</td>';
            html += '<td style="' + tdEdit + '">' + (actualColName ? mfg2HaocaiCell(row.id, actualColName, actual) : '') + '</td>';
            html += '<td style="' + tdCalc + '">' + escapeHtml(calcRate(theory, actual)) + '</td>';
            html += '</tr>';
        });

        var zdcfName = zdcfRow ? String(zdcfRow[firstColName] || '制造二厂') : '制造二厂';
        html += '<tr>';
        html += '<td style="' + tdSum + '">' + escapeHtml(zdcfName) + '</td>';
        html += '<td style="' + tdSum + '">' + sumTheory.toFixed(2) + '</td>';
        html += '<td style="' + tdSum + '">' + sumActual.toFixed(2) + '</td>';
        html += '<td style="' + tdSum + '">' + escapeHtml(calcRate(sumTheory, sumActual)) + '</td>';
        html += '</tr>';

        if (lastRow) {
            html += '<tr><td colspan="' + visibleCols + '" style="' + lastTd + '">' + escapeHtml(lastVal) + '</td></tr>';
        }

        html += '</tbody></table></div>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title" style="margin-bottom:4px">耗材</h2>' +
            '<p style="font-size:12px;color:#888;margin-bottom:8px">点击课室 / 月度理论金额 / 月度实际金额单元格可编辑，Enter 保存，Esc 取消；金额达成率和制造二厂行数据自动计算</p>' +
            html + '</div>';

        mainContent.querySelector('table').addEventListener('click', function (e) {
            var cell = e.target.closest('.mfg2-haocai-cell');
            if (!cell) return;
            var rowId   = parseInt(cell.dataset.rowid);
            var colName = cell.dataset.col;
            var curVal  = cell.dataset.value;
            if (mfg2HaocaiEditCell && mfg2HaocaiEditCell.rowId === rowId && mfg2HaocaiEditCell.colName === colName) return;
            startMfg2HaocaiEdit(rowId, colName, curVal);
        });

        mainContent.addEventListener('keydown', function (e) {
            if (!mfg2HaocaiEditCell) return;
            if (e.key === 'Enter') { e.preventDefault(); finishMfg2HaocaiEdit(); }
            if (e.key === 'Escape') { cancelMfg2HaocaiEdit(); }
        });
    }

    // ================================================================
    // 沟通事项（mfg2-kpi-s8）专属渲染
    // rows[0]=子标题行（col2=序号, col3=沟通事项名称, …, col7=预计完成时间）
    // rows[1+]=数据行，col1 隐藏，col2 序号只读，col3-col7 可编辑
    // 支持新增行（底部＋按钮）和删除行（每行尾部删除按钮）
    // ================================================================
    function renderMfg2S8Page(record) {
        var rows    = record.rows || [];
        var columns = record.columns || []; // ['col1','col2','col3','col4','col5','col6','col7']

        if (rows.length === 0) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">沟通事项</h2><p>暂无数据</p></div>';
            return;
        }

        var hdrRow   = rows[0];   // id=1：子标题行
        var dataRows = rows.slice(1);

        // 显示列：跳过 col1（索引0），显示 col2-col7（索引1-6）
        var dispCols = columns.slice(1); // ['col2','col3','col4','col5','col6','col7']

        var thStyle = 'text-align:center;font-weight:700;padding:6px 10px;border:1px solid #c5cae9;background:#e8f0fe;white-space:nowrap';
        var tdSeq   = 'text-align:center;padding:4px 8px;border:1px solid #e0e0e0;background:#f8f9fa;white-space:nowrap;vertical-align:middle';
        var tdData  = 'padding:4px 8px;border:1px solid #e0e0e0;white-space:pre-wrap;vertical-align:top;min-width:80px;cursor:pointer';
        var tdOp    = 'text-align:center;padding:4px 6px;border:1px solid #e0e0e0;vertical-align:middle;white-space:nowrap';

        var html = '<div class="table-container"><table class="data-table quality-table"><thead><tr>';
        // 子标题 + "操作" 列
        for (var ci = 0; ci < dispCols.length; ci++) {
            var hv = String(hdrRow[dispCols[ci]] || '');
            html += '<th style="' + thStyle + '">' + escapeHtml(hv) + '</th>';
        }
        html += '<th style="' + thStyle + '">操作</th></tr></thead><tbody>';

        var dateCol = columns[columns.length - 1]; // col7 = 预计完成时间
        for (var ri = 0; ri < dataRows.length; ri++) {
            var rowObj = dataRows[ri];
            html += '<tr>';
            for (var ci2 = 0; ci2 < dispCols.length; ci2++) {
                var colName = dispCols[ci2];
                var val     = rowObj[colName];
                var rawVal  = (val !== null && val !== undefined) ? String(val) : '';
                var dispVal = rawVal;
                // 日期列只显示 YYYY-MM-DD 部分
                if (colName === dateCol && rawVal && rawVal.length > 10) {
                    dispVal = rawVal.substring(0, 10);
                }
                var disp = dispVal ? escapeHtml(dispVal) : '';
                if (ci2 === 0) {
                    // col2 = 序号，只读
                    html += '<td style="' + tdSeq + '">' + disp + '</td>';
                } else {
                    html += '<td style="' + tdData + '" class="s8-edit" data-row="' + ri +
                        '" data-col="' + colName + '" data-rowid="' + rowObj.id +
                        '" data-value="' + escapeHtml(rawVal) + '">' + disp + '</td>';
                }
            }
            html += '<td style="' + tdOp + '"><button class="s8-del-btn" data-rowid="' + rowObj.id + '" ' +
                'style="padding:2px 8px;background:#e53935;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:12px">删除</button></td>';
            html += '</tr>';
        }

        html += '</tbody></table></div>';
        html += '<div style="margin-top:10px">' +
            '<button id="s8AddRow" style="padding:5px 16px;background:#1a73e8;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:13px">＋ 新增行</button>' +
            '</div>';

        mainContent.innerHTML = '<div class="promo-tab">' + html + '</div>';

        var tbl = mainContent.querySelector('table');

        // ── 单元格编辑 ──
        tbl.addEventListener('click', function (e) {
            var td = e.target.closest('.s8-edit');
            if (!td || td.querySelector('input')) return;
            var origVal  = td.dataset.value;
            var colName2 = td.dataset.col;
            var rowId    = parseInt(td.dataset.rowid);
            var rowIdx   = parseInt(td.dataset.row);
            var isDate   = (colName2 === dateCol);
            var inputVal = isDate ? (origVal ? origVal.substring(0, 10) : '') : origVal;
            td.innerHTML = '<input type="' + (isDate ? 'date' : 'text') + '" value="' + escapeHtml(inputVal) +
                '" style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px">';
            var inp = td.querySelector('input');
            inp.focus();
            if (!isDate) inp.select();

            function saveS8() {
                var newVal = inp.value;
                td.dataset.value = newVal;
                td.textContent   = newVal;
                api.updateQualityCell('mfg2-kpi-s8', rowId, colName2, newVal).then(function () {
                    var cache = mfg2KpiData['mfg2-kpi-s8'];
                    if (cache && cache.rows && cache.rows[rowIdx + 1]) {
                        cache.rows[rowIdx + 1][colName2] = newVal;
                    }
                }).catch(function (err) {
                    showError('保存失败: ' + err.message);
                    td.textContent   = origVal;
                    td.dataset.value = origVal;
                });
            }
            inp.addEventListener('keydown', function (e2) {
                if (e2.key === 'Enter')  { inp.blur(); }
                if (e2.key === 'Escape') { td.textContent = origVal.length > 10 ? origVal.substring(0,10) : origVal; td.dataset.value = origVal; }
            });
            inp.addEventListener('blur', saveS8);
            if (isDate) inp.addEventListener('change', function () { inp.blur(); });
        });

        // ── 删除行 ──
        tbl.addEventListener('click', function (e) {
            var btn = e.target.closest('.s8-del-btn');
            if (!btn) return;
            if (!confirm('确认删除该行？')) return;
            var rowId = parseInt(btn.dataset.rowid);
            api.deleteQualityRow('mfg2-kpi-s8', rowId).then(function () {
                mfg2KpiData['mfg2-kpi-s8'] = null;
                api.qualityLoaded['mfg2-kpi-s8'] = false;
                renderMfg2KpiTab();
            }).catch(function (err) {
                showError('删除失败: ' + err.message);
            });
        });

        // ── 新增行 ──
        mainContent.querySelector('#s8AddRow').addEventListener('click', function () {
            var nextSeq = dataRows.length + 1;
            api.addQualityRow('mfg2-kpi-s8', { col1: '', col2: String(nextSeq), col3: '', col4: '', col5: '', col6: '', col7: '' })
                .then(function () {
                    mfg2KpiData['mfg2-kpi-s8'] = null;
                    api.qualityLoaded['mfg2-kpi-s8'] = false;
                    renderMfg2KpiTab();
                }).catch(function (err) {
                    showError('新增失败: ' + err.message);
                });
        });
    }

    // ================================================================
    // 分析及下阶段目标（mfg2-kpi-s7）专属渲染
    // rows[0]=空占位行（跳过）
    // rows[1]=子标题行（项目组|指标|完成情况|差异|…）
    // rows[2+]=数据行，col1(项目组)空值行合并到上方，col2-col12 全部可编辑
    // ================================================================
    function renderMfg2S7Page(record) {
        var rows    = record.rows    || [];
        var columns = record.columns || [];
        var colCount = columns.length;

        if (rows.length < 2) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">分析及下阶段目标</h2><p>暂无数据</p></div>';
            return;
        }

        var hdrRow   = rows[1];   // 子标题行
        var dataRows = rows.slice(2);
        var hdrRowId = hdrRow.id;

        var thStyle = 'text-align:center;font-weight:700;padding:6px 8px;border:1px solid #c5cae9;background:#e8f0fe;white-space:nowrap';
        var tdLabel = 'padding:4px 8px;border:1px solid #e0e0e0;white-space:nowrap;background:#f8f9fa;font-weight:600;text-align:center;vertical-align:middle';
        var tdData  = 'padding:4px 8px;border:1px solid #e0e0e0;white-space:pre-wrap;vertical-align:top;min-width:60px;cursor:pointer';

        // 计算 col1 的 rowspan（parentChildMerge：空值归并到上方非空组）
        var col1Name   = columns[0];
        var col1Spans  = new Array(dataRows.length).fill(0);
        var spanStart  = 0;
        for (var i = 1; i <= dataRows.length; i++) {
            var currVal = i < dataRows.length ? String(dataRows[i][col1Name] || '') : null;
            var shouldSplit = (i === dataRows.length) || (currVal !== '');
            if (shouldSplit) {
                col1Spans[spanStart] = i - spanStart;
                spanStart = i;
            }
        }

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';

        // 标题行：整行合并，显示"分析及下阶段目标"
        html += '<tr><th colspan="' + colCount + '" style="text-align:center;font-size:15px;font-weight:700;' +
            'padding:8px;border:1px solid #c5cae9;background:#e8f0fe">分析及下阶段目标</th></tr>';

        // 子标题行（从 hdrRow 读）
        html += '<tr>';
        for (var ci = 0; ci < columns.length; ci++) {
            var hv = String(hdrRow[columns[ci]] || '');
            html += '<th style="' + thStyle + '">' + escapeHtml(hv) + '</th>';
        }
        html += '</tr></thead><tbody>';

        // 数据行
        for (var ri = 0; ri < dataRows.length; ri++) {
            var rowObj = dataRows[ri];
            html += '<tr>';
            for (var ci2 = 0; ci2 < columns.length; ci2++) {
                var colName = columns[ci2];
                var val     = rowObj[colName];
                var disp    = (val !== null && val !== undefined && val !== '') ? escapeHtml(String(val)) : '';
                var rawVal  = (val !== null && val !== undefined) ? String(val) : '';

                if (ci2 === 0) {
                    // col1：rowspan 合并，空值行跳过
                    if (col1Spans[ri] === 0) continue;
                    var rsAttr = col1Spans[ri] > 1 ? ' rowspan="' + col1Spans[ri] + '"' : '';
                    html += '<td' + rsAttr + ' style="' + tdLabel + '">' + disp + '</td>';
                } else {
                    // col2-col12：可编辑
                    html += '<td style="' + tdData + '" class="s7-edit" data-row="' + ri +
                        '" data-col="' + colName + '" data-rowid="' + rowObj.id +
                        '" data-value="' + escapeHtml(rawVal) + '">' + disp + '</td>';
                }
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';

        mainContent.innerHTML = '<div class="promo-tab">' + html + '</div>';

        // ── 数据单元格编辑 ──
        mainContent.querySelector('table').addEventListener('click', function (e) {
            var td = e.target.closest('.s7-edit');
            if (!td || td.querySelector('input')) return;
            var origVal  = td.dataset.value;
            var colName2 = td.dataset.col;
            var rowId    = parseInt(td.dataset.rowid);
            var rowIdx   = parseInt(td.dataset.row);
            td.innerHTML = '<input type="text" value="' + escapeHtml(origVal) +
                '" style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px">';
            var inp = td.querySelector('input');
            inp.focus(); inp.select();

            function saveS7() {
                var newVal = inp.value;
                td.dataset.value = newVal;
                td.textContent   = newVal;
                api.updateQualityCell('mfg2-kpi-s7', rowId, colName2, newVal).then(function () {
                    var cache = mfg2KpiData['mfg2-kpi-s7'];
                    if (cache && cache.rows && cache.rows[rowIdx + 2]) {
                        cache.rows[rowIdx + 2][colName2] = newVal;
                    }
                }).catch(function (err) {
                    showError('保存失败: ' + err.message);
                    td.textContent   = origVal;
                    td.dataset.value = origVal;
                });
            }

            inp.addEventListener('keydown', function (e2) {
                if (e2.key === 'Enter')  { inp.blur(); }
                if (e2.key === 'Escape') { td.textContent = origVal; td.dataset.value = origVal; }
            });
            inp.addEventListener('blur', saveS7);
        });
    }

    // ================================================================
    // 2026年月完成情况（mfg2-kpi-s6）专属渲染
    // rows[0]=标题行（制造二厂KPI指标，整行合并居中）
    // rows[1]=子标题行（col1=KPI目标, col2=指标, col3+=可编辑子标题）
    // rows[2+]=数据行，col1/col2 只读标签，col3+ 全部可编辑
    // "4月达成"/"4月得分" 列后面有 ＋新增列 按钮
    // ================================================================
    function renderMfg2S6Page(record) {
        var rows    = record.rows    || [];
        var columns = record.columns || [];
        var cfgHdrs = record.headers || [];  // quality_page_config headers（新增列后的 fallback）
        var colCount = columns.length;

        if (rows.length < 2) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">2026年月完成情况</h2><p>暂无数据</p></div>';
            return;
        }

        var hdrRow   = rows[1];   // sub-header data row
        var dataRows = rows.slice(2);
        var hdrRowId = hdrRow.id;

        var thBase   = 'text-align:center;font-weight:700;padding:5px 6px;border:1px solid #c5cae9;background:#e8f0fe;white-space:nowrap;position:relative';
        var tdLabel  = 'padding:4px 8px;border:1px solid #e0e0e0;white-space:nowrap;background:#f8f9fa;font-weight:600;vertical-align:middle';
        var tdData   = 'padding:4px 8px;border:1px solid #e0e0e0;white-space:pre-wrap;vertical-align:top;min-width:60px;cursor:pointer';

        // 找"4月达成"和"4月得分"所在列索引，用于显示"＋"按钮
        var addBtnAfter = {};
        for (var ci0 = 0; ci0 < columns.length; ci0++) {
            var hv0 = String(hdrRow[columns[ci0]] || cfgHdrs[ci0] || '');
            if (hv0 === '4月目标' || hv0 === '4月达成' || hv0 === '4月得分') addBtnAfter[ci0] = true;
        }

        var html = '<div class="table-container"><table class="data-table quality-table"><thead>';

        // 标题行：整行合并居中
        html += '<tr><th colspan="' + colCount + '" style="text-align:center;font-size:15px;font-weight:700;' +
            'padding:8px;border:1px solid #c5cae9;background:#e8f0fe">制造二厂KPI指标</th></tr>';

        // 子标题行：索引 2+ 可点击编辑，特定列后带"＋新增列"按钮
        html += '<tr>';
        for (var ci = 0; ci < columns.length; ci++) {
            var hVal = String(hdrRow[columns[ci]] || cfgHdrs[ci] || '');
            if (ci < 2) {
                html += '<th style="' + thBase + '">' + escapeHtml(hVal) + '</th>';
            } else {
                var addBtn = addBtnAfter[ci]
                    ? '<button class="s6-add-col-btn" data-after-ci="' + ci + '" ' +
                      'style="margin-left:4px;padding:1px 5px;font-size:11px;cursor:pointer;' +
                      'background:#1a73e8;color:#fff;border:none;border-radius:3px;vertical-align:middle" ' +
                      'title="在此列后新增列">＋</button>'
                    : '';
                html += '<th class="s6-hdr" style="' + thBase + ';cursor:pointer" ' +
                    'data-ci="' + ci + '" data-col="' + columns[ci] + '" data-hdr-val="' + escapeHtml(hVal) + '">' +
                    '<span class="s6-hdr-txt">' + escapeHtml(hVal) + '</span>' + addBtn + '</th>';
            }
        }
        html += '</tr></thead><tbody>';

        // 数据行
        for (var ri = 0; ri < dataRows.length; ri++) {
            var rowObj = dataRows[ri];
            html += '<tr>';
            for (var ci2 = 0; ci2 < columns.length; ci2++) {
                var colName = columns[ci2];
                var val     = rowObj[colName];
                var disp    = (val !== null && val !== undefined && val !== '') ? escapeHtml(String(val)) : '';
                var rawVal  = (val !== null && val !== undefined) ? String(val) : '';
                if (ci2 < 2) {
                    html += '<td style="' + tdLabel + '">' + disp + '</td>';
                } else {
                    html += '<td style="' + tdData + '" class="s6-edit" data-row="' + ri +
                        '" data-col="' + colName + '" data-rowid="' + rowObj.id +
                        '" data-value="' + escapeHtml(rawVal) + '">' + disp + '</td>';
                }
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';

        mainContent.innerHTML = '<div class="promo-tab">' + html + '</div>';

        var tbl = mainContent.querySelector('table');

        // ── 子标题编辑：点击 <th class="s6-hdr"> ──
        tbl.querySelector('thead').addEventListener('click', function (e) {
            // 若点击的是"＋"按钮，交由下方处理
            if (e.target.closest('.s6-add-col-btn')) return;

            var th = e.target.closest('.s6-hdr');
            if (!th || th.querySelector('input')) return;

            var origHdr = th.dataset.hdrVal;
            var colNameH = th.dataset.col;
            var ciH = parseInt(th.dataset.ci);
            th.innerHTML = '<input type="text" value="' + escapeHtml(origHdr) +
                '" style="width:90%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px;font-weight:700;text-align:center">';
            var inp = th.querySelector('input');
            inp.focus(); inp.select();

            function saveHdr() {
                var newHdr = inp.value.trim();
                th.dataset.hdrVal = newHdr || origHdr;
                th.innerHTML = '<span class="s6-hdr-txt">' + escapeHtml(th.dataset.hdrVal) + '</span>' +
                    (addBtnAfter[ciH] ? '<button class="s6-add-col-btn" data-after-ci="' + ciH +
                        '" style="margin-left:4px;padding:1px 5px;font-size:11px;cursor:pointer;' +
                        'background:#1a73e8;color:#fff;border:none;border-radius:3px;vertical-align:middle" ' +
                        'title="在此列后新增列">＋</button>' : '');
                if (!newHdr || newHdr === origHdr) return;
                api.updateQualityCell('mfg2-kpi-s6', hdrRowId, colNameH, newHdr).then(function () {
                    var cache = mfg2KpiData['mfg2-kpi-s6'];
                    if (cache && cache.rows && cache.rows[1]) cache.rows[1][colNameH] = newHdr;
                }).catch(function (err) {
                    showError('保存列标题失败: ' + err.message);
                    th.querySelector('.s6-hdr-txt').textContent = origHdr;
                    th.dataset.hdrVal = origHdr;
                });
            }

            inp.addEventListener('keydown', function (e2) {
                if (e2.key === 'Enter')  { inp.blur(); }
                if (e2.key === 'Escape') {
                    th.innerHTML = '<span class="s6-hdr-txt">' + escapeHtml(origHdr) + '</span>' +
                        (addBtnAfter[ciH] ? '<button class="s6-add-col-btn" data-after-ci="' + ciH +
                            '" style="margin-left:4px;padding:1px 5px;font-size:11px;cursor:pointer;' +
                            'background:#1a73e8;color:#fff;border:none;border-radius:3px;vertical-align:middle" ' +
                            'title="在此列后新增列">＋</button>' : '');
                }
            });
            inp.addEventListener('blur', saveHdr);
        });

        // ── 新增列：点击"＋"按钮 ──
        tbl.querySelector('thead').addEventListener('click', function (e) {
            var btn = e.target.closest('.s6-add-col-btn');
            if (!btn) return;
            var afterCi = parseInt(btn.dataset.afterCi);
            var label = prompt('请输入新列的标题名称（如：5月达成）:', '');
            if (label === null) return;
            label = label.trim();
            if (!label) { showError('列标题不能为空'); return; }
            api.addColumn('mfg2-kpi-s6', afterCi, label).then(function () {
                mfg2KpiData['mfg2-kpi-s6'] = null;
                api.qualityLoaded['mfg2-kpi-s6'] = false;
                renderMfg2KpiTab();
            }).catch(function (err) {
                showError('新增列失败: ' + err.message);
            });
        });

        // ── 数据单元格编辑 ──
        tbl.addEventListener('click', function (e) {
            var td = e.target.closest('.s6-edit');
            if (!td || td.querySelector('input')) return;
            var origVal  = td.dataset.value;
            var colName2 = td.dataset.col;
            var rowId    = parseInt(td.dataset.rowid);
            var rowIdx   = parseInt(td.dataset.row);
            td.innerHTML = '<input type="text" value="' + escapeHtml(origVal) +
                '" style="width:100%;box-sizing:border-box;border:2px solid #1a73e8;border-radius:3px;padding:2px 4px">';
            var inp2 = td.querySelector('input');
            inp2.focus(); inp2.select();

            function saveCell() {
                var newVal = inp2.value;
                td.dataset.value = newVal;
                td.textContent   = newVal;
                api.updateQualityCell('mfg2-kpi-s6', rowId, colName2, newVal).then(function () {
                    var cache = mfg2KpiData['mfg2-kpi-s6'];
                    if (cache && cache.rows && cache.rows[rowIdx + 2]) {
                        cache.rows[rowIdx + 2][colName2] = newVal;
                    }
                }).catch(function (err) {
                    showError('保存失败: ' + err.message);
                    td.textContent   = origVal;
                    td.dataset.value = origVal;
                });
            }

            inp2.addEventListener('keydown', function (e2) {
                if (e2.key === 'Enter')  { inp2.blur(); }
                if (e2.key === 'Escape') { td.textContent = origVal; td.dataset.value = origVal; }
            });
            inp2.addEventListener('blur', saveCell);
        });
    }

    function renderMfg2KpiPage(pageKey, pageName, record) {
        // BI 页面
        if (pageKey === 'mfg2-kpi-s2') { renderMfg2BiPage(record); return; }
        // 固定和变动成本页面
        if (pageKey === 'mfg2-kpi-s3') { renderMfg2CostPage(record); return; }
        // 万元成本页面
        if (pageKey === 'mfg2-kpi-s4') { renderMfg2WanPage(record); return; }
        // 耗材页面
        if (pageKey === 'mfg2-kpi-s5') { renderMfg2HaocaiPage(record); return; }
        // 2026年月完成情况
        if (pageKey === 'mfg2-kpi-s6') { renderMfg2S6Page(record); return; }
        // 分析及下阶段目标
        if (pageKey === 'mfg2-kpi-s7') { renderMfg2S7Page(record); return; }
        // 沟通事项
        if (pageKey === 'mfg2-kpi-s8') { renderMfg2S8Page(record); return; }

        var headers = record.headers || [];
        var columns = record.columns || [];
        var rows    = record.rows    || [];

        if (rows.length === 0) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(pageName) + '</h2><p>暂无数据</p></div>';
            return;
        }

        var html = '<div class="table-container"><table class="data-table quality-table"><thead><tr>';
        for (var i = 0; i < headers.length; i++) {
            html += '<th style="min-width:80px;white-space:pre-wrap;vertical-align:top">' +
                escapeHtml(String(headers[i] || '')) + '</th>';
        }
        html += '</tr></thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            // 首行高亮（通常是标题行）
            var isHeaderRow = (ri === 0);
            var rowStyle = isHeaderRow ? ' style="background:#e8f0fe;font-weight:600"' : '';
            html += '<tr' + rowStyle + '>';
            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                var val = row[colName];
                var display = (val !== undefined && val !== null && val !== '') ? escapeHtml(String(val)) : '';
                html += '<td style="white-space:pre-wrap;min-width:80px;vertical-align:top">' + display + '</td>';
            }
            html += '</tr>';
        }
        html += '</tbody></table></div>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">07 制造二厂KPI数据完成值 — ' + escapeHtml(pageName) + '</h2>' +
            html +
            '</div>';
    }

    // ===== 09 基地运营指标 =====
    // 计算公式（列索引4）及往后的列均可编辑
    // parentChildMerge: kpi_name 等分组列空值行归并到上方非空行（支持 Excel 式父子合并）
    // vcenterMergeCols: 分组列单元格内容垂直居中
    // colspanRules: 任务型KPI-专项行横向合并：
    //   col3(KPI名称)+col4(计算公式) 合并居中显示KPI名称
    //   col6(2025年实际值)+col7(2026年达标值) 合并居中显示2025年实际值
    // rawColumns: 以下列跳过数值解析，直接显示原始字符串（保留%、多行文字等）
    //   weight / actual_2025 / target_2026 / scoring_standard
    function renderBaseKpiTab() {
        var isZhuanXiang = function(rowObj) {
            return String(rowObj['indicator_type'] || '') === '专项' &&
                   String(rowObj['kpi_type'] || '') === '任务型KPI';
        };
        var isPctMonthRow = function(rowObj) {
            return ['1','2','3','4','8','12','13'].indexOf(String(rowObj['seq_no'] || '')) !== -1;
        };
        // columnMgmtFromIdx: 11 = 5月目标列起，支持重命名/新增/删除列
        // 周列 (索引12-14) 名称由 API 动态生成，rawColumns/percentageRules 只需覆盖固定列
        renderQualityPage('base-kpi-2026', '2026基地运营指标', 4, {
            parentChildMerge: true,
            vcenterMergeCols: true,
            rawColumns: ['weight', 'actual_2025', 'target_2026', 'scoring_standard',
                         'month_target', 'month_actual'],
            colspanRules: [
                { fromColIdx: 3, colspan: 2, check: isZhuanXiang },
                { fromColIdx: 6, colspan: 2, check: isZhuanXiang }
            ],
            percentageRules: [
                { columns: ['month_target', 'month_actual'], check: isPctMonthRow }
            ],
            columnMgmtFromIdx: 11,
            rawColumnsFromIdx: 11,
            shortWrapFromIdx: 11
        });
    }

    // ===== 10 MES试组装端口 =====
    var MES_ROOM_MAP = {
        '1101': '衣柜3课',
        '1021': '制一课2车间',
        '1112': '制七课',
        '1126': '木门分厂',
        '木门': '木门分厂',
        '1088': '衣柜2课',
        'YC017': '技术课',
        'YC008': '排料课',
        '物流课': '物流课'
    };

    var MES_ZHIBIAO_MAP = {
        '1101': '89.00%',
        '1021': '96.60%',
        '1112': '89.00%',
        '1126': '98.50%',
        '木门': '98.50%',
        '1088': '89.00%',
        'YC017': '98.50%',
        'YC008': '98.50%',
        '物流课': '98.50%'
    };

    var MES_GROUP_ALIAS = {
        'YC007': '物流课',
        'YC028': '物流课',
        'YC101': '物流课'
    };

    var MES_GONGXU_MAP = {
        '1': '1-开料',
        '2': '2-封边',
        '3': '3-排钻',
        '4': '4-分拣'
    };

    var mesTrialAssemblyState = { startDate: '', endDate: '' };
    var mesOverrideMap = {};
    var mesPushData = null;

    async function saveMesOverride(ke, field, value, inputEl) {
        if (!mesOverrideMap[ke]) mesOverrideMap[ke] = {};
        mesOverrideMap[ke][field] = value;
        if (inputEl) { inputEl.style.borderColor = '#4caf50'; inputEl.style.background = '#f1f8e9'; }
        try {
            await api.saveMesRoomOverride(yearMonth, ke, field, value);
            setTimeout(function () {
                if (inputEl) { inputEl.style.borderColor = '#bbdefb'; inputEl.style.background = '#f0f8ff'; }
            }, 1200);
        } catch (err) {
            if (inputEl) { inputEl.style.borderColor = '#e53935'; inputEl.style.background = '#fff3f3'; }
            showError('保存失败: ' + err.message);
        }
    }

    async function renderMesTrialAssemblyTab() {
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">MES试组装</h2>' +
            '<div class="loading">正在从Oracle数据库加载数据...</div></div>';
        try {
            var _results = await Promise.all([
                api.fetchMesTrialAssembly(mesTrialAssemblyState.startDate, mesTrialAssemblyState.endDate),
                api.fetchMesRoomOverrides(yearMonth).catch(function () { return []; })
            ]);
            var rawRows = _results[0] || [];
            mesOverrideMap = {};
            (_results[1] || []).forEach(function (o) {
                var rc = String(o.room_code || '');
                if (rc) mesOverrideMap[rc] = o;
            });

            // API 已返回预聚合数据（课室/试装单数/异常单数），直接映射到 groups
            var groups = {};
            var groupOrder = [];
            rawRows.forEach(function (row) {
                var ke = String(row['课室'] !== null && row['课室'] !== undefined ? row['课室'] : '').trim();
                if (!ke) return;
                if (!groups[ke]) {
                    groups[ke] = { count: 0, abnormal: 0, gongxu: [], buliang: [], banjianByPrefix: {}, latestTime: null };
                    groupOrder.push(ke);
                }
                var g = groups[ke];
                g.count    += Number(row['试装单数']) || 0;
                g.abnormal += Number(row['异常单数']) || 0;
            });

            // 固定课室顺序：始终显示这些课室，无数据时默认为0
            var MES_FIXED_ORDER = ['1101', '1021', '1112', '1126', '1088', 'YC017', 'YC008', '物流课'];
            MES_FIXED_ORDER.forEach(function (ke) {
                if (!groups[ke]) {
                    groups[ke] = { count: 0, abnormal: 0, gongxu: [], buliang: [], banjianByPrefix: {}, latestTime: null };
                }
            });
            var fixedSet = {};
            MES_FIXED_ORDER.forEach(function (ke) { fixedSet[ke] = true; });
            var extraRooms = groupOrder.filter(function (ke) { return !fixedSet[ke]; });
            groupOrder = MES_FIXED_ORDER.concat(extraRooms);

            // 试装单数已由 SQL 按订单号去重计算，prefixTotals 不再需要
            var prefixTotals = {};

            // 综合试装单数只统计衣柜3课(1101)、制一课2车间(1021)、木门分厂(1126)
            var MES_TRIAL_SUM_ROOMS = ['1101', '1021', '1126'];
            var totalAbnormal   = groupOrder.reduce(function (s, ke) { return s + groups[ke].abnormal; }, 0);
            var totalTrialCount = groupOrder.reduce(function (s, ke) {
                return MES_TRIAL_SUM_ROOMS.indexOf(ke) !== -1 ? s + groups[ke].count : s;
            }, 0);
            var overallRate = totalTrialCount > 0
                ? ((totalTrialCount - totalAbnormal) / totalTrialCount * 100).toFixed(2) + '%' : '0%';

            var cols = ['课室', '试装单数', '异常单数', '合格率', '指标', '操作'];
            var tableHeadHtml =
                '<tr><th colspan="' + cols.length + '" class="main-title">MES试组装数据</th></tr>' +
                '<tr>' + cols.map(function (c) {
                    return '<th style="white-space:nowrap">' + escapeHtml(c) + '</th>';
                }).join('') + '</tr>';

            // 构建单个课室行 HTML
            function buildRowHtml(ke) {
                var g = groups[ke];
                var displayKe = MES_ROOM_MAP[ke] || ke;
                var keCount = Object.keys(g.banjianByPrefix).reduce(function (sum, p) {
                    return sum + (prefixTotals[p] || 0);
                }, 0) || g.count;
                // 合格率 = (1 - 异常单数/试装单数) * 100%
                var rateNum = keCount > 0 ? (1 - g.abnormal / keCount) * 100 : null;
                var rate = rateNum !== null ? rateNum.toFixed(2) + '%' : '-';
                var targetStr = MES_ZHIBIAO_MAP[ke] || '-';
                var targetNum = parseFloat(targetStr);
                // 低于指标红色，高于或等于指标绿色
                var rateColor = (rateNum !== null && !isNaN(targetNum))
                    ? (rateNum < targetNum ? 'color:#e53935;font-weight:600' : 'color:#43a047;font-weight:600')
                    : '';

                var timeDisplay = g.latestTime ? g.latestTime.replace('T', ' ').substring(0, 19) : '-';
                var computedGongxu = g.gongxu.map(function (v) { return MES_GONGXU_MAP[v] || v; }).join('\n') || '-';
                var computedBuliang = g.buliang.join('\n') || '-';

                // 有日期筛选时显示实际 Oracle 数据，不套用手动 override
                var hasDateFilter = !!(mesTrialAssemblyState.startDate || mesTrialAssemblyState.endDate);
                var ov = hasDateFilter ? {} : (mesOverrideMap[ke] || {});
                var IS = 'border:1.5px solid #bbdefb;border-radius:3px;font-size:12px;background:#f0f8ff;outline:none;padding:2px 5px;';

                function ovInp(field, computed, w, extraStyle) {
                    var v = (ov[field] !== undefined && ov[field] !== null && ov[field] !== '') ? String(ov[field]) : String(computed !== null && computed !== undefined ? computed : '');
                    return '<input type="text" class="mes-override-input" data-room="' + escapeHtml(ke) +
                        '" data-field="' + field + '" value="' + escapeHtml(v) +
                        '" title="可编辑，回车/失焦自动保存" style="' + IS + 'width:' + (w || 68) + 'px;text-align:center;' + (extraStyle || '') + '">';
                }

                function ovTa(field, computed) {
                    var v = (ov[field] !== undefined && ov[field] !== null && ov[field] !== '') ? String(ov[field]) : String(computed !== null && computed !== undefined ? computed : '');
                    return '<textarea class="mes-override-input" data-room="' + escapeHtml(ke) +
                        '" data-field="' + field + '" rows="3" title="可编辑，失焦自动保存" style="' + IS + 'width:130px;resize:vertical;">' +
                        escapeHtml(v) + '</textarea>';
                }

                return '<tr>' +
                    '<td style="font-weight:600;white-space:nowrap;text-align:center">' + escapeHtml(displayKe) + '</td>' +
                    '<td style="text-align:center">' + ovInp('display_count', keCount, 60) + '</td>' +
                    '<td style="text-align:center">' + ovInp('display_abnormal', g.abnormal, 60) + '</td>' +
                    '<td style="text-align:center">' + ovInp('display_rate', rate, 72, rateColor) + '</td>' +
                    '<td style="text-align:center">' + ovInp('display_target', targetStr, 72) + '</td>' +
                    '<td style="text-align:center"><button class="mes-detail-btn" data-room="' + escapeHtml(ke) + '" ' +
                    'style="padding:2px 10px;background:#1976d2;color:#fff;border:none;border-radius:3px;font-size:12px;cursor:pointer;font-weight:600">查看</button></td>' +
                    '</tr>';
            }

            // 构建筛选后的表格 tbody（含综合汇总行）
            function buildTableBody(filteredOrder) {
                var filtTotal = 0, filtAbnormal = 0;
                var rows = filteredOrder.map(function (ke) {
                    var g = groups[ke];
                    var keCount = Object.keys(g.banjianByPrefix).reduce(function (sum, p) {
                        return sum + (prefixTotals[p] || 0);
                    }, 0) || g.count;
                    // 综合试装单数只统计 1101/1021/1126
                    if (MES_TRIAL_SUM_ROOMS.indexOf(ke) !== -1) filtTotal += keCount;
                    filtAbnormal += g.abnormal;
                    return buildRowHtml(ke);
                }).join('');
                // 综合合格率 = (1 - 异常单数/试装单数) * 100%
                var filtRateNum = filtTotal > 0 ? (1 - filtAbnormal / filtTotal) * 100 : null;
                var filtRate = filtRateNum !== null ? filtRateNum.toFixed(2) + '%' : '-';
                var zAbnColor = filtAbnormal > 0 ? 'color:#e53935' : 'color:#43a047';
                var zRateColor = filtRateNum === null ? '' : (filtRateNum >= 90.00 ? 'color:#43a047;font-weight:600' : 'color:#e53935;font-weight:600');
                rows += '<tr style="font-weight:700;background:#f0f4ff">' +
                    '<td style="font-weight:700;white-space:nowrap;text-align:center">综合</td>' +
                    '<td style="text-align:center">' + filtTotal + '</td>' +
                    '<td style="text-align:center;' + zAbnColor + '">' + filtAbnormal + '</td>' +
                    '<td style="text-align:center;' + zRateColor + '">' + escapeHtml(filtRate) + '</td>' +
                    '<td style="text-align:center">90.00%</td>' +
                    '<td></td>' +
                    '</tr>';
                return rows;
            }

            // 筛选条件：课室下拉选项
            var keOptions = '<option value="all">全部课室</option>' +
                groupOrder.map(function (ke) {
                    return '<option value="' + escapeHtml(ke) + '">' + escapeHtml(MES_ROOM_MAP[ke] || ke) + '</option>';
                }).join('');

            var selStyle = 'padding:4px 10px;border:1px solid #c5cae9;border-radius:4px;font-size:13px;background:#fff;cursor:pointer';
            var inputStyle = 'padding:4px 8px;border:1px solid #c5cae9;border-radius:4px;font-size:13px;background:#fff';
            var filterBar =
                '<div style="display:flex;gap:20px;align-items:center;margin-bottom:14px;flex-wrap:wrap">' +
                '<label style="font-size:13px;font-weight:600;color:#37474f">课室：' +
                '<select id="mes-ke-filter" style="' + selStyle + ';margin-left:6px">' + keOptions + '</select></label>' +
                '<label style="font-size:13px;font-weight:600;color:#37474f">合格率：' +
                '<select id="mes-rate-filter" style="' + selStyle + ';margin-left:6px">' +
                '<option value="all">全部</option>' +
                '<option value="pass">达标（≥指标）</option>' +
                '<option value="fail">未达标（＜指标）</option>' +
                '</select></label>' +
                '<label style="font-size:13px;font-weight:600;color:#37474f">创建时间：' +
                '<input type="date" id="mes-start-date" style="' + inputStyle + ';margin-left:6px"> ~ ' +
                '<input type="date" id="mes-end-date" style="' + inputStyle + ';margin-left:4px"></label>' +
                '<button id="mes-query-btn" style="padding:4px 16px;background:#3f51b5;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">查询</button>' +
                '<button id="mes-export-btn" style="padding:4px 16px;background:#388e3c;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">导出Excel</button>' +
                '<button id="mes-all-rooms-btn" style="padding:4px 16px;background:#7b1fa2;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">所有课室明细</button>' +
                '</div>';

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">MES试组装</h2>' +
                '<div class="kpi-cards">' +
                '<div class="kpi-card"><div class="card-title">课室数量</div><div class="card-value">' + groupOrder.length + '</div><div class="card-sub">个课室</div></div>' +
                '<div class="kpi-card"><div class="card-title">试装总单数</div><div class="card-value">' + totalTrialCount + '</div><div class="card-sub">去重订单数</div></div>' +
                '<div class="kpi-card"><div class="card-title">异常总单数</div><div class="card-value" style="color:#e53935">' + totalAbnormal + '</div><div class="card-sub">条异常记录</div></div>' +
                '<div class="kpi-card"><div class="card-title">整体合格率</div><div class="card-value">' + overallRate + '</div><div class="card-sub">综合指标 90.00%</div></div>' +
                '</div>' +
                filterBar +
                '<div class="table-container" id="mes-table-wrap">' +
                '<table class="data-table quality-table"><thead>' + tableHeadHtml + '</thead>' +
                '<tbody id="mes-tbody">' + buildTableBody(groupOrder) + '</tbody></table></div>' +
                '</div>';

            // 筛选逻辑
            var currentFilteredOrder = groupOrder.slice();

            function applyMesFilter() {
                var keVal   = document.getElementById('mes-ke-filter').value;
                var rateVal = document.getElementById('mes-rate-filter').value;
                var filtered = groupOrder.filter(function (ke) {
                    if (keVal !== 'all' && ke !== keVal) return false;
                    if (rateVal !== 'all') {
                        var g = groups[ke];
                        var keCount = Object.keys(g.banjianByPrefix).reduce(function (sum, p) {
                            return sum + (prefixTotals[p] || 0);
                        }, 0) || g.count;
                        var rate = keCount > 0 ? (1 - g.abnormal / keCount) * 100 : 0;
                        var targetStr = MES_ZHIBIAO_MAP[ke];
                        var target = targetStr ? parseFloat(targetStr) : null;
                        if (target !== null) {
                            if (rateVal === 'pass' && rate < target) return false;
                            if (rateVal === 'fail' && rate >= target) return false;
                        }
                    }
                    return true;
                });
                currentFilteredOrder = filtered;
                document.getElementById('mes-tbody').innerHTML = buildTableBody(filtered);
            }

            function exportMesExcel() {
                var headers = ['课室', '试装单数', '异常单数', '合格率', '指标', '创建时间', '责任工序', '不良明细'];

                function getDisplayVal(ke, field, computed) {
                    var _ov = (mesTrialAssemblyState.startDate || mesTrialAssemblyState.endDate)
                        ? {} : (mesOverrideMap[ke] || {});
                    var ov = _ov;
                    return (ov[field] !== undefined && ov[field] !== null)
                        ? String(ov[field])
                        : String(computed !== null && computed !== undefined ? computed : '');
                }

                function esc(s) {
                    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                }

                var rowsHtml = currentFilteredOrder.map(function (ke) {
                    var g = groups[ke];
                    var displayKe = MES_ROOM_MAP[ke] || ke;
                    var keCount = Object.keys(g.banjianByPrefix).reduce(function (sum, p) {
                        return sum + (prefixTotals[p] || 0);
                    }, 0) || g.count;
                    // 合格率 = (1 - 异常单数/试装单数) * 100%
                    var rate = keCount > 0 ? ((1 - g.abnormal / keCount) * 100).toFixed(2) + '%' : '-';
                    var targetStr = MES_ZHIBIAO_MAP[ke] || '-';
                    var timeDisplay = g.latestTime ? g.latestTime.replace('T', ' ').substring(0, 19) : '-';
                    var computedGongxu = g.gongxu.map(function (v) { return MES_GONGXU_MAP[v] || v; }).join('\n') || '-';
                    var computedBuliang = g.buliang.join('\n') || '-';

                    var cells = [
                        displayKe,
                        getDisplayVal(ke, 'display_count', keCount),
                        getDisplayVal(ke, 'display_abnormal', g.abnormal),
                        getDisplayVal(ke, 'display_rate', rate),
                        getDisplayVal(ke, 'display_target', targetStr),
                        getDisplayVal(ke, 'display_time', timeDisplay),
                        getDisplayVal(ke, 'display_gongxu', computedGongxu),
                        getDisplayVal(ke, 'display_buliang', computedBuliang)
                    ];
                    return '<tr>' + cells.map(function (c) {
                        return '<td style="mso-number-format:\'\\@\';white-space:pre-wrap;vertical-align:top;">' + esc(c) + '</td>';
                    }).join('') + '</tr>';
                }).join('');

                // 综合汇总行（试装单数只统计 1101/1021/1126；异常单数统计全部课室）
                var filtTotal = currentFilteredOrder.reduce(function (s, ke) {
                    if (MES_TRIAL_SUM_ROOMS.indexOf(ke) === -1) return s;
                    var g = groups[ke];
                    var kc = Object.keys(g.banjianByPrefix).reduce(function (sum, p) { return sum + (prefixTotals[p] || 0); }, 0) || g.count;
                    return s + kc;
                }, 0);
                var filtAbnormal = currentFilteredOrder.reduce(function (s, ke) { return s + groups[ke].abnormal; }, 0);
                var filtRate = filtTotal > 0 ? ((1 - filtAbnormal / filtTotal) * 100).toFixed(2) + '%' : '-';
                rowsHtml += '<tr style="font-weight:bold;background:#e8eaf6;">' +
                    '<td>综合</td><td>' + filtTotal + '</td><td>' + filtAbnormal + '</td>' +
                    '<td>' + filtRate + '</td><td>90.00%</td><td>-</td><td>-</td><td>-</td></tr>';

                var thStyle = 'background:#3f51b5;color:#fff;font-weight:bold;text-align:center;padding:6px 8px;';
                var headHtml = '<tr>' + headers.map(function (h) {
                    return '<th style="' + thStyle + '">' + h + '</th>';
                }).join('') + '</tr>';

                var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
                    'xmlns:x="urn:schemas-microsoft-com:office:excel" ' +
                    'xmlns="http://www.w3.org/TR/REC-html40">' +
                    '<head><meta charset="utf-8">' +
                    '<style>td,th{border:1px solid #bbb;padding:4px 6px;font-size:12px;}</style>' +
                    '</head><body>' +
                    '<table border="1" cellspacing="0" cellpadding="4">' +
                    '<thead>' + headHtml + '</thead>' +
                    '<tbody>' + rowsHtml + '</tbody>' +
                    '</table></body></html>';

                var blob = new Blob(['﻿' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = 'MES试组装_' + yearMonth + '.xls';
                a.click();
                URL.revokeObjectURL(url);
            }

            document.getElementById('mes-ke-filter').addEventListener('change', applyMesFilter);
            document.getElementById('mes-rate-filter').addEventListener('change', applyMesFilter);

            document.getElementById('mes-start-date').value = mesTrialAssemblyState.startDate || '';
            document.getElementById('mes-end-date').value = mesTrialAssemblyState.endDate || '';
            document.getElementById('mes-export-btn').addEventListener('click', exportMesExcel);
            document.getElementById('mes-query-btn').addEventListener('click', function () {
                mesTrialAssemblyState.startDate = document.getElementById('mes-start-date').value;
                mesTrialAssemblyState.endDate = document.getElementById('mes-end-date').value;
                renderMesTrialAssemblyTab();
            });
            document.getElementById('mes-all-rooms-btn').addEventListener('click', function () {
                var sd = document.getElementById('mes-start-date').value;
                var ed = document.getElementById('mes-end-date').value;
                renderMesAllRoomsDetailPage(sd, ed);
            });
            document.getElementById('mes-table-wrap').addEventListener('click', function (e) {
                var btn = e.target.closest('.mes-detail-btn');
                if (!btn) return;
                var room = btn.getAttribute('data-room');
                var sd = document.getElementById('mes-start-date').value;
                var ed = document.getElementById('mes-end-date').value;

                // 进入明细页前预计算推送数据（与原推送逻辑完全一致）
                var hasDateFilter = !!(sd || ed);
                var today = new Date().toISOString().slice(0, 10);
                var dateRange = sd ? (ed ? sd + ' ~ ' + ed : sd) : today;
                var pushRows = groupOrder.map(function (ke) {
                    var g = groups[ke];
                    var displayKe = MES_ROOM_MAP[ke] || ke;
                    var keCount = g.count;
                    var rateNum = keCount > 0 ? (1 - g.abnormal / keCount) * 100 : null;
                    var rate = rateNum !== null ? rateNum.toFixed(2) + '%' : '-';
                    var targetStr = MES_ZHIBIAO_MAP[ke] || '-';
                    var ov = hasDateFilter ? {} : (mesOverrideMap[ke] || {});
                    var ovVal = function (field, computed) {
                        return (ov[field] !== undefined && ov[field] !== null)
                            ? String(ov[field])
                            : String(computed !== null && computed !== undefined ? computed : '');
                    };
                    return {
                        room:     displayKe,
                        count:    ovVal('display_count',    keCount),
                        abnormal: ovVal('display_abnormal', g.abnormal),
                        rate:     ovVal('display_rate',     rate),
                        target:   ovVal('display_target',   targetStr)
                    };
                });
                var pushTotal    = groupOrder.reduce(function (s, ke) {
                    return MES_TRIAL_SUM_ROOMS.indexOf(ke) !== -1 ? s + groups[ke].count : s;
                }, 0);
                var pushAbnormal = groupOrder.reduce(function (s, ke) { return s + groups[ke].abnormal; }, 0);
                var pushRateNum  = pushTotal > 0 ? (1 - pushAbnormal / pushTotal) * 100 : null;
                var pushRate     = pushRateNum !== null ? pushRateNum.toFixed(2) + '%' : '-';
                mesPushData = {
                    dateRange:     dateRange,
                    rows:          pushRows,
                    totalCount:    pushTotal,
                    totalAbnormal: pushAbnormal,
                    totalRate:     pushRate
                };

                renderMesRoomDetailPage(room, sd, ed);
            });

        } catch (err) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">MES试组装</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    async function renderMesRoomDetailPage(roomCode, startDate, endDate) {
        var displayKe = MES_ROOM_MAP[roomCode] || roomCode;
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">' + escapeHtml(displayKe) + ' - 试组装明细</h2>' +
            '<div class="loading">正在加载数据...</div></div>';
        try {
            var data = await api.fetchMesRoomDetail(roomCode, startDate, endDate);
            var inputStyle = 'padding:4px 8px;border:1px solid #c5cae9;border-radius:4px;font-size:13px;background:#fff';
            var filterBar =
                '<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap">' +
                '<button id="mes-detail-back-btn" style="padding:4px 14px;background:#607d8b;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">← 返回</button>' +
                '<label style="font-size:13px;font-weight:600;color:#37474f">创建时间：' +
                '<input type="date" id="mes-detail-start" style="' + inputStyle + ';margin-left:6px" value="' + escapeHtml(startDate || '') + '"> ~ ' +
                '<input type="date" id="mes-detail-end" style="' + inputStyle + ';margin-left:4px" value="' + escapeHtml(endDate || '') + '"></label>' +
                '<button id="mes-detail-query-btn" style="padding:4px 16px;background:#3f51b5;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">查询</button>' +
                '<button id="mes-detail-export-btn" style="padding:4px 16px;background:#388e3c;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">导出Excel</button>' +
                '<button id="mes-detail-push-btn" style="padding:4px 16px;background:#e65100;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">推送钉钉</button>' +
                '</div>';

            var headCols = ['课室', '板件条码', '工序', '异常原因', '创建时间'];
            var theadHtml =
                '<tr><th colspan="' + headCols.length + '" class="main-title">' + escapeHtml(displayKe) + ' 试组装明细</th></tr>' +
                '<tr>' + headCols.map(function (c) {
                    return '<th style="white-space:nowrap">' + escapeHtml(c) + '</th>';
                }).join('') + '</tr>';

            var MES_GONGXU_NAME_MAP = { '1': '开料', '2': '封边', '3': '排钻' };
            var tbodyHtml = data.map(function (row) {
                var roomName = MES_ROOM_MAP[String(row['课室'] || '')] || String(row['课室'] || '-');
                var crtdt = row['创建时间'] ? String(row['创建时间']).replace('T', ' ').substring(0, 19) : '-';
                var gongxuRaw = String(row['工序'] || '');
                var gongxuDisplay = MES_GONGXU_NAME_MAP[gongxuRaw] || (gongxuRaw || '-');
                return '<tr>' +
                    '<td style="white-space:nowrap;text-align:center">' + escapeHtml(roomName) + '</td>' +
                    '<td style="text-align:center">' + escapeHtml(String(row['板件条码'] || '-')) + '</td>' +
                    '<td style="text-align:center">' + escapeHtml(gongxuDisplay) + '</td>' +
                    '<td style="text-align:center">' + escapeHtml(String(row['异常原因'] || '-')) + '</td>' +
                    '<td style="white-space:nowrap;text-align:center">' + escapeHtml(crtdt) + '</td>' +
                    '</tr>';
            }).join('') || '<tr><td colspan="' + headCols.length + '" style="text-align:center;color:#999;padding:20px">暂无数据</td></tr>';

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">' + escapeHtml(displayKe) + ' - 试组装明细</h2>' +
                '<div class="kpi-cards">' +
                '<div class="kpi-card"><div class="card-title">记录总数</div><div class="card-value">' + data.length + '</div><div class="card-sub">条明细记录</div></div>' +
                '</div>' +
                filterBar +
                '<div class="table-container">' +
                '<table class="data-table quality-table"><thead>' + theadHtml + '</thead>' +
                '<tbody>' + tbodyHtml + '</tbody></table></div>' +
                '</div>';

            document.getElementById('mes-detail-back-btn').addEventListener('click', function () {
                renderMesTrialAssemblyTab();
            });
            document.getElementById('mes-detail-query-btn').addEventListener('click', function () {
                var sd = document.getElementById('mes-detail-start').value;
                var ed = document.getElementById('mes-detail-end').value;
                renderMesRoomDetailPage(roomCode, sd, ed);
            });
            document.getElementById('mes-detail-export-btn').addEventListener('click', function () {
                var headers = ['课室', '板件条码', '工序', '异常原因', '创建时间'];
                function esc(s) {
                    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                }
                var rowsHtml = data.map(function (row) {
                    var roomName = MES_ROOM_MAP[String(row['课室'] || '')] || String(row['课室'] || '-');
                    var crtdt = row['创建时间'] ? String(row['创建时间']).replace('T', ' ').substring(0, 19) : '-';
                    var gongxuRaw = String(row['工序'] || '');
                    var gongxuDisplay = MES_GONGXU_NAME_MAP[gongxuRaw] || (gongxuRaw || '-');
                    var cells = [roomName, String(row['板件条码'] || '-'), gongxuDisplay, String(row['异常原因'] || '-'), crtdt];
                    return '<tr>' + cells.map(function (c) {
                        return '<td style="mso-number-format:\'\\@\';white-space:pre-wrap;vertical-align:top;">' + esc(c) + '</td>';
                    }).join('') + '</tr>';
                }).join('');
                var thStyle = 'background:#3f51b5;color:#fff;font-weight:bold;text-align:center;padding:6px 8px;';
                var headHtml = '<tr>' + headers.map(function (h) { return '<th style="' + thStyle + '">' + h + '</th>'; }).join('') + '</tr>';
                var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
                    '<head><meta charset="utf-8"><style>td,th{border:1px solid #bbb;padding:4px 6px;font-size:12px;}</style></head><body>' +
                    '<table border="1" cellspacing="0" cellpadding="4"><thead>' + headHtml + '</thead><tbody>' + rowsHtml + '</tbody></table></body></html>';
                var dateStr = (startDate || '') + (endDate ? '_' + endDate : '');
                var blob = new Blob(['﻿' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = displayKe + '_试组装明细' + (dateStr ? '_' + dateStr : '') + '.xls';
                a.click();
                URL.revokeObjectURL(url);
            });
            document.getElementById('mes-detail-push-btn').addEventListener('click', async function () {
                var btn = this;
                btn.disabled = true;
                btn.textContent = '推送中...';
                try {
                    var sd = document.getElementById('mes-detail-start').value;
                    var ed = document.getElementById('mes-detail-end').value;
                    var today = new Date().toISOString().slice(0, 10);
                    var dateRange = sd ? (ed ? sd + ' ~ ' + ed : sd) : today;

                    var MES_GONGXU_NAME_MAP2 = { '1': '开料', '2': '封边', '3': '排钻' };
                    var abnormalCount = data.filter(function (r) {
                        return r['异常原因'] && String(r['异常原因']).trim() !== '';
                    }).length;

                    var records = data.map(function (row) {
                        var gongxuRaw = String(row['工序'] || '');
                        return {
                            barcode: String(row['板件条码'] || '-'),
                            gongxu:  MES_GONGXU_NAME_MAP2[gongxuRaw] || (gongxuRaw || '-'),
                            reason:  String(row['异常原因'] || '-'),
                            time:    row['创建时间']
                                ? String(row['创建时间']).replace('T', ' ').substring(0, 19)
                                : '-'
                        };
                    });

                    var payload = {
                        roomName:      displayKe,
                        dateRange:     dateRange,
                        totalCount:    data.length,
                        abnormalCount: abnormalCount,
                        records:       records
                    };
                    var result = await api.pushMesRoomDetail(payload);
                    btn.textContent = '推送成功';
                    btn.style.background = '#388e3c';
                    alert(result.message || displayKe + ' 明细已推送');
                } catch (e) {
                    btn.textContent = '推送失败';
                    btn.style.background = '#c62828';
                    showError('推送失败: ' + e.message);
                } finally {
                    setTimeout(function () {
                        btn.disabled = false;
                        btn.textContent = '推送钉钉';
                        btn.style.background = '#e65100';
                    }, 3000);
                }
            });
        } catch (e) {
            var displayKeFallback = MES_ROOM_MAP[roomCode] || roomCode;
            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">' + escapeHtml(displayKeFallback) + ' - 试组装明细</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(e.message) + '</div>' +
                '<button id="mes-detail-back-err" style="margin:12px 0;padding:4px 14px;background:#607d8b;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer">← 返回</button>' +
                '</div>';
            document.getElementById('mes-detail-back-err').addEventListener('click', function () {
                renderMesTrialAssemblyTab();
            });
        }
    }

    async function renderMesAllRoomsDetailPage(startDate, endDate) {
        // 默认查询前一天
        if (!startDate && !endDate) {
            var yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            var yy = yesterday.toISOString().slice(0, 10);
            startDate = yy;
            endDate = yy;
        }

        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">所有课室明细</h2>' +
            '<div class="loading">正在加载数据...</div></div>';

        try {
            var data = await api.fetchMesAllRoomsDetail(null, startDate, endDate);
            var inputStyle = 'padding:4px 8px;border:1px solid #c5cae9;border-radius:4px;font-size:13px;background:#fff';
            var selStyle = 'padding:4px 10px;border:1px solid #c5cae9;border-radius:4px;font-size:13px;background:#fff;cursor:pointer';

            var MES_ALL_FIXED = ['1101', '1021', '1112', '1126', '1088', 'YC017', 'YC008', '物流课'];
            var roomOptions = '<option value="all">全部课室</option>' +
                MES_ALL_FIXED.map(function (ke) {
                    return '<option value="' + escapeHtml(ke) + '">' + escapeHtml(MES_ROOM_MAP[ke] || ke) + '</option>';
                }).join('');

            var filterBar =
                '<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px;flex-wrap:wrap">' +
                '<button id="mes-all-back-btn" style="padding:4px 14px;background:#607d8b;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">← 返回</button>' +
                '<label style="font-size:13px;font-weight:600;color:#37474f">课室：' +
                '<select id="mes-all-ke-filter" style="' + selStyle + ';margin-left:6px">' + roomOptions + '</select></label>' +
                '<label style="font-size:13px;font-weight:600;color:#37474f">创建时间：' +
                '<input type="date" id="mes-all-start" style="' + inputStyle + ';margin-left:6px" value="' + escapeHtml(startDate || '') + '"> ~ ' +
                '<input type="date" id="mes-all-end" style="' + inputStyle + ';margin-left:4px" value="' + escapeHtml(endDate || '') + '"></label>' +
                '<button id="mes-all-query-btn" style="padding:4px 16px;background:#3f51b5;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">查询</button>' +
                '<button id="mes-all-export-btn" style="padding:4px 16px;background:#388e3c;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">导出Excel</button>' +
                '<button id="mes-all-push-btn" style="padding:4px 16px;background:#e65100;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer;font-weight:600">推送钉钉</button>' +
                '</div>';

            var headCols = ['课室', '板件条码', '工序', '异常原因', '创建时间'];
            var theadHtml =
                '<tr><th colspan="' + headCols.length + '" class="main-title">所有课室 试组装明细</th></tr>' +
                '<tr>' + headCols.map(function (c) {
                    return '<th style="white-space:nowrap">' + escapeHtml(c) + '</th>';
                }).join('') + '</tr>';

            var headCols = ['课室', '板件条码', '有无异常', '工序', '异常原因', '创建时间'];
            var MES_GONGXU_NAME_MAP = { '1': '开料', '2': '封边', '3': '排钻' };
            var currentData = data.slice();

            function buildAllTbodyHtml(rows) {
                return rows.map(function (row) {
                    var roomName = MES_ROOM_MAP[String(row['课室'] || '')] || String(row['课室'] || '-');
                    var crtdt = row['创建时间'] ? String(row['创建时间']).replace('T', ' ').substring(0, 19) : '-';
                    var gongxuRaw = String(row['工序'] || '');
                    var gongxuDisplay = MES_GONGXU_NAME_MAP[gongxuRaw] || (gongxuRaw || '-');
                    var youWuYichang = String(row['有无异常'] || '-');
                    var yichangColor = youWuYichang === '有异常' ? 'color:#e53935;font-weight:600' : (youWuYichang === '无异常' ? 'color:#43a047' : '');
                    return '<tr>' +
                        '<td style="white-space:nowrap;text-align:center">' + escapeHtml(roomName) + '</td>' +
                        '<td style="text-align:center">' + escapeHtml(String(row['板件条码'] || '-')) + '</td>' +
                        '<td style="text-align:center;' + yichangColor + '">' + escapeHtml(youWuYichang) + '</td>' +
                        '<td style="text-align:center">' + escapeHtml(gongxuDisplay) + '</td>' +
                        '<td style="text-align:center">' + escapeHtml(String(row['异常原因'] || '-')) + '</td>' +
                        '<td style="white-space:nowrap;text-align:center">' + escapeHtml(crtdt) + '</td>' +
                        '</tr>';
                }).join('') || '<tr><td colspan="' + headCols.length + '" style="text-align:center;color:#999;padding:20px">暂无数据</td></tr>';
            }

            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">所有课室明细</h2>' +
                '<div class="kpi-cards">' +
                '<div class="kpi-card"><div class="card-title">记录总数</div><div class="card-value" id="mes-all-count">' + data.length + '</div><div class="card-sub">条明细记录</div></div>' +
                '</div>' +
                filterBar +
                '<div class="table-container">' +
                '<table class="data-table quality-table"><thead>' + theadHtml + '</thead>' +
                '<tbody id="mes-all-tbody">' + buildAllTbodyHtml(data) + '</tbody></table></div>' +
                '</div>';

            document.getElementById('mes-all-back-btn').addEventListener('click', function () {
                renderMesTrialAssemblyTab();
            });

            document.getElementById('mes-all-ke-filter').addEventListener('change', function () {
                var keVal = this.value;
                currentData = keVal === 'all' ? data.slice() : data.filter(function (row) {
                    var rc = String(row['课室'] || '');
                    if (keVal === '物流课') return rc === '物流课' || ['YC007', 'YC028', 'YC101'].indexOf(rc) !== -1;
                    return rc === keVal;
                });
                document.getElementById('mes-all-tbody').innerHTML = buildAllTbodyHtml(currentData);
                document.getElementById('mes-all-count').textContent = currentData.length;
            });

            document.getElementById('mes-all-query-btn').addEventListener('click', function () {
                var sd = document.getElementById('mes-all-start').value;
                var ed = document.getElementById('mes-all-end').value;
                renderMesAllRoomsDetailPage(sd, ed);
            });

            document.getElementById('mes-all-export-btn').addEventListener('click', function () {
                var headers = ['课室', '板件条码', '有无异常', '工序', '异常原因', '创建时间'];
                function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
                var rowsHtml = currentData.map(function (row) {
                    var roomName = MES_ROOM_MAP[String(row['课室'] || '')] || String(row['课室'] || '-');
                    var crtdt = row['创建时间'] ? String(row['创建时间']).replace('T', ' ').substring(0, 19) : '-';
                    var gongxuRaw = String(row['工序'] || '');
                    var gongxuDisplay = MES_GONGXU_NAME_MAP[gongxuRaw] || (gongxuRaw || '-');
                    var cells = [roomName, String(row['板件条码'] || '-'), String(row['有无异常'] || '-'), gongxuDisplay, String(row['异常原因'] || '-'), crtdt];
                    return '<tr>' + cells.map(function (c) {
                        return '<td style="mso-number-format:\'\\@\';white-space:pre-wrap;vertical-align:top;">' + esc(c) + '</td>';
                    }).join('') + '</tr>';
                }).join('');
                var thStyle = 'background:#3f51b5;color:#fff;font-weight:bold;text-align:center;padding:6px 8px;';
                var headHtml = '<tr>' + headers.map(function (h) { return '<th style="' + thStyle + '">' + h + '</th>'; }).join('') + '</tr>';
                var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
                    '<head><meta charset="utf-8"><style>td,th{border:1px solid #bbb;padding:4px 6px;font-size:12px;}</style></head><body>' +
                    '<table border="1" cellspacing="0" cellpadding="4"><thead>' + headHtml + '</thead><tbody>' + rowsHtml + '</tbody></table></body></html>';
                var sd = document.getElementById('mes-all-start').value;
                var ed = document.getElementById('mes-all-end').value;
                var dateStr = (sd || '') + (ed && ed !== sd ? '_' + ed : '');
                var blob = new Blob(['﻿' + html], { type: 'application/vnd.ms-excel;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = '所有课室_试组装明细' + (dateStr ? '_' + dateStr : '') + '.xls';
                a.click();
                URL.revokeObjectURL(url);
            });

            document.getElementById('mes-all-push-btn').addEventListener('click', async function () {
                var btn = this;
                btn.disabled = true;
                btn.textContent = '推送中...';
                try {
                    var sd = document.getElementById('mes-all-start').value;
                    var ed = document.getElementById('mes-all-end').value;
                    var today = new Date().toISOString().slice(0, 10);
                    var dateRange = sd ? (ed ? sd + ' ~ ' + ed : sd) : today;

                    var MES_GONGXU_NAME_MAP2 = { '1': '开料', '2': '封边', '3': '排钻' };
                    var abnormalCount = currentData.filter(function (r) {
                        return r['异常原因'] && String(r['异常原因']).trim() !== '';
                    }).length;

                    var records = currentData.map(function (row) {
                        var gongxuRaw = String(row['工序'] || '');
                        var roomName = MES_ROOM_MAP[String(row['课室'] || '')] || String(row['课室'] || '-');
                        return {
                            room:    roomName,
                            barcode: String(row['板件条码'] || '-'),
                            gongxu:  MES_GONGXU_NAME_MAP2[gongxuRaw] || (gongxuRaw || '-'),
                            reason:  String(row['异常原因'] || '-'),
                            time:    row['创建时间'] ? String(row['创建时间']).replace('T', ' ').substring(0, 19) : '-'
                        };
                    });

                    var payload = {
                        roomName:      '所有课室',
                        dateRange:     dateRange,
                        totalCount:    currentData.length,
                        abnormalCount: abnormalCount,
                        records:       records
                    };
                    var result = await api.pushMesAllRoomsDetail(payload);
                    btn.textContent = '推送成功';
                    btn.style.background = '#388e3c';
                    alert(result.message || '所有课室明细已推送');
                } catch (e) {
                    btn.textContent = '推送失败';
                    btn.style.background = '#c62828';
                    showError('推送失败: ' + e.message);
                } finally {
                    setTimeout(function () {
                        btn.disabled = false;
                        btn.textContent = '推送钉钉';
                        btn.style.background = '#e65100';
                    }, 3000);
                }
            });
        } catch (e) {
            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">所有课室明细</h2>' +
                '<div class="empty">加载失败: ' + escapeHtml(e.message) + '</div>' +
                '<button id="mes-all-back-err" style="margin:12px 0;padding:4px 14px;background:#607d8b;color:#fff;border:none;border-radius:4px;font-size:13px;cursor:pointer">← 返回</button>' +
                '</div>';
            document.getElementById('mes-all-back-err').addEventListener('click', function () {
                renderMesTrialAssemblyTab();
            });
        }
    }

    // ===== 15 26年月薪资核算 =====

    var salaryAuthed = false;
    var SALARY_ACCOUNTS = { '20230717031': 'admin123', '202603020026': 'admin123' };

    function renderSalaryLogin() {
        mainContent.innerHTML =
            '<div style="display:flex;align-items:center;justify-content:center;min-height:400px;">' +
            '<div style="background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);padding:40px 48px;width:360px;">' +
            '<h2 style="margin:0 0 8px;font-size:20px;color:#1a1a2e;">月薪资核算</h2>' +
            '<p style="margin:0 0 28px;font-size:13px;color:#999;">请输入账号和密码访问</p>' +
            '<div style="margin-bottom:16px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">账号</label>' +
            '<input id="salaryLoginUser" type="text" placeholder="请输入账号" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<div style="margin-bottom:24px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">密码</label>' +
            '<input id="salaryLoginPwd" type="password" placeholder="请输入密码" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<button id="salaryLoginBtn" style="width:100%;background:#3f51b5;color:#fff;border:none;border-radius:8px;padding:12px;font-size:15px;font-weight:600;cursor:pointer;">登录</button>' +
            '<div id="salaryLoginErr" style="margin-top:12px;color:#f5222d;font-size:13px;text-align:center;display:none;">账号或密码错误</div>' +
            '</div></div>';

        function doLogin() {
            var u = document.getElementById('salaryLoginUser').value.trim();
            var p = document.getElementById('salaryLoginPwd').value.trim();
            if (SALARY_ACCOUNTS[u] && SALARY_ACCOUNTS[u] === p) {
                salaryAuthed = true;
                renderSalaryTab();
            } else {
                document.getElementById('salaryLoginErr').style.display = 'block';
            }
        }
        document.getElementById('salaryLoginBtn').addEventListener('click', doLogin);
        document.getElementById('salaryLoginPwd').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') doLogin();
        });
        setTimeout(function () { document.getElementById('salaryLoginUser').focus(); }, 50);
    }

    // 列组定义：null label = 各列 rowspan=2；有 label = colspan=N 后跟子列
    var SALARY_GROUPS = [
        { label: null, bg: '#e8eaf6', cols: [
            { f: 'seq_no',          l: '序号' },
            { f: 'year_month',      l: '年月' },
            { f: 'entry_date',      l: '入职时间' },
            { f: 'dept',            l: '部门' },
            { f: 'section_name',    l: '课室' },
            { f: 'position_name',   l: '岗位' },
            { f: 'employee_no',     l: '工号' },
            { f: 'employee_name',   l: '姓名' },
            { f: 'base_salary',     l: '基本工资' },
            { f: 'standard_salary', l: '标准工资' },
            { f: 'monthly_duty',    l: '本月职务' },
            { f: 'attendance_days', l: '出勤天数' },
            { f: 'seniority_coeff', l: '工龄系数' },
            { f: 'seniority_pay',   l: '工龄' },
            { f: 'piecework_pay',   l: '计件工资' }
        ]},
        { label: '绩效', bg: '#e3f2fd', cols: [
            { f: 'perf_ratio',  l: '绩效占比' },
            { f: 'actual_perf', l: '实际绩效' }
        ]},
        { label: '加班', bg: '#fff8e1', cols: [
            { f: 'overtime_hours', l: '加班时间' },
            { f: 'hourly_wage',    l: '时工资' },
            { f: 'overtime_pay',   l: '加班费' }
        ]},
        { label: '增加项', bg: '#e8f5e9', cols: [
            { f: 'full_attendance',    l: '满勤' },
            { f: 'meal_allowance',     l: '餐贴' },
            { f: 'night_allowance',    l: '夜班补贴' },
            { f: 'phone_allowance',    l: '话费补贴' },
            { f: 'travel_allowance',   l: '出差' },
            { f: 'special_allowance',  l: '特殊补贴' },
            { f: 'training_allowance', l: '培训补贴' },
            { f: 'reward',             l: '奖励' },
            { f: 'other_addition',     l: '其他项' },
            { f: 'opening_bonus',      l: '开门红包' },
            { f: 'holiday_fee',        l: '过节费' },
            { f: 'overtime_allowance', l: '加班津贴' },
            { f: 'fixed_allowance',    l: '固定补贴' }
        ]},
        { label: '扣减项', bg: '#fce4ec', cols: [
            { f: 'late_deduct',            l: '迟到漏打卡' },
            { f: 'leave_days',             l: '请假天数' },
            { f: 'daily_wage',             l: '日工资' },
            { f: 'holiday_deduct',         l: '假期' },
            { f: 'responsibility_deduct',  l: '责任' },
            { f: 'penalty_deduct',         l: '判责扣款' },
            { f: 'utility_fee',            l: '水电费' },
            { f: 'uniform_deduct',         l: '工作服扣款' },
            { f: 'pre_fund',               l: '应付前公积金1' }
        ]},
        { label: null, bg: '#f3e5f5', cols: [
            { f: 'payable_salary',  l: '应付工资' }
        ]},
        { label: '代扣款项', bg: '#fff3e0', cols: [
            { f: 'social_insurance',  l: '社医保' },
            { f: 'provident_fund',    l: '应付后公积金2' },
            { f: 'payable_fund3',     l: '应付后公积金3' },
            { f: 'income_tax',        l: '个税' },
            { f: 'charity_deduct',    l: '爱心捐赠' },
            { f: 'red_packet_deduct', l: '开门红包' },
            { f: 'other_deduct',      l: '其他' }
        ]},
        { label: null, bg: '#e0f7fa', cols: [
            { f: 'actual_salary', l: '实发工资' }
        ]},
        { label: '当月绩效', bg: '#e3f2fd', cols: [
            { f: 'perf_score',   l: '绩效得分' },
            { f: 'monthly_perf', l: '当月绩效' }
        ]},
        { label: null, bg: '#f5f5f5', cols: [
            { f: 'last_month_receivable', l: '上月应收' },
            { f: 'already_deducted',      l: '已扣' },
            { f: 'employment_status',     l: '在离职' },
            { f: 'social_insurance2',              l: '社保2' },
            { f: 'social_insurance_supplement',   l: '社保补缴' },
            { f: 'provident_fund2',               l: '公积金2' },
            { f: 'required_attendance',   l: '应出勤天数' },
            { f: 'standard_salary_bh',    l: '标准工资' },
            { f: 'perf_salary',           l: '绩效工资',          computed: true },
            { f: 'theoretical_salary',    l: '理论工资',          computed: true },
            { f: 'total_allowance',       l: '补贴',              computed: true },
            { f: 'reward_cost',           l: '奖励补贴',          computed: true },
            { f: 'overtime_cost',         l: '加班费（制造）',    computed: true },
            { f: 'total_deduct_cost',     l: '扣罚',              computed: true },
            { f: 'payable_cost',          l: '应付工资',          computed: true },
            { f: 'total_cost',            l: '总成本',            computed: true },
            { f: 'emp_insurance',         l: '公司承担医社保',    computed: true },
            { f: 'comp_insurance',        l: '公司承担公积金',    computed: true }
        ]}
    ];

    async function renderSalaryTab() {
        if (!salaryAuthed) { renderSalaryLogin(); return; }
        mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">月薪资核算</h2><div class="loading">加载中...</div></div>';
        try {
            var records = await api.fetchSalaryRecords();
            // 计算下一个序号
            var nextSeq = records.reduce(function (mx, r) {
                return Math.max(mx, r.seq_no != null ? parseInt(r.seq_no) || 0 : 0);
            }, 0) + 1;

            // ── 公式计算（客户端，与 Excel 公式一致）──
            function n(v) { return parseFloat(v) || 0; }
            records.forEach(function (rec) {
                var stdSal = n(rec.standard_salary_bh);
                var otAll  = n(rec.overtime_allowance);
                var fixAll = n(rec.fixed_allowance);
                var perfSc = n(rec.perf_score);
                // 绩效工资 = (标准工资+加班津贴+固定补贴)*50%*(绩效得分)/100
                var perfSal = (stdSal + otAll + fixAll) * 0.5 * perfSc / 100;
                rec._calc_perf_salary = perfSal;
                // 理论工资 = (标准工资+加班津贴+固定补贴)*0.5 + 绩效工资
                rec._calc_theoretical_salary = (stdSal + otAll + fixAll) * 0.5 + perfSal;
                // 补贴 = 工龄+满勤+话费补贴+餐贴+夜班补贴+出差+特殊补贴+培训补贴+其他项+开门红包+过节费
                rec._calc_total_allowance = n(rec.seniority_pay) + n(rec.full_attendance) +
                    n(rec.phone_allowance) + n(rec.meal_allowance) + n(rec.night_allowance) +
                    n(rec.travel_allowance) + n(rec.special_allowance) + n(rec.training_allowance) +
                    n(rec.other_addition) + n(rec.opening_bonus) + n(rec.holiday_fee);
                // 奖励补贴 = 奖励
                rec._calc_reward_cost = n(rec.reward);
                // 加班费（制造）= 加班费
                rec._calc_overtime_cost = n(rec.overtime_pay);
                // 公司承担医社保 = 社保2+社保补缴
                rec._calc_emp_insurance = n(rec.social_insurance2) + n(rec.social_insurance_supplement);
                // 公司承担公积金 = 公积金2
                rec._calc_comp_insurance = n(rec.provident_fund2);
                // 扣罚 = 迟到漏打卡+应付前公积金+假期+责任+判责扣款+水电费+工作服扣款
                rec._calc_total_deduct_cost = n(rec.late_deduct) + n(rec.pre_fund) +
                    n(rec.holiday_deduct) + n(rec.responsibility_deduct) +
                    n(rec.penalty_deduct) + n(rec.utility_fee) + n(rec.uniform_deduct);
                // 应付工资 = 理论工资+补贴+奖励补贴+加班费（制造）-扣罚
                rec._calc_payable_cost = rec._calc_theoretical_salary + rec._calc_total_allowance +
                    rec._calc_reward_cost + rec._calc_overtime_cost - rec._calc_total_deduct_cost;
                // 总成本 = 应付工资-公司承担医社保+公司承担公积金
                rec._calc_total_cost = rec._calc_payable_cost - rec._calc_emp_insurance + rec._calc_comp_insurance;
            });

            // 构建双行表头
            var thRow1 = '', thRow2 = '';
            var TH_BASE = 'style="background:{bg};font-weight:700;text-align:center;white-space:nowrap;padding:6px 8px;border:1px solid #c5cae9;"';
            SALARY_GROUPS.forEach(function (grp) {
                if (grp.label !== null) {
                    thRow1 += '<th colspan="' + grp.cols.length + '" ' + TH_BASE.replace('{bg}', grp.bg) + '>' + grp.label + '</th>';
                    grp.cols.forEach(function (col) {
                        thRow2 += '<th ' + TH_BASE.replace('{bg}', grp.bg) + '>' + escapeHtml(col.l) + '</th>';
                    });
                } else {
                    grp.cols.forEach(function (col) {
                        thRow1 += '<th rowspan="2" ' + TH_BASE.replace('{bg}', grp.bg) + '>' + escapeHtml(col.l) + '</th>';
                    });
                }
            });

            // 平铺所有字段顺序（用于数据行），保留 computed 标记
            var allFields = [];
            SALARY_GROUPS.forEach(function (grp) {
                grp.cols.forEach(function (col) {
                    allFields.push({ f: col.f, bg: grp.bg, computed: !!col.computed });
                });
            });

            var TD_FIXED  = 'style="text-align:center;padding:7px 8px;border:1px solid #e8eaf6;white-space:nowrap;"';
            var TD_EDIT   = 'style="text-align:center;padding:4px 6px;border:1px solid #e8eaf6;white-space:nowrap;cursor:pointer;" class="salary-cell-editable"';
            var TD_CALC   = 'style="text-align:center;padding:7px 8px;border:1px solid #e8eaf6;white-space:nowrap;background:#f1f8e9;color:#2e7d32;font-weight:600;"';

            var dataRows = records.length === 0
                ? '<tr><td colspan="' + allFields.length + '" style="text-align:center;color:#999;padding:30px;">暂无数据</td></tr>'
                : records.map(function (rec) {
                    var rowId = rec.id;
                    return '<tr data-id="' + rowId + '">' + allFields.map(function (fc) {
                        if (fc.f === 'seq_no') {
                            var v = rec[fc.f];
                            return '<td ' + TD_FIXED + '>' + escapeHtml(v != null ? String(v) : '') + '</td>';
                        }
                        if (fc.computed) {
                            var calcVal = rec['_calc_' + fc.f];
                            var display = (calcVal !== undefined && calcVal !== null)
                                ? (Number.isInteger(calcVal) ? String(calcVal) : calcVal.toFixed(4).replace(/\.?0+$/, ''))
                                : '';
                            return '<td ' + TD_CALC + '>' + escapeHtml(display) + '</td>';
                        }
                        var v = rec[fc.f];
                        var display = (v !== null && v !== undefined) ? String(v) : '';
                        return '<td ' + TD_EDIT + ' data-field="' + fc.f + '" data-val="' + escapeHtml(display) + '">' +
                            escapeHtml(display) + '</td>';
                    }).join('') + '</tr>';
                }).join('');

            var btnStyle = 'padding:5px 14px;border:none;border-radius:4px;font-size:13px;font-weight:600;cursor:pointer;';
            mainContent.innerHTML =
                '<div class="promo-tab">' +
                '<h2 class="page-title">月薪资核算</h2>' +
                '<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px;flex-wrap:wrap;">' +
                '<button id="salaryAddRowBtn" style="' + btnStyle + 'background:#3f51b5;color:#fff;">+ 新增行</button>' +
                '<button id="salaryImportBtn" style="' + btnStyle + 'background:#388e3c;color:#fff;">⬆ 导入Excel</button>' +
                '<button id="salaryTplBtn" style="' + btnStyle + 'background:#f57c00;color:#fff;">⬇ 下载模版</button>' +
                '<input type="file" id="salaryFileInput" accept=".xlsx,.xls" style="display:none">' +
                '<span id="salaryImportMsg" style="font-size:12px;color:#43a047;"></span>' +
                '</div>' +
                '<div style="margin-bottom:8px;font-size:12px;color:#888;">点击单元格可编辑，回车或失焦自动保存，Esc 取消</div>' +
                '<div class="table-container" style="overflow-x:auto;max-width:100%;">' +
                '<table id="salaryTable" style="border-collapse:collapse;font-size:12px;min-width:max-content;">' +
                '<thead><tr>' + thRow1 + '</tr><tr>' + thRow2 + '</tr></thead>' +
                '<tbody id="salaryTbody">' + dataRows + '</tbody>' +
                '</table></div></div>';

            // 行内编辑：事件委托到 tbody
            var tbody = document.getElementById('salaryTbody');
            tbody.addEventListener('click', function (e) {
                var td = e.target.closest('td.salary-cell-editable');
                if (!td || td.querySelector('input')) return;

                var tr    = td.closest('tr');
                var recId = parseInt(tr.dataset.id);
                var field = td.dataset.field;
                var oldVal = td.dataset.val;

                // 替换单元格内容为 input
                var INP_STYLE = 'style="width:90px;min-width:60px;border:1.5px solid #1677ff;border-radius:3px;' +
                    'padding:2px 5px;font-size:12px;outline:none;background:#fff;text-align:center;"';
                td.innerHTML = '<input type="text" ' + INP_STYLE + ' value="' + escapeHtml(oldVal) + '">';
                var inp = td.querySelector('input');
                inp.focus();
                inp.select();

                var saved = false;
                function saveCell() {
                    if (saved) return;
                    saved = true;
                    var newVal = inp.value.trim();
                    td.textContent = newVal;
                    td.dataset.val = newVal;
                    if (newVal === oldVal) return; // 未变化不请求
                    api.updateSalaryField(recId, field, newVal).then(function () {
                        td.style.background = '#f0f8e8';
                        setTimeout(function () { td.style.background = ''; }, 1500);
                    }).catch(function (err) {
                        td.textContent = oldVal;
                        td.dataset.val = oldVal;
                        td.style.background = '#fff3f3';
                        setTimeout(function () { td.style.background = ''; }, 2000);
                        showError('保存失败: ' + err.message);
                    });
                }

                inp.addEventListener('blur', saveCell);
                inp.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter') { inp.blur(); }
                    if (e.key === 'Escape') {
                        saved = true;
                        td.textContent = oldVal;
                        td.dataset.val = oldVal;
                    }
                });
            });

            // ── 新增行 ──
            document.getElementById('salaryAddRowBtn').addEventListener('click', async function () {
                this.disabled = true;
                this.textContent = '新增中...';
                try {
                    await api.addSalaryRecord({ seq_no: nextSeq });
                    renderSalaryTab();
                } catch (e) {
                    showError('新增失败: ' + e.message);
                    this.disabled = false;
                    this.textContent = '+ 新增行';
                }
            });

            // ── 下载模版 ──
            document.getElementById('salaryTplBtn').addEventListener('click', function () {
                api.downloadSalaryTemplate();
            });

            // ── 导入 Excel ──
            document.getElementById('salaryImportBtn').addEventListener('click', function () {
                document.getElementById('salaryFileInput').click();
            });
            document.getElementById('salaryFileInput').addEventListener('change', async function () {
                var file = this.files[0];
                if (!file) return;
                var msg = document.getElementById('salaryImportMsg');
                msg.style.color = '#888';
                msg.textContent = '导入中，请稍候...';
                try {
                    var result = await api.importSalaryExcel(file);
                    msg.style.color = '#43a047';
                    msg.textContent = result.message || '导入成功';
                    setTimeout(function () { renderSalaryTab(); }, 800);
                } catch (e) {
                    msg.style.color = '#e53935';
                    msg.textContent = '导入失败: ' + e.message;
                }
                this.value = ''; // 清空文件选择，允许再次导入同名文件
            });

        } catch (err) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">月薪资核算</h2><div class="empty">加载失败: ' + escapeHtml(err.message) + '</div></div>';
        }
    }

    // ===== 员工基本资料模块 =====

    var empBasicState = {
        authed: false,
        page: 1,
        pageSize: 50,
        keyword: '',
        total: 0,
        rows: []
    };

    function renderEmpBasicInfoTab() {
        if (!empBasicState.authed) {
            renderEmpBasicLogin();
        } else {
            renderEmpBasicTable();
        }
    }

    function renderEmpBasicLogin() {
        mainContent.innerHTML =
            '<div style="display:flex;align-items:center;justify-content:center;min-height:400px;">' +
            '<div style="background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);padding:40px 48px;width:360px;">' +
            '<h2 style="margin:0 0 8px;font-size:20px;color:#1a1a2e;">员工基本资料</h2>' +
            '<p style="margin:0 0 28px;font-size:13px;color:#999;">请输入账号和密码访问</p>' +
            '<div style="margin-bottom:16px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">账号</label>' +
            '<input id="empLoginUser" type="text" placeholder="请输入账号" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<div style="margin-bottom:24px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">密码</label>' +
            '<input id="empLoginPwd" type="password" placeholder="请输入密码" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<button id="empLoginBtn" style="width:100%;background:#1677ff;color:#fff;border:none;border-radius:8px;padding:12px;font-size:15px;font-weight:600;cursor:pointer;">登录</button>' +
            '<div id="empLoginErr" style="margin-top:12px;color:#f5222d;font-size:13px;text-align:center;display:none;">账号或密码错误</div>' +
            '</div></div>';

        document.getElementById('empLoginBtn').addEventListener('click', handleEmpLogin);
        document.getElementById('empLoginPwd').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') handleEmpLogin();
        });
    }

    function handleEmpLogin() {
        var user = document.getElementById('empLoginUser').value.trim();
        var pwd = document.getElementById('empLoginPwd').value.trim();
        if (user === 'admin' && pwd === 'admin123') {
            empBasicState.authed = true;
            loadEmpBasicData();
        } else {
            document.getElementById('empLoginErr').style.display = 'block';
        }
    }

    async function loadEmpBasicData() {
        mainContent.innerHTML = '<div class="loading">加载中...</div>';
        try {
            var url = '/api/emp-basic/list?page=' + empBasicState.page +
                '&pageSize=' + empBasicState.pageSize +
                '&keyword=' + encodeURIComponent(empBasicState.keyword);
            var res = await fetch(url);
            var json = await res.json();
            if (!json.success) throw new Error(json.message);
            empBasicState.rows = json.data.rows;
            empBasicState.total = json.data.meta.total;
            renderEmpBasicTable();
        } catch (err) {
            showError('员工数据加载失败: ' + err.message);
        }
    }

    function renderEmpBasicTable() {
        var totalPages = Math.ceil(empBasicState.total / empBasicState.pageSize) || 1;
        var rows = empBasicState.rows;

        var colHeaders = ['员工编号', '姓名', '部门代码', '状态', '站点', '企业号', '创建人', '创建部门', '创建时间', '负责人', '负责部门', '最后修改人', '最后修改时间'];
        var colKeys   = ['YZAD001', 'YZAD003', 'YZAD009', 'YZADSTUS', 'YZADSITE', 'YZADENT', 'YZADCRTID', 'YZADCRTDP', 'YZADCRTDT', 'YZADOWNID', 'YZADOWNDP', 'YZADMODID', 'YZADMODDT'];

        function fmtVal(v) {
            if (v === null || v === undefined) return '-';
            var s = String(v);
            if (s.includes('T') && s.includes('+')) {
                try { return new Date(s).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }).replace(/\//g, '-'); } catch (e) {}
            }
            return s;
        }

        var tableRows = rows.map(function (r) {
            return '<tr>' + colKeys.map(function (k) {
                var val = fmtVal(r[k]);
                var style = k === 'YZADSTUS' ? (val === 'Y' ? 'color:#52c41a;font-weight:600' : 'color:#ff4d4f;font-weight:600') : '';
                var display = k === 'YZADSTUS' ? (val === 'Y' ? '在职' : (val === 'N' ? '离职' : val)) : val;
                return '<td style="' + style + '">' + escapeHtml(display) + '</td>';
            }).join('') + '</tr>';
        }).join('');

        mainContent.innerHTML =
            '<div style="padding:16px 0;">' +
            '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;flex-wrap:wrap;">' +
            '<h2 style="margin:0;font-size:18px;color:#1a1a2e;">员工基本资料</h2>' +
            '<span style="font-size:13px;color:#888;">共 ' + empBasicState.total + ' 条记录</span>' +
            '<div style="margin-left:auto;display:flex;gap:8px;align-items:center;">' +
            '<input id="empKwInput" type="text" value="' + escapeHtml(empBasicState.keyword) + '" placeholder="搜索编号/姓名/部门" style="border:1.5px solid #e0e0e0;border-radius:6px;padding:6px 10px;font-size:13px;outline:none;width:200px;">' +
            '<button id="empSearchBtn" style="background:#1677ff;color:#fff;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;">搜索</button>' +
            '<button id="empResetBtn" style="background:#f0f0f0;color:#555;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;font-size:13px;">重置</button>' +
            '</div></div>' +
            '<div style="overflow-x:auto;">' +
            '<table style="width:100%;border-collapse:collapse;font-size:13px;min-width:900px;">' +
            '<thead><tr style="background:#f5f6fa;">' +
            colHeaders.map(function (h) { return '<th style="padding:10px 12px;text-align:left;border-bottom:2px solid #e8e8e8;white-space:nowrap;color:#555;font-weight:600;">' + h + '</th>'; }).join('') +
            '</tr></thead>' +
            '<tbody>' + (tableRows || '<tr><td colspan="' + colKeys.length + '" style="text-align:center;padding:40px;color:#999;">暂无数据</td></tr>') + '</tbody>' +
            '</table></div>' +
            '<div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:16px;font-size:13px;">' +
            '<span style="color:#888;">第 ' + empBasicState.page + ' / ' + totalPages + ' 页</span>' +
            '<button id="empPrevBtn" ' + (empBasicState.page <= 1 ? 'disabled' : '') + ' style="border:1px solid #d9d9d9;background:#fff;border-radius:4px;padding:4px 12px;cursor:pointer;">上一页</button>' +
            '<button id="empNextBtn" ' + (empBasicState.page >= totalPages ? 'disabled' : '') + ' style="border:1px solid #d9d9d9;background:#fff;border-radius:4px;padding:4px 12px;cursor:pointer;">下一页</button>' +
            '</div></div>';

        document.getElementById('empSearchBtn').addEventListener('click', function () {
            empBasicState.keyword = document.getElementById('empKwInput').value.trim();
            empBasicState.page = 1;
            loadEmpBasicData();
        });
        document.getElementById('empResetBtn').addEventListener('click', function () {
            empBasicState.keyword = '';
            empBasicState.page = 1;
            loadEmpBasicData();
        });
        document.getElementById('empKwInput').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') document.getElementById('empSearchBtn').click();
        });
        var prevBtn = document.getElementById('empPrevBtn');
        var nextBtn = document.getElementById('empNextBtn');
        if (prevBtn) prevBtn.addEventListener('click', function () {
            if (empBasicState.page > 1) { empBasicState.page--; loadEmpBasicData(); }
        });
        if (nextBtn) nextBtn.addEventListener('click', function () {
            if (empBasicState.page < totalPages) { empBasicState.page++; loadEmpBasicData(); }
        });
    }

    // ===== WeekData 集成 (11-14栏目) =====
    var wdKpiTabs  = ['kpi_indicators', 'work_plan', 'resource_needs'];
    var wdDeptTabs = ['dept_weekly_indicators', 'dept_weekly_plan'];
    var wdSyTabs   = ['sy_order_yoy', 'sy_data_may', 'sy_monthly_plan', 'sy_wow_order',
                      'sy_base_delivery', 'sy_risk_assess', 'sy_delivery_kpi',
                      'sy_prod_cycle', 'sy_comm_needs'];
    var wdOptTabs  = ['opt_target_3m', 'opt_analysis'];
    var wdAllTabs  = [].concat(wdKpiTabs, wdDeptTabs, wdSyTabs, wdOptTabs);

    var wdPageNames = {
        'kpi_indicators':         '课室26年指标',
        'work_plan':              '下周工作计划',
        'resource_needs':         '资源需求',
        'dept_weekly_indicators': '部门周指标',
        'dept_weekly_plan':       '部门周计划',
        'opt_target_3m':          '未来3个月目标',
        'opt_analysis':           '现状分析',
        'sy_order_yoy':           '累计接单同比',
        'sy_data_may':            '5月同比数据',
        'sy_monthly_plan':        '月度规划达成',
        'sy_wow_order':           '周环比接单',
        'sy_base_delivery':       '基地交付数据',
        'sy_risk_assess':         '待上线结存风险评估',
        'sy_delivery_kpi':        '交付专项达成数据',
        'sy_prod_cycle':          '生产周期数据',
        'sy_comm_needs':          '需求沟通事项'
    };

    var wdCurrentPageData = null;
    var wdEditingCell     = null;  // { rowIdx, colIdx, value }
    var wdEditValue       = '';

    function isWdTab(tab) { return wdAllTabs.indexOf(tab) !== -1; }
    function wdIsResourceNeeds() { return currentTab === 'resource_needs'; }

    // 文档级别点击事件：处理 weekdata 单元格的编辑触发与提交
    document.addEventListener('click', function (e) {
        if (!isWdTab(currentTab)) return;

        if (wdEditingCell) {
            var inp = document.querySelector('.wd-cell-input');
            if (inp && (inp === e.target || inp.contains(e.target))) return;
            wdFinishEdit();
            return;
        }

        var cellDiv = e.target;
        if (!cellDiv.classList.contains('wd-editable-cell')) {
            cellDiv = cellDiv.closest ? cellDiv.closest('.wd-editable-cell') : null;
        }
        if (cellDiv && cellDiv.classList.contains('wd-editable-cell')) {
            var rowIdx = parseInt(cellDiv.getAttribute('data-row'));
            var colIdx = parseInt(cellDiv.getAttribute('data-col'));
            var val    = cellDiv.getAttribute('data-value') || '';
            wdStartEdit(rowIdx, colIdx, val);
        }
    });

    function wdStartEdit(rowIdx, colIdx, val) {
        wdEditingCell = { rowIdx: rowIdx, colIdx: colIdx, value: val };
        wdEditValue   = val;
        wdRefreshTableBody();
        setTimeout(function () {
            var inp = document.querySelector('.wd-cell-input');
            if (!inp) return;
            inp.focus();
            inp.select();
            inp.addEventListener('keydown', function (e) {
                if (e.key === 'Enter')  { e.preventDefault(); wdFinishEdit(); }
                if (e.key === 'Escape') { e.preventDefault(); wdEditingCell = null; wdRefreshTableBody(); }
            });
            inp.addEventListener('input', function () { wdEditValue = inp.value; });
        }, 50);
    }

    function wdFinishEdit() {
        if (!wdEditingCell || !wdCurrentPageData) return;

        var rowIdx   = wdEditingCell.rowIdx;
        var colIdx   = wdEditingCell.colIdx;
        var newValue = wdEditValue;
        var oldValue = wdEditingCell.value;
        var row      = wdCurrentPageData.rows[rowIdx];
        var colName  = wdCurrentPageData.columns[colIdx];
        var rowId    = row['id'];

        wdEditingCell = null;
        wdRefreshTableBody();

        if (newValue === oldValue) return;

        api.updateWdCell(currentTab, rowId, colName, newValue).then(function () {
            row[colName] = newValue;
            wdRefreshTableBody();
            wdShowToast('保存成功', 'success');
        }).catch(function (err) {
            showError('保存失败: ' + err.message);
            row[colName] = oldValue;
            wdRefreshTableBody();
        });
    }

    function wdRefreshTableBody() {
        if (!wdCurrentPageData) return;
        var ptEl  = mainContent.querySelector('.wd-page-title');
        var pmEl  = mainContent.querySelector('.wd-page-meta');
        var raEl  = mainContent.querySelector('.wd-row-actions');
        mainContent.innerHTML =
            (ptEl ? ptEl.outerHTML : '') +
            (pmEl ? pmEl.outerHTML : '') +
            (raEl ? raEl.outerHTML : '') +
            wdBuildTable(wdCurrentPageData);
        wdAttachButtonHandlers();
    }

    function wdAttachButtonHandlers() {
        var refreshBtn = mainContent.querySelector('.wd-refresh-btn');
        if (refreshBtn) refreshBtn.addEventListener('click', wdRefreshPage);
        var addBtn = mainContent.querySelector('.wd-btn-add');
        if (addBtn) addBtn.addEventListener('click', wdHandleAddRow);
        mainContent.querySelectorAll('.wd-btn-del-row').forEach(function (btn) {
            btn.addEventListener('click', function () {
                wdHandleDeleteRow(parseInt(btn.getAttribute('data-row-id')));
            });
        });
    }

    function renderWeekDataTab() {
        wdCurrentPageData = null;
        wdEditingCell     = null;
        mainContent.innerHTML = '<div class="loading">加载中...</div>';

        api.fetchWdPageData(currentTab).then(function (data) {
            wdCurrentPageData = data;
            var title     = wdPageNames[currentTab] || data.sheetName || currentTab;
            var updatedAt = data.updatedAt || '';

            var html = '<div class="wd-page-title">' + wdEscapeHtml(title) +
                '<button class="wd-refresh-btn">刷新</button></div>';

            if (updatedAt) {
                html += '<div class="wd-page-meta">最后更新: ' + wdEscapeHtml(updatedAt) + '</div>';
            }

            if (!data.rows || data.rows.length === 0) {
                html += '<div class="empty-state"><div class="icon">📋</div>' +
                    '<div class="text">暂无数据</div></div>';
                if (wdIsResourceNeeds()) {
                    html += '<div class="wd-row-actions"><button class="wd-btn-add">+ 新增行</button></div>';
                }
                mainContent.innerHTML = html;
                wdAttachButtonHandlers();
                return;
            }

            if (wdIsResourceNeeds()) {
                html += '<div class="wd-row-actions"><button class="wd-btn-add">+ 新增行</button></div>';
            }

            html += wdBuildTable(data);
            mainContent.innerHTML = html;
            wdAttachButtonHandlers();
        }).catch(function (err) {
            mainContent.innerHTML = '<div class="empty-state"><div class="icon">⚠️</div>' +
                '<div class="text">加载失败: ' + wdEscapeHtml(err.message) + '</div></div>';
        });
    }

    function wdRefreshPage() {
        api.wdPageLoaded = {};
        api.wdPageData   = {};
        renderWeekDataTab();
    }

    function wdHandleAddRow() {
        api.addWdRow(currentTab).then(function () {
            wdShowToast('新增行成功', 'success');
            wdRefreshPage();
        }).catch(function (err) {
            showError('新增行失败: ' + err.message);
        });
    }

    function wdHandleDeleteRow(rowId) {
        if (!confirm('确定要删除这一行吗？')) return;
        api.deleteWdRow(currentTab, rowId).then(function () {
            wdShowToast('删除成功', 'success');
            wdRefreshPage();
        }).catch(function (err) {
            showError('删除失败: ' + err.message);
        });
    }

    function wdBuildTable(data) {
        var headers    = data.headers    || [];
        var subHeaders = data.subHeaders || [];
        var columns    = data.columns    || [];
        var rows       = data.rows       || [];
        var hasSubHdr  = subHeaders && subHeaders.length > 0;
        var showActs   = wdIsResourceNeeds();
        var hideRowNum = wdIsResourceNeeds();

        var html = '<div class="wd-table-container"><table class="wd-data-table"><thead>';

        html += '<tr>';
        if (!hideRowNum) html += '<th>#</th>';
        for (var i = 0; i < headers.length; i++) {
            html += '<th>' + wdEscapeHtml(String(headers[i] != null ? headers[i] : '')) + '</th>';
        }
        if (showActs) html += '<th>操作</th>';
        html += '</tr>';

        if (hasSubHdr) {
            html += '<tr>';
            if (!hideRowNum) html += '<th class="wd-sub-header"></th>';
            for (var j = 0; j < subHeaders.length; j++) {
                html += '<th class="wd-sub-header">' +
                    wdEscapeHtml(String(subHeaders[j] != null ? subHeaders[j] : '')) + '</th>';
            }
            if (showActs) html += '<th class="wd-sub-header"></th>';
            html += '</tr>';
        }

        html += '</thead><tbody>';

        for (var ri = 0; ri < rows.length; ri++) {
            var row = rows[ri];
            html += '<tr>';
            if (!hideRowNum) html += '<td style="font-weight:600;color:#666">' + (ri + 1) + '</td>';

            for (var ci = 0; ci < columns.length; ci++) {
                var colName = columns[ci];
                if (colName === 'id' || colName === 'updated_at') continue;
                var val   = row[colName] !== undefined && row[colName] !== null ? String(row[colName]) : '';
                var isLong = val.length > 25;

                var isEditing = wdEditingCell && wdEditingCell.rowIdx === ri && wdEditingCell.colIdx === ci;
                if (isEditing) {
                    var inpClass = val.length > 30 ? 'wd-cell-input wd-cell-input-wide' : 'wd-cell-input';
                    html += '<td><input class="' + inpClass + '" value="' + wdEscapeAttr(wdEditValue) +
                        '" data-row="' + ri + '" data-col="' + ci + '"></td>';
                } else {
                    var cellCls  = isLong ? 'wd-wrap-cell-manual' : '';
                    var dispText = val ? (isLong ? wdWrapText(val, 25) : wdEscapeHtml(val)) :
                        '<span class="placeholder">-</span>';
                    html += '<td class="' + cellCls + '"><div class="wd-editable-cell" data-row="' +
                        ri + '" data-col="' + ci + '" data-value="' + wdEscapeAttr(val) + '">' +
                        dispText + '</div></td>';
                }
            }

            if (showActs) {
                html += '<td><button class="wd-btn-del-row" data-row-id="' + row['id'] + '">删除</button></td>';
            }
            html += '</tr>';
        }

        html += '</tbody></table></div>';
        return html;
    }

    function wdEscapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function wdEscapeAttr(str) {
        return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
            .replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function wdWrapText(str, n) {
        var result = '';
        for (var i = 0; i < str.length; i += n) {
            result += wdEscapeHtml(str.substring(i, i + n));
            if (i + n < str.length) result += '<br>';
        }
        return result;
    }

    function wdShowToast(msg, type) {
        var toast = document.createElement('div');
        toast.className = 'wd-toast ' + (type || 'success');
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 2500);
    }

    // ===== 上岗证考试成绩 =====
    var leState = { imagePath: null, records: [], authed: false };

    async function renderLicenseExamTab() {
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">上岗证考试成绩</h2>' +
            '<div class="loading">加载中...</div></div>';
        try {
            leState.records = await api.fetchLicenseExamScores();
            leRenderContent();
        } catch (err) {
            mainContent.innerHTML =
                '<div class="promo-tab"><h2 class="page-title">上岗证考试成绩</h2>' +
                '<div class="empty-state"><div class="icon">⚠️</div>' +
                '<div class="text">加载失败: ' + escapeHtml(err.message) + '</div></div></div>';
        }
    }

    function leRenderContent() {
        var records = leState.records;

        // ── 成绩记录表格（只显示：序号、考试名称、姓名、成绩、考试日期、截图、操作）──
        var tableHtml;
        if (!records || records.length === 0) {
            tableHtml =
                '<div class="empty-state" style="padding:40px 0;">' +
                '<div class="icon">📋</div><div class="text">暂无成绩记录</div></div>';
        } else {
            var rows = records.map(function (rec, idx) {
                var imgCell = rec.image_path
                    ? '<a href="/api/license-exam/image/' + rec.image_path +
                      '" target="_blank" class="le-img-link">查看</a>'
                    : '<span style="color:#bbb">—</span>';
                return '<tr>' +
                    '<td style="text-align:center;">' + (idx + 1) + '</td>' +
                    '<td>' + escapeHtml(rec.exam_name || '—') + '</td>' +
                    '<td style="font-weight:600;">' + escapeHtml(rec.examinee_name || '') + '</td>' +
                    '<td style="text-align:center;color:#e65100;font-weight:700;font-size:16px;">' +
                        (rec.score != null ? rec.score : '—') + '</td>' +
                    '<td style="text-align:center;">' +
                        escapeHtml(rec.exam_date ? String(rec.exam_date).substring(0, 10) : '—') + '</td>' +
                    '<td style="text-align:center;">' + imgCell + '</td>' +
                    '<td style="text-align:center;">' +
                        '<button class="le-del-btn" data-id="' + rec.id + '">删除</button></td>' +
                    '</tr>';
            }).join('');
            tableHtml =
                '<div class="le-table-wrap">' +
                '<table class="le-data-table"><thead><tr>' +
                '<th style="width:46px;">序号</th>' +
                '<th>考试名称</th>' +
                '<th>姓名</th>' +
                '<th style="width:70px;">成绩</th>' +
                '<th style="width:100px;">考试日期</th>' +
                '<th style="width:60px;">截图</th>' +
                '<th style="width:60px;">操作</th>' +
                '</tr></thead><tbody>' + rows + '</tbody></table></div>';
        }

        // ── 上传 + 表单（只保留：考试名称、姓名、成绩、日期）──
        var today = new Date().toISOString().split('T')[0];
        var formHtml =
            '<div class="le-upload-area" id="leUploadArea">' +
            '<input type="file" id="leFileInput" accept="image/*" style="display:none">' +
            '<div id="leUploadPrompt" class="le-upload-prompt">📷 点击或拖拽考试截图至此区域<br>' +
            '<span style="font-size:11px;color:#94a3b8;">上传后自动识别姓名和成绩</span></div>' +
            '<img id="leImagePreview" class="le-image-preview" style="display:none" alt="考试截图预览">' +
            '</div>' +
            '<div id="leOcrHint" class="le-ocr-hint" style="display:none"></div>' +
            '<div class="le-form">' +
            leFormRow('考试名称', '<input type="text" id="leExamName" class="le-input" placeholder="例：包装8.30">') +
            leFormRow('姓名 <span style="color:#e53935">*</span>',
                '<input type="text" id="leExamineeName" class="le-input" placeholder="自动识别，可修改">') +
            leFormRow('成绩 <span style="color:#e53935">*</span>',
                '<input type="number" id="leScore" class="le-input" min="0" max="9999" ' +
                'placeholder="自动识别，可修改" style="font-size:20px;font-weight:700;color:#e65100;">') +
            leFormRow('考试日期',
                '<input type="date" id="leExamDate" class="le-input le-input-date" value="' + today + '">') +
            '<div class="le-form-actions">' +
            '<button class="le-save-btn" id="leSaveBtn">💾 保存记录</button>' +
            '<button class="le-clear-btn" id="leClearBtn">清空</button>' +
            '</div>' +
            '</div>';

        // 右侧：未登录显示管理员登录框，已登录显示记录列表
        var rightHtml;
        if (!leState.authed) {
            rightHtml =
                '<div class="le-section-title">成绩记录' +
                '<span id="leFailBanner" class="le-fail-banner" style="display:none;">成绩不合格，请重新考试！</span>' +
                '</div>' +
                '<div class="le-login-box">' +
                '<div class="le-login-title">🔒 管理员登录后可查看记录</div>' +
                '<div class="le-login-row">' +
                '<input type="text" id="leLoginUser" class="le-input" placeholder="账号" autocomplete="username">' +
                '</div>' +
                '<div class="le-login-row">' +
                '<input type="password" id="leLoginPwd" class="le-input" placeholder="密码" autocomplete="current-password">' +
                '</div>' +
                '<div id="leLoginErr" style="color:#e53935;font-size:12px;display:none;margin-bottom:6px;">账号或密码错误</div>' +
                '<button class="le-save-btn" id="leLoginBtn" style="width:100%;">登录</button>' +
                '</div>';
        } else {
            rightHtml =
                '<div class="le-section-title">成绩记录 ' +
                '<span style="color:#999;font-size:12px;font-weight:normal;">共 ' + records.length + ' 条</span>' +
                '<span id="leFailBanner" class="le-fail-banner" style="display:none;">成绩不合格，请重新考试！</span>' +
                '<button id="leLogoutBtn" style="float:right;font-size:12px;color:#999;background:none;border:none;cursor:pointer;">退出</button>' +
                '</div>' +
                tableHtml;
        }

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">上岗证考试成绩</h2>' +
            '<div class="le-container">' +
            '<div class="le-left">' +
            '<div class="le-section-title">上传考试截图</div>' +
            formHtml +
            '</div>' +
            '<div class="le-right">' +
            rightHtml +
            '</div>' +
            '</div>' +
            '</div>';

        leAttachHandlers();
    }

    function leFormRow(label, inputHtml) {
        return '<div class="le-form-row">' +
            '<label class="le-label">' + label + '</label>' +
            inputHtml + '</div>';
    }

    function leAttachHandlers() {
        var uploadArea = document.getElementById('leUploadArea');
        var fileInput  = document.getElementById('leFileInput');
        if (!uploadArea) return;

        uploadArea.addEventListener('click', function (e) {
            if (e.target !== fileInput) fileInput.click();
        });
        fileInput.addEventListener('change', function () {
            if (this.files[0]) leHandleUpload(this.files[0]);
        });
        uploadArea.addEventListener('dragover', function (e) {
            e.preventDefault();
            this.classList.add('le-upload-area-drag');
        });
        uploadArea.addEventListener('dragleave', function () {
            this.classList.remove('le-upload-area-drag');
        });
        uploadArea.addEventListener('drop', function (e) {
            e.preventDefault();
            this.classList.remove('le-upload-area-drag');
            var f = e.dataTransfer.files[0];
            if (f && f.type.startsWith('image/')) leHandleUpload(f);
        });

        var saveBtn  = document.getElementById('leSaveBtn');
        var clearBtn = document.getElementById('leClearBtn');
        if (saveBtn)  saveBtn.addEventListener('click', leHandleSave);
        if (clearBtn) clearBtn.addEventListener('click', leClearForm);

        mainContent.addEventListener('click', function (e) {
            if (e.target.classList.contains('le-del-btn')) {
                var id = e.target.dataset.id;
                if (confirm('确定要删除这条成绩记录吗？')) leHandleDelete(id);
            }
        });

        // 登录按钮
        var loginBtn = document.getElementById('leLoginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', leHandleLogin);
            // 支持回车登录
            ['leLoginUser', 'leLoginPwd'].forEach(function (id) {
                var el = document.getElementById(id);
                if (el) el.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter') leHandleLogin();
                });
            });
        }

        // 退出按钮
        var logoutBtn = document.getElementById('leLogoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function () {
                leState.authed = false;
                leRenderContent();
            });
        }
    }

    async function leHandleLogin() {
        var user = (document.getElementById('leLoginUser') || {}).value || '';
        var pwd  = (document.getElementById('leLoginPwd')  || {}).value || '';
        var err  = document.getElementById('leLoginErr');
        if (user.trim() === 'admin' && pwd.trim() === 'admin123') {
            leState.authed = true;
            leState.records = await api.fetchLicenseExamScores();
            leRenderContent();
        } else {
            if (err) err.style.display = '';
        }
    }

    async function leHandleUpload(file) {
        var prompt  = document.getElementById('leUploadPrompt');
        var preview = document.getElementById('leImagePreview');
        var hint    = document.getElementById('leOcrHint');
        if (prompt) prompt.textContent = '📤 上传中，请稍候...';

        // Show local preview immediately
        var reader = new FileReader();
        reader.onload = function (e) {
            if (preview) { preview.src = e.target.result; preview.style.display = 'block'; }
            if (prompt)  prompt.style.display = 'none';
        };
        reader.readAsDataURL(file);

        try {
            var result = await api.uploadLicenseExamImage(file);
            leState.imagePath = result.imagePath;
            var ocr = result.ocr || {};
            var anyFilled = false;
            if (ocr.examineeName) { leSetField('leExamineeName', ocr.examineeName); anyFilled = true; }
            if (ocr.score)        { leSetField('leScore',        ocr.score);        anyFilled = true; }
            if (hint) {
                hint.style.display = '';
                hint.textContent = '若识别出错请手动修改';
            }
        } catch (err) {
            if (prompt) { prompt.textContent = '📷 点击或拖拽考试截图至此区域'; prompt.style.display = ''; }
            if (preview) { preview.style.display = 'none'; }
            showError('上传失败: ' + err.message);
        }
    }

    function leSetField(id, val) {
        var el = document.getElementById(id);
        if (el) el.value = val;
    }

    function leClearForm() {
        leState.imagePath = null;
        var banner = document.getElementById('leFailBanner');
        if (banner) banner.style.display = 'none';
        var preview = document.getElementById('leImagePreview');
        var prompt  = document.getElementById('leUploadPrompt');
        var hint    = document.getElementById('leOcrHint');
        if (preview) { preview.src = ''; preview.style.display = 'none'; }
        if (prompt)  { prompt.textContent = '📷 点击或拖拽考试截图至此区域'; prompt.style.display = ''; }
        if (hint)    hint.style.display = 'none';
        ['leExamName','leExamineeName','leScore'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.value = '';
        });
        var dateEl = document.getElementById('leExamDate');
        if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];
        var fileInput = document.getElementById('leFileInput');
        if (fileInput) fileInput.value = '';
    }

    async function leHandleSave() {
        var examineeName = (document.getElementById('leExamineeName') || {}).value || '';
        if (!examineeName.trim()) { showError('请填写答题人姓名'); return; }

        var scoreVal = parseInt((document.getElementById('leScore') || {}).value || '0', 10);
        if (!scoreVal || scoreVal < 90) {
            var banner = document.getElementById('leFailBanner');
            if (banner) banner.style.display = '';
            return;
        }
        // 成绩合格，隐藏不合格提示
        var banner = document.getElementById('leFailBanner');
        if (banner) banner.style.display = 'none';

        var data = {
            examName:     (document.getElementById('leExamName')  || {}).value || '',
            examineeName: examineeName.trim(),
            score:        (document.getElementById('leScore')     || {}).value || null,
            examDate:     (document.getElementById('leExamDate')  || {}).value || null,
            imagePath:    leState.imagePath || ''
        };

        var saveBtn = document.getElementById('leSaveBtn');
        try {
            if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = '保存中...'; }
            await api.saveLicenseExamScore(data);
            leShowToast('保存成功', 'success');
            leClearForm();
            leState.records = await api.fetchLicenseExamScores();
            leRenderContent();
        } catch (err) {
            showError('保存失败: ' + err.message);
            if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = '💾 保存记录'; }
        }
    }

    async function leHandleDelete(id) {
        try {
            await api.deleteLicenseExamScore(id);
            leShowToast('删除成功', 'success');
            leState.records = await api.fetchLicenseExamScores();
            leRenderContent();
        } catch (err) {
            showError('删除失败: ' + err.message);
        }
    }

    function leShowToast(msg, type) {
        var toast = document.createElement('div');
        toast.className = 'wd-toast ' + (type || 'success');
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 2500);
    }

    // ===== 泗阳花名册详情 =====
    var syStaffState = { records: [], editingId: null, editField: null };

    async function renderSyStaffRosterTab() {
        mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">泗阳花名册详情</h2><div class="loading">加载中...</div></div>';
        try {
            syStaffState.records = await api.fetchSyStaffRecords();
            syRenderContent();
        } catch (err) {
            showError('加载失败: ' + err.message);
            mainContent.innerHTML = '<div class="empty">加载失败，请检查后端服务是否正常</div>';
        }
    }

    function syRenderContent() {
        var records = syStaffState.records;

        var importBtnHtml =
            '<label class="wd-btn" style="cursor:pointer;background:#1976d2;color:#fff;padding:7px 16px;border-radius:6px;font-size:13px;display:inline-flex;align-items:center;gap:6px;">' +
            '<span>📥 导入Excel（覆盖替换）</span>' +
            '<input type="file" accept=".xlsx,.xls" style="display:none;" id="syStaffImportInput">' +
            '</label>';

        var templateBtnHtml =
            '<a href="/api/sy-staff/template" download ' +
            'style="background:#388e3c;color:#fff;padding:7px 16px;border-radius:6px;font-size:13px;display:inline-flex;align-items:center;gap:6px;text-decoration:none;cursor:pointer;">' +
            '📋 下载导入模板</a>';

        var thStyle = 'style="background:#1565c0;color:#fff;font-weight:700;text-align:center;white-space:nowrap;padding:8px 12px;border:1px solid #0d47a1;"';
        var thead = '<thead><tr>' +
            '<th ' + thStyle + '>序号</th>' +
            '<th ' + thStyle + '>类别</th>' +
            '<th ' + thStyle + '>姓名</th>' +
            '<th ' + thStyle + '>工号</th>' +
            '<th ' + thStyle + '>部门</th>' +
            '<th ' + thStyle + '>课室</th>' +
            '<th ' + thStyle + '>岗位</th>' +
            '<th ' + thStyle + '>操作</th>' +
            '</tr></thead>';

        var EDITABLE_FIELDS = [
            { key: 'seq_no',       label: '序号' },
            { key: 'category',     label: '类别' },
            { key: 'name',         label: '姓名' },
            { key: 'employee_no',  label: '工号' },
            { key: 'dept',         label: '部门' },
            { key: 'section_name', label: '课室' },
            { key: 'position',     label: '岗位' }
        ];

        var tbody = '<tbody>';
        if (records.length === 0) {
            tbody += '<tr><td colspan="8" style="text-align:center;color:#999;padding:30px;">暂无数据，请导入Excel文件</td></tr>';
        } else {
            records.forEach(function (rec) {
                var tdStyle = 'style="text-align:center;padding:7px 10px;border:1px solid #e3f2fd;white-space:nowrap;"';
                var tdEditStyle = 'style="text-align:center;padding:5px 8px;border:1px solid #e3f2fd;white-space:nowrap;cursor:pointer;" class="sy-staff-cell-editable"';

                var isEditing = syStaffState.editingId === rec.id;

                if (isEditing) {
                    tbody += '<tr data-id="' + rec.id + '" style="background:#e3f2fd;">';
                    EDITABLE_FIELDS.forEach(function (fc) {
                        tbody += '<td ' + tdStyle + '>' +
                            '<input type="text" value="' + escapeHtml(rec[fc.key] != null ? String(rec[fc.key]) : '') + '" ' +
                            'data-field="' + fc.key + '" ' +
                            'style="width:90px;padding:3px 6px;border:1px solid #1976d2;border-radius:4px;font-size:12px;text-align:center;" ' +
                            'class="sy-staff-edit-input">' +
                            '</td>';
                    });
                    tbody += '<td ' + tdStyle + '>' +
                        '<button onclick="syStaffSaveRow(' + rec.id + ')" style="background:#43a047;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:12px;margin-right:4px;">保存</button>' +
                        '<button onclick="syStaffCancelEdit()" style="background:#757575;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:12px;">取消</button>' +
                        '</td>';
                    tbody += '</tr>';
                } else {
                    tbody += '<tr data-id="' + rec.id + '">';
                    EDITABLE_FIELDS.forEach(function (fc) {
                        tbody += '<td ' + tdEditStyle + ' data-id="' + rec.id + '" data-field="' + fc.key + '">' +
                            escapeHtml(rec[fc.key] != null ? String(rec[fc.key]) : '') + '</td>';
                    });
                    tbody += '<td ' + tdStyle + '>' +
                        '<button onclick="syStaffStartEdit(' + rec.id + ')" style="background:#1976d2;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:12px;">修改</button>' +
                        '</td>';
                    tbody += '</tr>';
                }
            });
        }
        tbody += '</tbody>';

        var statsHtml = '<span style="color:#555;font-size:13px;">共 <strong>' + records.length + '</strong> 条记录</span>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">泗阳花名册详情</h2>' +
            '<div style="margin-bottom:14px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
            importBtnHtml + templateBtnHtml + statsHtml +
            '</div>' +
            '<div style="overflow-x:auto;">' +
            '<table style="border-collapse:collapse;width:100%;min-width:700px;font-size:13px;">' +
            thead + tbody +
            '</table></div></div>';

        // 绑定导入事件
        var importInput = document.getElementById('syStaffImportInput');
        if (importInput) {
            importInput.onchange = async function () {
                var file = this.files[0];
                if (!file) return;
                try {
                    mainContent.innerHTML = '<div class="loading">导入中，请稍候...</div>';
                    var result = await api.importSyStaffExcel(file);
                    syStaffState.records = await api.fetchSyStaffRecords();
                    syRenderContent();
                    syStaffShowToast(result.message || '导入成功', 'success');
                } catch (err) {
                    showError('导入失败: ' + err.message);
                    syStaffState.records = await api.fetchSyStaffRecords();
                    syRenderContent();
                }
            };
        }

        // 单元格点击进入编辑（行内整行编辑）
        mainContent.querySelectorAll('.sy-staff-cell-editable').forEach(function (td) {
            td.addEventListener('click', function () {
                var id = parseInt(this.dataset.id);
                syStaffState.editingId = id;
                syRenderContent();
            });
        });
    }

    window.syStaffStartEdit = function (id) {
        syStaffState.editingId = id;
        syRenderContent();
    };

    window.syStaffCancelEdit = function () {
        syStaffState.editingId = null;
        syRenderContent();
    };

    window.syStaffSaveRow = async function (id) {
        var row = mainContent.querySelector('tr[data-id="' + id + '"]');
        if (!row) return;
        var inputs = row.querySelectorAll('.sy-staff-edit-input');
        try {
            for (var i = 0; i < inputs.length; i++) {
                var input = inputs[i];
                var field = input.dataset.field;
                var value = input.value.trim();
                await api.updateSyStaffField(id, field, value || null);
            }
            syStaffState.records = await api.fetchSyStaffRecords();
            syStaffState.editingId = null;
            syRenderContent();
            syStaffShowToast('保存成功', 'success');
        } catch (err) {
            showError('保存失败: ' + err.message);
        }
    };

    function syStaffShowToast(msg, type) {
        var toast = document.createElement('div');
        toast.className = 'wd-toast ' + (type || 'success');
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 2500);
    }

    // ===== 薪资汇总表 =====

    var salarySummaryPageNames = {
        'salary-summary-renlichi':   '人力成本',
        'salary-summary-detail25':   '25年工资明细',
        'salary-summary-pivot':      '透视',
        'salary-summary-yearbonus':  '年终奖',
        'salary-summary-detail26':   '26年工资明细',
        'salary-summary-sbu':        'SBU',
        'salary-summary-rushfee':    '加急费',
        'salary-summary-dividend26': '26年分红'
    };

    // sheet key → API key mapping
    var salarySummarySheetKey = {
        'salary-summary-renlichi':   'renlichi',
        'salary-summary-detail25':   'detail25',
        'salary-summary-pivot':      'pivot',
        'salary-summary-yearbonus':  'yearbonus',
        'salary-summary-detail26':   'detail26',
        'salary-summary-sbu':        'sbu',
        'salary-summary-rushfee':    'rushfee',
        'salary-summary-dividend26': 'dividend26'
    };

    // pagination state per sheet
    var salarySummaryPages = {};

    // helper: null → display 1
    function ssv(val) {
        if (val === null || val === undefined || val === '') return 1;
        var f = parseFloat(val);
        return isNaN(f) ? (val || 1) : f;
    }
    // helper: null → 1 for numeric formula inputs
    function ssn(val) {
        var f = parseFloat(val);
        return isNaN(f) ? 1 : f;
    }
    // format number to 2 decimal places or show as-is
    function ssf(val) {
        if (val === null || val === undefined || val === '') return '1';
        var f = parseFloat(val);
        if (isNaN(f)) return String(val);
        return Number.isInteger(f) ? String(f) : f.toFixed(2);
    }

    function ssTableStyle() {
        return 'width:100%;border-collapse:collapse;font-size:12px;';
    }
    function ssTh(txt, extra) {
        return '<th style="background:#e8f0fe;color:#1a237e;font-weight:700;padding:6px 8px;border:1px solid #b0bec5;white-space:pre-line;text-align:center;' + (extra||'') + '">' + txt + '</th>';
    }
    function ssTd(txt, isFormula, extra) {
        var bg = isFormula ? '#f5f5f5' : '#fff';
        return '<td style="padding:5px 7px;border:1px solid #cfd8dc;text-align:right;background:' + bg + ';' + (extra||'') + '">' + (txt !== null && txt !== undefined ? txt : '1') + '</td>';
    }
    function ssTdStr(txt, extra) {
        return '<td style="padding:5px 7px;border:1px solid #cfd8dc;text-align:left;background:#fff;' + (extra||'') + '">' + (txt || '1') + '</td>';
    }
    function ssSummaryTd(txt) {
        return '<td style="padding:5px 7px;border:1px solid #90a4ae;background:#e3f2fd;font-weight:700;text-align:right;">' + txt + '</td>';
    }

    // Editable cell: click-to-edit with data-ss-* attributes
    function ssTdEdit(rawVal, sheet, id, field, isStr) {
        var raw = (rawVal === null || rawVal === undefined) ? '' : String(rawVal);
        var disp = raw === '' ? '1' : escapeHtml(isStr ? raw : ssf(rawVal));
        var align = isStr ? 'left' : 'right';
        return '<td class="ss-editable" data-ss-sheet="' + sheet + '" data-ss-id="' + id +
            '" data-ss-field="' + field + '" data-ss-raw="' + escapeHtml(raw) +
            '" style="padding:5px 7px;border:1px solid #cfd8dc;text-align:' + align +
            ';background:#fff;cursor:pointer;">' + disp + '</td>';
    }

    // Toolbar with template download + Excel import buttons
    function ssToolbar(sheetKey) {
        return '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">' +
            '<button class="ss-tpl-btn" data-sheet="' + sheetKey +
            '" style="padding:5px 14px;background:#fff;border:1px solid #1677ff;color:#1677ff;border-radius:4px;cursor:pointer;font-size:13px;">⬇ 下载模版</button>' +
            '<label style="padding:5px 14px;background:#1677ff;color:#fff;border-radius:4px;cursor:pointer;font-size:13px;">' +
            '⬆ 导入Excel' +
            '<input type="file" accept=".xlsx,.xls" class="ss-import-input" data-sheet="' + sheetKey + '" style="display:none;"></label>' +
            '<span style="color:#888;font-size:12px;">导入后全量覆盖数据，请先下载模版填写</span>' +
            '</div>';
    }

    // Toast notification for salary summary
    function ssShowToast(msg, type) {
        var toast = document.createElement('div');
        toast.className = 'wd-toast ' + (type || 'success');
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(function() { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 2500);
    }

    // Inline editing state
    var ssEditingCell = null; // {td, sheet, id, field, origDisplay, origRaw, isStr}

    var salarySummaryAuthed = false;

    function renderSalarySummaryLogin() {
        mainContent.innerHTML =
            '<div style="display:flex;align-items:center;justify-content:center;min-height:400px;">' +
            '<div style="background:#fff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.1);padding:40px 48px;width:360px;">' +
            '<h2 style="margin:0 0 8px;font-size:20px;color:#1a1a2e;">薪资汇总表</h2>' +
            '<p style="margin:0 0 28px;font-size:13px;color:#999;">请输入账号和密码访问</p>' +
            '<div style="margin-bottom:16px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">账号</label>' +
            '<input id="ssSummaryLoginUser" type="text" placeholder="请输入账号" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<div style="margin-bottom:24px;">' +
            '<label style="font-size:13px;color:#555;display:block;margin-bottom:6px;">密码</label>' +
            '<input id="ssSummaryLoginPwd" type="password" placeholder="请输入密码" style="width:100%;border:1.5px solid #e0e0e0;border-radius:8px;padding:10px 12px;font-size:14px;outline:none;box-sizing:border-box;">' +
            '</div>' +
            '<button id="ssSummaryLoginBtn" style="width:100%;background:#3f51b5;color:#fff;border:none;border-radius:8px;padding:12px;font-size:15px;font-weight:600;cursor:pointer;">登录</button>' +
            '<div id="ssSummaryLoginErr" style="margin-top:12px;color:#f5222d;font-size:13px;text-align:center;display:none;">账号或密码错误</div>' +
            '</div></div>';

        function doLogin() {
            var u = document.getElementById('ssSummaryLoginUser').value.trim();
            var p = document.getElementById('ssSummaryLoginPwd').value.trim();
            if (SALARY_ACCOUNTS[u] && SALARY_ACCOUNTS[u] === p) {
                salarySummaryAuthed = true;
                renderSalarySummaryTab();
            } else {
                document.getElementById('ssSummaryLoginErr').style.display = 'block';
            }
        }
        document.getElementById('ssSummaryLoginBtn').addEventListener('click', doLogin);
        document.getElementById('ssSummaryLoginPwd').addEventListener('keydown', function (e) {
            if (e.key === 'Enter') doLogin();
        });
        setTimeout(function () { document.getElementById('ssSummaryLoginUser').focus(); }, 50);
    }

    async function renderSalarySummaryTab() {
        if (!salarySummaryAuthed) { renderSalarySummaryLogin(); return; }
        var tabKey = currentTab;
        var sheetKey = salarySummarySheetKey[tabKey];
        var title = salarySummaryPageNames[tabKey] || tabKey;
        mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — ' + title + '</h2><div class="loading">加载中...</div></div>';
        try {
            var page = salarySummaryPages[tabKey] || 1;
            var data = await api.fetchSalarySummarySheet(sheetKey, page, 200);
            if (tabKey === 'salary-summary-renlichi') {
                renderSSRenlichi(data.rows);
            } else if (tabKey === 'salary-summary-detail25') {
                renderSSDetail25(data);
            } else if (tabKey === 'salary-summary-pivot') {
                renderSSPivot(data.rows);
            } else if (tabKey === 'salary-summary-yearbonus') {
                renderSSYearBonus(data);
            } else if (tabKey === 'salary-summary-detail26') {
                renderSSDetail26(data);
            } else if (tabKey === 'salary-summary-sbu') {
                renderSSSbu(data);
            } else if (tabKey === 'salary-summary-rushfee') {
                renderSSRushFee(data);
            } else if (tabKey === 'salary-summary-dividend26') {
                renderSSDividend26(data);
            }
        } catch (err) {
            mainContent.innerHTML = '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — ' + title + '</h2><div class="empty">加载失败: ' + err.message + '</div></div>';
        }
    }

    // ── 人力成本 ─────────────────────────────────────────────────────────────
    function renderSSRenlichi(rows) {
        // Column definitions (Excel cols B-AH, excluding S,T which are empty)
        var cols = [
            {h:'部门',        k:'dept',           isFormula:false, isStr:true},
            {h:'人数',        k:'person_count',   isFormula:false},
            {h:'2025年人力成本\n(不含年终奖)', k:'cost_2025', isFormula:false},
            {h:'加急费用',    k:'rush_fee',       isFormula:false},
            {h:'SBU分红',    k:'sbu_div',        isFormula:false},
            {h:'调整项',      k:'adj',            isFormula:false},
            {h:'占比\n(I/D)', k:'_H',            isFormula:true},
            {h:'第一次优化\n(1月31日)', k:'first_opt_i', isFormula:false},
            {h:'第一次优化\n(均数×D)', k:'_J',   isFormula:true},
            {h:'2026年人力成本\n优化基数', k:'_K', isFormula:true},
            {h:'2026年1-3月\n人力成本',   k:'_L', isFormula:true},
            {h:'第二次优化\n4-12月包',    k:'_M', isFormula:true},
            {h:'4-12月\n月均包',          k:'_N', isFormula:true},
            {h:'奖励2%',      k:'_O',            isFormula:true},
            {h:'奖励2%\n月均', k:'_P',           isFormula:true},
            {h:'2025年\n年终奖', k:'year_bonus_2025', isFormula:false},
            {h:'2026年\n年终奖', k:'_R',         isFormula:true},
            {h:'1月',        k:'_U',             isFormula:true},
            {h:'2月',        k:'_V',             isFormula:true},
            {h:'3月',        k:'_W',             isFormula:true},
            {h:'3月\n月均差异', k:'_X',          isFormula:true},
            {h:'4月',        k:'_Y',             isFormula:true},
            {h:'4月\n月均差异', k:'_Z',          isFormula:true},
            {h:'1月\n(工资)', k:'xlookup_aa',    isFormula:false},
            {h:'2月\n(工资)', k:'xlookup_ab',    isFormula:false},
            {h:'3月\n(工资)', k:'xlookup_ac',    isFormula:false},
            {h:'4月\n(工资)', k:'xlookup_ad',    isFormula:false},
            {h:'年薪2026-1', k:'ann_salary_1',   isFormula:false},
            {h:'年薪2026-2', k:'ann_salary_2',   isFormula:false},
            {h:'年薪2026-3', k:'ann_salary_3',   isFormula:false},
            {h:'年薪2026-4', k:'ann_salary_4',   isFormula:false},
        ];

        // compute H16 (total ratio = sum(I)/sum(D))
        var sumD = 0, sumI = 0;
        rows.forEach(function(r) { sumD += ssn(r.cost_2025); sumI += ssn(r.first_opt_i); });
        var H16 = sumD > 0 ? sumI / sumD : 0;

        // compute formulas for each row
        function calcRow(r) {
            var D = ssn(r.cost_2025), E = ssn(r.rush_fee), F = ssn(r.sbu_div),
                G = ssn(r.adj), I = ssn(r.first_opt_i), Q = ssn(r.year_bonus_2025),
                AA = ssn(r.xlookup_aa), AB = ssn(r.xlookup_ab),
                AC = ssn(r.xlookup_ac), AD = ssn(r.xlookup_ad),
                AE = ssn(r.ann_salary_1), AF = ssn(r.ann_salary_2),
                AG = ssn(r.ann_salary_3), AH = ssn(r.ann_salary_4);
            var H = D > 0 ? I / D : 0;
            var J = H16 * D;
            var K = D - E - F - I + G;
            var U = AA + AE, V = AB + AF, W = AC + AG;
            var L = U + V + W;
            var M = (K - L) * 0.9;
            var N = M / 9;
            var O = M * 0.02;
            var P = O / 9;
            var R = Q * 0.9;
            var Y = AD + AH;
            var X = W - N;
            var Z = Y - N;
            r._H = H; r._J = J; r._K = K; r._L = L; r._M = M;
            r._N = N; r._O = O; r._P = P; r._R = R;
            r._U = U; r._V = V; r._W = W; r._X = X; r._Y = Y; r._Z = Z;
        }
        rows.forEach(calcRow);

        // summary row
        var sumRow = { dept: '中心汇总', isSum: true };
        var numCols = ['person_count','cost_2025','rush_fee','sbu_div','adj','first_opt_i','year_bonus_2025',
                       'xlookup_aa','xlookup_ab','xlookup_ac','xlookup_ad',
                       'ann_salary_1','ann_salary_2','ann_salary_3','ann_salary_4',
                       '_H','_J','_K','_L','_M','_N','_O','_P','_R',
                       '_U','_V','_W','_X','_Y','_Z'];
        numCols.forEach(function(k) {
            sumRow[k] = rows.reduce(function(s,r){ return s + (parseFloat(r[k]) || 0); }, 0);
        });

        var sheetKey = 'renlichi';
        var thead = '<tr>' + cols.map(function(c){ return ssTh(c.h); }).join('') + '</tr>';
        var tbody = rows.map(function(r) {
            return '<tr>' + cols.map(function(c) {
                if (c.isFormula) {
                    var v = r[c.k];
                    return ssTd(v !== null && v !== undefined ? ssf(v) : '1', true);
                }
                if (c.isStr) return ssTdEdit(r[c.k], sheetKey, r.id, c.k, true);
                return ssTdEdit(r[c.k], sheetKey, r.id, c.k, false);
            }).join('') + '</tr>';
        }).join('');
        // summary row
        tbody += '<tr>' + cols.map(function(c) {
            if (c.isStr) return '<td style="padding:5px 7px;border:1px solid #90a4ae;background:#e3f2fd;font-weight:700;text-align:left;">中心汇总</td>';
            var v = sumRow[c.k];
            return ssSummaryTd(v !== undefined ? ssf(v) : '0');
        }).join('') + '</tr>';

        mainContent.innerHTML =
            '<div class="promo-tab">' +
            '<h2 class="page-title">薪资汇总表 — 人力成本</h2>' +
            ssToolbar(sheetKey) +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">灰底=公式计算列；点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '">' +
            '<thead>' + thead + '</thead>' +
            '<tbody>' + tbody + '</tbody>' +
            '</table></div></div>';
    }

    // ── 25年工资明细 ─────────────────────────────────────────────────────────
    function renderSSDetail25(data) {
        var rows = data.rows, total = data.total, page = data.page, size = data.size;
        var cols = [
            {h:'年月',     k:'year_month',     isFormula:false, isStr:true},
            {h:'入职时间', k:'entry_date',      isFormula:false, isStr:true},
            {h:'部门',     k:'dept',            isFormula:false, isStr:true},
            {h:'员工类型', k:'emp_type',        isFormula:false, isStr:true},
            {h:'课室',     k:'section',         isFormula:false, isStr:true},
            {h:'真实职位', k:'position_name',   isFormula:false, isStr:true},
            {h:'在离职',   k:'status',          isFormula:false, isStr:true},
            {h:'工号',     k:'emp_no',          isFormula:false, isStr:true},
            {h:'身份证号', k:'id_no',           isFormula:false, isStr:true},
            {h:'姓名',     k:'name',            isFormula:false, isStr:true},
            {h:'应付前公积金(K)', k:'pre_fund', isFormula:false},
            {h:'应付工资(L)',  k:'payable_salary', isFormula:false},
            {h:'社保补缴(M)', k:'ins_supplement',  isFormula:false},
            {h:'公司社保(N)', k:'comp_insurance',  isFormula:false},
            {h:'公司公积金(O)',k:'comp_fund',       isFormula:false},
            {h:'人力成本(P)\n=L+M+N+O+K', k:'_P', isFormula:true},
            {h:'备注',     k:'remarks',         isFormula:false, isStr:true},
        ];
        rows.forEach(function(r) {
            r._P = ssn(r.payable_salary) + ssn(r.ins_supplement) + ssn(r.comp_insurance) + ssn(r.comp_fund) + ssn(r.pre_fund);
        });
        var html = '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — 25年工资明细</h2>' +
            ssToolbar('detail25') +
            ssPaginationBar(page, size, total, 'salary-summary-detail25') +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">灰底=公式计算列；点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '"><thead><tr>' +
            cols.map(function(c){ return ssTh(c.h); }).join('') + '</tr></thead><tbody>' +
            rows.map(function(r) {
                return '<tr>' + cols.map(function(c) {
                    if (c.isFormula) return ssTd(r[c.k] !== null && r[c.k] !== undefined ? ssf(r[c.k]) : '1', true);
                    return ssTdEdit(r[c.k], 'detail25', r.id, c.k, !!c.isStr);
                }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>' +
            ssPaginationBar(page, size, total, 'salary-summary-detail25') + '</div>';
        mainContent.innerHTML = html;
        bindSSPagination('salary-summary-detail25');
    }

    // ── 透视 ─────────────────────────────────────────────────────────────────
    function renderSSPivot(rows) {
        var cols = [
            {h:'员工类型2/部门', k:'col_a', isFormula:false, isStr:true},
            {h:'求和项:人力成本',k:'col_b', isFormula:false},
            {h:'计数项:序号',    k:'col_c', isFormula:false},
            {h:'计数(D)',        k:'col_d', isFormula:false},
            {h:'月均\n=ROUND(D/12,0)', k:'_E', isFormula:true},
        ];
        rows.forEach(function(r) {
            var d = parseFloat(r.col_d);
            r._E = isNaN(d) ? null : Math.round(d / 12);
        });
        // Special: last row has formula =145/10
        if (rows.length > 0) {
            var last = rows[rows.length - 1];
            if (last.col_d === null) last._E = Math.round(145 / 10);
        }
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — 透视</h2>' +
            ssToolbar('pivot') +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">灰底=公式计算列；点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '"><thead><tr>' +
            cols.map(function(c){ return ssTh(c.h); }).join('') +
            '</tr></thead><tbody>' +
            rows.map(function(r) {
                return '<tr>' + cols.map(function(c) {
                    if (c.isFormula) return ssTd(r[c.k] !== null && r[c.k] !== undefined ? ssf(r[c.k]) : '1', true);
                    return ssTdEdit(r[c.k], 'pivot', r.id, c.k, !!c.isStr);
                }).join('') + '</tr>';
            }).join('') + '</tbody></table></div></div>';
    }

    // ── 年终奖 ────────────────────────────────────────────────────────────────
    function renderSSYearBonus(data) {
        var rows = data.rows, total = data.total, page = data.page, size = data.size;
        var cols = [
            {h:'序号',     k:'seq_no',       isFormula:false},
            {h:'入职时间', k:'entry_date',   isFormula:false, isStr:true},
            {h:'部门',     k:'dept',         isFormula:false, isStr:true},
            {h:'员工类型', k:'emp_type',     isFormula:false, isStr:true},
            {h:'课室',     k:'section',      isFormula:false, isStr:true},
            {h:'真实职位', k:'position_name',isFormula:false, isStr:true},
            {h:'在离职',   k:'status',       isFormula:false, isStr:true},
            {h:'工号',     k:'emp_no',       isFormula:false, isStr:true},
            {h:'身份证号', k:'id_no',        isFormula:false, isStr:true},
            {h:'姓名',     k:'name',         isFormula:false, isStr:true},
            {h:'应付工资', k:'payable_salary',isFormula:false},
        ];
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — 年终奖</h2>' +
            ssToolbar('yearbonus') +
            ssPaginationBar(page, size, total, 'salary-summary-yearbonus') +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '"><thead><tr>' +
            cols.map(function(c){ return ssTh(c.h); }).join('') +
            '</tr></thead><tbody>' +
            (rows.length === 0 ? '<tr><td colspan="' + cols.length + '" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>' :
            rows.map(function(r) {
                return '<tr>' + cols.map(function(c) {
                    return ssTdEdit(r[c.k], 'yearbonus', r.id, c.k, !!c.isStr);
                }).join('') + '</tr>';
            }).join('')) + '</tbody></table></div>' +
            ssPaginationBar(page, size, total, 'salary-summary-yearbonus') + '</div>';
        bindSSPagination('salary-summary-yearbonus');
    }

    // ── 26年工资明细 ──────────────────────────────────────────────────────────
    function renderSSDetail26(data) {
        var rows = data.rows, total = data.total, page = data.page, size = data.size;
        var cols = [
            {h:'年月',     k:'year_month',    isFormula:false, isStr:true},
            {h:'入职时间', k:'entry_date',    isFormula:false, isStr:true},
            {h:'部门',     k:'dept',          isFormula:false, isStr:true},
            {h:'员工类型', k:'emp_type',      isFormula:false, isStr:true},
            {h:'课室',     k:'section',       isFormula:false, isStr:true},
            {h:'真实职位', k:'position_name', isFormula:false, isStr:true},
            {h:'在离职',   k:'status',        isFormula:false, isStr:true},
            {h:'工号',     k:'emp_no',        isFormula:false, isStr:true},
            {h:'身份证号', k:'id_no',         isFormula:false, isStr:true},
            {h:'姓名',     k:'name',          isFormula:false, isStr:true},
            {h:'应付前公积金(K)', k:'pre_fund',      isFormula:false},
            {h:'应付工资(L)',     k:'payable_salary', isFormula:false},
            {h:'员工类型2(M)',    k:'emp_type2',      isFormula:false, isStr:true},
            {h:'社保补缴(N)',     k:'ins_supplement', isFormula:false},
            {h:'公司社保(O)',     k:'comp_insurance', isFormula:false},
            {h:'公司公积金(P)',   k:'comp_fund',      isFormula:false},
            {h:'人工成本(Q)\n=L+O+P+K', k:'_Q',    isFormula:true},
            {h:'分红(R)',         k:'dividend',       isFormula:false},
        ];
        rows.forEach(function(r) {
            r._Q = ssn(r.payable_salary) + ssn(r.comp_insurance) + ssn(r.comp_fund) + ssn(r.pre_fund);
        });
        var html = '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — 26年工资明细</h2>' +
            ssToolbar('detail26') +
            ssPaginationBar(page, size, total, 'salary-summary-detail26') +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">灰底=公式计算列；点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '"><thead><tr>' +
            cols.map(function(c){ return ssTh(c.h); }).join('') + '</tr></thead><tbody>' +
            rows.map(function(r) {
                return '<tr>' + cols.map(function(c) {
                    if (c.isFormula) return ssTd(r[c.k] !== null && r[c.k] !== undefined ? ssf(r[c.k]) : '1', true);
                    return ssTdEdit(r[c.k], 'detail26', r.id, c.k, !!c.isStr);
                }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>' +
            ssPaginationBar(page, size, total, 'salary-summary-detail26') + '</div>';
        mainContent.innerHTML = html;
        bindSSPagination('salary-summary-detail26');
    }

    // ── SBU ──────────────────────────────────────────────────────────────────
    function renderSSSbu(data) {
        var rows = data.rows, total = data.total, page = data.page, size = data.size;
        var cols = [
            {h:'工号',     k:'emp_no',   isFormula:false, isStr:true},
            {h:'姓名',     k:'name',     isFormula:false, isStr:true},
            {h:'分配金额', k:'amount',   isFormula:false},
            {h:'课室',     k:'section',  isFormula:false, isStr:true},
            {h:'员工分类', k:'emp_type', isFormula:false, isStr:true},
            {h:'部门',     k:'dept',     isFormula:false, isStr:true},
        ];
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — SBU</h2>' +
            ssToolbar('sbu') +
            ssPaginationBar(page, size, total, 'salary-summary-sbu') +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '"><thead><tr>' +
            cols.map(function(c){ return ssTh(c.h); }).join('') +
            '</tr></thead><tbody>' +
            rows.map(function(r) {
                return '<tr>' + cols.map(function(c) {
                    return ssTdEdit(r[c.k], 'sbu', r.id, c.k, !!c.isStr);
                }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>' +
            ssPaginationBar(page, size, total, 'salary-summary-sbu') + '</div>';
        bindSSPagination('salary-summary-sbu');
    }

    // ── 加急费 ────────────────────────────────────────────────────────────────
    function renderSSRushFee(data) {
        var rows = data.rows, total = data.total, page = data.page, size = data.size;
        var cols = [
            {h:'课室',     k:'section',     isFormula:false, isStr:true},
            {h:'姓名',     k:'name',        isFormula:false, isStr:true},
            {h:'工号',     k:'emp_no',      isFormula:false, isStr:true},
            {h:'审核日期', k:'review_date', isFormula:false, isStr:true},
            {h:'奖励项目', k:'bonus_item',  isFormula:false, isStr:true},
            {h:'金额',     k:'amount',      isFormula:false},
            {h:'员工分类', k:'emp_type',    isFormula:false, isStr:true},
        ];
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — 加急费</h2>' +
            ssToolbar('rushfee') +
            ssPaginationBar(page, size, total, 'salary-summary-rushfee') +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '"><thead><tr>' +
            cols.map(function(c){ return ssTh(c.h); }).join('') +
            '</tr></thead><tbody>' +
            rows.map(function(r) {
                return '<tr>' + cols.map(function(c) {
                    return ssTdEdit(r[c.k], 'rushfee', r.id, c.k, !!c.isStr);
                }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>' +
            ssPaginationBar(page, size, total, 'salary-summary-rushfee') + '</div>';
        bindSSPagination('salary-summary-rushfee');
    }

    // ── 26年分红 ─────────────────────────────────────────────────────────────
    function renderSSDividend26(data) {
        var rows = data.rows, total = data.total, page = data.page, size = data.size;
        var cols = [
            {h:'姓名',     k:'name',     isFormula:false, isStr:true},
            {h:'工号',     k:'emp_no',   isFormula:false, isStr:true},
            {h:'金额',     k:'amount',   isFormula:false},
            {h:'部门',     k:'dept',     isFormula:false, isStr:true},
            {h:'课室',     k:'section',  isFormula:false, isStr:true},
            {h:'员工分类', k:'emp_type', isFormula:false, isStr:true},
        ];
        mainContent.innerHTML =
            '<div class="promo-tab"><h2 class="page-title">薪资汇总表 — 26年分红</h2>' +
            ssToolbar('dividend26') +
            ssPaginationBar(page, size, total, 'salary-summary-dividend26') +
            '<p style="color:#666;font-size:12px;margin-bottom:8px;">点击数据单元格可编辑</p>' +
            '<div style="overflow-x:auto;"><table style="' + ssTableStyle() + '"><thead><tr>' +
            cols.map(function(c){ return ssTh(c.h); }).join('') +
            '</tr></thead><tbody>' +
            (rows.length === 0 ? '<tr><td colspan="' + cols.length + '" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>' :
            rows.map(function(r) {
                return '<tr>' + cols.map(function(c) {
                    return ssTdEdit(r[c.k], 'dividend26', r.id, c.k, !!c.isStr);
                }).join('') + '</tr>';
            }).join('')) + '</tbody></table></div>' +
            ssPaginationBar(page, size, total, 'salary-summary-dividend26') + '</div>';
        bindSSPagination('salary-summary-dividend26');
    }

    // ── Pagination helpers ────────────────────────────────────────────────────
    function ssPaginationBar(page, size, total, tabKey) {
        if (!total || total <= size) return '';
        var pages = Math.ceil(total / size);
        var html = '<div style="display:flex;align-items:center;gap:8px;margin:8px 0;font-size:13px;">' +
            '<span>共 ' + total + ' 条，第 ' + page + '/' + pages + ' 页</span>' +
            (page > 1 ? '<button class="ss-page-btn" data-tab="' + tabKey + '" data-page="' + (page-1) + '" style="padding:4px 10px;cursor:pointer;border:1px solid #1677ff;border-radius:4px;color:#1677ff;background:#fff;">上一页</button>' : '') +
            (page < pages ? '<button class="ss-page-btn" data-tab="' + tabKey + '" data-page="' + (page+1) + '" style="padding:4px 10px;cursor:pointer;border:1px solid #1677ff;border-radius:4px;color:#1677ff;background:#fff;">下一页</button>' : '') +
            '</div>';
        return html;
    }

    function bindSSPagination(tabKey) {
        document.querySelectorAll('.ss-page-btn[data-tab="' + tabKey + '"]').forEach(function(btn) {
            btn.addEventListener('click', function() {
                salarySummaryPages[tabKey] = parseInt(this.dataset.page) || 1;
                renderSalarySummaryTab();
            });
        });
    }

    // ── Salary Summary: template download ─────────────────────────────────────
    document.addEventListener('click', function(e) {
        var tplBtn = e.target.closest('.ss-tpl-btn');
        if (!tplBtn) return;
        var sheet = tplBtn.dataset.sheet;
        var pageName = salarySummaryPageNames['salary-summary-' + sheet] || sheet;
        api.downloadSalarySummaryTemplate(sheet, pageName);
    });

    // ── Salary Summary: Excel import ──────────────────────────────────────────
    document.addEventListener('change', function(e) {
        if (!e.target.classList.contains('ss-import-input')) return;
        var file = e.target.files[0];
        var sheet = e.target.dataset.sheet;
        var inputEl = e.target;
        if (!file) return;
        (async function() {
            try {
                ssShowToast('正在导入…', 'info');
                var result = await api.importSalarySummaryExcel(sheet, file);
                inputEl.value = '';
                ssShowToast('导入成功，共插入 ' + result.data + ' 行');
                salarySummaryPages[currentTab] = 1;
                renderSalarySummaryTab();
            } catch(err) {
                inputEl.value = '';
                ssShowToast('导入失败: ' + err.message, 'error');
            }
        })();
    });

    // ── Salary Summary: inline cell editing ───────────────────────────────────
    document.addEventListener('click', function(e) {
        var td = e.target.closest('td.ss-editable');
        if (!td) {
            // Click outside — finish editing
            if (ssEditingCell) finishSSEdit(true);
            return;
        }
        if (ssEditingCell && ssEditingCell.td === td) return; // already editing this cell
        if (ssEditingCell) finishSSEdit(true); // save previous cell first

        var sheet = td.dataset.ssSheet;
        var id    = td.dataset.ssId;
        var field = td.dataset.ssField;
        var raw   = td.dataset.ssRaw;    // '' means null in DB
        var origDisplay = td.textContent;

        ssEditingCell = { td: td, sheet: sheet, id: id, field: field, origDisplay: origDisplay, origRaw: raw };

        var input = document.createElement('input');
        input.type = 'text';
        input.value = raw; // show actual value, not display '1'
        input.style.cssText = 'width:100%;box-sizing:border-box;border:1px solid #1677ff;' +
            'padding:2px 4px;font-size:12px;outline:none;';
        td.innerHTML = '';
        td.appendChild(input);
        input.focus();
        input.select();
    });

    document.addEventListener('keydown', function(e) {
        if (!ssEditingCell) return;
        if (e.key === 'Enter') { e.preventDefault(); finishSSEdit(true); }
        if (e.key === 'Escape') {
            var cell = ssEditingCell;
            ssEditingCell = null;
            cell.td.textContent = cell.origDisplay;
        }
    });

    // Use capture phase so blur fires before the click handler above
    document.addEventListener('blur', function(e) {
        if (ssEditingCell && e.target.tagName === 'INPUT' && ssEditingCell.td.contains(e.target)) {
            finishSSEdit(true);
        }
    }, true);

    async function finishSSEdit(save) {
        if (!ssEditingCell) return;
        var cell = ssEditingCell;
        ssEditingCell = null;
        var input = cell.td.querySelector('input');
        var newRaw = input ? input.value.trim() : cell.origRaw;

        if (!save || newRaw === cell.origRaw) {
            cell.td.textContent = cell.origDisplay;
            return;
        }

        // Optimistic display
        var newDisplay = newRaw === '' ? '1' : escapeHtml(newRaw);
        cell.td.textContent = newRaw === '' ? '1' : newRaw;
        cell.td.dataset.ssRaw = newRaw;

        try {
            var saveVal = newRaw === '' ? null : newRaw;
            await api.updateSalarySummaryCell(cell.sheet, parseInt(cell.id), cell.field, saveVal);
        } catch(err) {
            // Rollback on error
            cell.td.textContent = cell.origDisplay;
            cell.td.dataset.ssRaw = cell.origRaw;
            ssShowToast('更新失败: ' + err.message, 'error');
        }
    }

})();

