import { KM_LOGO_DATA_URL } from "./km-logo-data.js";
import { renderStaticFetchInterceptorScript } from "./portal-static-mock.js";

import { PROJECT_COSTS_SCRIPT } from "./portal-project-costs-ui.js";
import { CONFIRM_IMAGE_SCRIPT } from "./portal-confirm-image-ui.js";
import { CONTRACT_CHANGES_SCRIPT } from "./portal-contract-changes-ui.js";
import { CUSTOMER_PAYMENTS_SCRIPT } from "./portal-customer-payments-ui.js";
import { VENDOR_ORDER_SCRIPT } from "./portal-vendor-orders-ui.js";
import { FREELANCER_DOCS_SCRIPT } from "./portal-freelancer-docs-ui.js";
import { VENDOR_PANEL_HTML, VENDOR_SCRIPT } from "./portal-vendors-ui.js";
import { renderReadOnlyScript } from "./portal-readonly-ui.js";

export function renderPortalHtml(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Khởi Minh Workspace // Điều Phối Dự Án & Google Drive AI</title>
  <link rel="icon" type="image/png" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIgAAACICAYAAAA8uqNSAAAJ1klEQVR42u2d26slRxXGf305Y2ZMnHESZxzDaATxEhKSPBgwD0bwwSAGr6B5CiSKL0EUAhIvYFAQIRBQvIAGhKgPYkDiiz4JAQPihQnqPxBxMmMymTnOJGfOPrt3+dDVnJpmd3d1d/Xu3md/H2z2Oburu1dXfb1qVa2qtSLgBeAksAAiBAEMEAPnU+BtwE2qE2EJkhSYWcYYaRDB0SARsJfaPwpiiCACDheitKbAwjKpjLiCSMaeIwRQ7RW/ZwOSIV52oI4gcYebJGrbUYgzGNIKzREDTwDP2zLFb3PgIeBjls2Jc+wM8G3nN6H9C7awg4bv2/+Nc2wPeAR4xda3CXDPok3vAR512vIanHW6B2NPMMB9FRf9rj2+Vyr/rNo4CE46dbpw2uV14E0D3fO+UlsW93yprou5wWqD1NEWc+BwRflDtow0SD8NcqymzDFLlCiQBknti35Dmy7G7WoyK8zcMZIWNUOjbGBj6iAjduqcGiN17pQNgbo2rSVI37ch6Sm08TTaogpyLwLJ6ytLFGJY2XCdqKKcaSGL6Wukhppoma/grcsmJK8J9CyzmjKzkqYeSpZBCbIA7gAe7Dg7GwFPAi/WqNLi9wftvRbObzHwJ+AZD1Vc9OXHgccqtMiTwL89ZHkC+KDTBXTRIMbaeMkSTfAG4A/ArlO28Jl8CfgzsGVtiu8BH7JEiu33FvALO0JKfF+udCDtcRvwlR7X+I0lSNSgzh8APrLk+I0dCPJoRZlfW4I0yXIn8P6BbZQ7K47duESWu5eU+0vb7nCoLmbXvklZS1vEOGN+H2zb+8ztsxTflzuo96v2XOMQp40sr9nrZD3tr6hGA5VntwuNudcgS1EvO1PoYoqHTDsYq8bDUCsbqWnpWdKOs8BpBUGiFm94MvCMZ1xBpqhBFmO/46kQpKthaQKO8aeCIUdUi4CzqpMhSDJRuYa0HeKB625r3QlSaIarwHPUT7ZFwIXQw7WRNEcM/BH4pTMj3TST+lZyn9YyX8zXgYtLRjEvOPdca4Kcqxh11FXyuhPkb8BTLc47ATy+RFvMgR8DV1Yx/zGWKo+AI6WxfJu1KOuIw44BPPeYan9zTZnjVguXh+/ZUPU1lpGaHUBjtE6TzB0tMDVfzMoI4o7fY8b3jMYeBuJU5J0sQhJk7rB6Z+Tn2rOyzDxtnCuiwnAEiZz+8S779/tGWgRd3O+UlcV35HBaC7aHI0ihnj8A/L3nutZQ8wSfsZ8+JBMGMFKntLfGiBjTI8iUKlkNPlENMpUGkgaRBlGDrxNBMvIV15A7j64beZi766FJIscVfkR0GIYgxaKU58hXeAHcD/w0wOIZOszFpMCvgK96LK0rCPIO8mWKqTaxD6dBdoDz9u8LIz/XFUcWHxwSFYYniLuyaYvx97BGLRxkIsiKRzFjO+FM6eNTTgiwg18QQQRBBBFEEEEEEUQQQQQRRBBBBBFEEEEEEQQRRBBBBBFEEEEEEUQQQQQRRBBBBBFEEEQQgamHoHKDv5oDGLxu2UuYetR1sQUj2WSCGPItkZu0zWCH/XDhPnh1kwmSAreQh4aq0yD/xT9G+tS774+SZ4ryTSxw1Dl39EB/6Yor62bgnx4BaO4F/tombcWECXKr/cgGaREndZNCcYeM1b4RRqrZsGD+IWO1rwVBTM0nRGCXaIWy1O3TNR3CYMwHiHpcvDTZGPWSdiRVxP4O/rRiR38XoUxPWbY6Ppd7jajiuwlHPYezXXF9i65ny4lu0KdeOj3MNnn8j7ljRKalmCBxScC2YaN8G+VihSyXaB945lzHjFMFqX9vZckCdymFHLvsB/xtepFeIY+PUs5Zd6mL0XiWPPCsq8oS8jijzyyJsXEdeYD6csC6GXkqLMiD6r63h6r9h62MJnvkCHmyv7IsV1tGe47JkwsvI+blNRxJHXbI7j7jLvuhuXDa9tPkeQIzJ0NVBJzrokGu2k/TZM/zK4hU+Dr7cdH6jjS2AwbQYeQ0sDtjGqk+SXujnmp2ESCZcagwmGYNc9uMmljZeKQI7VthpqcsJmC4zGiF8VqjgRMFmVXNg0xpnsKMfP6UnmUSmbeTkiHDQHFOTQdZXEM7azm8HSoNW19ZTAe/VOpkw+xSL50IUli8XwMedmKSDlGpnwDO1Phiit9/QO4MKydWfhr4Zk2Uw+L824DfDUT2QpafA9/ykOUO4LdLGnVGnmb9rIfDr7jWU+T+rHJi5Z8B3/GI/thLg7yFPPDs0MM0H9xcIcvJFvcZ+llCyNJWy1XVy4lVdDF7Th62oTSIr4E7K8lSfO+1dKQNqUFmHWVxNUhbzJz8d0mHeuk9zPXJB7eKfDNlWeIO8xHxQATpK4vpMV0QOdfqWi/BvbnGsjZqWO+6WJM1sW1Ts8YHMcZ76KyXyQFaKK0F3YEI4maY/oZ96+4FHnOOFeryZeDz5P6AU+QZIaaUYcG1gb4A/MeRv2mx8ePA3c4ziyClSZmXyD2a7nVNqeJfA55l36H3k4muHsvs8PflFud8cYITb5PqYracLub6mm7ojeTOvmMT77OPkjsdfecetkBdTJMmyTz8MBkdZvRGTCFvPIbd2UHdypEirAMSZ/p84ZEnJxJBNguv4jc1PncmykSQA47IaaMfAf/zGB0VDrm7Qg3VRRDWYj7mgbFSw4og64E53XL2qYtBE5preWNT2kRUzC7O1dbSIJBvRVi2iegmJS2WBomAfwE/dLy7hdv5grQIXXxdTzujmKZU8wvg48DbQ/i40oGs7jPAIw1eUuWq9XMczoEv025X3C2WIL0jFqUDjuGTDQgvtSocJ99p6OsXOrQuRqrWWRDMLzT3IIgJ7RdSYwkiiCCCCCKIIIIIIogggggiiCCCCIIIIogggggiiCCCCCKIIIIIIogggggiCCKIIIIIIogggggiiCCCCCKIIIIIIoggiCCCCCKIIIIIIogggggiiCACGxZeMWY/cTHsJzCOG+KSNcXojJxr05AwuepacUOo6bLsVecnHhkWmhILNskSTUiWcr2kDW1aS5DLXJvXpYg5tkN1Ks42eWAu1cTS2va8VlVWgx3P8y81HJu3TEW6DLuesmxTHXfsYiBZdira9HIbghTs+zB5st+UayMl314qV3yfBj5l2bmgOZbniZq35n7gPTXXKmR5Z4UstwKfdGRfdn4GvKvmjf0seZo1n5x1GXnYyT6yvLtGls8B51vIcrpClttLshT1eE+V5onIU36fmlBiQYHJxGg9l3bIG1uVH9Z0iIGa9MxZG0KWpCb0JAHy5vrKUmdfDC1L5b3TgCOcqG9U34CjqxCyJCvOJzxJWQor1ig0trAk1a1JycM2B02EJ3BQ0qFtpdZIzZzMDIJQzI2c/z/KRqmrUrNNXQAAAABJRU5ErkJggg==">
  <link rel="apple-touch-icon" href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIgAAACICAYAAAA8uqNSAAAJ1klEQVR42u2d26slRxXGf305Y2ZMnHESZxzDaATxEhKSPBgwD0bwwSAGr6B5CiSKL0EUAhIvYFAQIRBQvIAGhKgPYkDiiz4JAQPihQnqPxBxMmMymTnOJGfOPrt3+dDVnJpmd3d1d/Xu3md/H2z2Oburu1dXfb1qVa2qtSLgBeAksAAiBAEMEAPnU+BtwE2qE2EJkhSYWcYYaRDB0SARsJfaPwpiiCACDheitKbAwjKpjLiCSMaeIwRQ7RW/ZwOSIV52oI4gcYebJGrbUYgzGNIKzREDTwDP2zLFb3PgIeBjls2Jc+wM8G3nN6H9C7awg4bv2/+Nc2wPeAR4xda3CXDPok3vAR512vIanHW6B2NPMMB9FRf9rj2+Vyr/rNo4CE46dbpw2uV14E0D3fO+UlsW93yprou5wWqD1NEWc+BwRflDtow0SD8NcqymzDFLlCiQBknti35Dmy7G7WoyK8zcMZIWNUOjbGBj6iAjduqcGiN17pQNgbo2rSVI37ch6Sm08TTaogpyLwLJ6ytLFGJY2XCdqKKcaSGL6Wukhppoma/grcsmJK8J9CyzmjKzkqYeSpZBCbIA7gAe7Dg7GwFPAi/WqNLi9wftvRbObzHwJ+AZD1Vc9OXHgccqtMiTwL89ZHkC+KDTBXTRIMbaeMkSTfAG4A/ArlO28Jl8CfgzsGVtiu8BH7JEiu33FvALO0JKfF+udCDtcRvwlR7X+I0lSNSgzh8APrLk+I0dCPJoRZlfW4I0yXIn8P6BbZQ7K47duESWu5eU+0vb7nCoLmbXvklZS1vEOGN+H2zb+8ztsxTflzuo96v2XOMQp40sr9nrZD3tr6hGA5VntwuNudcgS1EvO1PoYoqHTDsYq8bDUCsbqWnpWdKOs8BpBUGiFm94MvCMZ1xBpqhBFmO/46kQpKthaQKO8aeCIUdUi4CzqpMhSDJRuYa0HeKB625r3QlSaIarwHPUT7ZFwIXQw7WRNEcM/BH4pTMj3TST+lZyn9YyX8zXgYtLRjEvOPdca4Kcqxh11FXyuhPkb8BTLc47ATy+RFvMgR8DV1Yx/zGWKo+AI6WxfJu1KOuIw44BPPeYan9zTZnjVguXh+/ZUPU1lpGaHUBjtE6TzB0tMDVfzMoI4o7fY8b3jMYeBuJU5J0sQhJk7rB6Z+Tn2rOyzDxtnCuiwnAEiZz+8S779/tGWgRd3O+UlcV35HBaC7aHI0ihnj8A/L3nutZQ8wSfsZ8+JBMGMFKntLfGiBjTI8iUKlkNPlENMpUGkgaRBlGDrxNBMvIV15A7j64beZi766FJIscVfkR0GIYgxaKU58hXeAHcD/w0wOIZOszFpMCvgK96LK0rCPIO8mWKqTaxD6dBdoDz9u8LIz/XFUcWHxwSFYYniLuyaYvx97BGLRxkIsiKRzFjO+FM6eNTTgiwg18QQQRBBBFEEEEEEUQQQQQRRBBBBBFEEEEEEQQRRBBBBBFEEEEEEUQQQQQRRBBBBBFEEEQQgamHoHKDv5oDGLxu2UuYetR1sQUj2WSCGPItkZu0zWCH/XDhPnh1kwmSAreQh4aq0yD/xT9G+tS774+SZ4ryTSxw1Dl39EB/6Yor62bgnx4BaO4F/tombcWECXKr/cgGaREndZNCcYeM1b4RRqrZsGD+IWO1rwVBTM0nRGCXaIWy1O3TNR3CYMwHiHpcvDTZGPWSdiRVxP4O/rRiR38XoUxPWbY6Ppd7jajiuwlHPYezXXF9i65ny4lu0KdeOj3MNnn8j7ljRKalmCBxScC2YaN8G+VihSyXaB945lzHjFMFqX9vZckCdymFHLvsB/xtepFeIY+PUs5Zd6mL0XiWPPCsq8oS8jijzyyJsXEdeYD6csC6GXkqLMiD6r63h6r9h62MJnvkCHmyv7IsV1tGe47JkwsvI+blNRxJHXbI7j7jLvuhuXDa9tPkeQIzJ0NVBJzrokGu2k/TZM/zK4hU+Dr7cdH6jjS2AwbQYeQ0sDtjGqk+SXujnmp2ESCZcagwmGYNc9uMmljZeKQI7VthpqcsJmC4zGiF8VqjgRMFmVXNg0xpnsKMfP6UnmUSmbeTkiHDQHFOTQdZXEM7azm8HSoNW19ZTAe/VOpkw+xSL50IUli8XwMedmKSDlGpnwDO1Phiit9/QO4MKydWfhr4Zk2Uw+L824DfDUT2QpafA9/ykOUO4LdLGnVGnmb9rIfDr7jWU+T+rHJi5Z8B3/GI/thLg7yFPPDs0MM0H9xcIcvJFvcZ+llCyNJWy1XVy4lVdDF7Th62oTSIr4E7K8lSfO+1dKQNqUFmHWVxNUhbzJz8d0mHeuk9zPXJB7eKfDNlWeIO8xHxQATpK4vpMV0QOdfqWi/BvbnGsjZqWO+6WJM1sW1Ts8YHMcZ76KyXyQFaKK0F3YEI4maY/oZ96+4FHnOOFeryZeDz5P6AU+QZIaaUYcG1gb4A/MeRv2mx8ePA3c4ziyClSZmXyD2a7nVNqeJfA55l36H3k4muHsvs8PflFud8cYITb5PqYracLub6mm7ojeTOvmMT77OPkjsdfecetkBdTJMmyTz8MBkdZvRGTCFvPIbd2UHdypEirAMSZ/p84ZEnJxJBNguv4jc1PncmykSQA47IaaMfAf/zGB0VDrm7Qg3VRRDWYj7mgbFSw4og64E53XL2qYtBE5preWNT2kRUzC7O1dbSIJBvRVi2iegmJS2WBomAfwE/dLy7hdv5grQIXXxdTzujmKZU8wvg48DbQ/i40oGs7jPAIw1eUuWq9XMczoEv025X3C2WIL0jFqUDjuGTDQgvtSocJ99p6OsXOrQuRqrWWRDMLzT3IIgJ7RdSYwkiiCCCCCKIIIIIIogggggiiCCCCIIIIogggggiiCCCCCKIIIIIIogggggiCCKIIIIIIogggggiiCCCCCKIIIIIIoggiCCCCCKIIIIIIogggggiiCACGxZeMWY/cTHsJzCOG+KSNcXojJxr05AwuepacUOo6bLsVecnHhkWmhILNskSTUiWcr2kDW1aS5DLXJvXpYg5tkN1Ks42eWAu1cTS2va8VlVWgx3P8y81HJu3TEW6DLuesmxTHXfsYiBZdira9HIbghTs+zB5st+UayMl314qV3yfBj5l2bmgOZbniZq35n7gPTXXKmR5Z4UstwKfdGRfdn4GvKvmjf0seZo1n5x1GXnYyT6yvLtGls8B51vIcrpClttLshT1eE+V5onIU36fmlBiQYHJxGg9l3bIG1uVH9Z0iIGa9MxZG0KWpCb0JAHy5vrKUmdfDC1L5b3TgCOcqG9U34CjqxCyJCvOJzxJWQor1ig0trAk1a1JycM2B02EJ3BQ0qFtpdZIzZzMDIJQzI2c/z/KRqmrUrNNXQAAAABJRU5ErkJggg==">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap&subset=vietnamese" rel="stylesheet">
  <style>
    :root {
      /* Bảng màu trung tính ấm: nền kem, chữ than, nhấn vàng Khởi Minh */
      --bg-canvas: #F6F5F2;
      --bg-surface: #FFFFFF;
      --bg-subtle: #FAF9F6;
      --bg-sidebar: #FFFFFF;

      --primary: #1A1814;
      --primary-hover: #34302A;
      --btn-dark: #4D4943;
      --btn-dark-hover: #3A3732;
      --primary-ring: rgba(201, 149, 27, 0.35);
      --accent: #C9951B;
      --accent-soft: #FBF3DC;

      --aux-tint: #F2F0EB;
      --aux-tint-border: #E0DCD3;
      --aux-tint-hover: #E8E5DD;
      --aux-muted: #F2F0EB;
      --border: #E6E3DC;
      --border-strong: #D5D1C7;
      --border-input: #D5D1C7;

      --text-main: #1F1D1A;
      --text-body: #3F3B35;
      --text-muted: #77726A;
      --success: #2F7A4F;
      --success-bg: #EDF6F0;
      --warn: #A8660C;
      --warn-bg: #FBF3DC;
      --danger: #B4332B;
      --danger-bg: #FBEFED;

      --radius-lg: 12px;
      --radius-md: 8px;
      --radius-sm: 6px;
      --shadow-sm: 0 1px 2px rgba(43, 40, 35, 0.05);
      --shadow-md: 0 4px 14px rgba(43, 40, 35, 0.07);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    ::selection {
      background: #F3E3AE;
      color: #2B2823;
    }

    html {
      scrollbar-color: #D5D1C7 transparent;
      scrollbar-width: thin;
    }
    ::-webkit-scrollbar { width: 7px; height: 7px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #D5D1C7; border-radius: 999px; }
    ::-webkit-scrollbar-thumb:hover { background: #A8A296; }

    body {
      font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
      background: var(--bg-canvas);
      color: var(--text-main);
      line-height: 1.5;
      caret-color: var(--primary);
      font-feature-settings: "cv11", "ss01", "tnum";
      -webkit-font-smoothing: antialiased;
    }

    /* Scoped document preview reset: chỉ áp dụng Times New Roman & chuẩn lề hành chính bên trong tờ chứng từ */
    #doc-preview-sheet,
    #doc-preview-sheet * {
      font-family: 'Times New Roman', Times, serif !important;
      letter-spacing: normal !important;
      font-feature-settings: normal !important;
    }
    #doc-preview-sheet table {
      width: 100%;
      border-collapse: collapse;
      margin: 6px 0;
    }
    #doc-preview-sheet th {
      text-transform: none;
      color: #000 !important;
      font-size: inherit;
      letter-spacing: normal;
      line-height: 1.35;
    }
    #doc-preview-sheet td {
      color: #000 !important;
      font-size: inherit;
      line-height: 1.4;
    }
    #doc-preview-sheet p {
      margin: 4px 0;
    }
    @media (max-width: 900px) {
      #doc-preview-sheet { padding: 36px 22px !important; }
    }

    /* KHỐI NỘI DUNG THỐNG NHẤT (cùng cấp = cùng giao diện) */
    .section { margin-bottom:20px; padding:14px 16px; background:var(--bg-surface); border:1px solid var(--border); border-radius:var(--radius-lg); }
    .section-head { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:12px; }
    .section-title { font-size:14px; font-weight:700; color:var(--text-main); }
    .section-hint { font-size:12px; color:var(--text-muted); font-weight:500; margin-top:2px; }
    .section-actions { display:flex; gap:6px; flex-wrap:wrap; align-items:center; }
    .section .table-scroll { background:var(--bg-surface); border:1px solid var(--border); border-radius:var(--radius-md); }

    /* LAYOUT SHELL */
    .app-shell {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: 252px;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      bottom: 0;
      left: 0;
      z-index: 40;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .brand {
      height: 62px;
      padding: 0 18px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 11px;
      flex-shrink: 0;
    }

    .brand-mark {
      width: 34px;
      height: 34px;
      object-fit: contain;
      flex-shrink: 0;
    }

    .brand-title {
      font-size: 14.5px;
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: -0.02em;
      line-height: 1.25;
      white-space: nowrap;
    }

    .brand-sub {
      font-size: 11.5px;
      color: var(--text-muted);
      line-height: 1.25;
      white-space: nowrap;
    }

    .nav-list {
      padding: 12px 10px;
      display: flex;
      flex-direction: column;
      gap: 3px;
      flex: 1;
      overflow-y: auto;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      height: 38px;
      padding: 0 12px;
      border-radius: var(--radius-md);
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-body);
      font-family: inherit;
      font-size: 13.5px;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      transition: background 0.15s, color 0.15s, border-color 0.15s;
      width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .nav-item:hover {
      background: var(--aux-muted);
      color: var(--text-main);
    }

    .nav-item.active {
      background: var(--aux-tint);
      border-color: var(--aux-tint-border);
      color: var(--primary);
    }

    .nav-icon {
      width: 18px;
      text-align: center;
      font-size: 14px;
      flex-shrink: 0;
    }

    .sidebar-footer {
      padding: 12px 14px;
      border-top: 1px solid var(--border);
      background: var(--bg-subtle);
      font-size: 12px;
      display: flex;
      flex-direction: column;
      gap: 7px;
      flex-shrink: 0;
    }

    .status-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      color: var(--text-muted);
      white-space: nowrap;
    }
    .status-line strong {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-body);
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      margin-right: 6px;
      background: #9CA3AF;
      flex-shrink: 0;
    }
    .dot.on { background: #10B981; }
    .dot.warn { background: #F59E0B; }

    /* MAIN CONTENT */
    .main-area {
      flex: 1;
      margin-left: 252px;
      min-width: 0;
      max-width: 100%;
      overflow-x: hidden;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      height: 62px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      padding: 0 26px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 30;
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
      flex: 1;
    }

    .menu-toggle {
      display: none;
      border: 1px solid var(--border);
      background: var(--bg-surface);
      border-radius: var(--radius-md);
      padding: 6px 10px;
      font-size: 16px;
      cursor: pointer;
      flex-shrink: 0;
    }

    .page-title {
      font-size: 17px;
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: -0.02em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .content-wrap {
      padding: 22px 26px 48px;
      max-width: 1480px;
      width: 100%;
    }

    /* PANELS & CARDS */
    .panel { display: none; }
    .panel.active { display: block; }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 18px;
    }

    .kpi-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 104px;
      min-width: 0;
    }

    .kpi-label {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .kpi-val {
      font-size: clamp(18px, 1.55vw, 23px);
      font-weight: 800;
      color: var(--text-main);
      font-variant-numeric: tabular-nums;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
      line-height: 1.25;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .kpi-sub {
      font-size: 11.5px;
      color: var(--text-muted);
      margin-top: 6px;
      font-weight: 500;
      line-height: 1.4;
      white-space: normal;
    }

    .card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      margin-bottom: 18px;
      min-width: 0;
      max-width: 100%;
    }

    .card-header {
      padding: 15px 20px;
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: var(--bg-surface);
    }

    .card-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--text-main);
      letter-spacing: -0.015em;
      line-height: 1.35;
    }

    .card-body {
      padding: 18px 20px;
    }

    /* SUBTLE INSET PANELS (Quote Config, Creators, Bot Schedule) */
    .inset-panel {
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px 18px;
    }

    /* SEGMENTED VIEW BAR FOR PROJECT DETAIL */
    .detail-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 10px 20px;
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border);
    }
    .segmented-tabs {
      display: inline-grid;
      grid-auto-flow: column;
      grid-auto-columns: 1fr; /* mọi nút rộng bằng nút dài nhất */
      align-items: center;
      gap: 4px;
      background: var(--aux-muted);
      padding: 3px;
      border-radius: 9px;
      border: 1px solid var(--border);
      flex-wrap: nowrap;
      overflow-x: auto;
      max-width: 100%;
    }
    .segmented-tabs .btn {
      border-color: transparent;
      background: transparent;
      color: var(--text-body);
      height: 30px;
      padding: 0 11px;
      font-size: 12.5px;
      border-radius: 6px;
    }
    .segmented-tabs .btn:hover {
      background: rgba(255, 255, 255, 0.7);
      color: var(--text-main);
    }
    .segmented-tabs .btn.btn-soft, .segmented-tabs .btn.btn-primary {
      background: var(--btn-dark);
      color: #fff;
      border-color: var(--btn-dark);
    }

    /* DETERMINISTIC QUOTE META GRID (No jagged 5+4 orphan rows) */
    .quote-meta-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px 14px;
      align-items: end;
      margin-bottom: 14px;
    }
    .quote-meta-grid .span-2 {
      grid-column: span 2;
    }
    .quote-pay-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      padding-top: 14px;
      border-top: 1px dashed var(--border-strong);
      align-items: stretch;
    }

    /* CONTROLS: BUTTONS & INPUTS */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      height: 36px;
      padding: 0 13px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-input);
      background: var(--bg-surface);
      color: var(--text-main);
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, color 0.15s;
      white-space: nowrap;
      flex-shrink: 0;
      text-decoration: none;
      line-height: 1;
    }

    .btn:hover { background: var(--aux-muted); border-color: var(--border-strong); }
    .btn:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--primary-ring); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }

    .btn-primary {
      background: var(--btn-dark);
      border-color: var(--btn-dark);
      color: #fff;
    }
    .btn-primary:hover { background: var(--btn-dark-hover); border-color: var(--btn-dark-hover); }

    .btn-soft {
      background: var(--aux-tint);
      border-color: var(--aux-tint-border);
      color: var(--primary);
    }
    .btn-soft:hover { background: var(--aux-tint-hover); border-color: #CFC9BA; }

    .btn-sm {
      height: 31px;
      padding: 0 10px;
      font-size: 12px;
    }

    .input, .select, .textarea {
      height: 36px;
      padding: 0 11px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-input);
      background: var(--bg-surface);
      color: var(--text-main);
      font-family: inherit;
      font-size: 13px;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    .field .input, .field .select, .field .textarea, .textarea {
      width: 100%;
    }

    .textarea {
      height: auto;
      min-height: 64px;
      padding: 9px 11px;
      resize: vertical;
      line-height: 1.45;
    }

    .input:focus, .select:focus, .textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px var(--primary-ring);
    }

    .select {
      appearance: none;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 10px center;
      padding-right: 28px;
      text-overflow: ellipsis;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      align-items: start;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 5px;
      min-width: 0;
    }

    .field label {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-body);
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* TABLES */
    .table-scroll {
      overflow-x: auto;
      width: 100%;
      -webkit-overflow-scrolling: touch;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      font-variant-numeric: tabular-nums;
    }

    th {
      background: var(--bg-subtle);
      color: var(--text-muted);
      font-weight: 700;
      font-size: 11.5px;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      text-align: center;
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
      white-space: nowrap;
    }

    td {
      padding: 10px 12px;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
      color: var(--text-body);
    }

    tbody tr:last-child td {
      border-bottom: none;
    }

    tr:hover td {
      background: #F9FAFB;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      background: var(--aux-tint);
      color: var(--primary);
      white-space: nowrap;
      line-height: 1.25;
    }
    .badge.done { background: var(--success-bg); color: var(--success); }
    .badge.warn { background: var(--warn-bg); color: var(--warn); }
    .badge.err { background: var(--danger-bg); color: var(--danger); }
    .badge.muted { background: var(--aux-muted); color: var(--text-muted); }

    /* WORK TRACKER GANTT */
    #project-costs-tbody div[id^="cost-vendor-"] { padding-left: 7px; }
    .cost-vendor-name { padding:4px 6px 4px 7px; cursor:text; white-space:normal; overflow-wrap:anywhere; border:1px solid transparent; border-radius:6px; }
    .cost-vendor-name:hover { border-color:var(--border-input); background:var(--bg-surface); }
    /* Bảng chi phí: ô nhập hiện như chữ, khung chỉ hiện khi rê chuột / đang sửa */
    #project-costs-tbody input, #project-costs-tbody select { border:1px solid transparent !important; background-color:transparent; box-shadow:none; }
    #project-costs-tbody input:hover, #project-costs-tbody select:hover,
    #project-costs-tbody input:focus, #project-costs-tbody select:focus { border-color:var(--border-input) !important; background-color:var(--bg-surface); outline:none; }
    #project-costs-tbody input[type="number"] { -moz-appearance:textfield; appearance:textfield; }
    #project-costs-tbody input[type="number"]::-webkit-inner-spin-button, #project-costs-tbody input[type="number"]::-webkit-outer-spin-button { -webkit-appearance:none; margin:0; }
    #project-costs-tbody select[title="VAT chi phí"] { width:auto !important; margin-left:auto !important; color:var(--text-muted); }
    .wt-cell-input {
      width: 100%;
      border: 1px solid transparent;
      background: transparent;
      font-family: inherit;
      font-size: 13px;
      padding: 4px 6px;
      border-radius: 6px;
      color: var(--text-main);
    }
    .wt-cell-input:hover, .wt-cell-input:focus {
      border-color: var(--border-input);
      background: var(--bg-surface);
      outline: none;
    }
    .gantt-day {
      min-width: 24px;
      width: 24px;
      height: 28px;
      padding: 0 !important;
      text-align: center;
      border-left: 1px solid #F2F0EB;
      position: relative;
    }
    .gantt-day.today {
      background: #F2F0EB;
      border-left: 3px solid var(--accent);
    }
    .gantt-bar {
      height: 16px;
      width: 100%;
      border-radius: 3px;
      opacity: 0.9;
    }

    .member-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .member-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 10px;
      border-radius: 999px;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      font-size: 12px;
      font-weight: 600;
    }
    .member-swatch {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    /* KANBAN DRAG & DROP */
    .kanban-board {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      padding: 20px;
    }
    .kanban-col {
      background: var(--bg-canvas);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 12px;
      min-height: 260px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: border-color 0.15s, background 0.15s;
    }
    .kanban-col.drag-over {
      border-color: var(--primary);
      background: var(--aux-tint);
    }
    .kanban-col-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 4px 8px;
      font-size: 13px;
      font-weight: 700;
      color: var(--text-main);
    }
    .kanban-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      box-shadow: var(--shadow-sm);
      cursor: grab;
      transition: transform 0.12s, box-shadow 0.12s;
    }
    .kanban-card:active { cursor: grabbing; }
    .kanban-card.dragging { opacity: 0.5; transform: scale(0.98); }
    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--text-body);
      margin-bottom: 4px;
    }
    .progress-track {
      width: 100%;
      height: 8px;
      background: #E6E3DC;
      border-radius: 999px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--primary);
      transition: width 0.25s ease;
    }
    .progress-fill.done {
      background: #10B981;
    }
    .cl-box {
      margin: 8px 0 10px;
      padding: 8px 10px;
      background: var(--bg-canvas);
      border: 1px solid var(--border);
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .cl-item {
      display: flex;
      align-items: flex-start;
      gap: 6px;
      font-size: 11.5px;
      color: var(--text-body);
      cursor: pointer;
    }
    .cl-item.done {
      color: #059669;
      text-decoration: line-through;
    }
    .cl-item.cancelled {
      color: #A8A296;
      text-decoration: line-through;
    }
    .cl-cancel-badge {
      font-size: 10px;
      padding: 1px 6px;
      border-radius: 999px;
      background: #FEF2F2;
      color: #DC2626;
      font-weight: 600;
      margin-left: auto;
      flex-shrink: 0;
      text-decoration: none;
      display: inline-block;
    }
    .cl-report {
      font-size: 11px;
      color: var(--primary);
      background: var(--aux-tint);
      border-radius: 6px;
      padding: 5px 8px;
      margin-bottom: 8px;
      line-height: 1.4;
    }
    /* Thẻ đầu việc gọn: tiêu đề + nút nhỏ, hạn và tiến độ một dòng, đầu mục gập lại */
    .kc { padding: 10px 12px; }
    .kanban-col { min-height: 120px; }
    .kc-top { display: flex; gap: 8px; align-items: flex-start; }
    .kc-title { flex: 1; min-width: 0; font-weight: 700; font-size: 13px; line-height: 1.35; color: var(--text-main); }
    .kc-icons { display: flex; gap: 2px; flex-shrink: 0; }
    .kc-icon { width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; border: 0; background: transparent; color: var(--text-muted); cursor: pointer; }
    .kc-icon:hover { background: var(--aux-muted); color: var(--primary); }
    .kc-icon .ic { width: 15px; height: 15px; }
    .kc-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 11.5px; color: var(--text-muted); margin: 3px 0 8px; }
    .kc-over { color: #DC2626; font-weight: 600; }
    .kc-done { opacity: 0.5; background: var(--bg-canvas); box-shadow: none; transition: opacity 0.15s; }
    .kc-done:hover, .kc-done:focus-within { opacity: 1; }
    .kc-assignee { height: 24px; width: auto; max-width: 130px; font-size: 11.5px; padding: 0 6px; }
    .kc-tag { font-size: 10.5px; margin-left: auto; }
    .kc-bar { display: flex; align-items: center; gap: 8px; }
    .kc-bar .progress-track { flex: 1; height: 5px; }
    .kc-pct { font-size: 11.5px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .kc-cl { margin-top: 8px; }
    .kc-cl > summary { cursor: pointer; font-size: 11.5px; font-weight: 600; color: var(--text-muted); list-style: none; }
    .kc-cl > summary::-webkit-details-marker { display: none; }
    .kc-cl > summary::before { content: "▸ "; }
    .kc-cl[open] > summary::before { content: "▾ "; }
    .kc-cl .cl-box { margin: 6px 0 0; }
    @media (max-width: 960px) {
      .kanban-board { grid-template-columns: 1fr; }
    }

    /* KM GIFT SLA FLOW STRIP */
    .sla-bar {
      padding: 16px 20px;
      background: var(--aux-tint);
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .sla-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .sla-strip {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding-bottom: 4px;
    }
    .sla-node {
      min-width: 158px;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 10px 12px;
      flex-shrink: 0;
    }
    .sla-node.anchor {
      border-color: var(--primary);
      box-shadow: 0 0 0 2px rgba(201, 149, 27, 0.22);
    }
    .sla-node-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--text-main);
      margin-bottom: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sla-node-dates {
      font-variant-numeric: tabular-nums;
      font-size: 11px;
      color: var(--primary);
      font-weight: 600;
      margin-bottom: 6px;
    }
    .sla-days-row {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: var(--text-muted);
    }
    .sla-days-input {
      width: 48px;
      height: 24px;
      padding: 0 6px;
      border: 1px solid var(--border-input);
      border-radius: 6px;
      font-variant-numeric: tabular-nums;
      font-size: 11.5px;
      text-align: center;
    }

    /* TOAST */
    .toast-box {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 10001;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .toast {
      background: rgba(255, 255, 255, 0.6);
      backdrop-filter: blur(6px);
      color: var(--text-muted);
      padding: 12px 16px;
      border-radius: var(--radius-md);
      font-size: 13px;
      font-weight: 400;
      max-width: 380px;
    }
    .toast.err { background: rgba(254, 242, 242, 0.75); color: #C2625C; }

    /* PRINT A4 LANDSCAPE */
    /* GIAO DIỆN VUÔNG: bỏ bo góc toàn trang (giữ tròn riêng chấm trạng thái) */
    *, *::before, *::after { border-radius: 0 !important; }
    .dot { border-radius: 50% !important; }

    /* Mục đang chọn lấp đầy ô, không chừa khoảng hở */
    .nav-list { padding: 0; gap: 0; }
    .nav-item { height: 42px; border-width: 1px 0; padding: 0 18px; }
    .segmented-tabs { padding: 0; gap: 0; }
    .nav-item .nav-icon { opacity: 0.5; }
    .nav-item:hover .nav-icon, .nav-item.active .nav-icon { opacity: 1; }
    .btn.btn-del { color: var(--danger); }
    /* Vàng chỉ để nhấn ở mục đang mở (thanh bên, danh sách); nút và tab đen trơn */
    .nav-item.active { box-shadow: inset 3px 0 0 var(--accent); }
    .cust-info { display: grid; grid-template-columns: 140px minmax(0, 1fr); gap: 20px; align-items: start; margin-bottom: 20px; }
    .cust-logo-box { position: relative; display: flex; align-items: center; justify-content: center; width: 140px; height: 112px; border: 1px dashed var(--border); text-align: center; font-size: 12px; color: var(--text-muted); cursor: pointer; }
    .cust-logo-box:hover { border-color: var(--primary); color: var(--primary); }
    .cust-logo-box img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; background: #fff; padding: 8px; }
    .cust-fields { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 14px; }
    .cust-fields .wide { grid-column: span 2; }
    .doc-panel { margin-bottom:16px; padding:10px 14px; }
    .doc-panel-head { display:flex; align-items:center; gap:12px; }
    .doc-panel-meta { flex:1; min-width:0; }
    .doc-panel-meta > div { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    #quote-meta-summary-line { font-size:13px; font-weight:600; color:var(--text-main); }
    #doc-stage-hint { font-size:11.5px; color:var(--text-muted); margin-top:2px; }
    .doc-panel-info { flex:none; }
    .doc-toolbar { display:flex; gap:6px; margin-top:8px; padding-top:8px; border-top:1px solid var(--border); overflow-x:auto; }
    .doc-toolbar .btn { flex:none; white-space:nowrap; height:28px; padding:0 10px; font-size:12px; }
    .kpi-grid.cust-kpis { gap: 0; margin-bottom: 0; border: 1px solid var(--border); }
    .cust-kpis .kpi-card { border: 0; border-right: 1px solid var(--border); box-shadow: none; }
    .cust-kpis .kpi-card:last-child { border-right: 0; }
    @media (max-width: 960px) {
      .cust-info { grid-template-columns: 1fr; }
      .cust-fields { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .cust-kpis .kpi-card { border-bottom: 1px solid var(--border); }
    }
    .segmented-tabs .btn { height: 34px; border-width: 0; }

    /* DROPDOWN & LỊCH ĐỒNG BỘ */
    select:not([multiple]) {
      appearance: none; -webkit-appearance: none; cursor: pointer; font-family: inherit; color: var(--text-main);
      border: 1px solid var(--border-input); background-color: var(--bg-surface);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") !important;
      background-repeat: no-repeat !important; background-position: right 8px center !important; padding-right: 26px !important;
    }
    @media (pointer: fine) {
      input[type="date"] {
        cursor: pointer;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236B7280' stroke-width='2'%3E%3Cpath d='M3 5h18v16H3zM3 10h18M8 3v4M16 3v4'/%3E%3C/svg%3E") !important;
        background-repeat: no-repeat !important; background-position: right 8px center !important; padding-right: 28px !important;
      }
      input[type="date"]::-webkit-calendar-picker-indicator { display: none; }
    }
    .kp-pop { position: fixed; z-index: 10000; background: var(--bg-surface); border: 1px solid var(--primary); box-shadow: 0 10px 28px rgba(43,40,35,0.16); font-size: 13px; color: var(--text-main); }
    .kp-list { max-height: 264px; overflow-y: auto; }
    .kp-group { padding: 8px 12px 4px; font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; }
    .kp-opt { display: block; width: 100%; text-align: left; border: 0; background: transparent; font: inherit; color: inherit; padding: 8px 12px; cursor: pointer; }
    .kp-opt.is-focus { background: var(--aux-muted); }
    .kp-opt.is-selected { background: var(--primary); color: #fff; font-weight: 600; }
    .kp-opt:disabled { opacity: 0.4; cursor: default; }
    .kp-cal { width: 268px; }
    .kp-head { display: flex; align-items: center; border-bottom: 1px solid var(--border); }
    .kp-title { flex: 1; text-align: center; font-weight: 700; }
    .kp-nav, .kp-foot button { border: 0; background: transparent; font: inherit; color: inherit; cursor: pointer; }
    .kp-nav { width: 34px; height: 36px; font-size: 16px; }
    .kp-grid { display: grid; grid-template-columns: repeat(7, 1fr); padding: 6px; }
    .kp-dow { text-align: center; font-size: 11px; font-weight: 700; color: var(--text-muted); padding: 4px 0; }
    .kp-day { height: 32px; border: 1px solid transparent; background: transparent; font: inherit; color: inherit; cursor: pointer; font-variant-numeric: tabular-nums; }
    .kp-day:hover, .kp-day:focus-visible, .kp-nav:hover, .kp-foot button:hover { background: var(--aux-muted); }
    .kp-day.is-out { color: var(--text-muted); opacity: 0.55; }
    .kp-day.is-today { border-color: var(--accent); font-weight: 700; }
    .kp-day.is-selected { background: var(--primary); color: #fff; opacity: 1; font-weight: 700; }
    .kp-day:disabled { opacity: 0.25; cursor: default; }
    .kp-foot { display: flex; border-top: 1px solid var(--border); }
    .kp-foot button { flex: 1; height: 34px; font-weight: 600; }

    /* Bảng cột cố định: tiêu đề và dữ liệu luôn thẳng hàng, các bảng chồng nhau cùng lưới cột */
    .grid-table { table-layout: fixed; min-width: 820px; }
    .grid-table th, .grid-table td { text-align: left; vertical-align: middle; padding: 10px 14px; overflow-wrap: anywhere; }
    .grid-table th { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .grid-table .num { text-align: right; white-space: nowrap; overflow-wrap: normal; padding-left: 6px; }
    .grid-table .mid { text-align: center; }
    .grid-table td .btn, .grid-table td .select { height: 30px; }
    .grid-table td .select { width: 100%; }
    .grid-table .row-actions { display: flex; gap: 8px; }
    .grid-table .row-actions .btn { flex-shrink: 0; }
    .grid-table .row-actions .select { flex: 1; min-width: 0; }
    #panel-vendors .section-actions .btn, #panel-vendors .section-actions .select, #panel-vendors .segmented-tabs { height: 34px; }
    .info-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 20px; overflow-wrap: anywhere; }
    @media (max-width: 960px) { .info-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

    /* Nhóm chức năng trên sidebar */
    .nav-group { flex-shrink: 0; height: 30px; padding: 10px 18px 0; border-top: 1px solid var(--border); margin-top: 4px; font-size: 10.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); white-space: nowrap; overflow: hidden; }
    .nav-group:first-child { border-top: 0; margin-top: 0; }
    @media (min-width: 961px) {
      .sidebar:not(:hover):not(:has(:focus-visible)) .nav-group { height: 9px; padding: 0; }
      .sidebar:not(:hover):not(:has(:focus-visible)) .nav-group:first-child { height: 4px; }
      .sidebar:not(:hover):not(:has(:focus-visible)) .nav-group span { display: none; }
    }

    /* SIDEBAR THU GỌN: chỉ hiện icon, rê chuột (hoặc Tab bàn phím) thì mở đầy đủ */
    @media (min-width: 961px) {
      .sidebar { width: 68px; overflow: hidden; transition: width 0.18s ease; }
      .sidebar:hover, .sidebar:has(:focus-visible) { width: 252px; }
      .main-area { margin-left: 68px; min-width: 0; transition: margin-left 0.18s ease; }
      /* Mở sidebar thì đẩy nội dung sang phải, không đè lên */
      .sidebar:hover ~ .main-area, .sidebar:has(:focus-visible) ~ .main-area { margin-left: 252px; }
      .sidebar .brand { padding: 0 16px; }
      .sidebar .nav-item { padding: 0 24px; }
      .sidebar .brand-text, .sidebar .nav-label { opacity: 0; white-space: nowrap; transition: opacity 0.12s ease; }
      .sidebar:hover .brand-text, .sidebar:hover .nav-label,
      .sidebar:has(:focus-visible) .brand-text, .sidebar:has(:focus-visible) .nav-label { opacity: 1; }
      .sidebar:not(:hover):not(:has(:focus-visible)) .status-line { justify-content: center; }
      .sidebar:not(:hover):not(:has(:focus-visible)) .status-line > span { font-size: 0; }
      .sidebar:not(:hover):not(:has(:focus-visible)) .status-line strong { display: none; }
      .sidebar:not(:hover):not(:has(:focus-visible)) .dot { margin-right: 0; }
    }

    @media print {
      @page { size: A4 landscape; margin: 10mm; }
      .sidebar, .topbar, .no-print { display: none !important; }
      .main-area { margin-left: 0 !important; }
      .content-wrap { padding: 0 !important; }
      .card { border: none !important; box-shadow: none !important; }
      body { background: #fff !important; }
    }

    @media (max-width: 1180px) {
      .quote-meta-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .quote-meta-grid .span-2 { grid-column: span 2; }
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }

    @media (max-width: 960px) {
      .sidebar { transform: translateX(-100%); }
      .sidebar.open { transform: translateX(0); box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
      .main-area { margin-left: 0; }
      .menu-toggle { display: inline-flex; }
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .form-grid, .quote-pay-grid { grid-template-columns: 1fr; }
    }

    .ic {
      width: 15px;
      height: 15px;
      display: inline-block;
      vertical-align: -2.5px;
      flex-shrink: 0;
      stroke: currentColor;
      fill: none;
      stroke-width: 1.85;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .nav-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    .nav-icon .ic {
      width: 16px;
      height: 16px;
      vertical-align: middle;
    }
    .btn .ic, .badge .ic, .card-title .ic {
      vertical-align: -2px;
    }
    .card-title {
      display: inline-flex;
      align-items: center;
      gap: 7px;
    }

    .mobile-project-cards { display: none; flex-direction: column; gap: 10px; }
    .mobile-proj-card {
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    @media (max-width: 768px) {
      .master-table-desktop { display: none; }
      .mobile-project-cards { display: flex; }
    }

    @media (max-width: 640px) {
      .topbar { padding: 0 14px; }
      .content-wrap { padding: 16px 14px 36px; }
      .kpi-grid, .quote-meta-grid { grid-template-columns: 1fr; }
      .quote-meta-grid .span-2 { grid-column: span 1; }
    }
  </style>
</head>
<body>
  <!-- MONOCHROME SVG ICON SPRITE (currentColor, 1.85px stroke) -->
  <svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">
    <symbol id="ic-package" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5"/><path d="M12 22V12"/></symbol>
    <symbol id="ic-gift" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></symbol>
    <symbol id="ic-sparkles" viewBox="0 0 24 24"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/></symbol>
    <symbol id="ic-home" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-7h6v7"/></symbol>
    <symbol id="ic-wallet" viewBox="0 0 24 24"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2"/><path d="M3 7h16a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-3a2 2 0 0 1 0-4h5"/></symbol>
    <symbol id="ic-chart" viewBox="0 0 24 24"><path d="M3 3v18h18"/><path d="M7 16v-5"/><path d="M12 16V8"/><path d="M17 16v-8"/></symbol>
    <symbol id="ic-folder" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></symbol>
    <symbol id="ic-bell" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></symbol>
    <symbol id="ic-bot" viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3" r="1"/><path d="M9 13h.01"/><path d="M15 13h.01"/><path d="M9 17h6"/></symbol>
    <symbol id="ic-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></symbol>
    <symbol id="ic-shield" viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><path d="m9 12 2 2 4-4"/></symbol>
    <symbol id="ic-slides" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4"/><path d="M8 20h8"/></symbol>
    <symbol id="ic-printer" viewBox="0 0 24 24"><path d="M6 9V4h12v5"/><rect x="6" y="14" width="12" height="7" rx="1"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/></symbol>
    <symbol id="ic-save" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/></symbol>
    <symbol id="ic-file" viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/></symbol>
    <symbol id="ic-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
    <symbol id="ic-list" viewBox="0 0 24 24"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/></symbol>
    <symbol id="ic-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M3 10h18"/></symbol>
    <symbol id="ic-zap" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></symbol>
    <symbol id="ic-camera" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></symbol>
    <symbol id="ic-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol>
    <symbol id="ic-check-square" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/></symbol>
    <symbol id="ic-square" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="3"/></symbol>
    <symbol id="ic-alert" viewBox="0 0 24 24"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></symbol>
    <symbol id="ic-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol>
    <symbol id="ic-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></symbol>
    <symbol id="ic-cloud" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z"/></symbol>
    <symbol id="ic-building" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1"/><path d="M14 7h1"/><path d="M9 11h1"/><path d="M14 11h1"/><path d="M9 15h1"/><path d="M14 15h1"/><path d="M9 21v-3h6v3"/></symbol>
    <symbol id="ic-paperclip" viewBox="0 0 24 24"><path d="m21.4 11.1-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5"/></symbol>
    <symbol id="ic-image" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 16-5-5-8 8"/></symbol>
    <symbol id="ic-link" viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7"/><path d="M14 11a5 5 0 0 0-7.1 0L4.1 13.8a5 5 0 0 0 7.1 7.1l1.6-1.6"/></symbol>
    <symbol id="ic-message" viewBox="0 0 24 24"><path d="M21 14a3 3 0 0 1-3 3H8l-5 4V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3z"/></symbol>
    <symbol id="ic-play" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></symbol>
    <symbol id="ic-pause" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></symbol>
    <symbol id="ic-trash" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></symbol>
    <symbol id="ic-phone" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/></symbol>
    <symbol id="ic-key" viewBox="0 0 24 24"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9"/><path d="m17 6 3 3"/><path d="m15 8 2 2"/></symbol>
    <symbol id="ic-plus" viewBox="0 0 24 24"><path d="M12 5v14"/><path d="M5 12h14"/></symbol>
    <symbol id="ic-menu" viewBox="0 0 24 24"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></symbol>
    <symbol id="ic-ban" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/></symbol>
  </svg>
  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <div class="brand">
        <img class="brand-mark" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIgAAACICAYAAAA8uqNSAAAJ1klEQVR42u2d26slRxXGf305Y2ZMnHESZxzDaATxEhKSPBgwD0bwwSAGr6B5CiSKL0EUAhIvYFAQIRBQvIAGhKgPYkDiiz4JAQPihQnqPxBxMmMymTnOJGfOPrt3+dDVnJpmd3d1d/Xu3md/H2z2Oburu1dXfb1qVa2qtSLgBeAksAAiBAEMEAPnU+BtwE2qE2EJkhSYWcYYaRDB0SARsJfaPwpiiCACDheitKbAwjKpjLiCSMaeIwRQ7RW/ZwOSIV52oI4gcYebJGrbUYgzGNIKzREDTwDP2zLFb3PgIeBjls2Jc+wM8G3nN6H9C7awg4bv2/+Nc2wPeAR4xda3CXDPok3vAR512vIanHW6B2NPMMB9FRf9rj2+Vyr/rNo4CE46dbpw2uV14E0D3fO+UlsW93yprou5wWqD1NEWc+BwRflDtow0SD8NcqymzDFLlCiQBknti35Dmy7G7WoyK8zcMZIWNUOjbGBj6iAjduqcGiN17pQNgbo2rSVI37ch6Sm08TTaogpyLwLJ6ytLFGJY2XCdqKKcaSGL6Wukhppoma/grcsmJK8J9CyzmjKzkqYeSpZBCbIA7gAe7Dg7GwFPAi/WqNLi9wftvRbObzHwJ+AZD1Vc9OXHgccqtMiTwL89ZHkC+KDTBXTRIMbaeMkSTfAG4A/ArlO28Jl8CfgzsGVtiu8BH7JEiu33FvALO0JKfF+udCDtcRvwlR7X+I0lSNSgzh8APrLk+I0dCPJoRZlfW4I0yXIn8P6BbZQ7K47duESWu5eU+0vb7nCoLmbXvklZS1vEOGN+H2zb+8ztsxTflzuo96v2XOMQp40sr9nrZD3tr6hGA5VntwuNudcgS1EvO1PoYoqHTDsYq8bDUCsbqWnpWdKOs8BpBUGiFm94MvCMZ1xBpqhBFmO/46kQpKthaQKO8aeCIUdUi4CzqpMhSDJRuYa0HeKB625r3QlSaIarwHPUT7ZFwIXQw7WRNEcM/BH4pTMj3TST+lZyn9YyX8zXgYtLRjEvOPdca4Kcqxh11FXyuhPkb8BTLc47ATy+RFvMgR8DV1Yx/zGWKo+AI6WxfJu1KOuIw44BPPeYan9zTZnjVguXh+/ZUPU1lpGaHUBjtE6TzB0tMDVfzMoI4o7fY8b3jMYeBuJU5J0sQhJk7rB6Z+Tn2rOyzDxtnCuiwnAEiZz+8S779/tGWgRd3O+UlcV35HBaC7aHI0ihnj8A/L3nutZQ8wSfsZ8+JBMGMFKntLfGiBjTI8iUKlkNPlENMpUGkgaRBlGDrxNBMvIV15A7j64beZi766FJIscVfkR0GIYgxaKU58hXeAHcD/w0wOIZOszFpMCvgK96LK0rCPIO8mWKqTaxD6dBdoDz9u8LIz/XFUcWHxwSFYYniLuyaYvx97BGLRxkIsiKRzFjO+FM6eNTTgiwg18QQQRBBBFEEEEEEUQQQQQRRBBBBBFEEEEEEQQRRBBBBBFEEEEEEUQQQQQRRBBBBBFEEEQQgamHoHKDv5oDGLxu2UuYetR1sQUj2WSCGPItkZu0zWCH/XDhPnh1kwmSAreQh4aq0yD/xT9G+tS774+SZ4ryTSxw1Dl39EB/6Yor62bgnx4BaO4F/tombcWECXKr/cgGaREndZNCcYeM1b4RRqrZsGD+IWO1rwVBTM0nRGCXaIWy1O3TNR3CYMwHiHpcvDTZGPWSdiRVxP4O/rRiR38XoUxPWbY6Ppd7jajiuwlHPYezXXF9i65ny4lu0KdeOj3MNnn8j7ljRKalmCBxScC2YaN8G+VihSyXaB945lzHjFMFqX9vZckCdymFHLvsB/xtepFeIY+PUs5Zd6mL0XiWPPCsq8oS8jijzyyJsXEdeYD6csC6GXkqLMiD6r63h6r9h62MJnvkCHmyv7IsV1tGe47JkwsvI+blNRxJHXbI7j7jLvuhuXDa9tPkeQIzJ0NVBJzrokGu2k/TZM/zK4hU+Dr7cdH6jjS2AwbQYeQ0sDtjGqk+SXujnmp2ESCZcagwmGYNc9uMmljZeKQI7VthpqcsJmC4zGiF8VqjgRMFmVXNg0xpnsKMfP6UnmUSmbeTkiHDQHFOTQdZXEM7azm8HSoNW19ZTAe/VOpkw+xSL50IUli8XwMedmKSDlGpnwDO1Phiit9/QO4MKydWfhr4Zk2Uw+L824DfDUT2QpafA9/ykOUO4LdLGnVGnmb9rIfDr7jWU+T+rHJi5Z8B3/GI/thLg7yFPPDs0MM0H9xcIcvJFvcZ+llCyNJWy1XVy4lVdDF7Th62oTSIr4E7K8lSfO+1dKQNqUFmHWVxNUhbzJz8d0mHeuk9zPXJB7eKfDNlWeIO8xHxQATpK4vpMV0QOdfqWi/BvbnGsjZqWO+6WJM1sW1Ts8YHMcZ76KyXyQFaKK0F3YEI4maY/oZ96+4FHnOOFeryZeDz5P6AU+QZIaaUYcG1gb4A/MeRv2mx8ePA3c4ziyClSZmXyD2a7nVNqeJfA55l36H3k4muHsvs8PflFud8cYITb5PqYracLub6mm7ojeTOvmMT77OPkjsdfecetkBdTJMmyTz8MBkdZvRGTCFvPIbd2UHdypEirAMSZ/p84ZEnJxJBNguv4jc1PncmykSQA47IaaMfAf/zGB0VDrm7Qg3VRRDWYj7mgbFSw4og64E53XL2qYtBE5preWNT2kRUzC7O1dbSIJBvRVi2iegmJS2WBomAfwE/dLy7hdv5grQIXXxdTzujmKZU8wvg48DbQ/i40oGs7jPAIw1eUuWq9XMczoEv025X3C2WIL0jFqUDjuGTDQgvtSocJ99p6OsXOrQuRqrWWRDMLzT3IIgJ7RdSYwkiiCCCCCKIIIIIIogggggiiCCCCIIIIogggggiiCCCCCKIIIIIIogggggiCCKIIIIIIogggggiiCCCCCKIIIIIIoggiCCCCCKIIIIIIogggggiiCACGxZeMWY/cTHsJzCOG+KSNcXojJxr05AwuepacUOo6bLsVecnHhkWmhILNskSTUiWcr2kDW1aS5DLXJvXpYg5tkN1Ks42eWAu1cTS2va8VlVWgx3P8y81HJu3TEW6DLuesmxTHXfsYiBZdira9HIbghTs+zB5st+UayMl314qV3yfBj5l2bmgOZbniZq35n7gPTXXKmR5Z4UstwKfdGRfdn4GvKvmjf0seZo1n5x1GXnYyT6yvLtGls8B51vIcrpClttLshT1eE+V5onIU36fmlBiQYHJxGg9l3bIG1uVH9Z0iIGa9MxZG0KWpCb0JAHy5vrKUmdfDC1L5b3TgCOcqG9U34CjqxCyJCvOJzxJWQor1ig0trAk1a1JycM2B02EJ3BQ0qFtpdZIzZzMDIJQzI2c/z/KRqmrUrNNXQAAAABJRU5ErkJggg==" alt="Logo Khởi Minh">
        <div class="brand-text">
          <div class="brand-title">Khởi Minh Workspace</div>
          <div class="brand-sub">Điều phối &amp; Drive AI</div>
        </div>
      </div>

      <nav class="nav-list">
        <div class="nav-group"><span>Đối tác &amp; Danh mục</span></div>
        <button class="nav-item active" data-tab="customers" onclick="switchTab('customers')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-wallet"/></svg></span><span class="nav-label">Khách hàng &amp; Dự án</span>
        </button>
        <button class="nav-item" data-tab="vendors" onclick="switchTab('vendors')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-building"/></svg></span><span class="nav-label">NCC &amp; Freelancer</span>
        </button>
        <button class="nav-item" data-tab="products" onclick="switchTab('products')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-package"/></svg></span><span class="nav-label">Sản phẩm &amp; SLA chuẩn</span>
        </button>
        <div class="nav-group"><span>Mảng kinh doanh</span></div>
        <button class="nav-item" data-tab="projects" data-bu="KM Gift" onclick="openBusinessUnit('KM Gift')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-gift"/></svg></span><span class="nav-label">Tổng quan Khởi Minh Gift</span>
        </button>
        <button class="nav-item" data-tab="projects" data-bu="KM Brand" onclick="openBusinessUnit('KM Brand')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-sparkles"/></svg></span><span class="nav-label">Tổng quan KM Brand</span>
        </button>
        <button class="nav-item" data-tab="projects" data-bu="Homeplanner" onclick="openBusinessUnit('Homeplanner')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-home"/></svg></span><span class="nav-label">Tổng quan Homeplanner</span>
        </button>
        <div class="nav-group"><span>Theo dõi &amp; Tài liệu</span></div>
        <button class="nav-item" data-tab="tracker" onclick="switchTab('tracker')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-chart"/></svg></span><span class="nav-label">Theo dõi tiến độ chung</span>
        </button>
        <button class="nav-item" data-tab="drive" onclick="switchTab('drive')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-folder"/></svg></span><span class="nav-label">Kho tài liệu &amp; Drive</span>
        </button>
        <div class="nav-group admin-only" style="display:none;"><span>Zalo Bot</span></div>
        <button class="nav-item admin-only" id="nav-admin-mention" data-tab="mention" style="display:none;" onclick="switchTab('mention')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-bell"/></svg></span><span class="nav-label">Nhắc việc &amp; Gửi tin Bot</span>
        </button>
        <button class="nav-item admin-only" id="nav-admin-settings" data-tab="settings" style="display:none;" onclick="switchTab('settings')">
          <span class="nav-icon"><svg class="ic" aria-hidden="true"><use href="#ic-bot"/></svg></span><span class="nav-label">Quản lý Zalo Bot &amp; Kết nối</span>
        </button>
      </nav>

      <div class="sidebar-footer admin-only" id="sidebar-admin-footer" style="display:none;">
        <div class="status-line" style="cursor:pointer;" title="Bấm để mở phần Quét mã QR Zalo Cá Nhân" onclick="switchTab('settings')">
          <span><span class="dot" id="dot-zalo"></span>Zalo cá nhân</span>
          <strong id="lbl-zalo">Đang kiểm tra...</strong>
        </div>
        <div class="status-line">
          <span><span class="dot" id="dot-drive"></span>Google Drive</span>
          <strong id="lbl-drive">Đang kiểm tra...</strong>
        </div>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <div class="topbar-left">
          <button class="menu-toggle" onclick="document.getElementById('sidebar').classList.toggle('open')"><svg class="ic" aria-hidden="true"><use href="#ic-menu"/></svg></button>
          <h1 class="page-title" id="topbar-title">Khách hàng &amp; Dự án</h1>
        </div>
        <div class="topbar-actions" id="topbar-actions">
          <button class="btn btn-soft" id="btn-admin-auth" onclick="openPortalAccountModal()"><svg class="ic" aria-hidden="true"><use href="#ic-shield"/></svg> Tài khoản</button>
          <button class="btn btn-soft" id="btn-portal-logout" onclick="logoutAdminMode()" style="display:none;"><svg class="ic" aria-hidden="true"><use href="#ic-lock"/></svg> Đăng xuất</button>
        </div>
      </header>

      <div class="content-wrap">
        <!-- TAB 0: DỰ ÁN KHỞI MINH GIFT / HOMEPLANNER (2 CẤP: TỔNG HỢP -> CHI TIẾT DỰ ÁN) -->
        <section class="panel" id="panel-projects">
          <input type="hidden" id="filter-bu" value="KM Gift">

          <!-- CẤP 1: BẢNG TỔNG HỢP CÁC DỰ ÁN -->
          <div id="projects-master-view">
            <div class="kpi-grid">
              <div class="kpi-card">
                <div class="kpi-label">Số dự án đang quản lý</div>
                <div class="kpi-val" id="bu-kpi-count">0</div>
                <div class="kpi-sub" id="bu-kpi-label">Khởi Minh Gift</div>
              </div>
              <div class="kpi-card km-money">
                <div class="kpi-label">Tổng Doanh thu (Chưa VAT)</div>
                <div class="kpi-val" id="bu-kpi-quote" style="color:var(--primary);">0 ₫</div>
                <div class="kpi-sub">Tổng thành tiền báo khách</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Tổng Chi phí (Gồm VAT/TNCN)</div>
                <div class="kpi-val" id="bu-kpi-cost">0 ₫</div>
                <div class="kpi-sub">Chi phí NCC / Freelancer đã gồm thuế</div>
              </div>
              <div class="kpi-card km-money">
                <div class="kpi-label">Lợi nhuận ròng dự kiến</div>
                <div class="kpi-val" id="bu-kpi-profit" style="color:var(--success);">0 ₫</div>
                <div class="kpi-sub">= Doanh thu (chưa VAT) - Tổng chi phí</div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <div>
                  <div class="card-title" id="master-bu-title">Bảng Tổng Hợp Dự Án — Khởi Minh Gift</div>
                  <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                    Bấm vào một dự án bất kỳ để mở công cụ tính SLA xuôi, quản lý chứng từ &amp; lập báo giá gửi khách.
                  </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                  <button class="btn btn-primary btn-sm" onclick="toggleKmGiftCreator()">+ Tạo Dự án mới</button>
                </div>
              </div>
              <div id="km-gift-creator" style="display:none; padding:16px 20px; background:var(--bg-subtle); border-bottom:1px solid var(--border);">
                <div style="font-size:13px; font-weight:700; color:var(--text-main); margin-bottom:10px;">Tạo Dự án mới (Sau khi tạo sẽ chọn Sản phẩm &amp; tính SLA trong dự án)</div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px, 1fr)); gap:10px; align-items:end;">
                  <div class="field">
                    <label>Khách hàng</label>
                    <select class="select" id="new-km-customer">
                      <option value="">-- Tự tạo khách theo tên dự án --</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Tên dự án (*)</label>
                    <input class="input" id="new-km-name" placeholder="VD: Quà tặng Công ty ABC">
                  </div>
                  <div class="field">
                    <label>Mảng kinh doanh</label>
                    <select class="select" id="new-km-bu">
                      <option value="KM Gift">Khởi Minh Gift</option>
                      <option value="KM Brand">KM Brand</option>
                      <option value="Homeplanner">Homeplanner</option>
                    </select>
                  </div>
                  <div style="display:flex; gap:8px;">
                    <button class="btn btn-primary" onclick="createKmGiftProject()">Tạo &amp; Chọn sản phẩm →</button>
                    <button class="btn" onclick="toggleKmGiftCreator()">Đóng</button>
                  </div>
                </div>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; padding:12px 20px;">
                <input class="input" id="master-projects-search" style="max-width:360px; flex:1;" placeholder="Tìm theo tên dự án, khách hàng hoặc mã hợp đồng..." oninput="renderProjectsTab()">
                <select class="select" id="master-customer-filter" style="max-width:300px;" onchange="renderProjectsTab()"><option value="">Tất cả khách hàng</option></select>
                <div id="master-projects-count" style="font-size:12px; color:var(--text-muted);"></div>
              </div>
              <div id="master-projects-mobile-cards" class="mobile-project-cards"></div>
              <div class="table-scroll master-table-desktop">
                <table>
                  <thead>
                    <tr>
                      <th style="width:40px;">STT</th>
                      <th style="min-width:105px;">Mã Hợp đồng</th>
                      <th style="min-width:190px;">DỰ ÁN</th>
                      <th style="min-width:120px;">Mảng KD</th>
                      <th>Tổng Chi phí</th>
                      <th class="km-money">Tổng Doanh thu</th>
                      <th class="km-money">Lợi nhuận ròng</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody id="master-projects-tbody">
                    <tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding:28px;">Đang tải bảng tổng hợp dự án...</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- CẤP 2: CHI TIẾT 1 DỰ ÁN CỤ THỂ (SLA + CHI PHÍ & BÁO GIÁ) -->
          <div id="project-detail-view" style="display:none;">
            <div style="margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
              <button class="btn btn-sm" onclick="backToMasterProjects()">← Quay lại Bảng Tổng Hợp Dự Án</button>
              <div id="detail-customer-switcher" style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <span id="detail-customer-badge" style="font-size:12.5px; font-weight:700; color:var(--text-main);"></span>
                <div id="detail-customer-bu-pills" style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;"></div>
                <select class="select" id="detail-bu-project-select" style="display:none; height:32px; font-size:12px;" onchange="if(this.value) openProjectDetail(Number(this.value))"></select>
              </div>
            </div>

            <div class="card">
              <div class="card-header" style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
                <div style="min-width:0; flex:1;">
                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                    <div class="card-title" id="active-project-title" style="font-size:16px;">Chi tiết dự án</div>
                    <button type="button" class="btn btn-soft btn-sm" id="btn-rename-project" style="height:26px; padding:0 10px; font-size:12px;" onclick="startRenameProject()">Đổi tên</button>
                  </div>
                  <div style="font-size:12px; color:var(--text-muted); margin-top:3px; line-height:1.45;" id="active-project-meta"></div>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                  <span id="save-status-pill" class="badge muted" style="display:none; font-size:11.5px;"></span>
                  <button class="btn btn-soft btn-sm" id="btn-delete-active-project" style="color:#dc2626; border-color:#fecaca; background:#fef2f2;" onclick="deleteActiveProject()">Xoá dự án</button>
                </div>
              </div>
              <div class="detail-toolbar">
                <div class="segmented-tabs">
                  <button class="btn btn-soft btn-sm" id="btn-view-costs" onclick="setProjectView('costs')"><svg class="ic" aria-hidden="true"><use href="#ic-wallet"/></svg> 1. Doanh thu &amp; Chi phí</button>
                  <button class="btn btn-sm" id="btn-view-stages" onclick="setProjectView('stages')"><svg class="ic" aria-hidden="true"><use href="#ic-clock"/></svg> 2. Chọn sản phẩm &amp; SLA</button>
                  <button class="btn btn-sm" id="btn-view-table" onclick="setProjectView('table')"><svg class="ic" aria-hidden="true"><use href="#ic-list"/></svg> Bảng đầu việc</button>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button class="btn btn-soft btn-sm" onclick="createNewStage()">+ Thêm giai đoạn</button>
                  <button class="btn btn-primary btn-sm" onclick="createNewProjectTask()">+ Giao việc mới</button>
                </div>
              </div>
            <div id="project-sla-bar" class="sla-bar" style="display:none; flex-direction:column; gap:12px;">
              <!-- Bước 3 trong luồng: Chọn sản phẩm trong dự án -> SLA & Giai đoạn nằm trong từng sản phẩm -->
              <div id="project-product-bar" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-bottom:10px; border-bottom:1px solid var(--border);">
                <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <span style="font-size:12.5px; font-weight:700; color:var(--text-main);">Sản phẩm trong dự án:</span>
                  <div id="project-product-pills" style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;"></div>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary btn-sm" onclick="toggleProjectProductPicker()">+ Chọn sản phẩm</button>
                  <button type="button" class="btn btn-soft btn-sm" onclick="openProductCreatorModal()">+ Tạo sản phẩm mới</button>
                  <button type="button" class="btn btn-soft btn-sm" onclick="switchTab('products')">Quản lý Danh mục SP</button>
                </div>
              </div>

              <div id="project-product-picker" style="display:none; padding:12px 14px; background:#fff; border:1px solid var(--border); border-radius:10px;">
                <div style="font-size:13px; font-weight:700; margin-bottom:8px; color:var(--text-main);">Chọn sản phẩm &amp; tự tính Timeline SLA</div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:8px; align-items:end;">
                  <div class="field">
                    <label>Sản phẩm</label>
                    <select class="select" id="pick-prod-id" onchange="updateProjectProductPickerPreview()"></select>
                  </div>
                  <div class="field">
                    <label>Hình thức triển khai</label>
                    <select class="select" id="pick-prod-flow" onchange="updateProjectProductPickerPreview()">
                      <option value="customised">Thiết kế riêng</option>
                      <option value="ready_stock">Có sẵn</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Ngày bắt đầu</label>
                    <input class="input" type="date" id="pick-prod-start" onchange="updateProjectProductPickerPreview()">
                  </div>
                  <div class="field" id="pick-opt-gold-wrap">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                      <input type="checkbox" id="pick-opt-gold" onchange="updateProjectProductPickerPreview()"> Mạ vàng (đồng/vàng)
                    </label>
                    <input class="input" type="number" min="1" max="30" id="pick-opt-gold-days" value="5" placeholder="4-5 ngày" onchange="updateProjectProductPickerPreview()">
                  </div>
                  <div class="field" id="pick-opt-ship-wrap">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                      <input type="checkbox" id="pick-opt-include-ship" checked onchange="updateProjectProductPickerPreview()"> Ship từ Trung Quốc về
                    </label>
                    <select class="select" id="pick-opt-ship" onchange="onPickShipMethodChange()">
                      <option value="official">Chính ngạch (~18 ngày)</option>
                      <option value="unofficial">Tiểu ngạch (3 ngày)</option>
                    </select>
                  </div>
                  <div class="field" id="pick-opt-ship-days-wrap">
                    <label>Số ngày vận chuyển</label>
                    <input class="input" type="number" min="1" max="60" id="pick-opt-ship-days" value="18" onchange="updateProjectProductPickerPreview()">
                  </div>
                  <div class="field" id="pick-opt-engrave-wrap" style="display:none;">
                    <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
                      <input type="checkbox" id="pick-opt-engrave" onchange="updateProjectProductPickerPreview()"> Khắc tên đế gỗ
                    </label>
                    <input class="input" type="number" min="0" max="60" id="pick-opt-engrave-days" value="2" placeholder="Số ngày khắc tên" onchange="updateProjectProductPickerPreview()">
                  </div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-top:10px; padding-top:8px; border-top:1px dashed var(--border);">
                  <div id="pick-prod-estimate" style="font-size:12.5px; font-weight:700; color:var(--primary);"></div>
                  <div style="display:flex; gap:6px;">
                    <button type="button" class="btn btn-primary btn-sm" onclick="addProductToActiveProject()">Thêm vào dự án &amp; tạo SLA</button>
                    <button type="button" class="btn btn-sm" onclick="toggleProjectProductPicker(false)">Đóng</button>
                  </div>
                </div>
              </div>

              <div id="active-product-sla-opts" style="display:none; padding:10px 12px; background:#fff; border:1px solid var(--border); border-radius:10px; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
                <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;" id="active-product-opts-controls"></div>
                <div id="active-product-estimate-badge" class="badge done" style="font-size:12px;"></div>
              </div>

              <div class="sla-controls" id="sla-controls-bar" style="display:none; flex-wrap:wrap; gap:8px;">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span style="font-size:13px; font-weight:700; color:var(--text-main);"><svg class="ic" aria-hidden="true"><use href="#ic-calendar"/></svg> Ngày bắt đầu sản phẩm:</span>
                  <input type="date" class="input" id="sla-deposit-date" style="height:34px; width:146px;" onchange="recalculateProjectSla()">
                  <span id="sla-flow-badge" class="badge"></span>
                </div>
                <button class="btn btn-primary btn-sm" onclick="recalculateProjectSla()"><svg class="ic" aria-hidden="true"><use href="#ic-zap"/></svg> Tính lại SLA xuôi</button>
              </div>
              <div class="sla-strip" id="sla-strip"></div>
            </div>
            <div id="project-kanban-view" class="kanban-board"></div>
            <div id="project-table-view" class="table-scroll" style="display:none;">
              <table>
                <thead>
                  <tr>
                    <th>Công việc</th>
                    <th>Giai đoạn</th>
                    <th>Phụ trách</th>
                    <th>Hạn chót</th>
                    <th>Tiến độ</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="project-tasks-tbody">
                  <tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:24px;">Đang tải công việc...</td></tr>
                </tbody>
              </table>
            </div>
            <div id="project-costs-view" style="display:none; padding:20px;">
              <div class="kpi-grid" style="margin-bottom:16px;">
                <div class="kpi-card">
                  <div class="kpi-label">Tổng Chi phí (Gồm VAT/TNCN)</div>
                  <div class="kpi-val" id="cost-kpi-total">0 ₫</div>
                  <div class="kpi-sub">Chi phí NCC / Xưởng / Freelancer</div>
                </div>
                <div class="kpi-card km-money">
                  <div class="kpi-label">Giá trị Báo giá (Chưa VAT)</div>
                  <div class="kpi-val" id="cost-kpi-quote" style="color:var(--primary);">0 ₫</div>
                  <div class="kpi-sub">Tổng thành tiền trước thuế GTGT</div>
                </div>
                <div class="kpi-card km-money">
                  <div class="kpi-label" style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                    <span id="cost-kpi-vat-label">Doanh thu (Gồm VAT)</span>
                    <label style="display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:600; color:var(--primary); cursor:pointer; user-select:none; white-space:nowrap;">
                      <input type="checkbox" id="cost-kpi-rev-incl-vat" checked onchange="renderProjectCosts()" style="accent-color:var(--primary); cursor:pointer;"> Gồm VAT
                    </label>
                  </div>
                  <div class="kpi-val" id="cost-kpi-vat">0 ₫</div>
                  <div class="kpi-sub" id="cost-kpi-vat-sub">VAT 8%: 0 ₫</div>
                </div>
                <div class="kpi-card km-money">
                  <div class="kpi-label">Lợi nhuận ròng tạm tính</div>
                  <div class="kpi-val" id="cost-kpi-profit" style="color:var(--success);">0 ₫</div>
                  <div class="kpi-sub" id="cost-kpi-margin">= Doanh thu (chưa VAT) - Tổng chi phí</div>
                </div>
              </div>

              <div class="inset-panel doc-panel">
                <div class="doc-panel-head">
                  <div class="doc-panel-meta">
                    <div id="quote-meta-summary-line">Chưa nhập thông tin khách hàng — bấm nút bên phải để nhập 1 lần.</div>
                    <div id="doc-stage-hint"></div>
                  </div>
                  <button class="btn btn-primary btn-sm doc-panel-info" onclick="openCustomerQuoteModal()">Sửa thông tin KH &amp; HĐ</button>
                </div>
                <div class="doc-toolbar" role="group" aria-label="Hợp đồng và chứng từ">
                  <button class="btn btn-soft btn-sm" id="btn-doc-quote" onclick="openDocPreviewModal('quote')">Báo Giá</button>
                  <button class="btn btn-soft btn-sm" id="btn-doc-contract" style="display:none;" onclick="openDocPreviewModal('contract')">Hợp Đồng</button>
                  <button class="btn btn-soft btn-sm" onclick="openAppendices('project_id=' + activeProjectId, 'p:' + activeProjectId)">Phụ lục HĐ</button>
                  <button class="btn btn-soft btn-sm" onclick="openCustomerPayments()">Thanh toán với khách</button>
                  <button class="btn btn-soft btn-sm" id="btn-doc-advance" style="display:none;" onclick="openDocPreviewModal('advance_request')">Đề nghị Tạm ứng</button>
                  <button class="btn btn-soft btn-sm" id="btn-doc-payment" style="display:none;" onclick="openDocPreviewModal('payment_request')">Đề nghị Thanh toán</button>
                  <button class="btn btn-soft btn-sm" id="btn-doc-acceptance" style="display:none;" onclick="openDocPreviewModal('acceptance')">Nghiệm Thu (BBNT)</button>
                </div>
              </div>

              <!-- BẢNG 1 (ĐỘC LẬP): DOANH THU DỰ ÁN (KM-01) -->
              <div class="section">
                <div class="section-head">
                  <div>
                    <div class="section-title">1. Bảng Doanh thu Dự án (Độc lập với Chi phí)</div>
                    <div id="revenue-set-summary-pill" class="section-hint">Nhập trực tiếp Doanh thu mà không cần có Chi phí trước; thêm Chi phí bên dưới sẽ không ghi đè Doanh thu.</div>
                  </div>
                  <div class="section-actions"><label for="project-order-stage" style="font-size:12px; font-weight:600; color:var(--text-muted); white-space:nowrap; align-self:center;">Tình trạng đơn</label><select class="select" id="project-order-stage" style="height:32px; width:auto; font-size:12.5px;" onchange="changeOrderStage(this.value)"><option>Báo giá</option><option>Đang chỉnh sửa</option><option>Đã ký hợp đồng</option><option>Nghiệm thu</option><option>Đã thanh lý</option></select><button type="button" class="btn btn-soft btn-sm" onclick="openProductUpdate()">Cập nhật sản phẩm</button><button type="button" class="btn btn-soft btn-sm" onclick="openLatestRevisionImage()" title="Ảnh các thay đổi gần nhất để gửi nhóm Zalo">Ảnh thay đổi</button><button type="button" class="btn btn-primary btn-sm" onclick="addBlankRevenueRow()">+ Thêm dòng</button></div>
                </div>
                <div class="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th style="width:52px;">BG</th>
                        <th style="min-width:220px;">Hạng mục Doanh thu</th>
                        <th style="width:56px;">ĐVT</th>
                        <th style="width:76px; min-width:76px;">SL</th>
                        <th style="width:112px;">Đơn giá chưa VAT</th>
                        <th style="width:66px;" title="Chiết khấu từng dòng (%) — đơn giá sau CK = đơn giá × (1 − CK%)">CK (%)</th>
                        <th style="width:74px;">VAT (%)</th>
                        <th style="width:108px;">Thành tiền chưa VAT</th>
                        <th style="width:108px;">Thành tiền có VAT</th>
                        <th style="min-width:96px;" title="Nội dung này hiển thị ở cột MÔ TẢ của Hợp đồng">Mô tả / Ghi chú</th>
                        <th style="width:48px; position:sticky; right:0; background:#FAF9F6; box-shadow:-2px 0 4px rgba(43,40,35,0.05);">Xóa</th>
                      </tr>
                    </thead>
                    <tbody id="project-revenues-tbody">
                      <tr><td colspan="11" style="text-align:center; color:var(--text-muted); padding:16px;">Chưa có dòng doanh thu. Bấm "+ Thêm dòng" để nhập trực tiếp trên bảng.</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- BẢNG 2 (ĐỘC LẬP): CHI PHÍ TỪNG MÓN CẤU THÀNH & NCC -->
              <div class="section">
              <div class="section-head">
                <div>
                  <div class="section-title">2. Bảng Chi phí Dự án từng Món cấu thành &amp; Chứng từ (Đã gồm VAT/Thuế TNCN)</div>
                  <div id="cost-stage-summary" class="section-hint"></div>
                </div>
                <div class="section-actions">
                  <button type="button" class="btn btn-soft btn-sm" onclick="openOrderFromCosts()">Tạo đơn đặt hàng</button>
                  <button class="btn btn-primary btn-sm" onclick="toggleCostCreator()">+ Thêm khoản chi / Hạng mục</button>
                </div>
              </div>
              <div class="table-scroll">
                <table class="grid-table" style="min-width:1040px;">
                  <colgroup><col style="width:18%"><col style="width:23%"><col style="width:13%"><col style="width:16%"><col style="width:17%"><col style="width:13%"></colgroup>
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>NCC / Freelancer</th>
                      <th class="num" title="Đơn giá chưa VAT">Đơn giá</th>
                      <th class="num" >Tổng chi phí<div style="font-size:10px; font-weight:600;">(đã bao gồm VAT)</div></th>
                      <th>Tạm ứng</th>
                      <th class="num">Công nợ còn lại</th>
                    </tr>
                  </thead>
                  <tbody id="project-costs-tbody">
                    <tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:20px;">Đang tải bảng chi phí...</td></tr>
                  </tbody>
                </table>
              </div>
              </div>
            </div>
          </div>
          </div>
        </section>

        <!-- TAB: KHÁCH HÀNG & TÍNH LỢI NHUẬN TỪNG DỰ ÁN (KM GIFT ↔ KM BRAND ↔ HOMEPLANNER) -->
        <section class="panel active" id="panel-customers">
          <div id="customers-master-view">
            <div class="kpi-grid">
              <div class="kpi-card">
                <div class="kpi-label">Số Khách hàng</div>
                <div class="kpi-val" id="cust-kpi-count">0</div>
                <div class="kpi-sub" id="cust-kpi-filter-lbl">Tất cả các mảng</div>
              </div>
              <div class="kpi-card km-money">
                <div class="kpi-label" style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                  <span id="cust-kpi-rev-label">Tổng Doanh thu (Chưa VAT)</span>
                  <label style="display:inline-flex; align-items:center; gap:4px; font-size:11px; font-weight:600; color:var(--primary); cursor:pointer; user-select:none; white-space:nowrap;">
                    <input type="checkbox" id="cust-kpi-rev-incl-vat" onchange="renderCustomersTab()" style="accent-color:var(--primary); cursor:pointer;"> Gồm VAT
                  </label>
                </div>
                <div class="kpi-val" id="cust-kpi-rev" style="font-size:20px; color:var(--primary);">0 ₫</div>
                <div class="kpi-sub" id="cust-kpi-rev-sub">Cộng gộp mọi dự án của khách</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Tổng Chi phí (Gồm VAT/TNCN)</div>
                <div class="kpi-val" id="cust-kpi-cost" style="font-size:20px;">0 ₫</div>
                <div class="kpi-sub">Tổng chi phí triển khai</div>
              </div>
              <div class="kpi-card km-money">
                <div class="kpi-label">Lợi nhuận ròng dự kiến</div>
                <div class="kpi-val" id="cust-kpi-profit" style="font-size:20px; color:#059669;">0 ₫</div>
                <div class="kpi-sub">= Doanh thu (chưa VAT) - Tổng chi phí</div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <div>
                  <div class="card-title">Tổng hợp Lợi nhuận theo Khách hàng (Gồm nhiều dự án KM Gift / KM Brand)</div>
                  <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                    Bấm vào một Khách hàng để xem &amp; tính lợi nhuận riêng lẻ từng dự án hoặc thêm dự án mới theo từng mảng.
                  </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                  <div class="segmented-tabs">
                    <button class="btn btn-sm btn-soft cust-bu-pill" data-bu="ALL" onclick="setCustomerBuFilter('ALL')">Tất cả</button>
                    <button class="btn btn-sm cust-bu-pill" data-bu="KM Gift" onclick="setCustomerBuFilter('KM Gift')"><svg class="ic" aria-hidden="true"><use href="#ic-gift"/></svg> KM Gift</button>
                    <button class="btn btn-sm cust-bu-pill" data-bu="KM Brand" onclick="setCustomerBuFilter('KM Brand')"><svg class="ic" aria-hidden="true"><use href="#ic-sparkles"/></svg> KM Brand</button>
                    <button class="btn btn-sm cust-bu-pill" data-bu="Homeplanner" onclick="setCustomerBuFilter('Homeplanner')"><svg class="ic" aria-hidden="true"><use href="#ic-home"/></svg> Homeplanner</button>
                  </div>
                  <button class="btn btn-primary btn-sm" onclick="toggleCustomerCreator()">+ Thêm Khách hàng mới</button>
                </div>
              </div>

              <div id="customer-creator-box" style="display:none; padding:16px 20px; background:var(--aux-tint); border-bottom:1px solid var(--border);">
                <div style="font-size:13px; font-weight:700; margin-bottom:10px;">Thêm Khách hàng mới</div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:10px; align-items:end;">
                  <div class="field">
                    <label>Tên khách hàng / Doanh nghiệp (*)</label>
                    <input class="input" id="new-cust-name" placeholder="VD: Tập đoàn ABC">
                  </div>
                  <div class="field">
                    <label>Loại khách hàng</label>
                    <select class="select" id="new-cust-type">
                      <option value="enterprise">Doanh nghiệp</option>
                      <option value="retail">Khách hàng lẻ</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Mã số thuế (MST)</label>
                    <input class="input" id="new-cust-tax" placeholder="VD: 0109xxxxxx">
                  </div>
                  <div class="field">
                    <label>Người đại diện</label>
                    <input class="input" id="new-cust-contact" placeholder="VD: Anh Minh">
                  </div>
                  <div class="field">
                    <label>Số điện thoại</label>
                    <input class="input" id="new-cust-phone" placeholder="VD: 0909xxxxxx">
                  </div>
                  <div class="field">
                    <label>Ghi chú</label>
                    <input class="input" id="new-cust-notes" placeholder="VD: Khách VIP dùng cả Gift & Brand">
                  </div>
                  <div class="field">
                    <label>Logo khách hàng</label>
                    <div style="display:flex; gap:6px; align-items:center;">
                      <input type="hidden" id="new-cust-logo">
                      <img id="new-cust-logo-preview" src="" alt="" style="display:none; width:34px; height:34px; object-fit:contain; border:1px solid var(--border); border-radius:6px; background:#fff; padding:2px;">
                      <label class="btn btn-sm" style="background:#fff; color:var(--text-main); border:1px solid var(--border); cursor:pointer; white-space:nowrap;">
                        Tải logo
                        <input type="file" accept="image/*" style="display:none;" onchange="handleCustomerLogoUpload(this, 'new')">
                      </label>
                      <button type="button" id="new-cust-logo-clear" class="btn btn-sm" style="display:none; color:#DC2626;" onclick="clearCustomerLogo('new')">✕</button>
                    </div>
                  </div>
                  <div style="display:flex; gap:6px;">
                    <button class="btn btn-primary" onclick="createCustomer()">Lưu Khách hàng</button>
                    <button class="btn" onclick="toggleCustomerCreator()">Đóng</button>
                  </div>
                </div>
              </div>

              <div class="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th style="width:42px;">STT</th>
                      <th style="min-width:200px;">Khách hàng / Doanh nghiệp</th>
                      <th>MST &amp; Đại diện</th>
                      <th style="min-width:170px;">Dự án theo Mảng</th>
                      <th class="km-money">Tổng Doanh thu</th>
                      <th>Tổng Chi phí</th>
                      <th class="km-money">Lợi nhuận</th>
                    </tr>
                  </thead>
                  <tbody id="customers-master-tbody">
                    <tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:28px;">Đang tải danh sách khách hàng...</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- CẤP 2: CHI TIẾT KHÁCH HÀNG -> TÍNH LỢI NHUẬN TỪNG DỰ ÁN & ĐỔI MẢNG -->
          <div id="customer-detail-view" style="display:none;">
            <div style="margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
              <button class="btn btn-sm" onclick="backToCustomersMaster()">← Quay lại Danh sách Khách hàng</button>
              <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                <div class="segmented-tabs">
                  <button class="btn btn-sm btn-soft cust-det-bu-pill" data-bu="ALL" onclick="setCustomerDetailBuFilter('ALL')">Tất cả</button>
                  <button class="btn btn-sm cust-det-bu-pill" data-bu="KM Gift" onclick="setCustomerDetailBuFilter('KM Gift')"><svg class="ic" aria-hidden="true"><use href="#ic-gift"/></svg> KM Gift</button>
                  <button class="btn btn-sm cust-det-bu-pill" data-bu="KM Brand" onclick="setCustomerDetailBuFilter('KM Brand')"><svg class="ic" aria-hidden="true"><use href="#ic-sparkles"/></svg> KM Brand</button>
                  <button class="btn btn-sm cust-det-bu-pill" data-bu="Homeplanner" onclick="setCustomerDetailBuFilter('Homeplanner')"><svg class="ic" aria-hidden="true"><use href="#ic-home"/></svg> Homeplanner</button>
                </div>
                <button class="btn btn-sm" style="color:#DC2626;" onclick="deleteActiveCustomer()"><svg class="ic" aria-hidden="true"><use href="#ic-trash"/></svg> Xoá khách</button>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <div>
                  <div class="card-title" id="cust-detail-title">Khách hàng</div>
                  <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                    Chỉnh sửa thông tin khách hàng (Tự động lưu sang các dự án liên kết)
                  </div>
                </div>
              </div>
              <div class="card-body">
                <div class="cust-info">
                  <div class="field">
                    <label>Logo báo giá</label>
                    <input type="hidden" id="cust-edit-logo">
                    <label class="cust-logo-box" title="Bấm để tải logo từ máy">
                      <span><svg class="ic" aria-hidden="true"><use href="#ic-camera"/></svg><br>Tải logo</span>
                      <img id="cust-edit-logo-preview" src="" alt="" style="display:none;">
                      <input type="file" accept="image/*" style="display:none;" onchange="handleCustomerLogoUpload(this, 'edit')">
                    </label>
                    <button type="button" id="cust-edit-logo-clear" class="btn btn-sm" style="display:none; color:#DC2626;" onclick="clearCustomerLogo('edit')">Xoá logo</button>
                  </div>
                  <div class="cust-fields">
                  <div class="field wide">
                    <label>Tên khách hàng / Doanh nghiệp</label>
                    <input class="input" id="cust-edit-name" onchange="saveActiveCustomerMeta()">
                  </div>
                  <div class="field">
                    <label>Loại khách hàng</label>
                    <select class="select" id="cust-edit-type" onchange="saveActiveCustomerMeta()">
                      <option value="enterprise">Doanh nghiệp</option>
                      <option value="retail">Khách hàng lẻ</option>
                    </select>
                  </div>
                  <div class="field">
                    <label>Mã số thuế (MST)</label>
                    <input class="input" id="cust-edit-tax" onchange="saveActiveCustomerMeta()">
                  </div>
                  <div class="field">
                    <label>Họ tên đại diện</label>
                    <input class="input" id="cust-edit-contact" onchange="saveActiveCustomerMeta()">
                  </div>
                  <div class="field">
                    <label>Số điện thoại</label>
                    <input class="input" id="cust-edit-phone" onchange="saveActiveCustomerMeta()">
                  </div>
                  <div class="field wide">
                    <label>Ghi chú</label>
                    <input class="input" id="cust-edit-notes" onchange="saveActiveCustomerMeta()">
                  </div>
                  </div>
                </div>

                <div class="kpi-grid cust-kpis">
                  <div class="kpi-card">
                    <div class="kpi-label">Số Dự án của khách</div>
                    <div class="kpi-val" id="cust-det-count">0</div>
                    <div class="kpi-sub" id="cust-det-bu-sub">Mọi mảng</div>
                  </div>
                  <div class="kpi-card km-money">
                    <div class="kpi-label">Tổng Doanh thu (Chưa VAT)</div>
                    <div class="kpi-val" id="cust-det-rev" style="font-size:20px; color:var(--primary);">0 ₫</div>
                    <div class="kpi-sub">Tổng thành tiền báo giá</div>
                  </div>
                  <div class="kpi-card">
                    <div class="kpi-label">Tổng Chi phí (Gồm VAT/TNCN)</div>
                    <div class="kpi-val" id="cust-det-cost" style="font-size:20px;">0 ₫</div>
                    <div class="kpi-sub">Chi phí các dự án</div>
                  </div>
                  <div class="kpi-card km-money">
                    <div class="kpi-label">Tổng Lợi nhuận ròng</div>
                    <div class="kpi-val" id="cust-det-profit" style="font-size:20px; color:#059669;">0 ₫</div>
                    <div class="kpi-sub" id="cust-det-margin">Biên LN: 0%</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="card">
              <div class="card-header">
                <div>
                  <div class="card-title">Bảng Tính Lợi Nhuận Từng Dự Án Riêng Lẻ</div>
                  <div class="km-money" style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                    Công thức: <strong>Lợi nhuận ròng = Doanh thu (Chưa VAT) − Tổng Chi phí (Gồm VAT/TNCN)</strong>. Bấm vào từng dự án để chọn sản phẩm &amp; tính SLA.
                  </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                  <select class="select" id="cust-assign-proj-select" style="height:32px; font-size:12px; max-width:220px;">
                    <option value="">-- Gán thêm dự án có sẵn --</option>
                  </select>
                  <button class="btn btn-soft btn-sm" onclick="assignExistingProjectToCustomer()">+ Gán dự án</button>
                  <button class="btn btn-soft btn-sm" onclick="openAppendices('customer_id=' + activeCustomerId)">Hợp đồng &amp; Phụ lục</button>
                  <button class="btn btn-primary btn-sm" onclick="toggleCustProjCreator()">+ Tạo Dự án mới cho khách</button>
                </div>
              </div>

              <div id="cust-proj-creator" style="display:none; padding:16px 20px; background:var(--aux-tint); border-bottom:1px solid var(--border);">
                <div style="font-size:13px; font-weight:700; margin-bottom:10px;">Tạo Dự án mới cho Khách hàng này (Sau khi tạo sẽ chọn Sản phẩm &amp; tính SLA)</div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:10px; align-items:end;">
                  <div class="field">
                    <label>Tên dự án (*)</label>
                    <input class="input" id="cust-new-proj-name" placeholder="VD: Quà tặng Tết 2027 - Bookmark">
                  </div>
                  <div class="field">
                    <label>Mảng kinh doanh</label>
                    <select class="select" id="cust-new-proj-bu">
                      <option value="KM Gift">Khởi Minh Gift</option>
                      <option value="KM Brand">KM Brand</option>
                      <option value="Homeplanner">Homeplanner</option>
                    </select>
                  </div>
                  <div style="display:flex; gap:6px;">
                    <button class="btn btn-primary" onclick="createProjectForCustomer()">Tạo &amp; Chọn sản phẩm →</button>
                    <button class="btn" onclick="toggleCustProjCreator()">Đóng</button>
                  </div>
                </div>
              </div>

              <div class="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th style="width:42px;">STT</th>
                      <th style="min-width:200px;">Tên Dự án</th>
                      <th style="min-width:125px;">Mã Hợp đồng</th>
                      <th style="min-width:125px;">Mảng KD</th>
                      <th class="km-money" style="text-align:right;">Doanh thu (Chưa VAT)</th>
                      <th style="text-align:center; width:78px;">VAT (%)</th>
                      <th class="km-money" style="text-align:right;">Tiền thuế VAT</th>
                      <th style="text-align:right;">Tổng Chi phí</th>
                      <th class="km-money" style="text-align:right;">Lợi nhuận ròng</th>
                      <th class="km-money" style="text-align:center;">Biên LN</th>
                      <th>Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody id="cust-projects-tbody">
                    <tr><td colspan="11" style="text-align:center; color:var(--text-muted); padding:24px;">Chưa có dự án nào.</td></tr>
                  </tbody>
                  <tfoot id="cust-projects-tfoot"></tfoot>
                </table>
              </div>
            </div>
          </div>
        </section>

        <!-- TAB SẢN PHẨM & TIMELINE SLA CHUẨN -->
        ${VENDOR_PANEL_HTML}

        <section class="panel" id="panel-products">
          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title">Danh mục Sản phẩm &amp; Timeline SLA chuẩn</div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                  Tạo mới hoặc tùy chỉnh sản phẩm (đã tạo sẵn <strong>Bookmark</strong>). Khi vào <em>Khách hàng → Dự án → Chọn sản phẩm</em>, hệ thống sẽ tự sinh bộ SLA &amp; Giai đoạn theo cấu hình này và cho phép sửa từng bước.
                </div>
              </div>
              <button class="btn btn-primary btn-sm" onclick="openProductCreatorModal()">+ Tạo sản phẩm mới</button>
            </div>

            <div class="card-body" style="display:grid; grid-template-columns:minmax(220px, 280px) minmax(0, 1fr); gap:0; align-items:stretch; padding:0;">
              <div style="border-right:1px solid var(--border); min-width:0;">
                <div style="font-size:12px; font-weight:700; color:var(--text-muted); padding:14px 16px 10px; border-bottom:1px solid var(--border); text-transform:uppercase;">Danh sách sản phẩm</div>
                <div id="products-catalog-list" style="display:flex; flex-direction:column;"></div>
              </div>
              <div id="product-sla-inspector" style="background:var(--bg-subtle); padding:16px; min-width:0;">
                <div style="color:var(--text-muted); font-size:13px;">Chọn một sản phẩm bên trái để xem, dự tính thử &amp; chỉnh sửa timeline SLA.</div>
              </div>
            </div>
          </div>
        </section>

        <!-- TAB 1: WORK TRACKER -->
        <section class="panel" id="panel-tracker">
          <div class="kpi-grid">
            <div class="kpi-card">
              <div class="kpi-label">Tổng hạng mục</div>
              <div class="kpi-val" id="kpi-total">0</div>
              <div class="kpi-sub">Theo dõi trực tiếp trên Portal</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Hoàn thành</div>
              <div class="kpi-val" id="kpi-done">0</div>
              <div class="kpi-sub">Đạt 100% tiến độ</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Đang thực hiện</div>
              <div class="kpi-val" id="kpi-active">0</div>
              <div class="kpi-sub">Cần bám sát deadline</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-label">Tiến độ trung bình</div>
              <div class="kpi-val" id="kpi-avg">0%</div>
              <div class="kpi-sub">Tổng hợp toàn dự án</div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title" id="wt-title">THEO DÕI TIẾN ĐỘ CÔNG VIỆC</div>
                <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;" id="wt-dates-info"></div>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;" class="no-print">
                <div class="member-chips" id="wt-members-bar"></div>
                <button class="btn btn-primary btn-sm" onclick="addWorkTrackerTask()">+ Thêm công việc</button>
              </div>
            </div>
            <div class="table-scroll">
              <table id="wt-table">
                <thead id="wt-thead"></thead>
                <tbody id="wt-tbody"></tbody>
              </table>
            </div>
          </div>
        </section>


        <!-- TAB 2: KHO TÀI LIỆU & GOOGLE DRIVE -->
        <section class="panel" id="panel-drive">
          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title">Quét lịch sử nhóm Zalo &amp; Phân loại AI vào Google Drive</div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                  Tài khoản cá nhân đọc ảnh, file (PDF/Word/Excel) &amp; link từ nhóm, AI tự xếp vào thư mục Công việc / Dự án.
                </div>
              </div>
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <select class="select" id="scan-group-select" style="min-width:220px;">
                  <option value="">-- Chọn nhóm Zalo để quét --</option>
                </select>
                <button class="btn btn-soft" id="btn-scan-history" onclick="scanGroupHistory()"><svg class="ic" aria-hidden="true"><use href="#ic-search"/></svg> Quét lịch sử cũ</button>
                <button class="btn btn-soft" id="btn-ai-classify" onclick="runAiClassify()"><svg class="ic" aria-hidden="true"><use href="#ic-sparkles"/></svg> AI phân loại</button>
                <button class="btn btn-primary" id="btn-sync-drive" onclick="syncAllDrive()"><svg class="ic" aria-hidden="true"><use href="#ic-cloud"/></svg> Đồng bộ Drive</button>
              </div>
            </div>
            <div class="card-body" style="padding-bottom:12px;">
              <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
                <select class="select" id="filter-project" onchange="loadAssets()">
                  <option value="">Tất cả dự án / công việc</option>
                </select>
                <select class="select" id="filter-type" onchange="loadAssets()">
                  <option value="">Tất cả định dạng</option>
                  <option value="image">Hình ảnh</option>
                  <option value="file">Tài liệu (PDF/Excel/Word)</option>
                  <option value="link">Đường dẫn (Link)</option>
                </select>
                <select class="select" id="filter-status" onchange="loadAssets()">
                  <option value="">Mọi trạng thái</option>
                  <option value="pending">Chờ phân loại</option>
                  <option value="classified">Đã phân loại (chưa lên Drive)</option>
                  <option value="synced">Đã lên Google Drive</option>
                  <option value="error">Lỗi đồng bộ</option>
                </select>
                <button class="btn btn-sm" onclick="loadAssets()">↻ Làm mới</button>
              </div>
            </div>
            <div class="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Loại</th>
                    <th>Tên tài liệu / Link</th>
                    <th>Dự án / Công việc (Drive Folder)</th>
                    <th>Người gửi &amp; Nhóm</th>
                    <th>Tóm tắt AI</th>
                    <th>Trạng thái Drive</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody id="assets-tbody">
                  <tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:28px;">Chưa có dữ liệu. Hãy chọn nhóm Zalo và bấm "Quét lịch sử cũ" hoặc gửi ảnh/file vào nhóm.</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>


        <!-- TAB 3: NHẮC VIỆC & GỬI TIN NHẮN QUA ZALO BOT -->
        <section class="panel" id="panel-mention">
          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title"><svg class="ic" aria-hidden="true"><use href="#ic-bot"/></svg> Gửi tin nhắn vào nhóm qua Zalo Bot (Trợ Lý Jay)</div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                  Gửi tin nhắn trực tiếp từ Zalo Bot vào 1 hoặc nhiều nhóm đã kết nối (có thể đặt lại tên nhóm để dễ phân biệt).
                </div>
              </div>
              <button class="btn btn-soft btn-sm" onclick="loadBotForwarding()">↻ Làm mới danh sách nhóm Bot</button>
            </div>
            <div class="card-body">
              <div style="margin-bottom:4px;">
                <div style="font-size:13px; font-weight:700; margin-bottom:8px;">1. Danh sách Nhóm &amp; Người nhận đã kết nối với Bot (tick chọn nhiều hoặc bấm gửi trực tiếp từng dòng)</div>
                <div class="table-scroll" style="margin-bottom:12px; border:1px solid var(--border); border-radius:8px;">
                  <table>
                    <thead>
                      <tr>
                        <th style="width:44px; text-align:center;">Chọn</th>
                        <th style="width:44px; text-align:center;">STT</th>
                        <th style="width:90px;">Loại</th>
                        <th style="min-width:230px;">Tên nhóm / Người nhận (Sửa &amp; Lưu)</th>
                        <th>Thành viên &amp; Tin nhắn nhận diện</th>
                        <th style="width:140px; text-align:center;">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody id="bot-targets-tbody">
                      <tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:16px;">Đang tải danh sách nhóm của Bot...</td></tr>
                    </tbody>
                  </table>
                </div>
                <div class="form-grid" style="margin-bottom:10px;">
                  <div class="field">
                    <label>Tiêu đề / Nhãn gửi kèm (tuỳ chọn — để trống sẽ gửi nguyên văn)</label>
                    <input class="input" id="fw-sender-label" placeholder="VD: Thông báo từ Quản lý Khởi Minh">
                  </div>
                  <div class="field">
                    <label>Nội dung tin nhắn gửi vào nhóm qua Bot</label>
                    <textarea class="textarea" id="fw-message" rows="2" placeholder="Nhập nội dung cần gửi qua Bot vào nhóm..."></textarea>
                  </div>
                </div>
                <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                  <button class="btn btn-primary" id="btn-fw-send" onclick="sendBotForwardNow()"><svg class="ic" aria-hidden="true"><use href="#ic-bot"/></svg> Gửi ngay qua Bot vào các nhóm đã chọn</button>
                  <button type="button" class="btn btn-soft" onclick="toggleBotScheduleBox()"><svg class="ic" aria-hidden="true"><use href="#ic-clock"/></svg> Hẹn giờ gửi / Lặp định kỳ</button>
                </div>
                <div id="bot-send-result" style="margin-top:10px; font-size:12.5px;"></div>

                <div id="bot-schedule-box" class="inset-panel" style="margin-top:14px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                    <div style="font-size:13px; font-weight:700; color:var(--text-main);"><svg class="ic" aria-hidden="true"><use href="#ic-clock"/></svg> 2. Đặt lịch hẹn giờ Bot tự nhắn vào nhóm đã tick (Múi giờ Việt Nam)</div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                      <button type="button" class="btn btn-soft btn-sm" onclick="setQuickBotScheduleOffset(15)">+15 phút</button>
                      <button type="button" class="btn btn-soft btn-sm" onclick="setQuickBotScheduleOffset(30)">+30 phút</button>
                      <button type="button" class="btn btn-soft btn-sm" onclick="setQuickBotScheduleOffset(60)">+1 giờ</button>
                    </div>
                  </div>
                  <div class="form-grid" style="margin-bottom:10px;">
                    <div class="field">
                      <label>Kiểu lịch chạy</label>
                      <select class="select" id="fw-sched-kind" onchange="onBotScheduleKindChange()">
                        <option value="once">Gửi 1 lần đúng Ngày &amp; Giờ</option>
                        <option value="daily">Lặp hàng ngày theo giờ</option>
                        <option value="weekly">Lặp theo thứ trong tuần</option>
                        <option value="every">Lặp mỗi X phút</option>
                      </select>
                    </div>
                    <div class="field">
                      <label>Tên gợi nhớ lịch hẹn (tuỳ chọn)</label>
                      <input class="input" id="fw-sched-name" placeholder="VD: Nhắc kiểm tra đơn hàng sáng T2">
                    </div>
                  </div>
                  <div id="fw-sched-once-fields" class="form-grid" style="margin-bottom:10px;">
                    <div class="field">
                      <label>Ngày gửi</label>
                      <input class="input" type="date" id="fw-sched-date">
                    </div>
                    <div class="field">
                      <label>Giờ gửi (HH:mm)</label>
                      <input class="input" type="time" id="fw-sched-time">
                    </div>
                  </div>
                  <div id="fw-sched-cron-fields" style="display:none; margin-bottom:10px;">
                    <div class="form-grid" style="margin-bottom:8px;">
                      <div class="field">
                        <label>Giờ chạy cố định (HH:mm)</label>
                        <input class="input" type="time" id="fw-sched-cron-time" value="09:00">
                      </div>
                      <div class="field" id="fw-sched-weekdays-wrap" style="display:none;">
                        <label>Chọn các thứ chạy trong tuần</label>
                        <div style="display:flex; gap:10px; flex-wrap:wrap; padding-top:6px; font-size:12.5px;">
                          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="fw-cron-dow" value="1" checked> T2</label>
                          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="fw-cron-dow" value="2" checked> T3</label>
                          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="fw-cron-dow" value="3" checked> T4</label>
                          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="fw-cron-dow" value="4" checked> T5</label>
                          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="fw-cron-dow" value="5" checked> T6</label>
                          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="fw-cron-dow" value="6"> T7</label>
                          <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" class="fw-cron-dow" value="0"> CN</label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div id="fw-sched-every-fields" style="display:none; margin-bottom:10px;">
                    <div class="field" style="max-width:260px;">
                      <label>Lặp lại sau mỗi (phút — tối thiểu 5 phút)</label>
                      <input class="input" type="number" min="5" id="fw-sched-minutes" value="60">
                    </div>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" id="btn-fw-schedule" onclick="createBotScheduleNow()"><svg class="ic" aria-hidden="true"><use href="#ic-clock"/></svg> Lưu lịch hẹn gửi qua Bot vào các nhóm đã chọn</button>
                </div>

                <div style="margin-top:16px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <div style="font-size:13px; font-weight:700;">3. Danh sách lịch hẹn giờ đã đặt cho Zalo Bot</div>
                    <button type="button" class="btn btn-soft btn-sm" onclick="loadBotSchedules()">↻ Tải lại lịch hẹn</button>
                  </div>
                  <div class="table-scroll" style="border:1px solid var(--border); border-radius:8px;">
                    <table>
                      <thead>
                        <tr>
                          <th>Tên lịch &amp; Nội dung tin nhắn</th>
                          <th style="min-width:160px;">Nhóm / Người nhận</th>
                          <th style="min-width:160px;">Lịch chạy</th>
                          <th style="min-width:135px;">Lần gửi tới / Trạng thái</th>
                          <th style="width:190px; text-align:center;">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody id="bot-schedules-tbody">
                        <tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:14px;">Đang tải danh sách lịch hẹn của Bot...</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <div class="card-title"><svg class="ic" aria-hidden="true"><use href="#ic-bell"/></svg> Gửi nhắc việc có @mention tag xanh thật trong nhóm Zalo (Qua Nick Cá Nhân)</div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                  Sử dụng tài khoản cá nhân để tag đúng UID thành viên, giúp người phụ trách nhận thông báo chuông ngay trên Zalo.
                </div>
              </div>
            </div>
            <div class="card-body">
              <div class="form-grid" style="margin-bottom:16px;">
                <div class="field">
                  <label>1. Chọn Nhóm Zalo nhận thông báo</label>
                  <select class="select" id="mention-group-select" onchange="loadGroupMembers()">
                    <option value="">-- Đang tải danh sách nhóm --</option>
                  </select>
                </div>
                <div class="field">
                  <label>2. Chọn Thành viên cần @tag</label>
                  <select class="select" id="mention-member-select">
                    <option value="">-- Chọn nhóm trước --</option>
                  </select>
                </div>
              </div>

              <div class="field" style="margin-bottom:16px;">
                <label>3. Chọn nhanh từ công việc (tuỳ chọn)</label>
                <select class="select" id="mention-task-preset" onchange="applyTaskPreset()">
                  <option value="">-- Tự nhập nội dung hoặc chọn 1 đầu việc --</option>
                </select>
              </div>

              <div class="field" style="margin-bottom:16px;">
                <label>4. Nội dung tin nhắn nhắc việc</label>
                <textarea class="textarea" id="mention-message" rows="3" placeholder="Ví dụ: nhờ anh/chị cập nhật giúp tiến độ bản vẽ kỹ thuật trước 17h chiều nay nhé!"></textarea>
              </div>

              <div style="display:flex; gap:10px; align-items:center;">
                <button class="btn btn-primary" id="btn-send-mention" onclick="sendMentionNow()"><svg class="ic" aria-hidden="true"><use href="#ic-bell"/></svg> Gửi @mention vào nhóm ngay</button>
                <span style="font-size:12px; color:var(--text-muted);" id="mention-hint"></span>
              </div>
            </div>
          </div>
        </section>


        <!-- TAB 4: QUẢN LÝ ZALO BOT & CÀI ĐẶT KẾT NỐI (CHỈ ADMIN) -->
        <section class="panel" id="panel-settings">
          <div class="card" style="margin-bottom:16px;">
            <div class="card-header">
              <div>
                <div class="card-title"><svg class="ic" aria-hidden="true"><use href="#ic-bot"/></svg> Quản lý &amp; Điều chỉnh Tài khoản Zalo Bot (Chỉ Admin)</div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                  Bật/tắt Bot, đổi tên, cập nhật Token hoặc điều chỉnh cách Bot phản hồi trong nhóm Zalo ngay tại đây.
                </div>
              </div>
              <button class="btn btn-soft btn-sm" onclick="loadAdminZaloBots()">↻ Làm mới danh sách Bot</button>
            </div>
            <div class="card-body">
              <div id="admin-zalo-bots-list" style="display:flex; flex-direction:column; gap:12px; margin-bottom:18px;">
                <div style="font-size:12.5px; color:var(--text-muted);">Đang tải danh sách Zalo Bot...</div>
              </div>

              <div style="padding-top:14px; border-top:1px solid var(--border);">
                <div style="font-size:13px; font-weight:700; margin-bottom:10px;"><svg class="ic" aria-hidden="true"><use href="#ic-plus"/></svg> Thêm Zalo Bot mới</div>
                <div style="display:grid; grid-template-columns:1fr 1.6fr auto; gap:10px; align-items:end;">
                  <div class="field">
                    <label>Tên hiển thị Bot</label>
                    <input class="input" id="new-bot-label" placeholder="VD: Bot CSKH Khởi Minh">
                  </div>
                  <div class="field">
                    <label>Zalo Bot Token</label>
                    <input class="input" id="new-bot-token" type="password" placeholder="Dán Bot Token từ Zalo Bot Platform...">
                  </div>
                  <button class="btn btn-primary" onclick="createAdminZaloBot()">+ Thêm &amp; Khởi động Bot</button>
                </div>
              </div>
            </div>
          </div>

          <div class="card" style="margin-bottom:16px;">
            <div class="card-header">
              <div>
                <div class="card-title"><svg class="ic" aria-hidden="true"><use href="#ic-phone"/></svg> Kết nối Tài khoản Zalo Cá Nhân (Quét mã QR)</div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">
                  Kết nối tài khoản Zalo cá nhân để ấn <strong>Trả lời (Reply)</strong> trực tiếp vào tin nhắn trong nhóm là chuyển tiếp được sang nhóm khác (không cần copy/paste), đồng thời bật quét kho tài liệu &amp; @mention thành viên nhóm.
                </div>
              </div>
              <span class="badge muted" id="settings-personal-status-badge">Đang kiểm tra...</span>
            </div>
            <div class="card-body">
              <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
                <button class="btn btn-primary" id="btn-start-zalo-qr" onclick="startPersonalZaloQr()"><svg class="ic" aria-hidden="true"><use href="#ic-camera"/></svg> Lấy mã QR đăng nhập Zalo</button>
                <button class="btn btn-soft" id="btn-disconnect-zalo" style="display:none; color:#dc2626;" onclick="disconnectPersonalZalo()"><svg class="ic" aria-hidden="true"><use href="#ic-link"/></svg> Ngắt kết nối Zalo cá nhân</button>
                <span style="font-size:12px; color:var(--text-muted);">Trạng thái Zalo Bot: <strong style="color:var(--primary);">Bot Trợ Lý Jay đang hoạt động</strong></span>
              </div>
              <div id="personal-qr-box" style="display:none; margin-top:16px; padding:16px; border:1px dashed var(--border); border-radius:10px; background:var(--bg-canvas); align-items:center; gap:18px; flex-wrap:wrap;">
                <div id="personal-qr-img-wrap" style="width:200px; height:200px; display:flex; align-items:center; justify-content:center; border:1px solid var(--border); border-radius:8px; background:#fff;">
                  <span style="font-size:12px; color:var(--text-muted);">Đang tạo mã QR...</span>
                </div>
                <div style="flex:1; min-width:220px;">
                  <div id="personal-qr-msg" style="font-size:13.5px; font-weight:700; color:var(--text-main); margin-bottom:6px;">Đang khởi tạo phiên đăng nhập QR...</div>
                  <div style="font-size:12px; color:var(--text-muted); line-height:1.6;">
                    1. Mở ứng dụng <strong>Zalo</strong> trên điện thoại.<br>
                    2. Chọn biểu tượng <strong>Quét mã QR</strong> ở góc trên bên phải.<br>
                    3. Quét mã và bấm <strong>Đăng nhập / Xác nhận</strong> trên điện thoại.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <div class="card-title">Cấu hình Google Drive &amp; Nhóm mặc định</div>
            </div>
            <div class="card-body">
              <div class="form-grid" style="margin-bottom:16px;">
                <div class="field">
                  <label>Tên thư mục gốc trên Google Drive</label>
                  <input class="input" id="cfg-root-name" placeholder="Khởi Minh Drive">
                </div>
                <div class="field">
                  <label>Google Drive Folder ID (để trống sẽ tự tạo)</label>
                  <input class="input" id="cfg-root-id" placeholder="Tự động tạo nếu để trống">
                </div>
                <div class="field">
                  <label>Google OAuth Access Token</label>
                  <input class="input" id="cfg-access-token" type="password" placeholder="ya29.a0...">
                </div>
                <div class="field">
                  <label>Google OAuth Refresh Token (tuỳ chọn)</label>
                  <input class="input" id="cfg-refresh-token" type="password" placeholder="1//0g...">
                </div>
                <div class="field">
                  <label>OAuth Client ID (nếu dùng Refresh Token)</label>
                  <input class="input" id="cfg-client-id" placeholder="xxxx.apps.googleusercontent.com">
                </div>
                <div class="field">
                  <label>OAuth Client Secret</label>
                  <input class="input" id="cfg-client-secret" type="password" placeholder="GOCSPX-...">
                </div>
              </div>
              <div style="display:flex; gap:10px; align-items:center;">
                <button class="btn btn-primary" onclick="saveDriveSettings()"><svg class="ic" aria-hidden="true"><use href="#ic-save"/></svg> Lưu cấu hình Drive</button>
                <a href="/" target="_blank" class="btn btn-soft"><svg class="ic" aria-hidden="true"><use href="#ic-key"/></svg> Mở Dashboard quản lý tài khoản Zalo &amp; AI Model</a>
              </div>
            </div>
          </div>
        </section>

      </div>
    </main>
  </div>

  <div id="admin-login-modal" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); z-index:999; align-items:center; justify-content:center; padding:16px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:12px; width:100%; max-width:380px; padding:22px; box-shadow:0 20px 40px rgba(43,40,35,0.18);">
      <div style="font-size:16px; font-weight:700; color:var(--text-main); margin-bottom:6px;"><svg class="ic" aria-hidden="true"><use href="#ic-lock"/></svg> Đăng nhập Quản trị viên (Admin)</div>
      <div style="font-size:12.5px; color:var(--text-muted); margin-bottom:14px;">
        Phần điều chỉnh Zalo Bot, chuyển tiếp nhóm và kết nối tài khoản chỉ dành riêng cho Quản trị viên.
      </div>
      <div class="field" style="margin-bottom:14px;">
        <label>Mã PIN Admin (mặc định 123456)</label>
        <input class="input" id="admin-pin-input" type="password" placeholder="Nhập mã PIN..." onkeydown="if(event.key==='Enter') submitAdminLogin()">
      </div>
      <div id="admin-login-err" style="display:none; color:#dc2626; font-size:12px; margin-bottom:10px;"></div>
      <div style="display:flex; justify-content:flex-end; gap:8px;">
        <button class="btn btn-soft" onclick="closeAdminLoginModal()">Đóng</button>
        <button class="btn btn-primary" onclick="submitAdminLogin()">Xác nhận đăng nhập</button>
      </div>
    </div>
  </div>

  <div id="checklist-transition-modal" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); z-index:1000; align-items:center; justify-content:center; padding:16px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:12px; width:100%; max-width:540px; padding:22px; box-shadow:0 20px 40px rgba(43,40,35,0.18);">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; margin-bottom:6px;">
        <div id="cl-modal-title" style="font-size:15.5px; font-weight:700; color:var(--text-main);">Xác nhận đầu mục công việc</div>
        <span id="cl-modal-target-badge" class="badge"></span>
      </div>
      <div id="cl-modal-subtitle" style="font-size:12.5px; color:var(--text-muted); margin-bottom:14px; line-height:1.45;">
        Vui lòng tick (&#9745;) vào những đầu mục đã làm. Những đầu mục không tick sẽ được đánh dấu là <strong>Bị huỷ</strong>.
      </div>
      <div id="cl-modal-items" style="display:flex; flex-direction:column; gap:8px; max-height:320px; overflow-y:auto; margin-bottom:16px;"></div>
      <div style="display:flex; justify-content:flex-end; flex-wrap:wrap; gap:8px;">
        <button class="btn btn-soft" onclick="closeChecklistTransitionModal()">Đóng / Huỷ thao tác</button>
        <button id="cl-modal-keep-btn" class="btn" style="display:none;" onclick="confirmChecklistTransition(false)"><svg class="ic" aria-hidden="true"><use href="#ic-clock"/></svg> Lưu mục đã tick (Giữ mục còn lại làm tiếp)</button>
        <button id="cl-modal-confirm-btn" class="btn btn-primary" onclick="confirmChecklistTransition(true)"><svg class="ic" aria-hidden="true"><use href="#ic-check"/></svg> Xác nhận (Mục không tick = Bị huỷ)</button>
      </div>
    </div>
  </div>

  <div class="toast-box" id="toast-box"></div>

  <script>
    ${renderStaticFetchInterceptorScript()}
    var wtData = { settings: {}, members: [], tasks: [] };
    var zaloGroups = [];
    var groupMembers = [];

    function showToast(msg, isErr) {
      var box = document.getElementById('toast-box');
      var el = document.createElement('div');
      el.className = 'toast ' + (isErr ? 'err' : 'ok');
      el.textContent = msg;
      box.appendChild(el);
      setTimeout(function() { el.remove(); }, 4200);
    }

    function esc(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function ic(name) {
      return '<svg class="ic" aria-hidden="true"><use href="#ic-' + name + '"/></svg>';
    }

    var activeBu = 'KM Gift';
    var projectLevel = 'master'; // 'master' | 'detail'
    var BUSINESS_UNITS = [
      { value: 'KM Gift', label: 'KM Gift', fullName: 'Khởi Minh Gift' },
      { value: 'KM Brand', label: 'KM Brand', fullName: 'KM Brand' },
      { value: 'Homeplanner', label: 'Homeplanner', fullName: 'Homeplanner' }
    ];

    function buDisplayName(bu) {
      var hit = BUSINESS_UNITS.find(function(x) { return x.value === bu; });
      return hit ? hit.fullName : 'Khởi Minh Gift';
    }

    function buOptionsHtml(selected) {
      var cur = selected || 'KM Gift';
      return BUSINESS_UNITS.map(function(u) {
        return '<option value="' + u.value + '"' + (cur === u.value ? ' selected' : '') + '>' + u.label + '</option>';
      }).join('');
    }

    function openBusinessUnit(bu) {
      activeBu = bu;
      document.getElementById('filter-bu').value = bu;
      var newBuSel = document.getElementById('new-km-bu');
      if (newBuSel) newBuSel.value = bu;
      projectLevel = 'master';
      switchTab('projects');
      backToMasterProjects();
    }

    function backToMasterProjects() {
      projectLevel = 'master';
      document.getElementById('projects-master-view').style.display = 'block';
      document.getElementById('project-detail-view').style.display = 'none';
      document.getElementById('topbar-title').textContent = 'Dự án ' + buDisplayName(activeBu);
      loadProjectsData(activeProjectId);
    }

    async function openProjectDetail(pid) {
      projectLevel = 'detail';
      activeProjectId = pid;
      document.getElementById('projects-master-view').style.display = 'none';
      document.getElementById('project-detail-view').style.display = 'block';
      await loadProjectsData(pid);
      if (pmData && pmData.activeProject && pmData.activeProject.business_unit) {
        activeBu = pmData.activeProject.business_unit;
        document.querySelectorAll('.nav-item').forEach(function(btn) {
          var bTab = btn.getAttribute('data-tab');
          var bBu = btn.getAttribute('data-bu');
          btn.classList.toggle('active', bTab === 'projects' && bBu === activeBu);
        });
      }
      setProjectView('costs');
    }

    function switchTab(tab) {
      if ((tab === 'mention' || tab === 'settings') && !isAdminMode) {
        openAdminLoginModal(tab);
        return;
      }
      var titles = {
        projects: 'Dự án ' + buDisplayName(activeBu),
        customers: 'Khách hàng & Tính Lợi Nhuận Dự Án',
        vendors: 'Nhà cung cấp & Freelancer',
        products: 'Danh mục Sản phẩm & SLA chuẩn',
        tracker: 'Theo dõi tiến độ công việc',
        drive: 'Kho tài liệu & Google Drive AI',
        mention: 'Nhắc việc & Gửi tin qua Zalo Bot (Admin)',
        settings: 'Quản lý Zalo Bot & Kết nối (Admin)'
      };
      document.getElementById('topbar-title').textContent = titles[tab] || 'Khởi Minh Workspace';
      document.querySelectorAll('.nav-item').forEach(function(btn) {
        var bTab = btn.getAttribute('data-tab');
        var bBu = btn.getAttribute('data-bu');
        if (tab === 'projects') {
          btn.classList.toggle('active', bTab === 'projects' && bBu === activeBu);
        } else {
          btn.classList.toggle('active', bTab === tab);
        }
      });
      document.querySelectorAll('.panel').forEach(function(p) {
        p.classList.toggle('active', p.id === 'panel-' + tab);
      });
      document.getElementById('sidebar').classList.remove('open');
      if (tab === 'projects') loadProjectsData(activeProjectId);
      if (tab === 'customers') loadCustomersTab();
      vendorReturn = null;
      refreshPartnerOptions();
      if (tab === 'vendors') loadVendorsTab();
      if (tab === 'products') loadProductsTab();
      if (tab === 'drive') loadAssets();
      if (tab === 'mention') {
        loadBotForwarding();
        if (zaloGroups.length === 0) loadZaloGroups();
      }
      if (tab === 'settings') {
        loadPersonalStatus();
        loadAdminZaloBots();
      }
    }

    var pmData = { projects: [], activeProject: null, stages: [], tasks: [], members: [] };
    var activeProjectId = 0;
    var projectViewMode = 'costs';
    var draggedTaskId = null;
    var projectCostsData = { costs: [], quotation: {}, summary: {} };

    function setProjectView(mode) {
      projectViewMode = mode;
      document.getElementById('project-kanban-view').style.display = (mode === 'kanban' || mode === 'stages') ? 'grid' : 'none';
      document.getElementById('project-table-view').style.display = mode === 'table' ? 'block' : 'none';
      document.getElementById('project-costs-view').style.display = mode === 'costs' ? 'block' : 'none';
      document.getElementById('btn-view-stages').className = 'btn btn-sm ' + (mode === 'stages' ? 'btn-soft' : '');
      var btnKanban = document.getElementById('btn-view-kanban');
      if (btnKanban) btnKanban.className = 'btn btn-sm ' + (mode === 'kanban' ? 'btn-soft' : '');
      document.getElementById('btn-view-table').className = 'btn btn-sm ' + (mode === 'table' ? 'btn-soft' : '');
      document.getElementById('btn-view-costs').className = 'btn btn-sm ' + (mode === 'costs' ? 'btn-soft' : '');
      if (mode === 'costs') loadProjectCosts();
      renderProjectsTab();
    }

    async function loadProjectCosts() {
      if (!activeProjectId) return;
      try {
        var res = await fetch('/portal/api/projects/' + activeProjectId + '/costs');
        var data = await res.json();
        if (!data.ok) return;
        projectCostsData = data;
        renderProjectCosts();
      } catch (e) {}
    }

    function fmtVnd(n) {
      return Number(n || 0).toLocaleString('vi-VN') + ' ₫';
    }

    function parseVndNumber(val) {
      return Number(String(val || '').replace(/[^0-9]/g, '')) || 0;
    }

    function formatVndInputLive(inp) {
      var raw = String(inp.value || '').replace(/[^0-9]/g, '');
      inp.value = raw ? Number(raw).toLocaleString('vi-VN') : '';
    }

    function renderProjectCosts() {
      var sum = projectCostsData.summary || {};
      var q = projectCostsData.quotation || {};
      var costs = projectCostsData.costs || [];
      var stages = pmData.stages || [];
      var vatPct = Number(q.vat_percent !== undefined && q.vat_percent !== null ? q.vat_percent : 8);
      var totalRev = Number(sum.totalRevenue !== undefined ? sum.totalRevenue : sum.totalQuoteExclVat) || 0;

      document.getElementById('cost-kpi-total').textContent = fmtVnd(sum.totalCost);
      document.getElementById('cost-kpi-quote').textContent = fmtVnd(totalRev);
      var revInclVatCb = document.getElementById('cost-kpi-rev-incl-vat');
      var showRevInclVat = !revInclVatCb || revInclVatCb.checked;
      var revLabelEl = document.getElementById('cost-kpi-vat-label');
      if (revLabelEl) revLabelEl.textContent = showRevInclVat ? 'Doanh thu (Gồm VAT)' : 'Doanh thu (Chưa VAT)';
      document.getElementById('cost-kpi-vat').textContent = fmtVnd(showRevInclVat ? sum.totalQuoteInclVat : totalRev);
      document.getElementById('cost-kpi-vat-sub').textContent = showRevInclVat
        ? ('VAT ' + vatPct + '%: ' + fmtVnd(sum.vatAmount) + ' • Chưa VAT: ' + fmtVnd(totalRev))
        : ('VAT ' + vatPct + '%: ' + fmtVnd(sum.vatAmount) + ' • Gồm VAT: ' + fmtVnd(sum.totalQuoteInclVat));
      var costProfVal = Number(sum.estimatedProfit) || 0;
      var costProfEl = document.getElementById('cost-kpi-profit');
      costProfEl.textContent = fmtVnd(costProfVal);
      costProfEl.style.color = costProfVal < 0 ? '#DC2626' : (costProfVal > 0 ? '#059669' : 'var(--text-main)');
      document.getElementById('cost-kpi-margin').textContent = '= Doanh thu (chưa VAT) - Tổng chi phí (Biên ' + (sum.profitMarginPct || 0) + '%)';

      document.getElementById('q-contract-code').value = projectCostsData.contract_code || (pmData.activeProject && pmData.activeProject.contract_code) || '';
      document.getElementById('q-cust-name').value = q.customer_name || '';
      document.getElementById('q-cust-tax').value = q.customer_tax_code || '';
      document.getElementById('q-contact-name').value = q.contact_name || '';
      document.getElementById('q-contact-phone').value = q.contact_phone || '';
      document.getElementById('q-contact-position').value = q.contact_position || '';
      document.getElementById('q-cust-address').value = q.customer_address || '';
      document.getElementById('q-cust-bank-account').value = q.customer_bank_account || '';
      document.getElementById('q-cust-bank-name').value = q.customer_bank_name || '';
      document.getElementById('q-cust-invoice-email').value = q.customer_invoice_email || '';
      document.getElementById('q-contract-date').value = q.contract_date || '';
      document.getElementById('q-delivery-date').value = q.delivery_date || '';
      document.getElementById('q-client-tier').value = q.client_tier || 'Tùy chỉnh';
      document.getElementById('q-default-markup').value = (q.default_markup !== undefined && q.default_markup !== null && q.default_markup !== '') ? Number(q.default_markup) : 0;
      document.getElementById('q-vat-percent').value = vatPct;
      document.getElementById('q-display-mode').value = q.display_mode || 'selected';
      document.getElementById('q-payment-terms').value = q.payment_terms || '';
      setAdvancePercent(q.advance_percent === undefined || q.advance_percent === null ? 50 : Number(q.advance_percent));
      document.getElementById('q-bank-info').value = q.bank_info || DEFAULT_KM_BANK_INFO;
      document.getElementById('q-bank-qr-url').value = q.bank_qr_url || '';
      renderVietQrPreview();

      var sumLine = document.getElementById('quote-meta-summary-line');
      if (sumLine) {
        var cCode = document.getElementById('q-contract-code').value.trim();
        var cName = document.getElementById('q-cust-name').value.trim();
        var cTax = document.getElementById('q-cust-tax').value.trim();
        var cRep = document.getElementById('q-contact-name').value.trim();
        var cPhone = document.getElementById('q-contact-phone').value.trim();
        var parts = [];
        if (cName) parts.push('<strong>' + esc(cName) + '</strong>');
        if (cTax) parts.push('MST: ' + esc(cTax));
        if (cRep || cPhone) parts.push('Đại diện: ' + esc([cRep, cPhone].filter(Boolean).join(' - ')));
        if (cCode) parts.push('Mã HĐ: <code>' + esc(cCode) + '</code>');
        sumLine.innerHTML = parts.length > 0 ? parts.join(' &nbsp;•&nbsp; ') : 'Chưa nhập thông tin khách hàng — bấm nút bên phải để nhập 1 lần.';
      }
      syncDocVisibilityByProgress();

      var custDl = document.getElementById('customer-datalist');
      if (custDl) {
        custDl.innerHTML = (projectCostsData.knownCustomers || []).map(function(cu) {
          return '<option value="' + esc(cu.name) + '"></option>';
        }).join('');
      }
      refreshPartnerOptions();

      var selCount = costs.filter(function(c) { return Number(c.show_in_quote !== undefined ? c.show_in_quote : 1) !== 0; }).length;
      var selSum = costs
        .filter(function(c) { return Number(c.show_in_quote !== undefined ? c.show_in_quote : 1) !== 0; })
        .reduce(function(s, c) { return s + (Number(c.quote_line_total) || 0); }, 0);
      var masterChk = document.getElementById('chk-all-costs-quote');
      if (masterChk) {
        masterChk.checked = costs.length > 0 && selCount === costs.length;
        masterChk.indeterminate = selCount > 0 && selCount < costs.length;
      }
      var selPill = document.getElementById('cost-quote-selection-pill');
      if (selPill) {
        selPill.innerHTML = costs.length > 0
          ? ('<svg class="ic"><use href="#ic-check"/></svg> Đang chọn <strong>' + selCount + '/' + costs.length + '</strong> hạng mục vào Báo giá • Giá trị BG (chưa VAT): <strong>' + fmtVnd(selSum) + '</strong>')
          : '';
      }

      var revTbody = document.getElementById('project-revenues-tbody');
      var revenues = projectCostsData.revenues || [];
      var revPill = document.getElementById('revenue-set-summary-pill');
      if (revPill) {
        if (revenues.length > 0 && !isStaffUser()) {
          revPill.textContent = 'Đang dùng Bảng Doanh thu SET (' + revenues.length + ' dòng) — Tổng chưa VAT: ' + fmtVnd(sum.totalQuoteExclVat) + ' • Có VAT: ' + fmtVnd(sum.totalQuoteInclVat) + ' (không bị Chi phí bên dưới ghi đè)';
        } else {
          revPill.textContent = 'Nhập trực tiếp Doanh thu theo SET A/B/C mà không cần có Chi phí trước; thêm Chi phí bên dưới sẽ không ghi đè Doanh thu.';
        }
      }
      if (revTbody) {
        if (revenues.length === 0) {
          revTbody.innerHTML = '<tr><td colspan="11" style="text-align:center; color:var(--text-muted); padding:16px;">Chưa có dòng doanh thu theo SET. Bấm "+ Thêm dòng Doanh thu (SET)" để nhập doanh thu độc lập.</td></tr>';
        } else {
          revTbody.innerHTML = revenues.map(function(r) {
            var checked = Number(r.show_in_quote !== undefined ? r.show_in_quote : 1) !== 0;
            return '<tr' + (checked ? '' : ' style="opacity:0.7; background:#FAF9F6;"') + '>' +
              '<td style="text-align:center;"><input type="checkbox" style="width:16px; height:16px; cursor:pointer; accent-color:var(--primary);" ' + (checked ? 'checked' : '') + ' onchange="updateRevenueRow(' + r.id + ', {show_in_quote: this.checked ? 1 : 0})"></td>' +
              '<td><div style="display:flex; gap:8px; align-items:center;">' + revenueThumb(r) + '<div title="Sửa ở nút Cập nhật sản phẩm" onclick="peLockedHint()" style="font-weight:700; min-width:140px; white-space:pre-wrap; word-break:break-word; cursor:not-allowed;">' + esc(r.set_name || '') + '</div></div></td>' +
              '<td><input class="wt-cell-input" readonly title="Sửa ở nút Cập nhật sản phẩm" onclick="peLockedHint()" style="width:48px; text-align:center; cursor:not-allowed;" value="' + esc(r.unit || 'bộ') + '"></td>' +
              '<td><input type="number" readonly title="Sửa ở nút Cập nhật sản phẩm" onclick="peLockedHint()" class="wt-cell-input" style="width:68px; text-align:center; font-variant-numeric:tabular-nums; cursor:not-allowed;" value="' + (r.quantity || 1) + '"></td>' +
              '<td><input type="text" readonly title="Sửa ở nút Cập nhật sản phẩm" onclick="peLockedHint()" class="wt-cell-input" style="width:104px; text-align:right; font-variant-numeric:tabular-nums; font-weight:600; cursor:not-allowed;" value="' + Number(r.unit_price_excl_vat || 0).toLocaleString('vi-VN') + '"></td>' +
              '<td><input type="number" readonly onclick="peLockedHint()" class="wt-cell-input" style="width:54px; text-align:center; font-variant-numeric:tabular-nums; cursor:not-allowed;" title="Chiết khấu (%) — đơn giá sau CK: ' + Number(r.unit_after_discount || 0).toLocaleString('vi-VN') + '. Sửa ở nút Cập nhật sản phẩm" value="' + (Number(r.discount_percent) || 0) + '"></td>' +
              '<td><select class="select" style="height:30px; font-size:11.5px; width:68px; padding:0 6px;" onchange="updateRevenueRow(' + r.id + ', {vat_percent: Number(this.value) || 0})">' +
                '<option value="0"' + (Number(r.vat_percent) === 0 ? ' selected' : '') + '>0%</option>' +
                '<option value="8"' + (Number(r.vat_percent) === 8 ? ' selected' : '') + '>8%</option>' +
                '<option value="10"' + (Number(r.vat_percent) === 10 ? ' selected' : '') + '>10%</option>' +
              '</select></td>' +
              '<td style="text-align:right; font-variant-numeric:tabular-nums; font-weight:700; color:var(--primary); white-space:nowrap;">' + fmtVnd(r.line_excl_vat) + '</td>' +
              '<td style="text-align:right; font-variant-numeric:tabular-nums; font-weight:700; white-space:nowrap;">' + fmtVnd(r.line_incl_vat) + '</td>' +
              '<td><div title="Sửa ở nút Cập nhật sản phẩm" onclick="peLockedHint()" style="min-width:120px; font-size:11.5px; white-space:pre-wrap; word-break:break-word; cursor:not-allowed;">' + esc(r.notes || '') + '</div></td>' +
              '<td style="text-align:center; position:sticky; right:0; background:#fff; box-shadow:-2px 0 4px rgba(43,40,35,0.05);"><button type="button" class="btn btn-sm" style="height:28px; color:#DC2626;" title="Xóa dòng doanh thu" onclick="deleteRevenueItem(' + r.id + ')">✕</button></td>' +
            '</tr>';
          }).join('');
        }
      }

      var tbody = document.getElementById('project-costs-tbody');
      if (costs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:24px;">Chưa có khoản chi nào. Bấm "+ Thêm khoản chi / Hạng mục" để nhập chi phí (đã gồm VAT/Thuế TNCN).</td></tr>';
        return;
      }

      tbody.innerHTML = costs.map(costRowHtml).join('');
      loadCostLinks();
    }

    function readFileAsDataUrl(file) {
      return new Promise(function(resolve, reject) {
        var r = new FileReader();
        r.onload = function() { resolve(String(r.result || '')); };
        r.onerror = function() { reject(new Error('Không đọc được file')); };
        r.readAsDataURL(file);
      });
    }

    // Ảnh sản phẩm ở bảng doanh thu: bấm ô ảnh để chọn, ảnh này đi vào báo giá
    function revenueThumb(r) {
      var inner = r.product_image
        ? '<img src="' + esc(r.product_image) + '" alt="" style="width:100%; height:100%; object-fit:cover; display:block;">'
        : '<span style="font-size:10.5px; color:var(--text-muted);">+ Ảnh</span>';
      return '<label title="' + (r.product_image ? 'Đổi ảnh sản phẩm' : 'Thêm ảnh sản phẩm') + '" style="width:44px; height:44px; flex-shrink:0; display:flex; align-items:center; justify-content:center; border:1px ' + (r.product_image ? 'solid' : 'dashed') + ' var(--border-input); background:var(--aux-muted); cursor:pointer; overflow:hidden;">' +
        inner + '<input type="file" accept="image/*" style="display:none;" onchange="pickRevenueImage(' + r.id + ', this)"></label>';
    }
    function pickRevenueImage(revId, input) {
      var file = input.files[0];
      if (!file) return;
      if (file.size > 6 * 1024 * 1024) { showToast('Ảnh sản phẩm tối đa 6MB', true); return; }
      readProductImageAsDataUrl(file, 640).then(function(dataUrl) { updateRevenueRow(revId, { product_image: dataUrl }); });
    }
    function readProductImageAsDataUrl(file, maxDim) {
      var limit = maxDim || 640;
      return readFileAsDataUrl(file).then(function(rawUrl) {
        return new Promise(function(resolve) {
          var img = new Image();
          img.onload = function() {
            var w = img.naturalWidth || img.width;
            var h = img.naturalHeight || img.height;
            if (!w || !h || (w <= limit && h <= limit && file.size <= 350000)) {
              resolve(rawUrl);
              return;
            }
            var ratio = Math.min(limit / w, limit / h);
            var canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(w * ratio));
            canvas.height = Math.max(1, Math.round(h * ratio));
            var ctx = canvas.getContext('2d');
            if (!ctx) { resolve(rawUrl); return; }
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            try {
              resolve(canvas.toDataURL('image/jpeg', 0.88));
            } catch (e) {
              resolve(rawUrl);
            }
          };
          img.onerror = function() { resolve(rawUrl); };
          img.src = rawUrl;
        });
      });
    }

    async function clearCostProductImage(costId) {
      await updateCostRow(costId, { product_image: '' });
      showToast('Đã xoá ảnh sản phẩm');
    }

    async function uploadCostProductImage(costId, inp) {
      var file = inp && inp.files && inp.files[0];
      if (!file) return;
      if (file.size > 6 * 1024 * 1024) {
        showToast('Ảnh sản phẩm tối đa 6MB', true);
        return;
      }
      var dataUrl = await readProductImageAsDataUrl(file, 640);
      await updateCostRow(costId, { product_image: dataUrl });
      showToast('Đã gắn ảnh sản phẩm cho báo giá!');
    }

    async function uploadCostAttachment(costId, inp) {
      var file = inp && inp.files && inp.files[0];
      if (!file) return;
      if (file.size > 4 * 1024 * 1024) {
        showToast('File tối đa 4MB để đảm bảo tốc độ', true);
        return;
      }
      var dataUrl = await readFileAsDataUrl(file);
      await updateCostRow(costId, { attachment_name: file.name, attachment_data: dataUrl });
      showToast('Đã đính kèm chứng từ: ' + file.name);
    }

    async function uploadBankQrFile(inp) {
      var file = inp && inp.files && inp.files[0];
      if (!file) return;
      var dataUrl = await readFileAsDataUrl(file);
      document.getElementById('q-bank-qr-url').value = dataUrl;
      await saveQuotationMeta(false);
      showToast('Đã tải ảnh QR thanh toán!');
    }

    function startRenameProject() {
      var pid = activeProjectId;
      var titleEl = document.getElementById('active-project-title');
      if (!pid || !titleEl || titleEl.querySelector('input')) return;
      var oldName = titleEl.textContent || '';
      var inp = document.createElement('input');
      inp.className = 'input';
      inp.value = oldName;
      inp.maxLength = 200;
      inp.setAttribute('aria-label', 'Tên dự án');
      inp.style.cssText = 'height:32px; min-width:320px; font-size:15px; font-weight:600;';
      titleEl.textContent = '';
      titleEl.appendChild(inp);
      inp.focus();
      inp.select();
      var done = false;
      async function finish(save) {
        if (done) return;
        done = true;
        var name = inp.value.trim();
        titleEl.textContent = oldName;
        if (!save || !name || name === oldName) return;
        try {
          var res = await fetch('/portal/api/projects/' + pid, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name })
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          titleEl.textContent = name;
          showToast('Đã đổi tên dự án');
          await loadProjectsData(pid);
          renderCustomersTab();
        } catch (e) {
          showToast('Không đổi được tên dự án', true);
        }
      }
      inp.addEventListener('keydown', function(ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); finish(true); }
        else if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
      });
      inp.addEventListener('blur', function() { finish(true); });
    }

    async function changeOrderStage(value) {
      var res = await fetch('/portal/api/projects/' + activeProjectId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_stage: value })
      });
      showToast(res.ok ? 'Đã chuyển tình trạng đơn: ' + value : 'Không lưu được tình trạng đơn', !res.ok);
      await loadProjectsData(activeProjectId);
    }

    async function updateProjectContractCode(pid, val) {
      await fetch('/portal/api/projects/' + pid, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contract_code: String(val || '').trim() })
      });
      showToast('Đã cập nhật Mã Hợp đồng');
      await loadProjectsData(activeProjectId);
      renderCustomersTab();
    }

    async function changeProjectCustomer(pid, custIdVal) {
      await fetch('/portal/api/projects/' + pid, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: custIdVal ? Number(custIdVal) : null })
      });
      showToast('Đã cập nhật khách hàng sở hữu dự án');
      await loadProjectsData(activeProjectId);
      renderCustomersTab();
    }

    var activeCustomerId = null;
    var customerLevel = 'master'; // 'master' | 'detail'
    var customerBuFilter = 'ALL';
    var customerDetailBuFilter = 'ALL';

    function setCustomerBuFilter(bu) {
      customerBuFilter = bu;
      document.querySelectorAll('.cust-bu-pill').forEach(function(b) {
        b.className = 'btn btn-sm cust-bu-pill ' + (b.getAttribute('data-bu') === bu ? 'btn-soft' : '');
      });
      renderCustomersTab();
    }

    function setCustomerDetailBuFilter(bu) {
      customerDetailBuFilter = bu;
      document.querySelectorAll('.cust-det-bu-pill').forEach(function(b) {
        b.className = 'btn btn-sm cust-det-bu-pill ' + (b.getAttribute('data-bu') === bu ? 'btn-soft' : '');
      });
      renderCustomersTab();
    }

    async function loadCustomersTab() {
      await loadProjectsData(activeProjectId);
      renderCustomersTab();
    }

    function backToCustomersMaster() {
      customerLevel = 'master';
      activeCustomerId = null;
      renderCustomersTab();
    }

    function openCustomerDetail(cid) {
      customerLevel = 'detail';
      activeCustomerId = Number(cid);
      customerDetailBuFilter = 'ALL';
      document.querySelectorAll('.cust-det-bu-pill').forEach(function(b) {
        b.className = 'btn btn-sm cust-det-bu-pill ' + (b.getAttribute('data-bu') === 'ALL' ? 'btn-soft' : '');
      });
      renderCustomersTab();
    }

    function toggleCustomerCreator() {
      var box = document.getElementById('customer-creator-box');
      if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
    }

    function toggleCustProjCreator() {
      var box = document.getElementById('cust-proj-creator');
      if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
    }

    function setCustomerLogoPreview(mode, dataUrl) {
      var prefix = mode === 'new' ? 'new-cust-logo' : 'cust-edit-logo';
      var hiddenEl = document.getElementById(prefix);
      var imgEl = document.getElementById(prefix + '-preview');
      var clrEl = document.getElementById(prefix + '-clear');
      if (hiddenEl) hiddenEl.value = dataUrl || '';
      if (imgEl) {
        imgEl.src = dataUrl || '';
        imgEl.style.display = dataUrl ? 'block' : 'none';
      }
      if (clrEl) clrEl.style.display = dataUrl ? 'inline-flex' : 'none';
    }

    function handleCustomerLogoUpload(inp, mode) {
      var file = inp && inp.files && inp.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        var img = new Image();
        img.onload = function() {
          var maxDim = 260;
          var w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            var ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          var outUrl = canvas.toDataURL('image/png');
          setCustomerLogoPreview(mode, outUrl);
          if (mode === 'edit') saveActiveCustomerMeta();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      inp.value = '';
    }

    function clearCustomerLogo(mode) {
      setCustomerLogoPreview(mode, '');
      if (mode === 'edit') saveActiveCustomerMeta();
    }

    async function createCustomer() {
      var name = document.getElementById('new-cust-name').value.trim();
      if (!name) { showToast('Vui lòng nhập tên khách hàng', true); return; }
      var cTypeEl = document.getElementById('new-cust-type');
      var logoEl = document.getElementById('new-cust-logo');
      var res = await fetch('/portal/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          customer_type: cTypeEl ? cTypeEl.value : 'enterprise',
          tax_code: document.getElementById('new-cust-tax').value.trim(),
          contact_name: document.getElementById('new-cust-contact').value.trim(),
          contact_phone: document.getElementById('new-cust-phone').value.trim(),
          notes: document.getElementById('new-cust-notes').value.trim(),
          logo_url: logoEl ? logoEl.value.trim() : ''
        })
      });
      var data = await res.json();
      if (data.ok) {
        ['new-cust-name', 'new-cust-tax', 'new-cust-contact', 'new-cust-phone', 'new-cust-notes'].forEach(function(id) {
          var el = document.getElementById(id); if (el) el.value = '';
        });
        setCustomerLogoPreview('new', '');
        if (cTypeEl) cTypeEl.value = 'enterprise';
        document.getElementById('customer-creator-box').style.display = 'none';
        showToast('Đã thêm khách hàng mới!');
        await loadCustomersTab();
        if (data.id) openCustomerDetail(data.id);
      } else {
        showToast(data.error || 'Lỗi thêm khách hàng', true);
      }
    }

    async function saveActiveCustomerMeta() {
      if (!activeCustomerId) return;
      var cTypeEl = document.getElementById('cust-edit-type');
      var logoEl = document.getElementById('cust-edit-logo');
      var payload = {
        name: document.getElementById('cust-edit-name').value.trim(),
        customer_type: cTypeEl ? cTypeEl.value : 'enterprise',
        tax_code: document.getElementById('cust-edit-tax').value.trim(),
        contact_name: document.getElementById('cust-edit-contact').value.trim(),
        contact_phone: document.getElementById('cust-edit-phone').value.trim(),
        notes: document.getElementById('cust-edit-notes').value.trim(),
        logo_url: logoEl ? logoEl.value.trim() : ''
      };
      await fetch('/portal/api/customers/' + activeCustomerId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      showToast('Đã tự động lưu thông tin khách hàng');
      await loadCustomersTab();
    }

    async function deleteActiveCustomer() {
      if (!activeCustomerId) return;
      if (!confirm('Xoá khách hàng này? (Các dự án đang gắn vẫn được giữ lại, chỉ bỏ liên kết)')) return;
      await fetch('/portal/api/customers/' + activeCustomerId, { method: 'DELETE' });
      showToast('Đã xoá khách hàng');
      backToCustomersMaster();
      await loadCustomersTab();
    }

    async function createProjectForCustomer() {
      if (!activeCustomerId) return;
      var name = document.getElementById('cust-new-proj-name').value.trim();
      if (!name) { showToast('Vui lòng nhập tên dự án', true); return; }
      var bu = document.getElementById('cust-new-proj-bu').value;
      var res = await fetch('/portal/api/projects/km-gift-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, businessUnit: bu, customerId: activeCustomerId })
      });
      var data = await res.json();
      if (data.ok) {
        document.getElementById('cust-new-proj-name').value = '';
        document.getElementById('cust-proj-creator').style.display = 'none';
        showToast('Đã tạo dự án "' + name + '" — mời chọn sản phẩm & SLA!');
        openProjectFromCustomer(data.id);
      } else {
        showToast(data.error || 'Lỗi tạo dự án', true);
      }
    }

    async function assignExistingProjectToCustomer() {
      if (!activeCustomerId) return;
      var sel = document.getElementById('cust-assign-proj-select');
      var pid = Number(sel && sel.value);
      if (!pid) { showToast('Vui lòng chọn dự án cần gán', true); return; }
      await fetch('/portal/api/projects/' + pid, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_id: activeCustomerId })
      });
      showToast('Đã gán dự án vào khách hàng!');
      await loadCustomersTab();
    }

    async function updateProjectVatInCustomerView(pid, val) {
      var vatPct = Math.max(0, Math.min(100, Number(val) || 0));
      await fetch('/portal/api/projects/' + pid + '/quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vat_percent: vatPct })
      });
      showToast('Đã cập nhật thuế VAT (' + vatPct + '%) & tính lại lợi nhuận');
      await loadCustomersTab();
    }

    async function openProjectFromCustomer(pid) {
      await openProjectDetail(pid);
      switchTab('projects');
      document.getElementById('projects-master-view').style.display = 'none';
      document.getElementById('project-detail-view').style.display = 'block';
    }

    function renderCustomersTab() {
      var mv = document.getElementById('customers-master-view');
      var dv = document.getElementById('customer-detail-view');
      if (!mv || !dv) return;

      var allProjects = pmData.projects || [];
      var allCustomers = pmData.customers || [];

      if (customerLevel === 'detail' && activeCustomerId) {
        var cust = allCustomers.find(function(c) { return Number(c.id) === Number(activeCustomerId); });
        if (!cust) {
          customerLevel = 'master';
        } else {
          mv.style.display = 'none';
          dv.style.display = 'block';
          document.getElementById('cust-detail-title').textContent = '' + cust.name;
          document.getElementById('cust-edit-name').value = cust.name || '';
          var editTypeEl = document.getElementById('cust-edit-type');
          if (editTypeEl) editTypeEl.value = cust.customer_type === 'retail' ? 'retail' : 'enterprise';
          document.getElementById('cust-edit-tax').value = cust.tax_code || '';
          document.getElementById('cust-edit-contact').value = cust.contact_name || '';
          document.getElementById('cust-edit-phone').value = cust.contact_phone || '';
          document.getElementById('cust-edit-notes').value = cust.notes || '';
          setCustomerLogoPreview('edit', cust.logo_url || '');

          var otherProjs = allProjects.filter(function(p) { return Number(p.customer_id) !== Number(cust.id); });
          var assignSel = document.getElementById('cust-assign-proj-select');
          if (assignSel) {
            assignSel.innerHTML = '<option value="">-- Gán thêm dự án có sẵn --</option>' + otherProjs.map(function(p) {
              return '<option value="' + p.id + '">' + esc(p.name) + ' (' + esc(p.business_unit || 'KM Gift') + ')</option>';
            }).join('');
          }

          var cProjsAll = allProjects.filter(function(p) { return Number(p.customer_id) === Number(cust.id); });
          var cProjs = customerDetailBuFilter === 'ALL'
            ? cProjsAll
            : cProjsAll.filter(function(p) { return (p.business_unit || 'KM Gift') === customerDetailBuFilter; });

          var sumRev = 0, sumVat = 0, sumCost = 0, sumProfit = 0;
          cProjs.forEach(function(p) {
            var rev = Number(p.total_revenue !== undefined ? p.total_revenue : p.total_quote) || 0;
            var vat = p.vat_amount !== undefined ? Number(p.vat_amount) : Math.round(rev * (Number(p.vat_percent !== undefined ? p.vat_percent : 8)) / 100);
            var cost = Number(p.total_cost) || 0;
            var prof = p.estimated_profit !== undefined ? Number(p.estimated_profit) : (rev - cost);
            sumRev += rev; sumVat += vat; sumCost += cost; sumProfit += prof;
          });
          var sumMargin = sumRev > 0 ? Math.round((sumProfit * 100) / sumRev) : 0;

          document.getElementById('cust-det-count').textContent = String(cProjs.length);
          document.getElementById('cust-det-bu-sub').textContent = customerDetailBuFilter === 'ALL'
            ? ('KM Gift: ' + cProjsAll.filter(function(p) { return p.business_unit === 'KM Gift'; }).length + ' • KM Brand: ' + cProjsAll.filter(function(p) { return p.business_unit === 'KM Brand'; }).length + ' • Homeplanner: ' + cProjsAll.filter(function(p) { return p.business_unit === 'Homeplanner'; }).length)
            : ('Đang lọc mảng: ' + buDisplayName(customerDetailBuFilter));
          document.getElementById('cust-det-rev').textContent = fmtVnd(sumRev);
          document.getElementById('cust-det-cost').textContent = fmtVnd(sumCost);
          var detProfEl = document.getElementById('cust-det-profit');
          detProfEl.textContent = fmtVnd(sumProfit);
          detProfEl.style.color = sumProfit < 0 ? '#DC2626' : (sumProfit > 0 ? '#059669' : 'var(--text-main)');
          document.getElementById('cust-det-margin').textContent = 'VAT: ' + fmtVnd(sumVat) + ' • Biên LN: ' + sumMargin + '%';

          var pTbody = document.getElementById('cust-projects-tbody');
          var pTfoot = document.getElementById('cust-projects-tfoot');
          if (cProjs.length === 0) {
            pTbody.innerHTML = '<tr><td colspan="11" style="text-align:center; color:var(--text-muted); padding:24px;">Khách hàng này chưa có dự án nào trong bộ lọc hiện tại. Hãy bấm "+ Tạo Dự án mới cho khách" hoặc gán dự án có sẵn.</td></tr>';
            pTfoot.innerHTML = '';
          } else {
            pTbody.innerHTML = cProjs.map(function(p, idx) {
              var rev = Number(p.total_revenue !== undefined ? p.total_revenue : p.total_quote) || 0;
              var vatPct = p.vat_percent !== undefined ? Number(p.vat_percent) : 8;
              var vat = p.vat_amount !== undefined ? Number(p.vat_amount) : Math.round(rev * vatPct / 100);
              var cost = Number(p.total_cost) || 0;
              var prof = p.estimated_profit !== undefined ? Number(p.estimated_profit) : (rev - cost);
              var margin = rev > 0 ? Math.round((prof * 100) / rev) : 0;
              return '<tr>' +
                '<td style="text-align:center; font-weight:700; color:var(--text-muted);">' + (idx + 1) + '</td>' +
                '<td><div style="font-weight:700; color:var(--text-main); cursor:pointer;" onclick="openProjectFromCustomer(' + p.id + ')">' + esc(p.name) + '</div><div style="font-size:11.5px; color:var(--text-muted);">Tiến độ: ' + (p.overall_progress || 0) + '% • ' + esc(p.items_preview || '-') + '</div></td>' +
                '<td><input class="wt-cell-input" style="font-variant-numeric:tabular-nums; font-size:12px; min-width:110px;" placeholder="Mã HĐ..." value="' + esc(p.contract_code || '') + '" onchange="updateProjectContractCode(' + p.id + ', this.value)"></td>' +
                '<td><span class="badge">' + esc(buDisplayName(p.business_unit)) + '</span></td>' +
                '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; font-weight:700; color:var(--primary); white-space:nowrap;">' + fmtVnd(rev) + '</td>' +
                '<td style="text-align:center;"><input type="number" min="0" max="30" class="wt-cell-input" style="width:54px; text-align:center; font-variant-numeric:tabular-nums; border:1px solid var(--border);" value="' + vatPct + '" onchange="updateProjectVatInCustomerView(' + p.id + ', this.value)"></td>' +
                '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; color:var(--text-muted); white-space:nowrap;">' + fmtVnd(vat) + '</td>' +
                '<td style="text-align:right; font-variant-numeric:tabular-nums; font-weight:600; white-space:nowrap;">' + fmtVnd(cost) + '</td>' +
                '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; font-weight:800; color:' + (prof >= 0 ? '#059669' : '#DC2626') + '; white-space:nowrap;">' + fmtVnd(prof) + '</td>' +
                '<td class="km-money" style="text-align:center;"><span class="badge ' + (prof >= 0 ? 'done' : 'err') + '">' + margin + '%</span></td>' +
                '<td><button class="btn btn-soft btn-sm" onclick="openProjectFromCustomer(' + p.id + ')"><svg class="ic"><use href="#ic-wallet"/></svg> Chi tiết Chi phí →</button></td>' +
              '</tr>';
            }).join('');
            pTfoot.innerHTML = '<tr style="background:var(--aux-muted); font-weight:800;">' +
              '<td colspan="4" style="text-align:right; color:var(--text-main);">TỔNG CỘNG (' + cProjs.length + ' dự án):</td>' +
              '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; color:var(--primary); white-space:nowrap;">' + fmtVnd(sumRev) + '</td>' +
              '<td style="text-align:center;">—</td>' +
              '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; color:var(--text-muted); white-space:nowrap;">' + fmtVnd(sumVat) + '</td>' +
              '<td style="text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap;">' + fmtVnd(sumCost) + '</td>' +
              '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; color:' + (sumProfit >= 0 ? '#059669' : '#DC2626') + '; white-space:nowrap;">' + fmtVnd(sumProfit) + '</td>' +
              '<td class="km-money" style="text-align:center;"><span class="badge ' + (sumProfit >= 0 ? 'done' : 'err') + '">' + sumMargin + '%</span></td>' +
              '<td></td>' +
            '</tr>';
          }
          return;
        }
      }

      mv.style.display = 'block';
      dv.style.display = 'none';

      var filteredCustRows = allCustomers.map(function(cust) {
        var cAll = allProjects.filter(function(p) { return Number(p.customer_id) === Number(cust.id); });
        var cFiltered = customerBuFilter === 'ALL'
          ? cAll
          : cAll.filter(function(p) { return (p.business_unit || 'KM Gift') === customerBuFilter; });
        var rev = 0, cost = 0, vat = 0, prof = 0;
        cFiltered.forEach(function(p) {
          var r = Number(p.total_revenue !== undefined ? p.total_revenue : p.total_quote) || 0;
          var v = p.vat_amount !== undefined ? Number(p.vat_amount) : Math.round(r * 0.08);
          var co = Number(p.total_cost) || 0;
          var pr = p.estimated_profit !== undefined ? Number(p.estimated_profit) : (r - v - co);
          rev += r; vat += v; cost += co; prof += pr;
        });
        return {
          cust: cust,
          projs: cFiltered,
          allProjs: cAll,
          rev: rev,
          vat: vat,
          cost: cost,
          prof: prof,
          margin: rev > 0 ? Math.round((prof * 100) / rev) : 0
        };
      }).filter(function(row) {
        return customerBuFilter === 'ALL' || row.projs.length > 0;
      });

      var grandRev = filteredCustRows.reduce(function(s, r) { return s + r.rev; }, 0);
      var grandVat = filteredCustRows.reduce(function(s, r) { return s + r.vat; }, 0);
      var grandCost = filteredCustRows.reduce(function(s, r) { return s + r.cost; }, 0);
      var grandProf = filteredCustRows.reduce(function(s, r) { return s + r.prof; }, 0);
      var custRevInclCb = document.getElementById('cust-kpi-rev-incl-vat');
      var showCustInclVat = !!(custRevInclCb && custRevInclCb.checked);
      var custRevLblEl = document.getElementById('cust-kpi-rev-label');
      var custRevSubEl = document.getElementById('cust-kpi-rev-sub');
      if (custRevLblEl) custRevLblEl.textContent = showCustInclVat ? 'Tổng Doanh thu (Gồm VAT)' : 'Tổng Doanh thu (Chưa VAT)';
      if (custRevSubEl) custRevSubEl.textContent = showCustInclVat
        ? ('Chưa VAT: ' + fmtVnd(grandRev) + ' • VAT: ' + fmtVnd(grandVat))
        : ('VAT: ' + fmtVnd(grandVat) + ' • Gồm VAT: ' + fmtVnd(grandRev + grandVat));

      document.getElementById('cust-kpi-count').textContent = String(filteredCustRows.length);
      document.getElementById('cust-kpi-filter-lbl').textContent = customerBuFilter === 'ALL' ? 'Tất cả các mảng (KM Gift, KM Brand, Homeplanner)' : ('Đang lọc mảng: ' + buDisplayName(customerBuFilter));
      document.getElementById('cust-kpi-rev').textContent = fmtVnd(showCustInclVat ? (grandRev + grandVat) : grandRev);
      document.getElementById('cust-kpi-cost').textContent = fmtVnd(grandCost);
      var kpiProfEl = document.getElementById('cust-kpi-profit');
      kpiProfEl.textContent = fmtVnd(grandProf);
      kpiProfEl.style.color = grandProf < 0 ? '#DC2626' : (grandProf > 0 ? '#059669' : 'var(--text-main)');

      var cTbody = document.getElementById('customers-master-tbody');
      if (filteredCustRows.length === 0) {
        cTbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:28px;">Không có khách hàng nào trong mảng đang lọc.</td></tr>';
        return;
      }
      cTbody.innerHTML = filteredCustRows.map(function(row, idx) {
        var c = row.cust;
        var gCnt = row.projs.filter(function(p) { return p.business_unit === 'KM Gift'; }).length;
        var bCnt = row.projs.filter(function(p) { return p.business_unit === 'KM Brand'; }).length;
        var hCnt = row.projs.filter(function(p) { return p.business_unit === 'Homeplanner'; }).length;
        var badges = [];
        if (gCnt > 0) badges.push('<span class="badge"><svg class="ic"><use href="#ic-gift"/></svg> ' + gCnt + ' KM Gift</span>');
        if (bCnt > 0) badges.push('<span class="badge" style="background:#F2F0EB; color:#2B2823;"><svg class="ic"><use href="#ic-sparkles"/></svg> ' + bCnt + ' KM Brand</span>');
        if (hCnt > 0) badges.push('<span class="badge muted"><svg class="ic"><use href="#ic-home"/></svg> ' + hCnt + ' Homeplanner</span>');
        if (badges.length === 0) badges.push('<span class="badge muted">Chưa có dự án</span>');
        var repStr = [c.contact_name, c.contact_phone].filter(Boolean).join(' • ');
        var typeBadge = c.customer_type === 'retail'
          ? '<span class="badge muted" style="font-size:10.5px; margin-left:6px;">Khách lẻ</span>'
          : '<span class="badge" style="font-size:10.5px; margin-left:6px;">Doanh nghiệp</span>';
        var logoThumb = c.logo_url ? '<img src="' + esc(c.logo_url) + '" alt="" style="width:28px;height:28px;object-fit:contain;border:1px solid var(--border);border-radius:6px;background:#fff;padding:2px;flex-shrink:0;">' : '';
        return '<tr style="cursor:pointer;" onclick="openCustomerDetail(' + c.id + ')">' +
          '<td style="text-align:center; font-weight:700; color:var(--text-muted);">' + (idx + 1) + '</td>' +
          '<td><div style="display:flex;align-items:center;gap:8px;">' + logoThumb + '<div><div style="font-weight:700; color:var(--text-main);">' + esc(c.name) + typeBadge + '</div>' + (c.notes ? '<div style="font-size:11.5px; color:var(--text-muted);">' + esc(c.notes) + '</div>' : '') + '</div></div></td>' +
          '<td style="font-size:12px; color:var(--text-body);">' + (c.tax_code ? '<div>MST: ' + esc(c.tax_code) + '</div>' : '') + (repStr ? '<div style="color:var(--text-muted);">' + esc(repStr) + '</div>' : '<span style="color:var(--text-muted);">—</span>') + '</td>' +
          '<td><div style="display:flex; gap:4px; flex-wrap:wrap;">' + badges.join('') + '</div></td>' +
          '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; font-weight:700; color:var(--primary); white-space:nowrap;">' + fmtVnd(showCustInclVat ? (row.rev + row.vat) : row.rev) + '</td>' +
          '<td style="text-align:right; font-variant-numeric:tabular-nums; font-weight:600; white-space:nowrap;">' + fmtVnd(row.cost) + '</td>' +
          '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; font-weight:700; white-space:nowrap; color:' + (row.prof < 0 ? '#DC2626' : (row.prof > 0 ? '#059669' : 'var(--text-main)')) + ';">' + fmtVnd(row.prof) +
            '<div style="font-size:11px; font-weight:600; color:var(--text-muted);">Biên ' + (row.rev > 0 ? Math.round(row.prof / row.rev * 100) : 0) + '%</div></td>' +
        '</tr>';
      }).join('');
    }

    function setSaveStatus(state, customMsg) {
      var pill = document.getElementById('save-status-pill');
      if (!pill) return;
      pill.style.display = 'inline-flex';
      if (state === 'saving') {
        pill.className = 'badge';
        pill.textContent = customMsg || 'Đang lưu...';
      } else if (state === 'error') {
        pill.className = 'badge err';
        pill.textContent = customMsg || 'Lưu lỗi';
      } else {
        pill.className = 'badge done';
        var nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        pill.textContent = customMsg || ('Đã lưu ' + nowStr);
      }
    }

    async function updateCostRow(costId, patch) {
      var item = (projectCostsData.costs || []).find(function(x) { return x.id === costId; });
      if (!item) return;
      setSaveStatus('saving');
      try {
        var payload = Object.assign({}, item, patch, { id: costId });
        var res = await fetch('/portal/api/projects/' + activeProjectId + '/costs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        setSaveStatus('saved');
        showToast('Đã lưu thay đổi & tính lại báo giá');
        await loadProjectCosts();
        loadProjectsData(activeProjectId);
      } catch (e) {
        setSaveStatus('error', 'Lưu lỗi');
        showToast('Không lưu được thay đổi, vui lòng thử lại', true);
      }
    }

    async function toggleCostInQuote(costId, checked) {
      if (!activeProjectId) return;
      var item = (projectCostsData.costs || []).find(function(x) { return x.id === costId; });
      if (!item) return;
      var modeSel = document.getElementById('q-display-mode');
      var payload = Object.assign({}, item, { id: costId, show_in_quote: checked ? 1 : 0 });
      await fetch('/portal/api/projects/' + activeProjectId + '/costs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (modeSel && modeSel.value === 'all' && !checked) {
        modeSel.value = 'selected';
        await saveQuotationMeta(false);
        showToast('Đã bỏ khỏi Báo giá & bật chế độ Chỉ báo giá mục đã chọn');
        return;
      }
      showToast(checked ? 'Đã chọn đưa hạng mục vào Báo giá' : 'Đã bỏ hạng mục khỏi Báo giá');
      await loadProjectCosts();
      loadProjectsData(activeProjectId);
    }

    async function toggleAllCostsInQuote(checked) {
      if (!activeProjectId) return;
      var modeSel = document.getElementById('q-display-mode');
      await fetch('/portal/api/projects/' + activeProjectId + '/costs/quote-selection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showInQuote: checked ? 1 : 0 })
      });
      if (modeSel && modeSel.value === 'all' && !checked) {
        modeSel.value = 'selected';
        await saveQuotationMeta(false);
      } else {
        await loadProjectCosts();
        loadProjectsData(activeProjectId);
      }
      showToast(checked ? 'Đã chọn tất cả hạng mục vào Báo giá' : 'Đã bỏ chọn toàn bộ hạng mục khỏi Báo giá');
    }

    async function onCostRowProductChange(costId, productId) {
      var patch = { product_id: productId };
      if (productId) {
        var prod = (pmData.products || []).find(function(p) { return Number(p.id) === Number(productId); });
        var curCost = (projectCostsData && projectCostsData.costs || []).find(function(c) { return Number(c.id) === Number(costId); });
        if (prod) {
          if (curCost && !curCost.product_image && prod.image_url) patch.product_image = prod.image_url;
          if (curCost && (!curCost.item_name || !curCost.item_name.trim())) patch.item_name = prod.name;
        }
      }
      await updateCostRow(costId, patch);
    }

    function onNewCostProductSelect() {
      var sel = document.getElementById('new-cost-product');
      var pid = sel && sel.value ? Number(sel.value) : null;
      if (!pid) return;
      var prod = (pmData.products || []).find(function(p) { return Number(p.id) === pid; });
      if (!prod) return;
      var nameInp = document.getElementById('new-cost-name');
      if (nameInp && !nameInp.value.trim()) nameInp.value = prod.name;
      var imgInp = document.getElementById('new-cost-image-url');
      if (imgInp && prod.image_url) imgInp.value = prod.image_url;
    }

    async function addBlankRevenueRow() {
      if (!activeProjectId) return;
      var nextNum = ((projectCostsData && projectCostsData.revenues) ? projectCostsData.revenues.length : 0) + 1;
      setSaveStatus('saving', 'Đang thêm dòng...');
      var res = await fetch('/portal/api/projects/' + activeProjectId + '/revenues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          set_name: 'Hạng mục ' + nextNum,
          unit: 'bộ',
          quantity: 1,
          unit_price_excl_vat: 0,
          discount_percent: 0,
          vat_percent: 8,
          show_in_quote: 1,
          notes: ''
        })
      });
      var data = await res.json();
      if (res.ok && data.ok) {
        setSaveStatus('saved');
        await loadProjectCosts();
        loadProjectsData(activeProjectId);
        openProductUpdate(); // dòng mới điền thông tin ngay trong Cập nhật sản phẩm
      } else {
        setSaveStatus('error', 'Lưu lỗi');
        showToast((data && data.error) || 'Lỗi thêm dòng doanh thu', true);
      }
    }

    async function updateRevenueRow(revId, patch) {
      if (!activeProjectId || !projectCostsData) return;
      var cur = (projectCostsData.revenues || []).find(function(r) { return Number(r.id) === Number(revId); });
      if (!cur) return;
      var payload = Object.assign({}, cur, patch, { id: revId });
      setSaveStatus('saving', 'Đang lưu...');
      try {
        var res = await fetch('/portal/api/projects/' + activeProjectId + '/revenues', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        setSaveStatus('saved');
        await loadProjectCosts();
        loadProjectsData(activeProjectId);
      } catch (err) {
        setSaveStatus('error', 'Lưu lỗi');
        showToast('Không lưu được dòng doanh thu', true);
      }
    }

    async function deleteRevenueItem(revId) {
      if (!confirm('Xóa dòng doanh thu này?')) return;
      await fetch('/portal/api/projects/revenues/' + revId, { method: 'DELETE' });
      showToast('Đã xóa dòng doanh thu');
      await loadProjectCosts();
      loadProjectsData(activeProjectId);
    }

    function toggleCostCreator() {
      var box = document.getElementById('cost-creator-box');
      if (!box) return;
      var willOpen = box.style.display === 'none' || !box.style.display;
      box.style.display = willOpen ? 'flex' : 'none';
      if (willOpen) {
        var prodSel = document.getElementById('new-cost-product');
        if (prodSel) {
          var prods = pmData.products || [];
          prodSel.innerHTML = '<option value="">-- Chọn sản phẩm (tự điền tên & ảnh) --</option>' + prods.map(function(p) {
            return '<option value="' + p.id + '">' + esc(p.name) + (p.code ? ' (' + esc(p.code) + ')' : '') + '</option>';
          }).join('');
        }
        var inp = document.getElementById('new-cost-name');
        if (inp) setTimeout(function() { inp.focus(); }, 50);
      }
    }

    async function submitNewCostItem() {
      var name = document.getElementById('new-cost-name').value.trim();
      var prodSel = document.getElementById('new-cost-product');
      var productId = prodSel && prodSel.value ? Number(prodSel.value) : null;
      if (!name) { showToast('Vui lòng nhập tên hạng mục hoặc chọn sản phẩm', true); return; }
      var vendor = document.getElementById('new-cost-vendor').value.trim();
      var costAmount = parseVndNumber(document.getElementById('new-cost-amount').value);
      var costVatPick = document.getElementById('new-cost-vat-rate');
      costAmount = Math.round(costAmount * (1 + costRate(costVatPick ? costVatPick.value : '')));
      var qty = Math.max(1, Number(document.getElementById('new-cost-qty').value) || 1);
      var contractRef = document.getElementById('new-cost-contract').value.trim();
      var fileInp = document.getElementById('new-cost-file');
      var file = fileInp && fileInp.files && fileInp.files[0];
      var attachment_name = '';
      var attachment_data = '';
      if (file) {
        if (file.size > 4 * 1024 * 1024) { showToast('File chứng từ tối đa 4MB', true); return; }
        attachment_name = file.name;
        attachment_data = await readFileAsDataUrl(file);
      }
      var imgUrlInp = document.getElementById('new-cost-image-url');
      var imgFileInp = document.getElementById('new-cost-image-file');
      var product_image = imgUrlInp ? imgUrlInp.value.trim() : '';
      var imgFile = imgFileInp && imgFileInp.files && imgFileInp.files[0];
      if (imgFile) {
        if (imgFile.size > 6 * 1024 * 1024) { showToast('Ảnh sản phẩm tối đa 6MB', true); return; }
        product_image = await readProductImageAsDataUrl(imgFile, 640);
      }
      var rawMarkup = document.getElementById('q-default-markup').value;
      var defaultMarkup = (rawMarkup === '' || rawMarkup === null || rawMarkup === undefined) ? 0 : Math.max(0, Number(rawMarkup) || 0);
      var vatRateSel = document.getElementById('new-cost-vat-rate');
      var vatRateVal = vatRateSel ? vatRateSel.value : '';
      await fetch('/portal/api/projects/' + activeProjectId + '/costs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          item_name: name,
          vendor_name: vendor,
          cost_amount: costAmount,
          vat_rate: vatRateVal,
          quantity: qty,
          markup_factor: defaultMarkup,
          contract_ref: contractRef,
          attachment_name: attachment_name,
          attachment_data: attachment_data,
          product_image: product_image,
          show_in_quote: 1
        })
      });
      document.getElementById('new-cost-name').value = '';
      document.getElementById('new-cost-vendor').value = '';
      document.getElementById('new-cost-amount').value = '';
      document.getElementById('new-cost-contract').value = '';
      if (vatRateSel) vatRateSel.value = '';
      if (fileInp) fileInp.value = '';
      if (imgUrlInp) imgUrlInp.value = '';
      if (imgFileInp) imgFileInp.value = '';
      document.getElementById('cost-creator-box').style.display = 'none';
      showToast('Đã thêm hạng mục chi phí mới');
      await loadProjectCosts();
      loadProjectsData(activeProjectId);
    }

    async function deleteCostItem(costId) {
      if (!confirm('Xóa khoản chi phí này?')) return;
      await fetch('/portal/api/projects/costs/' + costId, { method: 'DELETE' });
      showToast('Đã xóa khoản chi');
      await loadProjectCosts();
      loadProjectsData(activeProjectId);
    }

    function applyTierPreset() {
      var tier = document.getElementById('q-client-tier').value;
      var map = {
        'Tùy chỉnh': 0,
        'Khách lẻ': 1.7,
        'Doanh nghiệp': 1.5,
        'Đối tác / Đại lý': 1.35,
        'VIP / Chuỗi': 1.6
      };
      document.getElementById('q-default-markup').value = map[tier] !== undefined ? map[tier] : 0;
    }

    async function saveQuotationMeta(applyMarkupToAll) {
      if (!activeProjectId) return;
      var rawDefaultMarkup = document.getElementById('q-default-markup').value;
      var parsedDefaultMarkup = (rawDefaultMarkup === '' || rawDefaultMarkup === null || rawDefaultMarkup === undefined) ? 0 : Math.max(0, Number(rawDefaultMarkup) || 0);
      var payload = {
        contract_code: document.getElementById('q-contract-code').value.trim(),
        customer_name: document.getElementById('q-cust-name').value.trim(),
        customer_tax_code: document.getElementById('q-cust-tax').value.trim(),
        contact_name: document.getElementById('q-contact-name').value.trim(),
        contact_phone: document.getElementById('q-contact-phone').value.trim(),
        contact_position: document.getElementById('q-contact-position').value.trim(),
        customer_address: document.getElementById('q-cust-address').value.trim(),
        customer_bank_account: document.getElementById('q-cust-bank-account').value.trim(),
        customer_bank_name: document.getElementById('q-cust-bank-name').value.trim(),
        customer_invoice_email: document.getElementById('q-cust-invoice-email').value.trim(),
        contract_date: document.getElementById('q-contract-date').value,
        delivery_date: document.getElementById('q-delivery-date').value,
        client_tier: document.getElementById('q-client-tier').value,
        default_markup: parsedDefaultMarkup,
        vat_percent: Number(document.getElementById('q-vat-percent').value) || 0,
        display_mode: document.getElementById('q-display-mode').value || 'all',
        payment_terms: document.getElementById('q-payment-terms').value.trim(),
        advance_percent: Number(document.getElementById('q-advance-percent').value),
        bank_info: document.getElementById('q-bank-info').value.trim(),
        bank_qr_url: document.getElementById('q-bank-qr-url').value.trim(),
        applyMarkupToAll: Boolean(applyMarkupToAll)
      };
      await fetch('/portal/api/projects/' + activeProjectId + '/quotation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      showToast(applyMarkupToAll ? 'Đã áp dụng hệ số mới cho tất cả hạng mục!' : 'Đã tự động lưu thông tin báo giá');
      await loadProjectCosts();
      loadProjectsData(activeProjectId);
    }

    var DEFAULT_KM_BANK_INFO =
      '- Hình thức thanh toán: Chuyển khoản\\n' +
      '- Thông tin tài khoản thụ hưởng:\\n' +
      '- Tên chủ tài khoản: Công ty cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh\\n' +
      '- Số tài khoản: 6699666366666\\n' +
      '- Tại: Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm';

    function buildQuotationDocumentHtml(isForDownload) {
      var q = projectCostsData.quotation || {};
      var costs = projectCostsData.costs || [];
      var revenues = projectCostsData.revenues || [];
      var ap = pmData.activeProject || {};
      var vatPct = Number(q.vat_percent !== undefined ? q.vat_percent : 8);
      var displayMode = document.getElementById('q-display-mode').value || q.display_mode || 'selected';
      var custName = document.getElementById('q-cust-name').value.trim() || q.customer_name || 'QUÝ ĐỐI TÁC';
      var bankInfo = document.getElementById('q-bank-info').value.trim() || q.bank_info || DEFAULT_KM_BANK_INFO;
      var bankQr = document.getElementById('q-bank-qr-url').value.trim() || q.bank_qr_url || '';

      var now = new Date();
      var quoteDateStr = q.quote_date ? fmtShortDate(q.quote_date) : (String(now.getDate()).padStart(2, '0') + '/' + String(now.getMonth() + 1).padStart(2, '0') + '/' + now.getFullYear());

      var quoteItems = [];
      var quoteSubTotal = 0;
      var quoteVatAmt = 0;

      if (revenues.length > 0) {
        var selRevs = displayMode === 'selected'
          ? revenues.filter(function(r) { return Number(r.show_in_quote !== undefined ? r.show_in_quote : 1) !== 0; })
          : revenues;
        quoteItems = selRevs.map(function(r) {
          return {
            item_name: r.set_name || '',
            description_specs: r.notes || '',
            product_image: r.product_image || '',
            unit: r.unit || 'bộ',
            quantity: Math.max(1, Number(r.quantity) || 1),
            // Đúng mẫu Google Sheet: hiện đủ ĐƠN GIÁ, CHIẾT KHẤU, ĐƠN GIÁ SAU CK (bảng tự tính sau CK từ 2 giá trị này)
            quote_unit_price: Number(r.unit_price_excl_vat) || 0,
            discount_pct: Number(r.discount_percent) || 0,
            quote_line_total: Number(r.line_excl_vat) || 0
          };
        });
        quoteSubTotal = selRevs.reduce(function(s, r) { return s + (Number(r.line_excl_vat) || 0); }, 0);
        quoteVatAmt = selRevs.reduce(function(s, r) { return s + (Number(r.line_vat) || 0); }, 0);
      } else {
        var useCosts = displayMode === 'selected'
          ? costs.filter(function(c) { return Number(c.show_in_quote !== undefined ? c.show_in_quote : 1) !== 0; })
          : costs;
        quoteItems = useCosts.map(function(c) {
          return {
            item_name: c.item_name || '',
            description_specs: c.description_specs || '',
            product_image: c.product_image || '',
            unit: c.unit || 'chiếc',
            quantity: Math.max(1, Number(c.quantity) || 1),
            quote_unit_price: Number(c.quote_unit_price) || 0,
            discount_pct: 0,
            quote_line_total: Number(c.quote_line_total) || 0
          };
        });
        quoteSubTotal = quoteItems.reduce(function(s, x) { return s + (Number(x.quote_line_total) || 0); }, 0);
        quoteVatAmt = Math.round(quoteSubTotal * vatPct / 100);
      }
      var quoteGrandTotal = quoteSubTotal + quoteVatAmt;

      var rows = quoteItems.length > 0
        ? quoteItems.map(function(item, idx) {
            var imgCell = item.product_image
              ? '<img src="' + esc(item.product_image) + '" alt="' + esc(item.item_name) + '" style="width:76px;height:76px;object-fit:cover;display:block;margin:0 auto;">'
              : '';
            var unitPrice = Number(item.quote_unit_price) || 0;
            var discPct = Number(item.discount_pct) || 0;
            var afterDisc = Math.round(unitPrice * (1 - discPct / 100));
            return '<tr>' +
              '<td style="border:1px solid #000;padding:8px 5px;text-align:center;vertical-align:middle;">' + (idx + 1) + '</td>' +
              '<td style="border:1px solid #000;padding:8px 8px;vertical-align:middle;">' + esc(item.item_name).replace(/\\n/g, '<br>') + '</td>' +
              '<td style="border:1px solid #000;padding:8px 8px;vertical-align:middle;">' + esc(item.description_specs || '').replace(/\\n/g, '<br>') + '</td>' +
              '<td style="border:1px solid #000;padding:6px;text-align:center;vertical-align:middle;width:96px;">' + imgCell + '</td>' +
              '<td style="border:1px solid #000;padding:8px 5px;text-align:center;vertical-align:middle;">' + esc(item.unit || 'chiếc') + '</td>' +
              '<td style="border:1px solid #000;padding:8px 5px;text-align:center;vertical-align:middle;">' + item.quantity + '</td>' +
              '<td style="border:1px solid #000;padding:8px 6px;text-align:center;vertical-align:middle;white-space:nowrap;">' + unitPrice.toLocaleString('en-US') + ' ₫</td>' +
              '<td style="border:1px solid #000;padding:8px 5px;text-align:center;vertical-align:middle;">' + discPct + '%</td>' +
              '<td style="border:1px solid #000;padding:8px 6px;text-align:center;vertical-align:middle;white-space:nowrap;">' + afterDisc.toLocaleString('en-US') + ' ₫</td>' +
              '<td style="border:1px solid #000;padding:8px 6px;text-align:center;vertical-align:middle;white-space:nowrap;">' + Number(item.quote_line_total || 0).toLocaleString('en-US') + ' ₫</td>' +
            '</tr>';
          }).join('')
        : '<tr><td colspan="10" style="border:1px solid #000;text-align:center;color:#77726A;padding:18px;">Chưa có hạng mục nào để đưa vào Báo giá.</td></tr>';

      var qrHtml = bankQr ? '<div style="margin-top:8px;"><img src="' + esc(bankQr) + '" alt="QR Thanh toán" style="width:96px;height:96px;object-fit:contain;border:1px solid #A8A296;padding:3px;background:#fff;"></div>' : '';
      var quoteHeading = 'BÁO GIÁ ' + String(ap.name || q.title || 'SẢN PHẨM & DỊCH VỤ').replace(/^BÁO GIÁ\\s*/i, '').toUpperCase();
      var kmLogoSrc = '${KM_LOGO_DATA_URL}';
      var custLogoUrl = projectCostsData.customer_logo_url || '';
      if (!custLogoUrl && custName) {
        var matchedKc = (projectCostsData.knownCustomers || []).find(function(cu) {
          return String(cu.name || '').trim().toLowerCase() === custName.toLowerCase();
        });
        if (matchedKc && matchedKc.logo_url) custLogoUrl = matchedKc.logo_url;
      }
      var custLogoHtml = custLogoUrl
        ? '<img src="' + esc(custLogoUrl) + '" alt="Logo Khách hàng" style="max-width:68px;max-height:54px;object-fit:contain;display:block;margin-left:auto;">'
        : '';

      return '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>' + esc(quoteHeading) + '</title>' +
        '<style>@page{size:A4 landscape;margin:10mm;}body{font-family:Times New Roman,Times,serif;color:#000;margin:0;padding:12px;background:#fff;font-size:11pt;line-height:1.4;}table{width:100%;border-collapse:collapse;}</style></head><body>' +
        '<div style="font-family:Times New Roman,Times,serif;color:#000;font-size:11pt;line-height:1.4;">' +
          '<table style="width:100%;border:none;margin-bottom:4px;border-collapse:collapse;"><tr>' +
            '<td style="border:none;vertical-align:top;width:62px;padding:0 10px 0 0;">' +
              '<img src="' + kmLogoSrc + '" alt="Khởi Minh" style="width:54px;height:54px;object-fit:contain;display:block;">' +
            '</td>' +
            '<td style="border:none;vertical-align:top;padding:0;">' +
              '<div style="font-size:10.5pt;font-weight:bold;color:#000;">CÔNG TY CỔ PHẦN TƯ VẤN, DỊCH VỤ VÀ THƯƠNG MẠI KHỞI MINH (KHOI MINH CST)</div>' +
              '<div style="font-size:9.5pt;color:#434343;line-height:1.35;margin-top:2px;">VPGD: 102/6 Lê Thánh Tông, Hoàn Kiếm, Hà Nội<br>Showroom: 6/38 Phố Huế, Cửa Nam, Hà Nội<br>Liên hệ: 0906.251.666</div>' +
            '</td>' +
            '<td style="border:none;vertical-align:middle;width:240px;padding:0;font-size:10pt;text-align:right;">' +
              (custLogoHtml ? '<div style="margin-bottom:4px;">' + custLogoHtml + '</div>' : '') +
              '<div style="font-weight:bold;color:#000;">Khách hàng: ' + esc(custName.toUpperCase()) + '</div>' +
            '</td>' +
          '</tr></table>' +
          '<div style="text-align:center;font-size:15pt;font-weight:bold;color:#000;text-decoration:underline;margin:6px 0 6px;">' + esc(quoteHeading) + '</div>' +
          '<table style="width:100%;border-collapse:collapse;margin-bottom:0;font-size:10.5pt;">' +
            '<thead>' +
              '<tr>' +
                '<td colspan="10" style="background:#F1C232;color:#000;border:1px solid #000;padding:6px 10px;font-weight:bold;font-style:italic;text-align:left;font-size:11pt;">' +
                  'Kính gửi: Đại diện ' + esc(custName) + ', Khởi Minh CST xin gửi Quý đối tác báo giá &amp; mô tả chi tiết sản phẩm như sau:' +
                '</td>' +
              '</tr>' +
              '<tr style="background:#fff;color:#000;">' +
                '<th style="width:36px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;text-transform:none;">No.</th>' +
                '<th style="min-width:140px;background:#fff;color:#000;border:1px solid #000;padding:8px 6px;text-align:center;font-weight:bold;font-size:10.5pt;">HẠNG MỤC</th>' +
                '<th style="min-width:160px;background:#fff;color:#000;border:1px solid #000;padding:8px 6px;text-align:center;font-weight:bold;font-size:10.5pt;">MÔ TẢ</th>' +
                '<th style="width:96px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;">HÌNH ẢNH</th>' +
                '<th style="width:46px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;">ĐV</th>' +
                '<th style="width:42px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;">SL</th>' +
                '<th style="width:88px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;">ĐƠN GIÁ</th>' +
                '<th style="width:74px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;">CHIẾT KHẤU</th>' +
                '<th style="width:92px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;">ĐƠN GIÁ<br>SAU CK</th>' +
                '<th style="width:96px;background:#fff;color:#000;border:1px solid #000;padding:8px 4px;text-align:center;font-weight:bold;font-size:10.5pt;">THÀNH TIỀN</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rows +
              '<tr style="background:#fff;color:#000;">' +
                '<td colspan="9" style="border:1px solid #000;padding:7px 10px;text-align:right;">TỔNG GIÁ TRỊ ĐƠN HÀNG (CHƯA BAO GỒM ' + vatPct + '% VAT)</td>' +
                '<td style="border:1px solid #000;padding:7px 6px;text-align:center;white-space:nowrap;">' + quoteSubTotal.toLocaleString('en-US') + ' ₫</td>' +
              '</tr>' +
              '<tr style="background:#fff;color:#000;">' +
                '<td colspan="9" style="border:1px solid #000;padding:7px 10px;text-align:right;">THUẾ GTGT (' + vatPct + '%)</td>' +
                '<td style="border:1px solid #000;padding:7px 6px;text-align:center;white-space:nowrap;">' + quoteVatAmt.toLocaleString('en-US') + ' ₫</td>' +
              '</tr>' +
              '<tr style="background:#fff;color:#000;font-weight:bold;">' +
                '<td colspan="9" style="border:1px solid #000;padding:7px 10px;text-align:right;font-weight:bold;">TỔNG GIÁ TRỊ ĐƠN HÀNG (ĐÃ BAO GỒM ' + vatPct + '% VAT)</td>' +
                '<td style="border:1px solid #000;padding:7px 6px;text-align:center;font-weight:bold;white-space:nowrap;">' + quoteGrandTotal.toLocaleString('en-US') + ' ₫</td>' +
              '</tr>' +
            '</tbody>' +
          '</table>' +
          '<table style="width:100%;border:none;margin-top:8px;border-collapse:collapse;"><tr>' +
            '<td style="border:none;vertical-align:top;width:64%;padding:0 12px 0 0;font-size:10.5pt;line-height:1.45;">' +
              '<div style="font-weight:bold;text-decoration:underline;margin-bottom:3px;">Note:</div>' +
              '<div>- Vận chuyển: Giá trên đã bao gồm chi phí vận chuyển đến 1 địa điểm trong nội thành Hà Nội.</div>' +
              '<div style="margin-top:4px;">' + esc(bankInfo).replace(/\\n/g, '<br>') + '</div>' +
              qrHtml +
            '</td>' +
            '<td style="border:none;vertical-align:top;width:36%;padding:12px 0 0;text-align:center;font-weight:bold;font-size:10.5pt;line-height:1.45;">' +
              'CÔNG TY CP TƯ VẤN, DỊCH VỤ<br>VÀ THƯƠNG MẠI KHỞI MINH (KHOI MINH CST)' +
            '</td>' +
          '</tr></table>' +
        '</div></body></html>';
    }

    function renderVietQrPreview() {
      var qrUrl = (document.getElementById('q-bank-qr-url') && document.getElementById('q-bank-qr-url').value || '').trim();
      var box = document.getElementById('vietqr-preview-box');
      var img = document.getElementById('vietqr-preview-img');
      var meta = document.getElementById('vietqr-preview-meta');
      if (!box || !img) return;
      if (!qrUrl) {
        box.style.display = 'none';
        img.src = '';
        return;
      }
      img.src = qrUrl;
      box.style.display = 'flex';
      if (meta) {
        var cCode = (document.getElementById('q-contract-code') && document.getElementById('q-contract-code').value || '').trim();
        meta.innerHTML = '<strong>QR Thanh toán sẵn sàng</strong>' + (cCode ? '<br>Nội dung CK: <code>' + esc(cCode) + '</code>' : '');
      }
    }

    function detectVietQrBankCode(text) {
      var norm = String(text || '').toLowerCase();
      var map = [
        ['vietcombank', 'VCB'], ['vcb', 'VCB'],
        ['techcombank', 'TCB'], ['tcb', 'TCB'],
        ['mb bank', 'MB'], ['mbbank', 'MB'], ['quan doi', 'MB'], ['mb', 'MB'],
        ['acb', 'ACB'], ['a chau', 'ACB'],
        ['bidv', 'BIDV'],
        ['vietinbank', 'ICB'], ['ctg', 'ICB'],
        ['vpbank', 'VPB'], ['vpb', 'VPB'],
        ['tpbank', 'TPB'], ['tien phong', 'TPB'], ['tpb', 'TPB'],
        ['sacombank', 'STB'], ['stb', 'STB'],
        ['vib', 'VIB'],
        ['hdbank', 'HDB'], ['hdb', 'HDB'],
        ['msb', 'MSB'], ['maritime', 'MSB'],
        ['ocb', 'OCB'], ['phuong dong', 'OCB'],
        ['shb', 'SHB'],
        ['seabank', 'SSB'], ['ssb', 'SSB'],
        ['eximbank', 'EIB'], ['eib', 'EIB'],
        ['lpbank', 'LPB'], ['lienviet', 'LPB']
      ];
      for (var i = 0; i < map.length; i++) {
        if (norm.indexOf(map[i][0]) !== -1) return map[i][1];
      }
      return '';
    }

    function generateVietQrByContract() {
      var bankInfoEl = document.getElementById('q-bank-info');
      var bankInfoText = (bankInfoEl ? bankInfoEl.value : '').trim();
      var savedBank = null;
      try { savedBank = JSON.parse(localStorage.getItem('km_default_vietqr_bank') || 'null'); } catch (e) {}

      var bankCode = detectVietQrBankCode(bankInfoText) || (savedBank && savedBank.bankCode) || '';
      var accMatch = bankInfoText.match(/\\b(\\d{6,19})\\b/);
      var accountNo = (accMatch && accMatch[1]) || (savedBank && savedBank.accountNo) || '';
      var accountName = (savedBank && savedBank.accountName) || 'KHOI MINH CST';

      if (!bankCode) {
        bankCode = (window.prompt('Nhập mã viết tắt Ngân hàng (vd: VCB, TCB, MB, ACB, BIDV, VPB, TPB, ICB):', 'TCB') || '').trim().toUpperCase();
        if (!bankCode) return;
      }
      if (!accountNo) {
        accountNo = (window.prompt('Nhập Số tài khoản ngân hàng nhận tiền:', '') || '').replace(/\\s+/g, '').trim();
        if (!accountNo) return;
      }
      if (!savedBank || !savedBank.accountName) {
        var nameInput = window.prompt('Nhập Tên chủ tài khoản (không dấu):', accountName);
        if (nameInput && nameInput.trim()) accountName = nameInput.trim().toUpperCase();
      }

      try {
        localStorage.setItem('km_default_vietqr_bank', JSON.stringify({
          bankCode: bankCode,
          accountNo: accountNo,
          accountName: accountName
        }));
      } catch (e) {}

      if (!bankInfoText && bankInfoEl) {
        bankInfoEl.value = accountName + ' - STK: ' + accountNo + ' - Ngân hàng ' + bankCode;
      }

      var sum = projectCostsData.summary || {};
      var totalAmt = Math.max(0, Math.round(Number(sum.totalQuoteInclVat || 0)));
      var contractCode = (document.getElementById('q-contract-code') && document.getElementById('q-contract-code').value || '').trim();
      var addInfoRaw = contractCode ? ('TT HD ' + contractCode) : ('TT Du an ' + (activeProjectId || ''));
      var addInfo = addInfoRaw
        .normalize('NFD')
        .replace(/[\\u0300-\\u036f]/g, '')
        .replace(/[đĐ]/g, 'D')
        .replace(/[^a-zA-Z0-9 _/-]/g, '')
        .trim()
        .slice(0, 50);

      var qrUrl = 'https://img.vietqr.io/image/' +
        encodeURIComponent(bankCode) + '-' +
        encodeURIComponent(accountNo) + '-compact2.png?amount=' +
        encodeURIComponent(String(totalAmt)) +
        '&addInfo=' + encodeURIComponent(addInfo) +
        '&accountName=' + encodeURIComponent(accountName);

      var qrInp = document.getElementById('q-bank-qr-url');
      if (qrInp) qrInp.value = qrUrl;
      renderVietQrPreview();
      saveQuotationMeta(false);
      showToast('Đã tạo VietQR theo mã HĐ: ' + addInfo);
    }

    function syncDocVisibilityByProgress() {
      var ap = pmData.activeProject || {};
      var stages = pmData.stages || [];
      var tasks = pmData.tasks || [];
      var costs = projectCostsData.costs || [];
      var cCode = (document.getElementById('q-contract-code') && document.getElementById('q-contract-code').value || projectCostsData.contract_code || ap.contract_code || '').trim();

      var hasAnyPayment = costs.some(function(c) {
        var st = String(c.payment_status || '');
        return st.indexOf('tạm ứng') !== -1 || st.indexOf('100%') !== -1;
      });
      var allPaid = costs.length > 0 && costs.every(function(c) {
        return String(c.payment_status || '').indexOf('100%') !== -1;
      });

      var hasSignedStage = stages.some(function(s) {
        var t = String(s.title || '').toLowerCase();
        return (s.status === 'completed') && (t.indexOf('hợp đồng') !== -1 || t.indexOf('tạm ứng') !== -1 || t.indexOf('chốt') !== -1);
      }) || tasks.some(function(tk) {
        var t = String(tk.title || '').toLowerCase();
        return (tk.progress >= 100 || tk.status === 'completed') && (t.indexOf('hợp đồng') !== -1 || t.indexOf('tạm ứng') !== -1);
      });

      var overallPct = Number(ap.overall_progress || 0);
      if (tasks.length > 0) {
        var sumPct = tasks.reduce(function(s, t) { return s + (Number(t.progress) || 0); }, 0);
        overallPct = Math.round(sumPct / tasks.length);
      }
      var hasAcceptanceStage = stages.some(function(s) {
        var t = String(s.title || '').toLowerCase();
        return (s.status === 'completed') && (t.indexOf('nghiệm thu') !== -1 || t.indexOf('bàn giao') !== -1);
      }) || tasks.some(function(tk) {
        var t = String(tk.title || '').toLowerCase();
        return (tk.progress >= 100 || tk.status === 'completed') && (t.indexOf('nghiệm thu') !== -1 || t.indexOf('bàn giao') !== -1);
      });

      var canContract = Boolean(cCode) || hasAnyPayment || hasSignedStage || overallPct >= 100;
      var canAcceptance = overallPct >= 100 || allPaid || hasAcceptanceStage;
      custPay.accepted = canAcceptance;

      var btnContract = document.getElementById('btn-doc-contract');
      var btnAdvance = document.getElementById('btn-doc-advance');
      var btnPayment = document.getElementById('btn-doc-payment');
      var btnAccept = document.getElementById('btn-doc-acceptance');
      var hintEl = document.getElementById('doc-stage-hint');
      if (btnContract) btnContract.style.display = canContract ? 'inline-flex' : 'none';
      if (btnAdvance) btnAdvance.style.display = canContract ? 'inline-flex' : 'none';
      if (btnPayment) btnPayment.style.display = canAcceptance ? 'inline-flex' : 'none';
      if (btnAccept) btnAccept.style.display = canAcceptance ? 'inline-flex' : 'none';

      if (hintEl) {
        if (canAcceptance) {
          hintEl.textContent = 'Đã mở đủ chứng từ: Báo giá • Hợp đồng • ĐNTU • ĐNTT • Biên bản Nghiệm thu (Tiến độ ' + overallPct + '%)';
        } else if (canContract) {
          hintEl.textContent = 'Đã mở: Báo giá • Hợp đồng • Đề nghị Tạm ứng (Đạt 100% tiến độ hoặc TT 100% để mở ĐNTT & BBNT — hiện ' + overallPct + '%)';
        } else {
          hintEl.textContent = 'Mốc hiện tại: Báo giá (Nhập Mã HĐ hoặc xác nhận Tạm ứng để mở Hợp đồng & Đề nghị Tạm ứng)';
        }
      }
    }

    function openCustomerQuoteModal() {
      var m = document.getElementById('customer-quote-meta-modal');
      if (m) m.style.display = 'flex';
    }

    function closeCustomerQuoteModal() {
      var m = document.getElementById('customer-quote-meta-modal');
      if (m) m.style.display = 'none';
    }

    async function saveAndCloseCustomerQuoteModal() {
      await saveQuotationMeta(false);
      closeCustomerQuoteModal();
    }

    async function deleteProjectById(pid, name) {
      if (!pid) return;
      if (!window.confirm('Xoá vĩnh viễn dự án "' + (name || ('#' + pid)) + '" cùng toàn bộ giai đoạn, công việc, chi phí và báo giá?')) return;
      var res = await fetch('/portal/api/projects/' + pid, { method: 'DELETE' });
      var data = await res.json();
      if (!res.ok || !data.ok) {
        showToast((data && data.error) || 'Không xoá được dự án', true);
        return;
      }
      showToast('Đã xoá dự án "' + (name || ('#' + pid)) + '"');
      if (activeProjectId === pid) {
        activeProjectId = null;
        if (typeof closeProjectDetail === 'function') closeProjectDetail();
      }
      await loadProjectsData();
    }

    function deleteActiveProject() {
      if (!activeProjectId) return;
      var ap = pmData.activeProject || {};
      deleteProjectById(activeProjectId, ap.name || ('#' + activeProjectId));
    }

    function onCustomerNameAutofill() {
      var nameVal = (document.getElementById('q-cust-name').value || '').trim().toLowerCase();
      if (!nameVal) return;
      var matched = (projectCostsData.knownCustomers || []).find(function(cu) {
        return String(cu.name || '').trim().toLowerCase() === nameVal;
      });
      if (!matched) return;
      if (matched.tax_code) document.getElementById('q-cust-tax').value = matched.tax_code;
      if (matched.contact_name) document.getElementById('q-contact-name').value = matched.contact_name;
      if (matched.contact_phone) document.getElementById('q-contact-phone').value = matched.contact_phone;
    }

    var activePreviewDocType = 'quote';
    var activeContractTemplate = 'template_1';
    var activeAdvancePercent = 50;

    function setAdvancePercent(pct) {
      activeAdvancePercent = pct;
      var sel = document.getElementById('q-advance-percent');
      if (sel) {
        if (!sel.querySelector('option[value="' + pct + '"]')) sel.add(new Option(pct + '%', pct));
        sel.value = String(pct);
      }
      var inp = document.getElementById('doc-advance-pct');
      if (inp) inp.value = pct;
    }

    function changeProjectAdvancePercent(value) {
      var pct = Number(value);
      setAdvancePercent(pct);
      var terms = document.getElementById('q-payment-terms');
      // Chỉ viết lại câu điều khoản khi đang để trống hoặc vẫn là câu mẫu tự sinh
      if (!terms.value.trim() || terms.value.indexOf('Tạm ứng ') === 0) {
        terms.value = 'Tạm ứng ' + pct + '% giá trị đơn hàng ngay sau khi ký HĐ/xác nhận đặt hàng và thanh toán ' + (100 - pct) + '% còn lại sau khi nghiệm thu bàn giao.';
      }
      saveQuotationMeta(false);
    }

    function toUnsignedUpper(str) {
      return String(str || '')
        .normalize('NFD')
        .replace(/[\\u0300-\\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^A-Za-z0-9 ]+/g, ' ')
        .replace(/\\s+/g, ' ')
        .trim()
        .toUpperCase();
    }

    function vndToVietnameseWords(amount) {
      var n = Math.round(Number(amount) || 0);
      if (n <= 0) return 'Không đồng./.';
      var digits = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
      function readTriple(num, full) {
        var h = Math.floor(num / 100);
        var t = Math.floor((num % 100) / 10);
        var u = num % 10;
        var out = '';
        if (full || h > 0) {
          out += digits[h] + ' trăm';
          if (t === 0 && u > 0) out += ' linh';
        }
        if (t > 1) {
          out += (out ? ' ' : '') + digits[t] + ' mươi';
          if (u === 1) out += ' mốt';
          else if (u === 4) out += ' tư';
          else if (u === 5) out += ' lăm';
          else if (u > 0) out += ' ' + digits[u];
        } else if (t === 1) {
          out += (out ? ' ' : '') + 'mười';
          if (u === 5) out += ' lăm';
          else if (u > 0) out += ' ' + digits[u];
        } else if (u > 0) {
          out += (out ? ' ' : '') + digits[u];
        }
        return out.trim();
      }
      var units = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];
      var parts = [];
      var idx = 0;
      var rem = n;
      while (rem > 0) {
        var chunk = rem % 1000;
        rem = Math.floor(rem / 1000);
        if (chunk > 0) {
          var txt = readTriple(chunk, rem > 0);
          parts.unshift(txt + (units[idx] ? ' ' + units[idx] : ''));
        }
        idx++;
      }
      var res = parts.join(' ').replace(/\\s+/g, ' ').trim();
      res = res.charAt(0).toUpperCase() + res.slice(1);
      return res + ' đồng./.';
    }

    function buildContractOrAcceptanceInnerHtml(docType) {
      var q = projectCostsData.quotation || {};
      var costs = projectCostsData.costs || [];
      var revenues = projectCostsData.revenues || [];
      var ap = pmData.activeProject || {};
      var vatPct = Number(document.getElementById('q-vat-percent').value || q.vat_percent || 8);
      var custName = document.getElementById('q-cust-name').value.trim() || q.customer_name || 'QUÝ KHÁCH HÀNG';
      var custTax = document.getElementById('q-cust-tax').value.trim() || q.customer_tax_code || '....................';
      var contactName = document.getElementById('q-contact-name').value.trim() || q.contact_name || '....................';
      var contactPhone = document.getElementById('q-contact-phone').value.trim() || q.contact_phone || '....................';
      var contactPos = document.getElementById('q-contact-position').value.trim() || q.contact_position || '';
      var custAddress = document.getElementById('q-cust-address').value.trim() || q.customer_address || '';
      var custBankAcc = document.getElementById('q-cust-bank-account').value.trim() || q.customer_bank_account || '';
      var custBankName = document.getElementById('q-cust-bank-name').value.trim() || q.customer_bank_name || '';
      var custInvoiceEmail = document.getElementById('q-cust-invoice-email').value.trim() || q.customer_invoice_email || '';
      var contractDateRaw = document.getElementById('q-contract-date').value || q.contract_date || '';
      var deliveryDateRaw = document.getElementById('q-delivery-date').value || q.delivery_date || '';
      var contractCode = document.getElementById('q-contract-code').value.trim() || projectCostsData.contract_code || ap.contract_code || '....../2026/HĐMB/KMCST';
      var payTerms = document.getElementById('q-payment-terms').value.trim() || q.payment_terms || 'Tạm ứng ' + activeAdvancePercent + '% giá trị hợp đồng sau khi ký, thanh toán ' + (100 - activeAdvancePercent) + '% còn lại sau khi nghiệm thu bàn giao.';
      var bankInfo = document.getElementById('q-bank-info').value.trim() || q.bank_info || 'Số tài khoản: 6699666366666 tại Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm.';
      // Dòng "Số tài khoản ... tại ..." của Khởi Minh lấy từ ô thông tin thanh toán (sửa được), mặc định MB Bank
      var payAccMatch = bankInfo.match(/Số tài khoản:\\s*([0-9][0-9 .\\-]*[0-9])/);
      var payBankMatch = bankInfo.match(/[Tt]ại:?\\s*([^\\n]+)/);
      var payAccountLine = 'Số tài khoản: ' + (payAccMatch ? payAccMatch[1].trim() : '6699666366666') + ' tại ' + (payBankMatch ? payBankMatch[1].replace(/[.\\s]+$/, '') : 'Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm');
      var bankQr = document.getElementById('q-bank-qr-url').value.trim() || q.bank_qr_url || '';
      var useItems = [];
      var subTotal = 0;
      var vatAmt = 0;
      if (revenues.length > 0) {
        var selRevs = revenues.filter(function(r) { return Number(r.show_in_quote !== undefined ? r.show_in_quote : 1) !== 0; });
        var useRevs = selRevs.length > 0 ? selRevs : revenues;
        useItems = useRevs.map(function(r) {
          var matchedCost = costs.find(function(c) { return c.product_image && r.set_name && String(c.item_name || '').toLowerCase().indexOf(String(r.set_name || '').toLowerCase()) !== -1; });
          return {
            item_name: r.set_name,
            description_specs: r.notes || '',
            product_image: r.product_image || (matchedCost ? matchedCost.product_image : ''),
            unit: r.unit || 'Chiếc',
            quantity: r.quantity || 1,
            quote_unit_price: Number(r.unit_price_excl_vat) || 0,
            discount_pct: Number(r.discount_percent) || 0,
            quote_line_total: Number(r.line_excl_vat) || 0
          };
        });
        subTotal = useRevs.reduce(function(s, r) { return s + (Number(r.line_excl_vat) || 0); }, 0);
        vatAmt = useRevs.reduce(function(s, r) { return s + (Number(r.line_vat) || 0); }, 0);
      } else {
        var selItems = costs.filter(function(c) { return Number(c.show_in_quote !== undefined ? c.show_in_quote : 1) !== 0; });
        useItems = (selItems.length > 0 ? selItems : costs).map(function(c) {
          return {
            item_name: c.item_name || '',
            description_specs: c.description_specs || '',
            product_image: c.product_image || '',
            unit: c.unit || 'Chiếc',
            quantity: c.quantity || 1,
            quote_unit_price: Number(c.quote_unit_price) || 0,
            discount_pct: 0,
            quote_line_total: Number(c.quote_line_total) || 0
          };
        });
        subTotal = useItems.reduce(function(s, x) { return s + (Number(x.quote_line_total) || 0); }, 0);
        vatAmt = Math.round(subTotal * vatPct / 100);
      }
      var grandTotal = subTotal + vatAmt;
      var now = new Date();
      var dd = String(now.getDate()).padStart(2, '0');
      var mm = String(now.getMonth() + 1).padStart(2, '0');
      var yyyy = String(now.getFullYear());
      // Ngày ký Hợp đồng (dùng cho Đơn đặt hàng & "Căn cứ Hợp đồng ... ký ngày" của BBNT); chưa nhập thì lấy ngày hôm nay
      var cdMatch = String(contractDateRaw).match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
      var cdd = cdMatch ? cdMatch[3] : dd;
      var cmm = cdMatch ? cdMatch[2] : mm;
      var cyyyy = cdMatch ? cdMatch[1] : yyyy;
      var dlMatch = String(deliveryDateRaw).match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
      var deliveryText = dlMatch ? (dlMatch[3] + '/' + dlMatch[2] + '/' + dlMatch[1]) : ('.../.../' + yyyy);
      // Hậu tố khách trong số BBNT: lấy từ mã hợp đồng dạng ".../KMCST-LTV" → "BBNT/KMCST-LTV"
      var custSuffixMatch = String(contractCode).match(/KMCST-([A-Za-z0-9]+)/i);
      var bbntNo = '01/' + yyyy + '/BBNT/KMCST' + (custSuffixMatch ? '-' + custSuffixMatch[1].toUpperCase() : '');
      var advPct = Math.max(0, Math.min(100, Number(activeAdvancePercent) || 0));
      var advanceAmt = Math.round((grandTotal * advPct) / 100);
      var remainAmt = Math.max(0, grandTotal - advanceAmt);
      // Số "bộ" của hợp đồng = số lượng bộ lớn nhất trong các dòng (mẫu BBNT: 3 dòng cùng SL 06 → "06 bộ", không cộng dồn các dòng)
      var totalQty = useItems.reduce(function(s, x) { return Math.max(s, Math.max(1, Number(x.quantity) || 1)); }, 0);
      var qrDocHtml = bankQr ? '<div style="margin-top:8px;"><img src="' + esc(bankQr) + '" alt="VietQR" style="width:120px;height:120px;object-fit:contain;border:1px solid #cbd5e1;padding:4px;"></div>' : '';

      // 1. BIÊN BẢN GIAO NHẬN VÀ NGHIỆM THU HÀNG HÓA (Đúng 100% mẫu DOCX 0112 - BBNT Khởi Minh CST)
      if (docType === 'acceptance') {
        var bbntRows = useItems.map(function(item, idx) {
          var qStr = String(Math.max(1, Number(item.quantity) || 1)).padStart(2, '0');
          return '<tr>' +
            '<td style="border:1px solid #000;padding:6px 8px;text-align:center;">' + (idx + 1) + '</td>' +
            '<td style="border:1px solid #000;padding:6px 8px;">' + esc(item.item_name) + (item.description_specs ? ' (' + esc(item.description_specs) + ')' : '') + '</td>' +
            '<td style="border:1px solid #000;padding:6px 8px;text-align:center;">' + esc(item.unit || 'Chiếc') + '</td>' +
            '<td style="border:1px solid #000;padding:6px 8px;text-align:center;">' + qStr + '</td>' +
            '<td style="border:1px solid #000;padding:6px 8px;text-align:center;">' + qStr + '</td>' +
          '</tr>';
        }).join('');
        var qtyPad = String(totalQty).padStart(2, '0');
        return '<div style="font-family:Times New Roman,Times,serif;font-size:13pt;line-height:1.15;color:#000;">' +
          '<div style="text-align:center;font-weight:bold;line-height:1.4;white-space:nowrap;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập - Tự do - Hạnh phúc<br>---------------o0o---------------</div>' +
          '<div style="text-align:center;font-size:15pt;font-weight:bold;margin:14px 0 4px;">BIÊN BẢN GIAO NHẬN VÀ NGHIỆM THU HÀNG HÓA</div>' +
          '<div style="text-align:center;font-weight:bold;margin-bottom:12px;">Số: ' + esc(bbntNo) + '</div>' +
          '<p style="margin:3px 0;font-style:italic;text-align:justify;">- Căn cứ Hợp đồng cung cấp hàng hóa số ' + esc(contractCode) + ' ký ngày ' + cdd + '/' + cmm + '/' + cyyyy + ' (sau đây gọi là &ldquo;Hợp đồng&rdquo;);</p>' +
          '<p style="margin:3px 0 10px;font-style:italic;text-align:justify;">- Căn cứ thực tế giao nhận hàng hóa giữa hai bên.</p>' +
          '<p style="margin:6px 0;text-align:justify;">Hôm nay, ngày ' + dd + ' tháng ' + mm + ' năm ' + yyyy + ', tại Hà Nội, chúng tôi gồm:</p>' +
          '<p style="margin:8px 0 2px;font-weight:bold;text-align:justify;">BÊN GIAO: CÔNG TY CỔ PHẦN TƯ VẤN, DỊCH VỤ VÀ THƯƠNG MẠI KHỞI MINH</p>' +
          '<p style="margin:2px 0;text-align:justify;">Địa chỉ: Tầng 6, Tòa Nhà Đa Năng Icon 4, Số 243A Đê La Thành, Phường Láng, TP Hà Nội</p>' +
          '<p style="margin:2px 0;text-align:justify;">Mã số thuế: 0109185207</p>' +
          '<p style="margin:2px 0 8px;text-align:justify;">Đại diện: Ông <strong>Trần Quý Văn</strong> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Chức vụ: Tổng Giám đốc</p>' +
          '<p style="margin:8px 0 2px;font-weight:bold;text-align:justify;">BÊN NHẬN: ' + esc(custName.toUpperCase()) + '</p>' +
          '<p style="margin:2px 0;text-align:justify;">Địa chỉ: ' + (custAddress ? esc(custAddress) : '...............................................................................................................') + '</p>' +
          '<p style="margin:2px 0;text-align:justify;">Mã số thuế: ' + esc(custTax) + '</p>' +
          '<p style="margin:2px 0 8px;text-align:justify;">Đại diện: <strong>' + esc(contactName) + '</strong> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Chức vụ: ' + (contactPos ? esc(contactPos) : '........................') + '</p>' +
          '<p style="margin:8px 0;text-align:justify;">Hai bên cùng kiểm tra, nghiệm thu và giao nhận <strong>hàng hóa theo Hợp đồng (' + qtyPad + ' bộ)</strong> như sau:</p>' +
          '<p style="margin:8px 0 4px;font-weight:bold;text-align:justify;">1. Hàng hóa giao nhận</p>' +
          '<table style="width:100%;border-collapse:collapse;margin:6px 0 12px;font-size:12pt;">' +
            '<thead><tr style="background:#E7E6E6;">' +
              '<th style="border:1px solid #000;padding:6px;text-align:center;width:42px;font-weight:bold;">STT</th>' +
              '<th style="border:1px solid #000;padding:6px;text-align:left;font-weight:bold;">Tên hàng hóa, quy cách</th>' +
              '<th style="border:1px solid #000;padding:6px;text-align:center;width:64px;font-weight:bold;">ĐVT</th>' +
              '<th style="border:1px solid #000;padding:6px;text-align:center;width:115px;font-weight:bold;">SL theo Hợp đồng</th>' +
              '<th style="border:1px solid #000;padding:6px;text-align:center;width:100px;font-weight:bold;">SL thực giao</th>' +
            '</tr></thead>' +
            '<tbody>' + bbntRows + '</tbody>' +
          '</table>' +
          '<p style="margin:8px 0 4px;font-weight:bold;text-align:justify;">2. Kết quả kiểm tra, nghiệm thu</p>' +
          '<p style="margin:3px 0;">- Số lượng: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ☐ Đủ theo Hợp đồng &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ☐ Thiếu: ........ bộ</p>' +
          '<p style="margin:3px 0;">- Chất lượng, mẫu mã: ☐ Đạt, đúng mẫu đã duyệt &nbsp;&nbsp;&nbsp;&nbsp; ☐ Không đạt: ........ bộ</p>' +
          '<p style="margin:3px 0;">- Thời hạn giao hàng: ☐ Đúng hạn theo Hợp đồng &nbsp;&nbsp; ☐ Chậm: ........ ngày</p>' +
          '<p style="margin:3px 0 10px;">- Ý kiến khác (nếu có): ...............................................................................................................</p>' +
          '<p style="margin:8px 0 4px;font-weight:bold;text-align:justify;">3. Kết luận</p>' +
          '<p style="margin:4px 0;text-align:justify;">Bên Nhận đồng ý nghiệm thu và nhận đủ ' + qtyPad + '/' + qtyPad + ' bộ hàng hóa đạt yêu cầu theo Hợp đồng. Biên bản này là căn cứ để Bên Giao xuất hóa đơn GTGT và đề nghị thanh toán. Khiếu nại về số lượng, chất lượng (nếu có) thực hiện theo Điều 5 của Hợp đồng.</p>' +
          '<p style="margin:6px 0;text-align:justify;">Biên bản được lập thành 02 (hai) bản có giá trị như nhau, mỗi bên giữ 01 (một) bản.</p>' +
          '<table style="width:100%;border:none;border-collapse:collapse;margin-top:22px;"><tr>' +
            '<td style="border:none;text-align:center;width:50%;vertical-align:top;"><div style="font-size:13pt;font-weight:bold;color:#000;">ĐẠI DIỆN BÊN GIAO</div><div style="font-size:13pt;font-weight:bold;color:#000;margin-top:2px;">TỔNG GIÁM ĐỐC</div><br><br><br><br><div style="font-size:13pt;font-weight:bold;color:#000;">Trần Quý Văn</div></td>' +
            '<td style="border:none;text-align:center;width:50%;vertical-align:top;"><div style="font-size:13pt;font-weight:bold;color:#000;">ĐẠI DIỆN BÊN NHẬN</div><div style="font-size:13pt;font-weight:bold;color:#000;margin-top:2px;">TỔNG GIÁM ĐỐC</div><br><br><br><br><div style="font-size:13pt;font-weight:bold;color:#000;">' + esc(contactName) + '</div></td>' +
          '</tr></table>' +
        '</div>';
      }

      // 2. GIẤY ĐỀ NGHỊ TẠM ỨNG (Đúng 100% mẫu PDF Khởi Minh CST)
      if (docType === 'advance_request') {
        var transferNoteAdv = toUnsignedUpper(custName + ' TAM UNG ' + advPct + 'PT DON HANG ' + (ap.name || 'BOOKMARK'));
        return '<div style="font-family:Times New Roman,Times,serif;font-size:12pt;line-height:1.5;color:#000;">' +
          '<table style="width:100%;border:none;margin-bottom:6px;border-collapse:collapse;"><tr>' +
            '<td style="border:none;text-align:center;width:44%;vertical-align:top;font-weight:bold;font-size:11.5pt;line-height:1.45;">CÔNG TY CP TƯ VẤN, DỊCH VỤ<br>VÀ THƯƠNG MẠI KHỞI MINH</td>' +
            '<td style="border:none;text-align:center;width:56%;vertical-align:top;font-weight:bold;font-size:11pt;line-height:1.45;white-space:nowrap;">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập - Tự do - Hạnh phúc</td>' +
          '</tr><tr>' +
            '<td style="border:none;text-align:center;padding-top:10px;font-size:12pt;"><strong style="font-style:italic;">Số:</strong>&nbsp;&nbsp;....../KM-VP-DNTT</td>' +
            '<td style="border:none;text-align:center;padding-top:10px;font-size:12pt;font-weight:bold;font-style:italic;">Hà Nội, ngày ' + dd + ' tháng ' + mm + ' năm ' + yyyy + '</td>' +
          '</tr></table>' +
          '<div style="text-align:center;font-size:16pt;font-weight:bold;margin:22px 0 18px;">GIẤY ĐỀ NGHỊ TẠM ỨNG</div>' +
          '<p style="margin:0 0 14px 28px;text-indent:-16px;">-&nbsp;&nbsp;Kính gửi: <strong>' + esc(custName.toUpperCase()) + '</strong></p>' +
          '<p style="text-align:justify;margin:8px 0;">Căn cứ Hợp đồng số ' + esc(contractCode) + ' giữa Công ty Cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh (Khởi Minh CST) và ' + esc(custName) + ' về việc cung cấp dịch vụ &ldquo;' + esc(ap.name || 'Thiết kế và sản xuất Bookmark') + '&rdquo;, Công ty Tư vấn, Dịch vụ và Thương mại Khởi Minh (Khởi Minh CST) đề nghị tạm ứng cụ thể như sau:</p>' +
          '<p style="margin:8px 0 8px 34px;text-indent:-16px;text-align:justify;">-&nbsp;&nbsp;Tổng giá trị đơn hàng (đã bao gồm thuế GTGT ' + vatPct + '%): ' + grandTotal.toLocaleString('vi-VN') + ' VND (Bằng chữ: ' + esc(vndToVietnameseWords(grandTotal)) + ')</p>' +
          '<p style="margin:8px 0 18px 34px;text-indent:-16px;text-align:justify;font-weight:normal;font-style:italic;">-&nbsp;&nbsp;Đề nghị tạm ứng: Tạm ứng ' + advPct + '% giá trị hợp đồng (Đã bao gồm thuế GTGT ' + vatPct + '%): <strong>' + advanceAmt.toLocaleString('vi-VN') + ' VNĐ</strong> (Bằng chữ: ' + esc(vndToVietnameseWords(advanceAmt)) + ')</p>' +
          '<p style="margin:6px 0;">Hình thức thanh toán: Chuyển khoản</p>' +
          '<p style="margin:6px 0;">Tài khoản thụ hưởng: Công ty Cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh</p>' +
          '<p style="margin:6px 0;">' + esc(payAccountLine) + '.</p>' +
          '<p style="margin:6px 0 12px;">Nội dung: ' + esc(transferNoteAdv) + '</p>' +
          qrDocHtml +
          '<p style="margin:10px 0 12px 36px;">Trân trọng./.</p>' +
          '<table style="width:100%;border:none;border-collapse:collapse;margin-top:6px;"><tr>' +
            '<td style="border:none;width:52%;vertical-align:top;font-size:12pt;">Nơi nhận:<ul style="margin:6px 0 0 36px;padding:0;"><li>Lưu VP</li><li>Các cá nhân liên quan</li></ul></td>' +
            '<td style="border:none;text-align:center;width:48%;vertical-align:top;font-size:12pt;font-weight:bold;color:#000;">TỔNG GIÁM ĐỐC</td>' +
          '</tr></table>' +
        '</div>';
      }

      // 3. GIẤY ĐỀ NGHỊ THANH TOÁN (Đúng 100% mẫu DOCX KM_x_LTV_-_DNTT Khởi Minh CST)
      if (docType === 'payment_request') {
        var transferNotePay = toUnsignedUpper(custName + ' TT HD ' + (ap.name || 'SAN XUAT BOOKMARK'));
        return '<div style="font-family:Times New Roman,Times,serif;font-size:12pt;line-height:1.5;color:#000;">' +
          '<table style="width:100%;border:none;margin-bottom:6px;border-collapse:collapse;"><tr>' +
            '<td style="border:none;text-align:center;width:44%;vertical-align:top;font-weight:bold;font-size:11.5pt;line-height:1.45;">CÔNG TY CP TƯ VẤN, DỊCH VỤ<br>VÀ THƯƠNG MẠI KHỞI MINH</td>' +
            '<td style="border:none;text-align:center;width:56%;vertical-align:top;font-weight:bold;font-size:11pt;line-height:1.45;white-space:nowrap;">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập - Tự do - Hạnh phúc</td>' +
          '</tr><tr>' +
            '<td style="border:none;text-align:center;padding-top:10px;font-size:12pt;">Số: ....../KM-VP-DNTT</td>' +
            '<td style="border:none;text-align:center;padding-top:10px;font-size:12pt;font-style:italic;">Hà Nội, ngày ' + dd + ' tháng ' + mm + ' năm ' + yyyy + '</td>' +
          '</tr></table>' +
          '<div style="text-align:center;font-size:16pt;font-weight:bold;margin:20px 0 16px;">GIẤY ĐỀ NGHỊ THANH TOÁN</div>' +
          '<p style="margin:0 0 12px;font-size:12pt;">Kính gửi: <strong>' + esc(custName.toUpperCase()) + '</strong></p>' +
          '<p style="text-align:justify;margin:5px 0 5px 24px;text-indent:-14px;">-&nbsp;Căn cứ vào Hợp đồng số ' + esc(contractCode) + ' giữa Công ty Cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh (Khởi Minh CST) và ' + esc(custName) + ' về việc &ldquo;' + esc(ap.name || 'Sản xuất Bookmark') + '&rdquo;;</p>' +
          '<p style="text-align:justify;margin:5px 0 10px 24px;text-indent:-14px;">-&nbsp;Căn cứ vào Biên bản bàn giao giữa Công ty Cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh (Khởi Minh CST) và ' + esc(custName) + ';</p>' +
          '<p style="text-align:justify;margin:6px 0 10px;">Công ty Tư vấn, Dịch vụ và Thương mại Khởi Minh (Khởi Minh CST) đề nghị quý Đối tác hoàn thiện thanh toán để thanh lý Hợp đồng, chi tiết như sau:</p>' +
          '<p style="margin:5px 0 5px 24px;text-indent:-14px;text-align:justify;">-&nbsp;Tổng giá trị hợp đồng (đã bao gồm thuế GTGT): ' + grandTotal.toLocaleString('vi-VN') + ' đồng</p>' +
          '<p style="margin:5px 0 5px 24px;text-indent:-14px;text-align:justify;">-&nbsp;Số tiền đã tạm ứng: ' + advanceAmt.toLocaleString('vi-VN') + ' đồng</p>' +
          '<p style="margin:5px 0 5px 24px;text-indent:-14px;text-align:justify;font-weight:bold;">-&nbsp;Tổng giá trị còn cần thanh toán: ' + remainAmt.toLocaleString('vi-VN') + ' đồng</p>' +
          '<p style="margin:5px 0 14px;font-weight:bold;font-style:italic;">(Bằng chữ: ' + esc(vndToVietnameseWords(remainAmt)) + ')</p>' +
          '<p style="margin:5px 0 5px 24px;text-indent:-14px;">-&nbsp;Hình thức thanh toán: Chuyển khoản</p>' +
          '<p style="margin:5px 0 5px 24px;text-indent:-14px;">-&nbsp;Tài khoản thụ hưởng: Công ty Cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh</p>' +
          '<p style="margin:5px 0 5px 24px;text-indent:-14px;text-align:justify;">-&nbsp;' + esc(payAccountLine) + '</p>' +
          '<p style="margin:5px 0 12px 24px;text-indent:-14px;text-align:justify;">-&nbsp;Nội dung: ' + esc(transferNotePay) + '</p>' +
          qrDocHtml +
          '<p style="margin:10px 0 12px 36px;">Trân trọng./.</p>' +
          '<table style="width:100%;border:none;border-collapse:collapse;margin-top:6px;"><tr>' +
            '<td style="border:none;width:52%;vertical-align:top;font-size:12pt;">Nơi nhận:<ul style="margin:6px 0 0 36px;padding:0;"><li>Lưu VP</li><li>Các cá nhân liên quan</li></ul></td>' +
            '<td style="border:none;text-align:center;width:48%;vertical-align:top;font-size:12pt;font-weight:bold;color:#000;">TỔNG GIÁM ĐỐC</td>' +
          '</tr></table>' +
        '</div>';
      }

      // 4. HỢP ĐỒNG / ĐƠN ĐẶT HÀNG
      // Mẫu 1: ĐƠN ĐẶT HÀNG (Đúng 100% mẫu DOCX 2310_KM_x_LTV_-_Hợp_đồng_Bookmark_.docx)
      // Mẫu 2: HỢP ĐỒNG CUNG CẤP HÀNG HÓA (Chuẩn Khởi Minh CST Times New Roman 13pt)
      var isTpl2 = activeContractTemplate === 'template_2';
      var partyATable = '<table style="width:100%;border-collapse:collapse;border:none;margin:6px 0;">' +
        '<tr><td style="border:none;padding:2px 4px;width:168px;vertical-align:top;font-weight:bold;">BÊN A (Bên mua)</td><td style="border:none;padding:2px 4px;width:14px;vertical-align:top;font-weight:bold;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;font-weight:bold;">' + esc(custName.toUpperCase()) + '</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Đại diện</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">' + esc(contactName) + '<br>Chức vụ: ' + (contactPos ? esc(contactPos) : '........................') + '</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Địa chỉ</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">' + (custAddress ? esc(custAddress) : '....................................................................................') + '</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Mã số thuế</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">' + esc(custTax) + '</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Số tài khoản</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">' + (custBankAcc ? esc(custBankAcc) : '................................................') + '</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Tại</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">' + (custBankName ? esc(custBankName) : '................................................') + '</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Email nhận hóa đơn</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">' + (custInvoiceEmail ? esc(custInvoiceEmail) : '................................................') + '</td></tr>' +
      '</table>';
      var partyBTable = '<table style="width:100%;border-collapse:collapse;border:none;margin:6px 0 10px;">' +
        '<tr><td style="border:none;padding:2px 4px;width:168px;vertical-align:top;font-weight:bold;">BÊN B (Bên bán)</td><td style="border:none;padding:2px 4px;width:14px;vertical-align:top;font-weight:bold;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;font-weight:bold;">Công ty cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh (Khoi Minh CST)</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Đại diện</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">Ông Trần Quý Văn<br>Chức vụ: Tổng Giám đốc</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Địa chỉ</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">Tầng 6, Tòa Nhà Đa Năng Icon 4, Số 243A Đê La Thành, Phường Láng, Thành phố Hà Nội, Việt Nam</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Văn phòng giao dịch</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">Số 38 Phố Huế, Phường Cửa Nam, Thành phố Hà Nội, Việt Nam</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Mã số thuế</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">0109185207</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Số tài khoản</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">6699666366666</td></tr>' +
        '<tr><td style="border:none;padding:2px 4px;vertical-align:top;">Tại</td><td style="border:none;padding:2px 4px;vertical-align:top;">:</td><td style="border:none;padding:2px 4px;vertical-align:top;">Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm</td></tr>' +
      '</table>';

      if (!isTpl2) {
        var orderRows = useItems.map(function(item, idx) {
          var uPrice = Number(item.quote_unit_price) || 0;
          var disc = Number(item.discount_pct) || 0;
          var afterDisc = Math.round(uPrice * (1 - disc / 100));
          var lineTot = Number(item.quote_line_total) || (afterDisc * (Number(item.quantity) || 1));
          return '<tr>' +
            '<td style="border:1px solid #000;padding:6px 4px;text-align:center;vertical-align:middle;">' + (idx + 1) + '</td>' +
            '<td style="border:1px solid #000;padding:6px 6px;vertical-align:middle;">' + esc(item.item_name) + '</td>' +
            '<td style="border:1px solid #000;padding:6px 6px;vertical-align:middle;">' + esc(item.description_specs || '').replace(/\\n/g, '<br>') + '</td>' +
            '<td style="border:1px solid #000;padding:6px 4px;text-align:center;vertical-align:middle;">' + esc(item.unit || 'Chiếc') + '</td>' +
            '<td style="border:1px solid #000;padding:6px 4px;text-align:center;vertical-align:middle;">' + (item.quantity || 1) + '</td>' +
            '<td style="border:1px solid #000;padding:6px 5px;text-align:right;vertical-align:middle;white-space:nowrap;">' + uPrice.toLocaleString('en-US') + '</td>' +
            '<td style="border:1px solid #000;padding:6px 4px;text-align:center;vertical-align:middle;">' + (disc > 0 ? (disc + '%') : '0') + '</td>' +
            '<td style="border:1px solid #000;padding:6px 5px;text-align:right;vertical-align:middle;white-space:nowrap;">' + afterDisc.toLocaleString('en-US') + '</td>' +
            '<td style="border:1px solid #000;padding:6px 5px;text-align:right;vertical-align:middle;white-space:nowrap;">' + lineTot.toLocaleString('en-US') + '</td>' +
          '</tr>';
        }).join('');
        var imgRowsSource = useItems.length > 0 ? useItems : [];
        var imgRows = imgRowsSource.map(function(item, idx) {
          var imgTag = item.product_image
            ? '<img src="' + esc(item.product_image) + '" alt="' + esc(item.item_name) + '" style="max-width:160px;max-height:110px;object-fit:contain;display:block;margin:0 auto;">'
            : '<span style="color:#77726A;font-size:10.5pt;font-style:italic;">(Chèn ảnh sản phẩm)</span>';
          return '<tr>' +
            '<td style="border:1px solid #000;padding:6px 4px;text-align:center;vertical-align:middle;width:44px;">' + (idx + 1) + '</td>' +
            '<td style="border:1px solid #000;padding:6px 8px;vertical-align:middle;width:40%;">' + esc(item.item_name) + '</td>' +
            '<td style="border:1px solid #000;padding:8px;text-align:center;vertical-align:middle;">' + imgTag + '</td>' +
          '</tr>';
        }).join('');
        var wordsClean = vndToVietnameseWords(grandTotal).replace(/\\.\\/\\.$/, '.');
        return '<div style="font-family:Times New Roman,Times,serif;font-size:12pt;line-height:1.15;color:#000;">' +
          '<div style="text-align:center;line-height:1.35;">' +
            '<div style="font-weight:bold;;font-size:13pt;white-space:nowrap">CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>' +
            '<div style="font-weight:bold;font-size:13pt;">Độc lập - Tự do - Hạnh phúc</div>' +
            '<div style="font-size:13pt;">-----o0o-----</div>' +
          '</div>' +
          '<div style="text-align:center;font-size:18pt;font-weight:bold;margin:14px 0 4px;">ĐƠN ĐẶT HÀNG</div>' +
          '<div style="text-align:center;font-size:14pt;font-style:italic;">V/v: ' + esc(ap.name || 'Sản xuất Bookmark') + '</div>' +
          '<div style="text-align:center;font-size:14pt;margin-bottom:12px;">Số: ' + esc(contractCode) + '</div>' +
          '<p style="margin:4px 0;">Hôm nay, ngày ' + cdd + ' tháng ' + cmm + ' năm ' + cyyyy + ', tại Hà Nội.</p>' +
          '<p style="margin:4px 0 6px;">Chúng tôi gồm:</p>' +
          partyATable +
          partyBTable +
          '<p style="margin:8px 0 4px;font-style:italic;">Sau khi trao đổi, hai Bên đồng ý rằng Bên B sẽ cung cấp cho Bên A hàng hóa chi tiết như sau:</p>' +
          '<p style="margin:6px 0 4px;font-style:italic;">1. Chi tiết sản phẩm:</p>' +
          '<table style="width:100%;border-collapse:collapse;table-layout:fixed;margin:6px 0 8px;font-size:11pt;">' +
            '<thead><tr>' +
              '<th style="border:1px solid #000;padding:6px 2px;text-align:center;font-weight:bold;background:#fff;width:6%;">STT</th>' +
              '<th style="border:1px solid #000;padding:6px 3px;text-align:center;font-weight:bold;background:#fff;width:14%;">SẢN PHẨM</th>' +
              '<th style="border:1px solid #000;padding:6px 3px;text-align:center;font-weight:bold;background:#fff;width:20%;">MÔ TẢ</th>' +
              '<th style="border:1px solid #000;padding:6px 2px;text-align:center;font-weight:bold;background:#fff;width:7%;">ĐV</th>' +
              '<th style="border:1px solid #000;padding:6px 2px;text-align:center;font-weight:bold;background:#fff;width:6%;">SL</th>' +
              '<th style="border:1px solid #000;padding:6px 2px;text-align:center;font-weight:bold;background:#fff;width:11%;white-space:normal;">ĐƠN GIÁ<br>(VND)</th>' +
              '<th style="border:1px solid #000;padding:6px 2px;text-align:center;font-weight:bold;background:#fff;width:8%;">CHIẾT<br>KHẤU</th>' +
              '<th style="border:1px solid #000;padding:6px 2px;text-align:center;font-weight:bold;background:#fff;width:13%;white-space:normal;">ĐƠN GIÁ SAU CK<br>(VND)</th>' +
              '<th style="border:1px solid #000;padding:6px 2px;text-align:center;font-weight:bold;background:#fff;width:14%;white-space:normal;">THÀNH TIỀN<br>(VND)</th>' +
            '</tr></thead>' +
            '<tbody>' + orderRows +
              '<tr><td colspan="7" style="border:1px solid #000;padding:6px 8px;">Tổng giá trị đơn hàng (Chưa bao gồm ' + vatPct + '% VAT) (VND)</td><td style="border:1px solid #000;padding:6px 4px;"></td><td style="border:1px solid #000;padding:6px 5px;text-align:right;white-space:nowrap;">' + subTotal.toLocaleString('en-US') + '</td></tr>' +
              '<tr><td colspan="7" style="border:1px solid #000;padding:6px 8px;">VAT (' + vatPct + '%) (VND)</td><td style="border:1px solid #000;padding:6px 4px;"></td><td style="border:1px solid #000;padding:6px 5px;text-align:right;white-space:nowrap;">' + vatAmt.toLocaleString('en-US') + '</td></tr>' +
              '<tr><td colspan="7" style="border:1px solid #000;padding:6px 8px;font-weight:bold;">Tổng giá trị đơn hàng (VND) (Đã bao gồm ' + vatPct + '% VAT)</td><td style="border:1px solid #000;padding:6px 4px;"></td><td style="border:1px solid #000;padding:6px 5px;text-align:right;font-weight:bold;white-space:nowrap;">' + grandTotal.toLocaleString('en-US') + '</td></tr>' +
            '</tbody>' +
          '</table>' +
          '<p style="margin:6px 0;font-weight:bold;font-style:italic;">Bằng chữ: ' + esc(wordsClean) + '</p>' +
          '<p style="margin:6px 0 10px;text-align:justify;">Đơn giá trước thuế sau chiết khấu được cố định trong suốt thời gian thực hiện Hợp đồng. Thuế GTGT được xác định theo quy định pháp luật đối với từng mặt hàng tại thời điểm lập hóa đơn. Mọi thay đổi so với bảng giá phải được thông báo, đối chiếu và xác nhận bằng văn bản giữa hai bên trước khi thanh toán.</p>' +
          '<p style="margin:8px 0 4px;font-style:italic;">2. Mô tả hình ảnh sản phẩm</p>' +
          '<table style="width:100%;border-collapse:collapse;margin:6px 0 10px;font-size:11.5pt;">' +
            '<thead><tr>' +
              '<th style="border:1px solid #000;padding:6px;text-align:center;font-weight:bold;background:#fff;width:44px;">STT</th>' +
              '<th style="border:1px solid #000;padding:6px;text-align:center;font-weight:bold;background:#fff;">HẠNG MỤC</th>' +
              '<th style="border:1px solid #000;padding:6px;text-align:center;font-weight:bold;background:#fff;">HÌNH ẢNH SẢN PHẨM</th>' +
            '</tr></thead>' +
            '<tbody>' + imgRows + '</tbody>' +
          '</table>' +
          '<p style="margin:8px 0 4px;font-style:italic;text-align:justify;">3. Thanh toán:</p>' +
          '<p style="margin:4px 0;text-align:justify;">- Đợt 1: Khách hàng tạm ứng cho Khởi Minh ' + advPct + '% giá trị đơn hàng tương đương <strong>' + advanceAmt.toLocaleString('vi-VN') + ' VND</strong> trong vòng 03 (ba) ngày làm việc tính từ ngày đặt hàng và chốt duyệt thiết kế.</p>' +
          '<p style="margin:4px 0 2px;text-align:justify;">- Đợt 2:</p>' +
          '<p style="margin:2px 0;text-align:justify;">Bên A thanh toán giá trị còn lại của đơn hàng tương đương với <strong>' + remainAmt.toLocaleString('vi-VN') + ' VND</strong> trong vòng 05 ngày làm việc kể từ ngày đồng thời hoàn thành:</p>' +
          '<p style="margin:2px 0 2px 24px;text-align:justify;">(i) Bên B giao đủ hàng hóa đúng mẫu và quy cách đã duyệt;</p>' +
          '<p style="margin:2px 0 2px 24px;text-align:justify;">(ii) Hai bên ký biên bản nghiệm thu đạt yêu cầu;</p>' +
          '<p style="margin:2px 0 6px 24px;text-align:justify;">(iii) Bên A nhận đầy đủ hồ sơ thanh toán hợp lệ gồm: biên bản giao nhận/nghiệm thu và hóa đơn điện tử hợp pháp. Thời hạn thanh toán được tính từ ngày hoàn thành điều kiện cuối cùng.</p>' +
          '<p style="margin:4px 0 8px;text-align:justify;">Để tránh hiểu nhầm, trong Hợp Đồng này, &ldquo;Ngày Làm Việc&rdquo; có nghĩa là tất cả các ngày trừ thứ Bảy, Chủ Nhật và các ngày lễ được xác định hợp pháp.</p>' +
          '<p style="margin:6px 0 2px;text-align:justify;"><strong>Hình thức thanh toán:</strong> Thanh toán bằng chuyển khoản vào tài khoản của bên B</p>' +
          '<p style="margin:2px 0 2px 20px;text-align:justify;">- Tên chủ tài khoản: Công ty cổ phần Tư vấn, Dịch vụ và Thương mại Khởi Minh</p>' +
          '<p style="margin:2px 0 2px 20px;text-align:justify;">- Tài khoản số: 6699666366666 (VND)</p>' +
          '<p style="margin:2px 0 8px 20px;text-align:justify;">- Tại: Ngân Hàng TMCP Quân Đội, Chi nhánh Hoàn Kiếm</p>' +
          qrDocHtml +
          '<p style="margin:8px 0 2px;font-style:italic;text-align:justify;">4. Thời bàn giao sản phẩm</p>' +
          '<p style="margin:2px 0 8px 20px;text-align:justify;">- Thời gian bàn giao dự kiến: ' + deliveryText + ' (33 - 35 ngày kể từ ngày tạm ứng và chốt mẫu thiết kế)</p>' +
          '<p style="margin:8px 0 2px;text-align:justify;">5. Điều khoản chung</p>' +
          '<p style="margin:2px 0 14px 20px;text-align:justify;">- Hợp đồng này được lập thành hai (02) bản, mỗi bên giữ một (01) bản và có giá trị pháp lý như nhau.</p>' +
          '<table style="width:100%;border:none;border-collapse:collapse;margin-top:20px;">' +
            '<tr><td style="border:none;text-align:center;width:50%;font-size:13pt;font-weight:bold;color:#000;padding-bottom:84px;">ĐẠI DIỆN BÊN A</td><td style="border:none;text-align:center;width:50%;font-size:13pt;font-weight:bold;color:#000;padding-bottom:84px;">ĐẠI DIỆN BÊN B</td></tr>' +
          '</table>' +
        '</div>';
      }

      var rowsHtml = useItems.map(function(item, idx) {
        return '<tr><td style="border:1px solid #000;padding:6px 8px;text-align:center;">' + (idx + 1) + '</td><td style="border:1px solid #000;padding:6px 8px;">' + esc(item.item_name) + '</td><td style="border:1px solid #000;padding:6px 8px;text-align:center;">' + esc(item.unit || 'Chiếc') + '</td><td style="border:1px solid #000;padding:6px 8px;text-align:center;">' + (item.quantity || 1) + '</td><td style="border:1px solid #000;padding:6px 8px;text-align:right;">' + Number(item.quote_unit_price || 0).toLocaleString('vi-VN') + '</td><td style="border:1px solid #000;padding:6px 8px;text-align:right;font-weight:bold;">' + Number(item.quote_line_total || 0).toLocaleString('vi-VN') + '</td></tr>';
      }).join('');
      return '<div style="font-family:Times New Roman,Times,serif;font-size:12pt;line-height:1.15;color:#000;">' +
        '<div style="text-align:center;font-weight:bold;line-height:1.4;white-space:nowrap;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập - Tự do - Hạnh phúc<br><span style="font-weight:normal;">-----o0o-----</span></div>' +
        '<div style="text-align:center;font-size:16pt;font-weight:bold;margin:14px 0 4px;">HỢP ĐỒNG CUNG CẤP HÀNG HÓA</div>' +
        '<div style="text-align:center;font-size:13.5pt;margin-bottom:12px;">Số: <strong>' + esc(contractCode) + '</strong></div>' +
        '<p style="margin:4px 0;">Hôm nay, ngày ' + cdd + ' tháng ' + cmm + ' năm ' + cyyyy + ', tại Hà Nội. Chúng tôi gồm:</p>' +
        partyATable +
        partyBTable +
        '<p style="text-align:justify;margin:8px 0;"><strong>Điều 1. Hàng hóa cung cấp:</strong> Bên B đồng ý cung cấp và bàn giao cho Bên A các sản phẩm/hàng hóa theo đúng quy cách, số lượng và đơn giá sau:</p>' +
        '<table style="width:100%;border-collapse:collapse;margin:8px 0;font-size:12pt;"><thead><tr style="background:#E7E6E6;"><th style="border:1px solid #000;padding:6px;text-align:center;">STT</th><th style="border:1px solid #000;padding:6px;text-align:left;">Hạng mục / Quy cách</th><th style="border:1px solid #000;padding:6px;text-align:center;">ĐVT</th><th style="border:1px solid #000;padding:6px;text-align:center;">SL</th><th style="border:1px solid #000;padding:6px;text-align:right;">Đơn giá</th><th style="border:1px solid #000;padding:6px;text-align:right;">Thành tiền</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
        '<p style="text-align:right;margin:8px 0;"><strong>Giá trị trước VAT:</strong> ' + fmtVnd(subTotal) + '<br><strong>VAT (' + vatPct + '%):</strong> ' + fmtVnd(vatAmt) + '<br><strong>TỔNG GIÁ TRỊ HỢP ĐỒNG:</strong> ' + fmtVnd(grandTotal) + '<br><em>(Bằng chữ: ' + esc(vndToVietnameseWords(grandTotal)) + ')</em></p>' +
        '<p style="text-align:justify;margin:8px 0;"><strong>Điều 2. Điều khoản thanh toán:</strong> ' + esc(payTerms) + '</p>' +
        qrDocHtml +
        '<p style="text-align:justify;margin:8px 0;"><strong>Điều 3. Hiệu lực hợp đồng:</strong> Hợp đồng này được lập thành hai (02) bản, mỗi bên giữ một (01) bản và có giá trị pháp lý như nhau.</p>' +
        '<table style="width:100%;border:none;border-collapse:collapse;margin-top:24px;"><tr><td style="border:none;text-align:center;width:50%;vertical-align:top;"><div style="font-size:13pt;font-weight:bold;color:#000;">ĐẠI DIỆN BÊN A</div><em>(Ký, ghi rõ họ tên &amp; đóng dấu)</em></td><td style="border:none;text-align:center;width:50%;vertical-align:top;"><div style="font-size:13pt;font-weight:bold;color:#000;">ĐẠI DIỆN BÊN B</div><div style="font-size:13pt;font-weight:bold;color:#000;margin-top:2px;">TỔNG GIÁM ĐỐC</div><br><br><br><br><div style="font-size:13pt;font-weight:bold;color:#000;">Trần Quý Văn</div></td></tr></table>' +
      '</div>';
    }

    function renderActivePreviewSheetBase() {
      var titleEl = document.getElementById('doc-preview-modal-title');
      var sheet = document.getElementById('doc-preview-sheet');
      var tplWrap = document.getElementById('doc-contract-template-wrap');
      var advWrap = document.getElementById('doc-advance-pct-wrap');
      if (!sheet) return;
      document.getElementById('doc-missing-note').style.display = 'none';
      if (tplWrap) tplWrap.style.display = activePreviewDocType === 'contract' ? 'inline-flex' : 'none';
      var excelBtn = document.querySelector('#doc-preview-modal button[onclick="downloadPreviewExcel()"]');
      if (excelBtn) excelBtn.style.display = isVendorDocType() ? 'none' : '';
      if (isVendorDocType()) {
        if (advWrap) advWrap.style.display = 'none';
        renderVendorDocSheet(sheet, titleEl);
        return;
      }
      if (advWrap) advWrap.style.display = (activePreviewDocType === 'contract' || activePreviewDocType === 'advance_request' || activePreviewDocType === 'payment_request') ? 'inline-flex' : 'none';

      if (activePreviewDocType === 'quote') {
        if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa Báo Giá';
        sheet.style.maxWidth = '1060px';
        sheet.style.padding = '24px 28px';
        var fullHtml = buildQuotationDocumentHtml(true);
        var bodyMatch = fullHtml.match(/<body[^>]*>([\\s\\S]*?)<\\/body>/i);
        var innerQuoteHtml = bodyMatch ? bodyMatch[1] : fullHtml.replace(/<style[^>]*>[\\s\\S]*?<\\/style>/gi, '');
        sheet.innerHTML = innerQuoteHtml;
      } else if (activePreviewDocType === 'contract') {
        sheet.style.maxWidth = '794px';
        sheet.style.padding = '57px 57px 57px 94px';
        if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa Hợp Đồng';
        sheet.innerHTML = buildContractOrAcceptanceInnerHtml('contract');
      } else if (activePreviewDocType === 'advance_request') {
        sheet.style.maxWidth = '794px';
        sheet.style.padding = '48px 72px 96px 120px';
        if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa Giấy Đề Nghị Tạm Ứng';
        sheet.innerHTML = buildContractOrAcceptanceInnerHtml('advance_request');
      } else if (activePreviewDocType === 'payment_request') {
        sheet.style.maxWidth = '794px';
        sheet.style.padding = '48px 72px 96px 120px';
        if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa Giấy Đề Nghị Thanh Toán';
        sheet.innerHTML = buildContractOrAcceptanceInnerHtml('payment_request');
      } else {
        sheet.style.maxWidth = '794px';
        sheet.style.padding = '57px 38px 38px 76px';
        if (titleEl) titleEl.textContent = 'Xem trước & Chỉnh sửa Biên Bản Giao Nhận & Nghiệm Thu';
        sheet.innerHTML = buildContractOrAcceptanceInnerHtml('acceptance');
      }
    }


    /* ===== Tự lưu nháp chứng từ + Khôi phục bản gốc (localStorage, theo dự án + loại chứng từ + biến thể) ===== */
    var docDraftKey = '';
    var docOriginalHtml = '';
    var docDraftTimer = null;
    function computeDocDraftKey() {
      var variant = '';
      if (activePreviewDocType === 'contract') variant = activeContractTemplate;
      else if (activePreviewDocType === 'advance_request' || activePreviewDocType === 'payment_request') variant = String(activeAdvancePercent);
      if (isVendorDocType()) return 'km_doc_draft:' + vendorDocKey();
      return 'km_doc_draft:' + activeProjectId + ':' + activePreviewDocType + ':' + variant;
    }
    function setDocDraftStatus(text) {
      var el = document.getElementById('doc-draft-status');
      if (el) el.textContent = text || '';
    }
    function renderActivePreviewSheet() {
      if (docDraftTimer) { clearTimeout(docDraftTimer); docDraftTimer = null; }
      renderActivePreviewSheetBase();
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet) return;
      docOriginalHtml = sheet.innerHTML;
      docDraftKey = computeDocDraftKey();
      setDocDraftStatus('');
      try {
        var raw = localStorage.getItem(docDraftKey);
        if (!raw) return;
        var d = JSON.parse(raw);
        if (!d || typeof d.html !== 'string') { localStorage.removeItem(docDraftKey); return; }
        if (d.base !== docOriginalHtml) {
          var useOld = confirm('Dữ liệu dự án đã thay đổi kể từ lần bạn chỉnh sửa chứng từ này.\\n\\nOK = giữ bản bạn đã chỉnh sửa trước đó\\nHủy = tạo lại chứng từ từ dữ liệu mới nhất (bỏ bản nháp)');
          if (!useOld) { localStorage.removeItem(docDraftKey); return; }
        }
        sheet.innerHTML = d.html;
        setDocDraftStatus('Đang dùng bản đã chỉnh sửa (lưu lúc ' + new Date(d.savedAt).toLocaleString('vi-VN') + ')');
      } catch (e) { /* localStorage không khả dụng */ }
    }
    function saveDocDraftNow() {
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet || !docDraftKey) return;
      try {
        if (sheet.innerHTML === docOriginalHtml) {
          localStorage.removeItem(docDraftKey);
          setDocDraftStatus('');
        } else {
          localStorage.setItem(docDraftKey, JSON.stringify({ html: sheet.innerHTML, base: docOriginalHtml, savedAt: Date.now() }));
          setDocDraftStatus('Đã tự động lưu bản chỉnh sửa ' + new Date().toLocaleTimeString('vi-VN'));
        }
      } catch (e) { setDocDraftStatus('Không thể tự lưu (bộ nhớ trình duyệt đầy hoặc bị chặn)'); }
    }
    function scheduleDocDraftSave() {
      if (docDraftTimer) clearTimeout(docDraftTimer);
      docDraftTimer = setTimeout(saveDocDraftNow, 600);
    }
    function restoreDocOriginal() {
      if (!confirm('Khôi phục về bản gốc do hệ thống tạo từ dữ liệu dự án?\\nMọi chỉnh sửa tay trên chứng từ này sẽ bị xóa.')) return;
      try { localStorage.removeItem(docDraftKey); } catch (e) {}
      renderActivePreviewSheet();
      showToast('Đã khôi phục bản gốc');
    }
    document.addEventListener('input', function(ev) {
      var sheet = document.getElementById('doc-preview-sheet');
      if (sheet && ev.target && sheet.contains(ev.target)) scheduleDocDraftSave();
    });


    /* Căn tiêu đề cột theo đúng căn lề của ô dữ liệu bên dưới (tránh header giữa, số liệu phải) */
    var alignHeadersQueued = false;
    function alignTableHeaders() {
      alignHeadersQueued = false;
      var tables = document.querySelectorAll('table');
      for (var t = 0; t < tables.length; t++) {
        var tb = tables[t];
        if (tb.classList.contains('grid-table') || tb.closest('#doc-preview-sheet') || tb.closest('#doc-preview-modal')) continue;
        var ths = tb.querySelectorAll('thead tr:last-child th');
        var body = tb.tBodies && tb.tBodies[0];
        if (!ths.length || !body) continue;
        var row = null;
        for (var r = 0; r < body.rows.length; r++) {
          if (body.rows[r].cells.length === ths.length) { row = body.rows[r]; break; }
        }
        if (!row) continue;
        for (var c = 0; c < ths.length; c++) {
          var cell = row.cells[c];
          var ta = getComputedStyle(cell).textAlign;
          var ctl = cell.querySelector('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea');
          var txt = (cell.innerText || '').trim();
          var isNum = !ctl && /^-?[\\d.,\\s]*\\d[\\d.,\\s]*(₫|đ|%)?$/.test(txt) && !/^\\d{1,3}$/.test(txt);
          var isIdx = !ctl && /^\\d{1,3}$/.test(txt);
          if (ctl) { ta = getComputedStyle(ctl).textAlign; }
          else if (isNum) {
            ta = 'right';
            for (var rr = 0; rr < body.rows.length; rr++) {
              var cc = body.rows[rr].cells[c];
              if (cc && body.rows[rr].cells.length === ths.length && cc.style.textAlign !== 'right') cc.style.textAlign = 'right';
            }
          } else if (isIdx) { ta = 'center';
          } else if (!cell.querySelector('select') && cell.querySelector('button') && !txt.replace(/\\s/g, '').length) { ta = 'center'; }
          ta = (ta === 'right' || ta === 'end') ? 'right' : (ta === 'center' ? 'center' : 'left');
          if (ths[c].style.textAlign !== ta) ths[c].style.textAlign = ta;
        }
        var dcells = body.querySelectorAll('td');
        for (var dc = 0; dc < dcells.length; dc++) {
          if (/^\\d{4}-\\d{2}-\\d{2}$/.test((dcells[dc].textContent || '').trim()) && dcells[dc].style.whiteSpace !== 'nowrap') dcells[dc].style.whiteSpace = 'nowrap';
        }
      }
    }
    function queueAlignHeaders() {
      if (alignHeadersQueued) return;
      alignHeadersQueued = true;
      setTimeout(alignTableHeaders, 60);
    }
    new MutationObserver(queueAlignHeaders).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('load', queueAlignHeaders);

    function openDocPreviewModal(docType) {
      if (!activeProjectId) return;
      if (docType === 'quote' && !ensureQuoteHasSelectionForSelectedMode()) return;
      activePreviewDocType = docType;
      var modal = document.getElementById('doc-preview-modal');
      if (!modal) return;
      renderActivePreviewSheet();
      modal.style.display = 'flex';
    }

    function closeDocPreviewModal() {
      if (docDraftTimer) { clearTimeout(docDraftTimer); docDraftTimer = null; saveDocDraftNow(); }
      var modal = document.getElementById('doc-preview-modal');
      if (modal) modal.style.display = 'none';
    }
    var savedDocRange = null;
    function saveDocSelectionRange() {
      var sheet = document.getElementById('doc-preview-sheet');
      var sel = window.getSelection && window.getSelection();
      if (!sheet || !sel || sel.rangeCount === 0) return;
      var rng = sel.getRangeAt(0);
      if (sheet.contains(rng.commonAncestorContainer)) {
        savedDocRange = rng.cloneRange();
      }
    }
    function restoreDocSelectionRange() {
      if (!savedDocRange) return;
      var sel = window.getSelection && window.getSelection();
      if (!sel) return;
      sel.removeAllRanges();
      sel.addRange(savedDocRange);
    }
    document.addEventListener('selectionchange', saveDocSelectionRange);
    function docExecCmd(cmd, val) {
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet) return;
      sheet.focus();
      restoreDocSelectionRange();
      try { document.execCommand(cmd, false, val !== undefined ? val : null); } catch (e) {}
      saveDocSelectionRange();
    }
    function docApplyLineHeight(val) {
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet || !val) return;
      sheet.focus();
      restoreDocSelectionRange();
      var sel = window.getSelection && window.getSelection();
      var blocks = [];
      var sel_ok = sel && sel.rangeCount > 0 && sheet.contains(sel.getRangeAt(0).commonAncestorContainer);
      if (sel_ok) {
        var rng = sel.getRangeAt(0);
        var isBlock = function(el) { return /^(P|DIV|TD|TH|LI|H[1-6])$/.test(el.tagName); };
        if (rng.collapsed) {
          var n = rng.startContainer.nodeType === 1 ? rng.startContainer : rng.startContainer.parentElement;
          while (n && n !== sheet && !isBlock(n)) n = n.parentElement;
          if (n && n !== sheet) blocks.push(n);
        } else {
          sheet.querySelectorAll('p,div,td,th,li,h1,h2,h3,h4,h5,h6').forEach(function(el) {
            if (rng.intersectsNode(el) && !el.querySelector('p,div,td,th,li')) blocks.push(el);
          });
        }
      }
      if (!blocks.length) { var root = sheet.firstElementChild; blocks.push(root || sheet); }
      blocks.forEach(function(el) { el.style.lineHeight = val; });
      scheduleDocDraftSave();
    }
    document.addEventListener('keydown', function(ev) {
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet || ev.key !== 'Enter' || ev.shiftKey || !ev.target || !sheet.contains(ev.target)) return;
      ev.preventDefault();
      try { document.execCommand('insertLineBreak'); } catch (e) {}
    });
    function docApplyFontSize(ptVal) {
      if (!ptVal) return;
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet) return;
      sheet.focus();
      restoreDocSelectionRange();
      try {
        document.execCommand('fontSize', false, '7');
        var fonts = sheet.querySelectorAll('font[size="7"]');
        for (var i = 0; i < fonts.length; i++) {
          var f = fonts[i];
          var sp = document.createElement('span');
          sp.style.fontSize = ptVal;
          while (f.firstChild) sp.appendChild(f.firstChild);
          f.parentNode.replaceChild(sp, f);
        }
      } catch (e) {}
      saveDocSelectionRange();
    }
    document.addEventListener('keydown', function(ev) {
      if (ev.key === 'Escape') {
        var dm = document.getElementById('doc-preview-modal');
        if (dm && dm.style.display !== 'none') closeDocPreviewModal();
      }
    });

    function getEditedPreviewDocumentHtml() {
      var sheet = document.getElementById('doc-preview-sheet');
      var content = sheet ? sheet.innerHTML : '';
      var isQuote = activePreviewDocType === 'quote';
      var common = '*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-sizing:border-box;}html,body{margin:0;padding:0;background:#fff;}body{font-family:"Times New Roman",Times,serif;color:#000;}img{max-width:100%;}tr,img{page-break-inside:avoid;break-inside:avoid;}thead{display:table-header-group;}p{orphans:3;widows:3;}';
      var styleCss = isQuote
        ? '@page{size:A4 landscape;margin:8mm;}' + common + 'body{font-size:11pt;line-height:1.4;}'
        : '@page{size:A4 portrait;margin:' + (activePreviewDocType === 'acceptance' ? '15mm 10mm 10mm 20mm' : (activePreviewDocType === 'contract' ? '15mm 15mm 15mm 25mm' : '12.7mm 19mm 25.4mm 31.75mm')) + ';}' + common + 'body{font-size:' + (activePreviewDocType === 'acceptance' ? '13pt' : '12pt') + ';line-height:' + (activePreviewDocType === 'advance_request' || activePreviewDocType === 'payment_request' ? '1.5' : '1.15') + ';}';
      if (isVendorDocType()) styleCss = '@page{size:A4 portrait;margin:15mm 15mm 15mm 20mm;}' + common + 'body{font-size:12pt;line-height:1.3;}';
      // Hợp đồng freelancer theo file Word mẫu: lề 2cm, trái 2,5cm, chữ 11pt
      if (isVendorDocType() && activePreviewDocType === 'vendor_contract' && vendorDoc.vendor.partner_type === 'freelancer') styleCss = '@page{size:A4 portrait;margin:20mm 20mm 20mm 25mm;}' + common + 'body{font-size:11pt;line-height:1.32;}p{margin:0;}';
      return '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Chứng từ Khởi Minh</title><style>' + styleCss + '</style></head><body>' + content + '</body></html>';
    }

    function printPreviewDoc() {
      var html = getEditedPreviewDocumentHtml();
      var old = document.getElementById('doc-print-frame');
      if (old) old.remove();
      var fr = document.createElement('iframe');
      fr.id = 'doc-print-frame';
      fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
      document.body.appendChild(fr);
      var d = fr.contentWindow.document;
      d.open(); d.write(html); d.close();
      var imgs = Array.prototype.slice.call(d.images || []);
      var waits = imgs.map(function(im) { return im.complete ? Promise.resolve() : new Promise(function(r) { im.onload = im.onerror = r; }); });
      Promise.all(waits).then(function() {
        setTimeout(function() {
          try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { showToast('Không mở được hộp thoại in', true); }
        }, 200);
      });
    }

    function loadHtml2PdfLib() {
      return new Promise(function(resolve, reject) {
        if (window.html2pdf) { resolve(window.html2pdf); return; }
        var s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        s.onload = function() { resolve(window.html2pdf); };
        s.onerror = function() { reject(new Error('Không tải được thư viện xuất PDF')); };
        document.head.appendChild(s);
      });
    }

    function downloadPreviewPdf() {
      showToast('Trong hộp thoại in, chọn "Lưu dưới dạng PDF" để có file nét (chữ dạng vector, không vỡ).');
      printPreviewDoc();
    }

    function getPreviewExportPrefix() {
      var prefixMap = {
        quote: 'BaoGia_',
        contract: 'HopDong_',
        advance_request: 'GiayDeNghiTamUng_',
        payment_request: 'GiayDeNghiThanhToan_',
        acceptance: 'BienBanNghiemThu_'
      };
      if (isVendorDocType()) return vendorDocFileName();
      return (prefixMap[activePreviewDocType] || 'ChungTu_') + (activeProjectId || 'du-an');
    }

    function downloadPreviewWord() {
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet) return;
      var isQuote = activePreviewDocType === 'quote';
      var pageCss = isQuote
        ? '@page Section1{size:29.7cm 21.0cm;mso-page-orientation:landscape;margin:1.0cm 1.0cm 1.0cm 1.0cm;}div.Section1{page:Section1;}'
        : '@page Section1{size:21.0cm 29.7cm;mso-page-orientation:portrait;margin:1.8cm 1.6cm 1.8cm 2.2cm;}div.Section1{page:Section1;}';
      var html = String.fromCharCode(0xFEFF) +
        '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
        '<head><meta charset="utf-8"><title>' + getPreviewExportPrefix() + '</title>' +
        '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->' +
        '<style>' + pageCss + 'body{font-family:"Times New Roman",Times,serif;font-size:' + (isQuote ? '11pt' : '13pt') + ';color:#000;}table{border-collapse:collapse;}</style>' +
        '</head><body><div class="Section1">' + sheet.innerHTML + '</div></body></html>';
      var blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = getPreviewExportPrefix() + '.doc';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
      showToast('Đã tải file ' + getPreviewExportPrefix() + '.doc');
    }

    function downloadPreviewExcel() {
      var sheet = document.getElementById('doc-preview-sheet');
      if (!sheet) return;
      var html = String.fromCharCode(0xFEFF) +
        '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">' +
        '<head><meta charset="utf-8"><meta http-equiv="Content-Type" content="text/html; charset=utf-8">' +
        '<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>ChungTu</x:Name><x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->' +
        '<style>body,table,td,th{font-family:"Times New Roman",Times,serif;font-size:11pt;color:#000;}table{border-collapse:collapse;}</style>' +
        '</head><body>' + sheet.innerHTML + '</body></html>';
      var blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = getPreviewExportPrefix() + '.xls';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
      showToast('Đã tải file ' + getPreviewExportPrefix() + '.xls');
    }

    function downloadProjectDoc(docType) {
      if (!activeProjectId) return;
      var q = projectCostsData.quotation || {};
      var costs = projectCostsData.costs || [];
      var ap = pmData.activeProject || {};
      var vatPct = Number(document.getElementById('q-vat-percent').value || q.vat_percent || 8);
      var custName = document.getElementById('q-cust-name').value.trim() || q.customer_name || 'Quý Khách hàng';
      var custTax = document.getElementById('q-cust-tax').value.trim() || q.customer_tax_code || '....................';
      var contactName = document.getElementById('q-contact-name').value.trim() || q.contact_name || '....................';
      var contactPhone = document.getElementById('q-contact-phone').value.trim() || q.contact_phone || '....................';
      var contractCode = document.getElementById('q-contract-code').value.trim() || projectCostsData.contract_code || ap.contract_code || '....../2026/HĐKT';
      var payTerms = document.getElementById('q-payment-terms').value.trim() || q.payment_terms || 'Thanh toán chuyển khoản theo tiến độ thỏa thuận.';
      var bankInfo = document.getElementById('q-bank-info').value.trim() || q.bank_info || '';
      var bankQr = document.getElementById('q-bank-qr-url').value.trim() || q.bank_qr_url || '';
      var selItems = costs.filter(function(c) { return Number(c.show_in_quote !== undefined ? c.show_in_quote : 1) !== 0; });
      var useItems = selItems.length > 0 ? selItems : costs;
      var subTotal = useItems.reduce(function(s, x) { return s + (Number(x.quote_line_total) || 0); }, 0);
      var vatAmt = Math.round(subTotal * vatPct / 100);
      var grandTotal = subTotal + vatAmt;
      var isContract = docType === 'contract';
      var docTitle = isContract ? 'HỢP ĐỒNG CUNG CẤP SẢN PHẨM & DỊCH VỤ' : 'BIÊN BẢN NGHIỆM THU & BÀN GIAO';
      var rowsHtml = useItems.map(function(item, idx) {
        return '<tr><td style="text-align:center;">' + (idx + 1) + '</td><td>' + esc(item.item_name) + '</td><td style="text-align:center;">' + esc(item.unit || 'gói') + '</td><td style="text-align:center;">' + (item.quantity || 1) + '</td><td style="text-align:right;">' + Number(item.quote_unit_price || 0).toLocaleString('vi-VN') + '</td><td style="text-align:right;font-weight:700;">' + Number(item.quote_line_total || 0).toLocaleString('vi-VN') + '</td></tr>';
      }).join('');
      var qrDocHtml = bankQr ? '<div style="margin-top:8px;"><img src="' + esc(bankQr) + '" alt="VietQR" style="width:120px;height:120px;object-fit:contain;border:1px solid #cbd5e1;padding:4px;"></div>' : '';
      var html = String.fromCharCode(0xFEFF) + '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>' + docTitle + '</title>' +
        '<style>body{font-family:"Times New Roman",serif;font-size:13pt;line-height:1.5;color:#111;margin:24px;}h1{text-align:center;font-size:16pt;margin:12px 0;}table{width:100%;border-collapse:collapse;margin:12px 0;}th,td{border:1px solid #333;padding:6px 8px;font-size:11.5pt;}th{background:#f1f5f9;}</style></head><body>' +
        '<div style="text-align:center;font-weight:bold;white-space:nowrap;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập - Tự do - Hạnh phúc<br>-----o0o-----</div>' +
        '<h1>' + docTitle + '</h1>' +
        '<div style="text-align:center;margin-bottom:14px;">Số: <strong>' + esc(contractCode) + '</strong> — Dự án: <strong>' + esc(ap.name || '') + '</strong></div>' +
        '<p><strong>BÊN A (KHÁCH HÀNG): ' + esc(custName) + '</strong><br>Mã số thuế: ' + esc(custTax) + '<br>Người đại diện: ' + esc(contactName) + ' — Điện thoại: ' + esc(contactPhone) + '</p>' +
        '<p><strong>BÊN B (ĐƠN VỊ THỰC HIỆN): CÔNG TY CP TƯ VẤN, DỊCH VỤ VÀ THƯƠNG MẠI KHỞI MINH</strong><br>VPGD: 102/6 Lê Thánh Tông, Hoàn Kiếm, Hà Nội | Điện thoại: 0906.251.666' + (bankInfo ? '<br>Tài khoản: ' + esc(bankInfo) : '') + '</p>' +
        '<p>' + (isContract ? 'Hai bên thống nhất ký kết hợp đồng với danh mục công việc/sản phẩm như sau:' : 'Hai bên tiến hành nghiệm thu và bàn giao các hạng mục sau:') + '</p>' +
        '<table><thead><tr><th>STT</th><th>Hạng mục</th><th>ĐVT</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>' +
        '<p style="text-align:right;"><strong>Giá trị trước VAT:</strong> ' + fmtVnd(subTotal) + '<br><strong>VAT (' + vatPct + '%):</strong> ' + fmtVnd(vatAmt) + '<br><strong>TỔNG CỘNG:</strong> ' + fmtVnd(grandTotal) + '</p>' +
        (isContract ? '<p><strong>Điều khoản thanh toán:</strong> ' + esc(payTerms) + '</p>' : '<p>Bên A xác nhận Bên B đã bàn giao đúng số lượng và chất lượng theo thỏa thuận.</p>') +
        qrDocHtml +
        '<table style="border:none;margin-top:28px;"><tr><td style="border:none;text-align:center;width:50%;"><strong>ĐẠI DIỆN BÊN A</strong><br><em>(Ký, ghi rõ họ tên)</em></td><td style="border:none;text-align:center;width:50%;"><strong>ĐẠI DIỆN BÊN B</strong><br><em>(Ký, ghi rõ họ tên)</em></td></tr></table>' +
        '</body></html>';
      var blob = new Blob([html], { type: 'application/msword;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = (isContract ? 'HopDong_' : 'BienBanNghiemThu_') + activeProjectId + '.doc';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Đã xuất ' + (isContract ? 'Hợp đồng' : 'Biên bản nghiệm thu') + ' tự động điền thông tin khách hàng!');
    }

    function ensureQuoteHasSelectionForSelectedMode() {
      var mode = (document.getElementById('q-display-mode') && document.getElementById('q-display-mode').value) || 'selected';
      if (mode !== 'selected') return true;
      var revenues = projectCostsData.revenues || [];
      if (revenues.length > 0) {
        var selRev = revenues.filter(function(r) { return Number(r.show_in_quote !== undefined ? r.show_in_quote : 1) !== 0; });
        if (selRev.length === 0) {
          showToast('Chưa tick chọn dòng doanh thu nào trong cột Báo giá!', true);
          return false;
        }
        return true;
      }
      var costs = projectCostsData.costs || [];
      var sel = costs.filter(function(c) { return Number(c.show_in_quote !== undefined ? c.show_in_quote : 1) !== 0; });
      if (costs.length > 0 && sel.length === 0) {
        showToast('Chưa tick chọn hạng mục nào trong cột Báo giá!', true);
        return false;
      }
      return true;
    }

    function downloadQuotationDoc() {
      if (!activeProjectId || !ensureQuoteHasSelectionForSelectedMode()) return;
      var mode = document.getElementById('q-display-mode').value || 'selected';
      if (!window.__KM_IS_STATIC) {
        window.location.href = '/portal/api/projects/' + activeProjectId + '/quotation/print?download=doc&mode=' + encodeURIComponent(mode);
        return;
      }
      var docHtml = String.fromCharCode(0xFEFF) + buildQuotationDocumentHtml(true);
      var blob = new Blob([docHtml], { type: 'application/msword;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'BaoGia-DuAn-' + activeProjectId + '.doc';
      document.body.appendChild(a);
      a.click();
      setTimeout(function() { URL.revokeObjectURL(url); a.remove(); }, 1000);
      showToast('Đã lưu file Báo Giá (.doc) về máy!');
    }

    function openPrintableQuotation() {
      if (!activeProjectId || !ensureQuoteHasSelectionForSelectedMode()) return;
      var mode = document.getElementById('q-display-mode').value || 'selected';
      if (!window.__KM_IS_STATIC) {
        window.open('/portal/api/projects/' + activeProjectId + '/quotation/print?mode=' + encodeURIComponent(mode), '_blank');
        return;
      }
      var w = window.open('', '_blank');
      if (!w) { showToast('Trình duyệt đã chặn popup, vui lòng cho phép mở tab mới', true); return; }
      w.document.open();
      w.document.write(buildQuotationDocumentHtml(false));
      w.document.close();
    }

    function updateSliderLabel(el) {
      if (el && el.nextElementSibling) el.nextElementSibling.textContent = el.value + '%';
    }

    function onCardMouseDown(ev, card) {
      var tag = ev.target && ev.target.tagName;
      var inCl = ev.target && ev.target.closest && ev.target.closest('.cl-box');
      if (tag === 'INPUT' || tag === 'BUTTON' || tag === 'SELECT' || tag === 'LABEL' || inCl) {
        card.setAttribute('draggable', 'false');
      } else {
        card.setAttribute('draggable', 'true');
      }
    }

    function onCardMouseUp(card) {
      card.setAttribute('draggable', 'true');
    }

    function onTaskDragStart(ev, taskId) {
      draggedTaskId = taskId;
      if (ev.dataTransfer) {
        ev.dataTransfer.effectAllowed = 'move';
        ev.dataTransfer.setData('text/plain', String(taskId));
      }
      ev.currentTarget.classList.add('dragging');
    }

    function onTaskDragEnd(ev) {
      ev.currentTarget.classList.remove('dragging');
      document.querySelectorAll('.kanban-col').forEach(function(c) { c.classList.remove('drag-over'); });
    }

    function onColDragOver(ev) {
      ev.preventDefault();
      if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'move';
      ev.currentTarget.classList.add('drag-over');
    }

    function onColDragLeave(ev) {
      ev.currentTarget.classList.remove('drag-over');
    }

    function deriveTaskKanbanStatus(t) {
      var cl = Array.isArray(t.checklist) ? t.checklist : [];
      if (cl.length > 0) {
        var clDone = cl.filter(function(i) { return i.done && !i.cancelled; }).length;
        var clCancelled = cl.filter(function(i) { return i.cancelled; }).length;
        var clActive = cl.length - clCancelled;
        if (clDone === 0 && clCancelled === 0) return 'pending';
        if ((clActive > 0 && clDone === clActive) || (clCancelled === cl.length && (t.status === 'completed' || t.status === 'done'))) return 'done';
        return 'in_progress';
      }
      if (t.progress >= 100 || t.status === 'completed' || t.status === 'done') return 'done';
      if (t.status === 'in_progress' || (t.progress || 0) > 0) return 'in_progress';
      return 'pending';
    }

    var pendingTransitionModal = null;

    function openChecklistTransitionModal(taskId, targetStatus) {
      var t = (pmData.tasks || []).find(function(x) { return x.id === taskId; });
      if (!t) return;
      var cl = Array.isArray(t.checklist) ? t.checklist : [];
      pendingTransitionModal = {
        taskId: taskId,
        targetStatus: targetStatus,
        items: cl.map(function(i) {
          return {
            id: String(i.id),
            text: i.text,
            done: Boolean(i.done && !i.cancelled),
            cancelled: Boolean(i.cancelled),
            keepActive: false
          };
        })
      };
      var isDoneTarget = targetStatus === 'completed' || targetStatus === 'done';
      document.getElementById('cl-modal-title').textContent = 'Xác nhận đầu mục: ' + (t.title || 'Công việc');
      var badge = document.getElementById('cl-modal-target-badge');
      badge.className = 'badge ' + (isDoneTarget ? 'done' : '');
      badge.textContent = isDoneTarget ? 'Chuyển → Hoàn thành' : 'Chuyển → Đang thực hiện';
      document.getElementById('cl-modal-subtitle').innerHTML = isDoneTarget
        ? 'Bạn đang chuyển công việc sang <strong>Hoàn thành</strong>. Hãy tick (&#9745;) những việc đã làm — các việc không tick sẽ được đánh dấu là <strong>Bị huỷ</strong>.'
        : 'Bạn đang chuyển công việc sang <strong>Đang thực hiện</strong> nhưng chưa có đầu mục nào phù hợp được tick. Hãy tick (&#9745;) việc đã làm; các việc không tick sẽ mặc định là <strong>Bị huỷ</strong> (hoặc bấm giữ làm tiếp).';
      document.getElementById('cl-modal-keep-btn').style.display = isDoneTarget ? 'none' : 'inline-flex';
      document.getElementById('cl-modal-confirm-btn').textContent = isDoneTarget
        ? 'Xác nhận Hoàn thành (Mục không tick = Bị huỷ)'
        : 'Xác nhận (Mục không tick = Bị huỷ)';
      renderChecklistTransitionModalItems();
      document.getElementById('checklist-transition-modal').style.display = 'flex';
    }

    function renderChecklistTransitionModalItems() {
      var wrap = document.getElementById('cl-modal-items');
      if (!wrap || !pendingTransitionModal) return;
      var isInProg = pendingTransitionModal.targetStatus === 'in_progress';
      wrap.innerHTML = pendingTransitionModal.items.map(function(item, idx) {
        var rightCtrl = '';
        if (item.done) {
          rightCtrl = '<span class="badge done" style="flex-shrink:0;"><svg class="ic"><use href="#ic-check"/></svg> Đã làm</span>';
        } else if (isInProg) {
          rightCtrl = '<button type="button" class="btn btn-sm" style="height:24px; font-size:11px; padding:0 8px; flex-shrink:0;" onclick="event.preventDefault(); event.stopPropagation(); toggleModalItemMode(' + idx + ')">' +
            (item.keepActive ? 'Chờ làm tiếp' : 'Bị huỷ (Không tick)') +
          '</button>';
        } else {
          rightCtrl = '<span class="cl-cancel-badge" style="font-size:11px; padding:2px 8px;"><svg class="ic"><use href="#ic-ban"/></svg> Bị huỷ (Không tick)</span>';
        }
        return '<label style="display:flex; align-items:center; gap:10px; padding:10px 12px; border:1px solid var(--border); border-radius:8px; cursor:pointer; background:' + (item.done ? '#ECFDF5' : (item.keepActive ? '#FFFFFF' : '#FEF2F2')) + ';">' +
          '<input type="checkbox" style="width:17px; height:17px; cursor:pointer; flex-shrink:0;"' + (item.done ? ' checked' : '') + ' onchange="toggleModalChecklistCheck(' + idx + ', this.checked)">' +
          '<span style="flex:1; font-size:13px; color:var(--text-main); ' + (!item.done && !item.keepActive ? 'text-decoration:line-through; color:#77726A;' : 'font-weight:600;') + '">' + esc(item.text) + '</span>' +
          rightCtrl +
        '</label>';
      }).join('');
    }

    function toggleModalChecklistCheck(idx, checked) {
      if (!pendingTransitionModal || !pendingTransitionModal.items[idx]) return;
      var item = pendingTransitionModal.items[idx];
      item.done = Boolean(checked);
      if (item.done) {
        item.cancelled = false;
        item.keepActive = false;
      }
      renderChecklistTransitionModalItems();
    }

    function toggleModalItemMode(idx) {
      if (!pendingTransitionModal || !pendingTransitionModal.items[idx]) return;
      pendingTransitionModal.items[idx].keepActive = !pendingTransitionModal.items[idx].keepActive;
      renderChecklistTransitionModalItems();
    }

    function closeChecklistTransitionModal() {
      pendingTransitionModal = null;
      var el = document.getElementById('checklist-transition-modal');
      if (el) el.style.display = 'none';
    }

    async function confirmChecklistTransition(cancelUnticked) {
      if (!pendingTransitionModal) return;
      var state = pendingTransitionModal;
      var checkedCount = state.items.filter(function(i) { return i.done; }).length;
      if (!cancelUnticked && checkedCount === 0) {
        showToast('Vui lòng tick ít nhất 1 đầu mục đã làm!', true);
        return;
      }
      var payloadItems = state.items.map(function(i) {
        if (i.done) return { id: i.id, text: i.text, done: true, cancelled: false };
        var keep = !cancelUnticked || (state.targetStatus === 'in_progress' && i.keepActive);
        return { id: i.id, text: i.text, done: false, cancelled: !keep };
      });
      await fetch('/portal/api/tasks/' + state.taskId + '/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'bulk_update',
          targetStatus: state.targetStatus,
          items: payloadItems
        })
      });
      closeChecklistTransitionModal();
      showToast('Đã cập nhật trạng thái công việc & đầu mục!');
      await loadProjectsData(activeProjectId);
    }

    async function onColDrop(ev) {
      ev.preventDefault();
      ev.currentTarget.classList.remove('drag-over');
      var targetStatus = ev.currentTarget.getAttribute('data-status');
      var targetStageId = ev.currentTarget.getAttribute('data-stage-id');
      var id = draggedTaskId || Number(ev.dataTransfer && ev.dataTransfer.getData('text/plain'));
      draggedTaskId = null;
      if (!id) return;
      var t = (pmData.tasks || []).find(function(x) { return x.id === id; });
      if (!t) return;

      if (targetStageId) {
        var sid = Number(targetStageId);
        await fetch('/portal/api/tasks/' + id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage_id: sid })
        });
        showToast('Đã chuyển "' + t.title + '" sang giai đoạn mới');
        loadProjectsData(activeProjectId);
        return;
      }

      if (targetStatus) {
        var cl = Array.isArray(t.checklist) ? t.checklist : [];
        if (cl.length > 0) {
          var curStatus = deriveTaskKanbanStatus(t);
          var clDone = cl.filter(function(i) { return i.done && !i.cancelled; }).length;
          var clActive = cl.filter(function(i) { return !i.cancelled; }).length;
          if (targetStatus === 'pending') {
            await fetch('/portal/api/tasks/' + id + '/checklist', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'bulk_update', targetStatus: 'pending' })
            });
            showToast('Đã đưa "' + t.title + '" về Chờ làm (0% — bỏ tick đầu mục)');
            loadProjectsData(activeProjectId);
            return;
          }
          if (targetStatus === 'in_progress') {
            if (clDone === 0 || (curStatus === 'done' && clActive > 0 && clDone === clActive)) {
              openChecklistTransitionModal(t.id, 'in_progress');
              return;
            }
          }
          if (targetStatus === 'done') {
            if (clDone < clActive || (curStatus !== 'done' && clDone === 0)) {
              openChecklistTransitionModal(t.id, 'completed');
              return;
            }
          }
        }
        var nextPct = targetStatus === 'done' ? 100 : (targetStatus === 'pending' ? 0 : (t.progress > 0 && t.progress < 100 ? t.progress : 50));
        await fetch('/portal/api/tasks/' + id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: targetStatus, progress: nextPct })
        });
        showToast('Đã chuyển "' + t.title + '" (' + nextPct + '%)');
        loadProjectsData(activeProjectId);
      }
    }

    async function loadProjectsData(projectId) {
      try {
        var qs = projectId ? '?projectId=' + projectId : '';
        var res = await fetch('/portal/api/data' + qs);
        var data = await res.json();
        pmData = data;
        activeProjectId = (data.activeProject && data.activeProject.id) || 1;
        renderProjectsTab();
        var custPanel = document.getElementById('panel-customers');
        if (custPanel && custPanel.classList.contains('active')) renderCustomersTab();
      } catch (e) {}
    }

    function fmtShortDate(iso) {
      if (!iso) return '--/--';
      var parts = String(iso).slice(0, 10).split('-');
      if (parts.length !== 3) return iso;
      return parts[2] + '/' + parts[1];
    }

    function toggleKmGiftCreator() {
      var box = document.getElementById('km-gift-creator');
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
    }

    async function createKmGiftProject() {
      var name = document.getElementById('new-km-name').value.trim();
      var businessUnit = document.getElementById('new-km-bu').value;
      var customerSel = document.getElementById('new-km-customer');
      var customerId = customerSel && customerSel.value ? Number(customerSel.value) : null;
      if (!name) {
        showToast('Vui lòng nhập tên dự án', true);
        return;
      }
      var res = await fetch('/portal/api/projects/km-gift-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, businessUnit: businessUnit, customerId: customerId })
      });
      var data = await res.json();
      if (data.ok) {
        document.getElementById('new-km-name').value = '';
        document.getElementById('km-gift-creator').style.display = 'none';
        activeBu = businessUnit;
        showToast('Đã tạo dự án — mời chọn sản phẩm để tính SLA!');
        openProjectDetail(data.id);
      } else {
        showToast(data.error || 'Lỗi tạo dự án', true);
      }
    }

    async function autoDistributeSlaDays() {
      var totalInp = document.getElementById('sla-total-days');
      var totalDays = Math.max(1, Math.round(Number(totalInp ? totalInp.value : 0) || 0));
      if (!totalDays) {
        showToast('Vui lòng nhập Tổng số ngày dự kiến (VD: 30)', true);
        return;
      }
      var inputs = document.querySelectorAll('.sla-days-input');
      if (!inputs || inputs.length === 0) {
        showToast('Hãy thêm ít nhất 1 giai đoạn trước khi chia ngày SLA', true);
        return;
      }
      var n = inputs.length;
      var base = Math.floor(totalDays / n);
      var rem = totalDays % n;
      inputs.forEach(function(inp, idx) {
        inp.value = String(base + (idx < rem ? 1 : 0));
      });
      await recalculateProjectSla();
      showToast('Đã tự chia ' + totalDays + ' ngày cho ' + n + ' giai đoạn (bạn có thể chỉnh từng bước)');
    }

    var activeProjectProductId = null;
    var activeCatalogProductId = null;
    var catalogInspectorFlow = 'customised';
    var catalogInspectorStartDate = new Date().toISOString().slice(0, 10);

    function addDaysIsoClient(isoDate, days) {
      var parts = String(isoDate || '').split('-').map(Number);
      if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return isoDate || '';
      var dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
      dt.setUTCDate(dt.getUTCDate() + (Number(days) || 0));
      return dt.toISOString().slice(0, 10);
    }

    function simulateProductScheduleClient(prod, flowType, startDate, opts) {
      var raw = flowType === 'ready_stock'
        ? ((prod && prod.ready_stages && prod.ready_stages.length) ? prod.ready_stages : [])
        : ((prod && prod.custom_stages && prod.custom_stages.length) ? prod.custom_stages : []);
      var o = opts || {};
      var cursor = startDate || new Date().toISOString().slice(0, 10);
      var totalDays = 0;
      var out = [];
      var order = 1;
      for (var i = 0; i < raw.length; i++) {
        var st = raw[i];
        var title = st.title || '';
        var days = Math.max(0, Number(st.slaDays) || 0);
        if (st.kind === 'gold_plating') {
          if (!o.goldPlating) continue;
          days = Math.max(1, Number(o.goldPlatingDays !== undefined ? o.goldPlatingDays : days) || 5);
        } else if (st.kind === 'shipping') {
          if (o.includeShipping === false) continue;
          var method = o.shippingMethod === 'unofficial' ? 'unofficial' : 'official';
          days = Number(o.shippingDays) > 0 ? Number(o.shippingDays) : (method === 'unofficial' ? 3 : 18);
          title = title + ' (' + (method === 'unofficial' ? 'Tiểu ngạch' : 'Chính ngạch') + ')';
        } else if (st.kind === 'wood_engraving') {
          if (!o.woodEngraving) continue;
          days = Math.max(0, Number(o.woodEngravingDays !== undefined ? o.woodEngravingDays : days) || 0);
        }
        var sd = cursor;
        var ed = addDaysIsoClient(sd, days);
        out.push({ stepOrder: order++, title: title, slaDays: days, startDate: sd, endDate: ed, kind: st.kind || 'normal' });
        cursor = ed;
        totalDays += days;
      }
      return { stages: out, totalDays: totalDays, estimatedFinishDate: cursor };
    }

    async function loadProductsTab() {
      var res = await fetch('/portal/api/products');
      var data = await res.json();
      if (data.ok) {
        pmData.products = data.products || [];
        renderProductsCatalog();
      }
    }

    var modalProdImageData = '';

    function openProductCreatorModal() {
      var m = document.getElementById('product-creator-modal');
      if (!m) return;
      modalProdImageData = '';
      document.getElementById('modal-prod-name').value = '';
      document.getElementById('modal-prod-code').value = '';
      document.getElementById('modal-prod-flow').value = 'customised';
      document.getElementById('modal-prod-desc').value = '';
      document.getElementById('modal-prod-image-url').value = '';
      var fInp = document.getElementById('modal-prod-image-file');
      if (fInp) fInp.value = '';
      renderModalProductImagePreview();
      m.style.display = 'flex';
      setTimeout(function() {
        var nameInp = document.getElementById('modal-prod-name');
        if (nameInp) nameInp.focus();
      }, 60);
    }

    function closeProductCreatorModal() {
      var m = document.getElementById('product-creator-modal');
      if (m) m.style.display = 'none';
    }

    function renderModalProductImagePreview() {
      var box = document.getElementById('modal-prod-image-preview');
      if (!box) return;
      var url = modalProdImageData || (document.getElementById('modal-prod-image-url').value || '').trim();
      if (url) {
        box.innerHTML = '<div style="display:flex; align-items:center; gap:10px;">' +
          '<img src="' + esc(url) + '" alt="Ảnh sản phẩm" style="width:72px; height:72px; object-fit:cover; border-radius:8px; border:1px solid var(--border); background:#fff;">' +
          '<button type="button" class="btn btn-sm" style="color:#dc2626;" onclick="clearModalProductImage()">Xoá ảnh</button>' +
        '</div>';
      } else {
        box.innerHTML = '<div style="font-size:12px; color:var(--text-muted);">Chưa có ảnh — tải ảnh từ máy hoặc dán link ảnh bên trên.</div>';
      }
    }

    async function onModalProductImageFileChange(inp) {
      var file = inp && inp.files && inp.files[0];
      if (!file) return;
      if (file.size > 6 * 1024 * 1024) {
        showToast('Ảnh sản phẩm tối đa 6MB', true);
        inp.value = '';
        return;
      }
      modalProdImageData = await readProductImageAsDataUrl(file, 640);
      document.getElementById('modal-prod-image-url').value = '';
      renderModalProductImagePreview();
    }

    function clearModalProductImage() {
      modalProdImageData = '';
      document.getElementById('modal-prod-image-url').value = '';
      var fInp = document.getElementById('modal-prod-image-file');
      if (fInp) fInp.value = '';
      renderModalProductImagePreview();
    }

    async function submitProductCreatorModal() {
      var name = (document.getElementById('modal-prod-name').value || '').trim();
      if (!name) {
        showToast('Vui lòng nhập tên sản phẩm', true);
        var nameInp = document.getElementById('modal-prod-name');
        if (nameInp) nameInp.focus();
        return;
      }
      var code = (document.getElementById('modal-prod-code').value || '').trim();
      var flow = document.getElementById('modal-prod-flow').value || 'customised';
      var desc = (document.getElementById('modal-prod-desc').value || '').trim();
      var imageUrl = modalProdImageData || (document.getElementById('modal-prod-image-url').value || '').trim();
      try {
        var res = await fetch('/portal/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            code: code,
            default_flow_type: flow,
            description: desc,
            image_url: imageUrl
          })
        });
        var data = await res.json();
        if (res.ok && data.ok) {
          closeProductCreatorModal();
          showToast('Đã tạo sản phẩm "' + name + '"!');
          activeCatalogProductId = data.id;
          await loadProductsTab();
          // Đồng bộ ngay dropdown sản phẩm trong Popup Chi phí nếu đang mở (KM-02)
          var costProdSel = document.getElementById('new-cost-product');
          if (costProdSel) {
            var prodsList = pmData.products || [];
            costProdSel.innerHTML = '<option value="">-- Chọn sản phẩm (tự điền tên & ảnh) --</option>' + prodsList.map(function(p) {
              return '<option value="' + p.id + '">' + esc(p.name) + (p.code ? ' (' + esc(p.code) + ')' : '') + '</option>';
            }).join('');
            costProdSel.value = String(data.id);
            onNewCostProductSelect();
          }
          if (activeProjectId) {
            await loadProjectsData(activeProjectId);
            if (projectViewMode === 'costs') await loadProjectCosts();
            var pickerBox = document.getElementById('project-product-picker');
            if (pickerBox && pickerBox.style.display !== 'none') {
              toggleProjectProductPicker(true);
              var sel = document.getElementById('pick-prod-id');
              if (sel) { sel.value = String(data.id); updateProjectProductPickerPreview(); }
            }
          }
        } else {
          showToast((data && data.error) || ('Lỗi tạo sản phẩm (HTTP ' + res.status + ')'), true);
        }
      } catch (err) {
        showToast('Không thể kết nối máy chủ khi tạo sản phẩm', true);
      }
    }

    async function uploadInspectorProductImage(inp) {
      var prod = getActiveCatalogProductObj();
      var file = inp && inp.files && inp.files[0];
      if (!prod || !file) return;
      if (file.size > 6 * 1024 * 1024) {
        showToast('Ảnh sản phẩm tối đa 6MB', true);
        inp.value = '';
        return;
      }
      prod.image_url = await readProductImageAsDataUrl(file, 640);
      renderProductsCatalog();
      await saveActiveCatalogProduct();
    }

    async function clearInspectorProductImage() {
      var prod = getActiveCatalogProductObj();
      if (!prod) return;
      prod.image_url = '';
      renderProductsCatalog();
      await saveActiveCatalogProduct();
    }

    async function deleteCatalogProduct(prodId) {
      if (!confirm('Xoá sản phẩm này khỏi danh mục?')) return;
      await fetch('/portal/api/products/' + prodId, { method: 'DELETE' });
      if (Number(activeCatalogProductId) === Number(prodId)) activeCatalogProductId = null;
      showToast('Đã xoá sản phẩm');
      await loadProductsTab();
    }

    function selectCatalogProduct(prodId) {
      activeCatalogProductId = Number(prodId);
      var prod = (pmData.products || []).find(function(p) { return Number(p.id) === Number(prodId); });
      if (prod) catalogInspectorFlow = prod.default_flow_type === 'ready_stock' ? 'ready_stock' : 'customised';
      renderProductsCatalog();
    }

    function renderProductsCatalog() {
      var listEl = document.getElementById('products-catalog-list');
      var inspEl = document.getElementById('product-sla-inspector');
      if (!listEl || !inspEl) return;
      var prods = pmData.products || [];
      if (prods.length === 0) {
        listEl.innerHTML = '<div style="font-size:12.5px; color:var(--text-muted); padding:12px;">Chưa có sản phẩm nào.</div>';
        inspEl.innerHTML = '<div style="color:var(--text-muted); font-size:13px;">Bấm "+ Tạo sản phẩm mới" để bắt đầu.</div>';
        return;
      }
      if (!activeCatalogProductId || !prods.some(function(p) { return Number(p.id) === Number(activeCatalogProductId); })) {
        activeCatalogProductId = prods[0].id;
        catalogInspectorFlow = prods[0].default_flow_type === 'ready_stock' ? 'ready_stock' : 'customised';
      }
      listEl.innerHTML = prods.map(function(p) {
        var isAct = Number(p.id) === Number(activeCatalogProductId);
        var thumb = p.image_url
          ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" style="width:42px; height:42px; object-fit:cover; border-radius:8px; border:1px solid var(--border); flex-shrink:0; background:#fff;">'
          : '<div style="width:42px; height:42px; border-radius:8px; border:1px dashed var(--border); background:#FAF9F6; display:flex; align-items:center; justify-content:center; font-size:11px; color:var(--text-muted); flex-shrink:0;">Ảnh</div>';
        return '<div onclick="selectCatalogProduct(' + p.id + ')" style="cursor:pointer; padding:12px 16px; border-bottom:1px solid var(--border); box-shadow:' + (isAct ? 'inset 3px 0 0 var(--accent)' : 'none') + '; background:' + (isAct ? '#F2F0EB' : '#fff') + '; display:flex; gap:10px; align-items:flex-start;">' +
          thumb +
          '<div style="min-width:0; flex:1;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">' +
              '<strong style="font-size:13.5px; color:var(--text-main);">' + esc(p.name) + '</strong>' +
              (p.code ? '<span class="badge muted" style="font-size:10.5px;">' + esc(p.code) + '</span>' : '') +
            '</div>' +
            (p.description ? '<div title="' + esc(p.description) + '" style="font-size:11.5px; color:var(--text-muted); margin-top:3px; line-height:1.35; display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2; overflow:hidden;">' + esc(p.description) + '</div>' : '') +
          '</div>' +
        '</div>';
      }).join('');

      var activeProd = prods.find(function(p) { return Number(p.id) === Number(activeCatalogProductId); });
      if (!activeProd) return;
      renderProductSlaInspector(activeProd);
    }

    function renderProductSlaInspector(prod) {
      var inspEl = document.getElementById('product-sla-inspector');
      if (!inspEl) return;
      var opts = Object.assign({ goldPlating: false, goldPlatingDays: 5, includeShipping: true, shippingMethod: 'official', shippingDays: 18, woodEngraving: false, woodEngravingDays: 2 }, prod.options || {});
      var sim = simulateProductScheduleClient(prod, catalogInspectorFlow, catalogInspectorStartDate, opts);
      var rawStages = catalogInspectorFlow === 'ready_stock' ? (prod.ready_stages || []) : (prod.custom_stages || []);
      var hasShipOpt = opts.includeShipping !== false;

      var optControls = catalogInspectorFlow === 'customised'
        ? '<label style="display:inline-flex; align-items:center; gap:5px; font-size:12.5px; cursor:pointer; background:#fff; padding:5px 10px; border:1px solid var(--border); border-radius:8px;">' +
            '<input type="checkbox" ' + (opts.goldPlating ? 'checked' : '') + ' onchange="updateCatalogInspectorOpt(\\'goldPlating\\', this.checked)"> Mạ vàng (đồng/vàng)' +
            '<input type="number" min="1" max="30" style="width:48px; height:24px; text-align:center; border:1px solid var(--border); border-radius:6px; margin-left:4px;" value="' + (opts.goldPlatingDays || 5) + '" onchange="updateCatalogInspectorOpt(\\'goldPlatingDays\\', Number(this.value) || 5)"> ngày' +
          '</label>' +
          '<label style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; background:#fff; padding:5px 10px; border:1px solid var(--border); border-radius:8px;">' +
            '<input type="checkbox" ' + (hasShipOpt ? 'checked' : '') + ' onchange="updateCatalogInspectorOpt(\\'includeShipping\\', this.checked)"> Ship TQ' +
            (hasShipOpt
              ? '<select style="border:none; background:transparent; font-weight:600; color:var(--primary);" onchange="updateCatalogInspectorShip(this.value)">' +
                  '<option value="official"' + (opts.shippingMethod !== 'unofficial' ? ' selected' : '') + '>Chính ngạch (14-20 ngày)</option>' +
                  '<option value="unofficial"' + (opts.shippingMethod === 'unofficial' ? ' selected' : '') + '>Tiểu ngạch (3 ngày)</option>' +
                '</select>' +
                '<input type="number" min="1" max="60" style="width:50px; height:24px; text-align:center; border:1px solid var(--border); border-radius:6px;" value="' + (opts.shippingDays || (opts.shippingMethod === 'unofficial' ? 3 : 18)) + '" onchange="updateCatalogInspectorOpt(\\'shippingDays\\', Number(this.value) || 18)"> ngày'
              : '<span style="color:var(--text-muted); font-size:11.5px;">(Hàng nội địa / bỏ qua bước ship TQ)</span>') +
          '</label>'
        : '<label style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; cursor:pointer; background:#fff; padding:5px 10px; border:1px solid var(--border); border-radius:8px;">' +
            '<input type="checkbox" ' + (opts.woodEngraving ? 'checked' : '') + ' onchange="updateCatalogInspectorOpt(\\'woodEngraving\\', this.checked)"> Khắc tên đế gỗ' +
            '<input type="number" min="0" max="60" style="width:50px; height:24px; text-align:center; border:1px solid var(--border); border-radius:6px; margin-left:4px;" value="' + (opts.woodEngravingDays !== undefined ? opts.woodEngravingDays : 2) + '" onchange="updateCatalogInspectorOpt(\\'woodEngravingDays\\', Math.max(0, Number(this.value) || 0))"> ngày' +
          '</label>';

      var simHtml = sim.stages.map(function(s) {
        return '<div class="sla-node' + (s.stepOrder === 1 ? ' anchor' : '') + '">' +
          '<div class="sla-node-title" title="' + esc(s.title) + '">' + esc(s.stepOrder + '. ' + s.title) + '</div>' +
          '<div class="sla-node-dates">' + fmtShortDate(s.startDate) + ' → ' + fmtShortDate(s.endDate) + '</div>' +
          '<div class="sla-days-row"><strong>' + s.slaDays + ' ngày</strong></div>' +
        '</div>';
      }).join('');

      var editorRows = rawStages.map(function(st, idx) {
        return '<tr>' +
          '<td style="text-align:center; width:36px;">' + (idx + 1) + '</td>' +
          '<td><input class="wt-cell-input" value="' + esc(st.title || '') + '" onchange="updateCatalogStageField(' + idx + ', \\'title\\', this.value)"></td>' +
          '<td style="width:90px;"><input type="number" min="0" max="180" class="wt-cell-input" style="width:72px; text-align:center; font-variant-numeric:tabular-nums;" value="' + (Number(st.slaDays) || 0) + '" onchange="updateCatalogStageField(' + idx + ', \\'slaDays\\', Math.max(0, Number(this.value) || 0))"></td>' +
          '<td><input class="wt-cell-input" list="vendor-datalist" placeholder="Chọn NCC / Freelancer..." value="' + esc(st.vendorName || '') + '" onchange="updateCatalogStageField(' + idx + ', \\'vendorName\\', this.value.trim())"></td>' +
          '<td style="width:44px; text-align:center;"><button type="button" class="btn btn-sm" style="color:#dc2626; height:26px;" onclick="removeCatalogStageRow(' + idx + ')">✕</button></td>' +
        '</tr>';
      }).join('');

      var inspImgHtml = prod.image_url
        ? '<div style="position:relative; width:68px; height:68px; flex-shrink:0;">' +
            '<img src="' + esc(prod.image_url) + '" alt="' + esc(prod.name) + '" style="width:68px; height:68px; object-fit:cover; border-radius:10px; border:1px solid var(--border); background:#fff;">' +
            '<button type="button" onclick="clearInspectorProductImage()" title="Xoá ảnh" style="position:absolute; top:-6px; right:-6px; width:20px; height:20px; border-radius:999px; border:1px solid #fecaca; background:#fef2f2; color:#dc2626; font-size:11px; cursor:pointer; display:flex; align-items:center; justify-content:center;">✕</button>' +
          '</div>'
        : '<div style="width:68px; height:68px; border-radius:10px; border:1px dashed var(--border); background:#fff; display:flex; align-items:center; justify-content:center; font-size:11px; color:var(--text-muted); flex-shrink:0;">Chưa ảnh</div>';

      inspEl.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:12px; margin-bottom:12px;">' +
          '<div style="display:flex; gap:12px; align-items:flex-start; flex:1; min-width:min(420px, 100%);">' +
            inspImgHtml +
            '<div style="flex:1; min-width:0;">' +
              '<div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:6px;">' +
                '<input class="input" style="height:32px; font-weight:700; font-size:14px; flex:1 1 260px; width:auto; min-width:0;" value="' + esc(prod.name || '') + '" title="' + esc(prod.name || '') + '" placeholder="Tên sản phẩm..." onchange="var p=getActiveCatalogProductObj(); if(p){p.name=this.value.trim()||p.name;}">' +
                '<input class="input" style="height:32px; font-size:12px; width:120px; flex:none;" value="' + esc(prod.code || '') + '" placeholder="Mã SP..." onchange="var p=getActiveCatalogProductObj(); if(p){p.code=this.value.trim();}">' +
                '<label class="btn btn-soft btn-sm" title="Tải ảnh sản phẩm" aria-label="Tải ảnh sản phẩm" style="height:32px; width:32px; padding:0; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;"><svg class="ic"><use href="#ic-camera"/></svg><input type="file" accept="image/*" style="display:none;" onchange="uploadInspectorProductImage(this)"></label>' +
              '</div>' +
              '<input class="input" style="height:30px; font-size:12px; width:100%;" value="' + esc(prod.description || '') + '" title="' + esc(prod.description || '') + '" placeholder="Mô tả sản phẩm..." onchange="var p=getActiveCatalogProductObj(); if(p){p.description=this.value.trim();}">' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
            '<button type="button" class="btn btn-primary btn-sm" onclick="saveActiveCatalogProduct()">Lưu cấu hình SP</button>' +
            '<button type="button" class="btn btn-sm" style="color:#dc2626;" onclick="deleteCatalogProduct(' + prod.id + ')">Xoá SP</button>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">' +
          '<div class="segmented-tabs">' +
            '<button type="button" class="btn btn-sm ' + (catalogInspectorFlow === 'customised' ? 'btn-primary' : '') + '" onclick="catalogInspectorFlow=\\'customised\\'; renderProductsCatalog();">Thiết kế riêng</button>' +
            '<button type="button" class="btn btn-sm ' + (catalogInspectorFlow === 'ready_stock' ? 'btn-primary' : '') + '" onclick="catalogInspectorFlow=\\'ready_stock\\'; renderProductsCatalog();">Có sẵn</button>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
            '<span style="font-size:12px; color:var(--text-muted);">Ngày bắt đầu thử:</span>' +
            '<input type="date" class="input" style="height:30px; width:140px;" value="' + esc(catalogInspectorStartDate) + '" onchange="catalogInspectorStartDate=this.value; renderProductsCatalog();">' +
            '<span class="badge done" style="font-size:12px;">Dự tính: ' + sim.totalDays + ' ngày • Giao dự kiến: ' + fmtShortDate(sim.estimatedFinishDate) + '</span>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">' + optControls + '</div>' +
        '<div class="sla-strip" style="margin-bottom:14px;">' + simHtml + '</div>' +

        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">' +
          '<div style="font-size:12.5px; font-weight:700;">Chỉnh sửa các bước SLA chuẩn (' + (catalogInspectorFlow === 'ready_stock' ? 'Có sẵn' : 'Thiết kế riêng') + ')</div>' +
          '<button type="button" class="btn btn-soft btn-sm" onclick="addCatalogStageRow()">+ Thêm bước</button>' +
        '</div>' +
        '<div class="table-scroll" style="background:#fff; border:1px solid var(--border); border-radius:8px;">' +
          '<table><thead><tr><th>#</th><th>Tên giai đoạn</th><th>Số ngày</th><th>NCC / Freelancer</th><th></th></tr></thead><tbody>' + editorRows + '</tbody></table>' +
        '</div>';
    }

    function getActiveCatalogProductObj() {
      return (pmData.products || []).find(function(p) { return Number(p.id) === Number(activeCatalogProductId); });
    }

    function updateCatalogInspectorOpt(key, val) {
      var prod = getActiveCatalogProductObj();
      if (!prod) return;
      prod.options = prod.options || {};
      prod.options[key] = val;
      renderProductSlaInspector(prod);
    }

    function updateCatalogInspectorShip(method) {
      var prod = getActiveCatalogProductObj();
      if (!prod) return;
      prod.options = prod.options || {};
      prod.options.shippingMethod = method;
      prod.options.shippingDays = method === 'unofficial' ? 3 : 18;
      renderProductSlaInspector(prod);
    }

    function updateCatalogStageField(idx, field, val) {
      var prod = getActiveCatalogProductObj();
      if (!prod) return;
      var arr = catalogInspectorFlow === 'ready_stock' ? prod.ready_stages : prod.custom_stages;
      if (arr && arr[idx]) {
        arr[idx][field] = val;
        renderProductSlaInspector(prod);
      }
    }

    function addCatalogStageRow() {
      var prod = getActiveCatalogProductObj();
      if (!prod) return;
      var arr = catalogInspectorFlow === 'ready_stock' ? (prod.ready_stages = prod.ready_stages || []) : (prod.custom_stages = prod.custom_stages || []);
      arr.push({ title: 'Bước mới', slaDays: 2, phase: 'post_deposit', kind: 'normal' });
      renderProductSlaInspector(prod);
    }

    function removeCatalogStageRow(idx) {
      var prod = getActiveCatalogProductObj();
      if (!prod) return;
      var arr = catalogInspectorFlow === 'ready_stock' ? prod.ready_stages : prod.custom_stages;
      if (arr) {
        arr.splice(idx, 1);
        renderProductSlaInspector(prod);
      }
    }

    async function saveActiveCatalogProduct() {
      var prod = getActiveCatalogProductObj();
      if (!prod) return;
      var res = await fetch('/portal/api/products/' + prod.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: prod.name,
          code: prod.code,
          description: prod.description,
          image_url: prod.image_url || '',
          default_flow_type: prod.default_flow_type,
          custom_stages: prod.custom_stages,
          ready_stages: prod.ready_stages,
          options: prod.options
        })
      });
      var data = await res.json();
      if (data.ok) showToast('Đã lưu cấu hình sản phẩm ' + prod.name);
      else showToast(data.error || 'Lỗi lưu sản phẩm', true);
    }

    function toggleProjectProductPicker(forceState) {
      var box = document.getElementById('project-product-picker');
      if (!box) return;
      var show = typeof forceState === 'boolean' ? forceState : box.style.display === 'none';
      box.style.display = show ? 'block' : 'none';
      if (show) {
        var sel = document.getElementById('pick-prod-id');
        var prods = pmData.products || [];
        sel.innerHTML = prods.map(function(p) {
          return '<option value="' + p.id + '">' + esc(p.name) + (p.code ? ' (' + esc(p.code) + ')' : '') + '</option>';
        }).join('');
        var ap = pmData.activeProject;
        document.getElementById('pick-prod-start').value = (ap && ap.deposit_date) || new Date().toISOString().slice(0, 10);
        updateProjectProductPickerPreview();
      }
    }

    function onPickShipMethodChange() {
      var m = document.getElementById('pick-opt-ship').value;
      document.getElementById('pick-opt-ship-days').value = m === 'unofficial' ? '3' : '18';
      updateProjectProductPickerPreview();
    }

    function updateProjectProductPickerPreview() {
      var flow = document.getElementById('pick-prod-flow').value;
      var isCustom = flow !== 'ready_stock';
      var includeShipEl = document.getElementById('pick-opt-include-ship');
      var includeShip = !includeShipEl || includeShipEl.checked;
      document.getElementById('pick-opt-gold-wrap').style.display = isCustom ? 'block' : 'none';
      document.getElementById('pick-opt-ship-wrap').style.display = isCustom ? 'block' : 'none';
      document.getElementById('pick-opt-ship').style.display = (isCustom && includeShip) ? 'block' : 'none';
      document.getElementById('pick-opt-ship-days-wrap').style.display = (isCustom && includeShip) ? 'block' : 'none';
      document.getElementById('pick-opt-engrave-wrap').style.display = isCustom ? 'none' : 'block';

      var pid = Number(document.getElementById('pick-prod-id').value);
      var prod = (pmData.products || []).find(function(p) { return Number(p.id) === pid; }) || (pmData.products || [])[0];
      var start = document.getElementById('pick-prod-start').value || new Date().toISOString().slice(0, 10);
      var opts = {
        goldPlating: document.getElementById('pick-opt-gold').checked,
        goldPlatingDays: Number(document.getElementById('pick-opt-gold-days').value) || 5,
        includeShipping: includeShip,
        shippingMethod: document.getElementById('pick-opt-ship').value,
        shippingDays: Number(document.getElementById('pick-opt-ship-days').value) || 18,
        woodEngraving: document.getElementById('pick-opt-engrave').checked,
        woodEngravingDays: Math.max(0, Number(document.getElementById('pick-opt-engrave-days').value) || 0)
      };
      var sim = simulateProductScheduleClient(prod, flow, start, opts);
      var estEl = document.getElementById('pick-prod-estimate');
      if (estEl) {
        estEl.textContent = 'Dự tính: ' + sim.stages.length + ' giai đoạn • Tổng ' + sim.totalDays + ' ngày • Dự kiến giao: ' + fmtShortDate(sim.estimatedFinishDate);
      }
    }

    async function addProductToActiveProject() {
      if (!activeProjectId) return;
      var prodId = Number(document.getElementById('pick-prod-id').value) || null;
      var flowType = document.getElementById('pick-prod-flow').value;
      var startDate = document.getElementById('pick-prod-start').value || new Date().toISOString().slice(0, 10);
      var includeShipEl = document.getElementById('pick-opt-include-ship');
      var options = {
        goldPlating: document.getElementById('pick-opt-gold').checked,
        goldPlatingDays: Number(document.getElementById('pick-opt-gold-days').value) || 5,
        includeShipping: !includeShipEl || includeShipEl.checked,
        shippingMethod: document.getElementById('pick-opt-ship').value,
        shippingDays: Number(document.getElementById('pick-opt-ship-days').value) || 18,
        woodEngraving: document.getElementById('pick-opt-engrave').checked,
        woodEngravingDays: Math.max(0, Number(document.getElementById('pick-opt-engrave-days').value) || 0)
      };
      var res = await fetch('/portal/api/projects/' + activeProjectId + '/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: prodId, flowType: flowType, startDate: startDate, options: options })
      });
      var data = await res.json();
      if (data.ok) {
        activeProjectProductId = data.id;
        toggleProjectProductPicker(false);
        showToast('Đã thêm sản phẩm & tự tính ' + data.totalDays + ' ngày SLA (Dự kiến giao ' + fmtShortDate(data.estimatedFinishDate) + ')');
        await loadProjectsData(activeProjectId);
      } else {
        showToast(data.error || 'Lỗi thêm sản phẩm vào dự án', true);
      }
    }

    function selectProjectProduct(ppId) {
      activeProjectProductId = Number(ppId);
      renderProjectsTab();
    }

    async function updateActiveProjectProductOptions(patchOpts, rebuild) {
      if (!activeProjectId || !activeProjectProductId) return;
      var pp = (pmData.projectProducts || []).find(function(x) { return Number(x.id) === Number(activeProjectProductId); });
      if (!pp) return;
      var nextOpts = Object.assign({}, pp.options || {}, patchOpts || {});
      var res = await fetch('/portal/api/projects/' + activeProjectId + '/products/' + activeProjectProductId + '/recalculate-sla', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startDate: document.getElementById('sla-deposit-date').value || pp.start_date,
          flowType: pp.flow_type,
          options: nextOpts,
          rebuildStages: Boolean(rebuild)
        })
      });
      var data = await res.json();
      if (data.ok) {
        showToast('Đã tính lại SLA: Tổng ' + data.totalDays + ' ngày (Dự kiến giao ' + fmtShortDate(data.estimatedFinishDate) + ')');
        await loadProjectsData(activeProjectId);
      } else {
        showToast(data.error || 'Lỗi cập nhật SLA sản phẩm', true);
      }
    }

    async function deleteProjectProduct(ppId) {
      if (!activeProjectId) return;
      if (!confirm('Xoá sản phẩm này cùng toàn bộ giai đoạn SLA của nó khỏi dự án?')) return;
      await fetch('/portal/api/projects/' + activeProjectId + '/products/' + ppId, { method: 'DELETE' });
      if (Number(activeProjectProductId) === Number(ppId)) activeProjectProductId = null;
      showToast('Đã xoá sản phẩm khỏi dự án');
      await loadProjectsData(activeProjectId);
    }

    async function deleteStageById(stageId) {
      if (!confirm('Xoá giai đoạn này?')) return;
      await fetch('/portal/api/stages/' + stageId, { method: 'DELETE' });
      showToast('Đã xoá giai đoạn');
      await loadProjectsData(activeProjectId);
    }

    async function recalculateProjectSla() {
      if (!activeProjectId) return;
      var depositDate = document.getElementById('sla-deposit-date').value;
      var inputs = document.querySelectorAll('.sla-days-input');
      var vendorMap = {};
      document.querySelectorAll('.sla-vendor-input').forEach(function(vinp) {
        var vsid = Number(vinp.getAttribute('data-stage-id'));
        if (vsid) vendorMap[vsid] = String(vinp.value || '').trim();
      });
      var stageSlaUpdates = [];
      inputs.forEach(function(inp) {
        var sid = Number(inp.getAttribute('data-stage-id'));
        if (sid) {
          stageSlaUpdates.push({
            id: sid,
            slaDays: Math.max(0, Number(inp.value) || 0),
            vendorName: vendorMap[sid] !== undefined ? vendorMap[sid] : undefined
          });
        }
      });
      var url = activeProjectProductId
        ? ('/portal/api/projects/' + activeProjectId + '/products/' + activeProjectProductId + '/recalculate-sla')
        : ('/portal/api/projects/' + activeProjectId + '/recalculate-sla');
      var payload = activeProjectProductId
        ? { startDate: depositDate, stageSlaUpdates: stageSlaUpdates }
        : { depositDate: depositDate, stageSlaUpdates: stageSlaUpdates };
      var res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      var data = await res.json();
      if (data.ok) {
        var extra = data.totalDays !== undefined ? (' — Tổng ' + data.totalDays + ' ngày, dự kiến giao ' + fmtShortDate(data.estimatedFinishDate)) : '';
        showToast('Đã cập nhật dây chuyền SLA' + extra);
        loadProjectsData(activeProjectId);
      } else {
        showToast(data.error || 'Lỗi tính SLA', true);
      }
    }

    async function toggleChecklistItem(taskId, itemId) {
      await fetch('/portal/api/tasks/' + taskId + '/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle', itemId: itemId })
      });
      await loadProjectsData(activeProjectId);
      showToast('Đã cập nhật trạng thái đầu mục & thanh tiến độ!');
    }

    function toggleChecklistFromInput(inp) {
      var taskId = Number(inp.getAttribute('data-task-id'));
      var itemId = inp.getAttribute('data-item-id');
      if (taskId && itemId) toggleChecklistItem(taskId, itemId);
    }

    async function addChecklistItem(taskId) {
      var text = prompt('Nhập đầu mục công việc con mới (để người phụ trách báo Bot):');
      if (!text || !text.trim()) return;
      await fetch('/portal/api/tasks/' + taskId + '/checklist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', text: text.trim() })
      });
      showToast('Đã thêm đầu mục mới');
      loadProjectsData(activeProjectId);
    }

    async function promptBotReport(taskId) {
      var report = prompt('Nhập nội dung báo cáo gửi cho Bot (VD: "Đã làm xong moodboard và bản vẽ 2D" hoặc "Xong hết"):');
      if (!report || !report.trim()) return;
      var res = await fetch('/portal/api/tasks/' + taskId + '/bot-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportText: report.trim(), senderName: 'Phụ trách' })
      });
      var data = await res.json();
      if (data.ok) {
        var msg = data.newlyCompletedTexts && data.newlyCompletedTexts.length > 0
          ? 'Bot đã tự đánh dấu ' + data.newlyCompletedTexts.length + ' đầu mục -> Tiến độ: ' + data.progress + '%'
          : 'Bot đã ghi nhận báo cáo -> Tiến độ: ' + data.progress + '%';
        showToast(msg);
        loadProjectsData(activeProjectId);
      } else {
        showToast(data.error || 'Bot chưa cập nhật được tiến độ', true);
      }
    }

    function renderTaskZaloAssetsHtml(t) {
      var assets = Array.isArray(t.zalo_assets) ? t.zalo_assets : [];
      if (assets.length === 0) return '';
      var itemsHtml = assets.map(function(a) {
        if (a.asset_type === 'image') {
          return '<a href="' + esc(a.view_url) + '" target="_blank" title="' + esc(a.title || 'Ảnh Zalo') + ' - ' + esc(a.sender_name || '') + '" style="display:inline-block; border:1px solid var(--border); border-radius:6px; overflow:hidden; width:44px; height:44px; background:#fff;">' +
            '<img src="' + esc(a.view_url) + '" alt="' + esc(a.title || 'Ảnh') + '" style="width:100%; height:100%; object-fit:cover; display:block;">' +
          '</a>';
        }
        return '<a href="' + esc(a.view_url) + '" target="_blank" style="display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:6px; border:1px solid var(--border); background:#FAF9F6; font-size:11px; color:var(--primary); text-decoration:none;">' +
          '<svg class="ic" style="width:12px;height:12px;"><use href="#ic-file"/></svg> ' + esc(a.title || 'File Zalo') +
        '</a>';
      }).join('');
      return '<div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border);">' +
        '<div style="font-size:11px; font-weight:600; color:var(--text-muted); margin-bottom:5px;">Báo cáo File / Ảnh từ Zalo (' + assets.length + ')</div>' +
        '<div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">' + itemsHtml + '</div>' +
      '</div>';
    }

    var openChecklists = {};
    // Chọn người phụ trách ngay trên thẻ / dòng đầu việc (lấy từ thành viên nhóm Zalo)
    function assigneeSelect(t) {
      var members = pmData.members || [];
      var cur = String(t.assigned_phone || '');
      var known = members.some(function(m) { return String(m.phone) === cur; });
      var opts = '<option value="">Chưa giao</option>' +
        (cur && !known ? '<option value="' + esc(cur) + '" selected>' + esc(t.assigned_name || cur) + '</option>' : '') +
        members.map(function(m) { return '<option value="' + esc(m.phone) + '"' + (String(m.phone) === cur ? ' selected' : '') + '>' + esc(m.name || m.phone) + '</option>'; }).join('');
      return '<select class="select kc-assignee" title="Giao việc cho" onchange="assignTask(' + t.id + ', this.value)">' + opts + '</select>';
    }
    async function assignTask(taskId, phone) {
      var res = await fetch('/portal/api/tasks/' + taskId, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assigned_phone: phone }) });
      var data = await res.json();
      if (data.ok) { showToast(phone ? 'Đã giao việc' : 'Đã bỏ người phụ trách'); loadProjectsData(activeProjectId); }
      else showToast(data.error || 'Chưa giao được việc', true);
    }
    function renderKanbanCard(t, showStageBadge) {
      var stKey = deriveTaskKanbanStatus(t);
      var isDone = stKey === 'done';
      var tagText = showStageBadge ? (t.stage_title || '') : (isDone ? 'Xong' : (stKey === 'in_progress' ? 'Đang làm' : ''));
      var tagClass = showStageBadge ? 'muted' : (isDone ? 'done' : '');
      var cl = Array.isArray(t.checklist) ? t.checklist : [];
      var clDone = cl.filter(function(i) { return i.done && !i.cancelled; }).length;
      var clCancelled = cl.filter(function(i) { return i.cancelled; }).length;
      var clActive = cl.length - clCancelled;
      var clHtml = cl.map(function(item) {
        var itemCls = item.cancelled ? ' cancelled' : (item.done ? ' done' : '');
        var checkedAttr = (!item.cancelled && item.done) ? ' checked' : '';
        var cancelBadge = item.cancelled ? '<span class="cl-cancel-badge">Đã huỷ</span>' : '';
        return '<label class="cl-item' + itemCls + '">' +
          '<input type="checkbox" data-task-id="' + t.id + '" data-item-id="' + esc(item.id) + '"' + checkedAttr + ' onchange="toggleChecklistFromInput(this)">' +
          '<span style="flex:1;">' + esc(item.text) + '</span>' +
          cancelBadge +
        '</label>';
      }).join('');
      var due = t.deadline ? String(t.deadline).slice(0, 10) : '';
      var overdue = due && !isDone && due < new Date().toISOString().slice(0, 10);
      var pct = Math.min(100, Math.max(0, t.progress || 0));

      return '<div class="kanban-card kc' + (isDone ? ' kc-done' : '') + '" data-task-id="' + t.id + '" draggable="true" onmousedown="onCardMouseDown(event, this)" onmouseup="onCardMouseUp(this)" ondragstart="onTaskDragStart(event, ' + t.id + ')" ondragend="onTaskDragEnd(event)">' +
        '<div class="kc-top"><div class="kc-title">' + esc(t.title) + '</div>' +
          '<div class="kc-icons">' +
            '<button class="kc-icon" title="Báo cáo tiến độ cho Bot" onclick="promptBotReport(' + t.id + ')"><svg class="ic"><use href="#ic-bot"/></svg></button>' +
            '<button class="kc-icon" title="Nhắc / tag người phụ trách" data-title="' + esc(t.title) + '" data-assigned="' + esc(t.assigned_name || '') + '" onclick="remindProjectTaskFromBtn(this)"><svg class="ic"><use href="#ic-bell"/></svg></button>' +
          '</div></div>' +
        '<div class="kc-meta">' + (t.assigned_name || t.assigned_phone ? '<span>' + esc(t.assigned_name || t.assigned_phone) + '</span><span>·</span>' : '') +
          '<span class="' + (overdue ? 'kc-over' : '') + '">' + (due ? 'Hạn ' + fmtShortDate(due) + (overdue ? ' (trễ)' : '') : 'Chưa đặt hạn') + '</span>' +
          (tagText ? '<span class="badge ' + tagClass + ' kc-tag" title="' + esc(tagText) + '">' + esc(tagText) + '</span>' : '') + '</div>' +
        '<div class="kc-bar"><div class="progress-track"><div class="progress-fill' + (isDone ? ' done' : '') + '" style="width:' + pct + '%;"></div></div>' +
          '<span class="kc-pct" style="color:' + (isDone ? '#059669' : 'var(--text-body)') + ';">' + clDone + '/' + clActive + ' · ' + pct + '%</span></div>' +
        '<details class="kc-cl"' + (openChecklists[t.id] ? ' open' : '') + ' ontoggle="openChecklists[' + t.id + '] = this.open">' +
          '<summary>Đầu mục &amp; giao việc' + (clCancelled > 0 ? ' (huỷ ' + clCancelled + ')' : '') + '</summary>' +
          '<div class="cl-box"><div style="display:flex; align-items:center; gap:6px; font-size:11.5px; color:var(--text-muted);">Giao cho ' + assigneeSelect(t) + '</div>' + (clHtml || '<div style="font-size:11px; color:var(--text-muted);">Chưa có đầu mục con</div>') +
            '<button class="btn btn-sm" style="height:24px; font-size:11px; align-self:flex-start; margin-top:2px;" onclick="addChecklistItem(' + t.id + ')">+ Thêm đầu mục</button>' +
          '</div></details>' +
        (t.last_report ? '<div class="cl-report"><svg class="ic"><use href="#ic-bot"/></svg> ' + esc(t.last_report) + '</div>' : '') +
        renderTaskZaloAssetsHtml(t) +
      '</div>';
    }

    function getCustomerProjectsForActive(ap, allProjs) {
      var list = Array.isArray(allProjs) ? allProjs : (pmData.allProjects || pmData.projects || []);
      if (!ap) return [];
      var cid = ap.customer_id ? Number(ap.customer_id) : 0;
      var cname = String(ap.customer_name || '').trim().toLowerCase();
      if (!cid && !cname) return [ap];
      return list.filter(function(p) {
        if (cid && Number(p.customer_id) === cid) return true;
        if (cname && String(p.customer_name || '').trim().toLowerCase() === cname) return true;
        return false;
      });
    }

    function switchCustomerBu(buKey) {
      var ap = pmData.activeProject;
      var allProjs = pmData.allProjects || pmData.projects || [];
      var custProjs = getCustomerProjectsForActive(ap, allProjs);
      var matches = custProjs.filter(function(p) { return (p.business_unit || 'KM Gift') === buKey; });
      if (matches.length === 0) {
        showToast('Khách hàng này chưa có dự án nào ở mảng ' + buDisplayName(buKey), true);
        return;
      }
      var target = matches.find(function(p) { return Number(p.id) === Number(activeProjectId); }) || matches[0];
      if (target && Number(target.id) !== Number(activeProjectId)) {
        openProjectDetail(target.id);
      }
    }

    function renderCustomerBuSwitcher(ap, allProjs) {
      var badgeEl = document.getElementById('detail-customer-badge');
      var pillsEl = document.getElementById('detail-customer-bu-pills');
      var projSel = document.getElementById('detail-bu-project-select');
      if (!pillsEl) return;
      var custProjs = getCustomerProjectsForActive(ap, allProjs);
      var activeBuKey = ap.business_unit || 'KM Gift';
      if (badgeEl) {
        badgeEl.textContent = ap.customer_name ? ('Khách: ' + ap.customer_name) : 'Mảng triển khai:';
      }
      var bus = [
        { key: 'KM Gift', label: 'Khởi Minh Gift' },
        { key: 'KM Brand', label: 'KM Brand' },
        { key: 'Homeplanner', label: 'Homeplanner' }
      ];
      pillsEl.innerHTML = bus.map(function(b) {
        var cnt = custProjs.filter(function(p) { return (p.business_unit || 'KM Gift') === b.key; }).length;
        var isCurrent = b.key === activeBuKey;
        var cls = isCurrent ? 'btn btn-primary btn-sm' : 'btn btn-soft btn-sm';
        var dimStyle = cnt === 0 && !isCurrent ? 'opacity:0.48;' : '';
        return '<button type="button" class="' + cls + '" style="height:30px; font-size:12px; ' + dimStyle + '" data-bu="' + esc(b.key) + '" onclick="switchCustomerBu(this.dataset.bu)">' +
          esc(b.label) + ' (' + cnt + ')' +
        '</button>';
      }).join('');

      if (projSel) {
        var sameBu = custProjs.filter(function(p) { return (p.business_unit || 'KM Gift') === activeBuKey; });
        if (sameBu.length > 1) {
          projSel.style.display = 'inline-block';
          projSel.innerHTML = sameBu.map(function(p) {
            return '<option value="' + p.id + '"' + (Number(p.id) === Number(ap.id) ? ' selected' : '') + '>' + esc(p.name) + '</option>';
          }).join('');
        } else {
          projSel.style.display = 'none';
          projSel.innerHTML = '';
        }
      }
    }

    function renderProjectsTab() {
      var buName = buDisplayName(activeBu);
      var rawList = pmData.projects || pmData.allProjects || [];
      var custList = pmData.customers || [];
      var searchInp = document.getElementById('master-projects-search');
      var qStr = (searchInp ? searchInp.value : '').trim().toLowerCase();
      var custSel = document.getElementById('master-customer-filter');
      var custFilter = custSel ? custSel.value : '';
      if (custSel) {
        var names = [];
        rawList.forEach(function(p) {
          if ((p.business_unit || 'KM Gift') === activeBu && p.customer_name && names.indexOf(p.customer_name) === -1) names.push(p.customer_name);
        });
        names.sort(function(a, b) { return a.localeCompare(b, 'vi'); });
        if (names.indexOf(custFilter) === -1) custFilter = '';
        custSel.innerHTML = '<option value="">Tất cả khách hàng</option>' + names.map(function(n) {
          return '<option value="' + esc(n) + '">' + esc(n) + '</option>';
        }).join('');
        custSel.value = custFilter;
      }
      var list = rawList.filter(function(p) {
        if ((p.business_unit || 'KM Gift') !== activeBu) return false;
        if (custFilter && p.customer_name !== custFilter) return false;
        if (!qStr) return true;
        var hay = [p.name, p.customer_name, p.contract_code].join(' ').toLowerCase();
        return hay.indexOf(qStr) !== -1;
      });
      var countEl = document.getElementById('master-projects-count');
      if (countEl) countEl.textContent = 'Hiển thị ' + list.length + ' dự án';
      var mobileCards = document.getElementById('master-projects-mobile-cards');
      if (mobileCards) {
        if (list.length === 0) {
          mobileCards.innerHTML = '<div style="text-align:center; color:var(--text-muted); padding:20px; background:#fff; border:1px solid var(--border); border-radius:12px;">Không có dự án phù hợp trong mảng ' + esc(buName) + '.</div>';
        } else {
          mobileCards.innerHTML = list.map(function(p) {
            return '<div class="mobile-proj-card">' +
              '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">' +
                '<div style="font-weight:700; font-size:14px; color:var(--text-main); flex:1;">' + esc(p.name) + '</div>' +
                '<span class="badge ' + ((p.overall_progress || 0) >= 100 ? 'done' : '') + '">' + (p.overall_progress || 0) + '%</span>' +
              '</div>' +
              '<div style="font-size:12px; color:var(--text-muted);">' +
                (p.customer_name ? esc(p.customer_name) + ' • ' : '') +
                'Mốc: ' + fmtShortDate(p.deposit_date) +
                (p.contract_code ? ' • HĐ: ' + esc(p.contract_code) : '') +
              '</div>' +
              '<div style="display:flex; gap:8px; justify-content:flex-end; margin-top:4px;">' +
                '<button class="btn btn-primary btn-sm" onclick="openProjectDetail(' + p.id + ')">Chi tiết →</button>' +
              '</div>' +
            '</div>';
          }).join('');
        }
      }

      var newCustSel = document.getElementById('new-km-customer');
      if (newCustSel) {
        var prevVal = newCustSel.value;
        newCustSel.innerHTML = '<option value="">-- Tự tạo theo tên dự án --</option>' + custList.map(function(c) {
          return '<option value="' + c.id + '">' + esc(c.name) + '</option>';
        }).join('');
        if (prevVal) newCustSel.value = prevVal;
      }

      var totalBuCost = list.reduce(function(s, p) { return s + (Number(p.total_cost) || 0); }, 0);
      var totalBuQuote = list.reduce(function(s, p) { return s + (Number(p.total_revenue !== undefined ? p.total_revenue : p.total_quote) || 0); }, 0);
      var totalBuProfit = list.reduce(function(s, p) {
        var revVal = Number(p.total_revenue !== undefined ? p.total_revenue : p.total_quote) || 0;
        var prof = p.estimated_profit !== undefined ? Number(p.estimated_profit) : (revVal - Number(p.total_cost || 0));
        return s + prof;
      }, 0);

      if (document.getElementById('bu-kpi-count')) {
        document.getElementById('bu-kpi-count').textContent = String(list.length);
        document.getElementById('bu-kpi-label').textContent = buName;
        document.getElementById('bu-kpi-cost').textContent = fmtVnd(totalBuCost);
        document.getElementById('bu-kpi-quote').textContent = fmtVnd(totalBuQuote);
        var buProfEl = document.getElementById('bu-kpi-profit');
        buProfEl.textContent = fmtVnd(totalBuProfit);
        buProfEl.style.color = totalBuProfit < 0 ? '#DC2626' : (totalBuProfit > 0 ? '#059669' : 'var(--text-main)');
        document.getElementById('master-bu-title').textContent = 'Bảng Tổng Hợp Dự Án — ' + buName;
      }

      var masterTbody = document.getElementById('master-projects-tbody');
      if (masterTbody) {
        if (list.length === 0) {
          masterTbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color:var(--text-muted); padding:28px;">Chưa có dự án nào trong mảng ' + esc(buName) + '. Bấm "+ Tạo Dự án mới" để bắt đầu.</td></tr>';
        } else {
          masterTbody.innerHTML = list.map(function(p, idx) {
            var rev = Number(p.total_revenue !== undefined ? p.total_revenue : p.total_quote) || 0;
            var profitVal = p.estimated_profit !== undefined ? Number(p.estimated_profit) : (rev - Number(p.total_cost || 0));
            var profColor = profitVal < 0 ? '#DC2626' : (profitVal > 0 ? '#059669' : 'var(--text-main)');
            return '<tr style="cursor:pointer;" onclick="openProjectDetail(' + p.id + ')">' +
              '<td style="text-align:center; font-weight:700; color:var(--text-muted);">' + (idx + 1) + '</td>' +
              '<td onclick="event.stopPropagation()"><input class="wt-cell-input" style="font-variant-numeric:tabular-nums; font-size:12px; min-width:120px;" placeholder="Nhập mã HĐ..." value="' + esc(p.contract_code || '') + '" onchange="updateProjectContractCode(' + p.id + ', this.value)"></td>' +
              '<td><div style="font-weight:700; color:var(--text-main);">' + esc(p.name) + '</div><span class="badge">' + esc(p.order_stage || 'Báo giá') + '</span><div style="font-size:11.5px; color:var(--text-muted);">' + (p.customer_name ? '<svg class="ic"><use href="#ic-building"/></svg> ' + esc(p.customer_name) + ' • ' : '') + esc(p.payment_summary || '') + '</div></td>' +
              '<td><span class="badge">' + esc(buDisplayName(p.business_unit)) + '</span></td>' +
              '<td style="text-align:right; font-variant-numeric:tabular-nums; font-weight:600; white-space:nowrap;">' + fmtVnd(p.total_cost) + '</td>' +
              '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; font-weight:700; color:var(--primary); white-space:nowrap;">' + fmtVnd(rev) + '</td>' +
              '<td class="km-money" style="text-align:right; font-variant-numeric:tabular-nums; font-weight:700; color:' + profColor + '; white-space:nowrap;">' + fmtVnd(profitVal) + '</td>' +
              '<td><div style="display:flex; gap:6px; flex-wrap:nowrap;">' +
                '<button class="btn btn-soft btn-sm" onclick="event.stopPropagation(); openProjectDetail(' + p.id + ')">Chi tiết →</button>' +
              '</div></td>' +
            '</tr>';
          }).join('');
        }
      }

      var ap = pmData.activeProject;
      if (ap) {
        var stageSel = document.getElementById('project-order-stage');
        if (stageSel) stageSel.value = ap.order_stage || 'Báo giá';
        var apRev = Number(ap.total_revenue !== undefined ? ap.total_revenue : ap.total_quote) || 0;
        var apProfit = ap.estimated_profit !== undefined ? Number(ap.estimated_profit) : (apRev - Number(ap.total_cost || 0));
        renderCustomerBuSwitcher(ap, rawList);
        document.getElementById('active-project-title').textContent = ap.name;
        document.getElementById('active-project-meta').textContent =
          (ap.customer_name ? 'Khách hàng: ' + ap.customer_name + '  •  ' : '') +
          (ap.contract_code ? 'Mã HĐ: ' + ap.contract_code + '  •  ' : '') +
          'Tiến độ: ' + (ap.overall_progress || 0) + '%  •  Tổng Chi phí: ' + fmtVnd(ap.total_cost) + (isStaffUser() ? '' : '  •  Tổng Doanh thu: ' + fmtVnd(apRev) + '  •  Lợi nhuận ròng: ' + fmtVnd(apProfit));
      }

      var tbody = document.getElementById('project-tasks-tbody');
      var kanban = document.getElementById('project-kanban-view');
      var tasks = pmData.tasks || [];
      var allStages = pmData.stages || [];
      var projProducts = pmData.projectProducts || [];

      if (projProducts.length > 0) {
        if (!activeProjectProductId || !projProducts.some(function(pp) { return Number(pp.id) === Number(activeProjectProductId); })) {
          activeProjectProductId = projProducts[0].id;
        }
      } else {
        activeProjectProductId = null;
      }

      var activePP = activeProjectProductId
        ? projProducts.find(function(pp) { return Number(pp.id) === Number(activeProjectProductId); })
        : null;
      var stages = activePP
        ? allStages.filter(function(s) { return Number(s.project_product_id) === Number(activePP.id); })
        : allStages;

      var pillsWrap = document.getElementById('project-product-pills');
      if (pillsWrap) {
        if (projProducts.length === 0) {
          pillsWrap.innerHTML = '<span style="font-size:12px; color:var(--text-muted);">Chưa chọn sản phẩm nào — bấm <strong>+ Chọn sản phẩm</strong> (VD: Bookmark) để tự tính SLA &amp; Giai đoạn.</span>';
        } else {
          pillsWrap.innerHTML = projProducts.map(function(pp) {
            var isAct = Number(pp.id) === Number(activeProjectProductId);
            var flowTag = pp.flow_type === 'ready_stock' ? 'Có sẵn' : 'Thiết kế riêng';
            return '<div style="display:inline-flex; align-items:center; gap:2px;">' +
              '<button type="button" class="btn btn-sm ' + (isAct ? 'btn-primary' : 'btn-soft') + '" onclick="selectProjectProduct(' + pp.id + ')">' +
                esc(pp.product_name) + ' (' + flowTag + ' • ' + (pp.total_days || 0) + 'd)' +
              '</button>' +
              '<button type="button" class="btn btn-sm" style="height:28px; padding:0 6px; color:#dc2626;" title="Xoá sản phẩm khỏi dự án" onclick="deleteProjectProduct(' + pp.id + ')">✕</button>' +
            '</div>';
          }).join('');
        }
      }

      var optsWrap = document.getElementById('active-product-sla-opts');
      var optsControls = document.getElementById('active-product-opts-controls');
      var estBadge = document.getElementById('active-product-estimate-badge');
      if (optsWrap && optsControls && estBadge) {
        if (activePP) {
          optsWrap.style.display = 'flex';
          var o = activePP.options || {};
          var totDays = stages.reduce(function(s, st) { return s + (Number(st.sla_days) || 0); }, 0);
          var finishDt = stages.length > 0 ? (stages[stages.length - 1].end_date || '') : (activePP.start_date || '');
          estBadge.textContent = 'Dự tính: ' + totDays + ' ngày • Giao dự kiến: ' + fmtShortDate(finishDt);
          if (activePP.flow_type === 'ready_stock') {
            optsControls.innerHTML =
              '<label style="display:inline-flex; align-items:center; gap:6px; font-size:12.5px; cursor:pointer;">' +
                '<input type="checkbox" ' + (o.woodEngraving ? 'checked' : '') + ' onchange="updateActiveProjectProductOptions({woodEngraving: this.checked}, true)"> Khắc tên đế gỗ' +
              '</label>' +
              (o.woodEngraving
                ? '<span style="font-size:12px; color:var(--text-muted);">Số ngày khắc:</span>' +
                  '<input type="number" min="0" max="60" class="input" style="height:28px; width:64px;" value="' + (o.woodEngravingDays !== undefined ? o.woodEngravingDays : 2) + '" onchange="updateActiveProjectProductOptions({woodEngravingDays: Math.max(0, Number(this.value) || 0)}, true)">'
                : '<span style="font-size:12px; color:var(--text-muted);">(Khách không có nhu cầu khắc tên)</span>');
          } else {
            var activeHasShip = o.includeShipping !== false;
            optsControls.innerHTML =
              '<label style="display:inline-flex; align-items:center; gap:5px; font-size:12.5px; cursor:pointer;">' +
                '<input type="checkbox" ' + (o.goldPlating ? 'checked' : '') + ' onchange="updateActiveProjectProductOptions({goldPlating: this.checked}, true)"> Mạ vàng (đồng/vàng)' +
              '</label>' +
              (o.goldPlating
                ? '<input type="number" min="1" max="30" class="input" style="height:28px; width:58px;" value="' + (o.goldPlatingDays || 5) + '" onchange="updateActiveProjectProductOptions({goldPlatingDays: Math.max(1, Number(this.value) || 5)}, true)"><span style="font-size:12px; color:var(--text-muted);">ngày</span>'
                : '') +
              '<label style="display:inline-flex; align-items:center; gap:5px; font-size:12.5px; cursor:pointer; margin-left:6px;">' +
                '<input type="checkbox" ' + (activeHasShip ? 'checked' : '') + ' onchange="updateActiveProjectProductOptions({includeShipping: this.checked}, true)"> Ship TQ' +
              '</label>' +
              (activeHasShip
                ? '<select class="select" style="height:28px; font-size:12px;" onchange="updateActiveProjectProductOptions({shippingMethod: this.value, shippingDays: this.value === \\'unofficial\\' ? 3 : 18}, true)">' +
                    '<option value="official"' + (o.shippingMethod !== 'unofficial' ? ' selected' : '') + '>Chính ngạch (14-20 ngày)</option>' +
                    '<option value="unofficial"' + (o.shippingMethod === 'unofficial' ? ' selected' : '') + '>Tiểu ngạch (3 ngày)</option>' +
                  '</select>' +
                  '<input type="number" min="1" max="60" class="input" style="height:28px; width:58px;" value="' + (o.shippingDays || (o.shippingMethod === 'unofficial' ? 3 : 18)) + '" onchange="updateActiveProjectProductOptions({shippingDays: Math.max(1, Number(this.value) || 18)}, true)"><span style="font-size:12px; color:var(--text-muted);">ngày</span>'
                : '<span style="font-size:12px; color:var(--text-muted);">(Không ship TQ)</span>');
          }
        } else {
          optsWrap.style.display = 'none';
        }
      }

      var slaBar = document.getElementById('project-sla-bar');
      var slaCtrlBar = document.getElementById('sla-controls-bar');
      var showSla = projectViewMode !== 'costs' && ap;
      if (slaBar && showSla) {
        slaBar.style.display = 'flex';
        if (activePP) {
          if (slaCtrlBar) slaCtrlBar.style.display = 'flex';
          document.getElementById('sla-deposit-date').value = activePP.start_date || ap.deposit_date || '';
          document.getElementById('sla-flow-badge').textContent =
            activePP.product_name + ' • ' + (activePP.flow_type === 'ready_stock' ? 'Có sẵn' : 'Thiết kế riêng');
          document.getElementById('sla-strip').innerHTML = stages.map(function(st) {
            var isAnchor = st.step_order === 1;
            return '<div class="sla-node' + (isAnchor ? ' anchor' : '') + '">' +
              '<div style="display:flex; justify-content:space-between; align-items:center; gap:4px;">' +
                '<div class="sla-node-title" title="' + esc(st.title) + '">' + esc(st.step_order + '. ' + st.title) + '</div>' +
                '<button type="button" style="border:none; background:transparent; color:#A8A296; cursor:pointer; font-size:11px; padding:0 2px;" title="Xoá giai đoạn" onclick="deleteStageById(' + st.id + ')">✕</button>' +
              '</div>' +
              '<div class="sla-node-dates">' + fmtShortDate(st.start_date) + ' → ' + fmtShortDate(st.end_date) + '</div>' +
              '<div class="sla-days-row">' +
                '<span>SLA:</span>' +
                '<input type="number" min="0" max="180" class="sla-days-input" data-stage-id="' + st.id + '" value="' + (Number(st.sla_days) || 0) + '" onchange="recalculateProjectSla()">' +
                '<span>ngày</span>' +
              '</div>' +
              '<div style="margin-top:4px; display:flex; align-items:center; gap:4px; font-size:11px; color:var(--text-muted);">' +
                '<span>NCC:</span>' +
                '<input class="wt-cell-input sla-vendor-input" data-stage-id="' + st.id + '" list="vendor-datalist" placeholder="Chọn NCC / Freelancer..." style="height:22px; font-size:11px; padding:2px 6px; width:100%;" value="' + esc(st.vendor_name || '') + '" onchange="recalculateProjectSla()">' +
              '</div>' +
            '</div>';
          }).join('');
        } else {
          if (slaCtrlBar) slaCtrlBar.style.display = 'none';
          document.getElementById('sla-strip').innerHTML = '';
          var pickerBox = document.getElementById('project-product-picker');
          if (pickerBox && pickerBox.style.display === 'none' && (pmData.products || []).length > 0) {
            toggleProjectProductPicker(true);
          }
        }
      } else if (slaBar) {
        slaBar.style.display = 'none';
      }

      if (projectViewMode === 'stages' && stages.length > 0) {
        kanban.style.gridTemplateColumns = 'repeat(auto-fill, minmax(230px, 1fr))';
        kanban.innerHTML = stages.map(function(st) {
          var colTasks = tasks.filter(function(t) { return Number(t.stage_id) === Number(st.id); });
          var cardsHtml = colTasks.length === 0
            ? '<div style="text-align:center; color:var(--text-muted); font-size:12px; padding:24px 8px; border:1px dashed var(--border); border-radius:8px;">Kéo thẻ công việc vào đây</div>'
            : colTasks.map(function(t) { return renderKanbanCard(t, false); }).join('');
          return '<div class="kanban-col" data-stage-id="' + st.id + '" ondragover="onColDragOver(event)" ondragleave="onColDragLeave(event)" ondrop="onColDrop(event)">' +
            '<div class="kanban-col-head"><span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="' + esc(st.title) + '">' + esc(st.title) + '</span><span class="badge">' + colTasks.length + '</span></div>' +
            cardsHtml +
          '</div>';
        }).join('');
      } else {
        kanban.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
        var cols = [
          { key: 'pending', label: 'Chờ làm', badge: 'muted' },
          { key: 'in_progress', label: 'Đang thực hiện', badge: '' },
          { key: 'done', label: 'Hoàn thành', badge: 'done' }
        ];
        kanban.innerHTML = cols.map(function(col) {
          var colTasks = tasks.filter(function(t) {
            return deriveTaskKanbanStatus(t) === col.key;
          });
          var cardsHtml = colTasks.length === 0
            ? '<div style="text-align:center; color:var(--text-muted); font-size:12px; padding:24px 8px; border:1px dashed var(--border); border-radius:8px;">Kéo thẻ công việc vào đây</div>'
            : colTasks.map(function(t) { return renderKanbanCard(t, true); }).join('');
          return '<div class="kanban-col" data-status="' + col.key + '" ondragover="onColDragOver(event)" ondragleave="onColDragLeave(event)" ondrop="onColDrop(event)">' +
            '<div class="kanban-col-head"><span>' + col.label + '</span><span class="badge ' + col.badge + '">' + colTasks.length + '</span></div>' +
            cardsHtml +
          '</div>';
        }).join('');
      }

      if (tasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:24px;">Dự án này chưa có đầu việc nào. Bấm "+ Giao việc mới" để thêm.</td></tr>';
        return;
      }
      tbody.innerHTML = tasks.map(function(t) {
        var stKey = deriveTaskKanbanStatus(t);
        var stBadge = stKey === 'done'
          ? '<span class="badge done">Hoàn thành</span>'
          : (stKey === 'in_progress' ? '<span class="badge">Đang làm</span>' : '<span class="badge muted">Chờ làm</span>');
        return '<tr>' +
          '<td style="font-weight:600;"><div>' + esc(t.title) + '</div>' + renderTaskZaloAssetsHtml(t) + '</td>' +
          '<td><span class="badge muted">' + esc(t.stage_title || '-') + '</span></td>' +
          '<td>' + assigneeSelect(t) + '</td>' +
          '<td>' + esc(t.deadline ? t.deadline.slice(0, 10) : '-') + '</td>' +
          '<td><div style="display:inline-flex; align-items:center; gap:4px;"><input type="number" min="0" max="100" class="wt-cell-input" style="width:58px; border:1px solid var(--border); font-variant-numeric:tabular-nums;" value="' + (t.progress || 0) + '" onchange="updateProjectTaskProgress(' + t.id + ', this.value)"><span>%</span></div></td>' +
          '<td>' + stBadge + '</td>' +
          '<td><button class="btn btn-soft btn-sm" data-title="' + esc(t.title) + '" data-assigned="' + esc(t.assigned_name || '') + '" onclick="remindProjectTaskFromBtn(this)"><svg class="ic"><use href="#ic-bell"/></svg> Tag nhắc nhóm</button></td>' +
        '</tr>';
      }).join('');
    }

    async function createNewProject() {
      var name = prompt('Nhập tên dự án mới (ví dụ: Biệt thự Thảo Điền):');
      if (!name || !name.trim()) return;
      var res = await fetch('/portal/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      });
      var data = await res.json();
      if (data.ok) {
        showToast('Đã tạo dự án mới');
        loadProjectsData(data.project && data.project.id);
      } else {
        showToast(data.error || 'Lỗi tạo dự án', true);
      }
    }

    function createNewStage() {
      var m = document.getElementById('stage-creator-modal');
      if (!m) return;
      document.getElementById('new-stage-title').value = '';
      document.getElementById('new-stage-sla').value = '';
      document.getElementById('new-stage-start').value = '';
      document.getElementById('new-stage-end').value = '';
      document.getElementById('new-stage-desc').value = '';
      m.style.display = 'flex';
      setTimeout(function() { document.getElementById('new-stage-title').focus(); }, 50);
    }

    function closeStageCreatorModal() {
      var m = document.getElementById('stage-creator-modal');
      if (m) m.style.display = 'none';
    }

    async function submitNewStageModal() {
      var title = (document.getElementById('new-stage-title').value || '').trim();
      if (!title) { showToast('Vui lòng nhập tên giai đoạn', true); return; }
      var res = await fetch('/portal/api/stages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: activeProjectId || 1,
          project_product_id: activeProjectProductId || null,
          title: title,
          sla_days: Number(document.getElementById('new-stage-sla').value) || 0,
          start_date: document.getElementById('new-stage-start').value || '',
          end_date: document.getElementById('new-stage-end').value || '',
          description: (document.getElementById('new-stage-desc').value || '').trim()
        })
      });
      var data = await res.json();
      if (data.ok) {
        closeStageCreatorModal();
        showToast('Đã thêm giai đoạn mới');
        loadProjectsData(activeProjectId);
      } else {
        showToast(data.error || 'Không thêm được giai đoạn', true);
      }
    }

    function createNewProjectTask() {
      var m = document.getElementById('task-creator-modal');
      if (!m) return;
      document.getElementById('new-task-title').value = '';
      document.getElementById('new-task-deadline').value = '';
      document.getElementById('new-task-checklist').value = '';
      document.getElementById('new-task-desc').value = '';
      var errEl = document.getElementById('new-task-err');
      if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }

      var stageSel = document.getElementById('new-task-stage');
      if (stageSel) {
        var stOpts = '<option value="">-- Chung / Chưa gắn giai đoạn --</option>' +
          (pmData.stages || []).map(function(s) {
            return '<option value="' + s.id + '">' + esc(s.title) + '</option>';
          }).join('');
        stageSel.innerHTML = stOpts;
        if (pmData.stages && pmData.stages[0]) stageSel.value = String(pmData.stages[0].id);
      }

      var memSel = document.getElementById('new-task-assignee');
      if (memSel) {
        var memOpts = '<option value="">-- Chưa giao cho ai (Lưu trước, giao sau) --</option>' +
          (pmData.members || []).map(function(mem) {
            return '<option value="' + esc(mem.phone) + '">' + esc(mem.name) + ' (' + esc(mem.phone) + ' - ' + esc(mem.role || '') + ')</option>';
          }).join('');
        memSel.innerHTML = memOpts;
      }

      m.style.display = 'flex';
      setTimeout(function() { document.getElementById('new-task-title').focus(); }, 50);
    }

    function closeTaskCreatorModal() {
      var m = document.getElementById('task-creator-modal');
      if (m) m.style.display = 'none';
    }

    async function submitNewTaskModal() {
      var errEl = document.getElementById('new-task-err');
      if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
      var title = (document.getElementById('new-task-title').value || '').trim();
      if (!title) {
        if (errEl) { errEl.textContent = 'Vui lòng nhập tên đầu mục công việc.'; errEl.style.display = 'block'; }
        return;
      }
      var stageVal = document.getElementById('new-task-stage').value;
      var assignedPhone = document.getElementById('new-task-assignee').value;
      var deadline = document.getElementById('new-task-deadline').value;
      var rawChecklist = document.getElementById('new-task-checklist').value || '';
      var checklistLines = rawChecklist.split('\\n').map(function(s) { return s.trim(); }).filter(Boolean);
      var desc = (document.getElementById('new-task-desc').value || '').trim();

      setSaveStatus('saving', 'Đang lưu đầu việc...');
      try {
        var res = await fetch('/portal/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            project_id: activeProjectId || 1,
            stage_id: stageVal ? Number(stageVal) : 0,
            title: title,
            assigned_phone: assignedPhone || '',
            deadline: deadline || '',
            checklist: checklistLines,
            description: desc
          })
        });
        var data = await res.json();
        if (!res.ok || !data.ok) {
          var msg = (data && data.error) || ('Lỗi máy chủ (' + res.status + ')');
          if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; }
          setSaveStatus('error', 'Lưu lỗi');
          return;
        }
        closeTaskCreatorModal();
        setSaveStatus('saved');
        showToast(assignedPhone ? 'Đã lưu đầu việc & gán người thực hiện' : 'Đã lưu đầu việc (chưa gán người nhận)');
        loadProjectsData(activeProjectId);
      } catch (e) {
        var netMsg = 'Không lưu được đầu việc: ' + (e && e.message ? e.message : 'Lỗi kết nối');
        if (errEl) { errEl.textContent = netMsg; errEl.style.display = 'block'; }
        setSaveStatus('error', 'Lưu lỗi');
      }
    }

    async function updateProjectTaskProgress(taskId, val) {
      var pct = Math.min(100, Math.max(0, Number(val) || 0));
      var t = (pmData.tasks || []).find(function(x) { return x.id === taskId; });
      var cl = t && Array.isArray(t.checklist) ? t.checklist : [];
      if (cl.length > 0) {
        var curStatus = deriveTaskKanbanStatus(t);
        if (pct <= 0) {
          await fetch('/portal/api/tasks/' + taskId + '/checklist', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'bulk_update', targetStatus: 'pending' })
          });
          showToast('Đã đưa công việc về Chờ làm (0% — bỏ tick đầu mục)');
          loadProjectsData(activeProjectId);
          return;
        }
        var wantedStatus = pct >= 100 ? 'completed' : 'in_progress';
        var clDone = cl.filter(function(i) { return i.done && !i.cancelled; }).length;
        var clActive = cl.filter(function(i) { return !i.cancelled; }).length;
        if ((wantedStatus === 'completed' && clDone < clActive) || (wantedStatus === 'in_progress' && (clDone === 0 || (curStatus === 'done' && clActive > 0 && clDone === clActive)))) {
          loadProjectsData(activeProjectId);
          openChecklistTransitionModal(taskId, wantedStatus);
          return;
        }
      }
      await fetch('/portal/api/tasks/' + taskId, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress: pct, status: pct >= 100 ? 'done' : (pct > 0 ? 'in_progress' : 'pending') })
      });
      showToast('Đã cập nhật tiến độ đầu việc');
      loadProjectsData(activeProjectId);
    }

    function remindProjectTaskFromBtn(btn) {
      var title = btn.getAttribute('data-title') || '';
      var assignedName = btn.getAttribute('data-assigned') || '';
      switchTab('mention');
      document.getElementById('mention-message').value =
        'nhờ ' + (assignedName || 'anh/chị') + ' kiểm tra và cập nhật tiến độ đầu việc "' + title + '" nhé!';
    }

    async function loadPersonalStatus() {
      try {
        var res = await fetch('/portal/api/personal-status');
        var data = await res.json();
        var dotZ = document.getElementById('dot-zalo');
        var lblZ = document.getElementById('lbl-zalo');
        var stBadge = document.getElementById('settings-personal-status-badge');
        var discBtn = document.getElementById('btn-disconnect-zalo');
        if (data.personalAccount && data.personalAccount.connected) {
          dotZ.className = 'dot on';
          lblZ.textContent = data.personalAccount.name || 'Đã kết nối';
          if (stBadge) {
            stBadge.className = 'badge';
            stBadge.textContent = 'Đã kết nối: ' + (data.personalAccount.name || 'Zalo Cá Nhân');
          }
          if (discBtn) discBtn.style.display = 'inline-flex';
          loadZaloGroups();
        } else {
          dotZ.className = 'dot warn';
          lblZ.textContent = 'Chưa đăng nhập';
          if (stBadge) {
            stBadge.className = 'badge muted';
            stBadge.textContent = 'Chưa kết nối';
          }
          if (discBtn) discBtn.style.display = 'none';
        }

        var dotD = document.getElementById('dot-drive');
        var lblD = document.getElementById('lbl-drive');
        if (data.drive && data.drive.hasToken) {
          dotD.className = 'dot on';
          lblD.textContent = 'Sẵn sàng';
        } else {
          dotD.className = 'dot warn';
          lblD.textContent = 'Chưa gắn token';
        }
        if (data.drive) {
          document.getElementById('cfg-root-name').value = data.drive.rootFolderName || 'Khởi Minh Drive';
          document.getElementById('cfg-root-id').value = data.drive.rootFolderId || '';
        }
      } catch (e) {}
    }

    async function loadZaloGroups() {
      try {
        var res = await fetch('/portal/api/zalo-groups');
        var data = await res.json();
        zaloGroups = data.groups || [];
        var opts = '<option value="">-- Chọn nhóm Zalo (' + zaloGroups.length + ' nhóm) --</option>';
        for (var i = 0; i < zaloGroups.length; i++) {
          var g = zaloGroups[i];
          opts += '<option value="' + esc(g.groupId) + '">' + esc(g.name) + ' (' + g.memberCount + ' TV)</option>';
        }
        document.getElementById('scan-group-select').innerHTML = opts;
        document.getElementById('mention-group-select').innerHTML = opts;
      } catch (e) {}
    }

    async function loadGroupMembers() {
      var gid = document.getElementById('mention-group-select').value;
      var sel = document.getElementById('mention-member-select');
      if (!gid) {
        sel.innerHTML = '<option value="">-- Chọn nhóm trước --</option>';
        return;
      }
      sel.innerHTML = '<option value="">Đang tải thành viên...</option>';
      try {
        var res = await fetch('/portal/api/zalo-groups/' + encodeURIComponent(gid) + '/members');
        var data = await res.json();
        groupMembers = data.members || [];
        var html = '<option value="">-- Chọn người nhận @tag --</option>';
        for (var i = 0; i < groupMembers.length; i++) {
          var m = groupMembers[i];
          html += '<option value="' + esc(m.uid) + '" data-name="' + esc(m.displayName) + '">' + esc(m.displayName) + '</option>';
        }
        sel.innerHTML = html;
      } catch (e) {
        sel.innerHTML = '<option value="">Không tải được thành viên</option>';
      }
    }

    /* WORK TRACKER */
    async function loadWorkTracker() {
      try {
        var res = await fetch('/portal/api/work-tracker');
        var data = await res.json();
        if (!data.ok) return;
        wtData = data;
        renderWorkTracker();
        populateTaskPresets();
      } catch (e) {}
    }

    function populateTaskPresets() {
      var sel = document.getElementById('mention-task-preset');
      var html = '<option value="">-- Tự nhập nội dung hoặc chọn 1 đầu việc --</option>';
      for (var i = 0; i < wtData.tasks.length; i++) {
        var t = wtData.tasks[i];
        html += '<option value="' + t.id + '">' + esc(t.title) + ' (Hạn: ' + esc(t.end_date) + ')</option>';
      }
      sel.innerHTML = html;
    }

    function applyTaskPreset() {
      var id = Number(document.getElementById('mention-task-preset').value);
      var t = wtData.tasks.find(function(x) { return x.id === id; });
      if (!t) return;
      var pct = Math.round((t.progress || 0) * 100);
      document.getElementById('mention-message').value =
        'nhờ anh/chị kiểm tra & cập nhật đầu việc "' + t.title + '" (Tiến độ hiện tại: ' + pct + '%, Hạn: ' + (t.end_date || 'chưa đặt') + ') nhé!';
    }

    function renderWorkTracker() {
      var s = wtData.settings || {};
      var members = wtData.members || [];
      var tasks = wtData.tasks || [];

      document.getElementById('wt-title').textContent = s.title || 'THEO DÕI TIẾN ĐỘ CÔNG VIỆC';
      document.getElementById('wt-dates-info').textContent =
        'Bắt đầu: ' + (s.project_start_date || '') + '  •  Hôm nay: ' + (s.today_date || '');

      var total = tasks.length;
      var done = tasks.filter(function(t) { return (t.progress || 0) >= 1 || t.status === 'completed'; }).length;
      var active = total - done;
      var avg = total > 0 ? Math.round((tasks.reduce(function(acc, t) { return acc + (Number(t.progress) || 0); }, 0) / total) * 100) : 0;

      document.getElementById('kpi-total').textContent = String(total);
      document.getElementById('kpi-done').textContent = String(done);
      document.getElementById('kpi-active').textContent = String(active);
      document.getElementById('kpi-avg').textContent = avg + '%';

      var mBar = document.getElementById('wt-members-bar');
      mBar.innerHTML = members.map(function(m) {
        return '<span class="member-chip"><span class="member-swatch" style="background:' + esc(m.color_hex) + '"></span>' + esc(m.name) + '</span>';
      }).join('');

      var startBase = new Date((s.project_start_date || '2026-11-09') + 'T00:00:00');
      var totalDays = (s.weeks_count || 7) * 7;
      var todayStr = s.today_date || '';

      var headHtml = '<tr>' +
        '<th style="min-width:240px;">Công việc / Hạng mục</th>' +
        '<th style="min-width:120px;">Phụ trách</th>' +
        '<th style="min-width:115px;">Bắt đầu</th>' +
        '<th style="min-width:115px;">Kết thúc</th>' +
        '<th style="width:72px;">Tiến độ</th>';

      for (var d = 0; d < totalDays; d++) {
        var dt = new Date(startBase.getTime() + d * 86400000);
        var iso = dt.toISOString().slice(0, 10);
        var isToday = iso === todayStr;
        headHtml += '<th class="gantt-day' + (isToday ? ' today' : '') + '" title="' + iso + '">' + dt.getDate() + '</th>';
      }
      headHtml += '</tr>';
      document.getElementById('wt-thead').innerHTML = headHtml;

      var bodyHtml = '';
      for (var i = 0; i < tasks.length; i++) {
        var t = tasks[i];
        var mem = members.find(function(m) { return m.id === t.assigned_member_id; });
        var barColor = mem ? mem.color_hex : '#C9951B';
        var pct = Math.round((Number(t.progress) || 0) * 100);

        var memOpts = '<option value="">--</option>';
        for (var j = 0; j < members.length; j++) {
          var m = members[j];
          memOpts += '<option value="' + m.id + '"' + (m.id === t.assigned_member_id ? ' selected' : '') + '>' + esc(m.name) + '</option>';
        }

        bodyHtml += '<tr>' +
          '<td style="min-width:300px; white-space:normal;"><textarea class="wt-cell-input" rows="2" style="min-width:290px; white-space:pre-wrap; word-break:break-word; resize:vertical; line-height:1.45;" onchange="updateWtTask(' + t.id + ', {title: this.value})">' + esc(t.title) + '</textarea></td>' +
          '<td><select class="select" style="height:30px; font-size:12px; width:100%;" onchange="updateWtTask(' + t.id + ', {assigned_member_id: Number(this.value) || null})">' + memOpts + '</select></td>' +
          '<td><input type="date" class="wt-cell-input" value="' + esc(t.start_date) + '" onchange="updateWtTask(' + t.id + ', {start_date: this.value})"></td>' +
          '<td><input type="date" class="wt-cell-input" value="' + esc(t.end_date) + '" onchange="updateWtTask(' + t.id + ', {end_date: this.value})"></td>' +
          '<td><input type="number" min="0" max="100" class="wt-cell-input" style="font-variant-numeric:tabular-nums;" value="' + pct + '" onchange="updateWtTask(' + t.id + ', {progress: Math.min(100, Math.max(0, Number(this.value)))/100})"></td>';

        for (var k = 0; k < totalDays; k++) {
          var cellDate = new Date(startBase.getTime() + k * 86400000).toISOString().slice(0, 10);
          var inRange = t.start_date && t.end_date && cellDate >= t.start_date && cellDate <= t.end_date;
          var isT = cellDate === todayStr;
          bodyHtml += '<td class="gantt-day' + (isT ? ' today' : '') + '">' +
            (inRange ? '<div class="gantt-bar" style="background:' + esc(barColor) + ';"></div>' : '') +
            '</td>';
        }
        bodyHtml += '</tr>';
      }
      document.getElementById('wt-tbody').innerHTML = bodyHtml;
    }

    async function updateWtTask(id, patch) {
      try {
        var existing = wtData.tasks.find(function(x) { return x.id === id; });
        if (!existing) return;
        var payload = Object.assign({}, existing, patch, { id: id });
        await fetch('/portal/api/work-tracker/task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        await loadWorkTracker();
        showToast('Đã lưu thay đổi tiến độ');
      } catch (e) {
        showToast('Lỗi cập nhật tiến độ', true);
      }
    }

    async function addWorkTrackerTask() {
      var title = prompt('Nhập tên công việc / hạng mục mới:');
      if (!title || !title.trim()) return;
      try {
        await fetch('/portal/api/work-tracker/task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: title.trim() })
        });
        await loadWorkTracker();
        showToast('Đã thêm công việc mới');
      } catch (e) {
        showToast('Không thêm được công việc', true);
      }
    }

    /* DRIVE & ASSETS */
    async function scanGroupHistory() {
      var sel = document.getElementById('scan-group-select');
      var gid = sel.value;
      if (!gid) {
        showToast('Vui lòng chọn nhóm Zalo trước khi quét', true);
        return;
      }
      var gName = sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
      var btn = document.getElementById('btn-scan-history');
      btn.disabled = true;
      btn.textContent = 'Đang quét & phân tích...';
      try {
        var res = await fetch('/portal/api/scan-history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ groupId: gid, groupName: gName, count: 60, classify: true })
        });
        var data = await res.json();
        if (!data.ok) {
          showToast(data.error || 'Quét lịch sử thất bại', true);
        } else {
          showToast('Đã quét ' + data.scan.scannedMessages + ' tin: ' + data.scan.collectedImages + ' ảnh, ' + data.scan.collectedFiles + ' file, ' + data.scan.collectedLinks + ' link.');
          await loadAssets();
        }
      } catch (e) {
        showToast('Lỗi kết nối khi quét lịch sử', true);
      } finally {
        btn.disabled = false;
        btn.innerHTML = ic('search') + ' Quét lịch sử cũ';
      }
    }

    async function runAiClassify() {
      var btn = document.getElementById('btn-ai-classify');
      btn.disabled = true;
      btn.textContent = 'Đang phân tích...';
      try {
        var res = await fetch('/portal/api/ai-classify', { method: 'POST' });
        var data = await res.json();
        if (!data.ok) {
          showToast(data.error || 'AI phân loại lỗi', true);
        } else {
          showToast('AI đã phân loại ' + data.classified + '/' + data.processed + ' tài liệu.');
          await loadAssets();
        }
      } catch (e) {
        showToast('Lỗi gọi AI phân loại', true);
      } finally {
        btn.disabled = false;
        btn.innerHTML = ic('sparkles') + ' AI phân loại';
      }
    }

    async function syncAllDrive() {
      var btn = document.getElementById('btn-sync-drive');
      btn.disabled = true;
      btn.textContent = 'Đang đẩy lên Drive...';
      try {
        var res = await fetch('/portal/api/drive/sync', { method: 'POST', body: '{}' });
        var data = await res.json();
        if (!data.ok) {
          showToast(data.lastError || data.error || 'Chưa đồng bộ được Drive', true);
        } else {
          showToast('Đã đồng bộ ' + data.synced + ' tài liệu lên Google Drive.');
          await loadAssets();
        }
      } catch (e) {
        showToast('Lỗi đồng bộ Drive', true);
      } finally {
        btn.disabled = false;
        btn.innerHTML = ic('cloud') + ' Đồng bộ Drive';
      }
    }

    async function loadAssets() {
      var proj = document.getElementById('filter-project').value;
      var type = document.getElementById('filter-type').value;
      var status = document.getElementById('filter-status').value;
      var qs = '?project=' + encodeURIComponent(proj) + '&type=' + encodeURIComponent(type) + '&status=' + encodeURIComponent(status);
      try {
        var res = await fetch('/portal/api/assets' + qs);
        var data = await res.json();
        var projSel = document.getElementById('filter-project');
        var curProj = projSel.value;
        var pOpts = '<option value="">Tất cả dự án / công việc</option>';
        for (var i = 0; i < (data.projects || []).length; i++) {
          var p = data.projects[i];
          pOpts += '<option value="' + esc(p.project_name) + '">' + esc(p.project_name) + ' (' + p.count + ')</option>';
        }
        projSel.innerHTML = pOpts;
        projSel.value = curProj;

        var tbody = document.getElementById('assets-tbody');
        var list = data.assets || [];
        if (list.length === 0) {
          tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:28px;">Chưa có tài liệu nào khớp bộ lọc.</td></tr>';
          return;
        }
        var html = '';
        for (var j = 0; j < list.length; j++) {
          var a = list[j];
          var typeLabel = a.asset_type === 'image' ? '<svg class="ic"><use href="#ic-image"/></svg> Ảnh' : (a.asset_type === 'file' ? '<svg class="ic"><use href="#ic-file"/></svg> File' : '<svg class="ic"><use href="#ic-link"/></svg> Link');
          var stBadge = a.status === 'synced'
            ? '<span class="badge done">Đã lên Drive</span>'
            : (a.status === 'error'
              ? '<span class="badge err" title="' + esc(a.error_message) + '">Lỗi Drive</span>'
              : (a.status === 'classified' ? '<span class="badge">Đã phân loại</span>' : '<span class="badge muted">Chờ phân loại</span>'));
          var driveAction = a.drive_web_url
            ? '<a class="btn btn-soft btn-sm" href="' + esc(a.drive_web_url) + '" target="_blank">Mở Drive</a>'
            : '<button class="btn btn-sm" onclick="syncSingleAsset(' + a.id + ')">Đẩy Drive</button>';

          html += '<tr>' +
            '<td><span class="badge">' + typeLabel + '</span></td>' +
            '<td><div style="font-weight:600; max-width:240px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="' + esc(a.title) + '">' + esc(a.title) + '</div>' +
            (a.original_url ? '<a href="' + esc(a.original_url) + '" target="_blank" style="font-size:11px; color:var(--primary);">Xem nguồn gốc</a>' : '') + '</td>' +
            '<td><input class="wt-cell-input" style="border:1px solid var(--border); background:#fff;" value="' + esc(a.project_name) + '" onchange="renameAssetProject(' + a.id + ', this.value)"></td>' +
            '<td><div style="font-weight:600;">' + esc(a.sender_name || 'Thành viên') + '</div><div style="font-size:11px; color:var(--text-muted);">' + esc(a.thread_name || a.thread_id) + '</div></td>' +
            '<td style="max-width:220px; font-size:12px; color:var(--text-body);">' + esc(a.ai_summary || a.context_text || '-') + '</td>' +
            '<td>' + stBadge + '</td>' +
            '<td>' + driveAction + '</td>' +
            '</tr>';
        }
        tbody.innerHTML = html;
      } catch (e) {}
    }

    async function renameAssetProject(id, projectName) {
      await fetch('/portal/api/assets/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_name: projectName })
      });
      showToast('Đã cập nhật thư mục dự án');
    }

    async function syncSingleAsset(id) {
      var res = await fetch('/portal/api/drive/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId: id })
      });
      var data = await res.json();
      if (!data.ok) showToast(data.error || 'Lỗi đẩy Drive', true);
      else {
        showToast('Đã đồng bộ lên Google Drive');
        loadAssets();
      }
    }

    /* ZALO BOT FORWARDING & SCHEDULES */
    var botFwData = { targets: [], rules: [] };
    var botSchedulesData = [];

    function initDefaultBotScheduleInputs() {
      var dEl = document.getElementById('fw-sched-date');
      var tEl = document.getElementById('fw-sched-time');
      if (!dEl || !tEl) return;
      if (!dEl.value || !tEl.value) {
        setQuickBotScheduleOffset(30, true);
      }
    }

    function toggleBotScheduleBox() {
      var box = document.getElementById('bot-schedule-box');
      if (!box) return;
      box.style.display = box.style.display === 'none' ? 'block' : 'none';
      if (box.style.display !== 'none') initDefaultBotScheduleInputs();
    }

    function setQuickBotScheduleOffset(mins, silent) {
      var d = new Date(Date.now() + (Number(mins) || 30) * 60000);
      var vnFmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Ho_Chi_Minh',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      var parts = {};
      vnFmt.formatToParts(d).forEach(function(p) { parts[p.type] = p.value; });
      var dateStr = parts.year + '-' + parts.month + '-' + parts.day;
      var hourStr = (parts.hour === '24' ? '00' : parts.hour) + ':' + parts.minute;
      var kindEl = document.getElementById('fw-sched-kind');
      if (kindEl) { kindEl.value = 'once'; onBotScheduleKindChange(); }
      var dEl = document.getElementById('fw-sched-date');
      var tEl = document.getElementById('fw-sched-time');
      if (dEl) dEl.value = dateStr;
      if (tEl) tEl.value = hourStr;
      if (!silent) showToast('Đã đặt giờ hẹn: ' + hourStr + ' ngày ' + dateStr);
    }

    function onBotScheduleKindChange() {
      var kind = (document.getElementById('fw-sched-kind') && document.getElementById('fw-sched-kind').value) || 'once';
      var onceBox = document.getElementById('fw-sched-once-fields');
      var cronBox = document.getElementById('fw-sched-cron-fields');
      var weekBox = document.getElementById('fw-sched-weekdays-wrap');
      var everyBox = document.getElementById('fw-sched-every-fields');
      if (onceBox) onceBox.style.display = kind === 'once' ? 'grid' : 'none';
      if (cronBox) cronBox.style.display = (kind === 'daily' || kind === 'weekly') ? 'block' : 'none';
      if (weekBox) weekBox.style.display = kind === 'weekly' ? 'block' : 'none';
      if (everyBox) everyBox.style.display = kind === 'every' ? 'block' : 'none';
    }

    async function loadBotForwarding() {
      if (!isAdminMode) return;
      initDefaultBotScheduleInputs();
      try {
        var res = await fetch('/portal/api/bot-forwarding', { headers: adminHeaders() });
        var data = await res.json();
        if (data.ok) {
          botFwData = data;
          renderBotForwarding();
        }
      } catch (e) {}
      loadBotSchedules();
    }

    async function loadBotSchedules() {
      if (!isAdminMode) return;
      try {
        var res = await fetch('/portal/api/bot-schedules', { headers: adminHeaders() });
        var data = await res.json();
        if (!data.ok) return;
        botSchedulesData = data.jobs || [];
        renderBotSchedules();
      } catch (e) {}
    }

    function fmtBotSchedTime(iso) {
      if (!iso) return '—';
      try {
        return new Date(iso).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
      } catch (e) { return iso; }
    }

    function describeBotJobSchedule(j) {
      if (j.scheduleKind === 'once') return '1 lần lúc ' + fmtBotSchedTime(j.runAt);
      if (j.scheduleKind === 'every') return 'Lặp mỗi ' + (j.everyMinutes || 0) + ' phút';
      if (j.scheduleKind === 'cron') {
        var parts = String(j.cronExpr || '').trim().split(/\s+/);
        if (parts.length === 5) {
          var hhmm = String(parts[1]).padStart(2, '0') + ':' + String(parts[0]).padStart(2, '0');
          if (parts[2] === '*' && parts[3] === '*' && parts[4] === '*') return 'Hàng ngày lúc ' + hhmm;
          if (parts[2] === '*' && parts[3] === '*') {
            var dMap = { '0': 'CN', '1': 'T2', '2': 'T3', '3': 'T4', '4': 'T5', '5': 'T6', '6': 'T7' };
            var days = parts[4].split(',').map(function(x) { return dMap[x] || x; }).join(', ');
            return 'Các thứ (' + days + ') lúc ' + hhmm;
          }
        }
        return 'Cron: ' + (j.cronExpr || '');
      }
      return j.scheduleKind || '';
    }

    function renderBotSchedules() {
      var tbody = document.getElementById('bot-schedules-tbody');
      if (!tbody) return;
      if (!botSchedulesData || botSchedulesData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:var(--text-muted); padding:14px;">Chưa có lịch hẹn nào cho Bot. Tick chọn nhóm ở trên rồi đặt giờ hẹn gửi.</td></tr>';
        return;
      }
      tbody.innerHTML = botSchedulesData.map(function(j) {
        var stBadge = j.enabled
          ? '<span class="badge" style="background:#ECFDF5;color:#065F46;">Đang bật</span>'
          : (j.lastStatus === 'ok' && j.scheduleKind === 'once'
              ? '<span class="badge muted">Đã gửi xong</span>'
              : '<span class="badge muted">Tạm dừng</span>');
        var nextStr = j.nextRunAt ? ('<div style="font-size:11.5px; color:var(--text-main); margin-top:3px;">Tới: ' + esc(fmtBotSchedTime(j.nextRunAt)) + '</div>') : '';
        var lastStr = j.lastRunAt ? ('<div style="font-size:11px; color:' + (j.lastStatus === 'error' ? '#DC2626' : 'var(--text-muted)') + '; margin-top:2px;">Gần nhất: ' + esc(fmtBotSchedTime(j.lastRunAt)) + (j.lastStatus ? ' (' + esc(j.lastStatus) + ')' : '') + '</div>') : '';
        var jid = esc(j.id);
        var jtid = esc(j.threadId);
        return '<tr>' +
          '<td><div style="font-weight:700; font-size:12.5px;">' + esc(j.name) + '</div><div style="font-size:11.5px; color:var(--text-muted); white-space:pre-wrap; margin-top:2px;">' + esc(j.payload) + '</div></td>' +
          '<td><span class="badge">' + esc(j.targetDisplayName || j.threadId) + '</span></td>' +
          '<td style="font-size:12px;">' + esc(describeBotJobSchedule(j)) + '</td>' +
          '<td>' + stBadge + nextStr + lastStr + '</td>' +
          '<td style="text-align:center; white-space:nowrap;">' +
            '<button type="button" class="btn btn-soft btn-sm" style="height:26px; font-size:11px; margin-right:4px;" data-jid="' + jid + '" data-jtid="' + jtid + '" onclick="runBotScheduleBtn(this)" title="Gửi thử ngay 1 lần mà không đổi lịch"><svg class="ic"><use href="#ic-play"/></svg> Thử</button>' +
            '<button type="button" class="btn btn-soft btn-sm" style="height:26px; font-size:11px; margin-right:4px;" data-jid="' + jid + '" data-jtid="' + jtid + '" data-next="' + (!j.enabled ? '1' : '0') + '" onclick="toggleBotScheduleBtn(this)">' + (j.enabled ? '<svg class="ic"><use href="#ic-pause"/></svg> Tắt' : '<svg class="ic"><use href="#ic-play"/></svg> Bật') + '</button>' +
            '<button type="button" class="btn btn-sm" style="height:26px; font-size:11px; color:#DC2626;" data-jid="' + jid + '" data-jtid="' + jtid + '" onclick="deleteBotScheduleBtn(this)">✕</button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    function saveBotThreadRenameBtn(btn) {
      var wrap = btn ? btn.parentNode : null;
      var inp = wrap ? wrap.querySelector('input[data-tid]') : null;
      if (inp) renameBotThreadFromInput(inp);
    }

    function renameBotThreadFromInput(inp) {
      var tid = inp.getAttribute('data-tid');
      var name = inp.value.trim();
      if (!tid || !name) return;
      fetch('/portal/api/bot-forwarding/rename', {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ threadId: tid, displayName: name })
      }).then(function() {
        showToast('Đã đổi tên nhóm thành "' + name + '"');
        loadBotForwarding();
      });
    }

    function renderBotForwarding() {
      var targets = botFwData.targets || [];
      var rules = botFwData.rules || [];
      var tbody = document.getElementById('bot-targets-tbody');
      if (tbody) {
        if (targets.length === 0) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:var(--text-muted); padding:16px;">Chưa có nhóm nào từng nhắn với Bot. Hãy tag @Bot trong nhóm Zalo 1 lần để kết nối.</td></tr>';
        } else {
          tbody.innerHTML = targets.map(function(t) {
            var kind = t.threadType === 1 ? '<span class="badge">Nhóm</span>' : '<span class="badge muted">Cá nhân</span>';
            var members = (t.memberNames && t.memberNames.length > 0) ? t.memberNames.slice(0, 4).join(', ') : (t.lastSenderName || '-');
            var infoHtml = '<div title="ID nội bộ: ' + esc(t.threadId) + '">' +
              '<div style="font-size:12px; color:var(--text-main);"><strong>Thành viên:</strong> ' + esc(members) + '</div>' +
              (t.lastMessagePreview ? '<div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;"><svg class="ic"><use href="#ic-message"/></svg> "' + esc(t.lastMessagePreview) + '"</div>' : '') +
              '</div>';
            return '<tr>' +
              '<td style="text-align:center;"><input type="checkbox" class="fw-target-chk" value="' + esc(t.threadId) + '"></td>' +
              '<td style="text-align:center; font-weight:700;">' + t.index + '</td>' +
              '<td>' + kind + '</td>' +
              '<td><div style="display:flex; align-items:center; gap:6px;"><input class="wt-cell-input" style="font-weight:600; flex:1;" data-tid="' + esc(t.threadId) + '" value="' + esc(t.displayName) + '" onchange="renameBotThreadFromInput(this)"><button type="button" class="btn btn-soft btn-sm" style="padding:4px 8px; font-size:11px; white-space:nowrap;" onclick="saveBotThreadRenameBtn(this)">Lưu tên</button></div></td>' +
              '<td>' + infoHtml + '</td>' +
              '<td style="text-align:center; white-space:nowrap;"><button type="button" class="btn btn-primary btn-sm" style="height:28px; font-size:11.5px; white-space:nowrap; margin-right:4px;" data-tid="' + esc(t.threadId) + '" data-name="' + esc(t.displayName) + '" onclick="sendBotToSingleBtn(this)"><svg class="ic"><use href="#ic-bot"/></svg> Gửi vào đây</button><button type="button" class="btn btn-sm" style="height:28px; padding:0 8px; color:var(--danger);" title="Xoá nhóm/người nhận này khỏi danh sách Bot" data-tid="' + esc(t.threadId) + '" data-name="' + esc(t.displayName) + '" onclick="deleteBotTargetBtn(this)">✕</button></td>' +
            '</tr>';
          }).join('');
        }
      }
    }

    async function deleteBotTargetBtn(btn) {
      var tid = btn && btn.getAttribute('data-tid');
      var name = btn && btn.getAttribute('data-name');
      if (!tid) return;
      if (!confirm('Xoá "' + (name || tid) + '" khỏi danh sách kết nối của Bot?')) return;
      var res = await fetch('/portal/api/bot-forwarding/targets/' + encodeURIComponent(tid), {
        method: 'DELETE',
        headers: adminHeaders()
      });
      if (res.ok) {
        showToast('Đã xoá "' + (name || tid) + '" khỏi danh sách Bot');
        loadBotForwarding();
      } else {
        showToast('Không xoá được mục này', true);
      }
    }

    function setBotSendResult(html, isErr) {
      var box = document.getElementById('bot-send-result');
      if (!box) return;
      if (!html) {
        box.innerHTML = '';
        return;
      }
      var bg = isErr ? '#FEF2F2' : '#ECFDF5';
      var bd = isErr ? '#FECACA' : '#A7F3D0';
      var fg = isErr ? '#991B1B' : '#065F46';
      box.innerHTML = '<div style="padding:10px 12px; border-radius:8px; background:' + bg + '; border:1px solid ' + bd + '; color:' + fg + ';">' + html + '</div>';
    }

    async function sendBotMessagesToTargets(targetIds, singleTargetName) {
      var msgEl = document.getElementById('fw-message');
      var msg = msgEl ? msgEl.value.trim() : '';
      var labelEl = document.getElementById('fw-sender-label');
      var label = labelEl ? labelEl.value.trim() : '';
      if (!targetIds || targetIds.length === 0) {
        setBotSendResult('<svg class="ic"><use href="#ic-alert"/></svg> Vui lòng chọn ít nhất 1 nhóm/người nhận.', true);
        showToast('Vui lòng chọn ít nhất 1 nhóm/người nhận', true);
        return false;
      }
      if (!msg) {
        setBotSendResult('<svg class="ic"><use href="#ic-alert"/></svg> Vui lòng nhập nội dung tin nhắn trước khi gửi qua Bot.', true);
        showToast('Vui lòng nhập nội dung tin nhắn trước khi gửi qua Bot', true);
        if (msgEl) msgEl.focus();
        return false;
      }
      setBotSendResult('<span style="color:#5C574F;"><svg class="ic"><use href="#ic-clock"/></svg> Đang gửi tin nhắn qua Zalo Bot...</span>', false);
      var res = await fetch('/portal/api/bot-forwarding/send', {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ targetThreadIds: targetIds, message: msg, senderLabel: label })
      });
      var data = await res.json().catch(function() { return { ok: false, error: 'Lỗi phản hồi máy chủ (HTTP ' + res.status + ')' }; });
      if (res.ok && data.ok) {
        var successMsg = singleTargetName
          ? 'Bot đã gửi tin nhắn thành công vào "' + esc(singleTargetName) + '"!'
          : 'Bot đã gửi tin nhắn thành công vào ' + data.sentCount + ' nhóm/người nhận!';
        setBotSendResult(successMsg, false);
        showToast(singleTargetName ? ('Bot đã gửi tin nhắn vào "' + singleTargetName + '"!') : ('Bot đã gửi tin nhắn vào ' + data.sentCount + ' nhóm/người nhận!'));
        if (msgEl) msgEl.value = '';
        return true;
      }
      var errText = (data.errors && data.errors[0]) || data.error || ('Bot gửi tin nhắn thất bại (HTTP ' + res.status + ')');
      setBotSendResult('<svg class="ic"><use href="#ic-x"/></svg> Không gửi được: ' + esc(errText), true);
      showToast(errText, true);
      return false;
    }

    async function sendBotToSingleBtn(btn) {
      var tid = btn && btn.getAttribute('data-tid');
      var name = btn && btn.getAttribute('data-name');
      if (!tid) return;
      btn.disabled = true;
      var oldHtml = btn.innerHTML;
      btn.textContent = 'Đang gửi...';
      try {
        await sendBotMessagesToTargets([tid], name || tid);
      } catch (e) {
        setBotSendResult('<svg class="ic"><use href="#ic-x"/></svg> Lỗi kết nối khi gửi tin qua Bot.', true);
        showToast('Lỗi kết nối khi gửi tin qua Bot', true);
      } finally {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
      }
    }

    async function sendBotForwardNow() {
      var chks = Array.from(document.querySelectorAll('.fw-target-chk:checked'));
      var ids = chks.map(function(c) { return c.value; });
      if (ids.length === 0) {
        setBotSendResult('<svg class="ic"><use href="#ic-alert"/></svg> Vui lòng tick chọn ít nhất 1 nhóm/người nhận (hoặc bấm "<svg class="ic"><use href="#ic-bot"/></svg> Gửi vào đây" ở từng dòng).', true);
        showToast('Vui lòng tick chọn ít nhất 1 nhóm/người nhận (hoặc bấm "Gửi vào đây" ở từng dòng)', true);
        return;
      }
      var btn = document.getElementById('btn-fw-send');
      btn.disabled = true;
      btn.textContent = 'Đang gửi qua Bot...';
      try {
        await sendBotMessagesToTargets(ids);
      } catch (e) {
        setBotSendResult('<svg class="ic"><use href="#ic-x"/></svg> Lỗi kết nối khi gửi tin qua Bot.', true);
        showToast('Lỗi kết nối khi gửi tin qua Bot', true);
      } finally {
        btn.disabled = false;
        btn.innerHTML = ic('bot') + ' Gửi ngay qua Bot vào các nhóm đã chọn';
      }
    }

    async function createBotScheduleNow() {
      var chks = Array.from(document.querySelectorAll('.fw-target-chk:checked'));
      var ids = chks.map(function(c) { return c.value; });
      var msgEl = document.getElementById('fw-message');
      var msg = msgEl ? msgEl.value.trim() : '';
      var labelEl = document.getElementById('fw-sender-label');
      var label = labelEl ? labelEl.value.trim() : '';
      var nameEl = document.getElementById('fw-sched-name');
      var name = nameEl ? nameEl.value.trim() : '';
      if (ids.length === 0) {
        setBotSendResult('<svg class="ic"><use href="#ic-alert"/></svg> Vui lòng tick chọn ít nhất 1 nhóm/người nhận ở bảng trên để hẹn giờ gửi.', true);
        showToast('Vui lòng tick chọn ít nhất 1 nhóm/người nhận', true);
        return;
      }
      if (!msg) {
        setBotSendResult('<svg class="ic"><use href="#ic-alert"/></svg> Vui lòng nhập nội dung tin nhắn cần Bot gửi theo lịch.', true);
        showToast('Vui lòng nhập nội dung tin nhắn trước khi lưu lịch', true);
        if (msgEl) msgEl.focus();
        return;
      }
      var kind = (document.getElementById('fw-sched-kind') && document.getElementById('fw-sched-kind').value) || 'once';
      var scheduleObj = null;
      if (kind === 'once') {
        var dVal = document.getElementById('fw-sched-date').value;
        var tVal = document.getElementById('fw-sched-time').value;
        if (!dVal || !tVal) {
          setBotSendResult('<svg class="ic"><use href="#ic-alert"/></svg> Vui lòng chọn đầy đủ Ngày và Giờ gửi.', true);
          return;
        }
        scheduleObj = { kind: 'once', date: dVal, time: tVal };
      } else if (kind === 'daily' || kind === 'weekly') {
        var ctVal = (document.getElementById('fw-sched-cron-time') && document.getElementById('fw-sched-cron-time').value) || '09:00';
        var cp = ctVal.split(':');
        var hh = Number(cp[0] || 9);
        var mm = Number(cp[1] || 0);
        var dow = '*';
        if (kind === 'weekly') {
          var dows = Array.from(document.querySelectorAll('.fw-cron-dow:checked')).map(function(x) { return x.value; });
          if (dows.length === 0) {
            setBotSendResult('<svg class="ic"><use href="#ic-alert"/></svg> Vui lòng chọn ít nhất 1 thứ trong tuần để lặp lại.', true);
            return;
          }
          dow = dows.join(',');
        }
        scheduleObj = { kind: 'cron', expr: mm + ' ' + hh + ' * * ' + dow };
      } else {
        var mins = Number(document.getElementById('fw-sched-minutes').value) || 0;
        scheduleObj = { kind: 'every', minutes: mins };
      }
      var btn = document.getElementById('btn-fw-schedule');
      btn.disabled = true;
      btn.textContent = 'Đang lưu lịch hẹn...';
      try {
        var res = await fetch('/portal/api/bot-schedules', {
          method: 'POST',
          headers: adminHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ targetThreadIds: ids, message: msg, senderLabel: label, name: name, schedule: scheduleObj })
        });
        var data = await res.json().catch(function() { return { ok: false, error: 'Lỗi phản hồi máy chủ' }; });
        if (res.ok && data.ok) {
          var firstNext = data.jobs && data.jobs[0] && data.jobs[0].nextRunAt ? fmtBotSchedTime(data.jobs[0].nextRunAt) : '';
          setBotSendResult('<svg class="ic"><use href="#ic-check"/></svg> Đã tạo ' + data.createdCount + ' lịch hẹn gửi qua Bot!' + (firstNext ? (' Lần gửi kế tiếp: <strong>' + esc(firstNext) + '</strong>') : ''), false);
          showToast('Đã lưu lịch hẹn gửi vào ' + data.createdCount + ' nhóm qua Bot!');
          if (msgEl) msgEl.value = '';
          if (nameEl) nameEl.value = '';
          loadBotSchedules();
        } else {
          setBotSendResult('<svg class="ic"><use href="#ic-x"/></svg> Không lưu được lịch: ' + esc(data.error || 'Lỗi không xác định'), true);
          showToast(data.error || 'Không lưu được lịch hẹn', true);
        }
      } catch (e) {
        setBotSendResult('<svg class="ic"><use href="#ic-x"/></svg> Lỗi kết nối khi tạo lịch hẹn.', true);
        showToast('Lỗi kết nối khi tạo lịch hẹn', true);
      } finally {
        btn.disabled = false;
        btn.innerHTML = ic('clock') + ' Lưu lịch hẹn gửi qua Bot vào các nhóm đã chọn';
      }
    }

    function runBotScheduleBtn(btn) {
      if (!btn) return;
      runBotScheduleTrial(btn.getAttribute('data-jid'), btn.getAttribute('data-jtid'));
    }

    function toggleBotScheduleBtn(btn) {
      if (!btn) return;
      toggleBotSchedule(btn.getAttribute('data-jid'), btn.getAttribute('data-jtid'), btn.getAttribute('data-next') === '1');
    }

    function deleteBotScheduleBtn(btn) {
      if (!btn) return;
      deleteBotSchedule(btn.getAttribute('data-jid'), btn.getAttribute('data-jtid'));
    }

    async function toggleBotSchedule(id, threadId, enabled) {
      var res = await fetch('/portal/api/bot-schedules/' + encodeURIComponent(id), {
        method: 'PATCH',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ threadId: threadId, enabled: enabled })
      });
      var data = await res.json().catch(function() { return { ok: false }; });
      if (!res.ok || !data.ok) { showToast(data.error || 'Cập nhật lịch thất bại', true); return; }
      showToast(enabled ? 'Đã bật lại lịch hẹn!' : 'Đã tạm dừng lịch hẹn!');
      loadBotSchedules();
    }

    async function runBotScheduleTrial(id, threadId) {
      var res = await fetch('/portal/api/bot-schedules/' + encodeURIComponent(id) + '/run', {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ threadId: threadId })
      });
      var data = await res.json().catch(function() { return { ok: false }; });
      if (!res.ok || !data.ok) { showToast(data.error || 'Chạy thử thất bại', true); return; }
      showToast('Đã chạy thử gửi tin theo lịch!');
      loadBotSchedules();
    }

    async function deleteBotSchedule(id, threadId) {
      var res = await fetch('/portal/api/bot-schedules/' + encodeURIComponent(id) + '?threadId=' + encodeURIComponent(threadId), {
        method: 'DELETE',
        headers: adminHeaders()
      });
      if (res.ok) {
        showToast('Đã xoá lịch hẹn');
        loadBotSchedules();
      }
    }

    /* GROUP MENTION REMINDER */
    async function sendMentionNow() {
      var gid = document.getElementById('mention-group-select').value;
      var memSel = document.getElementById('mention-member-select');
      var uid = memSel.value;
      var mName = uid && memSel.options[memSel.selectedIndex] ? (memSel.options[memSel.selectedIndex].getAttribute('data-name') || memSel.options[memSel.selectedIndex].text) : '';
      var text = document.getElementById('mention-message').value.trim();

      if (!gid || !text) {
        showToast('Vui lòng chọn nhóm Zalo và nhập nội dung nhắc việc', true);
        return;
      }

      var btn = document.getElementById('btn-send-mention');
      btn.disabled = true;
      btn.textContent = 'Đang gửi...';
      try {
        var res = await fetch('/portal/api/remind-group', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ groupId: gid, memberUid: uid, memberName: mName, text: text })
        });
        var data = await res.json();
        if (!data.ok) {
          showToast(data.error || 'Gửi nhắc việc thất bại', true);
        } else {
          showToast(data.tagged ? 'Đã gửi tin nhắn kèm @tag xanh tới ' + data.matchedName : 'Đã gửi nhắc việc vào nhóm');
        }
      } catch (e) {
        showToast('Lỗi kết nối khi gửi nhắc việc', true);
      } finally {
        btn.disabled = false;
        btn.innerHTML = ic('bell') + ' Gửi @mention vào nhóm ngay';
      }
    }

    async function saveDriveSettings() {
      var payload = {
        root_folder_name: document.getElementById('cfg-root-name').value.trim() || 'Khởi Minh Drive',
        root_folder_id: document.getElementById('cfg-root-id').value.trim()
      };
      var at = document.getElementById('cfg-access-token').value.trim();
      var rt = document.getElementById('cfg-refresh-token').value.trim();
      var cid = document.getElementById('cfg-client-id').value.trim();
      var csec = document.getElementById('cfg-client-secret').value.trim();
      if (at) payload.access_token = at;
      if (rt) payload.refresh_token = rt;
      if (cid) payload.client_id = cid;
      if (csec) payload.client_secret = csec;

      var res = await fetch('/portal/api/drive/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      var data = await res.json();
      if (data.ok) {
        showToast('Đã lưu cấu hình Google Drive');
        loadPersonalStatus();
      } else {
        showToast('Lỗi lưu cấu hình', true);
      }
    }

    var adminPin = '';
    var isAdminMode = false;
    var pendingAdminTab = 'settings';

    function getAdminPin() {
      return adminPin || '';
    }

    function adminHeaders(extra) {
      var h = Object.assign({}, extra || {});
      if (adminPin) h['x-admin-pin'] = adminPin;
      return h;
    }

    function syncAdminVisibility() {
      document.querySelectorAll('.admin-only').forEach(function(el) {
        el.style.display = isAdminMode ? (el.classList.contains('nav-item') ? 'flex' : 'block') : 'none';
      });
      var btn = document.getElementById('btn-admin-auth');
      var logoutBtn = document.getElementById('btn-portal-logout');
      var curUser = window.__KM_PORTAL_USER || null;
      var roleLabelMap = {
        admin: 'Admin',
        pm: 'PM',
        lead: 'Nhân viên VP',
        executor: 'Thực hiện',
        viewer: 'Chỉ xem'
      };
      if (btn) {
        if (curUser) {
          var roleBadge = roleLabelMap[curUser.role] || 'Thành viên';
          btn.innerHTML = ic('shield') + ' ' + esc(curUser.displayName || curUser.username) + ' (' + roleBadge + ')';
          btn.onclick = openPortalAccountModal;
        } else {
          btn.innerHTML = ic('lock') + ' Tài khoản';
          btn.onclick = openPortalAccountModal;
        }
      }
      if (logoutBtn) {
        logoutBtn.style.display = curUser ? 'inline-flex' : 'none';
      }
      if (!isAdminMode) {
        var activePanel = document.querySelector('.panel.active');
        if (activePanel && (activePanel.id === 'panel-mention' || activePanel.id === 'panel-settings')) {
          switchTab('projects');
        }
      }
    }

    function openAdminLoginModal(targetTab) {
      pendingAdminTab = targetTab || 'settings';
      openPortalAccountModal();
    }

    function closeAdminLoginModal() {
      var m = document.getElementById('admin-login-modal');
      if (m) m.style.display = 'none';
    }

    function openPortalAccountModal() {
      var m = document.getElementById('portal-users-modal');
      if (!m) return;
      var curUser = window.__KM_PORTAL_USER || null;
      var adminBox = document.getElementById('portal-users-admin-section');
      var titleEl = document.getElementById('portal-users-modal-title');
      if (adminBox) adminBox.style.display = (curUser && curUser.role === 'admin') ? 'block' : 'none';
      if (titleEl) {
        titleEl.textContent = (curUser && curUser.role === 'admin')
          ? 'Quản lý Tài khoản Con & Bảo mật'
          : 'Tài khoản & Đổi mật khẩu';
      }
      m.style.display = 'flex';
      if (curUser && curUser.role === 'admin') {
        loadPortalUsers();
      }
    }

    function closePortalAccountModal() {
      var m = document.getElementById('portal-users-modal');
      if (m) m.style.display = 'none';
    }

    async function loadPortalUsers() {
      var listEl = document.getElementById('portal-users-list');
      if (!listEl) return;
      listEl.innerHTML = '<div style="font-size:12.5px; color:var(--text-muted);">Đang tải danh sách tài khoản...</div>';
      try {
        var res = await fetch('/portal/api/users');
        var data = await res.json();
        if (!res.ok || !data.ok) {
          listEl.innerHTML = '<div style="font-size:12.5px; color:#dc2626;">' + esc(data.error || 'Không tải được danh sách') + '</div>';
          return;
        }
        var users = data.users || [];
        var curId = window.__KM_PORTAL_USER ? window.__KM_PORTAL_USER.id : 0;
        var roleTagMap = {
          admin: '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#F2F0EB; color:#2B2823; font-weight:600;">Admin (Cao nhất)</span>',
          pm: '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#F3E3AE; color:#2B2823; font-weight:600;">PM (Quản lý dự án)</span>',
          lead: '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#FEF3C7; color:#B45309; font-weight:600;">Nhân viên VP</span>',
          viewer: '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#E8EEF6; color:#2C4A6E; font-weight:600;">Chỉ xem</span>',
          executor: '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#F3F4F6; color:#374151; font-weight:600;">Người thực hiện (Chỉ Zalo)</span>'
        };
        listEl.innerHTML = users.map(function(u) {
          var isSelf = u.id === curId;
          var statusTag = u.isActive
            ? '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#ECFDF5; color:#047857; font-weight:600;">Hoạt động</span>'
            : '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#FEF2F2; color:#B91C1C; font-weight:600;">Đã khóa</span>';
          var roleTag = roleTagMap[u.role] || roleTagMap.lead;
          var zaloTag = u.zaloConnected
            ? '<span style="font-size:11px; padding:2px 8px; border-radius:999px; background:#EDF6F0; color:#2F7A4F; font-weight:600;">Zalo đã kết nối</span>'
            : '';
          var pwBtn = u.canLogin
            ? '<button class="btn btn-soft" data-id="' + u.id + '" data-username="' + esc(u.phone || u.username) + '" style="padding:4px 9px; font-size:11.5px;" onclick="resetPortalUserPassword(Number(this.dataset.id), this.dataset.username)">Đổi MK</button>'
            : '';
          var actions = isSelf
            ? '<span style="font-size:11.5px; color:var(--text-muted);">(Đang đăng nhập)</span>'
            : '<div style="display:flex; gap:6px; flex-wrap:wrap;">' +
                pwBtn +
                '<button class="btn btn-soft" style="padding:4px 9px; font-size:11.5px;" onclick="togglePortalUserActive(' + u.id + ', ' + (u.isActive ? 'false' : 'true') + ')">' + (u.isActive ? 'Khóa' : 'Mở') + '</button>' +
                '<button class="btn btn-soft" data-id="' + u.id + '" data-username="' + esc(u.phone || u.username) + '" style="padding:4px 9px; font-size:11.5px; color:#dc2626;" onclick="deletePortalUser(Number(this.dataset.id), this.dataset.username)">Xoá</button>' +
              '</div>';
          var subLabel = u.phone ? esc(u.phone) : ('@' + esc(u.username));
          return '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border:1px solid var(--border); border-radius:10px; background:#FAF9F6;">' +
            '<div>' +
              '<div style="font-weight:600; font-size:13px;">' + esc(u.displayName || u.username) + ' <span style="font-weight:400; color:var(--text-muted);">(' + subLabel + ')</span></div>' +
              '<div style="display:flex; gap:6px; margin-top:4px; flex-wrap:wrap; align-items:center;">' + (isSelf ? roleTag : portalRoleSelect(u)) + statusTag + zaloTag + '</div>' +
            '</div>' +
            actions +
          '</div>';
        }).join('');
      } catch (e) {
        listEl.innerHTML = '<div style="font-size:12.5px; color:#dc2626;">Lỗi kết nối máy chủ</div>';
      }
    }

    function portalRoleSelect(u) {
      var options = [['admin', 'Admin'], ['pm', 'PM - Quản lý dự án'], ['lead', 'Nhân viên VP'], ['viewer', 'Chỉ xem'], ['executor', 'Người thực hiện (Chỉ Zalo)']];
      return '<select class="select" aria-label="Phân quyền" style="width:auto; height:28px; font-size:11.5px; padding-top:0; padding-bottom:0;" data-current="' + esc(u.role) + '" data-can-login="' + (u.canLogin ? '1' : '') + '" onchange="changePortalUserRole(' + u.id + ', this)">' +
        options.map(function(o) { return '<option value="' + o[0] + '"' + (o[0] === u.role ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
      '</select>';
    }

    async function changePortalUserRole(id, select) {
      var body = { role: select.value };
      // Tài khoản chỉ Zalo chưa có mật khẩu: phải đặt khi cho vào web
      if (!select.dataset.canLogin && select.value !== 'executor') {
        var pw = window.prompt('Đặt mật khẩu đăng nhập web (tối thiểu 8 ký tự):');
        if (!pw) { loadPortalUsers(); return; }
        body.password = pw;
      }
      var res = await fetch('/portal/api/users/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      var data = await res.json();
      showToast(res.ok && data.ok ? 'Đã đổi quyền tài khoản' : (data.error || 'Không đổi được quyền'), !(res.ok && data.ok));
      loadPortalUsers();
    }

    function onSubRoleChange() {
      var rInp = document.getElementById('new-sub-role');
      var pInp = document.getElementById('new-sub-password');
      if (!rInp || !pInp) return;
      var isExec = rInp.value === 'executor';
      pInp.disabled = isExec;
      if (isExec) {
        pInp.value = '';
        pInp.placeholder = 'Không cần mật khẩu (chỉ báo cáo qua Zalo)';
      } else {
        pInp.placeholder = 'Tối thiểu 8 ký tự';
      }
    }

    async function createPortalSubAccount() {
      var uInp = document.getElementById('new-sub-username');
      var nInp = document.getElementById('new-sub-name');
      var pInp = document.getElementById('new-sub-password');
      var rInp = document.getElementById('new-sub-role');
      var errEl = document.getElementById('new-sub-err');
      if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
      var phone = (uInp ? uInp.value : '').trim();
      var displayName = (nInp ? nInp.value : '').trim();
      var password = pInp ? pInp.value : '';
      var role = rInp ? rInp.value : 'executor';
      try {
        var res = await fetch('/portal/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: phone, displayName: displayName, password: password, role: role })
        });
        var data = await res.json();
        if (!res.ok || !data.ok) {
          if (errEl) { errEl.textContent = data.error || 'Không tạo được nhân sự'; errEl.style.display = 'block'; }
          return;
        }
        if (uInp) uInp.value = '';
        if (nInp) nInp.value = '';
        if (pInp) pInp.value = '';
        showToast('Đã thêm ' + (data.user.displayName || data.user.phone));
        loadPortalUsers();
      } catch (e) {
        if (errEl) { errEl.textContent = 'Lỗi kết nối máy chủ'; errEl.style.display = 'block'; }
      }
    }

    async function togglePortalUserActive(id, nextActive) {
      var res = await fetch('/portal/api/users/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive })
      });
      var data = await res.json();
      if (!res.ok || !data.ok) { showToast(data.error || 'Thao tác thất bại'); return; }
      showToast(nextActive ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản');
      loadPortalUsers();
    }

    async function resetPortalUserPassword(id, username) {
      var nextPw = window.prompt('Nhập mật khẩu mới cho @' + username + ' (tối thiểu 8 ký tự):');
      if (!nextPw) return;
      var res = await fetch('/portal/api/users/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: nextPw })
      });
      var data = await res.json();
      if (!res.ok || !data.ok) { showToast(data.error || 'Không đổi được mật khẩu'); return; }
      showToast('Đã cập nhật mật khẩu cho @' + username);
    }

    async function deletePortalUser(id, username) {
      if (!window.confirm('Xoá vĩnh viễn tài khoản @' + username + '?')) return;
      var res = await fetch('/portal/api/users/' + id, { method: 'DELETE' });
      var data = await res.json();
      if (!res.ok || !data.ok) { showToast(data.error || 'Không xoá được tài khoản'); return; }
      showToast('Đã xoá tài khoản @' + username);
      loadPortalUsers();
    }

    async function submitSelfPasswordChange() {
      var curInp = document.getElementById('self-cur-pw');
      var newInp = document.getElementById('self-new-pw');
      var errEl = document.getElementById('self-pw-err');
      if (errEl) { errEl.style.display = 'none'; errEl.textContent = ''; }
      try {
        var res = await fetch('/portal/api/auth/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentPassword: curInp ? curInp.value : '',
            newPassword: newInp ? newInp.value : ''
          })
        });
        var data = await res.json();
        if (!res.ok || !data.ok) {
          if (errEl) { errEl.textContent = data.error || 'Không đổi được mật khẩu'; errEl.style.display = 'block'; }
          return;
        }
        if (curInp) curInp.value = '';
        if (newInp) newInp.value = '';
        showToast('Đã đổi mật khẩu thành công!');
      } catch (e) {
        if (errEl) { errEl.textContent = 'Lỗi kết nối máy chủ'; errEl.style.display = 'block'; }
      }
    }

    async function logoutAdminMode() {
      try { await fetch('/portal/api/auth/logout', { method: 'POST' }); } catch (e) {}
      try { localStorage.removeItem('km_portal_admin_pin'); } catch (e) {}
      window.location.href = '/portal';
    }

    async function initAdminMode() {
      var todayIso = new Date().toISOString().slice(0, 10);
      var dep1 = document.getElementById('new-km-deposit');
      if (dep1 && !dep1.value) dep1.value = todayIso;
      var dep2 = document.getElementById('cust-new-proj-deposit');
      if (dep2 && !dep2.value) dep2.value = todayIso;
      try { localStorage.removeItem('km_portal_admin_pin'); } catch (e) {}
      try {
        var res = await fetch('/portal/api/auth/status');
        var data = await res.json();
        if (data && data.authenticated && data.user) {
          window.__KM_PORTAL_USER = data.user;
          isAdminMode = data.user.role === 'admin';
        } else {
          window.__KM_PORTAL_USER = null;
          isAdminMode = false;
        }
      } catch (e) {}
      syncAdminVisibility();
      applyReadOnlyMode();
    }

    async function loadAdminZaloBots() {
      if (!isAdminMode) return;
      var box = document.getElementById('admin-zalo-bots-list');
      try {
        var res = await fetch('/portal/api/admin/zalo-bots', { headers: adminHeaders() });
        var data = await res.json();
        if (!data.ok) {
          if (box) box.innerHTML = '<div style="font-size:12.5px; color:#dc2626;">' + esc(data.error || 'Không có quyền truy cập') + '</div>';
          return;
        }
        renderAdminZaloBots(data.bots || []);
      } catch (e) {}
    }

    function renderAdminZaloBots(bots) {
      var box = document.getElementById('admin-zalo-bots-list');
      if (!box) return;
      if (!bots || bots.length === 0) {
        box.innerHTML = '<div style="font-size:12.5px; color:var(--text-muted);">Chưa có Zalo Bot nào được cấu hình.</div>';
        return;
      }
      box.innerHTML = bots.map(function(b) {
        var stBadge = b.running
          ? '<span class="badge done"><span class="dot on" style="margin-right:5px;"></span>Đang chạy</span>'
          : (b.enabled ? '<span class="badge warn"><span class="dot warn" style="margin-right:5px;"></span>Đang bật (Chờ kết nối)</span>' : '<span class="badge muted"><span class="dot" style="margin-right:5px;"></span>Đang tắt</span>');
        var toggleLabel = b.enabled ? '<svg class="ic"><use href="#ic-pause"/></svg> Tắt Bot' : '<svg class="ic"><use href="#ic-zap"/></svg> Bật Bot';
        var chkStyle = 'display:inline-flex; align-items:center; gap:6px; font-size:12.5px; color:var(--text-main); cursor:pointer;';
        return '<div class="admin-bot-card" data-bot-id="' + esc(b.id) + '" style="padding:14px; border:1px solid var(--border); border-radius:10px; background:var(--bg-canvas);">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">' +
            '<div style="display:flex; align-items:center; gap:8px; flex:1; min-width:220px;">' +
              '<input class="input bot-label-inp" value="' + esc(b.label) + '" style="max-width:230px; height:32px; font-weight:700;">' +
              '<span style="font-size:11.5px; color:var(--text-muted);">ID: ' + esc(b.id) + '</span>' +
              stBadge +
            '</div>' +
            '<div style="display:flex; gap:8px; align-items:center;">' +
              '<button class="btn btn-soft btn-sm" onclick="saveAdminBotFromBtn(this, ' + (b.enabled ? 'false' : 'true') + ')">' + toggleLabel + '</button>' +
              '<button class="btn btn-primary btn-sm" onclick="saveAdminBotFromBtn(this)"><svg class="ic"><use href="#ic-save"/></svg> Lưu cấu hình</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; flex-wrap:wrap; gap:16px; margin-bottom:10px;">' +
            '<label style="' + chkStyle + '"><input type="checkbox" class="bot-chk-groups" ' + (b.respondToGroups ? 'checked' : '') + '> Trả lời nhóm</label>' +
            '<label style="' + chkStyle + '"><input type="checkbox" class="bot-chk-mention" ' + (b.groupRequireMention ? 'checked' : '') + '> Chỉ trả lời nhóm khi @tag</label>' +
            '<label style="' + chkStyle + '"><input type="checkbox" class="bot-chk-passive" ' + (b.groupPassiveListen ? 'checked' : '') + '> Ghi lịch sử nhóm</label>' +
            '<label style="' + chkStyle + '"><input type="checkbox" class="bot-chk-typing" ' + (b.typingIndicatorEnabled ? 'checked' : '') + '> Báo "đang nhập..."</label>' +
          '</div>' +
          '<div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">' +
            '<span style="font-size:12px; color:var(--text-muted);">Token: ' + (b.coBotToken ? '<svg class="ic"><use href="#ic-check"/></svg> Đã lưu' : '<svg class="ic"><use href="#ic-alert"/></svg> Chưa có') + '</span>' +
            '<input class="input bot-token-inp" type="password" placeholder="Nhập Bot Token mới nếu muốn thay..." style="flex:1; min-width:240px; height:32px; font-size:12px;">' +
          '</div>' +
        '</div>';
      }).join('');
    }

    function saveAdminBotFromBtn(btn, forceEnabled) {
      var card = btn && btn.closest ? btn.closest('.admin-bot-card') : null;
      if (card) saveAdminZaloBot(card.getAttribute('data-bot-id'), forceEnabled);
    }

    async function saveAdminZaloBot(botId, forceEnabled) {
      var card = document.querySelector('.admin-bot-card[data-bot-id="' + botId + '"]');
      if (!card) return;
      var label = card.querySelector('.bot-label-inp').value.trim();
      var respondToGroups = card.querySelector('.bot-chk-groups').checked;
      var groupRequireMention = card.querySelector('.bot-chk-mention').checked;
      var groupPassiveListen = card.querySelector('.bot-chk-passive').checked;
      var typingIndicatorEnabled = card.querySelector('.bot-chk-typing').checked;
      var botToken = card.querySelector('.bot-token-inp').value.trim();

      var payload = {
        id: botId,
        label: label,
        respondToGroups: respondToGroups,
        groupRequireMention: groupRequireMention,
        groupPassiveListen: groupPassiveListen,
        typingIndicatorEnabled: typingIndicatorEnabled
      };
      if (forceEnabled !== undefined) payload.enabled = forceEnabled;
      if (botToken) payload.botToken = botToken;

      var res = await fetch('/portal/api/admin/zalo-bots/update', {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      var data = await res.json();
      if (data.ok) {
        showToast('Đã cập nhật & áp dụng cấu hình cho Bot "' + label + '"!');
        loadAdminZaloBots();
      } else {
        showToast(data.error || 'Cập nhật thất bại', true);
      }
    }

    async function createAdminZaloBot() {
      var label = document.getElementById('new-bot-label').value.trim();
      var botToken = document.getElementById('new-bot-token').value.trim();
      if (!label || !botToken) {
        showToast('Vui lòng nhập đủ Tên Bot và Token Zalo Bot', true);
        return;
      }
      var res = await fetch('/portal/api/admin/zalo-bots/create', {
        method: 'POST',
        headers: adminHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ label: label, botToken: botToken })
      });
      var data = await res.json();
      if (data.ok) {
        showToast('Đã thêm & khởi động Bot "' + label + '" thành công!');
        document.getElementById('new-bot-label').value = '';
        document.getElementById('new-bot-token').value = '';
        loadAdminZaloBots();
      } else {
        showToast(data.error || 'Không thêm được Bot mới', true);
      }
    }

    var qrPollTimer = null;

    async function startPersonalZaloQr() {
      if (!isAdminMode) { openAdminLoginModal('settings'); return; }
      var box = document.getElementById('personal-qr-box');
      var wrap = document.getElementById('personal-qr-img-wrap');
      var msgEl = document.getElementById('personal-qr-msg');
      if (box) box.style.display = 'flex';
      if (wrap) wrap.innerHTML = '<span style="font-size:12px; color:var(--text-muted);">Đang tạo mã QR...</span>';
      if (msgEl) msgEl.textContent = 'Đang khởi tạo phiên đăng nhập QR...';
      try {
        var res = await fetch('/portal/api/personal-zalo/qr-start', {
          method: 'POST',
          headers: adminHeaders()
        });
        var data = await res.json();
        renderPersonalQrState(data);
        if (qrPollTimer) clearInterval(qrPollTimer);
        qrPollTimer = setInterval(pollPersonalZaloQr, 1500);
      } catch (e) {
        if (msgEl) msgEl.textContent = 'Không khởi tạo được phiên QR: ' + (e && e.message ? e.message : e);
      }
    }

    async function pollPersonalZaloQr() {
      try {
        var res = await fetch('/portal/api/personal-zalo/qr-status');
        var data = await res.json();
        renderPersonalQrState(data);
        if (data.status === 'success' || data.status === 'error' || data.status === 'declined' || data.status === 'timeout') {
          if (qrPollTimer) {
            clearInterval(qrPollTimer);
            qrPollTimer = null;
          }
          if (data.status === 'success') {
            showToast('Đã kết nối tài khoản Zalo cá nhân thành công!');
            loadPersonalStatus();
            loadBotForwarding();
          }
        }
      } catch (e) {}
    }

    function renderPersonalQrState(data) {
      var wrap = document.getElementById('personal-qr-img-wrap');
      var msgEl = document.getElementById('personal-qr-msg');
      if (!data) return;
      if (data.qrDataUri && wrap) {
        wrap.innerHTML = '<img src="' + esc(data.qrDataUri) + '" alt="Zalo QR" style="width:190px; height:190px; object-fit:contain; border-radius:6px;">';
      }
      if (!msgEl) return;
      if (data.status === 'starting') {
        msgEl.textContent = 'Đang lấy mã QR từ máy chủ Zalo...';
      } else if (data.status === 'waiting_scan') {
        msgEl.textContent = 'Mã QR đã sẵn sàng! Hãy mở Zalo trên điện thoại để quét.';
      } else if (data.status === 'scanned') {
        msgEl.textContent = 'Đã quét mã! Hãy bấm nút Xác nhận / Đăng nhập trên điện thoại.';
      } else if (data.status === 'success') {
        msgEl.textContent = 'Đã kết nối Zalo cá nhân thành công!';
        if (wrap) wrap.innerHTML = '<svg class="ic" style="width:32px;height:32px;color:var(--success);"><use href="#ic-check"/></svg>';
      } else if (data.status === 'declined') {
        msgEl.textContent = 'Bạn đã từ chối đăng nhập trên điện thoại. Bấm Lấy mã QR để thử lại.';
      } else if (data.status === 'timeout') {
        msgEl.textContent = 'Mã QR đã hết hạn (3 phút). Bấm Lấy mã QR để tạo mã mới.';
      } else if (data.status === 'error') {
        msgEl.textContent = 'Lỗi kết nối QR: ' + (data.error || 'Không xác định');
      }
    }

    async function disconnectPersonalZalo() {
      if (!isAdminMode) { openAdminLoginModal('settings'); return; }
      await fetch('/portal/api/personal-zalo/disconnect', { method: 'POST', headers: adminHeaders() });
      showToast('Đã ngắt kết nối tài khoản Zalo cá nhân');
      var box = document.getElementById('personal-qr-box');
      if (box) box.style.display = 'none';
      loadPersonalStatus();
    }

    // Init: mở thẳng luồng mới Khách hàng -> Chọn dự án -> Chọn sản phẩm -> SLA & Giai đoạn
    var bootLoads = [initAdminMode(), loadProjectsData(), loadCustomersTab()];
    loadPersonalStatus();
    loadWorkTracker();

    // Tải lại trang (F5) vẫn ở đúng màn đang xem
    var VIEW_KEY = 'km_portal_view';
    window.addEventListener('pagehide', function() {
      var panel = document.querySelector('.panel.active');
      if (!panel) return;
      var detail = document.getElementById('vendor-detail-view');
      try {
        sessionStorage.setItem(VIEW_KEY, JSON.stringify({
          tab: panel.id.replace('panel-', ''), bu: activeBu, scrollY: window.scrollY,
          project: projectLevel === 'detail' ? activeProjectId : 0, projectView: projectViewMode,
          customer: customerLevel === 'detail' ? activeCustomerId : 0,
          vendor: detail && detail.style.display !== 'none' && vendorDetail ? vendorDetail.vendor.id : 0
        }));
      } catch (e) {}
    });
    window.addEventListener('load', async function() {
      var view = null;
      try { view = JSON.parse(sessionStorage.getItem(VIEW_KEY)); } catch (e) {}
      if (!view) return;
      await Promise.allSettled(bootLoads);
      if (view.tab === 'projects') {
        if (view.project) {
          await openProjectFromCustomer(view.project);
          setProjectView(view.projectView);
        } else {
          openBusinessUnit(view.bu);
        }
      } else {
        switchTab(view.tab);
        if (view.tab === 'customers' && view.customer) { await loadCustomersTab(); openCustomerDetail(view.customer); }
        if (view.tab === 'vendors' && view.vendor) await openVendor(view.vendor);
      }
      setTimeout(function() { window.scrollTo(0, view.scrollY); }, 600);
    });
    ${renderReadOnlyScript()}
  </script>
  <div id="doc-preview-modal" onclick="if(event.target===this) closeDocPreviewModal();" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.55); backdrop-filter:blur(3px); z-index:9999; align-items:center; justify-content:center; padding:18px;">
    <div style="background:#F2F0EB; border:1px solid var(--border); border-radius:16px; width:100%; max-width:1140px; max-height:94vh; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 24px 60px rgba(43,40,35,0.28); position:relative;">
      <div style="background:#fff; padding:14px 20px; border-bottom:1px solid var(--border); display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
        <div style="flex:1; min-width:0;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <div>
              <h3 id="doc-preview-modal-title" style="font-size:16px; font-weight:700; margin:0; color:var(--text);">Xem trước &amp; Chỉnh sửa</h3>
              <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Bấm trực tiếp vào nội dung trên tờ giấy để chỉnh sửa chữ, số liệu hoặc điều khoản trước khi Tải PDF / In.</div>
            </div>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <div id="doc-contract-template-wrap" style="display:none; align-items:center; gap:6px;">
                <span style="font-size:12px; font-weight:600; color:var(--text-muted);">Mẫu HĐ:</span>
                <select class="select" style="height:32px; font-size:12px;" onchange="activeContractTemplate=this.value; renderActivePreviewSheet();">
                  <option value="template_1">Mẫu 1: Đơn đặt hàng (KMCST)</option>
                  <option value="template_2">Mẫu 2: Hợp đồng cung cấp hàng hóa</option>
                </select>
              </div>
              <div id="doc-advance-pct-wrap" style="display:none; align-items:center; gap:6px;">
                <span style="font-size:12px; font-weight:600; color:var(--text-muted);">Tạm ứng (%):</span>
                <input type="number" min="0" max="100" class="input" id="doc-advance-pct" style="height:32px; width:64px; text-align:center;" value="50" onchange="activeAdvancePercent=Math.max(0, Math.min(100, Number(this.value)||0)); renderActivePreviewSheet();">
              </div>
              <button class="btn btn-primary btn-sm" onclick="downloadPreviewPdf()"><svg class="ic" aria-hidden="true"><use href="#ic-save"/></svg> PDF (.pdf)</button>
              <button class="btn btn-soft btn-sm" onclick="downloadPreviewWord()" title="Xuất file Word để chỉnh sửa trong Microsoft Word / Google Docs">Word (.doc)</button>
              <button class="btn btn-soft btn-sm" onclick="downloadPreviewExcel()" title="Xuất file Excel / Google Sheets">Excel (.xls)</button>
              <button class="btn btn-soft btn-sm" onclick="printPreviewDoc()"><svg class="ic" aria-hidden="true"><use href="#ic-printer"/></svg> In A4</button>
            </div>
          </div>
        </div>
        <button class="btn btn-soft btn-sm" onclick="closeDocPreviewModal()" aria-label="Đóng" title="Đóng (Esc)" style="flex-shrink:0; width:32px; height:32px; padding:0; display:inline-flex; align-items:center; justify-content:center; font-size:15px;">✕</button>
      </div>
      <div style="background:#FAF9F6; padding:8px 20px; border-bottom:1px solid var(--border); display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
        <span style="font-size:11.5px; font-weight:600; color:var(--text-muted); margin-right:2px;">Định dạng chữ:</span>
        <select class="select" title="Cỡ chữ (pt)" style="height:32px; font-size:12px; width:78px; padding:0 6px;" onchange="docApplyFontSize(this.value); this.value='';">
          <option value="">Cỡ chữ</option>
          <option value="9pt">9 pt</option>
          <option value="10pt">10 pt</option>
          <option value="11pt">11 pt</option>
          <option value="12pt">12 pt</option>
          <option value="13pt">13 pt</option>
          <option value="14pt">14 pt</option>
          <option value="15pt">15 pt</option>
          <option value="16pt">16 pt</option>
          <option value="18pt">18 pt</option>
          <option value="20pt">20 pt</option>
          <option value="24pt">24 pt</option>
        </select>
        <select class="select" title="Giãn dòng" style="height:32px; font-size:12px; width:92px; padding:0 6px;" onchange="docApplyLineHeight(this.value); this.value='';">
          <option value="">Giãn dòng</option>
          <option value="1">1.0</option>
          <option value="1.15">1.15</option>
          <option value="1.5">1.5</option>
          <option value="1.75">1.75</option>
          <option value="2">2.0</option>
        </select>
        <div style="width:1px; height:20px; background:var(--border); margin:0 2px;"></div>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('bold')" title="In đậm (Ctrl/Cmd+B)" style="height:32px; min-width:32px; padding:0 8px; font-weight:800;">B</button>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('italic')" title="In nghiêng (Ctrl/Cmd+I)" style="height:32px; min-width:32px; padding:0 8px; font-style:italic; font-family:Georgia,serif;">I</button>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('underline')" title="Gạch chân (Ctrl/Cmd+U)" style="height:32px; min-width:32px; padding:0 8px; text-decoration:underline;">U</button>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('strikeThrough')" title="Gạch ngang chữ" style="height:32px; min-width:32px; padding:0 8px; text-decoration:line-through;">S</button>
        <div style="width:1px; height:20px; background:var(--border); margin:0 2px;"></div>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('justifyLeft')" title="Căn trái" style="height:32px; padding:0 8px; font-size:11.5px;">Trái</button>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('justifyCenter')" title="Căn giữa" style="height:32px; padding:0 8px; font-size:11.5px;">Giữa</button>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('justifyRight')" title="Căn phải" style="height:32px; padding:0 8px; font-size:11.5px;">Phải</button>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('justifyFull')" title="Căn đều 2 bên" style="height:32px; padding:0 8px; font-size:11.5px;">Đều</button>
        <div style="width:1px; height:20px; background:var(--border); margin:0 2px;"></div>
        <label title="Màu chữ" style="display:inline-flex; align-items:center; gap:4px; height:32px; padding:0 8px; border:1px solid var(--border); border-radius:6px; font-size:11.5px; cursor:pointer;">
          Màu <input type="color" value="#000000" onchange="docExecCmd('foreColor', this.value)" style="width:18px; height:20px; border:none; padding:0; background:none; cursor:pointer;">
        </label>
        <div style="width:1px; height:20px; background:var(--border); margin:0 2px;"></div>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('undo')" title="Hoàn tác" style="height:32px; padding:0 8px;">↶</button>
        <button type="button" class="btn btn-soft btn-sm" onmousedown="event.preventDefault()" onclick="docExecCmd('redo')" title="Làm lại" style="height:32px; padding:0 8px;">↷</button>
        <div style="width:1px; height:20px; background:var(--border); margin:0 2px;"></div>
        <button type="button" class="btn btn-soft btn-sm" onclick="restoreDocOriginal()" title="Bỏ mọi chỉnh sửa tay, tạo lại từ dữ liệu dự án" style="height:32px; padding:0 10px; font-size:11.5px;">Khôi phục bản gốc</button>
        <span id="doc-draft-status" style="font-size:11.5px; color:var(--text-muted); margin-left:6px;"></span>
      </div>
      <div style="padding:20px; overflow:auto; flex:1;">
        <div id="doc-missing-note" style="display:none; max-width:794px; margin:0 auto 10px; padding:8px 12px; border:1px solid var(--primary); color:var(--primary); background:#fff; font-size:12.5px;"></div>
        <div id="doc-preview-sheet" contenteditable="true" style="background:#fff; max-width:840px; margin:0 auto; padding:32px; border:1px solid #D5D1C7; border-radius:8px; box-shadow:0 4px 16px rgba(43,40,35,0.06); outline:none; min-height:500px; color:#000; font-family:Times New Roman,Times,serif;"></div>
      </div>
    </div>
  </div>
  <div id="product-creator-modal" onclick="if(event.target===this) closeProductCreatorModal();" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.5); backdrop-filter:blur(3px); z-index:10001; align-items:center; justify-content:center; padding:20px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:16px; width:100%; max-width:520px; padding:22px 24px; box-shadow:0 24px 60px rgba(43,40,35,0.25);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
        <div>
          <h3 style="font-size:16px; font-weight:800; margin:0; color:var(--text-main);">Tạo sản phẩm mới</h3>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Nhập tên, ảnh sản phẩm &amp; luồng mặc định (có thể chỉnh timeline SLA ngay sau khi tạo).</div>
        </div>
        <button type="button" class="btn btn-soft btn-sm" onclick="closeProductCreatorModal()" aria-label="Đóng">✕</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="field">
          <label>Tên sản phẩm (*)</label>
          <input class="input" id="modal-prod-name" placeholder="VD: Bookmark đồng, Sổ tay bìa da, Bình giữ nhiệt...">
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
          <div class="field">
            <label>Mã sản phẩm</label>
            <input class="input" id="modal-prod-code" placeholder="VD: KMG-ST01">
          </div>
          <div class="field">
            <label>Luồng mặc định</label>
            <select class="select" id="modal-prod-flow">
              <option value="customised">Thiết kế riêng</option>
              <option value="ready_stock">Có sẵn</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label>Ảnh sản phẩm</label>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <label class="btn btn-sm" style="height:36px; background:#fff; color:var(--text-main); border:1px solid var(--border); cursor:pointer; display:inline-flex; align-items:center; gap:6px;">
              <svg class="ic" aria-hidden="true"><use href="#ic-camera"/></svg> Tải ảnh từ máy
              <input type="file" id="modal-prod-image-file" accept="image/*" style="display:none;" onchange="onModalProductImageFileChange(this)">
            </label>
            <input class="input" id="modal-prod-image-url" style="flex:1; min-width:180px;" placeholder="Hoặc dán link ảnh (https://...)" oninput="modalProdImageData=''; renderModalProductImagePreview()">
          </div>
          <div id="modal-prod-image-preview" style="margin-top:8px;"></div>
        </div>
        <div class="field">
          <label>Mô tả ngắn / Quy cách</label>
          <textarea class="input" id="modal-prod-desc" rows="2" style="height:auto; padding:8px 10px;" placeholder="Chất liệu, kích thước, đóng gói..."></textarea>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
          <button type="button" class="btn" onclick="closeProductCreatorModal()">Huỷ</button>
          <button type="button" class="btn btn-primary" onclick="submitProductCreatorModal()">Tạo sản phẩm</button>
        </div>
      </div>
    </div>
  </div>
  <div id="stage-creator-modal" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); backdrop-filter:blur(3px); z-index:9998; align-items:center; justify-content:center; padding:20px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:16px; width:100%; max-width:520px; max-height:90vh; overflow:auto; padding:24px; box-shadow:0 24px 60px rgba(43,40,35,0.2);">
      <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--border); margin-bottom:18px;">
        <div>
          <h3 style="font-size:17px; font-weight:700; margin:0; color:var(--text);">Thêm giai đoạn mới</h3>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Tạo các bước triển khai &amp; mốc SLA cho dự án.</div>
        </div>
        <button class="btn btn-soft" onclick="closeStageCreatorModal()" style="height:32px; width:32px; padding:0; justify-content:center;" aria-label="Đóng">✕</button>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div class="field" style="grid-column:1 / -1;">
          <label for="new-stage-title">Tên giai đoạn (*)</label>
          <input class="input" id="new-stage-title" placeholder="VD: Bước 1: Thiết kế &amp; Chốt mẫu">
        </div>
        <div class="field">
          <label for="new-stage-sla">SLA (số ngày)</label>
          <input class="input" type="number" min="0" id="new-stage-sla" placeholder="VD: 5">
        </div>
        <div class="field">
          <label for="new-stage-start">Ngày bắt đầu</label>
          <input class="input" type="date" id="new-stage-start">
        </div>
        <div class="field">
          <label for="new-stage-end">Ngày kết thúc</label>
          <input class="input" type="date" id="new-stage-end">
        </div>
        <div class="field" style="grid-column:1 / -1;">
          <label for="new-stage-desc">Mô tả giai đoạn</label>
          <textarea class="textarea" id="new-stage-desc" rows="2" placeholder="Ghi chú phạm vi công việc của giai đoạn..."></textarea>
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
        <button class="btn btn-soft" onclick="closeStageCreatorModal()">Đóng</button>
        <button class="btn btn-primary" onclick="submitNewStageModal()">Lưu giai đoạn</button>
      </div>
    </div>
  </div>
  <div id="task-creator-modal" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); backdrop-filter:blur(3px); z-index:9998; align-items:center; justify-content:center; padding:20px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:16px; width:100%; max-width:580px; max-height:92vh; overflow:auto; padding:24px; box-shadow:0 24px 60px rgba(43,40,35,0.2);">
      <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--border); margin-bottom:18px;">
        <div>
          <h3 style="font-size:17px; font-weight:700; margin:0; color:var(--text);">Tạo đầu mục công việc &amp; Giao việc</h3>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Giao theo SĐT Zalo để nhân sự báo cáo tiến độ &amp; gửi file qua Bot.</div>
        </div>
        <button class="btn btn-soft" onclick="closeTaskCreatorModal()" style="height:32px; width:32px; padding:0; justify-content:center;" aria-label="Đóng">✕</button>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div class="field" style="grid-column:1 / -1;">
          <label for="new-task-title">Tên đầu mục công việc (*)</label>
          <input class="input" id="new-task-title" placeholder="VD: Thiết kế mockup bao bì hộp quà Tết">
        </div>
        <div class="field">
          <label for="new-task-stage">Thuộc giai đoạn</label>
          <select class="select" id="new-task-stage"></select>
        </div>
        <div class="field">
          <label for="new-task-assignee">Giao cho (tùy chọn — SĐT Zalo)</label>
          <select class="select" id="new-task-assignee"></select>
        </div>
        <div class="field">
          <label for="new-task-deadline">Deadline hoàn thành</label>
          <input class="input" type="date" id="new-task-deadline">
        </div>
        <div class="field" style="grid-column:1 / -1;">
          <label for="new-task-checklist">Các đầu mục con / Checklist (mỗi dòng 1 ý)</label>
          <textarea class="textarea" id="new-task-checklist" rows="3" placeholder="VD:&#10;Lên 2 phương án concept&#10;Gửi khách duyệt màu&#10;Xuất file in ấn chuẩn"></textarea>
        </div>
        <div class="field" style="grid-column:1 / -1;">
          <label for="new-task-desc">Mô tả / Yêu cầu chi tiết</label>
          <textarea class="textarea" id="new-task-desc" rows="2" placeholder="Yêu cầu kỹ thuật, kích thước, lưu ý..."></textarea>
        </div>
      </div>
      <div id="new-task-err" style="display:none; margin-top:10px; padding:9px 12px; border-radius:8px; background:#FEF2F2; border:1px solid #FECACA; color:#B91C1C; font-size:12.5px;"></div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
        <button class="btn btn-soft" onclick="closeTaskCreatorModal()">Đóng</button>
        <button class="btn btn-primary" onclick="submitNewTaskModal()">Lưu đầu việc</button>
      </div>
    </div>
  </div>
  <div id="cost-creator-box" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); backdrop-filter:blur(3px); z-index:9998; align-items:center; justify-content:center; padding:20px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:16px; width:100%; max-width:640px; max-height:92vh; overflow:auto; padding:24px; box-shadow:0 24px 60px rgba(43,40,35,0.2);">
      <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--border); margin-bottom:18px;">
        <div>
          <h3 style="font-size:17px; font-weight:700; margin:0; color:var(--text);">Thêm khoản chi / Hạng mục mới</h3>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Chi phí nhập đã bao gồm VAT / Thuế TNCN nếu có.</div>
        </div>
        <button class="btn btn-soft" onclick="toggleCostCreator()" style="height:32px; width:32px; padding:0; justify-content:center;" aria-label="Đóng">✕</button>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
        <div class="field" style="grid-column:1 / -1;">
          <label for="new-cost-product">Chọn sản phẩm (tự điền tên &amp; ảnh sản phẩm)</label>
          <div style="display:flex; gap:8px; align-items:center;">
            <select class="select" id="new-cost-product" style="flex:1;" onchange="onNewCostProductSelect()">
              <option value="">-- Chọn sản phẩm --</option>
            </select>
            <button type="button" class="btn btn-soft btn-sm" style="height:36px;" onclick="openProductCreatorModal()">+ Tạo SP mới</button>
          </div>
        </div>
        <div class="field" style="grid-column:1 / -1;">
          <label for="new-cost-name">Tên hạng mục &amp; Quy cách (*)</label>
          <input class="input" id="new-cost-name" placeholder="VD: Bookmark đồng mạ vàng, Đế gỗ khắc tên...">
        </div>
        <div class="field">
          <label for="new-cost-vendor">Freelancer / NCC</label>
          <input class="input" id="new-cost-vendor" list="vendor-datalist" placeholder="Nhập hoặc chọn Freelancer / NCC có sẵn">
          <datalist id="vendor-datalist"></datalist>
        </div>
        <div class="field">
          <label for="new-cost-contract">Số Hợp đồng / Hóa đơn</label>
          <input class="input" id="new-cost-contract" placeholder="VD: 01/2026/HĐKV">
        </div>
        <div class="field">
          <label for="new-cost-amount">Đơn giá chưa VAT (VND)</label>
          <input class="input" id="new-cost-amount" inputmode="numeric" placeholder="VD: 1.000.000" oninput="formatVndInputLive(this)">
        </div>
        <div class="field">
          <label for="new-cost-vat-rate">VAT Chi phí</label>
          <select class="select" id="new-cost-vat-rate">
            <option value="none">Không VAT</option>
            <option value="8">VAT 8%</option>
            <option value="10">VAT 10%</option>
          </select>
        </div>
        <div class="field">
          <label for="new-cost-qty">Số lượng</label>
          <input class="input" type="number" min="1" id="new-cost-qty" value="1">
        </div>
        <div class="field">
          <label for="new-cost-file">Chứng từ (.docx / .pdf / .xlsx)</label>
          <input class="input" type="file" id="new-cost-file" accept=".docx,.doc,.pdf,.xlsx,.xls" style="padding:6px;">
        </div>
        <div class="field">
          <label for="new-cost-image-url">Ảnh sản phẩm (Link hoặc tải lên)</label>
          <input class="input" id="new-cost-image-url" placeholder="Dán link ảnh..." style="margin-bottom:6px;">
          <input class="input" type="file" id="new-cost-image-file" accept="image/*" style="padding:6px;">
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
        <button class="btn btn-soft" onclick="toggleCostCreator()">Đóng</button>
        <button class="btn btn-primary" onclick="submitNewCostItem()">Lưu hạng mục</button>
      </div>
    </div>
  </div>
  <div id="customer-quote-meta-modal" onclick="if(event.target===this) closeCustomerQuoteModal();" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); backdrop-filter:blur(3px); z-index:9998; align-items:center; justify-content:center; padding:20px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:16px; width:100%; max-width:860px; max-height:92vh; overflow:auto; padding:24px; box-shadow:0 24px 60px rgba(43,40,35,0.2);">
      <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--border); margin-bottom:18px;">
        <div>
          <h3 style="font-size:17px; font-weight:700; margin:0; color:var(--text);">Thông tin Khách hàng, Hợp đồng &amp; Cấu hình Báo giá</h3>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Nhập 1 lần — tự động điền vào Báo giá, Hợp đồng và Biên bản nghiệm thu.</div>
        </div>
        <button class="btn btn-soft" onclick="closeCustomerQuoteModal()" style="height:32px; width:32px; padding:0; justify-content:center;" aria-label="Đóng">✕</button>
      </div>
      <div class="quote-meta-grid">
        <div class="field">
          <label>Mã Hợp đồng dự án</label>
          <input class="input" id="q-contract-code" placeholder="VD: 01/2026/HĐKT-KM" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Tên doanh nghiệp (Khách hàng)</label>
          <input class="input" id="q-cust-name" list="customer-datalist" placeholder="Nhập hoặc chọn khách hàng có sẵn" oninput="onCustomerNameAutofill()" onchange="saveQuotationMeta(false)">
          <datalist id="customer-datalist"></datalist>
        </div>
        <div class="field">
          <label>Mã số thuế (MST)</label>
          <input class="input" id="q-cust-tax" placeholder="VD: 0109xxxxxx" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Họ và tên đại diện</label>
          <input class="input" id="q-contact-name" placeholder="VD: Anh Long" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Số điện thoại (SĐT)</label>
          <input class="input" id="q-contact-phone" placeholder="VD: 0909xxxxxx" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Chức vụ người đại diện</label>
          <input class="input" id="q-contact-position" placeholder="VD: Hiệu trưởng" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field span-2">
          <label>Địa chỉ Bên A (Bên mua)</label>
          <input class="input" id="q-cust-address" placeholder="VD: Yên Xá, phường Thanh Liệt, thành phố Hà Nội" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Số tài khoản Bên A</label>
          <input class="input" id="q-cust-bank-account" placeholder="VD: 113650927979" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Ngân hàng Bên A</label>
          <input class="input" id="q-cust-bank-name" placeholder="VD: Ngân hàng Vietinbank" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Email nhận hóa đơn</label>
          <input class="input" id="q-cust-invoice-email" placeholder="VD: ketoan@congty.vn" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Ngày ký Hợp đồng</label>
          <input class="input" type="date" id="q-contract-date" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Ngày bàn giao dự kiến</label>
          <input class="input" type="date" id="q-delivery-date" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field">
          <label>Tệp khách hàng</label>
          <select class="select" id="q-client-tier" onchange="applyTierPreset(); saveQuotationMeta(false);">
            <option value="Tùy chỉnh">Tùy chỉnh (Hệ số 0)</option>
            <option value="Khách lẻ">Khách lẻ (Hệ số x1.7)</option>
            <option value="Doanh nghiệp">Doanh nghiệp (Hệ số x1.5)</option>
            <option value="Đối tác / Đại lý">Đối tác / Đại lý (Hệ số x1.35)</option>
            <option value="VIP / Chuỗi">VIP / Chuỗi (Hệ số x1.6)</option>
          </select>
        </div>
        <div class="field">
          <label>Hệ số chung (Markup)</label>
          <div style="display:flex; gap:6px; align-items:center;">
            <input class="input" type="number" step="0.05" min="0" id="q-default-markup" value="0" placeholder="0" style="width:74px; flex-shrink:0;" onchange="saveQuotationMeta(false)">
            <button class="btn btn-soft btn-sm" style="height:36px; flex:1;" onclick="saveQuotationMeta(true)">Áp dụng tất cả</button>
          </div>
        </div>
        <div class="field">
          <label>VAT (%)</label>
          <input class="input" type="number" step="1" min="0" max="20" id="q-vat-percent" value="8" onchange="saveQuotationMeta(false)">
        </div>
        <div class="field span-2">
          <label>Dạng hiển thị báo giá</label>
          <select class="select" id="q-display-mode" onchange="saveQuotationMeta(false)">
            <option value="selected">Chỉ báo giá các hạng mục đã chọn</option>
            <option value="all">Hiển thị tất cả các hạng mục</option>
            <option value="hidden">Báo giá ẩn chi tiết (Gộp gói)</option>
          </select>
        </div>
        <div class="field span-2">
          <label>Mã QR Ngân hàng (hiện trên Báo giá / Hợp đồng)</label>
          <div style="display:flex; gap:6px; align-items:center;">
            <input class="input" id="q-bank-qr-url" placeholder="Dán link ảnh QR hoặc bấm Tạo VietQR..." onchange="renderVietQrPreview(); saveQuotationMeta(false)">
            <button type="button" class="btn btn-primary btn-sm" style="height:36px; white-space:nowrap;" onclick="generateVietQrByContract()" title="Tự động tạo mã VietQR kèm Mã Hợp đồng &amp; Tổng tiền">Tạo VietQR</button>
            <label class="btn btn-soft btn-sm" style="cursor:pointer; margin:0; height:36px; white-space:nowrap;">
              <svg class="ic" aria-hidden="true"><use href="#ic-camera"/></svg> Ảnh QR
              <input type="file" accept="image/*" style="display:none;" onchange="uploadBankQrFile(this)">
            </label>
          </div>
          <div id="vietqr-preview-box" style="display:none; margin-top:8px; align-items:center; gap:10px;">
            <img id="vietqr-preview-img" src="" alt="VietQR" style="width:76px; height:76px; object-fit:contain; border:1px solid var(--border); border-radius:8px; background:#fff; padding:3px;">
            <div id="vietqr-preview-meta" style="font-size:11.5px; color:var(--text-muted); line-height:1.45;"></div>
          </div>
        </div>
      </div>
      <div class="quote-pay-grid" style="margin-top:12px;">
        <div>
          <label>Thanh toán trước (tạm ứng) trong hợp đồng</label>
          <select class="select" id="q-advance-percent" onchange="changeProjectAdvancePercent(this.value)">
            <option value="30">30%</option>
            <option value="40">40%</option>
            <option value="50" selected>50%</option>
          </select>
        </div>
        <div class="field">
          <label>Điều khoản thanh toán</label>
          <textarea class="textarea" id="q-payment-terms" rows="2" placeholder="VD: Tạm ứng 50% sau khi ký HĐ, 50% sau bàn giao..." onchange="saveQuotationMeta(false)"></textarea>
        </div>
        <div class="field">
          <label>Thông tin STK &amp; Ngân hàng thanh toán</label>
          <textarea class="textarea" id="q-bank-info" rows="2" placeholder="Chủ TK / Số tài khoản / Ngân hàng..." onchange="saveQuotationMeta(false)"></textarea>
        </div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
        <button class="btn btn-soft" onclick="closeCustomerQuoteModal()">Đóng</button>
        <button class="btn btn-primary" onclick="saveAndCloseCustomerQuoteModal()">Lưu &amp; Đóng</button>
      </div>
    </div>
  </div>
  <div id="portal-users-modal" style="display:none; position:fixed; inset:0; background:rgba(43,40,35,0.45); backdrop-filter:blur(3px); z-index:9999; align-items:center; justify-content:center; padding:20px;">
    <div style="background:#fff; border:1px solid var(--border); border-radius:16px; width:100%; max-width:600px; max-height:90vh; overflow:auto; padding:24px; box-shadow:0 24px 60px rgba(43,40,35,0.2);">
      <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--border); margin-bottom:18px;">
        <div>
          <h3 id="portal-users-modal-title" style="font-size:17px; font-weight:700; margin:0; color:var(--text);">Quản lý Tài khoản Con &amp; Bảo mật</h3>
          <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">Chỉ Admin có quyền tạo, khóa hoặc đặt lại mật khẩu tài khoản con.</div>
        </div>
        <button class="btn btn-soft" onclick="closePortalAccountModal()" style="height:32px; width:32px; padding:0; justify-content:center;" aria-label="Đóng">✕</button>
      </div>

      <div id="portal-users-admin-section" style="display:none; margin-bottom:18px;">
        <div style="background:#FAF9F6; border:1px solid var(--border); border-radius:12px; padding:16px; margin-bottom:16px;">
          <div style="font-size:13px; font-weight:700; margin-bottom:12px; color:var(--text);">Thêm nhân sự / tài khoản theo SĐT Zalo</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:10px;">
            <div class="field">
              <label for="new-sub-username">Số điện thoại Zalo</label>
              <input id="new-sub-username" class="input" placeholder="vd: 0912345678" />
            </div>
            <div class="field">
              <label for="new-sub-name">Họ và tên</label>
              <input id="new-sub-name" class="input" placeholder="vd: Nguyễn Văn A" />
            </div>
          </div>
          <div style="display:grid; grid-template-columns:190px 1fr auto; gap:10px; align-items:end;">
            <div class="field">
              <label for="new-sub-role">Phân quyền</label>
              <select id="new-sub-role" class="select" onchange="onSubRoleChange()">
                <option value="executor">Người thực hiện (Chỉ Zalo)</option>
                <option value="viewer">Chỉ xem (Vào web)</option>
                <option value="lead">Nhân viên VP (Điền, sửa)</option>
                <option value="pm">PM - Quản lý dự án</option>
                <option value="admin">Admin (Toàn quyền)</option>
              </select>
            </div>
            <div class="field">
              <label for="new-sub-password">Mật khẩu đăng nhập web</label>
              <input id="new-sub-password" type="password" class="input" placeholder="Không cần mật khẩu (chỉ báo cáo qua Zalo)" disabled />
            </div>
            <button class="btn btn-primary" style="height:36px; padding:0 16px;" onclick="createPortalSubAccount()">+ Thêm</button>
          </div>
          <div id="new-sub-err" style="display:none; color:#dc2626; font-size:12px; margin-top:8px;"></div>
        </div>

        <div style="font-size:13px; font-weight:700; margin-bottom:10px; color:var(--text);">Danh sách nhân sự &amp; phân quyền</div>
        <div id="portal-users-list" style="display:flex; flex-direction:column; gap:8px;"></div>
      </div>

      <div style="background:#FAF9F6; border:1px solid var(--border); border-radius:12px; padding:16px;">
        <div style="font-size:13px; font-weight:700; margin-bottom:12px; color:var(--text);">Đổi mật khẩu của tôi</div>
        <div style="display:grid; grid-template-columns:1fr 1fr auto; gap:10px; align-items:end;">
          <div class="field">
            <label for="self-cur-pw">Mật khẩu hiện tại</label>
            <input id="self-cur-pw" type="password" class="input" placeholder="Nhập mật khẩu cũ" />
          </div>
          <div class="field">
            <label for="self-new-pw">Mật khẩu mới</label>
            <input id="self-new-pw" type="password" class="input" placeholder="Tối thiểu 8 ký tự" />
          </div>
          <button class="btn btn-soft" style="height:36px; padding:0 16px;" onclick="submitSelfPasswordChange()">Lưu MK</button>
        </div>
        <div id="self-pw-err" style="display:none; color:#dc2626; font-size:12px; margin-top:8px;"></div>
      </div>
    </div>
  </div>
  <script>
  // Dropdown & lịch dùng chung: giữ nguyên select/input gốc, chỉ thay phần popup
  (function() {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    var pop = null, owner = null, focusIdx = -1;
    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (tag === 'button') n.type = 'button';
      if (text !== undefined) n.textContent = text;
      return n;
    }
    function kind(t) {
      if (!t || !t.tagName || t.disabled || t.readOnly) return '';
      if (t.tagName === 'SELECT' && !t.multiple) return 'select';
      if (t.tagName === 'INPUT' && t.type === 'date') return 'date';
      if (t.tagName === 'INPUT' && (t.getAttribute('list') || t.getAttribute('data-list'))) return 'suggest';
      return '';
    }
    function close() { if (pop) pop.remove(); pop = null; owner = null; focusIdx = -1; }
    function place() {
      var r = owner.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth;
      var below = r.bottom + h + 4 <= window.innerHeight || r.top < h + 4;
      pop.style.top = Math.max(4, below ? r.bottom + 2 : r.top - h - 2) + 'px';
      pop.style.left = Math.max(4, Math.min(r.left, window.innerWidth - w - 4)) + 'px';
    }
    function commit(value) {
      var t = owner;
      close();
      if (t.value === value) return;
      t.value = value;
      t.dispatchEvent(new Event('input', { bubbles: true }));
      t.dispatchEvent(new Event('change', { bubbles: true }));
    }
    function start(t, cls) {
      close();
      owner = t;
      pop = el('div', 'kp-pop ' + cls);
      pop.addEventListener('mousedown', function(e) { e.preventDefault(); });
      document.body.appendChild(pop);
    }
    function options() { return pop ? Array.prototype.slice.call(pop.querySelectorAll('.kp-opt:not(:disabled)')) : []; }
    function setFocus(i) {
      var list = options();
      if (!list.length) return;
      focusIdx = (i + list.length) % list.length;
      list.forEach(function(n, k) { n.classList.toggle('is-focus', k === focusIdx); });
      list[focusIdx].scrollIntoView({ block: 'nearest' });
    }
    function openSelect(t) {
      start(t, 'kp-list');
      var group = null;
      Array.prototype.forEach.call(t.options, function(o) {
        var g = o.parentNode.tagName === 'OPTGROUP' ? o.parentNode.label : null;
        if (g && g !== group) pop.appendChild(el('div', 'kp-group', g));
        group = g;
        var b = el('button', 'kp-opt' + (o.selected ? ' is-selected' : ''), o.text);
        b.disabled = o.disabled;
        b.onclick = function() { commit(o.value); };
        pop.appendChild(b);
      });
      pop.style.minWidth = t.offsetWidth + 'px';
      pop.style.maxWidth = Math.max(t.offsetWidth, 360) + 'px';
      place();
      var sel = options().findIndex(function(n) { return n.classList.contains('is-selected'); });
      setFocus(sel < 0 ? 0 : sel);
    }
    function openSuggest(t, showAll) {
      var id = t.getAttribute('list');
      if (id) { t.setAttribute('data-list', id); t.removeAttribute('list'); t.setAttribute('autocomplete', 'off'); }
      var src = document.getElementById(t.getAttribute('data-list'));
      var q = showAll ? '' : t.value.trim().toLowerCase();
      var found = src ? Array.prototype.filter.call(src.querySelectorAll('option'), function(o) {
        return o.value.toLowerCase().indexOf(q) >= 0;
      }) : [];
      close();
      if (!found.length) return;
      start(t, 'kp-list');
      var group = null;
      found.forEach(function(o) {
        var g = o.getAttribute('data-group');
        if (g && g !== group) pop.appendChild(el('div', 'kp-group', g));
        group = g;
        var b = el('button', 'kp-opt', o.value);
        b.onclick = function() { commit(o.value); };
        pop.appendChild(b);
      });
      pop.style.width = Math.max(t.offsetWidth, 220) + 'px';
      place();
    }
    function iso(d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function openDate(t) {
      start(t, 'kp-cal');
      var base = t.value ? new Date(t.value + 'T00:00:00') : new Date();
      drawMonth(base.getFullYear(), base.getMonth());
      place();
    }
    function drawMonth(y, m) {
      pop.textContent = '';
      var head = el('div', 'kp-head');
      function nav(label, title, dy, dm) {
        var b = el('button', 'kp-nav', label);
        b.title = title;
        b.onclick = function(e) { e.stopPropagation(); var d = new Date(y + dy, m + dm, 1); drawMonth(d.getFullYear(), d.getMonth()); };
        head.appendChild(b);
      }
      nav('«', 'Năm trước', -1, 0);
      nav('‹', 'Tháng trước', 0, -1);
      head.appendChild(el('div', 'kp-title', 'Tháng ' + (m + 1) + ', ' + y));
      nav('›', 'Tháng sau', 0, 1);
      nav('»', 'Năm sau', 1, 0);
      pop.appendChild(head);
      var grid = el('div', 'kp-grid');
      ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function(n) { grid.appendChild(el('div', 'kp-dow', n)); });
      var offset = (new Date(y, m, 1).getDay() + 6) % 7, today = iso(new Date());
      function allowed(v) { return !(owner.min && v < owner.min) && !(owner.max && v > owner.max); }
      for (var i = 0; i < 42; i++) {
        (function(d) {
          var v = iso(d);
          var b = el('button', 'kp-day', d.getDate());
          if (d.getMonth() !== m) b.classList.add('is-out');
          if (v === today) b.classList.add('is-today');
          if (v === owner.value) b.classList.add('is-selected');
          b.disabled = !allowed(v);
          b.onclick = function() { commit(v); };
          grid.appendChild(b);
        })(new Date(y, m, 1 - offset + i));
      }
      pop.appendChild(grid);
      var foot = el('div', 'kp-foot');
      var now = el('button', '', 'Hôm nay');
      now.disabled = !allowed(today);
      now.onclick = function() { commit(today); };
      var clear = el('button', '', 'Xoá ngày');
      clear.onclick = function() { commit(''); };
      foot.appendChild(now);
      foot.appendChild(clear);
      pop.appendChild(foot);
    }
    function open(t) {
      var k = kind(t);
      if (k === 'select') openSelect(t);
      else if (k === 'date') openDate(t);
      else if (k === 'suggest') openSuggest(t, true);
    }
    document.addEventListener('mousedown', function(e) {
      if (pop && pop.contains(e.target)) return;
      var k = kind(e.target);
      if (!k || e.button !== 0) { close(); return; }
      if (k !== 'suggest') { e.preventDefault(); e.target.focus(); }
      if (owner === e.target) close(); else open(e.target);
    }, true);
    document.addEventListener('click', function(e) {
      var k = kind(e.target);
      if (k === 'date' || k === 'select') e.preventDefault();
    }, true);
    document.addEventListener('input', function(e) {
      if (e.isTrusted && kind(e.target) === 'suggest') openSuggest(e.target, false);
    }, true);
    document.addEventListener('keydown', function(e) {
      var t = e.target, k = kind(t);
      if (pop && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === 'Tab') { close(); return; }
      if (!pop || owner !== t) {
        if ((k === 'select' && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) ||
            (k === 'date' && (e.key === ' ' || (e.altKey && e.key === 'ArrowDown'))) ||
            (k === 'suggest' && e.key === 'ArrowDown')) {
          e.preventDefault();
          open(t);
        }
        return;
      }
      if (k === 'date') return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setFocus(focusIdx + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setFocus(focusIdx - 1); }
      else if (e.key === 'Enter' && focusIdx >= 0) { e.preventDefault(); e.stopPropagation(); options()[focusIdx].click(); }
    }, true);
    window.addEventListener('scroll', function(e) { if (pop && !pop.contains(e.target)) close(); }, true);
    window.addEventListener('resize', close);
  })();
  </script>
${VENDOR_SCRIPT}
${VENDOR_ORDER_SCRIPT}
${FREELANCER_DOCS_SCRIPT}
${PROJECT_COSTS_SCRIPT}
${CONFIRM_IMAGE_SCRIPT}
${CONTRACT_CHANGES_SCRIPT}
${CUSTOMER_PAYMENTS_SCRIPT}
</body>
</html>`;
}
