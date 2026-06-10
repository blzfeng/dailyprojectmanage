// api.js - API Communication
var API_BASE = '/api/kpi';
var QUALITY_API_BASE = '/api/quality';

var api = {
    async fetchAll() {
        var res = await fetch(API_BASE);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async createRecord(data) {
        var res = await fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async updateRecord(id, data) {
        var res = await fetch(API_BASE + '/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async deleteRecord(id) {
        var res = await fetch(API_BASE + '/' + id, { method: 'DELETE' });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // Quality weekly/monthly data
    qualityData: null,
    qualityLoaded: {},

    async fetchQualityByPage(pageKey) {
        if (this.qualityLoaded[pageKey]) {
            return this.qualityData[pageKey];
        }
        var res = await fetch(QUALITY_API_BASE + '/' + pageKey);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        if (!this.qualityData) this.qualityData = {};
        this.qualityData[pageKey] = json.data;
        this.qualityLoaded[pageKey] = true;
        return json.data;
    },

    async fetchAllQuality() {
        var res = await fetch(QUALITY_API_BASE);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async updateQualityCell(pageKey, rowId, column, value) {
        var data = {};
        data[column] = value;
        var res = await fetch(QUALITY_API_BASE + '/' + pageKey + '/' + rowId, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        this.qualityLoaded[pageKey] = false;
        return json;
    },

    // ===== Tech Dept Extended APIs =====

    async addQualityRow(pageKey, rowData) {
        var res = await fetch(QUALITY_API_BASE + '/' + pageKey + '/rows', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rowData)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        this.qualityLoaded[pageKey] = false;
        return json.data;
    },

    async deleteQualityRow(pageKey, rowId) {
        var res = await fetch(QUALITY_API_BASE + '/' + pageKey + '/rows/' + rowId, {
            method: 'DELETE'
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        this.qualityLoaded[pageKey] = false;
        return json;
    },

    async updateQualityHeader(pageKey, colIndex, newLabel) {
        var res = await fetch(QUALITY_API_BASE + '/' + pageKey + '/headers/' + colIndex, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ label: newLabel })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        this.qualityLoaded[pageKey] = false;
        return json;
    },

    // ===== Survey API =====
    SURVEY_BASE: '/api/survey',

    async surveyListQuestionnaires() {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires');
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyGetQuestionnaire(id) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + id);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyCreateQuestionnaire(name, description) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, description: description || '' })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyUpdateQuestionnaire(id, name, description) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, description: description || '' })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyDeleteQuestionnaire(id) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + id, { method: 'DELETE' });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async surveyCopyQuestionnaire(id, newName) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + id + '/copy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName || '' })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyAddQuestion(questionnaireId, questionText, questionType, isRequired) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + questionnaireId + '/questions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questionText: questionText, questionType: questionType || 'single', isRequired: isRequired !== undefined ? isRequired : 1 })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyUpdateQuestion(id, questionText, questionType, isRequired) {
        var res = await fetch(this.SURVEY_BASE + '/questions/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questionText: questionText, questionType: questionType || 'single', isRequired: isRequired !== undefined ? isRequired : 1 })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyDeleteQuestion(id) {
        var res = await fetch(this.SURVEY_BASE + '/questions/' + id, { method: 'DELETE' });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async surveyAddOption(questionId, optionText, optionScore, orderNum) {
        var res = await fetch(this.SURVEY_BASE + '/questions/' + questionId + '/options', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ optionText: optionText, optionScore: optionScore || 0, orderNum: orderNum || 0 })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyUpdateOption(id, optionText, optionScore, orderNum) {
        var res = await fetch(this.SURVEY_BASE + '/options/' + id, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ optionText: optionText, optionScore: optionScore || 0, orderNum: orderNum || 0 })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async surveyDeleteOption(id) {
        var res = await fetch(this.SURVEY_BASE + '/options/' + id, { method: 'DELETE' });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async surveySubmit(questionnaireId, employeeNo, answers) {
        var res = await fetch(this.SURVEY_BASE + '/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ questionnaireId: questionnaireId, employeeNo: employeeNo, answers: JSON.stringify(answers) })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyGetSubmissions(questionnaireId) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + questionnaireId + '/submissions');
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveySectionStats(questionnaireId) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + questionnaireId + '/section-stats');
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyNotifyDingTalk(questionnaireId) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + questionnaireId + '/notify-dingtalk', {
            method: 'POST'
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // ===== Column management APIs =====

    async addColumn(pageKey, afterIndex, label) {
        var res = await fetch(QUALITY_API_BASE + '/' + pageKey + '/columns', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ afterIndex: afterIndex, label: label })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        this.qualityLoaded[pageKey] = false;
        return json.data;
    },

    async deleteColumn(pageKey, colIndex) {
        var res = await fetch(QUALITY_API_BASE + '/' + pageKey + '/columns/' + colIndex, {
            method: 'DELETE'
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        this.qualityLoaded[pageKey] = false;
        return json;
    },

    // ===== MES 试组装 API =====
    async fetchMesTrialAssembly(startDate, endDate) {
        var url = '/api/mes/trial-assembly';
        var params = [];
        if (startDate) params.push('startDate=' + encodeURIComponent(startDate));
        if (endDate) params.push('endDate=' + encodeURIComponent(endDate));
        if (params.length) url += '?' + params.join('&');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async fetchMesRoomDetail(roomCode, startDate, endDate) {
        var url = '/api/mes/room-detail?roomCode=' + encodeURIComponent(roomCode);
        if (startDate) url += '&startDate=' + encodeURIComponent(startDate);
        if (endDate) url += '&endDate=' + encodeURIComponent(endDate);
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async fetchMesRoomOverrides(month) {
        var url = '/api/mes/room-overrides';
        if (month) url += '?month=' + encodeURIComponent(month);
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async saveMesRoomOverride(monthKey, roomCode, fieldName, fieldValue) {
        var res = await fetch('/api/mes/room-overrides/upsert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ monthKey: monthKey, roomCode: roomCode, fieldName: fieldName, fieldValue: fieldValue })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async pushMesTrialSummary(data) {
        var res = await fetch('/api/mes/push-summary', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async pushMesRoomDetail(data) {
        var res = await fetch('/api/mes/push-detail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async fetchMesAllRoomsDetail(roomCode, startDate, endDate) {
        var url = '/api/mes/all-rooms-detail';
        var params = [];
        if (roomCode && roomCode !== 'all') params.push('roomCode=' + encodeURIComponent(roomCode));
        if (startDate) params.push('startDate=' + encodeURIComponent(startDate));
        if (endDate) params.push('endDate=' + encodeURIComponent(endDate));
        if (params.length) url += '?' + params.join('&');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async pushMesAllRoomsDetail(data) {
        var res = await fetch('/api/mes/push-all-rooms-detail', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // ===== 员工基本资料 API =====
    async fetchEmpList(page, pageSize, keyword) {
        var url = '/api/emp-basic/list?page=' + (page || 1) + '&pageSize=' + (pageSize || 20) + '&keyword=' + encodeURIComponent(keyword || '');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async fetchAllEmpIds(keyword) {
        var url = '/api/emp-basic/all-ids?keyword=' + encodeURIComponent(keyword || '');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async fetchEmpNamesByIds(ids) {
        var res = await fetch('/api/emp-basic/names-by-ids', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: ids })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveyNotifyCustom(questionnaireId, userIds) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + questionnaireId + '/notify-custom', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds: userIds })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // ===== cweifugai_ry 人员 API =====
    async fetchCweifugaiRyList(page, pageSize, keyword) {
        var url = '/api/cweifugai-ry/list?page=' + (page || 1) + '&pageSize=' + (pageSize || 20) + '&keyword=' + encodeURIComponent(keyword || '');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async fetchAllCweifugaiRyIds(keyword) {
        var url = '/api/cweifugai-ry/all-ids?keyword=' + encodeURIComponent(keyword || '');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    // ===== 泗阳花名册人员选择器 API（供满意度调查推送弹窗使用）=====
    async fetchSyStaffPickerList(page, pageSize, keyword) {
        var url = '/api/sy-staff/picker-list?page=' + (page || 1) + '&pageSize=' + (pageSize || 20) + '&keyword=' + encodeURIComponent(keyword || '');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async fetchAllSyStaffPickerIds(keyword) {
        var url = '/api/sy-staff/picker-all-ids?keyword=' + encodeURIComponent(keyword || '');
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    // ===== 问卷推送人员管理 API =====
    async surveyGetNotifyUsers(questionnaireId) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + questionnaireId + '/notify-users');
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async surveySaveNotifyUsers(questionnaireId, userIds) {
        var res = await fetch(this.SURVEY_BASE + '/questionnaires/' + questionnaireId + '/notify-users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds: userIds })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // ===== WeekData Pages API (11-14栏目) =====
    WD_PAGES_BASE: '/api/pages',
    wdPageData: {},
    wdPageLoaded: {},

    async fetchWdPageData(pageKey) {
        if (this.wdPageLoaded[pageKey]) return this.wdPageData[pageKey];
        var res = await fetch(this.WD_PAGES_BASE + '/' + pageKey);
        var json = await res.json();
        if (!json.success) throw new Error(json.message || '加载失败');
        this.wdPageData[pageKey] = json.data;
        this.wdPageLoaded[pageKey] = true;
        return json.data;
    },

    async updateWdCell(pageKey, rowId, column, value) {
        var data = {};
        data[column] = value;
        var res = await fetch(this.WD_PAGES_BASE + '/' + pageKey + '/' + rowId, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message || '更新失败');
        this.wdPageLoaded[pageKey] = false;
        return json;
    },

    async addWdRow(pageKey) {
        var res = await fetch(this.WD_PAGES_BASE + '/' + pageKey + '/rows', { method: 'POST' });
        var json = await res.json();
        if (!json.success) throw new Error(json.message || '新增行失败');
        this.wdPageLoaded[pageKey] = false;
        return json.data;
    },

    async deleteWdRow(pageKey, rowId) {
        var res = await fetch(this.WD_PAGES_BASE + '/' + pageKey + '/rows/' + rowId, { method: 'DELETE' });
        var json = await res.json();
        if (!json.success) throw new Error(json.message || '删除失败');
        this.wdPageLoaded[pageKey] = false;
        return json;
    },

    // ===== 月薪资核算 API =====
    async fetchSalaryRecords() {
        var res = await fetch('/api/salary/records');
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async addSalaryRecord(rec) {
        var res = await fetch('/api/salary/records', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rec)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async updateSalaryField(id, field, value) {
        var res = await fetch('/api/salary/records/' + id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ field: field, value: value })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    downloadSalaryTemplate() {
        var a = document.createElement('a');
        a.href = '/api/salary/template';
        a.download = '月薪资核算_导入模版.xlsx';
        a.click();
    },

    async importSalaryExcel(file) {
        var fd = new FormData();
        fd.append('file', file);
        var res = await fetch('/api/salary/import', { method: 'POST', body: fd });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // ── 上岗证考试成绩 ──
    async uploadLicenseExamImage(file) {
        var fd = new FormData();
        fd.append('file', file);
        var res = await fetch('/api/license-exam/upload-parse', { method: 'POST', body: fd });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async saveLicenseExamScore(data) {
        var res = await fetch('/api/license-exam/records', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async fetchLicenseExamScores() {
        var res = await fetch('/api/license-exam/records');
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async deleteLicenseExamScore(id) {
        var res = await fetch('/api/license-exam/records/' + id, { method: 'DELETE' });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // ===== 泗阳花名册 API =====
    async fetchSyStaffRecords() {
        var res = await fetch('/api/sy-staff/records');
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async updateSyStaffField(id, field, value) {
        var res = await fetch('/api/sy-staff/records/' + id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ field: field, value: value })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    async importSyStaffExcel(file) {
        var fd = new FormData();
        fd.append('file', file);
        var res = await fetch('/api/sy-staff/import', { method: 'POST', body: fd });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    // ===== 薪资汇总表 APIs =====
    async fetchSalarySummarySheet(sheet, page, size) {
        var url = '/api/salary-summary/' + sheet + '?page=' + (page || 1) + '&size=' + (size || 200);
        var res = await fetch(url);
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json.data;
    },

    async updateSalarySummaryCell(sheet, id, field, value) {
        var res = await fetch('/api/salary-summary/' + sheet + '/' + id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ field: field, value: value })
        });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    },

    downloadSalarySummaryTemplate(sheet, pageName) {
        var a = document.createElement('a');
        a.href = '/api/salary-summary/' + sheet + '/template';
        a.download = '薪资汇总表_' + (pageName || sheet) + '_导入模版.xlsx';
        a.click();
    },

    async importSalarySummaryExcel(sheet, file) {
        var fd = new FormData();
        fd.append('file', file);
        var res = await fetch('/api/salary-summary/' + sheet + '/import', { method: 'POST', body: fd });
        var json = await res.json();
        if (!json.success) throw new Error(json.message);
        return json;
    }
};
