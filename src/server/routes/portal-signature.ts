// Screen-only styling. The editable document sheet and print exports use their own typography.
const wave = Array.from({ length: 23 }, (_, i) =>
  `M0 ${186+2*i} C185 ${173-4*i},242 ${12+3*i},433 ${71+3*i} S625 ${184-6*i},747 ${12+5*i}`
).join(" ");
const motif = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 160" preserveAspectRatio="none"><path fill="none" stroke="#b29355" stroke-width=".9" opacity=".43" d="${wave}"/></svg>`);

export const signatureCss = `
@media screen {
  :root {
    --bg-canvas:#f8f7f3; --bg-sidebar:#20211f; --primary:#20211f; --btn-dark:#20211f;
    --border:#eae7df; --text-main:#262621; --text-muted:#706d65; --accent:#b38c42;
    --signature-banner:url("data:image/svg+xml,${motif}") right bottom / 54% 100% no-repeat,
      linear-gradient(105deg,#f0e9db,#faf7ef);
  }
  .sidebar { border:0; --border:#ffffff1a; --text-muted:#b5b4ad; --text-body:#cfcec7; --text-main:white }
  .brand-mark { filter:invert(1) }
  .sidebar .nav-list { padding:6px 8px; gap:3px; scrollbar-width:thin; scrollbar-color:#575751 transparent }
  .sidebar .nav-item { flex:none; padding:0 17px; border:0; border-radius:9px; font-weight:500; font-size:13px }
  .nav-item .nav-icon { opacity:.86 }
  .nav-icon .ic { width:18px; height:18px; stroke-width:1.6 }
  .sidebar .nav-item:hover { background:#ffffff0d; color:white }
  .sidebar .nav-item.active { background:#38362e; color:#f0d8a4; box-shadow:inset 2px 0 #caa766; font-weight:600 }
  .nav-group { padding-left:14px; font-size:10px }
  .sidebar-footer { background:transparent }
  .content-wrap { margin-inline:auto }
  .page-title, #cust-detail-title, #active-project-title {
    font-family:Georgia,"Times New Roman",serif; font-size:clamp(23px,2vw,31px); font-weight:400; letter-spacing:-.025em; line-height:1.2;
  }
  .card, .section, .kpi-card, .inset-panel, .kanban-col, .cust-logo-box, .cust-logo-box img { border-radius:12px }
  .card, .section { box-shadow:0 3px 10px #49320b04 }
  .btn, .input, .select, .textarea, .kp-pop, .kp-day, .kc { border-radius:8px }
  .badge { border-radius:6px }
  .btn.btn-del, .btn.btn-del:hover { color:var(--danger) }
  .btn.btn-del:hover { background:var(--danger-bg) }
  .segmented-tabs { padding:3px; gap:3px; border-radius:10px }
  .segmented-tabs .btn:is(.btn-soft,.btn-primary) { background:white; color:var(--text-main); box-shadow:var(--shadow-sm) }
  .panel .card-title { font-weight:600 }
  .panel th { text-transform:none; letter-spacing:0; font-weight:600; background-color:var(--bg-subtle) }
  .panel td { padding-block:10px; font-variant-numeric:tabular-nums }
  .panel tbody tr:hover { background-color:#fcfaf4 }
  .table-scroll { max-width:100% }
  .signature-hero, .card-header:has(#cust-detail-title), #panel-vendors .section:first-child > .section-head:first-child {
    background:var(--signature-banner); padding:20px 24px; border:0; border-radius:12px;
  }
  #active-project-title { font-size:clamp(27px,2.55vw,40px); overflow-wrap:anywhere }
  #active-project-meta { margin-top:8px !important }
  #project-detail-view > .card { background:transparent; border:none; box-shadow:none; overflow:visible }
  .detail-toolbar { background:transparent; padding:12px 0; border-bottom:1px solid var(--border-strong); margin-bottom:18px }
  .detail-toolbar .segmented-tabs { background:none; border:0; padding:0; gap:12px; border-radius:0; grid-auto-columns:max-content }
  .detail-toolbar .segmented-tabs .btn { padding:0 5px; border-radius:0; height:36px; background:none; box-shadow:none; color:var(--text-muted); border-bottom:2px solid transparent }
  .detail-toolbar .segmented-tabs .btn.btn-soft { color:var(--text-main); border-bottom-color:var(--accent) }
  #project-costs-view { padding:0 !important }
  #project-table-view { background:white; border-radius:12px }
  .kpi-grid { grid-template-columns:repeat(4,minmax(0,1fr)) }
  .km-staff .kpi-grid { grid-template-columns:repeat(auto-fit,minmax(min(100%,225px),1fr)) }
  .kpi-card { position:relative; padding:17px; gap:5px; min-height:126px }
  .kpi-label { white-space:normal; flex-wrap:wrap; font-weight:500; color:#625f56 }
  .kpi-val { font-weight:600; font-size:clamp(19px,1.7vw,26px); overflow-wrap:anywhere; white-space:normal }
  .kpi-card:has(.profit-amount) { background:#233f37; border-color:#233f37; --text-muted:#dbe6de }
  .kpi-card:has(.profit-amount) :is(.kpi-label,label,.profit-amount) { color:white !important }
  .kpi-card:has(.profit-amount.loss) { background:#67302d; border-color:#67302d }
  .margin-ring {
    flex:none; display:grid; place-items:center; width:46px; height:46px; border-radius:50%;
    background:conic-gradient(#efd395 var(--pct,0%),#ffffff29 0); font-size:11px; color:#ffe4aa;
  }
  .margin-ring[hidden] { display:none }
  /* Dải thẻ tổng quan khách hàng: một khung bo tròn chung, các thẻ bên trong vuông góc, vạch ngăn thẳng */
  .kpi-grid.cust-kpis { border-radius:12px; overflow:hidden; background:var(--bg-surface) }
  .kpi-grid.cust-kpis .kpi-card { border-radius:0 }
  .margin-ring span { display:grid; place-items:center; min-width:38px; height:38px; border-radius:50%; background:#233f37 }
  .loss + .margin-ring span { background:#67302d }
  .profit-row { display:flex; align-items:center; justify-content:space-between; gap:5px; flex-wrap:wrap }
  .doc-panel { background:white }
  .doc-toolbar { flex-wrap:wrap }
  .print-options { position:relative }
  .print-options summary.btn { list-style:none; cursor:pointer; background:#20211f; color:white; border:0 }
  .print-options summary.btn:hover { background:#373831 }
  .project-kicker { display:flex; gap:12px; align-items:center; margin-bottom:8px }
  #project-unit { color:#846637; font-size:11px; font-weight:600; letter-spacing:1px; text-transform:uppercase }
  #project-status { background:#e8efe9; color:#325d4c }
  .kpi-label .ic { float:right; color:#927238; width:18px; height:18px }
  .print-options summary::-webkit-details-marker { display:none }
  .print-options > div { position:absolute; top:calc(100% + 5px); right:0; z-index:24; background:white; padding:6px;
    border:1px solid var(--border); border-radius:10px; box-shadow:0 12px 36px #1a181423; width:214px }
  .print-options .btn { width:100%; justify-content:flex-start; border:none; background:white }
  .print-options .btn:hover { background:var(--aux-muted) }
  @media (max-width:1180px) {
    .kpi-grid { grid-template-columns:repeat(2,minmax(0,1fr)) }
  }
  @media (max-width:760px) {
    .content-wrap { padding:14px 12px 32px }
    .topbar { padding:10px 12px; height:auto; flex-wrap:wrap; gap:8px }
    .detail-toolbar .segmented-tabs { display:flex; width:100%; gap:4px; justify-content:space-between }
    .detail-toolbar .segmented-tabs .btn { min-width:0; flex:1 1 auto; white-space:normal; font-size:11px; padding:0 2px; line-height:1.3 }
    .detail-toolbar .ic { display:none }
    .topbar-left { flex-basis:100% }
    .page-title { font-size:21px; white-space:normal }
    .signature-hero > div:last-child { flex-wrap:wrap; max-width:100% }
    .kpi-card .kpi-val { font-size:clamp(15px,4.1vw,20px) !important }
    .kpi-label .ic { display:none }
    .topbar-actions { max-width:100%; flex-wrap:wrap }
    .signature-hero { padding:16px; background-size:55% 48%, cover }
    .signature-hero > div:first-child { flex-basis:100% !important }
    .print-options > div { left:0; right:auto }
    .kpi-grid { gap:8px }
    .kpi-card { padding:11px; min-height:108px }
    .kpi-val { font-size:clamp(15px,4.1vw,20px) }
    .doc-panel-head,.section-actions,.card-header,.detail-toolbar { flex-wrap:wrap; max-width:100% }
    .doc-panel-meta { min-width:100% }
    .card-header,.card-body,.section { padding:14px }
    .cust-info { grid-template-columns:1fr }
    .cust-fields { grid-template-columns:repeat(2,minmax(0,1fr)) }
    .quote-meta-grid { grid-template-columns:1fr }
    .quote-meta-grid .span-2 { grid-column:auto }
  }
  @media (prefers-reduced-motion:reduce) {
    .sidebar,.main-area,.sidebar .brand-text,.sidebar .nav-label { transition:none }
  }
}
`;
