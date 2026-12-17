/** Giao diện theo quyền: "Chỉ xem" ẩn nút ghi, khoá ô nhập; "Nhân viên VP" ẩn nút xoá và doanh thu, lợi nhuận. Máy chủ mới là nơi chặn thật (portal-routes.ts). */

// Hàm gắn với nút thêm / sửa / xoá / gửi -> ẩn
const WRITE_BUTTONS = [
  "addBlankRevenueRow", "cpAdd", "cpSave", "cpRemove", "createAppendix", "openLiquidationForm", "saveLiquidation", "openOrderUpdate", "deleteAppendix", "openProductUpdate", "addCatalogStageRow", "addChecklistItem", "addOrderItem", "addProductToActiveProject",
  "addWorkTrackerTask", "assignExistingProjectToCustomer", "chooseCostImage", "clearCustomerLogo",
  "clearInspectorProductImage", "confirmChecklistTransition", "createBotScheduleNow", "createCustomer",
  "createKmGiftProject", "createNewProjectTask", "createNewStage", "createProjectForCustomer", "createVendorFromCost", "createVendorThenOrder",
  "deleteActiveCustomer", "deleteActiveProject", "deleteCatalogProduct", "deleteDelivery", "deleteOrder",
  "deleteProjectProduct", "deleteRevenueItem", "deleteStageById", "deleteVendor", "deleteVendorFile",
  "docExecCmd", "openOrderForm", "openOrderFromCosts", "openProductCreatorModal", "openUploadForm", "openVendorForm", "pickCccdImage", "pickCostFile", "promptBotReport",
  "recalculateProjectSla", "remindProjectTaskFromBtn", "removeCatalogStageRow", "removeCost", "removeOrderItem",
  "restoreDocOriginal", "runAiClassify", "saveActiveCatalogProduct", "saveAndCloseCustomerQuoteModal",
  "saveCostDetail", "saveDelivery", "saveDriveSettings", "saveOrder", "saveQuotationMeta", "saveVendor",
  "scanGroupHistory", "sendMentionNow", "setCostImage", "startOrderFromCosts", "startRenameProject",
  "submitNewCostItem", "toggleAllCostsInQuote", "syncAllDrive", "syncSingleAsset", "toggleCostCreator", "toggleCustProjCreator",
  "toggleCustomerCreator", "toggleKmGiftCreator", "toggleProjectProductPicker", "uploadVendorFile",
];

// Hàm gắn với ô nhập tự lưu -> khoá ô
const WRITE_FIELDS = [
  "changeOrderStage", "setCostPaidPercent", "setVendorFileStep", "setCostPaidAmount", "setCostPrice", "setCostVat", "editCostVendor", "assignTask", "cpEdit", "pickRevenueImage", "setCostAmount", "changeOrderStageOf", "changeProjectAdvancePercent", "getActiveCatalogProductObj", "handleCustomerLogoUpload", "linkVendorName", "renameAssetProject", "saveActiveCustomerMeta", "saveQuotationMeta",
  "setCostImage", "setVendorFileStatus", "toggleAllCostsInQuote", "toggleChecklistFromInput", "toggleCostInQuote",
  "updateActiveProjectProductOptions", "updateCatalogInspectorOpt", "updateCatalogInspectorShip",
  "updateCatalogStageField", "updateCostRow", "updateProjectContractCode", "updateProjectTaskProgress",
  "updateProjectVatInCustomerView", "updateRevenueRow", "updateWtTask", "uploadBankQrFile", "uploadCostFile",
  "uploadInspectorProductImage",
];

// Nút xoá -> ẩn với Nhân viên VP
const DELETE_BUTTONS = [
  "deleteAppendix", "cancelLiquidation",
  "deleteActiveCustomer", "deleteActiveProject", "deleteBotScheduleBtn", "deleteBotTargetBtn", "deleteCatalogProduct",
  "deleteDelivery", "deleteOrder", "deleteProjectProduct", "deleteRevenueItem", "deleteStageById", "deleteVendor",
  "deleteVendorFile", "removeCost",
];

export function renderReadOnlyScript(): string {
  const staffCss =
    DELETE_BUTTONS.map((fn) => `body.km-staff [onclick*="${fn}("]`).join(",") +
    ",body.km-staff .km-money{display:none !important;}";
  const hideCss = WRITE_BUTTONS.map((fn) => `body.km-readonly [onclick*="${fn}("]`).join(",") + "{display:none !important;}";
  const fieldSelector = WRITE_FIELDS.map((fn) => `[onchange*="${fn}("]`).join(",");
  return `
    function isReadOnlyUser() {
      return !!(window.__KM_PORTAL_USER && window.__KM_PORTAL_USER.role === 'viewer');
    }
    function isStaffUser() {
      return !!(window.__KM_PORTAL_USER && window.__KM_PORTAL_USER.role === 'lead');
    }
    function addRoleStyle(bodyClass, css) {
      document.body.classList.add(bodyClass);
      var style = document.createElement('style');
      style.textContent = css;
      document.head.appendChild(style);
    }
    function lockReadOnlyFields() {
      document.querySelectorAll(${JSON.stringify(fieldSelector)}).forEach(function(el) { if (!el.disabled) el.disabled = true; });
      document.querySelectorAll('[draggable="true"]').forEach(function(el) { el.setAttribute('draggable', 'false'); });
      var sheet = document.getElementById('doc-preview-sheet');
      if (sheet && sheet.getAttribute('contenteditable') !== 'false') sheet.setAttribute('contenteditable', 'false');
    }
    function applyReadOnlyMode() {
      if (isStaffUser() && !document.body.classList.contains('km-staff')) addRoleStyle('km-staff', ${JSON.stringify(staffCss)});
      if (!isReadOnlyUser() || document.body.classList.contains('km-readonly')) return;
      addRoleStyle('km-readonly', ${JSON.stringify(hideCss)});
      new MutationObserver(lockReadOnlyFields).observe(document.body, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['draggable', 'contenteditable']
      });
      lockReadOnlyFields();
    }
    // Lưới an toàn: thao tác nào còn sót cũng bị chặn ngay, kèm thông báo rõ ràng
    var nativeFetch = window.fetch.bind(window);
    window.fetch = function(url, opts) {
      var method = String((opts && opts.method) || 'GET').toUpperCase();
      if (isReadOnlyUser() && method !== 'GET' && String(url).indexOf('/portal/api/auth/') !== 0) {
        var msg = 'Tài khoản Chỉ xem không được thêm, sửa hoặc xoá';
        showToast(msg, true);
        return Promise.resolve(new Response(JSON.stringify({ ok: false, error: msg }), {
          status: 403, headers: { 'Content-Type': 'application/json' }
        }));
      }
      if (isStaffUser() && method === 'DELETE') {
        var denied = 'Chỉ Admin hoặc PM mới có quyền xoá';
        showToast(denied, true);
        return Promise.resolve(new Response(JSON.stringify({ ok: false, error: denied }), {
          status: 403, headers: { 'Content-Type': 'application/json' }
        }));
      }
      return nativeFetch(url, opts);
    };
`;
}
